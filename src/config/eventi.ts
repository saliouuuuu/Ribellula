// Workshop ed eventi, da src/data/esperienze.json. Un evento è il "prossimo" finché non arriva il giorno dopo la sua data: non va segnato a mano.
// Il controllo si fa quando il sito viene costruito: dopo un evento basta ripubblicarlo.
import dati from '../data/esperienze.json';
import { wa } from './contatti';
export type Evento = { titolo: string; sottotitolo?: string; data: string; orari?: string; luogo: string; quota?: string };
const oggi = new Date().toISOString().slice(0, 10), tutti = dati as Evento[];
export const dataLunga = (d: string) => new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d));
export const prossimo: Evento | undefined = tutti.filter((e) => e.data >= oggi).sort((a, b) => a.data.localeCompare(b.data))[0];
export const passati = tutti.filter((e) => e.data < oggi).sort((a, b) => b.data.localeCompare(a.data));
/** Il pulsante della pagina: prenota se c'è una data, altrimenti chiede di essere avvisati. */
export const invitoEvento = prossimo
  ? { testo: 'Prenota il posto', href: wa(`Vorrei partecipare a ${prossimo.titolo}. C'è ancora posto?`) }
  : { testo: 'Avvisami', href: wa('Mi avvisi quando esce la data del prossimo workshop?') };
