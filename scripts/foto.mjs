// Foto del fotografo (foto-originali/chiara/*.jpg, FUORI da git) -> public/img/foto/<ruolo>-{800,1200,1600}.{avif,webp} (anch'esso fuori da git).
// Ritagli decisi qui: proporzione e punto di interesse per ogni ruolo. Uso: node scripts/foto.mjs [ruolo]
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const IN = new URL('../foto-originali/chiara/', import.meta.url).pathname;
const OUT = new URL('../public/img/foto/', import.meta.url).pathname;
await mkdir(OUT, { recursive: true });
// pos = centro del ritaglio (0-1) sull'immagine orientata; r = larghezza/altezza finale
const RUOLI = {
  'ritratto-chiara': { file: 'DSCF8421.jpg', r: 0.618, pos: [0.5, 0.5] },        // sezione "Chi sono", con la spirale aurea
  'affondo-chiara': { file: 'DSCF8506.jpg', r: 1.618, pos: [0.5, 0.56] },        // il limite del corpo, con la spirale aurea
  'pratica-dal-vivo': { file: 'DSCF8547.jpg', r: 0.75, pos: [0.5, 0.5] },
  'pratica-online': { file: 'DSCF8499.jpg', r: 0.75, pos: [0.5, 0.45] },
  'pratica-videoteca': { file: 'DSCF8517.jpg', r: 0.75, pos: [0.5, 0.5] },
  'esperienze-chiara': { file: 'DSCF8551.jpg', r: 1.7778, pos: [0.5, 0.5] },
};
const solo = process.argv[2];
for (const [ruolo, c] of Object.entries(RUOLI)) {
  if (solo && solo !== ruolo) continue;
  const base = sharp(IN + c.file).rotate();
  const { width: W, height: H } = await base.clone().toBuffer({ resolveWithObject: true }).then((o) => o.info);
  let w = W, h = Math.round(W / c.r);
  if (h > H) { h = H; w = Math.round(H * c.r); }
  const left = Math.max(0, Math.min(W - w, Math.round(c.pos[0] * W - w / 2)));
  const top = Math.max(0, Math.min(H - h, Math.round(c.pos[1] * H - h / 2)));
  const ritaglio = await sharp(IN + c.file).rotate().extract({ left, top, width: w, height: h }).toBuffer();
  for (const larg of [800, 1200, 1600]) {
    const r = sharp(ritaglio).resize({ width: larg, withoutEnlargement: true, kernel: 'lanczos3' });
    await r.clone().webp({ quality: 80 }).toFile(`${OUT}${ruolo}-${larg}.webp`);
    await r.clone().avif({ quality: 52, effort: 4 }).toFile(`${OUT}${ruolo}-${larg}.avif`);
  }
  console.log('ok', ruolo, `${w}x${h}`);
}
