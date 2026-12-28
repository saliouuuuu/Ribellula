// Le prossime lezioni in calendario, sull'ora di Alba. Riempie gli elementi con data-prossima, segna la riga giusta negli orari
// e fa girare la pila della barra in basso. Le settimane di pausa stanno in src/data/pause.json: [{ "da": "2026-12-24", "a": "2027-01-06" }]
import { wa } from '../config/contatti';
import { inizio, lezioni, waLezione, type Lezione } from '../config/lezioni';
import pause from '../data/pause.json';
const G = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'], M = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export type Prossima = { l: Lezione; fra: number; giorno: Date; ora: string };

/** La prossima data di ogni lezione, dalla più vicina. Chi non ha ancora un orario c'è lo stesso, con l'ora vuota. */
export function calendario(ora = new Date()): Prossima[] {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(ora).map((x) => [x.type, x.value]));
  const oggi = Date.UTC(+p.year, +p.month - 1, +p.day), adesso = `${p.hour}:${p.minute}`;
  const data = (l: Lezione): Prossima[] => {
    const parte = inizio(l);
    for (let fra = 0; fra < 60; fra++) {
      const giorno = new Date(oggi + fra * 864e5), iso = giorno.toISOString().slice(0, 10);
      if (l.giorno !== G[giorno.getUTCDay()] || (fra === 0 && parte && parte <= adesso)) continue;
      if (!(pause as { da: string; a: string }[]).some((x) => iso >= x.da && iso <= x.a)) return [{ l, fra, giorno, ora: parte }];
    }
    return [];
  };
  return lezioni.flatMap(data).sort((a, b) => a.fra - b.fra || a.ora.localeCompare(b.ora));
}
/** La prossima lezione che si può già prenotare con giorno e ora. */
export const prossima = (ora = new Date()): Prossima | null => calendario(ora).find((x) => x.ora) ?? null;

const giornoMese = (p: Prossima) => `${p.giorno.getUTCDate()} ${M[p.giorno.getUTCMonth()]}`;
const invito = (p: Prossima) => (p.ora ? wa(`Vorrei venire alla lezione di ${p.l.nome} di ${p.l.giorno.toLowerCase()} ${giornoMese(p)}, alle ${p.ora}. C'è posto?`) : waLezione(p.l));
const vicino = (p: Prossima) => (p.ora && p.fra === 0 ? 'oggi' : p.ora && p.fra === 1 ? 'domani' : '');

const cal = calendario(), p = cal.find((x) => x.ora);
if (p) {
  const nome = p.l.giorno.toLowerCase(), quando = vicino(p) || (p.fra < 7 ? nome : `${nome} ${giornoMese(p)}`);
  const testi: Record<string, string> = { nome: p.l.nome, quando: `${quando} alle ${p.ora}`, prenota: `Prenota per ${quando}` };
  document.querySelectorAll<HTMLElement>('[data-prossima]').forEach((e) => {
    const k = e.dataset.prossima!;
    if (k === 'link') (e as HTMLAnchorElement).href = invito(p); else if (testi[k]) e.textContent = testi[k];
  });
  document.querySelectorAll<HTMLElement>('[data-riga]').forEach((e) => {
    if (e.dataset.riga !== p.l.nome) return;
    e.classList.add('prossima'); const g = e.querySelector('[data-giorno]'); if (g && p.fra < 2) g.textContent = p.fra ? 'Domani' : 'Oggi';
    // sul telefono le lezioni scorrono di lato: si parte da quella che viene prima
    const giro = e.closest<HTMLElement>('[data-giorni]'); if (giro) giro.scrollLeft = e.offsetLeft - giro.offsetLeft - 12;
  });
}

// La pila nella barra: un tocco e passa alla lezione dopo. Segue anche il giorno scelto nelle schede.
const pila = document.querySelector<HTMLElement>('[data-pila]');
if (pila && cal.length) {
  const gira = pila.querySelector<HTMLElement>('[data-gira]')!, vai = pila.querySelector<HTMLAnchorElement>('[data-vai]')!;
  const fogli = cal.map((x) => pila.querySelector<HTMLElement>(`[data-foglio="${x.l.nome}"]`)!);
  const breve = (x: Prossima) => `${vicino(x) || (x.fra < 7 ? x.l.giorno.toLowerCase() : `${x.l.giorno.slice(0, 3).toLowerCase()} ${x.giorno.getUTCDate()} ${M[x.giorno.getUTCMonth()].slice(0, 3)}`)}${x.ora && `, ${x.ora}`}`;
  cal.forEach((x, i) => { fogli[i].querySelector('small')!.textContent = breve(x); });
  let qui = -1;
  const mostra = (n: number) => {
    if (n === qui) return;
    fogli.forEach((f, i) => { f.classList.toggle('via', i === qui); f.classList.toggle('su', i === n); });
    qui = n; const x = cal[n]; vai.href = invito(x); vai.textContent = x.ora ? 'Prenota' : 'Chiedi';
    gira.setAttribute('aria-label', `${x.l.nome}, ${breve(x)}. Tocca per cambiare lezione`);
  };
  mostra(Math.max(0, cal.findIndex((x) => x.ora)));
  gira.addEventListener('click', () => mostra((qui + 1) % cal.length));
  document.addEventListener('giorno', (e) => { const n = cal.findIndex((x) => x.l.nome === (e as CustomEvent).detail); if (n >= 0) mostra(n); });
}
