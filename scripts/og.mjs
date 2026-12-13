// Immagine per l'anteprima sui social (1200x630), dal bosco generato con AI (nessuna foto di Chiara).
import sharp from 'sharp';
const src = 'public/img/scena/hero-mondo-1400.webp';
const meta = await sharp(src).metadata();
const h = Math.round(meta.width * 630 / 1200);
await sharp(src)
  .extract({ left: 0, top: Math.round(meta.height * 0.12), width: meta.width, height: h })
  .resize(1200, 630)
  .composite([{ input: Buffer.from('<svg width="1200" height="630"><rect width="1200" height="630" fill="#10130d" opacity=".42"/><text x="80" y="360" font-family="serif" font-size="150" fill="#F6EFE3">Ribellula</text><text x="84" y="430" font-family="sans-serif" font-size="34" fill="#D9A441" letter-spacing="4">YOGA · MOVIMENTO · SOMATICA</text></svg>') }])
  .jpeg({ quality: 84 }).toFile('public/og.jpg');
console.log('og.jpg ok');
