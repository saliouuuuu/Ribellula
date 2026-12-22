# Ribellula

Sito di Ribellula (yoga, movimento e somatica). Astro statico, pubblicato come asset di un Cloudflare Worker.

Repository pubblico: qui non vanno foto, brief, prezzi o dati della cliente. Il sito esce sempre pulito; con `PUBLIC_BOZZA=1 npm run build` compaiono in giallo, come `[DA CLIENTE: …]`, i contenuti che mancano ancora.

## Comandi
- `npm run dev` anteprima di sviluppo
- `npm run build` genera `dist/`
- `npm run preview` serve `dist/` con Wrangler (stesso comportamento del deploy)

## Immagini
Originali in `foto-originali/sito/<nome>.png` (fuori da git). `npm run img` li converte in AVIF + WebP (800, 1200, 1600 px) in `public/img/sito/`. Ruolo, file, testo alternativo e proporzione di ogni immagine sono in `src/data/immagini.json`; il componente `Foto` mostra il segnaposto finché il file non c'è (es. `ritratto-chiara`, che aspetta le foto del fotografo).

## Dove si cambiano le cose
- Link Payhip: `src/config/payhip.ts` (vuoto = il pulsante apre WhatsApp con il messaggio già scritto)
- Contatti: `src/config/contatti.ts`; newsletter: `src/config/newsletter.ts`
- Lezioni ed esperienze: `src/data/*.json`
- Articoli: file Markdown in `content/appunti/`
- Livelli della hero: originali in `foto-originali/hero/` (fuori da git), poi `node scripts/hero.mjs` li ritaglia e scrive `public/img/hero/`

`archivio/demo-2026-11/` contiene la demo precedente, non più pubblicata da questo ramo.

## Logo
Il logo completo (incisione) sta in `foto-originali/logo-libellula.png` (fuori da git). `node scripts/logo.mjs` ricava le versioni trasparenti per fondi chiari e scuri in `public/img/logo/`. Il marchio semplificato (header, favicon, divisori) è `src/components/Libellula.astro`. Per cambiare logo: sostituire il PNG e rilanciare lo script.

## Hero: livelli, luce e movimento
La hero è fatta di livelli sopra l'immagine del sentiero (`public/img/scena/`): tronchi, acqua, fogliame, ramo alto e sottobosco (ritagliati da sfondo bianco), raggi, nebbia, bokeh, luna e ragnatela (luce su sfondo nero, convertita in trasparenza), foglie che cadono e libellula in volo. All'apertura la scena si compone; scorrendo i livelli si separano (profondità) e la camera avanza.
Originali in `foto-originali/hero/` e `foto-originali/hero/extra/` (fuori da git). `node scripts/hero.mjs` genera tutto in `public/img/hero/` (e la posizione della luna in `src/data/hero-luna.json`); `node scripts/hero-scena.mjs` l'immagine del sentiero.

## Immagini
Originali in `foto-originali/sito/<nome>.png` (fuori da git). `npm run img` li converte in AVIF + WebP (800, 1200, 1600 px) in `public/img/sito/`. Ruolo, file, testo alternativo e proporzione di ogni immagine sono in `src/data/immagini.json`; il componente `Foto` mostra il segnaposto finché il file non c'è (es. `ritratto-chiara`, che aspetta le foto del fotografo).

## Dove si cambiano le cose
- Link Payhip: `src/config/payhip.ts` (vuoto = il pulsante apre WhatsApp con il messaggio già scritto)
- Contatti: `src/config/contatti.ts`; newsletter: `src/config/newsletter.ts`
- Lezioni ed esperienze: `src/data/*.json`
- Articoli: file Markdown in `content/appunti/`
- Livelli della hero: originali in `foto-originali/hero/` (fuori da git), poi `node scripts/hero.mjs` li ritaglia e scrive `public/img/hero/`

`archivio/demo-2026-11/` contiene la demo precedente, non più pubblicata da questo ramo.

## Logo
Il logo completo (incisione) sta in `foto-originali/logo-libellula.png` (fuori da git). `node scripts/logo.mjs` ricava le versioni trasparenti per fondi chiari e scuri in `public/img/logo/`. Il marchio semplificato (header, favicon, divisori) è `src/components/Libellula.astro`. Per cambiare logo: sostituire il PNG e rilanciare lo script.

## Hero: immagine e ingresso nel bosco
La hero usa una sola immagine (`public/img/scena/`) con raggi di luce, nebbia, lucciole e polvere (un solo canvas). Scorrendo, la camera "avanza" (zoom) e il fogliame sfila ai bordi.
Per cambiare immagine: mettere il file in `foto-originali/hero/scena-sentiero.jpg` (fuori da git) e lanciare `node scripts/hero-scena.mjs`. Il fogliame che sfila viene da `foto-originali/hero/primo-piano.png` con `node scripts/hero.mjs`.
