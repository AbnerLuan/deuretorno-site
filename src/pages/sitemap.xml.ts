/** sitemap.xml: só lista páginas indexáveis; vazio enquanto site.indexar estiver desligado. */
import type { APIRoute } from 'astro';
import { site, nichos } from '../config';

export const GET: APIRoute = () => {
  const paginas = site.indexar
    ? [
        ...Object.values(nichos).map((n) => `/${n.slug}/`),
        ...(site.juridico.rascunho ? [] : ['/termos/', '/privacidade/']),
      ]
    : [];
  const urls = paginas.map((p) => `  <url><loc>${site.dominio}${p}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
