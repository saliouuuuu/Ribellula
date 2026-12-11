// Prepara i livelli della hero a partire dagli originali (foto-originali/hero/*.png, NON nel repo):
//   sfondo.png (pieno), medio.png, primo-piano.png, acqua.png (su sfondo bianco → ritagliati qui).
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

async function ritaglia(file) {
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
  for (let d = 1; d <= ANELLO; d++) {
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
    else if (dist[p] <= ANELLO) {
      a = Math.max(0, Math.min(1, (228 - Math.min(r, g, b)) / 110));
      if (a > 0.02) c = [r, g, b].map((v) => Math.max(0, Math.min(255, (v - 255 * (1 - a)) / a)));
    }
    out[p * 4] = c[0]; out[p * 4 + 1] = c[1]; out[p * 4 + 2] = c[2]; out[p * 4 + 3] = Math.round(a * 255);
  }
  return { raw: out, W, H };
}

for (const f of await readdir(OUT)) if (/^hero-.*\.(avif|webp)$/.test(f)) await unlink(OUT + f);

const livelli = { sfondo: false, medio: true, 'primo-piano': true, acqua: true };
for (const [nome, taglia] of Object.entries(livelli)) {
  let img;
  if (taglia) { const { raw, W, H } = await ritaglia(`${IN}${nome}.png`); img = sharp(raw, { raw: { width: W, height: H, channels: 4 } }); }
  else img = sharp(`${IN}${nome}.png`);
  for (const w of LARGHEZZE) {
    const r = img.clone().resize({ width: w, kernel: 'lanczos3' });
    await r.clone().webp({ quality: nome === 'sfondo' ? 70 : 78, alphaQuality: 90 }).toFile(`${OUT}hero-${nome}-${w}.webp`);
    await r.clone().avif({ quality: nome === 'sfondo' ? 42 : 52, effort: 5 }).toFile(`${OUT}hero-${nome}-${w}.avif`);
  }
  console.log('ok', nome);
}
