/** robots.txt: bloqueia tudo até o lançamento (site.indexar). */
import type { APIRoute } from 'astro';
import { site } from '../config';

export const GET: APIRoute = () => {
  const corpo = site.indexar
    ? `User-agent: *\nAllow: /\n\nSitemap: ${site.dominio}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(corpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
