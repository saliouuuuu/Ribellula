# Payhip e il sito

Il sito porta a Payhip con dei semplici **link**: niente script di terzi, niente cookie, niente modifiche alla sicurezza.
Tutto si compila in un punto solo, `src/config/payhip.ts`: pulsanti, prezzi, giorni di prova, testi e domande frequenti si aggiornano da soli.

## Come impostare i prodotti
| Nel sito | Su Payhip | Perché |
|---|---|---|
| Abbonamento mensile | **Membership**, piano ricorrente mensile | ogni lezione è un "post" e chi è abbonata riceve una email quando ne esce una nuova |
| Pacchetto lezioni | **Course**, prezzo unico | le registrazioni restano in ordine e una può essere segnata come anteprima gratuita |
| Lezione gratis | anteprima gratuita del corso (*free preview lesson*) | chi la guarda crea un account: resta il contatto |

- I pagamenti ricorrenti e i giorni di prova funzionano **solo con Stripe**.
- Lingua del negozio: *Account > Settings > Your Store*. Valuta: *Payment Details*. Il pannello resta in inglese.
- Prezzo tutto compreso: *Settings > Taxes*, includere le tasse nel prezzo. Così la cifra del sito è quella che si paga.
- Chi disdice perde subito l'accesso: è scritto nelle domande frequenti.
- Con i prodotti *Membership* e *Course* il link giusto è quello del piano: *Pricing > Copy URL* (porta diretto al pagamento).

Fonte: help.payhip.com, letto a dicembre 2026.

## Cosa compilare
`src/config/payhip.ts`: `negozio`, `abbonamento`, `pacchetto`, facoltativi `annuale` e `lezioneGratis`; `prezzi` nella forma `'€ 19'`; `giorniGratis`; `nuove`; `pagamenti`.
Un link sbagliato o un prezzo scritto male fermano il build con un messaggio che dice cosa correggere.

Altri file che fanno vendere, vuoti finché non arrivano i dati veri:
- `src/data/voci.json` frasi di chi pratica con Chiara
- `src/data/videoteca.json` elenco delle lezioni registrate
- `src/config/pratico.ts` prezzi delle lezioni ad Alba, cosa portare, risposta a chi non ha mai fatto yoga
- `src/data/pause.json` settimane senza lezioni, così il sito non propone una data sbagliata
- `src/config/legale.ts` dati per la privacy: senza, il sito definitivo non si pubblica

## Vederlo prima
- `PUBLIC_CAMPIONE=1 npx astro build --outDir /tmp/campione` costruisce il sito già configurato, con valori finti
- `PUBLIC_BOZZA=1 npm run build` mostra in giallo quello che manca

## Dopo aver messo i link
1. Coupon del 100% su Payhip e acquisto di prova da una finestra anonima, con un'altra email
2. Dal telefono: home, Videoteca, "Aiutami a scegliere", barra in basso: ogni pulsante deve aprire il pagamento giusto
3. Prezzo identico tra sito e Payhip
4. Email ricevuta, accesso alle lezioni, disdetta
