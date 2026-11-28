/** sitemap.xml: só existe com site.indexar ligado (D11). Desligado, o arquivo nem é gerado. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { site, nichos } from '../config';
import { lerManifesto, caminhoDoDocumento } from '../lib/termos';

export const getStaticPaths: GetStaticPaths = () => (site.indexar ? [{ params: { mapa: 'sitemap' } }] : []);

export function paginasIndexaveis(): string[] {
  return [
    ...Object.values(nichos).map((n) => `/${n.slug}/`),
    ...(site.juridico.rascunho ? [] : lerManifesto().map((d) => caminhoDoDocumento(d.codigo))),
  ];
}

export const GET: APIRoute = () => {
  const urls = paginasIndexaveis().map((p) => `  <url><loc>${site.dominio}${p}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
