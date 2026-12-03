// Genera i livelli SEGNAPOSTO della hero (bosco disegnato a codice, nessuna foto).
// Sostituirli: mettere in public/img/hero/ file con gli stessi nomi
//   hero-sfondo-{800,1600,2400}.{avif,webp}, hero-medio-…, hero-primo-piano-… (con trasparenza)
// Uso: node scripts/hero-segnaposto.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const W = 2400, H = 1350;
const OUT = new URL('../public/img/hero/', import.meta.url).pathname;
await mkdir(OUT, { recursive: true });

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const f = (n) => n.toFixed(1);

function sfondo() {
  const r = rng(7);
  let alberi = '';
  for (let i = 0; i < 70; i++) {
    const x = r() * W, w = 14 + r() * 38, op = 0.12 + r() * 0.3, top = -20, h = H * (0.55 + r() * 0.45);
    alberi += `<rect x="${f(x)}" y="${top}" width="${f(w)}" height="${f(h)}" fill="#0c1a12" opacity="${f(op * 10) / 10}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1b13"/><stop offset=".55" stop-color="#1c3425"/><stop offset="1" stop-color="#2d4a35"/></linearGradient>
    <radialGradient id="l" cx=".72" cy=".12" r=".7"><stop offset="0" stop-color="#e8b85a" stop-opacity=".55"/><stop offset=".45" stop-color="#d9a441" stop-opacity=".16"/><stop offset="1" stop-color="#d9a441" stop-opacity="0"/></radialGradient>
    <linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bfa4" stop-opacity="0"/><stop offset="1" stop-color="#b9c8ad" stop-opacity=".55"/></linearGradient>
    <filter id="b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#c)"/>
  <g filter="url(#b)">${alberi}</g>
  <rect width="${W}" height="${H}" fill="url(#l)"/>
  <rect y="${H * 0.55}" width="${W}" height="${H * 0.45}" fill="url(#h)"/>
</svg>`;
}

function medio() {
  const r = rng(21);
  const xs = [150, 520, 930, 1330, 1760, 2180];
  let t = '';
  xs.forEach((x, i) => {
    const w = 120 + r() * 110, lean = (r() - 0.5) * 40;
    t += `<path d="M${f(x - w / 2)} ${H + 10} L${f(x - w / 2 * 0.7 + lean)} -10 L${f(x + w / 2 * 0.7 + lean)} -10 L${f(x + w / 2)} ${H + 10} Z" fill="url(#t)"/>
          <path d="M${f(x + w / 2 * 0.15)} ${H + 10} L${f(x + w / 2 * 0.1 + lean)} -10 L${f(x + w / 2 * 0.7 + lean)} -10 L${f(x + w / 2)} ${H + 10} Z" fill="#d9a441" opacity=".09"/>`;
    if (i % 2 === 0) t += `<path d="M${f(x + lean)} ${H * 0.35} q ${f(w * 1.6)} -${f(H * 0.08)} ${f(w * 2.6)} -${f(H * 0.2)}" stroke="#0b150f" stroke-width="${f(w * 0.12)}" fill="none" stroke-linecap="round"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#0a130d"/><stop offset=".7" stop-color="#16241a"/><stop offset="1" stop-color="#22362a"/></linearGradient>
  <filter id="b"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
  <g filter="url(#b)" opacity=".92">${t}</g></svg>`;
}

function primoPiano() {
  const r = rng(99);
  const foglia = (x, y, len, ang, col, op) => {
    const w = len * 0.28;
    return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})" d="M0 0 C ${f(w)} ${f(-len * 0.25)} ${f(w)} ${f(-len * 0.75)} 0 ${f(-len)} C ${f(-w)} ${f(-len * 0.75)} ${f(-w)} ${f(-len * 0.25)} 0 0 Z" fill="${col}" opacity="${op}"/>`;
  };
  const cols = ['#0b1710', '#102418', '#17301f', '#1f3d29'];
  let g = '';
  const felce = (x, y, base, dir) => {
    for (let i = 0; i < 16; i++) {
      const a = dir * (18 + i * 7) + (r() - 0.5) * 10, len = base * (0.55 + r() * 0.6);
      g += foglia(x, y, len, a, cols[(r() * cols.length) | 0], 0.95);
    }
  };
  felce(60, H + 30, 620, 1); felce(260, H + 40, 420, -1); felce(W - 80, H + 30, 640, -1);
  felce(W - 330, H + 40, 440, 1); felce(W * 0.5, H + 60, 360, 1); felce(W * 0.5 + 220, H + 60, 300, -1);
  // ramo in alto a sinistra
  g += `<path d="M-20 70 C 380 120 700 40 980 150" stroke="#0a140e" stroke-width="22" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 12; i++) g += foglia(120 + i * 70, 85 + Math.sin(i) * 25, 170 + r() * 90, 120 + r() * 70, cols[(r() * 4) | 0], 0.95);
  // fiorellini
  let fi = '';
  for (let i = 0; i < 16; i++) { const x = 80 + r() * (W - 160), y = H - 30 - r() * 220; fi += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(5 + r() * 7)}" fill="${i % 3 ? '#f3e7cf' : '#d9a441'}" opacity=".85"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><filter id="b"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
  <g filter="url(#b)">${g}${fi}</g></svg>`;
}

const livelli = { sfondo: sfondo(), medio: medio(), 'primo-piano': primoPiano() };
for (const [nome, svg] of Object.entries(livelli)) {
  const base = sharp(Buffer.from(svg));
  for (const w of [800, 1600, 2400]) {
    const img = base.clone().resize({ width: w });
    await img.clone().webp({ quality: nome === 'sfondo' ? 62 : 72, alphaQuality: 80 }).toFile(`${OUT}hero-${nome}-${w}.webp`);
    await img.clone().avif({ quality: nome === 'sfondo' ? 38 : 50, effort: 4 }).toFile(`${OUT}hero-${nome}-${w}.avif`);
  }
}
console.log('livelli segnaposto generati in', OUT);
