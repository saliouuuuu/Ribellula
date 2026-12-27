// Dati del titolare per privacy e piede, da dati-cliente/sito.json (fuori da git).
// Finché manca nome, indirizzo o email il sito definitivo non si pubblica (scripts/postbuild.mjs).
import { cliente } from './cliente';
export const legale = { nome: '', indirizzo: '', email: '', piva: '', aggiornata: '', ...cliente.legale };
export const email = cliente.email ?? ''; // quella da mostrare nei contatti
