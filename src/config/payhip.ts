// Tutto ciò che viene da Payhip, in un solo punto. Vuoto = il sito mostra il segnaposto [DA CLIENTE].
// Compilare i valori qui sotto e rifare il build: pagine, bottoni e prezzi si aggiornano da soli.
export const payhip = {
  negozio: '',      // es. https://payhip.com/NomeNegozio
  abbonamento: '',  // link del prodotto/abbonamento mensile
  pacchetto: '',    // link del pacchetto lezioni registrate su Zoom
} as const;

// Prezzi come li ha impostati Chiara su Payhip: solo la cifra (es. "€ 19"); "/ mese" e "una volta" li aggiunge il sito. Vuoto = segnaposto.
export const prezzi = {
  abbonamento: '',
  pacchetto: '',
} as const;

// Risposta alla domanda "Come accedo e come disdico?" (vuoto = segnaposto).
export const faqAccesso = '';

export const MANCA = '[DA CLIENTE: link Payhip]';
export const link = (k: keyof typeof payhip) => payhip[k] || null;
export const prezzo = (k: keyof typeof prezzi) => prezzi[k] || null;
