import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import WhatsappFlutuante from '../../src/components/WhatsappFlutuante.astro';
import PaginaEstetica from '../../src/pages/estetica/index.astro';
import { site } from '../../src/config';

let c: AstroContainer;
beforeAll(async () => { c = await AstroContainer.create(); });

const NUMERO = site.empresa.whatsappVendas;
const P4 = encodeURIComponent('Oi! Vim pelo site da Deu Retorno e quero saber mais.');

describe('botão flutuante do WhatsApp (Spec WF)', () => {
  it('CAWF.1: wa.me com a P4, evento, local flutuante, nova aba e nome acessível', async () => {
    const html = await c.renderToString(WhatsappFlutuante);
    expect(html).toContain(`href="https://wa.me/${NUMERO}?text=${P4}"`);
    expect(html).toContain('data-evento="lead_whatsapp_direto"');
    expect(html).toContain('data-local="flutuante"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('Falar no WhatsApp (abre o WhatsApp)');
  });
  it('CAWF.2: sem o verde do WhatsApp, ícone em currentColor', async () => {
    const html = await c.renderToString(WhatsappFlutuante);
    expect(html).toContain('currentColor');
    expect(html).not.toMatch(/#25D366|#128C7E|#075E54|#34B7F1|#DCF8C6/i);
  });
  it('CAWF.4: sem número de vendas, não renderiza', async () => {
    const html = await c.renderToString(WhatsappFlutuante, { props: { numero: '' } });
    expect(html.trim()).toBe('');
  });
  it('CAWF.1: a página de estética tem um botão flutuante', async () => {
    const html = await c.renderToString(PaginaEstetica);
    expect(html.match(/data-whatsapp-flutuante/g)?.length).toBe(1);
  });
});
