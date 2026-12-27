export const contatti = {
  whatsapp: { testo: '345 991 6715', url: 'https://wa.me/393459916715' },
  instagram: { testo: '@ribellula_yoga', url: 'https://www.instagram.com/ribellula_yoga/' },
  email: '', // da Chiara
  citta: 'Alba (CN) e online',
} as const;

/** WhatsApp con il messaggio già scritto. Comincia sempre allo stesso modo, così Chiara riconosce chi arriva dal sito e può contarli. */
export const wa = (messaggio: string) => `${contatti.whatsapp.url}?text=${encodeURIComponent(`Ciao Chiara, ti scrivo dal sito. ${messaggio}`.trim() + ' ')}`;
export const waLezioni = wa('Vorrei prenotare una lezione ad Alba.');
export const waDomanda = wa('Ho una domanda prima di iniziare:');
