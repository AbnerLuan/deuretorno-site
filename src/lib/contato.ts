/** Lógica pura do bloco de contato (Spec LD): máscara, validação, mensagens do WhatsApp e corpo do POST. */
import type { ConfigNicho, ConfigSite } from './tipos';
import { origemDaVisita } from './links';

/** DDDs do Brasil (mesma lista do app). */
export const DDDS: ReadonlySet<string> = new Set([
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99',
]);

export const NICHOS = {
  estetica: { rotulo: 'Estética/clínica', frase: 'estética/clínica' },
  marcenaria: { rotulo: 'Marcenaria/planejados', frase: 'marcenaria/planejados' },
  imobiliaria: { rotulo: 'Imobiliária', frase: 'imobiliária' },
  outro: { rotulo: 'Outro', frase: 'outro tipo de negócio' },
} as const;
export type Nicho = keyof typeof NICHOS;

export const VOLUMES = {
  ate_20: { rotulo: 'Até 20', frase: 'até 20' },
  '20_50': { rotulo: '20 a 50', frase: '20 a 50' },
  mais_50: { rotulo: 'Mais de 50', frase: 'mais de 50' },
} as const;
export type Volume = keyof typeof VOLUMES;

/** Mensagem do botão direto (P4): sem ficha, a equipe sabe que não há cadastro. */
export const MENSAGEM_DIRETA = 'Oi! Vim pelo site da Deu Retorno e quero saber mais.';

const soDigitos = (v: string) => v.replace(/\D/g, '');

/** Máscara enquanto digita: (42) 90000-0001 ou (42) 3000-0001. Aceita número colado com +55. */
export function mascararWhatsApp(valor: string): string {
  let d = soDigitos(valor);
  if (d.startsWith('55') && d.length > 11) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  if (resto.length <= 4) return `(${ddd}) ${resto}`;
  const corte = d.length === 11 ? 5 : 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

/** 55 + DDD válido + celular (9 dígitos, começa em 9) ou fixo (8 dígitos, começa em 2 a 5); null se não servir. Mesma regra do app. */
export function normalizarWhatsApp(valor: string): string | null {
  let d = soDigitos(valor);
  if (d.length === 12 || d.length === 13) {
    if (!d.startsWith('55')) return null;
    d = d.slice(2);
  }
  if (d.length !== 10 && d.length !== 11) return null;
  if (!DDDS.has(d.slice(0, 2))) return null;
  // Formato brasileiro: celular tem 9 dígitos começando em 9; fixo tem 8 começando em 2 a 5.
  if (d.length === 11 ? d[2] !== '9' : !/[2-5]/.test(d[2])) return null;
  return `55${d}`;
}

export interface Erros { nome?: string; whatsapp?: string; nicho?: string }

export function validarContato(c: { nome: string; whatsapp: string; nicho: string }): Erros {
  const erros: Erros = {};
  const nome = c.nome.trim();
  if (nome.length < 2) erros.nome = 'Escreva seu nome (pelo menos 2 letras).';
  else if (nome.length > 60) erros.nome = 'O nome pode ter até 60 letras.';
  else if (/http|www\.|</i.test(nome)) erros.nome = 'Escreva só o seu nome, sem endereço de site.';
  if (!normalizarWhatsApp(c.whatsapp)) erros.whatsapp = 'Confira o WhatsApp: DDD e número, como (42) 90000-0000.';
  if (!(c.nicho in NICHOS)) erros.nicho = 'Escolha o tipo de negócio.';
  return erros;
}

/** Mensagem do formulário (P3). */
export function mensagemDoFormulario(c: { nome: string; nicho: string; volume?: string }): string {
  const tipo = NICHOS[c.nicho as Nicho]?.frase ?? NICHOS.outro.frase;
  const base = `Oi! Sou ${c.nome.trim()}, tenho ${tipo}. Deixei meu contato no site da Deu Retorno e quero saber mais.`;
  const faixa = VOLUMES[c.volume as Volume]?.frase;
  return faixa ? `${base} Recebo ${faixa} mensagens por dia.` : base;
}

const UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
const corta = (v: string) => v.trim().slice(0, 100);

/** Campanha da visita: só utm_* e `fonte`. fbclid e gclid nunca vão; só viram a fonte (meta, google). */
export function montarCampanha(busca: string, referenciador: string, host: string): Record<string, string> {
  const q = new URLSearchParams(busca);
  const campanha: Record<string, string> = {};
  for (const chave of UTMS) {
    const v = q.get(chave);
    if (v && v.trim()) campanha[chave] = corta(v);
  }
  campanha.fonte = corta(origemDaVisita(busca, referenciador, host).fonte);
  return campanha;
}

export interface EntradaDoCorpo {
  nome: string; whatsapp: string; nicho: string; volume: string; pagina: string;
  campanha: Record<string, string>; politicaVersao: string; isca: string;
}

/** Corpo do POST /api/site/lead (até 4 KB). Faixa vazia não vai. */
export function montarCorpo(e: EntradaDoCorpo): Record<string, unknown> {
  const corpo: Record<string, unknown> = {
    nome: e.nome.trim(), whatsapp: e.whatsapp, nicho: e.nicho,
    pagina: e.pagina.slice(0, 100), campanha: e.campanha, politica_versao: e.politicaVersao, site: e.isca,
  };
  if (e.volume) corpo.volume = e.volume;
  return corpo;
}

/** Erros de configuração que derrubam o build: contato ligado sem número de vendas (ou com número inválido). */
export function erroDeConfiguracaoDoContato(site: ConfigSite, nichos: Record<string, ConfigNicho>): string[] {
  const erros: string[] = [];
  const numero = site.empresa.whatsappVendas.trim();
  for (const [nome, n] of Object.entries(nichos)) {
    if (!n.contato.ligado) continue;
    if (!numero) erros.push(`${nome}.contato.ligado = true, mas site.empresa.whatsappVendas está vazio.`);
    else if (!/^55\d{10,11}$/.test(numero)) erros.push(`site.empresa.whatsappVendas inválido (use só dígitos com 55 e DDD): ${nome}.contato.ligado depende dele.`);
  }
  return erros;
}
