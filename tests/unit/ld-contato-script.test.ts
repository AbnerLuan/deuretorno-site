// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { iniciarContato } from '../../src/scripts/contato';

type Janela = typeof window & { umami?: { track: ReturnType<typeof vi.fn> }; fbq?: ReturnType<typeof vi.fn> };
const w = window as Janela;

const FORM = `
<form data-contato data-destino="5542999332773" data-politica="4" data-pagina="/estetica/" novalidate>
  <input name="nome" id="contato-nome" />
  <p data-erro="nome" hidden></p>
  <input name="whatsapp" id="contato-whatsapp" />
  <p data-erro="whatsapp" hidden></p>
  <select name="nicho"><option value="estetica" selected>Estética/clínica</option><option value="outro">Outro</option></select>
  <p data-erro="nicho" hidden></p>
  <select name="volume"><option value="">Prefiro não dizer</option><option value="20_50">20 a 50</option></select>
  <input name="site" tabindex="-1" autocomplete="off" />
  <button type="submit">Chamar no WhatsApp</button>
</form>`;

const campo = (n: string) => document.querySelector<HTMLInputElement>(`[name="${n}"]`)!;
const preencher = (nome = 'Marina Teste', zap = '42900000001') => {
  campo('nome').value = nome;
  campo('whatsapp').value = zap;
};
const enviar = () => document.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
const tick = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };

let navegar: ReturnType<typeof vi.fn>;
beforeEach(() => {
  document.body.innerHTML = FORM;
  delete w.umami;
  delete w.fbq;
  navegar = vi.fn();
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

const resposta = (status: number) => ({ ok: status >= 200 && status < 300, status } as Response);
const WA = 'https://wa.me/5542999332773?text=';
const msgP3 = 'Oi! Sou Marina Teste, tenho estética/clínica. Deixei meu contato no site da Deu Retorno e quero saber mais.';

describe('habilitação do botão', () => {
  it('o botão nasce disabled no HTML e o script o habilita', () => {
    document.querySelector('button')!.disabled = true;
    iniciarContato(document, { navegar });
    expect(document.querySelector('button')!.disabled).toBe(false);
  });
});

describe('envio válido (CALD.22)', () => {
  it('faz o POST com os campos e depois abre o WhatsApp com a P3', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(resposta(202));
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher();
    campo('volume').value = '20_50';
    enviar();
    await tick();
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFalso.mock.calls[0];
    expect(url).toBe('/api/site/lead');
    expect(init.method).toBe('POST');
    expect(init.keepalive).toBe(true);
    expect(init.headers['Content-Type']).toBe('application/json');
    const corpo = JSON.parse(init.body);
    expect(corpo).toMatchObject({
      nome: 'Marina Teste', whatsapp: '42900000001', nicho: 'estetica', volume: '20_50',
      pagina: '/estetica/', politica_versao: '4', site: '',
    });
    expect(corpo.campanha.fonte).toBeTruthy();
    expect(JSON.stringify(corpo)).not.toMatch(/fbclid|gclid/);
    expect(navegar).toHaveBeenCalledTimes(1);
    expect(navegar).toHaveBeenCalledWith(`${WA}${encodeURIComponent(`${msgP3} Recebo 20 a 50 mensagens por dia.`)}`);
  });

  it('isca preenchida segue no corpo (o app a descarta) e a página ainda vai ao WhatsApp', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(resposta(202));
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher();
    campo('site').value = 'robo';
    enviar();
    await tick();
    expect(JSON.parse(fetchFalso.mock.calls[0][1].body).site).toBe('robo');
    expect(navegar).toHaveBeenCalledTimes(1);
  });

  it('clique duplo envia uma vez só', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(resposta(202));
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher();
    enviar(); enviar();
    await tick();
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    expect(navegar).toHaveBeenCalledTimes(1);
  });
});

describe('falhas nunca prendem a pessoa (CALD.23, D5)', () => {
  it.each([429, 500, 404, 413, 422])('API responde %i: vai ao WhatsApp', async (status) => {
    const fetchFalso = vi.fn().mockResolvedValue(resposta(status));
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher();
    enviar();
    await tick();
    expect(navegar).toHaveBeenCalledTimes(1);
    expect(navegar.mock.calls[0][0]).toContain(WA);
  });

  it('sem rede: vai ao WhatsApp', async () => {
    const fetchFalso = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher();
    enviar();
    await tick();
    expect(navegar).toHaveBeenCalledTimes(1);
  });

  it('demorando mais de 3 s: aborta e vai ao WhatsApp aos 3 s, nunca antes', async () => {
    let sinal: AbortSignal | undefined;
    const fetchFalso = vi.fn((_u: string, init: RequestInit) => { sinal = init.signal ?? undefined; return new Promise<Response>(() => {}); });
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher();
    enviar();
    await vi.advanceTimersByTimeAsync(2999);
    expect(navegar).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(navegar).toHaveBeenCalledTimes(1);
    expect(sinal?.aborted).toBe(true);
  });

  it('resposta que chega a tempo cancela a espera (não navega duas vezes)', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(resposta(202));
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher();
    enviar();
    await tick();
    await vi.advanceTimersByTimeAsync(5000);
    expect(navegar).toHaveBeenCalledTimes(1);
  });
});

describe('campo inválido (CALD.24)', () => {
  it('mostra o erro na linha, não envia, não apaga o digitado e foca o primeiro erro', async () => {
    const fetchFalso = vi.fn();
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher('A', '20900000001');
    enviar();
    await tick();
    expect(fetchFalso).not.toHaveBeenCalled();
    expect(navegar).not.toHaveBeenCalled();
    const erroNome = document.querySelector<HTMLElement>('[data-erro="nome"]')!;
    const erroZap = document.querySelector<HTMLElement>('[data-erro="whatsapp"]')!;
    expect(erroNome.hidden).toBe(false);
    expect(erroNome.textContent).toMatch(/nome/i);
    expect(erroZap.hidden).toBe(false);
    expect(campo('nome').value).toBe('A');
    expect(campo('whatsapp').value).toBe('20900000001');
    expect(campo('nome').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(campo('nome'));
  });

  it('corrigir e reenviar limpa o erro e envia', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(resposta(202));
    iniciarContato(document, { fetch: fetchFalso as unknown as typeof fetch, navegar });
    preencher('', '42900000001');
    enviar();
    expect(document.querySelector<HTMLElement>('[data-erro="nome"]')!.hidden).toBe(false);
    campo('nome').value = 'Marina';
    enviar();
    await tick();
    expect(document.querySelector<HTMLElement>('[data-erro="nome"]')!.hidden).toBe(true);
    expect(campo('nome').hasAttribute('aria-invalid')).toBe(false);
    expect(navegar).toHaveBeenCalledTimes(1);
  });

  it('máscara do WhatsApp enquanto digita', () => {
    iniciarContato(document, { navegar });
    campo('whatsapp').value = '42900000001';
    campo('whatsapp').dispatchEvent(new Event('input', { bubbles: true }));
    expect(campo('whatsapp').value).toBe('(42) 90000-0001');
  });
});

describe('medição (CALD.26)', () => {
  it('lead_formulario com nicho e origem, sem nome nem número', async () => {
    w.umami = { track: vi.fn() };
    w.fbq = vi.fn();
    iniciarContato(document, { fetch: vi.fn().mockResolvedValue(resposta(202)) as unknown as typeof fetch, navegar });
    preencher();
    enviar();
    await tick();
    expect(w.umami.track).toHaveBeenCalledTimes(1);
    const [evento, dados] = w.umami.track.mock.calls[0];
    expect(evento).toBe('lead_formulario');
    expect(dados).toMatchObject({ nicho: 'estetica' });
    expect(dados.fonte).toBeTruthy();
    expect(JSON.stringify(w.umami.track.mock.calls)).not.toMatch(/Marina|90000|42900/);
    expect(w.fbq).toHaveBeenCalledWith('track', 'Lead', expect.objectContaining({ nicho: 'estetica' }));
    expect(JSON.stringify(w.fbq.mock.calls)).not.toMatch(/Marina|90000|42900/);
  });

  it('sem medição carregada (ligada e consentida), nada quebra', async () => {
    iniciarContato(document, { fetch: vi.fn().mockResolvedValue(resposta(202)) as unknown as typeof fetch, navegar });
    preencher();
    enviar();
    await tick();
    expect(navegar).toHaveBeenCalledTimes(1);
  });

  it('formulário inválido não mede', () => {
    w.umami = { track: vi.fn() };
    iniciarContato(document, { navegar });
    enviar();
    expect(w.umami.track).not.toHaveBeenCalled();
  });
});
