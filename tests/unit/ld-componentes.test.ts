import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Contato from '../../src/components/secoes/Contato.astro';
import BotaoWhatsapp from '../../src/components/BotaoWhatsapp.astro';
import Fechamento from '../../src/components/secoes/Fechamento.astro';
import PaginaEstetica from '../../src/pages/estetica/index.astro';
import * as t from '../../src/conteudo/estetica';
import { site } from '../../src/config';
import { encontrarReservados } from '../../src/lib/reservados';

let c: AstroContainer;
beforeAll(async () => { c = await AstroContainer.create(); });

const propsContato = { ...t.contato, nicho: 'estetica', pagina: '/estetica/', politicaVersao: '4' };
const NUMERO = site.empresa.whatsappVendas;
const P4 = encodeURIComponent('Oi! Vim pelo site da Deu Retorno e quero saber mais.');

describe('bloco de contato (CALD.21, CALD.27)', () => {
  let html = '';
  beforeAll(async () => { html = await c.renderToString(Contato, { props: propsContato }); });

  it('título, campos da D1 e botão secundário com o texto pedido', () => {
    expect(html).toContain('Prefere conversar antes de testar?');
    for (const nome of ['nome', 'whatsapp', 'nicho', 'volume']) expect(html).toContain(`name="${nome}"`);
    expect(html).not.toMatch(/name="(email|ocupacao|profissionais|especialidade)"/);
    expect(html).toContain('Chamar no WhatsApp');
    expect(html).toContain('Não quer preencher? Fale direto.');
  });

  it('tipo de negócio vem marcado pelo nicho da página', () => {
    expect(html).toMatch(/<option[^>]*value="estetica"[^>]*selected|<option[^>]*selected[^>]*value="estetica"/);
    expect(html.match(/<option[^>]*\bselected\b/g)!.length).toBe(2); // nicho e "Prefiro não dizer"
    for (const r of ['Estética/clínica', 'Marcenaria/planejados', 'Imobiliária', 'Outro']) expect(html).toContain(r);
    for (const r of ['Até 20', '20 a 50', 'Mais de 50']) expect(html).toContain(r);
  });

  it('formulário leva destino, política e página; isca fora da tela, escondida das telas de leitura', () => {
    expect(html).toContain(`data-destino="${NUMERO}"`);
    expect(html).toContain('data-politica="4"');
    expect(html).toContain('data-pagina="/estetica/"');
    const isca = html.slice(html.indexOf('class="isca'), html.indexOf('name="site"') + 120);
    expect(isca).toContain('aria-hidden="true"');
    expect(isca).toContain('tabindex="-1"');
    expect(isca).toContain('autocomplete="off"');
    expect(html).not.toMatch(/display:\s*none/);
  });

  it('sem JS não há envio padrão: botão nasce disabled e o form é method="post" sem action', () => {
    expect(html).toMatch(/<button[^>]*class="enviar"[^>]*\bdisabled\b/);
    expect(html).toMatch(/<form[^>]*data-contato[^>]*method="post"/);
    expect(html).not.toMatch(/<form[^>]*\baction=/);
  });

  it('texto da LGPD (P7) com o link da Política, sem caixa de "aceito"', () => {
    const limpo = html.replace(/ data-astro-cid-\w+/g, '');
    expect(limpo).toContain('Usamos seus dados só para falar com você sobre a Deu Retorno. <a href="/privacidade/">Veja a Política de privacidade.</a>');
    expect(html).not.toContain('type="checkbox"');
  });

  it('um botão coral só: nada no bloco usa o fundo coral', () => {
    const estilo = html.slice(html.indexOf('<style'));
    expect(estilo).not.toMatch(/background:\s*var\(--dr-coral\)/);
    expect(html).not.toContain('botao-coral');
  });

  it('nada verde do WhatsApp', () => {
    expect(html).not.toMatch(/#25D366|#128C7E|#075E54|#34B7F1|#DCF8C6/i);
  });
});

describe('botão direto (CALD.25, CALD.27)', () => {
  it('link wa.me com a P4, evento de medição e sem verde do WhatsApp', async () => {
    const html = await c.renderToString(BotaoWhatsapp, { props: { local: 'contato' } });
    expect(html).toContain(`href="https://wa.me/${NUMERO}?text=${P4}"`);
    expect(html).toContain('data-evento="lead_whatsapp_direto"');
    expect(html).toContain('data-local="contato"');
    expect(html).toContain('Falar no WhatsApp');
    expect(html).toContain('currentColor');
    expect(html).not.toMatch(/#25D366|#128C7E|#075E54|#34B7F1|#DCF8C6/i);
  });
  it('sem número de vendas, não renderiza', async () => {
    const html = await c.renderToString(BotaoWhatsapp, { props: { local: 'contato', numero: '' } });
    expect(html.trim()).toBe('');
  });
});

describe('página de estética com o contato (CALD.21)', () => {
  let html = '';
  beforeAll(async () => { html = await c.renderToString(PaginaEstetica); });

  it('o bloco vem depois do Plano e antes das Perguntas', () => {
    const a = html.indexOf('id="titulo-plano"');
    const b = html.indexOf('id="titulo-contato"');
    const d = html.indexOf('id="titulo-perguntas"');
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(d).toBeGreaterThan(b);
  });
  it('o cadastro segue sendo o único botão coral: nenhum botao-coral dentro do bloco nem do botão direto', () => {
    const bloco = html.slice(html.indexOf('id="contato"'), html.indexOf('id="titulo-perguntas"'));
    expect(bloco).not.toContain('data-cta');
    expect(bloco).not.toContain('botao-coral');
  });
  it('política da v do manifesto e dois botões diretos (bloco e fechamento)', () => {
    expect(html).toMatch(/data-politica="\d+"/);
    expect(html.match(/data-whatsapp-direto/g)).toHaveLength(2);
    expect(html.match(/data-local="fechamento"/g)!.length).toBeGreaterThanOrEqual(2); // suporte + direto
  });
  it('sem espaço reservado', () => expect(encontrarReservados(html)).toEqual([]));
});

describe('fechamento', () => {
  it('mantém o botão de cadastro e ganha o link do WhatsApp contornado', async () => {
    const html = await c.renderToString(Fechamento, { props: { cadastroUrl: 'https://x.com/c', ...t.fechamento } });
    expect(html).toContain('data-cta="fechamento"');
    expect(html).toContain('data-evento="lead_whatsapp_direto"');
    expect(html).toContain(`wa.me/${NUMERO}?text=`);
  });
});
