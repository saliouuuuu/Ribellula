// Prepara la luna piena (foto-originali/luna/luna-piena.png, fuori da git): ritaglia il disco, lo rende trasparente fuori dal bordo
// e scrive public/img/yoga/luna-{600,1000}.{avif,webp} + stampa raggio/centro. Uso: node scripts/luna.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const IN = new URL('../foto-originali/luna/luna-piena.png', import.meta.url).pathname;
const OUT = new URL('../public/img/yoga/', import.meta.url).pathname;
await mkdir(OUT, { recursive: true });
const { data, info } = await sharp(IN).greyscale().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
let x0 = W, x1 = 0, y0 = H, y1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[y * W + x] > 48) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = ((x1 - x0) + (y1 - y0)) / 4;
console.log({ W, H, cx, cy, r });
const lato = Math.round(r * 2 * 1.02), left = Math.round(cx - lato / 2), top = Math.round(cy - lato / 2);
const rr = lato / 2 * 0.972;
const maschera = Buffer.from(`<svg width="${lato}" height="${lato}"><circle cx="${lato / 2}" cy="${lato / 2}" r="${rr}" fill="#fff"/></svg>`);
const ritaglio = await sharp(IN).extract({ left, top, width: lato, height: lato }).ensureAlpha()
  .composite([{ input: await sharp(maschera).blur(.8).png().toBuffer(), blend: 'dest-in' }]).png().toBuffer();
for (const w of [600, 1000]) {
  const r2 = sharp(ritaglio).resize({ width: w, kernel: 'lanczos3' });
  await r2.clone().webp({ quality: 84, alphaQuality: 100 }).toFile(`${OUT}luna-${w}.webp`);
  await r2.clone().avif({ quality: 62, effort: 5 }).toFile(`${OUT}luna-${w}.avif`);
}
