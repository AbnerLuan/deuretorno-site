/** Spec 02, X19: com a medição ligada na configuração, Umami no <head>, aviso de cookies e "Cookies" no rodapé (CA02.11). */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/config', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/config')>();
  return {
    ...real,
    site: {
      ...real.site,
      medicao: {
        provedor: 'umami',
        umami: { scriptUrl: 'https://metricas.deuretorno.com.br/script.js', websiteId: 'id-de-exemplo' },
        metaPixel: { ligado: true, id: '1234567890' },
      },
    },
  };
});

describe('medição ligada (CA02.11)', () => {
  it('Umami sem cookies no <head>; aviso de cookies oculto até o script decidir; "Cookies" no rodapé', async () => {
    const { default: PaginaEstetica } = await import('../../src/pages/estetica/index.astro');
    const c = await AstroContainer.create();
    const html = await c.renderToString(PaginaEstetica);
    expect(html).toContain('src="https://metricas.deuretorno.com.br/script.js"');
    expect(html).toContain('data-website-id="id-de-exemplo"');
    expect(html).toMatch(/<div[^>]*data-consentimento[^>]*data-pixel="1234567890"[^>]*hidden/);
    // nada da Meta no HTML: o pixel só entra pelo script depois do "Aceitar"
    expect(html).not.toContain('connect.facebook.net');
    const rodape = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
    expect(rodape).toMatch(/<button[^>]*data-abrir-consentimento[^>]*>Cookies<\/button>/);
  });
});
