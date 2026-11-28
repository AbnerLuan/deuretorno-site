// Copia os termos aprovados do app (assistente-java) para src/termos/ e regera docs/termos-marcadores-removidos.md.
// Uso: npm run termos -- <caminho do assistente-java ou da pasta resources/termos>
//      (ou variável TERMOS_ORIGEM; sem nada, tenta ../assistente-java)
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { carregarDocumentos, dadosDaEmpresa, lerManifesto, relatorioDeMarcadores, PASTA_TERMOS } from '../src/lib/termos';

const raiz = resolve(import.meta.dirname, '..');

function pastaDeOrigem(): string {
  const arg = process.argv[2] ?? process.env.TERMOS_ORIGEM ?? resolve(raiz, '..', 'assistente-java');
  const candidatas = [arg, join(arg, 'src', 'main', 'resources', 'termos')].map((p) => resolve(p));
  const achada = candidatas.find((p) => existsSync(join(p, 'manifesto.json')));
  if (!achada) throw new Error(`termos: manifesto.json não encontrado em ${candidatas.join(' nem em ')}`);
  return achada;
}

function git(pasta: string, ...args: string[]): string {
  try { return execFileSync('git', ['-C', pasta, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; }
}

const origem = pastaDeOrigem();
const manifesto = lerManifesto(origem);
mkdirSync(PASTA_TERMOS, { recursive: true });
for (const d of manifesto) {
  const arquivo = join(origem, d.codigo, `${d.versao}.md`);
  if (!existsSync(arquivo)) throw new Error(`termos: falta ${arquivo}`);
  copyFileSync(arquivo, join(PASTA_TERMOS, `${d.codigo}.md`));
}
copyFileSync(join(origem, 'manifesto.json'), join(PASTA_TERMOS, 'manifesto.json'));
writeFileSync(
  join(PASTA_TERMOS, 'origem.json'),
  JSON.stringify(
    {
      aviso: 'Gerado por `npm run termos`. Não editar: mude o texto no app (assistente-java) e rode o script de novo.',
      fonte: 'assistente-java/src/main/resources/termos/<codigo>/<versao>.md',
      branch: git(origem, 'rev-parse', '--abbrev-ref', 'HEAD'),
      commit: git(origem, 'rev-parse', '--short', 'HEAD'),
      documentos: manifesto.map(({ codigo, versao, sha256 }) => ({ codigo, versao, sha256 })),
    },
    null, 2,
  ) + '\n',
);
const docs = carregarDocumentos(dadosDaEmpresa());
writeFileSync(join(raiz, 'docs', 'termos-marcadores-removidos.md'), relatorioDeMarcadores(docs));
console.log(`termos: ${manifesto.length} documentos copiados de ${origem}; ${docs.reduce((n, d) => n + d.marcadores.length, 0)} marcador(es) retirado(s).`);
