// Informazioni pratiche sulle lezioni ad Alba. Quello che è vuoto non compare nel sito (nella bozza si vede in giallo).
import { campione, usaCampione } from './campione';
const dati = {
  prezzi: [] as { cosa: string; prezzo: string }[], // es. { cosa: 'Lezione di prova', prezzo: '€ 10' }
  livello: '',   // risposta a "Non ho mai fatto yoga: posso venire?"
  portare: '',   // risposta a "Cosa devo portare?"
};
export const pratico = usaCampione ? campione.pratico : dati;
export const mappa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Lyra Benessere & Saune, Alba');
