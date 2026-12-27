// Dai ritagli in foto-originali/ (fuori da git) alle immagini del sito: AVIF + WebP con trasparenza, più misure.
// node scripts/scene.mjs [nome…]   senza nomi le rifà tutte
import sharp from 'sharp';
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
const C = 'foto-originali/chiara/', R = C + 'ritagli/', S = 'foto-originali/scene/';
// nome: [sorgente, cartella, larghezze, qualità avif, ritaglio opzionale { left, top, width, height } in frazioni]
const lavori = {
  roccia: [R + 'roccia.png', 'foto', [900, 1500, 2400], 56],
  alta: [R + 'alta.png', 'foto', [420, 800], 60],
  arco: [R + 'arco.png', 'foto', [800, 1500], 60],
  affondo: [R + 'affondo.png', 'foto', [600, 1100], 56],
  spaccata: [R + 'spaccata.png', 'foto', [800, 1500], 56],
  laterale: [R + 'laterale.png', 'foto', [600, 1100], 56],
  mezzaluna: [R + 'mezzaluna.png', 'foto', [420, 800], 56],
  corvo: [R + 'corvo.png', 'foto', [420, 800], 56],
  testa: [R + 'testa.png', 'foto', [320, 620], 56],
  verticale: [R + 'verticale.png', 'foto', [420, 800], 56],
  guerriero: [R + 'guerriero.png', 'foto', [240, 480], 56],
  ulivi: [C + 'DSCF8648.jpg', 'foto', [800, 1400, 2200], 54],
  'ulivi-figura': [R + 'ulivi-figura.png', 'foto', [800, 1400, 2200], 52],   // stessa foto di «ulivi», solo lei: la spirale passa dietro
  apertura: [R + 'apertura.png', 'foto', [500, 1000], 58],   // stessa foto di «stanza»: la figura esce dal telefono
  stanza: [C + 'DSCF8862.jpg', 'foto', [700, 1300], 50],
  scoglio: [C + 'DSCF8551.jpg', 'foto', [900, 1600, 2400], 52],
  sorriso: [R + 'sorriso.png', 'foto', [260, 520], 60],
  ciao: [R + 'ciao.png', 'foto', [500, 1000], 60],
  'giorno-vigna': [C + 'DSCF9177.jpg', 'foto', [600, 1000], 50],
  'giorno-ulivo': [C + 'DSCF8676.jpg', 'foto', [600, 1000], 50],
  'giorno-mare': [C + 'DSCF8604.jpg', 'foto', [600, 1000], 50],
  'giorno-cielo': [C + 'DSCF9046.jpg', 'foto', [600, 1000], 50],
  'giorno-filari': [C + 'DSCF9134.jpg', 'foto', [900, 1500], 50],
  crinale: [S + 'crinale.png', 'scene', [900, 1300, 1700, 2200, 2800], 50],
  'libellula-ali': [S + 'libellula-ali.png', 'scene', [320, 640], 62],
  'libellula-corpo': [S + 'libellula-corpo.png', 'scene', [320, 640], 62],
  luna: [S + 'luna.png', 'scene', [720], 58],
  campana: [S + 'campana.png', 'scene', [800, 1600], 52],
  banco: [S + 'banco.png', 'scene', [900, 1400], 60],
  velo: [S + 'velo.png', 'scene', [700, 1400], 42],
};
const F = 'src/data/scene.json', misure = existsSync(F) ? JSON.parse(readFileSync(F, 'utf8')) : {};
const voglio = process.argv.slice(2);
for (const [nome, [src, dir, larghezze, q]] of Object.entries(lavori)) {
  if (voglio.length && !voglio.includes(nome)) continue;
  mkdirSync(`public/img/${dir}`, { recursive: true });
  const m = await sharp(src).rotate().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = m.info, w = larghezze.filter((x) => x <= W * 1.02), riga = [];
  await Promise.all(w.map(async (x) => {
    const base = sharp(m.data).resize(x, null, { kernel: 'lanczos3' });
    await base.clone().avif({ quality: q, effort: 5, chromaSubsampling: '4:2:0' }).toFile(`public/img/${dir}/${nome}-${x}.avif`);
    await base.clone().webp(dir === 'scene' && x === 1400 ? { quality: 50, alphaQuality: 55, effort: 5 } : { quality: 80, alphaQuality: 88, effort: 5 }).toFile(`public/img/${dir}/${nome}-${x}.webp`);
    riga.push(`${x}: ${Math.round(statSync(`public/img/${dir}/${nome}-${x}.avif`).size / 1024)}/${Math.round(statSync(`public/img/${dir}/${nome}-${x}.webp`).size / 1024)}`);
  }));
  misure[nome] = { dir, w: W, h: H, larghezze: w };
  console.log(nome.padEnd(16), `${W}x${H}`.padEnd(11), riga.sort((a, b) => parseInt(a) - parseInt(b)).join('  '), 'KB avif/webp');
}
writeFileSync(F, JSON.stringify(misure, null, 1) + '\n');
