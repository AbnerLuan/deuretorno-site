/** O que a configuração liga na medição. Usado no <head> (Base) e no rodapé (botão "Cookies"). */
import type { ConfigMedicao } from './tipos';

/** Umami só quando escolhido e completo. */
export function umamiAtivo(m: ConfigMedicao): { scriptUrl: string; websiteId: string } | null {
  return m.provedor === 'umami' && m.umami.scriptUrl.trim() && m.umami.websiteId.trim()
    ? { scriptUrl: m.umami.scriptUrl.trim(), websiteId: m.umami.websiteId.trim() }
    : null;
}

/** ID do pixel da Meta quando ligado e válido; vazio, nada da Meta nem aviso de cookies. */
export function idDoPixel(m: ConfigMedicao): string {
  const id = m.metaPixel.id.trim();
  return m.metaPixel.ligado && /^\d+$/.test(id) ? id : '';
}
