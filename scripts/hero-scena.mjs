// Prepara l immagine della hero (argomento facoltativo: file sorgente; predefinito foto-originali/hero/scena-sentiero.jpg, fuori da git).
// Scrive public/img/scena/hero-scena-{1600,2400,1800}.{avif,webp} (1800 = telefono). Uso: node scripts/hero-scena.mjs
import sharp from 'sharp';
import { mkdir, readdir, unlink } from 'node:fs/promises';

const IN = process.argv[2] || new URL('../foto-originali/hero/scena-sentiero.jpg', import.meta.url).pathname;
const OUT = new URL('../public/img/scena/', import.meta.url).pathname;
await mkdir(OUT, { recursive: true });
for (const f of await readdir(OUT)) if (/^hero-scena-.*\.(avif|webp)$/.test(f)) await unlink(OUT + f);
const { width } = await sharp(IN).metadata();
// desktop: 1600 e 2400 (scelte dal browser); telefono: 1800, sotto i 200 KB in AVIF
const versioni = [[1600, 78, 50], [2400, 78, 48], [1800, 74, 46]];
for (const [w, qw, qa] of versioni) {
  const r = sharp(IN).resize({ width: Math.min(w, width), withoutEnlargement: true, kernel: 'lanczos3' });
  await r.clone().webp({ quality: qw }).toFile(`${OUT}hero-scena-${w}.webp`);
  await r.clone().avif({ quality: qa, effort: 5 }).toFile(`${OUT}hero-scena-${w}.avif`);
}
console.log('scena pronta (sorgente', width, 'px) in', OUT);
