// Lastra b/n dell'affondo di Chiara: il bianco diventa trasparenza (equivale al multiply, ma non dipende dallo sfondo).
// Legge public/img/foto/affondo-chiara-*.webp (cartella ignorata da git) e scrive affondo-chiara-t-*.{avif,webp}.
import sharp from 'sharp';
const D = new URL('../public/img/foto/', import.meta.url).pathname;
for (const w of [800, 1200, 1600]) {
  const { data, info } = await sharp(`${D}affondo-chiara-${w}.webp`).greyscale().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < data.length; i++) {
    let l = (data[i] * 1.14 - 128) * 1.06 + 128; l = Math.max(0, Math.min(255, l));
    const a = Math.max(0, Math.min(1, (255 - l) / 215));
    out[i * 4] = 31; out[i * 4 + 1] = 31; out[i * 4 + 2] = 33; out[i * 4 + 3] = Math.round(a * 255);
  }
  const img = sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
  await img.clone().webp({ quality: 82, alphaQuality: 90 }).toFile(`${D}affondo-chiara-t-${w}.webp`);
  await img.clone().avif({ quality: 60 }).toFile(`${D}affondo-chiara-t-${w}.avif`);
}
console.log('stampa ok');
