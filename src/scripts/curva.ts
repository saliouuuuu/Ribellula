// Andatura del fregio: parte piano, tiene un passo costante, rallenta prima di fermarsi. Così lo scroll passa da verticale a orizzontale
// (e ritorno) senza strappi. La stessa curva serve al CSS, all'indice e al dito, quindi non possono andare fuori passo.
const A = .35, R = .14, M = (1 - A * R) / (1 - R); // velocità ai bordi rispetto alla media, lunghezza delle rampe, velocità a regime
export const curva = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t < R ? A * t + ((M - A) * t * t) / (2 * R) : t > 1 - R ? 1 - curva(1 - t) : curva(R - 1e-9) + (t - R) * M);
export const inversa = (y: number): number => { let a = 0, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (curva(m) < y) a = m; else b = m; } return (a + b) / 2; };
/** la curva come linear() per animation-timing-function */
export const inCss = `linear(${[0, .035, .07, .105, .14, .86, .895, .93, .965, 1].map((t) => `${+curva(t).toFixed(4)} ${+(t * 100).toFixed(1)}%`).join(', ')})`;
