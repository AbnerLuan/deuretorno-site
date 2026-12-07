/**
 * Medição sem cookies (Umami) e pixel da Meta (só com consentimento).
 * Eventos: cta_clique {local}, calculadora_uso, demo_whatsapp_clique, video_play.
 */
type Props = Record<string, string | number>;

interface JanelaComMedicao {
  umami?: { track: (evento: string, dados?: Props) => void };
  fbq?: (...args: unknown[]) => void;
}

/** Eventos do pixel da Meta correspondentes aos nossos. */
const EVENTOS_META: Record<string, string> = {
  cta_clique: 'Lead',
  demo_whatsapp_clique: 'Contact',
};

export function medir(evento: string, dados?: Props): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as JanelaComMedicao;
  try {
    w.umami?.track(evento, dados);
    if (w.fbq) {
      const padrao = EVENTOS_META[evento];
      if (padrao) w.fbq('track', padrao, dados);
      else w.fbq('trackCustom', evento, dados);
    }
  } catch {
    /* medição nunca pode quebrar a página */
  }
}
