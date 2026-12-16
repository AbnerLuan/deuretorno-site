/** Spec 02, CA02.6: sem WhatsApp de suporte e de vendas na configuração, nenhum link de suporte na página (rodapé incluído). */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/config', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/config')>();
  return { ...real, site: { ...real.site, empresa: { ...real.site.empresa, whatsappSuporte: '', whatsappVendas: '' } } };
});

describe('suporte vazio (CA02.6)', () => {
  it('página sem link de suporte e rodapé sem WhatsApp', async () => {
    const { default: PaginaEstetica } = await import('../../src/pages/estetica/index.astro');
    const c = await AstroContainer.create();
    const html = await c.renderToString(PaginaEstetica);
    expect(html).not.toContain('data-suporte');
    expect(html).not.toContain('data-contato');
    expect(html).not.toContain('wa.me');
    const rodape = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
    expect(rodape).not.toContain('WhatsApp');
    expect(rodape).toContain('href="/termos/"');
  });
});
