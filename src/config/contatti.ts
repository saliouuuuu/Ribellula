export const contatti = {
  whatsapp: { testo: '345 991 6715', url: 'https://wa.me/393459916715' },
  instagram: { testo: '@ribellula_yoga', url: 'https://www.instagram.com/ribellula_yoga/' },
  email: '', // da Chiara
  citta: 'Alba (CN) e online',
} as const;

/** WhatsApp con il messaggio già scritto */
export const wa = (messaggio: string) => `${contatti.whatsapp.url}?text=${encodeURIComponent(messaggio)}`;
export const waLezioni = wa('Ciao Chiara, vorrei prenotare una lezione ad Alba.');
