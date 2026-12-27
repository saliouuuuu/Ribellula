// Valori finti, usati SOLO con PUBLIC_CAMPIONE=1 per vedere e provare il sito già configurato. Non finiscono mai nel sito vero.
export const usaCampione = import.meta.env.PUBLIC_CAMPIONE === '1';
export const campione = {
  payhip: {
    negozio: 'https://payhip.com/PROVA', abbonamento: 'https://payhip.com/buy?link=PROVA1', annuale: 'https://payhip.com/buy?link=PROVA2', pacchetto: 'https://payhip.com/buy?link=PROVA3', lezioneGratis: 'https://payhip.com/b/PROVA3',
    prezzi: { abbonamento: '€ 00', annuale: '€ 000', pacchetto: '€ 00' }, giorniGratis: 7, nuove: 'ogni settimana', pagamenti: 'carta, Apple Pay o Google Pay',
  },
  pratico: { prezzi: [{ cosa: 'Lezione di prova', prezzo: '€ 00' }, { cosa: 'Lezione singola', prezzo: '€ 00' }, { cosa: 'Dieci lezioni', prezzo: '€ 000' }], livello: '[risposta di Chiara]', portare: '[risposta di Chiara]' },
  voci: [
    { testo: '[Qui va la frase vera di un\'allieva, due o tre righe su cosa è cambiato da quando pratica con Chiara.]', nome: 'Nome', contesto: 'Yoga 360' },
    { testo: '[Seconda frase vera, più breve.]', nome: 'Nome', contesto: 'Videoteca' },
    { testo: '[Terza frase vera, di chi ha iniziato da zero.]', nome: 'Nome', contesto: 'Ashtanga' },
  ],
  videoteca: [
    { titolo: '[Titolo della lezione]', durata: '00 min', tema: 'Tema', gratis: true }, { titolo: '[Titolo della lezione]', durata: '00 min', tema: 'Tema' },
    { titolo: '[Titolo della lezione]', durata: '00 min', tema: 'Tema' }, { titolo: '[Titolo della lezione]', durata: '00 min', tema: 'Tema' },
    { titolo: '[Titolo della lezione]', durata: '00 min', tema: 'Tema' }, { titolo: '[Titolo della lezione]', durata: '00 min', tema: 'Tema' }, { titolo: '[Titolo della lezione]', durata: '00 min', tema: 'Tema' },
  ],
};
