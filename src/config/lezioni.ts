import dati from '../data/lezioni.json';
import { wa } from './contatti';
export type Lezione = { nome: string; giorno: string; orario: string; luogo: string; descrizione: string };
export const lezioni = dati as Lezione[];
const del: Record<string, string> = { 'Domenica': 'della domenica', 'Lunedì': 'del lunedì', 'Martedì': 'del martedì', 'Mercoledì': 'del mercoledì', 'Giovedì': 'del giovedì', 'Venerdì': 'del venerdì', 'Sabato': 'del sabato' };
/** WhatsApp per una lezione precisa, senza data */
export const waLezione = (l: Lezione) => wa(`Vorrei venire alla lezione di ${l.nome} ${del[l.giorno]}. ${l.orario ? 'C\'è posto?' : 'A che ora è?'}`);
export const inizio = (l: Lezione) => l.orario.match(/\d{1,2}:\d{2}/)?.[0] ?? '';
