// Ricava dal logo originale (foto-originali/logo-libellula.png, NON nel repo) le versioni per il sito:
// sfondo trasparente, versione per fondi chiari e per fondi scuri.
// Uso: node scripts/logo.mjs
import sharp from 'sharp';

const SRC = new URL('../foto-originali/logo-libellula.png', import.meta.url).pathname;
const OUT = new URL('../public/img/logo/', import.meta.url).pathname;
const BG = [246, 238, 227];
const CARTA = [246, 239, 227];

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;

function build(chiaro) {
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    let a = 0;
    for (let k = 0; k < 3; k++) a = Math.max(a, (BG[k] - data[i + k]) / BG[k]);
    if (a < 0.035) continue; // sfondo: trasparente
    a = Math.min(a, 1);
    let c = [0, 1, 2].map((k) => Math.max(0, Math.min(255, (data[i + k] - (1 - a) * BG[k]) / a)));
    const oro = c[0] - c[2] > 40;
    if (chiaro) c = oro ? [217, 164, 65] : CARTA;
    out[j] = c[0]; out[j + 1] = c[1]; out[j + 2] = c[2]; out[j + 3] = Math.round(a * 255);
  }
  return out;
}

for (const [nome, chiaro] of [['scuro', false], ['chiaro', true]]) {
  const raw = build(chiaro);
  for (const w of [600, 1200]) {
    await sharp(raw, { raw: { width, height, channels: 4 } })
      .resize({ width: w, kernel: 'lanczos3' })
      .webp({ quality: 92, alphaQuality: 100 })
      .toFile(`${OUT}libellula-${nome}-${w}.webp`);
  }
}
console.log('logo generato in', OUT);
