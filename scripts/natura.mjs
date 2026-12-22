// Elementi naturali (foto-originali/elementi/*.png, su sfondo bianco, generati con l'AI) -> ritagli con trasparenza in public/img/natura/:
//   muschio (colline), campana (su muschio), rametti (uno per file), farfalle (una per file). Uso: node scripts/natura.mjs
import sharp from 'sharp';
import { mkdir, readdir, unlink } from 'node:fs/promises';
const IN = new URL('../foto-originali/elementi/', import.meta.url).pathname;
const OUT = new URL('../public/img/natura/', import.meta.url).pathname;
const SOGLIA = 236, ANELLO = 3, AMPIA = 60;
await mkdir(OUT, { recursive: true });
for (const f of await readdir(OUT)) if (/^natura-(?!fl-)/.test(f)) await unlink(OUT + f);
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


const daRaw = ({ raw, W, H }) => sharp(raw, { raw: { width: W, height: H, channels: 4 } });
// riquadro del contenuto (alpha > soglia)
const riquadro = ({ raw, W, H }, soglia = 12, margine = 8) => {
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let p = 0; p < W * H; p++) if (raw[p * 4 + 3] > soglia) { const x = p % W, y = (p / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { left: Math.max(0, x0 - margine), top: Math.max(0, y0 - margine), width: Math.min(W, x1 + margine) - Math.max(0, x0 - margine), height: Math.min(H, y1 + margine) - Math.max(0, y0 - margine) };
};
const scrivi = async (img, nome, larghezze, qW = 80, qA = 52) => {
  for (const w of larghezze) {
    const r = img.clone().resize({ width: w, withoutEnlargement: true, kernel: 'lanczos3' });
    await r.clone().webp({ quality: qW, alphaQuality: 92 }).toFile(`${OUT}natura-${nome}-${w}.webp`);
    await r.clone().avif({ quality: qA, effort: 5 }).toFile(`${OUT}natura-${nome}-${w}.avif`);
  }
};
// componenti connesse sull'alpha (dopo una piccola dilatazione per tenere insieme steli e petali): un file per elemento
const separa = async (res, nome, { min = 4000, larghezze, pad = 10 }) => {
  const { raw, W, H } = res, S = 3, w = Math.ceil(W / S), h = Math.ceil(H / S);
  const m = new Uint8Array(w * h);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (raw[(y * W + x) * 4 + 3] > 40) m[((y / S) | 0) * w + ((x / S) | 0)] = 1;
  const dil = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) dil[yy * w + xx] = 1; }
  const lab = new Int32Array(w * h), comps = [];
  for (let s = 0; s < w * h; s++) {
    if (!dil[s] || lab[s]) continue;
    const id = comps.length + 1, q = [s]; lab[s] = id; let x0 = w, y0 = h, x1 = 0, y1 = 0, n = 0;
    for (let i = 0; i < q.length; i++) { const p = q[i], x = p % w, y = (p / w) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const r of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) if (r >= 0 && dil[r] && !lab[r]) { lab[r] = id; q.push(r); } }
    comps.push({ id, x0: x0 * S, y0: y0 * S, x1: x1 * S + S, y1: y1 * S + S, n });
  }
  const buoni = comps.filter((c) => c.n * S * S > min).sort((a, b) => (Math.abs(a.y0 - b.y0) > 150 ? a.y0 - b.y0 : a.x0 - b.x0));
  let k = 0;
  for (const c of buoni) {
    k++;
    const left = Math.max(0, c.x0 - pad), top = Math.max(0, c.y0 - pad), width = Math.min(W, c.x1 + pad) - left, height = Math.min(H, c.y1 + pad) - top;
    // solo i pixel di questo elemento (le altre componenti vicine si azzerano)
    const out = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const gx = left + x, gy = top + y, l = lab[((gy / S) | 0) * w + ((gx / S) | 0)];
      if (l === c.id) { const i = (gy * W + gx) * 4, o = (y * width + x) * 4; out[o] = raw[i]; out[o + 1] = raw[i + 1]; out[o + 2] = raw[i + 2]; out[o + 3] = raw[i + 3]; }
    }
    await scrivi(sharp(out, { raw: { width, height, channels: 4 } }), `${nome}-${k}`, larghezze);
    console.log(nome, k, width + 'x' + height);
  }
};

{ const r = await ritaglia(IN + 'muschio.png', { anello: 36, morbido: true }); const bx = riquadro(r, 12, 0); await scrivi(daRaw(r).extract(bx), 'muschio', [800, 1600]); console.log('muschio', bx); }
{ const r = await ritaglia(IN + 'campana.png', { anello: 24, morbido: true }); const bx = riquadro(r, 12, 0); await scrivi(daRaw(r).extract(bx), 'campana', [800, 1600]); console.log('campana', bx); }
await separa(await ritaglia(IN + 'rametti.png', { anello: 3 }), 'ramo', { min: 6000, larghezze: [600] });
await separa(await ritaglia(IN + 'farfalle.png', { anello: 3 }), 'farfalla', { min: 20000, larghezze: [360], pad: 12 });
