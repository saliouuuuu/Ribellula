// REGIA: un solo posto che legge lo scroll e lo passa a chi si muove (luna, fregio, indice), con la stessa inerzia per tutti.
export type Stato = { y: number; s: number; vw: number; vh: number; tot: number };
type Fn = (st: Stato) => void;

export const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const conTimeline = CSS.supports('animation-timeline: view()');
export const chiudi = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const st: Stato = { y: scrollY, s: scrollY, vw: innerWidth, vh: innerHeight, tot: 1 };
const attori = new Set<Fn>(), metri = new Set<Fn>();
let raf = 0, prima = 0;
const passo = (t: number) => {
  raf = 0;
  const dt = Math.min(.05, prima ? (t - prima) / 1000 : .016); prima = t;
  st.y = scrollY;
  const d = st.y - st.s;
  if (Math.abs(d) < .5) st.s = st.y; else st.s += d * (1 - Math.exp(-dt * 11));
  attori.forEach((f) => f(st));
  if (st.s !== st.y) raf = requestAnimationFrame(passo); else prima = 0;
};
const richiedi = () => { if (!raf) raf = requestAnimationFrame(passo); };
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

// Browser senza animazioni legate allo scroll (Safari prima della 26): stesse animazioni, avanzamento passato a mano con --p
if (!ridotto && !conTimeline) {
  let voci: { el: HTMLElement; da: number; a: number }[] = [];
  segui(({ s }) => {
    for (const v of voci) {
      const p = (s - v.da) / Math.max(1, v.a - v.da);
      if (p > -.15 && p < 1.15) v.el.style.setProperty('--p', chiudi(p, 0, .9999).toFixed(4));
    }
  }, ({ vh }) => {
    voci = [...document.querySelectorAll<HTMLElement>('.pin, .scorre')].map((el) => {
      const pin = el.classList.contains('pin'), r = (pin ? el : el.parentElement ?? el).getBoundingClientRect(), su = r.top + scrollY;
      if (pin) return { el, da: su, a: su + r.height - vh };
      return { el, da: el.classList.contains('esce') ? Math.max(su, su + r.height - vh) : su - vh, a: su + r.height };
    });
  });
}
