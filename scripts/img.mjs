// npm run img — converte le immagini originali in AVIF + WebP in più larghezze.
// Sorgenti: foto-originali/sito/<nome>.(png|jpg|jpeg|webp)  (fuori da git)
// Uscita:   public/img/sito/<nome>-<larghezza>.(avif|webp)
// Le larghezze sono 800, 1200, 1600 (mai ingrandite oltre l'originale). Il nome del file è il "file" in src/data/immagini.json.
import sharp from 'sharp';
import { mkdir, readdir } from 'node:fs/promises';
import { extname, basename } from 'node:path';

const IN = new URL('../foto-originali/sito/', import.meta.url).pathname;
const OUT = new URL('../public/img/sito/', import.meta.url).pathname;
const LARGHEZZE = [800, 1200, 1600];
await mkdir(OUT, { recursive: true });
const file = (await readdir(IN)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
for (const f of file) {
  const nome = basename(f, extname(f));
  const { width } = await sharp(IN + f).metadata();
  for (const w of LARGHEZZE) {
    const r = sharp(IN + f).resize({ width: Math.min(w, width), withoutEnlargement: true, kernel: 'lanczos3' });
    await r.clone().webp({ quality: 76 }).toFile(`${OUT}${nome}-${w}.webp`);
    await r.clone().avif({ quality: 48, effort: 5 }).toFile(`${OUT}${nome}-${w}.avif`);
  }
  console.log('ok', nome, `(${width} px)`);
}
