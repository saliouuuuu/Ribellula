// Tutti i link Payhip del sito, in un solo punto.
// Finché un link è vuoto, il bottone mostra il segnaposto e non porta da nessuna parte.
export const payhip = {
  negozio: '',
  abbonamento: '',
  pacchetto: '',
} as const;

export const MANCA = '[DA CLIENTE: link Payhip]';
export const link = (k: keyof typeof payhip) => payhip[k] || null;
