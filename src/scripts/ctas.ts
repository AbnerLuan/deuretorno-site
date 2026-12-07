/** Botões de cadastro (repasse de campanha) e eventos de clique da página. */
import { cadastroComCampanha } from '../lib/links';
import { medir } from './medicao';

export function iniciarCtas(doc: Document): void {
  const busca = doc.location?.search ?? '';
  doc.querySelectorAll<HTMLAnchorElement>('a[data-cadastro]').forEach((a) => {
    try {
      a.href = cadastroComCampanha(a.href, busca, a.dataset.cta);
    } catch {
      /* endereço inválido: mantém o original */
    }
  });
  doc.addEventListener('click', (e) => {
    const alvo = (e.target as Element | null)?.closest?.('a[data-cta], a[data-evento]') as HTMLAnchorElement | null;
    if (!alvo) return;
    if (alvo.dataset.cta) medir('cta_clique', { local: alvo.dataset.cta });
    else if (alvo.dataset.evento) medir(alvo.dataset.evento);
  });
}
