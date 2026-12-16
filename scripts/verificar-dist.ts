// Verifica o HTML gerado em dist/: falha se houver texto de espaço reservado,
// CSS/JS/fonte de outro domínio (exceto o Umami configurado) ou página sem título/descrição.
// Uso: tsx scripts/verificar-dist.ts [--lancamento]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { encontrarReservados } from '../src/lib/reservados';
import { site, nichos } from '../src/config';
import { erroDeConfiguracaoDoContato } from '../src/lib/contato';

const lancamento = process.argv.includes('--lancamento');
const raiz = resolve(import.meta.dirname, '..', 'dist');
const externoPermitido = site.medicao.provedor === 'umami' ? site.medicao.umami.scriptUrl : '';

function paginas(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? paginas(p) : p.endsWith('.html') ? [p] : [];
  });
}

// Spec LD (CALD.29): contato ligado sem número de vendas não vai para o ar.
const erros: string[] = [...erroDeConfiguracaoDoContato(site, nichos)];
const lista = paginas(raiz);
for (const arquivo of lista) {
  const conteudo = readFileSync(arquivo, 'utf8');
  const rel = relative(raiz, arquivo).split('\\').join('/');
  if (/http-equiv="refresh"/.test(conteudo)) continue; // redirecionamento gerado pelo Astro
  if (/\[A CONFIRMAR|Nota interna/.test(conteudo)) erros.push(`${rel}: anotação interna dos termos ([A CONFIRMAR] ou nota interna) no HTML`);
  for (const a of encontrarReservados(conteudo)) erros.push(`${rel}: espaço reservado (${a.padrao}): "${a.trecho}"`);
  for (const m of conteudo.matchAll(/<(?:link|script)\b[^>]*?(?:href|src)="(https?:\/\/[^"]+)"[^>]*>/g)) {
    if (m[0].includes('rel="canonical"') || m[1] === externoPermitido) continue;
    erros.push(`${rel}: recurso externo carregado no HTML: ${m[1]}`);
  }
  for (const m of conteudo.matchAll(/<script\b([^>]*)>/g)) {
    if (!/\bsrc=/.test(m[1]) && !/application\/ld\+json/.test(m[1])) erros.push(`${rel}: script embutido (a CSP bloqueia): ${m[0]}`);
  }
  if (!/<title>[^<]{10,}<\/title>/.test(conteudo)) erros.push(`${rel}: sem <title>`);
  if (!/<meta name="description" content="[^"]{50,}"/.test(conteudo)) erros.push(`${rel}: sem descrição`);
  if (lancamento && rel.startsWith('estetica/') && /noindex/.test(conteudo)) erros.push(`${rel}: noindex no build de lançamento`);
}

if (erros.length) {
  console.error(`\nverificar-dist: ${erros.length} problema(s):\n- ${erros.join('\n- ')}\n`);
  process.exit(1);
}
console.log(`verificar-dist: ok (${lista.length} páginas, sem espaço reservado, sem recurso externo).`);
