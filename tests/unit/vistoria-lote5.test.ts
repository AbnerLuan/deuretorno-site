/** Spec 02 (Lote 5 da vistoria): X17 só prometer o que roda, X18 contato, X19 medição desligada. */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import PaginaEstetica from '../../src/pages/estetica/index.astro';
import LinkSuporte from '../../src/components/LinkSuporte.astro';
import QuemAtende from '../../src/components/secoes/QuemAtende.astro';
import * as t from '../../src/conteudo/estetica';
import { site } from '../../src/config';
import { carregarDocumentos, dadosDaEmpresa } from '../../src/lib/termos';
import { formatarTelefone } from '../../src/lib/links';

// Contato vem da configuração; os testes não repetem o número nem o e-mail.
const NUMERO = site.empresa.whatsappSuporte;
const EMAIL = site.empresa.emailContato;
const TELEFONE = formatarTelefone(NUMERO);

let c: AstroContainer;
let html = '';
beforeAll(async () => {
  c = await AstroContainer.create();
  html = await c.renderToString(PaginaEstetica);
});

const SUPORTE = `href="https://wa.me/${NUMERO}"`;
const trecho = (de: string, ate: string) => html.slice(html.indexOf(de), html.indexOf(ate));

describe('X17: só prometer o que roda', () => {
  it('CA02.1 sem "Google Agenda"; o plano fala da agenda do Deu Retorno', () => {
    expect(html).not.toMatch(/Google Agenda/i);
    expect(t.plano.incluido).toContain('Avaliação marcada na agenda do Deu Retorno, que a sua equipe vê no painel');
    expect(trecho('titulo-plano', 'titulo-perguntas')).toContain('Avaliação marcada na agenda do Deu Retorno, que a sua equipe vê no painel');
    const agenda = t.perguntas.itens.find((i) => i.p.startsWith('Meu sistema já tem agenda'))!;
    expect(agenda.r).toContain('agenda do Deu Retorno');
    expect(agenda.r).not.toMatch(/Google/);
  });

  it('CA02.2 perto do plano: meta de resposta', () => {
    expect(trecho('titulo-plano', 'titulo-perguntas')).toContain('meta de resposta; depende do WhatsApp e da conexão');
  });

  it('CA02.3 topo: "Inclusive às 21h de sábado."', () => {
    const topo = trecho('titulo-topo', 'Em números');
    expect(topo).toContain('Inclusive às 21h de sábado.');
    expect(html).not.toContain('Até às 21h');
  });

  it('CA02.4 passo 3: a gente configura e conecta o WhatsApp junto com você', () => {
    expect(t.comoFunciona.passos[2].texto).toBe('A gente configura e conecta o WhatsApp junto com você.');
    expect(trecho('titulo-como', 'titulo-quem')).toContain('A gente configura e conecta o WhatsApp junto com você.');
  });

  it('CA02.5 cartão, cobrança e plano anual iguais aos de antes', () => {
    expect(t.condicaoCartao).toBe('Pede cartão, mas só cobra no dia 31. Cancela com uma mensagem, sem multa.');
    expect(t.plano.anual).toBe('No plano anual: 12x de R$ 237 no cartão, ou R$ 2.673 à vista.');
    expect(t.plano.precoNota).toBe('por mês, depois do teste');
    expect(t.fechamento.texto).toBe('Teste por 30 dias. Pede cartão, mas só cobra no dia 31. Se o primeiro mês não mostrar ganho, você cancela com uma mensagem, sem multa.');
    expect(t.barraFixa.texto).toBe('30 dias grátis · só cobra no dia 31');
    expect(t.comoFunciona.passos[0].texto).toBe('Com Google ou e-mail. O cartão você cadastra depois, no painel, e nada é cobrado nos primeiros 30 dias.');
    expect(t.perguntas.itens[0].r).toBe('Porque cada clínica é configurada por uma pessoa, e o cartão garante que o teste é para valer. Nada é cobrado nos 30 dias. Se não quiser continuar, você cancela com uma mensagem antes do dia 31.');
    expect(t.plano.tarifaMeta).toBe('Na conexão oficial da Meta, a tarifa de mensagens da Meta é paga por você, direto a ela.');
  });
});

describe('X18: contato', () => {
  it('CA02.6 WhatsApp de suporte no rodapé e ao lado de cada "Cancela com uma mensagem"', () => {
    expect(NUMERO).toMatch(/^55\d{10,11}$/);
    const lugares: [string, string, string][] = [
      ['topo', 'titulo-topo', 'Em números'],
      ['plano', 'titulo-plano', 'titulo-perguntas'],
      ['perguntas', 'titulo-perguntas', 'titulo-fechamento'],
      ['fechamento', 'titulo-fechamento', '<footer'],
      ['rodape', '<footer', 'data-barra-fixa'],
    ];
    for (const [local, de, ate] of lugares) {
      const parte = trecho(de, ate);
      expect(parte, local).toMatch(/[Cc]ancela com uma mensagem|<footer|rodape/);
      expect(parte, local).toContain(SUPORTE);
      expect(parte, local).toContain(`data-local="${local}"`);
    }
    expect(html.match(/data-suporte/g)).toHaveLength(5);
    expect(trecho('<footer', 'data-barra-fixa')).toContain(`WhatsApp ${TELEFONE}`);
  });

  it('CA02.6 sem número, o link de suporte não aparece', async () => {
    const vazio = await c.renderToString(LinkSuporte, { props: { local: 'topo', numero: '' } });
    expect(vazio.trim()).toBe('');
    const com = await c.renderToString(LinkSuporte, { props: { local: 'topo', numero: '5500000000000' } });
    expect(com).toContain('href="https://wa.me/5500000000000"');
    expect(com).toContain('target="_blank"');
    expect(com).toContain('data-evento="suporte_whatsapp_clique"');
  });

  it('CA02.7 cabeçalho com "Testar 30 dias grátis"', () => {
    const cabecalho = html.slice(html.indexOf('data-cabecalho'), html.indexOf('</header>'));
    expect(cabecalho.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')).toContain('Testar 30 dias grátis');
    expect(cabecalho).toContain('data-cta="cabecalho"');
  });

  it('CA02.8 "Gente de verdade" sem mudança e sem depoimento', async () => {
    expect(t.quemAtende.titulo).toBe('Gente de verdade, não uma central.');
    expect(t.quemAtende.equipe.texto).toBe('A gente configura a sua clínica, acompanha a primeira semana e responde no WhatsApp quando você precisar. Somos de Ponta Grossa (PR) e atendemos clínicas de todo o Brasil, tudo a distância.');
    expect(html).not.toContain('data-cartao="depoimento"');
    const quem = await c.renderToString(QuemAtende, { props: { ...t.quemAtende, fotoAlt: 'Equipe', depoimento: null } });
    expect(quem).not.toMatch(/<img/);
  });

  it('CA02.9 termos com e-mail e WhatsApp (razão social, CNPJ e sede preenchidos na spec CN)', () => {
    const dados = dadosDaEmpresa();
    expect(dados).toEqual({
      razaoSocial: 'Deu Retorno Ltda', cnpj: '70.626.908/0001-90', endereco: 'Av. Sete de Setembro, 5388, cj. 903, Batel, Curitiba/PR',
      email: EMAIL, encarregado: EMAIL, telefone: TELEFONE,
    });
    const docs = carregarDocumentos(dados);
    const todos = docs.map((d) => d.html).join('\n');
    expect(EMAIL).toMatch(/^[^@\s]+@[^@\s]+$/);
    expect(todos).toContain(EMAIL);
    // a v3 do app já traz o WhatsApp escrito ("(42) 99933-2773"), sem o campo [TELEFONE]
    expect(todos).toContain(TELEFONE.replace(/^\+55 (\d\d) /, '($1) '));
    expect(todos).not.toMatch(/\[(E-MAIL|TELEFONE|E-MAIL DO ENCARREGADO)\]/);
    expect(todos).toContain('CNPJ 70.626.908/0001-90');
    // nenhum "(a informar)" logo depois de "e-mail" ou "WhatsApp"
    expect(todos).not.toMatch(/(e-mail|WhatsApp)\s*\(a informar\)/i);
  });
});

describe('X19: medição desligada', () => {
  it('CA02.10 padrão: sem Umami, sem Meta e sem aviso de cookies', () => {
    expect(site.medicao.provedor).toBe('nenhum');
    expect(site.medicao.metaPixel.ligado).toBe(false);
    expect(html).not.toMatch(/facebook|fbq|data-consentimento|data-abrir-consentimento|umami|data-website-id/);
  });
});
