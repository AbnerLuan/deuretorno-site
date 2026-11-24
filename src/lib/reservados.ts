/** Detecta texto de espaço reservado que nunca pode ir ao ar. */

const PADROES: { nome: string; re: RegExp }[] = [
  // [NÚMERO DA DEMONSTRAÇÃO], [FOTO DA JU], [RAZÃO SOCIAL], [Logo e nome da sua clínica]...
  { nome: 'colchetes', re: /\[(?:[A-ZÀ-Ú0-9][^\]\n<]{2,}|[^\]\n<]*\b(?:logo|nome|foto|v[íi]deo|depoimento|n[úu]mero|cnpj|raz[ãa]o)\b[^\]\n<]*)\]/iu },
  { nome: 'TODO', re: /\b(?:TODO|FIXME|XXX)\b/ },
  { nome: 'lorem', re: /lorem ipsum/i },
  { nome: 'espaço reservado', re: /espa[çc]o reservado/i },
];

/** Remove scripts JSON-LD, comentários e atributos de dados para olhar só o que a pessoa lê. */
function textoVisivel(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
}

export interface Achado { padrao: string; trecho: string }

export function encontrarReservados(html: string): Achado[] {
  const texto = textoVisivel(html);
  const achados: Achado[] = [];
  for (const { nome, re } of PADROES) {
    const global = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    for (const m of texto.matchAll(global)) achados.push({ padrao: nome, trecho: m[0].slice(0, 120) });
  }
  return achados;
}

/** Valores de configuração também não podem ter espaço reservado. */
export function valoresComReservado(obj: unknown, caminho = ''): string[] {
  if (typeof obj === 'string') return encontrarReservados(obj).length ? [caminho] : [];
  if (obj && typeof obj === 'object') {
    return Object.entries(obj).flatMap(([k, v]) => valoresComReservado(v, caminho ? `${caminho}.${k}` : k));
  }
  return [];
}
