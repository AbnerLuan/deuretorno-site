// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ativarVideo, iniciarVideos } from '../../src/scripts/video';
import { medir } from '../../src/scripts/medicao';
import { iniciarCtas } from '../../src/scripts/ctas';
import { iniciarCalculadora } from '../../src/scripts/calculadora';
import { iniciarConsentimento } from '../../src/scripts/consentimento';
import { LIMITES } from '../../src/lib/calculadora';

type Janela = typeof window & { umami?: { track: ReturnType<typeof vi.fn> }; fbq?: ReturnType<typeof vi.fn> };
const w = window as Janela;

beforeEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  delete w.umami;
  delete w.fbq;
  localStorage.clear();
});

describe('vídeo só no clique (CA01.5)', () => {
  it('antes do clique não existe <video>; no clique, toca com legenda e mede', () => {
    w.umami = { track: vi.fn() };
    document.body.innerHTML = `<div><button data-video="/video/a.mp4" data-legenda="/video/a.vtt" aria-label="Tocar o vídeo: A Ju">capa</button></div>`;
    iniciarVideos(document);
    expect(document.querySelector('video')).toBeNull();
    (document.querySelector('button') as HTMLButtonElement).click();
    const video = document.querySelector('video')!;
    expect(video.getAttribute('src')).toBe('/video/a.mp4');
    expect(video.controls).toBe(true);
    const track = video.querySelector('track')!;
    expect(track.getAttribute('kind')).toBe('captions');
    expect(track.getAttribute('src')).toBe('/video/a.vtt');
    expect(document.querySelector('button')).toBeNull();
    expect(w.umami.track).toHaveBeenCalledWith('video_play', undefined);
  });

  it('sem arquivo, não faz nada', () => {
    document.body.innerHTML = `<button data-video="">capa</button>`;
    expect(ativarVideo(document.querySelector('button')!)).toBeNull();
  });
});

describe('medição (CA01.16, CA01.17)', () => {
  it('sem provedor carregado, não quebra', () => {
    expect(() => medir('cta_clique', { local: 'topo' })).not.toThrow();
  });
  it('Umami recebe o evento; pixel recebe Lead/Contact/trackCustom', () => {
    w.umami = { track: vi.fn() };
    w.fbq = vi.fn();
    medir('cta_clique', { local: 'topo' });
    medir('demo_whatsapp_clique');
    medir('calculadora_uso');
    expect(w.umami.track).toHaveBeenCalledWith('cta_clique', { local: 'topo' });
    expect(w.fbq).toHaveBeenCalledWith('track', 'Lead', { local: 'topo' });
    expect(w.fbq).toHaveBeenCalledWith('track', 'Contact', undefined);
    expect(w.fbq).toHaveBeenCalledWith('trackCustom', 'calculadora_uso', undefined);
  });
  it('erro do provedor não quebra a página', () => {
    w.umami = { track: vi.fn(() => { throw new Error('x'); }) };
    expect(() => medir('video_play')).not.toThrow();
  });
});

describe('botões de cadastro (CA01.2, CA01.16)', () => {
  it('reescreve o href com a campanha e mede o clique com o local', () => {
    window.history.replaceState(null, '', '/estetica/?utm_source=ig&gclid=g1');
    w.umami = { track: vi.fn() };
    document.body.innerHTML = `<a href="https://app.deuretorno.com.br/admin/cadastro?nicho=estetica" data-cta="topo" data-cadastro>Testar</a>
      <a href="https://wa.me/1" data-evento="demo_whatsapp_clique">Abrir</a>`;
    iniciarCtas(document);
    const a = document.querySelector<HTMLAnchorElement>('a[data-cta]')!;
    const u = new URL(a.href);
    expect(u.searchParams.get('utm_source')).toBe('ig');
    expect(u.searchParams.get('gclid')).toBe('g1');
    expect(u.searchParams.get('origem')).toBe('topo');
    a.addEventListener('click', (e) => e.preventDefault());
    a.click();
    // CA02.12: o clique leva a origem da visita
    expect(w.umami.track).toHaveBeenCalledWith('cta_clique', { local: 'topo', fonte: 'ig' });
    const demo = document.querySelector<HTMLAnchorElement>('a[data-evento]')!;
    demo.addEventListener('click', (e) => e.preventDefault());
    demo.click();
    expect(w.umami.track).toHaveBeenCalledWith('demo_whatsapp_clique', undefined);
  });

  it('CA02.12 clique com campanha completa e link de suporte com o local', () => {
    window.history.replaceState(null, '', '/estetica/?utm_source=meta&utm_medium=pago&utm_campaign=dez');
    w.umami = { track: vi.fn() };
    document.body.innerHTML = `<a href="https://app.deuretorno.com.br/admin/cadastro" data-cta="plano" data-cadastro>Testar</a>
      <a href="https://wa.me/5542999332773" data-evento="suporte_whatsapp_clique" data-local="rodape">WhatsApp</a>`;
    iniciarCtas(document);
    for (const a of document.querySelectorAll('a')) { a.addEventListener('click', (e) => e.preventDefault()); a.click(); }
    expect(w.umami.track).toHaveBeenCalledWith('cta_clique', { local: 'plano', fonte: 'meta', meio: 'pago', campanha: 'dez' });
    expect(w.umami.track).toHaveBeenCalledWith('suporte_whatsapp_clique', { local: 'rodape' });
  });
});

describe('calculadora no navegador (CA01.10, CA01.16)', () => {
  const montar = () => {
    document.body.innerHTML = `<form data-calculadora>
      ${(['m', 't', 'f', 'v'] as const).map((k) => `<input name="${k}" type="range" min="${LIMITES[k].min}" max="${LIMITES[k].max}" step="${LIMITES[k].passo}"><output data-valor="${k}"></output>`).join('')}
      <span data-total></span><span data-aval></span><span data-proc></span><p data-resumo></p></form>`;
    const form = document.querySelector('form') as HTMLFormElement;
    const valores: Record<string, string> = { m: '15', t: '2', f: '5', v: '600' };
    for (const [k, v] of Object.entries(valores)) (form.elements.namedItem(k) as HTMLInputElement).value = v;
    return form;
  };

  it('atualiza total, avaliações e procedimentos e mede o uso uma vez', () => {
    w.umami = { track: vi.fn() };
    const form = montar();
    iniciarCalculadora(form);
    expect(form.querySelector('[data-total]')!.textContent).toBe('R$ 3.870');
    (form.elements.namedItem('m') as HTMLInputElement).value = '40';
    form.dispatchEvent(new Event('input'));
    (form.elements.namedItem('v') as HTMLInputElement).value = '1500';
    form.dispatchEvent(new Event('input'));
    // 40*4,3*2/10 = 34,4 aval; 17,2 proc; 17,2*1500 = 25.800
    expect(form.querySelector('[data-total]')!.textContent).toBe('R$ 25.800');
    expect(form.querySelector('[data-aval]')!.textContent).toBe('34');
    expect(form.querySelector('[data-proc]')!.textContent).toBe('17');
    expect(form.querySelector('[data-valor="v"]')!.textContent).toBe('R$ 1.500');
    expect((form.elements.namedItem('v') as HTMLInputElement).getAttribute('aria-valuetext')).toBe('R$ 1.500');
    expect(w.umami.track).toHaveBeenCalledTimes(1);
    expect(w.umami.track).toHaveBeenCalledWith('calculadora_uso', undefined);
  });

  it('anuncia o resultado para leitor de tela ao soltar o controle', () => {
    const form = montar();
    iniciarCalculadora(form);
    form.dispatchEvent(new Event('change'));
    expect(form.querySelector('[data-resumo]')!.textContent).toMatch(/R\$ 3\.870 por mês: 13 avaliações e 6 procedimentos/);
  });
});

describe('consentimento do pixel (CA01.17)', () => {
  const montar = () => {
    document.body.innerHTML = `<div data-consentimento data-pixel="123" hidden>
      <button data-escolha="recusar">Recusar</button><button data-escolha="aceitar">Aceitar</button></div>`;
  };
  const scriptsMeta = () => document.querySelectorAll('script[src*="facebook"]').length;

  it('nada carrega antes da escolha; aceitar carrega o pixel', () => {
    montar();
    iniciarConsentimento(document);
    expect(scriptsMeta()).toBe(0);
    expect((document.querySelector('[data-consentimento]') as HTMLElement).hidden).toBe(false);
    (document.querySelector('[data-escolha="aceitar"]') as HTMLButtonElement).click();
    expect(scriptsMeta()).toBe(1);
    expect(typeof w.fbq).toBe('function');
    expect(localStorage.getItem('dr-consentimento-meta')).toBe('aceitar');
  });

  it('recusar não carrega e fica guardado', () => {
    montar();
    iniciarConsentimento(document);
    (document.querySelector('[data-escolha="recusar"]') as HTMLButtonElement).click();
    expect(scriptsMeta()).toBe(0);
    montar();
    iniciarConsentimento(document);
    expect((document.querySelector('[data-consentimento]') as HTMLElement).hidden).toBe(true);
    expect(scriptsMeta()).toBe(0);
  });

  it('CA02.11 "Cookies" no rodapé reabre o aviso; aceitar depois de recusar carrega o pixel', () => {
    montar();
    document.body.insertAdjacentHTML('beforeend', '<button data-abrir-consentimento>Cookies</button>');
    localStorage.setItem('dr-consentimento-meta', 'recusar');
    iniciarConsentimento(document);
    const caixa = document.querySelector('[data-consentimento]') as HTMLElement;
    expect(caixa.hidden).toBe(true);
    (document.querySelector('[data-abrir-consentimento]') as HTMLButtonElement).click();
    expect(caixa.hidden).toBe(false);
    (document.querySelector('[data-escolha="aceitar"]') as HTMLButtonElement).click();
    expect(scriptsMeta()).toBe(1);
    expect(localStorage.getItem('dr-consentimento-meta')).toBe('aceitar');
  });

  it('CA02.11 recusar depois de aceitar apaga os cookies da Meta e recarrega a página', () => {
    montar();
    document.body.insertAdjacentHTML('beforeend', '<button data-abrir-consentimento>Cookies</button>');
    localStorage.setItem('dr-consentimento-meta', 'aceitar');
    document.cookie = '_fbp=fb.1.123; path=/';
    const recarregar = vi.fn();
    iniciarConsentimento(document, recarregar);
    expect(scriptsMeta()).toBe(1);
    (document.querySelector('[data-abrir-consentimento]') as HTMLButtonElement).click();
    (document.querySelector('[data-escolha="recusar"]') as HTMLButtonElement).click();
    expect(localStorage.getItem('dr-consentimento-meta')).toBe('recusar');
    expect(document.cookie).not.toContain('_fbp=');
    expect(recarregar).toHaveBeenCalledTimes(1);
  });

  it('recusar sem ter aceitado antes não recarrega', () => {
    montar();
    const recarregar = vi.fn();
    iniciarConsentimento(document, recarregar);
    (document.querySelector('[data-escolha="recusar"]') as HTMLButtonElement).click();
    expect(recarregar).not.toHaveBeenCalled();
  });
});
