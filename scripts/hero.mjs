// Prepara i livelli della hero a partire dagli originali (foto-originali/hero/*.png e hero/extra/*.png, NON nel repo):
//   su sfondo bianco → ritagliati (medio, primo-piano, acqua, ramo-alto, sottobosco, foglie);
//   su sfondo nero → restano opachi e si mescolano come luce (raggi, nebbia, bokeh, luna, ragnatela, libellula).
// Scrive in public/img/hero/ hero-<livello>-{800,1600}.{avif,webp}. Uso: node scripts/hero.mjs
import sharp from 'sharp';
import { mkdir, readdir, unlink } from 'node:fs/promises';

const IN = new URL('../foto-originali/hero/', import.meta.url).pathname;
const OUT = new URL('../public/img/hero/', import.meta.url).pathname;
const LARGHEZZE = [800, 1600];
const SOGLIA = 236;   // sotto questo valore (canale più basso) un pixel non è "bianco di sfondo"
const ANELLO = 3;
const AMPIA = 60;     // una zona bianca più grande di così (px) è cielo, non dettaglio
await mkdir(OUT, { recursive: true });

async function ritaglia(file, { anello = ANELLO, morbido = false } = {}) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, N = W * H;
  const bianco = (p) => Math.min(data[p * 3], data[p * 3 + 1], data[p * 3 + 2]) >= SOGLIA;
  // componenti di "bianco": si tolgono quelle che toccano il bordo o sono ampie (cielo tra i rami);
  // le piccole (licheni, petali) restano.
  const sfondo = new Uint8Array(N), visto = new Uint8Array(N);
  for (let s0 = 0; s0 < N; s0++) {
    if (visto[s0] || !bianco(s0)) continue;
    const comp = [s0]; visto[s0] = 1; let tocca = false;
    for (let i = 0; i < comp.length; i++) {
      const p = comp[i], x = p % W, y = (p / W) | 0;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) tocca = true;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1])
        if (q >= 0 && !visto[q] && bianco(q)) { visto[q] = 1; comp.push(q); }
    }
    if (tocca || comp.length >= AMPIA) for (const p of comp) sfondo[p] = 1;
  }
  // distanza dal bordo dello sfondo (BFS, fino a ANELLO px)
  const dist = new Uint8Array(N).fill(255); let fronte = [];
  for (let p = 0; p < N; p++) if (sfondo[p]) { dist[p] = 0; fronte.push(p); }
  for (let d = 1; d <= anello; d++) {
    const nuovo = [];
    for (const p of fronte) { const x = p % W, y = (p / W) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1])
        if (q >= 0 && dist[q] === 255) { dist[q] = d; nuovo.push(q); } }
    fronte = nuovo;
  }
  const out = Buffer.alloc(N * 4);
  for (let p = 0; p < N; p++) {
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
    let a = 1, c = [r, g, b];
    if (sfondo[p]) a = 0;
    else if (dist[p] <= anello) {
      // bordi netti: rampa stretta; bordi sfocati (foglie fuori fuoco): si ricava la trasparenza dal bianco mescolato
      a = morbido ? Math.max(0, Math.min(1, (255 - Math.min(r, g, b)) / 195)) : Math.max(0, Math.min(1, (228 - Math.min(r, g, b)) / 110));
      if (a > 0.02) c = [r, g, b].map((v) => Math.max(0, Math.min(255, (v - 255 * (1 - a)) / a)));
    }
    out[p * 4] = c[0]; out[p * 4 + 1] = c[1]; out[p * 4 + 2] = c[2]; out[p * 4 + 3] = Math.round(a * 255);
  }
  return { raw: out, W, H };
}

for (const f of await readdir(OUT)) if (/^hero-.*\.(avif|webp)$/.test(f)) await unlink(OUT + f);

const scrivi = async (img, nome, qWebp, qAvif) => {
  for (const w of LARGHEZZE) {
    const r = img.clone().resize({ width: w, kernel: 'lanczos3' });
    await r.clone().webp({ quality: qWebp, alphaQuality: 90 }).toFile(`${OUT}hero-${nome}-${w}.webp`);
    await r.clone().avif({ quality: qAvif, effort: 5 }).toFile(`${OUT}hero-${nome}-${w}.avif`);
  }
  console.log('ok', nome);
};
const daRaw = ({ raw, W, H }) => sharp(raw, { raw: { width: W, height: H, channels: 4 } });

// 1) livelli su sfondo bianco → ritagliati (cartella hero/ e hero/extra/)
for (const [nome, dir] of [['medio', ''], ['primo-piano', ''], ['acqua', ''], ['ramo-alto', 'extra/'], ['sottobosco', 'extra/']]) {
  await scrivi(daRaw(await ritaglia(`${IN}${dir}${nome}.png`, nome === 'ramo-alto' ? { anello: 42, morbido: true } : {})), nome, 78, 52);
}

// 2) livelli di luce su sfondo nero: il nero diventa trasparenza (alpha = canale più luminoso), così si sovrappongono
//    senza mix-blend-mode (molto più leggero da disegnare). La luna è ritagliata sul suo riquadro.
async function luceAlpha(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, out = Buffer.alloc(W * H * 4); let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let p = 0; p < W * H; p++) {
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2], m = Math.max(r, g, b);
    if (m < 3) continue;
    out[p * 4] = Math.min(255, r * 255 / m); out[p * 4 + 1] = Math.min(255, g * 255 / m); out[p * 4 + 2] = Math.min(255, b * 255 / m); out[p * 4 + 3] = m;
    if (m > 18) { const x = p % W, y = (p / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return { raw: out, W, H, box: { x0, y0, x1, y1 } };
}
for (const nome of ['raggi', 'nebbia', 'bokeh-1', 'ragnatela']) await scrivi(daRaw(await luceAlpha(`${IN}extra/${nome}.png`)), nome, 72, 46);
{
  const r = await luceAlpha(`${IN}extra/luna.png`); const mg = 30;
  const x0 = Math.max(0, r.box.x0 - mg), y0 = Math.max(0, r.box.y0 - mg), x1 = Math.min(r.W - 1, r.box.x1 + mg), y1 = Math.min(r.H - 1, r.box.y1 + mg);
  await daRaw(r).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).resize({ width: 220, kernel: 'lanczos3' }).webp({ quality: 70, alphaQuality: 75 }).toFile(`${OUT}hero-luna.webp`);
  const pos = { left: +(x0 / r.W * 100).toFixed(2), top: +(y0 / r.H * 100).toFixed(2), width: +((x1 - x0 + 1) / r.W * 100).toFixed(2) };
  await (await import('node:fs/promises')).writeFile(new URL('../src/data/hero-luna.json', import.meta.url), JSON.stringify(pos) + '\n');
  console.log('ok luna', JSON.stringify(pos));
}

// 3) foglie singole: dal foglio con 8 foglie ricavo uno sprite per foglia (per farle cadere nel canvas)
{
  const r = await ritaglia(`${IN}extra/foglie.png`); const { raw, W, H } = r, N = W * H;
  const solido = (p) => raw[p * 4 + 3] > 128; const visto = new Uint8Array(N); const foglie = [];
  for (let s0 = 0; s0 < N; s0++) {
    if (visto[s0] || !solido(s0)) continue;
    const comp = [s0]; visto[s0] = 1; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0; i < comp.length; i++) {
      const p = comp[i], x = p % W, y = (p / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) if (q >= 0 && !visto[q] && solido(q)) { visto[q] = 1; comp.push(q); }
    }
    if (comp.length > 15000) foglie.push({ x0, y0, x1, y1 });
  }
  foglie.sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
  let n = 0;
  for (const f of foglie) {
    n++; const lw = f.x1 - f.x0 + 1, lh = f.y1 - f.y0 + 1;
    await daRaw(r).extract({ left: f.x0, top: f.y0, width: lw, height: lh }).resize({ width: lw >= lh ? 240 : undefined, height: lh > lw ? 240 : undefined, kernel: 'lanczos3' }).webp({ quality: 80, alphaQuality: 90 }).toFile(`${OUT}hero-foglia-${n}.webp`);
  }
  console.log('ok foglie:', n);
}

// 4) libellula in volo: ritaglio sul soggetto, trasparenza dalla luminosità (sfondo nero → trasparente)
{
  const { data, info } = await sharp(`${IN}extra/libellula-volo.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info; let x0 = W, y0 = H, x1 = 0, y1 = 0; const out = Buffer.alloc(W * H * 4);
  for (let p = 0; p < W * H; p++) {
    const m = Math.max(data[p * 3], data[p * 3 + 1], data[p * 3 + 2]); const t = Math.max(0, Math.min(1, (m - 14) / 46)); const a = t * t * (3 - 2 * t);
    out[p * 4] = data[p * 3]; out[p * 4 + 1] = data[p * 3 + 1]; out[p * 4 + 2] = data[p * 3 + 2]; out[p * 4 + 3] = Math.round(a * 255);
    if (m > 28) { const x = p % W, y = (p / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const mg = 24; x0 = Math.max(0, x0 - mg); y0 = Math.max(0, y0 - mg); x1 = Math.min(W - 1, x1 + mg); y1 = Math.min(H - 1, y1 + mg);
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).resize({ width: 520, kernel: 'lanczos3' }).webp({ quality: 82, alphaQuality: 92 }).toFile(`${OUT}hero-libellula-volo.webp`);
  console.log('ok libellula', x1 - x0 + 1, 'x', y1 - y0 + 1);
}
