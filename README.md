# Ribellula

Sito di Ribellula (yoga, movimento e somatica). Astro statico, pubblicato come asset di un Cloudflare Worker.

Repository pubblico: qui non vanno foto, brief, prezzi o dati della cliente. Il sito esce sempre pulito; con `PUBLIC_BOZZA=1 npm run build` compaiono in giallo, come `[DA CLIENTE: …]`, i contenuti che mancano ancora.

## Comandi
- `npm run dev` anteprima di sviluppo
- `npm run build` genera `dist/`
- `npm run preview` serve `dist/` con Wrangler (stesso comportamento del deploy)
- `npm run img` rifà le immagini dai ritagli (vedi sotto)

## Dove si cambiano le cose
- Vendita: `src/config/payhip.ts` (link, prezzi, giorni di prova; vuoto = il pulsante apre WhatsApp con il messaggio già scritto). Guida: `docs/PAYHIP.md`
- Prezzi e informazioni pratiche delle lezioni ad Alba: `src/config/pratico.ts`; settimane di pausa: `src/data/pause.json`
- Frasi di chi pratica con Chiara: `src/data/voci.json`; elenco della videoteca: `src/data/videoteca.json`
- Dati legali (privacy, piede): `src/config/legale.ts`
- Contatti: `src/config/contatti.ts`; newsletter: `src/config/newsletter.ts`
- Titoli e descrizioni per Google: `src/config/seo.ts`. Guida: `docs/SEO.md`
- Lezioni ed esperienze: `src/data/lezioni.json`, `src/data/esperienze.json`
- Articoli: file Markdown in `content/appunti/`. La voce "Appunti" compare nel menu con il primo articolo pubblicato
- Colori, caratteri, spazi, tempi delle animazioni: `src/styles/token.css`

## Com'è fatto
Pagina chiara, una parola bianca enorme dietro a una figura ritagliata di Chiara, un pavimento di nebbia dove sta il testo.

- **Home**: `Hero` → `Inchiostro` (la frase che prende colore) → `Sequenza` (il fregio delle posizioni) → `Mazzo` (Lezioni, Videoteca, Workshop) → `Respira` → `Io`
- **Percorsi verso la prenotazione o l'acquisto**: `Guida` ("Aiutami a scegliere", si apre da ogni link con `data-guida`), `Barra` (in basso, solo su telefono, mai insieme a un altro pulsante), `src/scripts/prossima.ts` (la prossima lezione in calendario). Ogni messaggio WhatsApp comincia con "ti scrivo dal sito", così Chiara riconosce chi arriva da qui
- **Pagine interne**: stessa testata (`PaginaTesta`); la scheda della home diventa la testata della pagina
- **Fine di ogni pagina**: `Chiusura`, con la fase vera della luna di stasera
- **Movimento**: tre classi in `src/styles/base.css` (`.rivela`, `.pin`/`.s`, `.scorre`), legate allo scroll dal browser. Dove manca il supporto (Safari prima della 26) ci pensa `src/scripts/regia.ts`. Con "riduci movimento" resta tutto fermo e leggibile

## Immagini
I ritagli e le foto stanno in `foto-originali/` e le versioni per il sito con Chiara in `public/img/foto/`: entrambe **fuori da git**. Senza quei file il sito si costruisce lo stesso, ma le figure non compaiono.

- `scripts/scene.mjs` trasforma i ritagli in AVIF e WebP nelle varie misure e scrive `src/data/scene.json`. `npm run img -- roccia luna` rifà solo quelle
- `scripts/scontorni/` è il metodo dei ritagli, tutto in locale: `matte.py` (contorno con BiRefNet), `figura.py` (colore o bianco e nero), `buco.py`, `nebbia.py` (la nebbia), `bianco.mjs` (oggetti su fondo bianco)
- `scripts/campana.py` è il suono della campana (`public/suoni/campana.mp3`)
- `scripts/og.mjs` rifà l'immagine che compare quando si condivide il link

## Logo
L'incisione completa sta in `foto-originali/logo-libellula.png` (fuori da git); `node scripts/logo.mjs` ricava le versioni trasparenti in `public/img/logo/`. Il marchio semplificato di testata e favicon è `src/components/Libellula.astro`.

`archivio/demo-2026-11/` contiene la demo precedente, non più pubblicata da questo ramo.
