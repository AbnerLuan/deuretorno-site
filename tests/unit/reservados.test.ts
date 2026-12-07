import { describe, expect, it } from 'vitest';
import { encontrarReservados, valoresComReservado } from '../../src/lib/reservados';

// Todos os espaços reservados que existem na referência v3.
const DA_REFERENCIA = [
  '[CÓDIGO QR DA DEMONSTRAÇÃO]',
  '[NÚMERO DA DEMONSTRAÇÃO]',
  '[VÍDEO DE 60 s — capa com a Ju e legenda; clique para tocar, sem som automático]',
  '[Logo e nome da sua clínica]',
  '[FOTO DA JU]',
  '[DEPOIMENTO DO PRIMEIRO CLIENTE — nome, clínica e número do relatório, com autorização por escrito]',
  'Espaço reservado. Enquanto não houver depoimento autorizado, este bloco não vai ao ar.',
  '© 2026 [RAZÃO SOCIAL] · [CNPJ] · Ponta Grossa, PR',
];

describe('detecção de espaço reservado (CA01.8)', () => {
  it.each(DA_REFERENCIA)('encontra %s', (t) => {
    expect(encontrarReservados(`<p>${t}</p>`).length).toBeGreaterThan(0);
  });

  it('encontra TODO e lorem ipsum', () => {
    expect(encontrarReservados('<p>TODO trocar</p>')).toHaveLength(1);
    expect(encontrarReservados('<p>Lorem ipsum dolor</p>')).toHaveLength(1);
  });

  it('não acusa o texto normal da página nem dados estruturados', () => {
    const html = `<p>Pede cartão, mas só cobra no dia 31.</p><p>Exemplo ilustrativo</p>
      <script type="application/ld+json">{"a":["[x]"]}</script><style>a[href]{}</style><!-- [COMENTÁRIO] -->`;
    expect(encontrarReservados(html)).toEqual([]);
  });

  it('aponta o campo da configuração com espaço reservado', () => {
    expect(valoresComReservado({ a: { b: '[NÚMERO]' }, c: 'ok', d: ['x', '[FOTO]'] })).toEqual(['a.b', 'd.1']);
  });
});
