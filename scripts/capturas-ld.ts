/**
 * Capturas da Spec LD: Plano, bloco "Prefere conversar antes de testar?" (se existir) e Fechamento da /estetica/,
 * em computador (1280 px) e celular (390 px). Só fala com o preview local.
 * Uso: npm run build && npx astro preview --port 4321 --host 127.0.0.1   (noutro terminal)
 *      npx tsx scripts/capturas-ld.ts <pasta de saída>
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const saida = process.argv[2];
if (!saida) throw new Error('Informe a pasta de saída');
mkdirSync(saida, { recursive: true });

const secoes = [
  { nome: 'plano', seletor: '#plano' },
  { nome: 'contato', seletor: '#contato' },
  { nome: 'fechamento', seletor: '#teste' },
];
const navegador = await chromium.launch({ channel: 'chrome' });
try {
  for (const largura of [1280, 390]) {
    const ctx = await navegador.newContext({ viewport: { width: largura, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    const pagina = await ctx.newPage();
    await pagina.goto('http://127.0.0.1:4321/estetica/', { waitUntil: 'networkidle' });
    await pagina.evaluate(() => document.fonts.ready);
    // Cabeçalho e barra fixos cobririam o recorte da seção.
    await pagina.addStyleTag({ content: 'header, [data-barra-fixa] { visibility: hidden !important; }' });
    for (const s of secoes) {
      const el = pagina.locator(s.seletor);
      if (!(await el.count())) continue;
      await el.scrollIntoViewIfNeeded();
      await el.screenshot({ path: join(saida, `${s.nome}-${largura === 1280 ? 'desktop' : '390'}.png`) });
    }
    await ctx.close();
  }
} finally {
  await navegador.close();
}
