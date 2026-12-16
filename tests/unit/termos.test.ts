import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  carregarDocumentos, cortarInterno, dadosDaEmpresa, limpar, lerManifesto, markdownParaHtml,
  relatorioDeMarcadores, resolverLink, removerMarcadores, type DadosDaEmpresa,
} from '../../src/lib/termos';
import { encontrarReservados } from '../../src/lib/reservados';

const vazios: DadosDaEmpresa = { razaoSocial: '', cnpj: '', endereco: '', email: '', telefone: '', encarregado: '' };

describe('cortarInterno', () => {
  it('corta a nota interna e a régua que a abre', () => {
    const md = 'Texto público.\n\n---\n*Nota interna (não publicar):* segredo `00-relatorio.md`.\n';
    const r = cortarInterno(md);
    expect(r).toBe('Texto público.\n');
  });
  it('corta bloco marcado como "não publicar" no meio do texto e comentários HTML', () => {
    const r = cortarInterno('A\n\n(não publicar) interno\n\nB <!-- oculto -->\n');
    expect(r).toContain('A');
    expect(r).toContain('B');
    expect(r).not.toMatch(/interno|oculto/);
  });
});

describe('[[links]]', () => {
  it('resolve pelo nome do documento, com ou sem acento', () => {
    expect(resolverLink('Termos de uso')).toBe('/termos/');
    expect(resolverLink('Política de privacidade')).toBe('/privacidade/');
    expect(resolverLink('Contrato de licença e prestação de serviço')).toBe('/termos/contrato-de-servico/');
    expect(resolverLink('Termo do teste gratuito')).toBe('/termos/termo-do-teste/');
    expect(resolverLink('Termo de risco da conexão')).toBe('/termos/termo-de-risco-da-conexao/');
    expect(resolverLink('Acordo de tratamento de dados')).toBe('/termos/tratamento-de-dados/');
    expect(resolverLink('Jurídico')).toBe('/termos/');
  });
  it('vira <a> no HTML; nome desconhecido derruba o build', () => {
    expect(markdownParaHtml('Veja a [[Política de privacidade]].')).toContain('<a href="/privacidade/">Política de privacidade</a>');
    expect(() => markdownParaHtml('Veja [[Documento que não existe]].')).toThrow(/não corresponde/);
  });
  it('todo [[link]] dos textos copiados resolve', () => {
    for (const d of lerManifesto()) {
      const md = readFileSync(resolve(import.meta.dirname, '../../src/termos', `${d.codigo}.md`), 'utf8');
      for (const m of md.matchAll(/\[\[([^\]]+)\]\]/g)) expect(() => resolverLink(m[1])).not.toThrow();
    }
  });
});

describe('marcadores [A CONFIRMAR]', () => {
  it('remove, lista documento, trecho e texto, e deixa a frase inteira', () => {
    const md = 'A conta fica 30 dias. [A CONFIRMAR: prazo real.] Depois some.\nApagadas depois de [A CONFIRMAR: 180 dias?].\n';
    const r = removerMarcadores('doc-x', md);
    expect(r.markdown).not.toContain('A CONFIRMAR');
    expect(r.markdown).toContain('A conta fica 30 dias. Depois some.');
    expect(r.markdown).toContain('Apagadas depois de (a informar).');
    expect(r.marcadores).toHaveLength(2);
    expect(r.marcadores[0]).toMatchObject({ documento: 'doc-x', marcador: 'A CONFIRMAR: prazo real.' });
    expect(r.marcadores[0].trecho).toContain('A conta fica 30 dias.');
  });
  it('célula de tabela e item só com rótulo não deixam vazio nem rótulo solto', () => {
    const r = removerMarcadores('d', '| Quem | Onde |\n|---|---|\n| Google | [A CONFIRMAR: país] |\n- **Mecanismo:** [A CONFIRMAR: x]\n- outro\n');
    expect(r.markdown).toContain('| Google | — |');
    expect(r.markdown).not.toContain('Mecanismo');
    expect(r.markdown).toContain('- outro');
  });
});

describe('limpar e dados da empresa', () => {
  it('preenche os campos entre colchetes com a configuração e tira a linha de versão', () => {
    const md = 'Versão 1.1 · [DATA] · Volta para [[Jurídico]]\n\nOferecido por **[RAZÃO SOCIAL]**, CNPJ [CNPJ], e-mail [E-MAIL].\n';
    const r = limpar('d', md, { ...vazios, razaoSocial: 'Empresa Fictícia Ltda', cnpj: '00.000.000/0001-00' });
    expect(r.markdown).not.toContain('Versão 1.1');
    expect(r.markdown).toContain('**Empresa Fictícia Ltda**, CNPJ 00.000.000/0001-00, e-mail (a informar).');
    expect(r.campos.map((c) => c.campo)).toEqual(expect.arrayContaining(['DATA (linha de versão)', 'RAZÃO SOCIAL', 'CNPJ', 'E-MAIL']));
  });
});

describe('markdownParaHtml', () => {
  it('títulos, listas, negrito, tabela e citação; escapa HTML', () => {
    const h = markdownParaHtml('## 1. T\n- a **b**\n- c\n\n> **Aviso**\n> 1. um\n\n| X | Y |\n|---|---|\n| 1 | <b> |\n\n1.1. cláusula\n1.2. outra\n');
    expect(h).toContain('<h2>1. T</h2>');
    expect(h).toContain('<ul><li>a <strong>b</strong></li><li>c</li></ul>');
    expect(h).toContain('<blockquote><p><strong>Aviso</strong></p>\n<ol><li>um</li></ol></blockquote>');
    expect(h).toContain('<th>X</th>');
    expect(h).toContain('<td>&lt;b&gt;</td>');
    expect(h).toContain('<p>1.1. cláusula<br>1.2. outra</p>');
  });
});

describe('documentos copiados do app (versão vigente)', () => {
  const docs = carregarDocumentos(dadosDaEmpresa());
  it('são os 6 do manifesto, na versão vigente do app (termos de uso, contrato e termo do teste v4; privacidade v4; o resto v3), com origem registrada', () => {
    expect(docs.map((d) => d.codigo)).toEqual([
      'termos-de-uso', 'privacidade', 'contrato-de-servico', 'tratamento-de-dados', 'termo-do-teste', 'termo-de-risco-da-conexao',
    ]);
    expect(Object.fromEntries(docs.map((d) => [d.codigo, d.versao]))).toEqual({
      'termos-de-uso': '4', privacidade: '4', 'contrato-de-servico': '4', 'tratamento-de-dados': '3', 'termo-do-teste': '4', 'termo-de-risco-da-conexao': '3',
    });
    const origem = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../src/termos/origem.json'), 'utf8'));
    expect(origem.documentos).toHaveLength(6);
  });
  it('nada de nota interna, [[ ]], [A CONFIRMAR] ou espaço reservado no HTML', () => {
    for (const d of docs) {
      expect(d.html, d.codigo).not.toMatch(/A CONFIRMAR|Nota interna|não publicar|\[\[|\]\]|00-relatorio/);
      expect(encontrarReservados(d.html), d.codigo).toEqual([]);
    }
  });
  it('relatório lista cada marcador retirado e está em dia com docs/', () => {
    const rel = relatorioDeMarcadores(docs);
    const total = docs.reduce((n, d) => n + d.marcadores.length, 0);
    expect(total).toBe(0); // a versão vigente não tem nenhum [A CONFIRMAR]
    expect(rel).toContain(`Total: ${total} marcador(es).`);
    for (const d of docs) for (const m of d.marcadores) expect(rel).toContain(m.marcador.replace(/`/g, "'"));
    // rode `npm run termos` se este teste reprovar
    expect(readFileSync(resolve(import.meta.dirname, '../../docs/termos-marcadores-removidos.md'), 'utf8')).toBe(rel);
  });
});

describe('dist/ (quando já houver build)', () => {
  const dist = resolve(import.meta.dirname, '../../dist');
  const html = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? html(p) : p.endsWith('.html') ? [p] : [];
  });
  it.skipIf(!existsSync(dist))('nenhum [A CONFIRMAR nem nota interna chega ao dist', () => {
    for (const arquivo of html(dist)) {
      expect(readFileSync(arquivo, 'utf8'), arquivo).not.toMatch(/\[A CONFIRMAR|Nota interna/);
    }
  });
});
