/** Botões de cadastro (repasse de campanha e origem) e eventos de clique da página. */
import { cadastroComCampanha, dominioDeOrigem, origemDaVisita } from '../lib/links';
import { medir } from './medicao';

export function iniciarCtas(doc: Document): void {
  const busca = doc.location?.search ?? '';
  const host = doc.location?.hostname ?? '';
  const referenciador = doc.referrer ?? '';
  const ref = dominioDeOrigem(referenciador, host);
  doc.querySelectorAll<HTMLAnchorElement>('a[data-cadastro]').forEach((a) => {
    try {
      a.href = cadastroComCampanha(a.href, busca, a.dataset.cta, ref);
    } catch {
      /* endereço inválido: mantém o original */
    }
  });
  doc.addEventListener('click', (e) => {
    const alvo = (e.target as Element | null)?.closest?.('a[data-cta], a[data-evento]') as HTMLAnchorElement | null;
    if (!alvo) return;
    if (alvo.dataset.cta) medir('cta_clique', { local: alvo.dataset.cta, ...origemDaVisita(busca, referenciador, host) });
    else if (alvo.dataset.evento) medir(alvo.dataset.evento, alvo.dataset.local ? { local: alvo.dataset.local } : undefined);
  });
}
