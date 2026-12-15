/**
 * Termos jurídicos: os textos vêm do app (versão aprovada), copiados por `npm run termos`.
 * Tudo aqui roda no build (nada vai para o navegador): corta o que é interno, resolve [[links]],
 * retira os marcadores [A CONFIRMAR: ...] e converte o Markdown em HTML.
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { site } from '../config';
import { formatarTelefone, somenteDigitos } from './links';

export interface DocumentoManifesto { codigo: string; titulo: string; versao: string; sha256: string }
export interface Marcador { documento: string; trecho: string; marcador: string }
export interface Substituicao { documento: string; campo: string; quantidade: number }
export interface DadosDaEmpresa { razaoSocial: string; cnpj: string; endereco: string; email: string; telefone: string; encarregado: string }
export interface Limpeza { markdown: string; marcadores: Marcador[]; campos: Substituicao[] }

/** Dados da empresa para os campos entre colchetes; a configuração só tem parte deles. */
export function dadosDaEmpresa(): DadosDaEmpresa {
  const e = site.empresa;
  const telefone = somenteDigitos(e.whatsappSuporte) ? formatarTelefone(e.whatsappSuporte) : '';
  return { razaoSocial: e.razaoSocial, cnpj: e.cnpj, endereco: e.endereco, email: e.emailContato, telefone, encarregado: e.emailContato };
}

/** O build empacota este módulo (import.meta.dirname apontaria para dist/): parte da raiz do projeto, onde o npm roda. */
export const PASTA_TERMOS = resolve(process.cwd(), 'src', 'termos');
export const A_INFORMAR = '(a informar)';

/** Página pública de cada documento. */
export function caminhoDoDocumento(codigo: string): string {
  if (codigo === 'termos-de-uso') return '/termos/';
  if (codigo === 'privacidade') return '/privacidade/';
  return `/termos/${codigo}/`;
}

/** Nomes usados nos [[links]] do texto do app, além do título do manifesto. */
const APELIDOS: Record<string, string> = {
  'termos de uso': 'termos-de-uso',
  'politica de privacidade': 'privacidade',
  'contrato de licenca e prestacao de servico': 'contrato-de-servico',
  'contrato de licenca de uso e prestacao de servico': 'contrato-de-servico',
  'contrato de servico': 'contrato-de-servico',
  'acordo de tratamento de dados': 'tratamento-de-dados',
  'termo do teste gratuito': 'termo-do-teste',
  'termo do teste': 'termo-do-teste',
  'termo de risco da conexao': 'termo-de-risco-da-conexao',
  'termo de risco da conexao do whatsapp': 'termo-de-risco-da-conexao',
};

const CODIGOS = new Set(Object.values(APELIDOS));

/**
 * Os textos do app ligam os documentos pelo caminho do app (`/termos/<codigo>`); no site cada documento tem a sua página
 * (`/termos/` e `/privacidade/` para os dois principais). Código desconhecido derruba o build; outros caminhos passam.
 */
export function caminhoNoSite(href: string): string {
  const m = /^\/termos\/([a-z0-9-]+)\/?$/.exec(href);
  if (!m) return href;
  if (!CODIGOS.has(m[1])) throw new Error(`Termos: link para ${href} não corresponde a nenhum documento (ver APELIDOS em src/lib/termos.ts)`);
  return caminhoDoDocumento(m[1]);
}

const semAcento = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

/** Destino de um [[nome]]; "Jurídico" é o índice (/termos/). Nome desconhecido derruba o build. */
export function resolverLink(nome: string): string {
  const chave = semAcento(nome);
  if (chave === 'juridico') return '/termos/';
  const codigo = APELIDOS[chave];
  if (!codigo) throw new Error(`Termos: [[${nome}]] não corresponde a nenhum documento (ver APELIDOS em src/lib/termos.ts)`);
  return caminhoDoDocumento(codigo);
}

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Retira blocos internos (nota interna, "não publicar") e comentários HTML. */
export function cortarInterno(markdown: string): string {
  const texto = markdown.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
  const blocos = texto.split(/\n{2,}/);
  const mantidos: string[] = [];
  for (const bloco of blocos) {
    if (/nota interna|n[ãa]o publicar/i.test(bloco)) {
      if (mantidos.length && mantidos[mantidos.length - 1].trim() === '---') mantidos.pop(); // régua que abre a nota
      continue;
    }
    mantidos.push(bloco);
  }
  return mantidos.join('\n\n').trim() + '\n';
}

const MARCADOR = /\[A CONFIRMAR[^\]]*\]/g;

/** Lista cada [A CONFIRMAR ...] com o trecho em volta e o retira do texto. */
export function removerMarcadores(documento: string, markdown: string): { markdown: string; marcadores: Marcador[] } {
  const marcadores: Marcador[] = [];
  const linhas = markdown.split('\n').map((linha) => {
    if (!linha.includes('[A CONFIRMAR')) return linha;
    const semMarcador = linha.replace(MARCADOR, '').replace(/\s+/g, ' ').trim();
    for (const m of linha.matchAll(MARCADOR)) {
      const limpo = (t: string) => t.replace(MARCADOR, '').replace(/[|*>#]/g, ' ').replace(/\s+/g, ' ').trim();
      const antes = limpo(linha.slice(0, m.index));
      const depois = limpo(linha.slice((m.index ?? 0) + m[0].length));
      const trecho = `${antes.length > 110 ? `…${antes.slice(-110)}` : antes} ⟦aqui⟧ ${depois.length > 60 ? `${depois.slice(0, 60)}…` : depois}`.trim();
      marcadores.push({ documento, trecho, marcador: m[0].slice(1, -1) });
    }
    // o marcador ocupava o lugar de um valor ("apagadas depois de [A CONFIRMAR: ...]"): sem ele a frase fica quebrada
    let nova = linha.replace(/(\b(?:de|do|da|em|por|para|a|o|e)|\()[ \t]*\[A CONFIRMAR[^\]]*\](?=\s*[.;,)]|\s*$)/g, (_, pre: string) => (pre === '(' ? '(' : `${pre} ${A_INFORMAR}`));
    nova = nova.replace(/[ \t]*\[A CONFIRMAR[^\]]*\]/g, '');
    nova = nova.replace(/\s*\(\s*\)/g, '');
    nova = nova.replace(/\|\s*\|/g, '| — |').replace(/\|\s*\|/g, '| — |'); // célula de tabela que só tinha o marcador
    nova = nova.replace(/\s+([.,;:])/g, '$1');
    return nova;
  });
  // item de lista que ficou só com o rótulo em negrito ("- **Mecanismo:**") não diz nada: sai.
  const filtradas = linhas.filter((l) => !/^\s*[-*]\s+\*\*[^*]+:\*\*\s*$/.test(l) || !markdown.includes('[A CONFIRMAR'));
  return { markdown: filtradas.join('\n'), marcadores };
}

const CAMPOS: { campo: string; re: RegExp; chave: keyof DadosDaEmpresa | null }[] = [
  { campo: 'RAZÃO SOCIAL', re: /\[RAZÃO SOCIAL\]/g, chave: 'razaoSocial' },
  { campo: 'CNPJ', re: /\[CNPJ\]/g, chave: 'cnpj' },
  { campo: 'ENDEREÇO', re: /\[ENDEREÇO\]/g, chave: 'endereco' },
  { campo: 'E-MAIL DO ENCARREGADO', re: /\[E-MAIL DO ENCARREGADO\]/g, chave: 'encarregado' },
  { campo: 'E-MAIL', re: /\[E-MAIL\]/g, chave: 'email' },
  { campo: 'TELEFONE', re: /\[TELEFONE\]/g, chave: 'telefone' },
  { campo: 'NOME', re: /\[NOME\]/g, chave: null },
  { campo: 'NÚMERO', re: /\[NÚMERO\]/g, chave: null },
];

/** Dados da empresa do texto do app: vêm da configuração; vazios, ficam "(a informar)". */
export function preencherCampos(documento: string, markdown: string, dados: DadosDaEmpresa): { markdown: string; campos: Substituicao[] } {
  const campos: Substituicao[] = [];
  let texto = markdown
    // cabeçalho "Versão 1.1 (revisada) · [DATA] · Volta para [[Jurídico]]": sai (a versão vem do manifesto)
    .replace(/^Versão [^\n]*\[DATA\][^\n]*\n+/m, () => { campos.push({ documento, campo: 'DATA (linha de versão)', quantidade: 1 }); return ''; });
  for (const { campo, re, chave } of CAMPOS) {
    let n = 0;
    texto = texto.replace(re, () => {
      n++;
      const valor = chave ? dados[chave].trim() : '';
      return valor || A_INFORMAR;
    });
    if (n) campos.push({ documento, campo, quantidade: n });
  }
  return { markdown: texto, campos };
}

export function limpar(documento: string, bruto: string, dados: DadosDaEmpresa): Limpeza {
  const semInterno = cortarInterno(bruto);
  const { markdown: semMarcadores, marcadores } = removerMarcadores(documento, semInterno);
  const { markdown, campos } = preencherCampos(documento, semMarcadores, dados);
  return { markdown, marcadores, campos };
}

// ---------- Markdown → HTML (só o que os textos usam) ----------

function inline(texto: string): string {
  let h = escapar(texto);
  h = h.replace(/\[\[([^\]]+)\]\]/g, (_, nome: string) => `<a href="${resolverLink(nome.replace(/&amp;/g, '&'))}">${nome}</a>`);
  h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+|\/[^)\s]*)\)/g, (_, texto: string, href: string) => `<a href="${caminhoNoSite(href)}">${texto}</a>`);
  h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
  h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  h = h.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
  return h;
}

const ehItemLista = (l: string) => /^\s*(?:[-*]|\d+\.)\s+\S/.test(l);
const ehTabela = (l: string, prox?: string) => l.trim().startsWith('|') && !!prox && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(prox) && prox.includes('-');
const celulas = (l: string) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

export function markdownParaHtml(markdown: string): string {
  const linhas = markdown.replace(/\r\n/g, '\n').split('\n');
  const saida: string[] = [];
  let i = 0;
  while (i < linhas.length) {
    const l = linhas[i];
    if (!l.trim()) { i++; continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(l);
    if (h) {
      const nivel = Math.max(2, h[1].length); // o h1 é o título do layout
      saida.push(`<h${nivel}>${inline(h[2])}</h${nivel}>`); i++; continue;
    }
    if (/^\s*---+\s*$/.test(l)) { saida.push('<hr>'); i++; continue; }
    if (l.startsWith('>')) {
      const bloco: string[] = [];
      while (i < linhas.length && linhas[i].startsWith('>')) bloco.push(linhas[i++].replace(/^>\s?/, ''));
      saida.push(`<blockquote>${markdownParaHtml(bloco.join('\n'))}</blockquote>`); continue;
    }
    if (ehTabela(l, linhas[i + 1])) {
      const cab = celulas(l);
      i += 2;
      const corpo: string[][] = [];
      while (i < linhas.length && linhas[i].trim().startsWith('|')) corpo.push(celulas(linhas[i++]));
      saida.push(
        `<div class="tabela"><table><thead><tr>${cab.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>` +
          corpo.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>',
      );
      continue;
    }
    if (ehItemLista(l)) {
      const ordenada = /^\s*\d+\./.test(l);
      const itens: string[] = [];
      while (i < linhas.length && ehItemLista(linhas[i]) && /^\s*\d+\./.test(linhas[i]) === ordenada) {
        itens.push(`<li>${inline(linhas[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, ''))}</li>`); i++;
      }
      const tag = ordenada ? 'ol' : 'ul';
      saida.push(`<${tag}>${itens.join('')}</${tag}>`); continue;
    }
    const par: string[] = [];
    while (i < linhas.length && linhas[i].trim() && !/^(#{1,6}\s|>|\s*---+\s*$)/.test(linhas[i]) && !ehItemLista(linhas[i]) && !ehTabela(linhas[i], linhas[i + 1])) par.push(linhas[i++]);
    saida.push(`<p>${par.map(inline).join('<br>')}</p>`);
  }
  return saida.join('\n');
}

// ---------- Documentos copiados do app ----------

export interface Documento extends DocumentoManifesto { caminho: string; html: string; marcadores: Marcador[]; campos: Substituicao[] }

export function lerManifesto(pasta = PASTA_TERMOS): DocumentoManifesto[] {
  return (JSON.parse(readFileSync(join(pasta, 'manifesto.json'), 'utf8')) as { documentos: DocumentoManifesto[] }).documentos;
}

/** Primeiro "# título" do arquivo sai (o layout já mostra o título). */
const semTitulo = (md: string) => md.replace(/^\s*#\s[^\n]*\n+/, '');

export function carregarDocumentos(dados: DadosDaEmpresa, pasta = PASTA_TERMOS): Documento[] {
  return lerManifesto(pasta).map((d) => {
    const bruto = readFileSync(join(pasta, `${d.codigo}.md`), 'utf8');
    const { markdown, marcadores, campos } = limpar(d.codigo, semTitulo(bruto.replace(/\r\n/g, '\n')), dados);
    return { ...d, caminho: caminhoDoDocumento(d.codigo), html: markdownParaHtml(markdown), marcadores, campos };
  });
}

/** Conteúdo de docs/termos-marcadores-removidos.md (independe da configuração da empresa). */
export function relatorioDeMarcadores(docs: Documento[]): string {
  const total = docs.reduce((n, d) => n + d.marcadores.length, 0);
  const l: string[] = [
    '# Marcadores retirados dos termos da LP',
    '',
    'Gerado por `npm run termos` (não editar à mão). Os textos em `src/termos/` vêm do app (versão vigente); cada `[A CONFIRMAR: ...]`',
    'abaixo é uma anotação para o dono e **não aparece** nas páginas públicas. Revise antes de tirar o RASCUNHO:',
    'se a resposta mudar a cláusula, ela deve mudar primeiro no app e voltar para cá pelo script.',
    '',
    `Total: ${total} marcador(es).`,
  ];
  for (const d of docs) {
    if (!d.marcadores.length) continue;
    l.push('', `## ${d.titulo} (\`${d.codigo}\`, ${d.marcadores.length})`, '');
    d.marcadores.forEach((m, n) => l.push(`${n + 1}. Trecho: ${m.trecho}`, `   Marcador: \`${m.marcador.replace(/`/g, "'")}\``));
  }
  l.push('', '## Dados da empresa que o texto do app deixa entre colchetes', '',
    'Preenchidos a partir de `site.empresa` em `src/config.ts`; vazios, aparecem como `(a informar)`.', '');
  for (const d of docs) {
    if (d.campos.length) l.push(`- ${d.titulo}: ${d.campos.map((c) => `${c.campo} (${c.quantidade})`).join(', ')}`);
  }
  return l.join('\n') + '\n';
}
