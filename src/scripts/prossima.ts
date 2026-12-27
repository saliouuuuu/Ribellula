// La prossima lezione in calendario, calcolata sull'ora di Alba. Riempie tutti gli elementi con data-prossima e segna la riga giusta negli orari.
// Le settimane di pausa stanno in src/data/pause.json: [{ "da": "2026-12-24", "a": "2027-01-06" }]
import { wa } from '../config/contatti';
import { inizio, lezioni, type Lezione } from '../config/lezioni';
import pause from '../data/pause.json';
const G = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'], M = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export type Prossima = { l: Lezione; fra: number; giorno: Date; ora: string };

export function prossima(ora = new Date()): Prossima | null {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(ora).map((x) => [x.type, x.value]));
  const oggi = Date.UTC(+p.year, +p.month - 1, +p.day), adesso = `${p.hour}:${p.minute}`;
  for (let fra = 0; fra < 60; fra++) {
    const giorno = new Date(oggi + fra * 864e5), iso = giorno.toISOString().slice(0, 10);
    if ((pause as { da: string; a: string }[]).some((x) => iso >= x.da && iso <= x.a)) continue;
    const l = lezioni.filter((x) => x.giorno === G[giorno.getUTCDay()] && inizio(x) && (fra > 0 || inizio(x) > adesso)).sort((a, b) => inizio(a).localeCompare(inizio(b)))[0];
    if (l) return { l, fra, giorno, ora: inizio(l) };
  }
  return null;
}

const p = prossima();
if (p) {
  const nome = p.l.giorno.toLowerCase(), quando = p.fra === 0 ? 'oggi' : p.fra === 1 ? 'domani' : p.fra < 7 ? nome : `${nome} ${p.giorno.getUTCDate()} ${M[p.giorno.getUTCMonth()]}`;
  const testi: Record<string, string> = { nome: p.l.nome, quando: `${quando} alle ${p.ora}`, prenota: `Prenota per ${quando}` };
  const href = wa(`Vorrei venire alla lezione di ${p.l.nome} di ${nome} ${p.giorno.getUTCDate()} ${M[p.giorno.getUTCMonth()]}, alle ${p.ora}. C'è posto?`);
  document.querySelectorAll<HTMLElement>('[data-prossima]').forEach((e) => {
    const k = e.dataset.prossima!;
    if (k === 'link') (e as HTMLAnchorElement).href = href; else if (testi[k]) e.textContent = testi[k];
  });
  document.querySelectorAll<HTMLElement>('[data-riga]').forEach((e) => {
    if (e.dataset.riga !== p.l.nome) return;
    e.classList.add('prossima'); const g = e.querySelector('[data-giorno]'); if (g && p.fra < 2) g.textContent = p.fra ? 'Domani' : 'Oggi';
  });
}
