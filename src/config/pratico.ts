// Informazioni pratiche sulle lezioni ad Alba. I valori veri stanno in dati-cliente/sito.json (fuori da git). Quello che è vuoto non compare nel sito.
import { campione, usaCampione } from './campione';
import { cliente } from './cliente';
const vuoto = {
  prezzi: [] as { cosa: string; prezzo: string }[], // es. { cosa: 'Lezione di prova', prezzo: '€ 10' }
  livello: '',   // risposta a "Non ho mai fatto yoga: posso venire?"
  portare: '',   // risposta a "Cosa devo portare?"
};
export const pratico = usaCampione ? campione.pratico : { ...vuoto, ...cliente.pratico };
export const mappa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Lyra Benessere & Saune, Alba');
