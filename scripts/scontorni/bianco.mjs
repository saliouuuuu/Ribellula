// Ritaglia un oggetto fotografato su fondo bianco: toglie il bianco che tocca il bordo o è ampio, ricava la trasparenza dei bordi sfocati.
// Uso: node scripts/scontorni/bianco.mjs <origine.png> <uscita.png> [anello=24]
//   la campana: node scripts/scontorni/bianco.mjs foto-originali/elementi/campana.png foto-originali/scene/campana.png 24
import sharp from 'sharp';
const SOGLIA = 236, AMPIA = 60;
async function ritaglia(file, { anello = 3, morbido = false } = {}) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, N = W * H;
  const bianco = (p) => Math.min(data[p * 3], data[p * 3 + 1], data[p * 3 + 2]) >= SOGLIA;
  // componenti di "bianco": si tolgono quelle che toccano il bordo o sono ampie (cielo tra i rami);
  // le piccole (licheni, petali) restano.
  const sfondo = new Uint8Array(N), visto = new Uint8Array(N);
  for (let s0 = 0; s0 < N; s0++) {
    if (visto[s0] || !bianco(s0)) continue;
    const comp = [s0]; visto[s0] = 1; let tocca = false;
    for (let i = 0; i < comp.length; i++) {
      const p = comp[i], x = p % W, y = (p / W) | 0;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) tocca = true;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1])
        if (q >= 0 && !visto[q] && bianco(q)) { visto[q] = 1; comp.push(q); }
    }
    if (tocca || comp.length >= AMPIA) for (const p of comp) sfondo[p] = 1;
  }
  // distanza dal bordo dello sfondo (BFS, fino a ANELLO px)
  const dist = new Uint8Array(N).fill(255); let fronte = [];
  for (let p = 0; p < N; p++) if (sfondo[p]) { dist[p] = 0; fronte.push(p); }
  for (let d = 1; d <= anello; d++) {
    const nuovo = [];
    for (const p of fronte) { const x = p % W, y = (p / W) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1])
        if (q >= 0 && dist[q] === 255) { dist[q] = d; nuovo.push(q); } }
    fronte = nuovo;
  }
  const out = Buffer.alloc(N * 4);
  for (let p = 0; p < N; p++) {
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
    let a = 1, c = [r, g, b];
    if (sfondo[p]) a = 0;
    else if (dist[p] <= anello) {
      // bordi netti: rampa stretta; bordi sfocati (foglie fuori fuoco): si ricava la trasparenza dal bianco mescolato
      a = morbido ? Math.max(0, Math.min(1, (255 - Math.min(r, g, b)) / 195)) : Math.max(0, Math.min(1, (228 - Math.min(r, g, b)) / 110));
      if (a > 0.02) c = [r, g, b].map((v) => Math.max(0, Math.min(255, (v - 255 * (1 - a)) / a)));
    }
    out[p * 4] = c[0]; out[p * 4 + 1] = c[1]; out[p * 4 + 2] = c[2]; out[p * 4 + 3] = Math.round(a * 255);
  }
  return { raw: out, W, H };
}
// riquadro del contenuto (alpha > soglia)
const riquadro = ({ raw, W, H }, soglia = 12, margine = 8) => {
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let p = 0; p < W * H; p++) if (raw[p * 4 + 3] > soglia) { const x = p % W, y = (p / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { left: Math.max(0, x0 - margine), top: Math.max(0, y0 - margine), width: Math.min(W, x1 + margine) - Math.max(0, x0 - margine), height: Math.min(H, y1 + margine) - Math.max(0, y0 - margine) };
};
const [, , origine, uscita, anello = '24'] = process.argv;
const r = await ritaglia(origine, { anello: +anello, morbido: +anello > 6 }), b = riquadro(r, 12, 0);
await sharp(r.raw, { raw: { width: r.W, height: r.H, channels: 4 } }).extract(b).png().toFile(uscita);
console.log(uscita, `${b.width}x${b.height}`);
