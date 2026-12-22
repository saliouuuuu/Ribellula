# Configurare Payhip per Ribellula

Il sito usa solo **link** a Payhip (nessun embed): niente script di terzi, niente modifiche alla CSP.

## Da fare nell'account Payhip (Chiara)
1. Creare il negozio e scegliere il nome pubblico (l'URL sarà `payhip.com/Nome`).
2. **Pacchetto**: prodotto digitale a pagamento unico con le registrazioni delle lezioni su Zoom.
3. **Abbonamento mensile**: prodotto in abbonamento (membership) con tutta la videoteca; caricare le lezioni e impostare il prezzo mensile.
4. Verificare impostazioni di pagamento (metodi, valuta EUR), dati venditore e IVA/fatturazione con il commercialista. Il sito non promette la fattura automatica.
5. Fare un acquisto di prova (coupon 100% o modalità test) e controllare email di conferma, accesso ai video e disdetta.
6. Copiare i tre link (negozio, abbonamento, pacchetto) e scrivere il testo "Come accedo e come disdico?".

## Da fare nel sito (5 minuti)
Aprire `src/config/payhip.ts` e compilare `payhip` (3 link), `prezzi` (2 testi) e `faqAccesso`. Poi `npm run build`.

## Controlli prima della pubblicazione
- I tre bottoni "Entra nella videoteca / Scegli l'abbonamento / Scegli il pacchetto" aprono la pagina giusta (home e Videoteca).
- Finché i link mancano, i pulsanti aprono WhatsApp con il messaggio pronto: dopo averli compilati verificare che nessuno porti più lì.
- `PUBLIC_BOZZA=1 npm run build` mostra in giallo tutto quello che manca ancora.
- Termini, privacy e cookie citano Payhip come fornitore del pagamento e dell'area video.
