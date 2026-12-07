/**
 * Capturas de antes e depois: página de estética (inteira e depois de rolar), termos e privacidade,
 * em computador (1440 px) e celular (390 px). Só fala com o preview local.
 * Uso: npm run build && npx astro preview --port 4321 --host 127.0.0.1   (noutro terminal)
 *      npx tsx scripts/capturas-paginas.ts <pasta de saída>
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const saida = process.argv[2];
if (!saida) throw new Error('Informe a pasta de saída');
mkdirSync(saida, { recursive: true });

const base = 'http://127.0.0.1:4321';
const paginas = [
  { nome: 'estetica', caminho: '/estetica/' },
  { nome: 'termos', caminho: '/termos/' },
  { nome: 'privacidade', caminho: '/privacidade/' },
];
const telas = [
  { nome: 'desktop', width: 1440, height: 900 },
  { nome: '390', width: 390, height: 844 },
];

const navegador = await chromium.launch({ channel: 'chrome' });
try {
  for (const t of telas) {
    const ctx = await navegador.newContext({ viewport: { width: t.width, height: t.height }, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    const pagina = await ctx.newPage();
    for (const p of paginas) {
      await pagina.goto(base + p.caminho, { waitUntil: 'networkidle' });
      await pagina.evaluate(() => document.fonts.ready);
      await pagina.screenshot({ path: join(saida, `${p.nome}-${t.nome}.png`), fullPage: true });
      if (p.nome === 'estetica') {
        // tela depois de rolar até o plano (X18: botão fixo no topo)
        await pagina.evaluate(() => document.getElementById('plano')?.scrollIntoView({ block: 'start' }));
        await pagina.waitForTimeout(200);
        await pagina.screenshot({ path: join(saida, `${p.nome}-${t.nome}-rolada.png`) });
      }
    }
    await ctx.close();
  }
} finally {
  await navegador.close();
}
console.log(`Capturas em ${saida}`);
