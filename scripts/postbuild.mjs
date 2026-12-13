// Scrive gli header finali: noindex finché PUBLIC_INDICIZZA non è 1; sicurezza sempre.
import { writeFileSync } from 'node:fs';
const on = process.env.PUBLIC_INDICIZZA === '1';
const csp = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
const righe = [
  '/*',
  ...(on ? [] : ['  X-Robots-Tag: noindex, nofollow']),
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()',
  '  X-Frame-Options: DENY',
  `  Content-Security-Policy: ${csp}`,
  '/_astro/*',
  '  Cache-Control: public, max-age=31536000, immutable',
  '/img/*',
  '  Cache-Control: public, max-age=2592000',
  '',
];
writeFileSync('dist/_headers', righe.join('\n'));
console.log(`postbuild: header scritti (${on ? 'INDICIZZABILE' : 'noindex'})`);
