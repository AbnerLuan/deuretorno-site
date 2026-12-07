// Roda o Lighthouse (perfil de celular: Moto G Power, 4G lento, CPU 4x mais lenta) contra a página local.
// Uso: tsx scripts/lighthouse.ts [url] [--computador] [--sem-seo]
// --sem-seo: ignora a nota de SEO (a página fica noindex até o lançamento).
// Requer o servidor local (npm run preview). Salva HTML e JSON em relatorios/lighthouse/.
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.argv.find((a) => a.startsWith('http')) ?? 'http://127.0.0.1:4321/estetica/';
const computador = process.argv.includes('--computador');
const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-first-run'] });
try {
  const resultado = await lighthouse(url, {
    port: chrome.port,
    output: ['html', 'json'],
    logLevel: 'error',
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    ...(computador ? { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0 } } : {}),
  });
  if (!resultado) throw new Error('Lighthouse sem resultado');
  const { lhr, report } = resultado;
  mkdirSync('relatorios/lighthouse', { recursive: true });
  const nome = `relatorios/lighthouse/${computador ? 'computador' : 'celular'}`;
  writeFileSync(`${nome}.html`, (report as string[])[0]);
  writeFileSync(`${nome}.json`, (report as string[])[1]);
  const nota = (k: string) => Math.round((lhr.categories[k]?.score ?? 0) * 100);
  const a = lhr.audits;
  console.log(`Lighthouse ${lhr.lighthouseVersion} · ${computador ? 'computador' : 'celular (4G lento, CPU 4x)'} · ${url}`);
  console.log(`Desempenho ${nota('performance')} · Acessibilidade ${nota('accessibility')} · Boas práticas ${nota('best-practices')} · SEO ${nota('seo')}`);
  for (const k of ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index']) {
    console.log(`  ${a[k].title}: ${a[k].displayValue}`);
  }
  console.log(`  Peso total: ${a['total-byte-weight'].displayValue}`);
  const falhas = Object.values(lhr.categories).flatMap((c) => c.auditRefs)
    .map((r) => a[r.id]).filter((x) => x && x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'manual' && x.scoreDisplayMode !== 'notApplicable');
  if (falhas.length) console.log(`  Auditorias abaixo de 90: ${[...new Set(falhas.map((f) => f.id))].join(', ')}`);
  // CA01.20: categorias >= 90 (SEO só conta com indexação ligada) e LCP < 2,5 s.
  const categorias = ['performance', 'accessibility', 'best-practices', ...(process.argv.includes('--sem-seo') ? [] : ['seo'])];
  const baixas = categorias.filter((k) => nota(k) < 90);
  const lcp = a['largest-contentful-paint'].numericValue ?? Infinity;
  if (baixas.length || lcp >= 2500) {
    console.error(`REPROVADO: ${baixas.join(', ') || ''}${lcp >= 2500 ? ` LCP ${Math.round(lcp)} ms` : ''}`);
    process.exitCode = 1;
  }
} finally {
  chrome.kill();
}
