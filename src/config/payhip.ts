// Tutto quello che nel sito dipende da Payhip. I valori veri si scrivono in dati-cliente/sito.json (fuori da git): da lì
// pulsanti, prezzi, testi e domande frequenti si aggiornano da soli.
// Finché un link è vuoto il pulsante apre WhatsApp con il messaggio pronto: il sito funziona anche prima di Payhip.
import { campione, usaCampione } from './campione';
import { cliente } from './cliente';
import { wa } from './contatti';

const vuoto = {
  negozio: '',        // indirizzo del negozio: da lì entra chi ha già l'accesso
  abbonamento: '',    // Membership > Pricing > "Copy URL" del piano mensile
  annuale: '',        // come sopra, piano annuale (facoltativo)
  pacchetto: '',      // Course > Pricing > "Copy URL"
  lezioneGratis: '',  // pagina con la lezione gratis (facoltativo)
  prezzi: { abbonamento: '', annuale: '', pacchetto: '' }, // quello che paga chi compra, IVA compresa. Es. '€ 19'
  giorniGratis: 0,    // giorni di prova impostati sul piano mensile
  nuove: '',          // ogni quanto esce una lezione nuova. Es. 'ogni settimana'
  pagamenti: '',      // metodi attivi. Es. 'carta, Apple Pay o Google Pay'
};
export const payhip = usaCampione ? campione.payhip : { ...vuoto, ...cliente.payhip, prezzi: { ...vuoto.prezzi, ...cliente.payhip?.prezzi } };

for (const k of ['negozio', 'abbonamento', 'annuale', 'pacchetto', 'lezioneGratis'] as const)
  if (payhip[k] && !/^https:\/\/[^\s]+$/.test(payhip[k])) throw new Error(`dati-cliente/sito.json: il link "${k}" non va bene (${payhip[k]}). Deve iniziare con https:// e non avere spazi.`);
for (const [k, v] of Object.entries(payhip.prezzi)) if (v && !/^€ \d/.test(v)) throw new Error(`dati-cliente/sito.json: il prezzo "${k}" va scritto così: '€ 19' (ora è '${v}').`);

export const conPayhip = Boolean(payhip.abbonamento);
const { prezzi: P, giorniGratis: g } = payhip;

export type Formula = { nome: string; per: string; punti: string[]; prezzo: string; periodo: string; href: string; esterno: true; etichetta: string; nota: string };
export const formule: Record<'abbonamento' | 'pacchetto', Formula> = {
  abbonamento: {
    nome: 'Abbonamento mensile', per: 'Per praticare con costanza.',
    punti: ['Tutte le lezioni registrate', `Le lezioni nuove, ${payhip.nuove || 'appena escono'}`, 'Su telefono, tablet o computer', ...(payhip.abbonamento ? ['Disdici quando vuoi'] : [])],
    prezzo: P.abbonamento, periodo: 'al mese', esterno: true,
    href: payhip.abbonamento || wa('Vorrei abbonarmi alla videoteca. Mi dici prezzo e accesso?'),
    etichetta: payhip.abbonamento ? (g ? `Provala ${g} giorni gratis` : 'Abbonati') : 'Scrivi per abbonarti',
    nota: payhip.abbonamento && g ? `Poi ${P.abbonamento || 'il prezzo mensile'} al mese. Se non fa per te, disdici prima e non paghi.` : '',
  },
  pacchetto: {
    nome: 'Pacchetto lezioni', per: 'Per poche lezioni, da rivedere.',
    punti: ['Le lezioni registrate su Zoom', 'Paghi una volta, senza rinnovo', 'Su telefono, tablet o computer'],
    prezzo: P.pacchetto, periodo: 'una volta', esterno: true,
    href: payhip.pacchetto || wa('Vorrei il pacchetto di lezioni registrate. Mi dici prezzo e accesso?'),
    etichetta: payhip.pacchetto ? 'Prendi il pacchetto' : 'Scrivi per averlo', nota: '',
  },
};
// Il piano annuale sta nella stessa scheda dell'abbonamento e si sceglie con il selettore. Il risparmio è calcolato dai prezzi veri: se non c'è, non si scrive.
const numero = (p: string) => Number(p.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
const euro = (n: number) => `€ ${n.toLocaleString('it-IT', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const risparmio = Math.round((numero(P.abbonamento) * 12 - numero(P.annuale)) * 100) / 100;
export const annuale = payhip.abbonamento && payhip.annuale
  ? { prezzo: P.annuale, periodo: 'all\'anno', href: payhip.annuale, etichetta: 'Abbonati per un anno', nota: usaCampione ? 'Risparmi € 00 rispetto a dodici mesi.' : numero(P.annuale) && risparmio >= 1 ? `Risparmi ${euro(risparmio)} rispetto a dodici mesi.` : '' }
  : null;
// il pulsante che porta alla videoteca da tutto il resto del sito
export const invitoVideoteca = conPayhip && g ? `Provala ${g} giorni gratis` : 'Entra nella videoteca';

// Domande frequenti: le risposte su accesso, disdetta e pagamento seguono il funzionamento reale di Payhip (help.payhip.com, dicembre 2026)
export const domandeVideoteca = [
  { d: 'Abbonamento o pacchetto: che differenza c\'è?', r: 'Con l\'abbonamento mensile vedi tutta la videoteca, comprese le lezioni nuove. Il pacchetto raccoglie le registrazioni delle lezioni su Zoom e lo paghi una volta sola, senza rinnovi.' },
  conPayhip
    ? { d: 'Come entro nelle lezioni?', r: 'Scegli la formula, paghi e crei il tuo account su Payhip. Ti arriva un\'email con il link per entrare: da lì trovi le lezioni, su telefono, tablet o computer.' }
    : { d: 'Come mi iscrivo?', r: 'Scegli la formula e scrivi a Chiara su WhatsApp: ti risponde lei con prezzo e accesso.' },
  ...(payhip.pagamenti ? [{ d: 'Come si paga?', r: `Con ${payhip.pagamenti}, sulla pagina di pagamento di Payhip.` }] : []),
  ...(conPayhip ? [{ d: 'Posso disdire quando voglio?', r: `Sì, dal tuo account su Payhip, nella sezione degli abbonamenti. L'accesso si chiude nel momento in cui disdici, quindi conviene farlo a fine mese.${g ? ` Se disdici entro i ${g} giorni di prova non paghi nulla.` : ''}` }] : []),
  { d: 'Posso rivedere una lezione più volte?', r: 'Sì, tutte le volte che vuoi. Puoi fermarla, tornare indietro e riprendere quando hai tempo.' },
  { d: 'E se ho un dubbio?', r: 'Scrivi a Chiara su WhatsApp prima di scegliere: ti risponde lei.' },
];
