// Immagine che compare quando il link del sito viene condiviso (1200x630): è la scena della home, senza pulsanti.
//   public/og.jpg           senza foto di Chiara, sta nel repository
//   public/img/foto/og.jpg  con Chiara, fuori da git: se c'è, il sito usa questa
// Uso: npm run build, servire dist/ su una porta, poi: node scripts/og.mjs http://localhost:4399   (serve Playwright)
import { createRequire } from 'node:module';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] ?? 'http://localhost:4399';
const stile = `
  .testata, .azioni, .l-testo { display: none !important; }
  .js .attesa .entra, .entra { transition: none !important; opacity: 1 !important; transform: none !important; }
  .nebbia-m { animation: none !important; }
  .hero { --pav: 5.2rem !important; min-height: 0 !important; }
  .l-parola { top: 4rem !important; }
  .l-parola .parolona { font-size: 292px !important; }
  .l-parola .ins-hero { --ins: 104px !important; }
  .og-riga { position: absolute; z-index: 9; left: 0; right: 0; bottom: 30px; margin: 0; max-width: none; text-align: center; font: 640 34px/1 var(--font); letter-spacing: -.035em; color: var(--ink); }
`;
const b = await chromium.launch();
for (const [uscita, conChiara] of [['public/og.jpg', false], ['public/img/foto/og.jpg', true]]) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  await p.goto(base + '/'); await p.waitForTimeout(6500);
  await p.addStyleTag({ content: stile + (conChiara ? '' : '.l-chiara { visibility: hidden !important; } .l-crinale { bottom: -1.5rem !important; }') });
  await p.evaluate(() => { const r = document.createElement('p'); r.className = 'og-riga'; r.textContent = 'Yoga e movimento, ad Alba e online'; document.querySelector('[data-hero]').append(r); });
  await p.waitForTimeout(700);
  const s = await sharp(await p.screenshot()).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile(uscita);
  console.log(uscita, Math.round(s.size / 1024) + ' KB'); await p.close();
}
await b.close();
