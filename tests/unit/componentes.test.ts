import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Demonstracao from '../../src/components/secoes/Demonstracao.astro';
import Topo from '../../src/components/secoes/Topo.astro';
import QuemAtende from '../../src/components/secoes/QuemAtende.astro';
import Relatorio from '../../src/components/secoes/Relatorio.astro';
import Perguntas from '../../src/components/secoes/Perguntas.astro';
import Fechamento from '../../src/components/secoes/Fechamento.astro';
import PaginaEstetica from '../../src/pages/estetica/index.astro';
import * as t from '../../src/conteudo/estetica';
import { encontrarReservados } from '../../src/lib/reservados';
import type { Depoimento } from '../../src/lib/tipos';

let c: AstroContainer;
beforeAll(async () => { c = await AstroContainer.create(); });

const whatsapp = { ...t.demonstracao.whatsapp, link: 'https://wa.me/5542900000000', telefone: '+55 42 90000-0000', qrSvg: '<svg data-qr></svg>' };
const video = { ...t.demonstracao.video, arquivo: '/video/a.mp4', legenda: '/video/a.vtt', capaAlt: 'A Ju' };

describe('demonstração (CA01.3, CA01.4, CA01.5)', () => {
  it('só WhatsApp: botão wa.me, QR e número; sem vídeo', async () => {
    const html = await c.renderToString(Demonstracao, { props: { ...t.demonstracao, whatsapp, video: null } });
    expect(html).toContain('data-cartao="whatsapp"');
    expect(html).toContain('href="https://wa.me/5542900000000"');
    expect(html).toContain('data-qr');
    expect(html).toContain('+55 42 90000-0000');
    expect(html).not.toContain('data-cartao="video"');
  });

  it('só vídeo: capa como botão, sem <video> nem arquivo carregado antes do clique', async () => {
    const html = await c.renderToString(Demonstracao, { props: { ...t.demonstracao, whatsapp: null, video } });
    expect(html).toContain('data-cartao="video"');
    expect(html).not.toContain('data-cartao="whatsapp"');
    expect(html).not.toMatch(/<video/);
    expect(html).not.toMatch(/src="\/video\/a\.mp4"/);
    expect(html).toContain('data-video="/video/a.mp4"');
  });

  it('topo sem demonstração não tem o link "Ver funcionando"', async () => {
    const base = { cadastroUrl: 'https://app.deuretorno.com.br/admin/cadastro', ...t.topo };
    const sem = await c.renderToString(Topo, { props: { ...base, linkDemo: '' } });
    const com = await c.renderToString(Topo, { props: { ...base } });
    expect(sem).not.toContain('Ver funcionando');
    expect(com).toContain('href="#demo"');
  });
});

describe('quem atende (CA01.6)', () => {
  const props = { ...t.quemAtende, fotoAlt: 'Equipe', depoimento: null as Depoimento | null };
  const dep: Depoimento = { texto: 'Texto do depoimento', nome: 'Nome', clinica: 'Clínica', cidade: 'Cidade', numeroRelatorio: '7', autorizadoPorEscrito: true };

  it('sem foto e sem depoimento: só o cartão da equipe, sem imagem', async () => {
    const html = await c.renderToString(QuemAtende, { props });
    expect(html).toContain('Você fala com a nossa equipe');
    expect(html).toContain('atendemos clínicas de todo o Brasil');
    expect(html).not.toMatch(/Ju/);
    expect(html).not.toMatch(/<img/);
    expect(html).not.toContain('data-cartao="depoimento"');
  });

  it('depoimento sem autorização por escrito não aparece', async () => {
    const html = await c.renderToString(QuemAtende, { props: { ...props, depoimento: { ...dep, autorizadoPorEscrito: false } } });
    expect(html).not.toContain('data-cartao="depoimento"');
  });

  it('depoimento autorizado aparece com nome, clínica e número do relatório', async () => {
    const html = await c.renderToString(QuemAtende, { props: { ...props, depoimento: dep } });
    expect(html).toContain('data-cartao="depoimento"');
    expect(html).toContain('Texto do depoimento');
    expect(html).toContain('relatório nº 7');
  });
});

describe('relatório (CA01.9)', () => {
  it('selo "Exemplo ilustrativo" enquanto ilustrativo', async () => {
    const com = await c.renderToString(Relatorio, { props: { ...t.relatorio, ilustrativo: true } });
    const sem = await c.renderToString(Relatorio, { props: { ...t.relatorio, ilustrativo: false } });
    expect(com).toContain('Exemplo ilustrativo');
    expect(sem).not.toContain('Exemplo ilustrativo');
  });
});

describe('acessibilidade e contraste (CA01.11, CA01.12)', () => {
  it('perguntas em <details>/<summary>, todas as 5', async () => {
    const html = await c.renderToString(Perguntas, { props: t.perguntas });
    expect(html.match(/<details/g)).toHaveLength(5);
    expect(html.match(/<summary/g)).toHaveLength(5);
    expect(html).not.toContain('IA de graça');
    expect(html).not.toContain('bloqueado');
  });
  it('fechamento coral usa botão petróleo (texto areia sobre petróleo, nunca branco sobre coral)', async () => {
    const html = await c.renderToString(Fechamento, { props: { cadastroUrl: 'https://x.com/c', ...t.fechamento } });
    expect(html).toContain('botao-petroleo');
    expect(html).not.toContain('#FFFFFF');
  });
});

describe('página de estética com a configuração atual (CA01.1, CA01.8, CA01.13)', () => {
  let html = '';
  beforeAll(async () => { html = await c.renderToString(PaginaEstetica); });

  it('seções na ordem do §2', () => {
    const ordem = [
      'titulo-topo', 'Em números', 'titulo-problema', 'titulo-recebe', 'titulo-relatorio', 'titulo-calculadora',
      'titulo-como', 'titulo-quem', 'titulo-plano', 'titulo-contato', 'titulo-perguntas', 'titulo-fechamento', '<footer', 'data-barra-fixa',
    ];
    const posicoes = ordem.map((m) => html.indexOf(m));
    expect(posicoes.every((p) => p >= 0)).toBe(true);
    expect([...posicoes].sort((a, b) => a - b)).toEqual(posicoes);
  });

  it('topo sem a frase do cartão; plano mantém a condição completa', () => {
    const topo = html.slice(html.indexOf('titulo-topo'), html.indexOf('Em números'));
    expect(topo).not.toContain('Pede cartão');
    expect(topo).toContain('Cancela com uma mensagem, sem multa.');
    const plano = html.slice(html.indexOf('titulo-plano'), html.indexOf('titulo-perguntas'));
    expect(plano).toContain('Pede cartão, mas só cobra no dia 31.');
  });

  it('sem número nem vídeo: sem seção de demonstração e sem link no topo', () => {
    expect(html).not.toContain('id="demo"');
    expect(html).not.toContain('Ver funcionando');
  });

  it('todo botão leva ao cadastro configurado', () => {
    const ctas = [...html.matchAll(/<a[^>]*data-cta="([^"]+)"[^>]*>/g)];
    expect(ctas.map((m) => m[1]).sort()).toEqual(['barra_fixa', 'cabecalho', 'calculadora', 'fechamento', 'plano', 'topo']);
    for (const m of ctas) expect(m[0]).toContain('href="https://app.deuretorno.com.br/admin/cadastro?nicho=estetica"');
  });

  it('nenhum texto de espaço reservado e nenhum #teste como destino de botão', () => {
    expect(encontrarReservados(html)).toEqual([]);
    expect(html).not.toMatch(/data-cta[^>]*href="#teste"|href="#teste"[^>]*data-cta/);
  });

  it('indexável depois do lançamento (site.indexar); dados estruturados válidos', () => {
    expect(html).toContain('content="index, follow"');
    expect(html).not.toContain('noindex');
    const blocos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(blocos.map((b) => b['@type'])).toEqual(['Organization', 'Service', 'FAQPage']);
    expect(blocos[1].offers.price).toBe('297.00');
    expect(blocos[2].mainEntity).toHaveLength(5);
    expect(blocos[0].legalName).toBe('Deu Retorno Ltda');
    expect(blocos[0].taxID).toBe('70.626.908/0001-90');
    expect(blocos[0].address).toEqual({
      '@type': 'PostalAddress', streetAddress: 'Av. Sete de Setembro, 5388, cj. 903', addressLocality: 'Curitiba',
      addressRegion: 'PR', postalCode: '80240-000', addressCountry: 'BR',
    });
  });

  it('SEO: título, descrição, imagem 1200x630', () => {
    expect(html).toMatch(/<title>Deu Retorno · Atendimento com IA no WhatsApp para clínicas de estética<\/title>/);
    expect(html).toMatch(/<meta name="description" content="[^"]{80,}"/);
    expect(html).toContain('og:image" content="https://deuretorno.com.br/marca/og-deu-retorno-1200x630.png"');
  });

  it('rodapé com a identificação da empresa (CN5), termos e privacidade (CA01.7)', () => {
    const rodape = html.slice(html.indexOf('<footer'));
    expect(rodape).toContain('Deu Retorno Ltda');
    expect(rodape).toContain('CNPJ 70.626.908/0001-90');
    expect(rodape).toContain('Av. Sete de Setembro, 5388, cj. 903, Batel, Curitiba/PR');
    expect(rodape).toContain('href="mailto:contato@deuretorno.com.br"');
    expect(rodape).not.toMatch(/Ponta Grossa/);
    expect(rodape).toContain('href="/termos/"');
    expect(rodape).toContain('href="/privacidade/"');
  });

  it('pixel e Umami desligados: nada de Meta nem Umami (CA01.16, CA01.17)', () => {
    expect(html).not.toMatch(/facebook|fbq|data-consentimento|umami|data-website-id/);
  });
});

describe('sitemap com indexação ligada (CA01.14, lançamento)', () => {
  it('gera o arquivo', async () => {
    const mapa = await import('../../src/pages/[mapa].xml');
    expect(await (mapa.getStaticPaths as () => unknown)()).toEqual([{ params: { mapa: 'sitemap' } }]);
  });
});
