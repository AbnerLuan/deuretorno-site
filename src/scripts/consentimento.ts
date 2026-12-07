/** Consentimento do pixel da Meta (LGPD): nada carrega antes do "Aceitar". */
const CHAVE = 'dr-consentimento-meta';

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded: boolean; version: string; push: unknown };

export function carregarPixel(doc: Document, id: string): void {
  const w = doc.defaultView as (Window & { fbq?: Fbq; _fbq?: Fbq }) | null;
  if (!w || w.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.push = fbq;
  w.fbq = fbq;
  w._fbq = fbq;
  const s = doc.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/pt_BR/fbevents.js';
  doc.head.append(s);
  fbq('init', id);
  fbq('track', 'PageView');
}

/** Cookies que o pixel da Meta grava no navegador. */
const COOKIES_META = ['_fbp', '_fbc'];

/** Apaga os cookies da Meta deste domínio e dos domínios pai (ex.: .deuretorno.com.br). */
export function apagarCookiesMeta(doc: Document): void {
  const partes = (doc.location?.hostname ?? '').split('.');
  const dominios = [''];
  for (let i = 0; i < partes.length - 1; i++) dominios.push(`; domain=.${partes.slice(i).join('.')}`);
  for (const nome of COOKIES_META) {
    for (const d of dominios) doc.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  }
}

export function iniciarConsentimento(doc: Document, recarregar: () => void = () => doc.location.reload()): void {
  const caixa = doc.querySelector<HTMLElement>('[data-consentimento]');
  const id = caixa?.dataset.pixel;
  if (!caixa || !id) return;
  let escolha: string | null = null;
  try { escolha = localStorage.getItem(CHAVE); } catch { /* armazenamento bloqueado */ }
  if (escolha === 'aceitar') carregarPixel(doc, id);
  else if (escolha !== 'recusar') caixa.hidden = false;

  // "Cookies" no rodapé reabre o aviso para mudar a escolha.
  doc.querySelectorAll<HTMLButtonElement>('[data-abrir-consentimento]').forEach((b) => {
    b.addEventListener('click', () => {
      caixa.hidden = false;
      caixa.querySelector<HTMLButtonElement>('button[data-escolha]')?.focus();
    });
  });

  caixa.addEventListener('click', (e) => {
    const botao = (e.target as Element).closest<HTMLButtonElement>('button[data-escolha]');
    if (!botao) return;
    const valor = botao.dataset.escolha!;
    const anterior = escolha;
    escolha = valor;
    try { localStorage.setItem(CHAVE, valor); } catch { /* segue sem guardar */ }
    caixa.hidden = true;
    if (valor === 'aceitar') carregarPixel(doc, id);
    else if (anterior === 'aceitar') {
      // Recusou depois de aceitar: tira os cookies e recarrega, para o pixel já carregado sair da página.
      apagarCookiesMeta(doc);
      recarregar();
    }
  });
}
