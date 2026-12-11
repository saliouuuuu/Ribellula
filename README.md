# Ribellula

Sito di Ribellula (yoga, movimento e somatica). Astro statico, pubblicato come asset di un Cloudflare Worker.

Repository pubblico: qui non vanno foto, brief, prezzi o dati della cliente. I contenuti mancanti sono segnati nel sito come `[DA CLIENTE: …]`.

## Comandi
- `npm run dev` anteprima di sviluppo
- `npm run build` genera `dist/`
- `npm run preview` serve `dist/` con Wrangler (stesso comportamento del deploy)

## Dove si cambiano le cose
- Link Payhip: `src/config/payhip.ts` (vuoto = il bottone mostra il segnaposto)
- Contatti: `src/config/contatti.ts`; newsletter: `src/config/newsletter.ts`
- Lezioni ed esperienze: `src/data/*.json`
- Articoli: file Markdown in `content/appunti/`
- Livelli della hero: originali in `foto-originali/hero/` (fuori da git), poi `node scripts/hero.mjs` li ritaglia e scrive `public/img/hero/`

`archivio/demo-2026-11/` contiene la demo precedente, non più pubblicata da questo ramo.

## Logo
Il logo completo (incisione) sta in `foto-originali/logo-libellula.png` (fuori da git). `node scripts/logo.mjs` ricava le versioni trasparenti per fondi chiari e scuri in `public/img/logo/`. Il marchio semplificato (header, favicon, divisori) è `src/components/Libellula.astro`. Per cambiare logo: sostituire il PNG e rilanciare lo script.

## Hero: scena e ingresso nel bosco
La hero usa un video di sfondo (solo desktop, `public/video/hero-scena.{mp4,webm}`) con la sua prima immagine (`public/img/scena/`), caricato dopo la pagina e fermo fuori schermo, con movimento ridotto o risparmio dati. Scorrendo, la camera "avanza" (zoom) e il fogliame sfila ai bordi.
Per cambiare scena: mettere il nuovo MP4 in `foto-originali/video/hero-scena.mp4` (fuori da git) e lanciare `bash scripts/hero-scena.sh` (serve ffmpeg). Il fogliame che sfila viene da `foto-originali/hero/primo-piano.png` con `node scripts/hero.mjs`.
