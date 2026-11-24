/** Conta da calculadora, idêntica à da referência v3. Sem dependências: roda no build e no navegador. */

export interface EntradaCalculadora {
  /** Mensagens por semana fora do horário (1 a 80). */
  m: number;
  /** De cada 10, quantas marcariam avaliação (1 a 10). */
  t: number;
  /** De cada 10 avaliações, quantas viram procedimento (1 a 10). */
  f: number;
  /** Valor médio do procedimento em reais (100 a 3000, passo 50). */
  v: number;
}

export interface ResultadoCalculadora {
  avaliacoes: number;
  procedimentos: number;
  /** Reais por mês, arredondado para dezena. */
  total: number;
}

export const PADRAO: EntradaCalculadora = { m: 15, t: 2, f: 5, v: 600 };

export const LIMITES = {
  m: { min: 1, max: 80, passo: 1 },
  t: { min: 1, max: 10, passo: 1 },
  f: { min: 1, max: 10, passo: 1 },
  v: { min: 100, max: 3000, passo: 50 },
} as const;

/** Semanas por mês usadas na referência. */
const SEMANAS_POR_MES = 4.3;

export function calcular({ m, t, f, v }: EntradaCalculadora): ResultadoCalculadora {
  const aval = (m * SEMANAS_POR_MES * t) / 10;
  const proc = (aval * f) / 10;
  const total = Math.round((proc * v) / 10) * 10;
  return { avaliacoes: Math.round(aval), procedimentos: Math.round(proc), total };
}

const inteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/** 3870 -> "3.870" (o "R$ " fica no texto, como na referência). */
export function formatarNumero(valor: number): string {
  return inteiro.format(valor);
}

/** 3870 -> "R$ 3.870". */
export function formatarReais(valor: number): string {
  return `R$ ${formatarNumero(valor)}`;
}
