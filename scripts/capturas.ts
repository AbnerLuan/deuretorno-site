// Captura a página local e a referência aprovada em computador (1280) e celular (390), página inteira.
// Uso: tsx scripts/capturas.ts <pasta-saida> [arquivo-referencia.html]
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';

const [saida = 'capturas', referencia] = process.argv.slice(2);
const alvos: { nome: string; url: string }[] = [{ nome: 'site', url: 'http://127.0.0.1:4321/estetica/' }];
if (referencia) alvos.push({ nome: 'referencia', url: pathToFileURL(referencia).href });

const browser = await chromium.launch({ channel: 'chrome' });
for (const largura of [1280, 390]) {
  for (const alvo of alvos) {
    const ctx = await browser.newContext({ viewport: { width: largura, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(alvo.url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${saida}/${alvo.nome}-${largura}.png`, fullPage: true });
    const altura = await page.evaluate(() => document.documentElement.scrollHeight);
    console.log(`${alvo.nome}-${largura}: ${altura}px`);
    await ctx.close();
  }
}
await browser.close();
