import { describe, expect, it } from 'vitest';
import {
  DDDS, MENSAGEM_DIRETA, erroDeConfiguracaoDoContato, mascararWhatsApp, mensagemDoFormulario,
  montarCampanha, montarCorpo, normalizarWhatsApp, validarContato,
} from '../../src/lib/contato';
import { site as real, nichos } from '../../src/config';

describe('máscara do WhatsApp (CALD.24)', () => {
  it.each([
    ['4', '(4'],
    ['42', '(42'],
    ['429', '(42) 9'],
    ['4290000', '(42) 9000-0'],
    ['42900000001', '(42) 90000-0001'],
    ['4230000001', '(42) 3000-0001'],
    ['(42) 90000-0001 99999', '(42) 90000-0001'],
    ['', ''],
    ['abc', ''],
  ])('%s -> %s', (entrada, saida) => expect(mascararWhatsApp(entrada)).toBe(saida));

  it('número colado com +55 não perde o DDD', () => {
    expect(mascararWhatsApp('+55 42 90000-0001')).toBe('(42) 90000-0001');
  });
});

describe('normalização (mesma regra do app, CALD.2)', () => {
  it.each(['(42) 90000-0001', '42900000001', '+55 42 90000-0001', '5542900000001'])('%s', (v) => {
    expect(normalizarWhatsApp(v)).toBe('5542900000001');
  });
  it('fixo de 8 dígitos', () => expect(normalizarWhatsApp('(42) 3000-0001')).toBe('554230000001'));
  it.each(['(20) 90000-0001', '+1 415 555 2671', '14155552671', '(42) 80000-0001', '(42) 6000-0001', '(42) 9000-0001', '429000000', '42900000001234', '', '12345'])('recusa %s', (v) => {
    expect(normalizarWhatsApp(v)).toBeNull();
  });
  it('lista de DDDs tem 67 códigos e não tem 20, 23 nem 10', () => {
    expect(DDDS.size).toBe(67);
    for (const d of ['10', '20', '23', '25', '26', '29', '36', '39', '52', '56', '57', '58', '59', '60', '70', '72', '76', '78', '90']) expect(DDDS.has(d)).toBe(false);
    for (const d of ['11', '21', '42', '61', '99']) expect(DDDS.has(d)).toBe(true);
  });
});

describe('validação (CALD.24)', () => {
  const ok = { nome: 'Marina Teste', whatsapp: '(42) 90000-0001', nicho: 'estetica' };
  it('válido: sem erros', () => expect(validarContato(ok)).toEqual({}));
  it('nome curto, longo, com link ou tag', () => {
    expect(validarContato({ ...ok, nome: ' A ' }).nome).toBeTruthy();
    expect(validarContato({ ...ok, nome: 'x'.repeat(61) }).nome).toBeTruthy();
    expect(validarContato({ ...ok, nome: 'veja http://x.com' }).nome).toBeTruthy();
    expect(validarContato({ ...ok, nome: 'www.x.com' }).nome).toBeTruthy();
    expect(validarContato({ ...ok, nome: '<b>oi' }).nome).toBeTruthy();
  });
  it('WhatsApp inválido e tipo de negócio fora da lista', () => {
    expect(validarContato({ ...ok, whatsapp: '(20) 90000-0001' }).whatsapp).toMatch(/DDD|WhatsApp/);
    expect(validarContato({ ...ok, whatsapp: '' }).whatsapp).toBeTruthy();
    expect(validarContato({ ...ok, nicho: 'padaria' }).nicho).toBeTruthy();
  });
});

describe('mensagens (P3, P4; CALD.22, CALD.25)', () => {
  it('P4', () => expect(MENSAGEM_DIRETA).toBe('Oi! Vim pelo site da Deu Retorno e quero saber mais.'));
  it('P3 sem faixa', () => {
    expect(mensagemDoFormulario({ nome: ' Marina ', nicho: 'estetica' })).toBe(
      'Oi! Sou Marina, tenho estética/clínica. Deixei meu contato no site da Deu Retorno e quero saber mais.');
  });
  it('P3 com a faixa', () => {
    expect(mensagemDoFormulario({ nome: 'Marina', nicho: 'imobiliaria', volume: '20_50' })).toBe(
      'Oi! Sou Marina, tenho imobiliária. Deixei meu contato no site da Deu Retorno e quero saber mais. Recebo 20 a 50 mensagens por dia.');
    expect(mensagemDoFormulario({ nome: 'M', nicho: 'outro', volume: 'ate_20' })).toContain('tenho outro tipo de negócio.');
    expect(mensagemDoFormulario({ nome: 'M', nicho: 'estetica', volume: 'mais_50' })).toContain('Recebo mais de 50 mensagens por dia.');
  });
});

describe('campanha (CALD.22)', () => {
  it('só utm e fonte; fbclid/gclid não vão, só viram a fonte', () => {
    expect(montarCampanha('?utm_source=instagram&utm_medium=cpc&utm_campaign=lanc&utm_content=a&utm_term=b&fbclid=F&gclid=G', '', 'deuretorno.com.br')).toEqual({
      utm_source: 'instagram', utm_medium: 'cpc', utm_campaign: 'lanc', utm_content: 'a', utm_term: 'b', fonte: 'instagram',
    });
    const c = montarCampanha('?fbclid=F', '', 'deuretorno.com.br');
    expect(c).toEqual({ fonte: 'meta' });
    expect(montarCampanha('?gclid=G', '', 'deuretorno.com.br')).toEqual({ fonte: 'google' });
    expect(JSON.stringify(c)).not.toMatch(/fbclid|gclid/);
  });
  it('visita direta e valor longo cortado em 100', () => {
    expect(montarCampanha('', '', 'deuretorno.com.br')).toEqual({ fonte: 'direto' });
    expect(montarCampanha(`?utm_campaign=${'a'.repeat(150)}`, '', 'x.com').utm_campaign).toHaveLength(100);
  });
});

describe('corpo do POST', () => {
  it('campos do contrato do app', () => {
    const corpo = montarCorpo({
      nome: ' Marina ', whatsapp: '(42) 90000-0001', nicho: 'estetica', volume: '', pagina: '/estetica/',
      campanha: { fonte: 'direto' }, politicaVersao: '4', isca: '',
    });
    expect(corpo).toEqual({
      nome: 'Marina', whatsapp: '(42) 90000-0001', nicho: 'estetica', pagina: '/estetica/',
      campanha: { fonte: 'direto' }, politica_versao: '4', site: '',
    });
    expect(JSON.stringify(corpo).length).toBeLessThan(4096);
  });
  it('com a faixa', () => {
    expect(montarCorpo({ nome: 'M', whatsapp: '1', nicho: 'outro', volume: 'ate_20', pagina: '/', campanha: {}, politicaVersao: '4', isca: 'x' })).toMatchObject({ volume: 'ate_20', site: 'x' });
  });
});

describe('configuração do contato (CALD.29)', () => {
  it('ligado sem número: erro; com número ou desligado: ok', () => {
    const sem = { ...real, empresa: { ...real.empresa, whatsappVendas: '' } };
    expect(erroDeConfiguracaoDoContato(sem, nichos)[0]).toMatch(/whatsappVendas/);
    expect(erroDeConfiguracaoDoContato(real, nichos)).toEqual([]);
    const desligado = { estetica: { ...nichos.estetica, contato: { ligado: false } } };
    expect(erroDeConfiguracaoDoContato(sem, desligado)).toEqual([]);
  });
  it('número com formato inválido também é erro', () => {
    const ruim = { ...real, empresa: { ...real.empresa, whatsappVendas: '42999' } };
    expect(erroDeConfiguracaoDoContato(ruim, nichos).length).toBe(1);
  });
});

describe('lançamento também recusa (CALD.29)', () => {
  it('contato ligado sem número entra nas pendências de lançamento', async () => {
    const { pendenciasDeLancamento } = await import('../../src/lib/lancamento');
    const sem = { ...real, empresa: { ...real.empresa, whatsappVendas: '' } };
    expect(pendenciasDeLancamento(sem, nichos).some((p) => p.includes('whatsappVendas'))).toBe(true);
    expect(pendenciasDeLancamento(real, nichos).some((p) => p.includes('whatsappVendas'))).toBe(false);
  });
});
