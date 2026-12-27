// I dati veri della cliente (link e prezzi Payhip, prezzi delle lezioni, dati legali, frasi di chi pratica, elenco dei video)
// stanno in dati-cliente/sito.json, FUORI da git perché il repository è pubblico. Il modello da copiare è dati-cliente.esempio.json.
// Questo file si legge solo durante il build: non va importato negli script che girano nel browser.
import { existsSync, readFileSync } from 'node:fs';
export type Cliente = {
  payhip?: { negozio?: string; abbonamento?: string; annuale?: string; pacchetto?: string; lezioneGratis?: string; prezzi?: { abbonamento?: string; annuale?: string; pacchetto?: string }; giorniGratis?: number; nuove?: string; pagamenti?: string };
  pratico?: { prezzi?: { cosa: string; prezzo: string }[]; livello?: string; portare?: string };
  legale?: { nome?: string; indirizzo?: string; email?: string; piva?: string; aggiornata?: string };
  email?: string;
  voci?: { testo: string; nome: string; contesto?: string }[];
  videoteca?: { titolo: string; durata?: string; tema?: string; gratis?: boolean }[];
};
const F = 'dati-cliente/sito.json';
let dati: Cliente = {};
if (existsSync(F)) { try { dati = JSON.parse(readFileSync(F, 'utf8')); } catch (e) { throw new Error(`${F} ha un errore di scrittura: ${(e as Error).message}`); } }
export const cliente = dati;
