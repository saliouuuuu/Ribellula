// Cuce le due estensioni (outpaint 4K) in un'unica immagine verticale e la salva in public/img/scena/hero-mondo-*.{avif,webp}
// Sorgenti (fuori da git): foto-originali/hero/verticale/{outpaint-4k.png, basso-4k.png}. Uso: node scripts/hero-mondo.mjs
import sharp from 'sharp';
import { mkdir, readdir, unlink } from 'node:fs/promises';
const D = new URL('../foto-originali/hero/verticale/', import.meta.url).pathname;
const OUT = new URL('../public/img/scena/', import.meta.url).pathname;
const W = 2751, TOP = 1796, OFF = 1328, FADE = 560;   // TOP: dove il secondo pezzo ricopre il primo; OFF: la stessa riga nel secondo
const a = await sharp(D + 'outpaint-4k.png').resize({ width: W }).toBuffer({ resolveWithObject: true });
const b = await sharp(D + 'basso-4k.png').resize({ width: W }).toBuffer({ resolveWithObject: true });
const Ha = a.info.height, Hb = b.info.height;
const hTot = TOP + (Hb - OFF);
// pezzo B ritagliato dalla riga OFF; maschera con dissolvenza nei primi FADE px
const bTaglio = await sharp(b.data).extract({ left: 0, top: OFF, width: W, height: Hb - OFF }).toBuffer();
const mask = Buffer.alloc(W * (Hb - OFF));
for (let y = 0; y < Hb - OFF; y++) mask.fill(Math.min(255, Math.round((y / FADE) * 255)), y * W, (y + 1) * W);
const bAlpha = await sharp(bTaglio).joinChannel(mask, { raw: { width: W, height: Hb - OFF, channels: 1 } }).png().toBuffer();
const base = await sharp(a.data).extract({ left: 0, top: 0, width: W, height: Math.min(Ha, TOP + FADE) }).toBuffer();
const mondo = await sharp({ create: { width: W, height: hTot, channels: 3, background: '#1b1a12' } })
  .composite([{ input: base, left: 0, top: 0 }, { input: bAlpha, left: 0, top: TOP }]).png().toBuffer();
console.log('mondo', W, 'x', hTot);
await mkdir(OUT, { recursive: true });
for (const f of await readdir(OUT)) if (/^hero-mondo-/.test(f)) await unlink(OUT + f);
for (const [w, qw, qa] of [[1400, 74, 44], [2000, 76, 46], [2751, 78, 48]]) {
  const r = sharp(mondo).resize({ width: w, kernel: 'lanczos3' });
  await r.clone().webp({ quality: qw }).toFile(`${OUT}hero-mondo-${w}.webp`);
  await r.clone().avif({ quality: qa, effort: 5 }).toFile(`${OUT}hero-mondo-${w}.avif`);
}
await sharp(mondo).resize({ height: 1800 }).jpeg({ quality: 80 }).toFile(OUT + '../../../foto-originali/hero/verticale/prev-mondo.jpg');
