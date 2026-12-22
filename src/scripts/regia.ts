// REGIA: un solo posto che legge lo scroll e lo passa a tutto ciò che si muove (libellula, luna, profondità).
// Tutti ricevono lo stesso valore ammorbidito, quindi si muovono e si fermano insieme.
export type Stato = { y: number; s: number; vw: number; vh: number; tot: number };
type Fn = (st: Stato) => void;

export const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const chiudi = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const tra = (a: number, b: number, t: number) => a + (b - a) * t;
export const dolce = (t: number) => { t = chiudi(t); return t * t * (3 - 2 * t); };

const st: Stato = { y: scrollY, s: scrollY, vw: innerWidth, vh: innerHeight, tot: 1 };
const attori = new Set<Fn>(), metri = new Set<Fn>();
let raf = 0, prima = 0;

const passo = (t: number) => {
  raf = 0;
  const dt = Math.min(.05, prima ? (t - prima) / 1000 : .016); prima = t;
  st.y = scrollY;
  const d = st.y - st.s;
  if (Math.abs(d) < .5) st.s = st.y; else st.s += d * (1 - Math.exp(-dt * 10));
  attori.forEach((f) => f(st));
  if (st.s !== st.y) raf = requestAnimationFrame(passo); else prima = 0;
};
export const richiedi = () => { if (!raf) raf = requestAnimationFrame(passo); };

const misura = () => {
  st.vw = innerWidth; st.vh = innerHeight; st.tot = Math.max(1, document.documentElement.scrollHeight - st.vh);
  metri.forEach((f) => f(st)); richiedi();
};
/** attore: chiamato a ogni fotogramma in cui la pagina si muove. metro: chiamato quando cambiano le misure. */
export const segui = (attore: Fn, metro?: Fn) => { if (metro) { metri.add(metro); metro(st); } attori.add(attore); richiedi(); };

addEventListener('scroll', richiedi, { passive: true });
addEventListener('resize', misura);
addEventListener('load', misura, { once: true });
let attesa = 0;
if ('ResizeObserver' in window) new ResizeObserver(() => { clearTimeout(attesa); attesa = window.setTimeout(misura, 120); }).observe(document.body);
misura();

// Browser senza animazioni legate allo scroll (Safari prima della 26): la stessa animazione .scorre, spostata a mano.
if (!ridotto && !CSS.supports('animation-timeline: view()')) {
  let voci: { el: HTMLElement; su: number; h: number }[] = [];
  segui(({ s, vh }) => {
    for (const v of voci) {
      const p = (s + vh - v.su) / (vh + v.h);
      if (p > -.1 && p < 1.1) v.el.style.animationDelay = `${-chiudi(p, 0, .9999)}s`;
    }
  }, () => {
    voci = [...document.querySelectorAll<HTMLElement>('.scorre')].map((el) => {
      const r = (el.parentElement ?? el).getBoundingClientRect();
      return { el, su: r.top + scrollY, h: r.height };
    });
  });
}
