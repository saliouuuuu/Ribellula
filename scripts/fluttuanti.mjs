// Oggetti botanici fluttuanti (generati con l'AI su fondo bianco) -> public/img/natura/natura-fl-<nome>-<w>.{avif,webp}
// Si usano con mix-blend-mode: multiply sulle sezioni chiare: il bianco sparisce, restano oggetto e ombra.
import sharp from 'sharp';
const IN = new URL('../foto-originali/fluttuanti/', import.meta.url).pathname;
const OUT = new URL('../public/img/natura/', import.meta.url).pathname;
for (const nome of ['sassi', 'legno', 'sfera', 'isola']) {
  for (const w of [600, 1000]) {
    const base = sharp(IN + nome + '.png').resize(w);
    await base.clone().avif({ quality: 58 }).toFile(`${OUT}natura-fl-${nome}-${w}.avif`);
    await base.clone().webp({ quality: 80 }).toFile(`${OUT}natura-fl-${nome}-${w}.webp`);
  }
}
console.log('fluttuanti ok');
