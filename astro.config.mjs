import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  // indirizzo usato per link canonico, sitemap e immagine di condivisione; l'anteprima lo cambia con PUBLIC_SITO
  site: process.env.PUBLIC_SITO || 'https://ribellula-yoga.mareacreative.workers.dev',
});
