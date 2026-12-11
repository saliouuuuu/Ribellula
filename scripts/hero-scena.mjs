// Prepara l immagine della hero (argomento facoltativo: file sorgente; predefinito foto-originali/hero/scena-sentiero.jpg, fuori da git).
// Scrive public/img/scena/hero-scena-{800,1600,2400}.{avif,webp}. Uso: node scripts/hero-scena.mjs
import sharp from 'sharp';
import { mkdir, readdir, unlink } from 'node:fs/promises';

const IN = process.argv[2] || new URL('../foto-originali/hero/scena-sentiero.jpg', import.meta.url).pathname;
const OUT = new URL('../public/img/scena/', import.meta.url).pathname;
await mkdir(OUT, { recursive: true });
for (const f of await readdir(OUT)) if (/^hero-scena-.*\.(avif|webp)$/.test(f)) await unlink(OUT + f);
const { width } = await sharp(IN).metadata();
for (const w of [800, 1600, 2400]) {
  const larghezza = Math.min(w, width);
  const r = sharp(IN).resize({ width: larghezza, withoutEnlargement: true, kernel: 'lanczos3' });
  await r.clone().webp({ quality: 78 }).toFile(`${OUT}hero-scena-${w}.webp`);
  await r.clone().avif({ quality: 50, effort: 5 }).toFile(`${OUT}hero-scena-${w}.avif`);
}
console.log('scena pronta (sorgente', width, 'px) in', OUT);
