/** Montagem de links: cadastro com os parâmetros de campanha e conversa no WhatsApp. */

/** Parâmetros da visita repassados ao cadastro para fechar o funil (anúncio -> cadastro). */
export const PARAMETROS_REPASSADOS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid',
] as const;

/**
 * Junta ao endereço do cadastro os parâmetros de campanha da página atual.
 * Não sobrescreve parâmetros que o endereço do cadastro já tem (ex.: nicho).
 */
export function cadastroComCampanha(cadastroUrl: string, buscaDaPagina: string, local?: string): string {
  const destino = new URL(cadastroUrl);
  const origem = new URLSearchParams(buscaDaPagina);
  for (const nome of PARAMETROS_REPASSADOS) {
    const valor = origem.get(nome);
    if (valor && !destino.searchParams.has(nome)) destino.searchParams.set(nome, valor);
  }
  if (local && !destino.searchParams.has('origem')) destino.searchParams.set('origem', local);
  return destino.toString();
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
