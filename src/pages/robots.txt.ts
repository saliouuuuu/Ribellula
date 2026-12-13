import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) => {
  const on = import.meta.env.PUBLIC_INDICIZZA === '1';
  const corpo = on
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(corpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
