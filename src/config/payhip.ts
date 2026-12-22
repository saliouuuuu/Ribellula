// Tutto ciò che viene da Payhip, in un solo punto. Finché un link è vuoto il pulsante apre WhatsApp con il messaggio pronto,
// quindi il sito funziona anche prima di Payhip. Compilare i valori e rifare il build: pulsanti, testi e prezzi si aggiornano da soli.
import { wa } from './contatti';

export const payhip = {
  negozio: '',      // es. https://payhip.com/NomeNegozio
  abbonamento: '',  // link del prodotto/abbonamento mensile
  pacchetto: '',    // link del pacchetto lezioni registrate su Zoom
} as const;

// Prezzi come li ha impostati Chiara su Payhip: solo la cifra (es. "€ 19"); "/ mese" e "una volta" li aggiunge il sito. Vuoto = il prezzo non compare.
export const prezzi = {
  abbonamento: '',
  pacchetto: '',
} as const;

// Risposta alla domanda "Come accedo e come disdico?" (vuoto = la domanda non compare).
export const faqAccesso = '';

export const link = (k: keyof typeof payhip) => payhip[k] || null;
export const prezzo = (k: keyof typeof prezzi) => prezzi[k] || null;

// dove porta ogni acquisto: Payhip se c'è il link, altrimenti WhatsApp
const messaggi = {
  abbonamento: 'Ciao Chiara, vorrei informazioni sull\'abbonamento alla videoteca.',
  pacchetto: 'Ciao Chiara, vorrei informazioni sul pacchetto di lezioni registrate.',
} as const;
export const acquisto = (k: keyof typeof messaggi) => payhip[k] || wa(messaggi[k]);
export const conPayhip = Boolean(payhip.abbonamento && payhip.pacchetto);
// "Entra nella videoteca": il negozio su Payhip, o la pagina del sito che spiega le due formule
export const videoteca = payhip.negozio || '/videoteca';
