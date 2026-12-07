import { describe, expect, it } from 'vitest';
import { calcular, formatarNumero, formatarReais, LIMITES, PADRAO } from '../../src/lib/calculadora';

// Conta copiada literalmente da referência v3 (renderVals), para comparar.
function referencia(m: number, t: number, f: number, v: number) {
  const aval = m * 4.3 * t / 10;
  const proc = aval * f / 10;
  const total = Math.round(proc * v / 10) * 10;
  return { avaliacoes: Math.round(aval), procedimentos: Math.round(proc), total };
}

describe('calculadora (CA01.10)', () => {
  it('começa em 15/2/5/R$ 600 = R$ 3.870, 13 avaliações e 6 procedimentos', () => {
    expect(PADRAO).toEqual({ m: 15, t: 2, f: 5, v: 600 });
    expect(calcular(PADRAO)).toEqual({ avaliacoes: 13, procedimentos: 6, total: 3870 });
    expect(formatarReais(calcular(PADRAO).total)).toBe('R$ 3.870');
  });

  it('dá o mesmo resultado da referência em toda a grade de valores', () => {
    for (let m = LIMITES.m.min; m <= LIMITES.m.max; m += 7)
      for (let t = 1; t <= 10; t += 3)
        for (let f = 1; f <= 10; f += 3)
          for (let v = LIMITES.v.min; v <= LIMITES.v.max; v += 350)
            expect(calcular({ m, t, f, v })).toEqual(referencia(m, t, f, v));
  });

  it('nos extremos', () => {
    expect(calcular({ m: 1, t: 1, f: 1, v: 100 })).toEqual(referencia(1, 1, 1, 100));
    expect(calcular({ m: 80, t: 10, f: 10, v: 3000 })).toEqual({ avaliacoes: 344, procedimentos: 344, total: 1032000 });
  });

  it('formata em pt-BR', () => {
    expect(formatarNumero(1032000)).toBe('1.032.000');
    expect(formatarNumero(600)).toBe('600');
    expect(formatarReais(2673)).toBe('R$ 2.673');
  });

  it('limites iguais aos da referência', () => {
    expect(LIMITES).toEqual({
      m: { min: 1, max: 80, passo: 1 },
      t: { min: 1, max: 10, passo: 1 },
      f: { min: 1, max: 10, passo: 1 },
      v: { min: 100, max: 3000, passo: 50 },
    });
  });
});
