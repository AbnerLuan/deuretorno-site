import { describe, expect, it } from 'vitest';
import { cadastroComCampanha, dominioDeOrigem, formatarTelefone, linkWhatsApp, origemDaVisita } from '../../src/lib/links';

const CADASTRO = 'https://app.deuretorno.com.br/admin/cadastro?nicho=estetica';

describe('cadastro com campanha (CA01.2)', () => {
  it('repassa utm_*, fbclid e gclid e marca a origem', () => {
    const u = new URL(cadastroComCampanha(CADASTRO, '?utm_source=instagram&utm_campaign=lancamento&fbclid=abc&outro=x', 'topo'));
    expect(u.origin + u.pathname).toBe('https://app.deuretorno.com.br/admin/cadastro');
    expect(u.searchParams.get('nicho')).toBe('estetica');
    expect(u.searchParams.get('utm_source')).toBe('instagram');
    expect(u.searchParams.get('utm_campaign')).toBe('lancamento');
    expect(u.searchParams.get('fbclid')).toBe('abc');
    expect(u.searchParams.get('origem')).toBe('topo');
    expect(u.searchParams.has('outro')).toBe(false);
  });

  it('não sobrescreve o nicho nem parâmetros já presentes', () => {
    const u = new URL(cadastroComCampanha(`${CADASTRO}&utm_source=fixo`, '?nicho=outro&utm_source=x'));
    expect(u.searchParams.get('nicho')).toBe('estetica');
    expect(u.searchParams.get('utm_source')).toBe('fixo');
  });

  it('sem campanha, devolve o endereço com a origem', () => {
    expect(cadastroComCampanha(CADASTRO, '', 'plano')).toBe(`${CADASTRO}&origem=plano`);
  });

  it('lança erro com endereço inválido (o script mantém o href original)', () => {
    expect(() => cadastroComCampanha('', '')).toThrow();
  });
});

describe('WhatsApp da demonstração (CA01.3)', () => {
  it('monta wa.me só com dígitos e mensagem codificada', () => {
    expect(linkWhatsApp('+55 (42) 90000-0000', 'Oi! Qual o valor?')).toBe('https://wa.me/5542900000000?text=Oi!%20Qual%20o%20valor%3F');
  });
  it('vazio sem número', () => {
    expect(linkWhatsApp('', 'Oi')).toBe('');
    expect(linkWhatsApp('  ', 'Oi')).toBe('');
  });
  it('sem mensagem, sem parâmetro text', () => {
    expect(linkWhatsApp('5542900000000', '  ')).toBe('https://wa.me/5542900000000');
  });
  it('formata telefone brasileiro', () => {
    expect(formatarTelefone('5542900000000')).toBe('+55 42 90000-0000');
    expect(formatarTelefone('554230000000')).toBe('+55 42 3000-0000');
    expect(formatarTelefone('14155550000')).toBe('+14155550000');
  });
});

describe('origem da visita (CA02.12)', () => {
  it('cadastro recebe "ref" com o domínio de origem, sem sobrescrever o que já existe', () => {
    expect(new URL(cadastroComCampanha(CADASTRO, '', 'topo', 'instagram.com')).searchParams.get('ref')).toBe('instagram.com');
    expect(new URL(cadastroComCampanha(`${CADASTRO}&ref=x`, '', 'topo', 'instagram.com')).searchParams.get('ref')).toBe('x');
    expect(new URL(cadastroComCampanha(CADASTRO, '', 'topo', '')).searchParams.has('ref')).toBe(false);
  });

  it('domínio de origem: externo sem www; vazio quando direto, do próprio site ou inválido', () => {
    expect(dominioDeOrigem('https://www.google.com/search?q=x', 'deuretorno.com.br')).toBe('google.com');
    expect(dominioDeOrigem('https://l.instagram.com/', 'deuretorno.com.br')).toBe('l.instagram.com');
    expect(dominioDeOrigem('', 'deuretorno.com.br')).toBe('');
    expect(dominioDeOrigem('https://www.deuretorno.com.br/termos/', 'deuretorno.com.br')).toBe('');
    expect(dominioDeOrigem('nao é endereço', 'deuretorno.com.br')).toBe('');
    // quem volta do app (subdomínio) não é origem externa
    expect(dominioDeOrigem('https://app.deuretorno.com.br/admin/', 'deuretorno.com.br')).toBe('');
    expect(dominioDeOrigem('https://deuretorno.com.br.golpe.com/', 'deuretorno.com.br')).toBe('deuretorno.com.br.golpe.com');
  });

  it('fonte: utm_source, depois clique de anúncio, depois domínio, depois "direto"', () => {
    expect(origemDaVisita('?utm_source=ig&utm_medium=pago&utm_campaign=dez', '', 'deuretorno.com.br'))
      .toEqual({ fonte: 'ig', meio: 'pago', campanha: 'dez' });
    expect(origemDaVisita('?fbclid=abc', 'https://google.com/', 'deuretorno.com.br')).toEqual({ fonte: 'meta' });
    expect(origemDaVisita('?gclid=abc', '', 'deuretorno.com.br')).toEqual({ fonte: 'google' });
    expect(origemDaVisita('', 'https://www.bing.com/', 'deuretorno.com.br')).toEqual({ fonte: 'bing.com' });
    expect(origemDaVisita('', '', 'deuretorno.com.br')).toEqual({ fonte: 'direto' });
    expect(origemDaVisita('?utm_source=%20', '', 'deuretorno.com.br')).toEqual({ fonte: 'direto' });
  });
});
