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

export function iniciarConsentimento(doc: Document): void {
  const caixa = doc.querySelector<HTMLElement>('[data-consentimento]');
  const id = caixa?.dataset.pixel;
  if (!caixa || !id) return;
  let escolha: string | null = null;
  try { escolha = localStorage.getItem(CHAVE); } catch { /* armazenamento bloqueado */ }
  if (escolha === 'aceitar') { carregarPixel(doc, id); return; }
  if (escolha === 'recusar') return;
  caixa.hidden = false;
  caixa.addEventListener('click', (e) => {
    const botao = (e.target as Element).closest<HTMLButtonElement>('button[data-escolha]');
    if (!botao) return;
    const valor = botao.dataset.escolha!;
    try { localStorage.setItem(CHAVE, valor); } catch { /* segue sem guardar */ }
    caixa.hidden = true;
    if (valor === 'aceitar') carregarPixel(doc, id);
  });
}
