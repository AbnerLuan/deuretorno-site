/** Montagem de links: cadastro com os parâmetros de campanha e conversa no WhatsApp. */

/** Parâmetros da visita repassados ao cadastro para fechar o funil (anúncio -> cadastro). */
export const PARAMETROS_REPASSADOS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid',
] as const;

/**
 * Junta ao endereço do cadastro os parâmetros de campanha da página atual.
 * Não sobrescreve parâmetros que o endereço do cadastro já tem (ex.: nicho).
 */
export function cadastroComCampanha(cadastroUrl: string, buscaDaPagina: string, local?: string, ref?: string): string {
  const destino = new URL(cadastroUrl);
  const origem = new URLSearchParams(buscaDaPagina);
  for (const nome of PARAMETROS_REPASSADOS) {
    const valor = origem.get(nome);
    if (valor && !destino.searchParams.has(nome)) destino.searchParams.set(nome, valor);
  }
  if (local && !destino.searchParams.has('origem')) destino.searchParams.set('origem', local);
  if (ref && !destino.searchParams.has('ref')) destino.searchParams.set('ref', ref);
  return destino.toString();
}

/**
 * Domínio de onde a pessoa veio (document.referrer), sem "www.".
 * Vazio quando veio direto, do próprio site (ou de um subdomínio dele, como o app) ou de endereço inválido.
 */
export function dominioDeOrigem(referenciador: string, hostAtual: string): string {
  if (!referenciador) return '';
  try {
    const host = new URL(referenciador).hostname.replace(/^www\./, '');
    const atual = hostAtual.replace(/^www\./, '');
    const interno = host === atual || (atual !== '' && host.endsWith(`.${atual}`));
    return host && !interno ? host : '';
  } catch {
    return '';
  }
}

/**
 * Origem da visita para os eventos de medição (X19): fonte, meio e campanha.
 * Fonte: utm_source; sem ela, o clique de anúncio (fbclid = meta, gclid = google), o domínio de origem ou "direto".
 */
export function origemDaVisita(buscaDaPagina: string, referenciador: string, hostAtual: string): Record<string, string> {
  const q = new URLSearchParams(buscaDaPagina);
  const fonte = q.get('utm_source')?.trim()
    || (q.get('fbclid') ? 'meta' : '')
    || (q.get('gclid') ? 'google' : '')
    || dominioDeOrigem(referenciador, hostAtual)
    || 'direto';
  const origem: Record<string, string> = { fonte };
  const meio = q.get('utm_medium')?.trim();
  const campanha = q.get('utm_campaign')?.trim();
  if (meio) origem.meio = meio;
  if (campanha) origem.campanha = campanha;
  return origem;
}

/** Só dígitos; aceita "+55 (42) 99999-9999". */
export function somenteDigitos(numero: string): string {
  return numero.replace(/\D/g, '');
}

/** https://wa.me/5542999999999?text=... ; vazio se não houver número. */
export function linkWhatsApp(numero: string, mensagem: string): string {
  const digitos = somenteDigitos(numero);
  if (!digitos) return '';
  const texto = mensagem.trim() ? `?text=${encodeURIComponent(mensagem.trim())}` : '';
  return `https://wa.me/${digitos}${texto}`;
}

/** 5542999999999 -> "+55 42 99999-9999" (formato brasileiro; outros números ficam como vieram). */
export function formatarTelefone(numero: string): string {
  const d = somenteDigitos(numero);
  const br = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(d);
  return br ? `+55 ${br[1]} ${br[2]}-${br[3]}` : `+${d}`;
}
