# SEO di Ribellula: cosa c'è e come si legge

Per essere trovata su Google il sito deve rispondere alle domande che le persone cercano. Questo file elenca
**per ogni pagina** le parole chiave a cui risponde. È la stessa lista che sta in `src/config/seo.ts`, dove si
possono modificare titoli e descrizioni senza toccare altro.

| Pagina | Titolo su Google | Cosa cercano le persone |
|---|---|---|
| Home | Yoga e movimento ad Alba (CN) e online | yoga Alba, lezioni di yoga Alba, yoga Cuneo, yoga Piemonte, yoga online, videoteca yoga |
| Lezioni | Lezioni di yoga ad Alba (Ashtanga, Aerial yoga) | corsi yoga Alba, Ashtanga Alba, aerial yoga Alba, orari yoga Alba |
| Videoteca | Videoteca yoga online, lezioni registrate | yoga online, lezioni yoga online, abbonamento yoga online, yoga a casa |
| Chi sono | Chiara Cortese, yoga e somatica ad Alba | Chiara Cortese, insegnante di yoga Alba, somatica, ayurveda |
| Esperienze | Workshop ed eventi di yoga ad Alba | workshop yoga Alba, eventi yoga Piemonte |
| Appunti | Appunti dal corpo: yoga, movimento e somatica | blog yoga, somatica cos'è, respirazione yoga |
| Contatti: scrivi a Chiara su WhatsApp | Contatti | prenota lezione yoga Alba |

## Cosa è già fatto nel sito
- Titolo e descrizione diversi per ogni pagina, con la città e le discipline.
- Dati per Google (schema.org): attività locale ad Alba, insegnante, elenco dei corsi e domande frequenti.
- Sitemap e robots generati. Immagine di anteprima per WhatsApp e social.
- Domande frequenti nella pagina Lezioni (aiutano a comparire con la risposta direttamente nei risultati).
- Testi con parole vere (yoga, Alba, Ashtanga, aerial yoga) e immagini con descrizione.

## Cosa deve fare Chiara (conta più del codice)
1. **Scheda Google Business Profile** (gratuita): è ciò che fa comparire "yoga Alba" sulla mappa. Indirizzo di Lyra Benessere & Saune, orari, foto, link al sito.
2. **Recensioni**: chiedere ad allieve e allievi di scrivere una recensione sulla scheda Google.
3. **Appunti**: un articolo al mese su un tema che le persone cercano ("cos'è la somatica", "yoga per la schiena"…).
4. **Link dal suo Instagram, da Lyra Benessere & Saune e da eventuali siti locali** verso ribellula.
5. **Nome e dati identici** ovunque (sito, Instagram, Google, Lyra).

## Quando il sito diventa visibile
Finché si pubblica in anteprima il sito è volutamente nascosto ai motori di ricerca. Si accende con la variabile
`PUBLIC_INDICIZZA=1` al momento del lancio, sul dominio definitivo. Dopo l'indicizzazione servono settimane
per salire nei risultati, nessuno può garantire il primo posto.
