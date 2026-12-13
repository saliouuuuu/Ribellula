import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
const statiche = ['', '/chi-sono', '/lezioni', '/videoteca', '/esperienze', '/appunti', '/contatti', '/privacy', '/cookie'];
export const GET: APIRoute = async ({ site }) => {
  const articoli = await getCollection('appunti', (a) => !a.data.bozza);
  const voci = [
    ...statiche.map((p) => ({ loc: p, mod: undefined as Date | undefined })),
    ...articoli.map((a) => ({ loc: `/appunti/${a.id}`, mod: a.data.data as Date })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${voci
    .map((v) => `  <url><loc>${new URL(v.loc || '/', site).href}</loc>${v.mod ? `<lastmod>${v.mod.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
