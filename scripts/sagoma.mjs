// Sagoma di Chiara: unisce il ritaglio automatico (figura) con lo scoglio e la mano recuperati dall'originale.
// Ingressi (fuori da git): foto-originali/chiara/ritagli/{ritratto-src.jpg,ritratto-sagoma.png}. Uscita: public/img/foto/ritratto-sagoma-{800,1200}.{avif,webp}
import sharp from 'sharp';
const D = new URL('../foto-originali/chiara/ritagli/', import.meta.url).pathname;
const OUT = new URL('../public/img/foto/', import.meta.url).pathname;
const W = 1536, H = 2048;
const taglio = await sharp(D + 'ritratto-sagoma.png').ensureAlpha().raw().toBuffer();              // RGBA
const rgb = await sharp(D + 'ritratto-src.jpg').resize(W, H).removeAlpha().raw().toBuffer();         // RGB
let y0 = H, y1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (taglio[(y * W + x) * 4 + 3] > 40) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
const yRoccia = Math.round(y0 + (y1 - y0) * 0.62);   // sotto questa riga si recupera la roccia
console.log({ y0, y1, yRoccia });
const roccia = Buffer.alloc(W * H);
for (let y = yRoccia; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, R = rgb[i * 3], B = rgb[i * 3 + 2], lum = 0.3 * R + 0.59 * rgb[i * 3 + 1] + 0.11 * B;
  roccia[i] = taglio[i * 4 + 3] > 20 ? 0 : (lum < 150 || R - B > 28 ? 255 : 0);   // la figura non conta come roccia
}
// chiusura morfologica (riempie i riflessi chiari sulla roccia): dilata e poi erodi
const ch = async (buf, sigma, soglia, inverti) => { const o = await sharp(buf, { raw: { width: W, height: H, channels: 1 } }).blur(sigma).extractChannel(0).raw().toBuffer(); return Buffer.from(o.map((v) => (v > soglia ? 255 : 0))); };
const dil = await ch(roccia, 9, 40), chiusa = await ch(dil, 9, 215);
// la roccia è piena: sotto il suo profilo superiore (per ogni colonna) tutto è roccia
const cima = new Int32Array(W).fill(H);
for (let x = 0; x < W; x++) { for (let y = yRoccia; y < H; y++) if (chiusa[y * W + x]) { cima[x] = y; break; } }
const liscia = new Int32Array(W); const fin = 9;
for (let x = 0; x < W; x++) { const v = []; for (let k = -fin; k <= fin; k++) v.push(cima[Math.min(W - 1, Math.max(0, x + k))]); v.sort((p, q) => p - q); liscia[x] = v[fin]; }
const alfa = Buffer.alloc(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; alfa[i] = Math.max(taglio[i * 4 + 3], y >= liscia[x] ? 255 : 0); }
// bordo morbido e dissolvenza verso il basso (la base si perde nella carta)
const morbida = await sharp(alfa, { raw: { width: W, height: H, channels: 1 } }).blur(1.6).extractChannel(0).raw().toBuffer();
const out = Buffer.alloc(W * H * 4);
const fine = y1 + 520, inizio = y1 + 120;
for (let y = 0; y < H; y++) { const f = y < inizio ? 1 : Math.max(0, 1 - (y - inizio) / (fine - inizio)); for (let x = 0; x < W; x++) { const i = y * W + x; out[i * 4] = rgb[i * 3]; out[i * 4 + 1] = rgb[i * 3 + 1]; out[i * 4 + 2] = rgb[i * 3 + 2]; out[i * 4 + 3] = Math.round(morbida[i] * f); } }
let bx0 = W, bx1 = 0, by0 = H, by1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (out[(y * W + x) * 4 + 3] > 8) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
const t = { data: await sharp(out, { raw: { width: W, height: H, channels: 4 } }).extract({ left: bx0, top: by0, width: bx1 - bx0 + 1, height: by1 - by0 + 1 }).png().toBuffer(), info: { width: bx1 - bx0 + 1, height: by1 - by0 + 1 } };
console.log('sagoma', t.info.width, t.info.height);
for (const w of [800, 1200, 1600]) {
  const r = sharp(t.data).resize({ width: Math.min(w, t.info.width), kernel: 'lanczos3' });
  await r.clone().webp({ quality: 84, alphaQuality: 100 }).toFile(`${OUT}ritratto-sagoma-${w}.webp`);
  await r.clone().avif({ quality: 60, effort: 5 }).toFile(`${OUT}ritratto-sagoma-${w}.avif`);
}
await sharp(t.data).resize({ width: 700 }).png().toFile(D + 'anteprima.png');
