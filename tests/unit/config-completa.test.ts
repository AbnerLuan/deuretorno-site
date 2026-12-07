// Página com a configuração de lançamento completa (valores fictícios; nada sai para a rede).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import QRCode from 'qrcode';
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/config', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/config')>();
  const site = {
    ...real.site,
    indexar: true,
    empresa: { ...real.site.empresa, razaoSocial: 'Empresa Fictícia Ltda', cnpj: '00.000.000/0001-00', emailContato: 'contato@exemplo.com' },
    medicao: { ...real.site.medicao, metaPixel: { ligado: true, id: '123456' } },
    juridico: { rascunho: false, versao: '01/01/2027' },
  };
  const estetica = { ...real.estetica, demonstracao: { ...real.estetica.demonstracao, whatsapp: '5542900000000' } };
  return { site, estetica, nichos: { estetica } };
});

const { default: Pagina } = await import('../../src/pages/estetica/index.astro');
const robots = await import('../../src/pages/robots.txt');
const mapa = await import('../../src/pages/[mapa].xml');

let html = '';
beforeAll(async () => {
  const c = await AstroContainer.create();
  html = await c.renderToString(Pagina);
});

describe('demonstração configurada (CA01.3)', () => {
  it('botão wa.me e QR gerados do mesmo número', async () => {
    const link = 'https://wa.me/5542900000000?text=Oi!%20Vi%20o%20an%C3%BAncio%20de%20voc%C3%AAs.%20Qual%20o%20valor%20da%20avalia%C3%A7%C3%A3o%3F';
    expect(html).toContain(`href="${link}"`);
    const esperado = await QRCode.toString(link, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0F2A30', light: '#FFFFFF' } });
    expect(html).toContain(esperado.trim());
    expect(html).toContain('+55 42 90000-0000');
    expect(html).toContain('Ver funcionando no WhatsApp');
    expect(html).not.toContain('data-cartao="video"');
  });
});

describe('indexação ligada (CA01.14, CA01.15)', () => {
  it('página index, follow e dados da empresa nos dados estruturados', () => {
    expect(html).toContain('content="index, follow"');
    const org = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)![1]);
    expect(org.legalName).toBe('Empresa Fictícia Ltda');
    expect(org.taxID).toBe('00.000.000/0001-00');
  });

  it('robots.txt libera e aponta o sitemap; sitemap lista estética, termos e privacidade', async () => {
    const r = await (robots.GET as () => Response)().text();
    expect(r).toContain('Allow: /');
    expect(r).toContain('Sitemap: https://deuretorno.com.br/sitemap.xml');
    expect(await (mapa.getStaticPaths as () => unknown)()).toEqual([{ params: { mapa: 'sitemap' } }]);
    const xml = await (mapa.GET as () => Response)().text();
    for (const p of ['/estetica/', '/termos/', '/privacidade/']) expect(xml).toContain(`<loc>https://deuretorno.com.br${p}</loc>`);
  });

  it('rodapé com razão social e CNPJ (CA01.7)', () => {
    const rodape = html.slice(html.indexOf('<footer'));
    expect(rodape).toContain('Empresa Fictícia Ltda');
    expect(rodape).toContain('CNPJ 00.000.000/0001-00');
  });
});

describe('pixel ligado (CA01.17)', () => {
  it('renderiza o aviso de consentimento oculto, sem carregar nada da Meta no HTML', () => {
    expect(html).toMatch(/data-consentimento[^>]*data-pixel="123456"[^>]*hidden/);
    expect(html).not.toContain('connect.facebook.net');
  });
});
