// SEO del sito in un solo punto, leggibile e modificabile senza toccare il codice delle pagine.
// Per ogni pagina: titolo (compare nei risultati di Google), descrizione (il testo sotto il titolo)
// e le parole chiave che quella pagina deve "rispondere" (servono a scrivere i testi, Google non legge un campo "keywords").
// Il titolo di Google resta sotto i ~60 caratteri, la descrizione sotto i ~155.
export const seo: Record<string, { titolo: string; descrizione: string; parole: string[]; completo?: boolean }> = {
  '/': {
    titolo: 'Yoga e movimento ad Alba (CN) e online · Ribellula',
    completo: true,
    descrizione: 'Lezioni di yoga ad Alba (Ashtanga, Yoga 360, Aerial yoga) e videoteca online con Chiara Cortese. Yoga, movimento e somatica, dal vivo e a casa tua.',
    parole: ['yoga Alba', 'lezioni di yoga Alba', 'yoga Cuneo', 'yoga Piemonte', 'yoga online', 'videoteca yoga', 'movimento e somatica', 'Chiara Cortese yoga'],
  },
  '/lezioni': {
    titolo: 'Lezioni di yoga ad Alba (Ashtanga, Aerial yoga)',
    descrizione: 'Orari e corsi di yoga ad Alba (CN) da Lyra Benessere & Saune: Ashtanga, Yoga 360 e Aerial yoga con Chiara Cortese. Prenota su WhatsApp.',
    parole: ['corsi yoga Alba', 'Ashtanga Alba', 'Yoga 360', 'aerial yoga Alba', 'yoga Lyra Benessere Alba', 'orari yoga Alba'],
  },
  '/videoteca': {
    titolo: 'Videoteca yoga online, lezioni registrate',
    descrizione: 'Pratica yoga e movimento a casa con la videoteca online di Chiara Cortese: abbonamento mensile o pacchetto di lezioni registrate, anche dal telefono.',
    parole: ['yoga online', 'lezioni di yoga online', 'videoteca yoga', 'abbonamento yoga online', 'yoga a casa', 'lezioni yoga registrate'],
  },
  '/chi-sono': {
    titolo: 'Chiara Cortese, yoga e somatica ad Alba',
    descrizione: 'Chiara Cortese insegna yoga e movimento ad Alba e online. Unisce pratica, anatomia, neuroscienze e ayurveda per capire come sentiamo e rispondiamo.',
    parole: ['Chiara Cortese', 'insegnante di yoga Alba', 'somatica', 'yoga e neuroscienze', 'ayurveda'],
  },
  '/esperienze': {
    titolo: 'Workshop ed eventi di yoga ad Alba',
    descrizione: 'Workshop, ritiri e esperienze dal vivo di yoga, movimento e somatica con Chiara Cortese ad Alba. Date, luoghi e prenotazione.',
    parole: ['workshop yoga Alba', 'eventi yoga Piemonte', 'esperienze yoga', 'somatica workshop'],
  },
  '/appunti': {
    titolo: 'Appunti dal corpo: yoga, movimento e somatica',
    descrizione: 'Appunti di Chiara Cortese su yoga, movimento, percezione e somatica: idee e pratiche semplici per ascoltare il corpo.',
    parole: ['blog yoga', 'somatica cos\'è', 'respirazione yoga', 'yoga e corpo'],
  },
  '/contatti': {
    titolo: 'Contatti: scrivi a Chiara su WhatsApp',
    descrizione: 'Contatta Chiara Cortese per lezioni di yoga ad Alba (CN) e online: scrivile su WhatsApp o Instagram, ti risponde lei.',
    parole: ['contatti yoga Alba', 'prenota lezione yoga Alba'],
  },
};

// Dati del luogo usati dai dati strutturati (Google Maps e ricerche locali). Niente indirizzo finché non c'è quello vero.
export const luogo = {
  nome: 'Ribellula',
  persona: 'Chiara Cortese',
  citta: 'Alba',
  provincia: 'CN',
  regione: 'Piemonte',
  paese: 'IT',
  sede: 'Lyra Benessere & Saune',
};
