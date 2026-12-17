/** Spec WF: botão flutuante do WhatsApp. A navegação para wa.me é interceptada; nenhuma mensagem sai. */
import { expect, test } from '@playwright/test';
import { site } from '../../src/config';

const NUMERO = site.empresa.whatsappVendas;

test('CAWF.1: fixo no canto inferior direito, visível depois de rolar, link para o WhatsApp de vendas', async ({ page }) => {
  await page.goto('/estetica/');
  const botao = page.locator('[data-whatsapp-flutuante]');
  await expect(botao).toBeVisible();
  await page.mouse.wheel(0, 3000);
  await expect(botao).toBeInViewport();
  const caixa = (await botao.boundingBox())!;
  const tela = page.viewportSize()!;
  expect(tela.width - (caixa.x + caixa.width)).toBeLessThanOrEqual(32);
  expect(tela.height - (caixa.y + caixa.height)).toBeLessThanOrEqual(32);
  const href = new URL((await botao.getAttribute('href'))!);
  expect(href.origin + href.pathname).toBe(`https://wa.me/${NUMERO}`);
  await expect(botao).toHaveAccessibleName(/Falar no WhatsApp/);
});

test('CAWF.4: páginas jurídicas sem o botão', async ({ page }) => {
  await page.goto('/privacidade/');
  await expect(page.locator('[data-whatsapp-flutuante]')).toHaveCount(0);
});

test('CAWF.5: o clique registra lead_whatsapp_direto com local flutuante', async ({ page }) => {
  const eventos: [string, Record<string, string> | undefined][] = [];
  await page.exposeFunction('__registrar', (e: string, d?: Record<string, string>) => { eventos.push([e, d]); });
  await page.addInitScript(() => {
    (window as unknown as { umami: unknown }).umami = { track: (e: string, d: unknown) => (window as unknown as { __registrar: (e: string, d: unknown) => void }).__registrar(e, d) };
  });
  await page.context().route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>wa</title>' }));
  await page.goto('/estetica/');
  const botao = page.locator('[data-whatsapp-flutuante]');
  await botao.evaluate((a) => a.removeAttribute('target'));
  await botao.click();
  await page.waitForURL(/wa\.me/);
  const ev = eventos.find((e) => e[0] === 'lead_whatsapp_direto');
  expect(ev?.[1]).toMatchObject({ local: 'flutuante' });
});

test.describe('celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('CAWF.3: acima da barra fixa do cadastro, sem sobrepor', async ({ page }) => {
    await page.goto('/estetica/');
    const botao = (await page.locator('[data-whatsapp-flutuante]').boundingBox())!;
    const barra = (await page.locator('[data-barra-fixa]').boundingBox())!;
    expect(botao.y + botao.height).toBeLessThanOrEqual(barra.y);
  });
});
