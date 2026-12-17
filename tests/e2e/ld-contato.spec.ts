import { expect, test, type Page, type Route } from '@playwright/test';
import { site } from '../../src/config';

/**
 * Spec LD (CALD.21 a CALD.27). A rota /api/site/lead é interceptada (page.route) e a navegação para wa.me também:
 * nada sai para o app nem para o WhatsApp de verdade. Número de teste inventado: 42 90000-0001.
 */
const NUMERO = site.empresa.whatsappVendas;
const MSG_P3 = 'Oi! Sou Marina Teste, tenho estética/clínica. Deixei meu contato no site da Deu Retorno e quero saber mais.';
const MSG_P4 = 'Oi! Vim pelo site da Deu Retorno e quero saber mais.';

interface Capturas { corpos: Record<string, unknown>[]; waUrls: string[] }

/** `lerCorpo: false` não toca no corpo antes de responder (ler o corpo de um pedido que nunca responde atrasa a navegação do próprio teste). */
async function interceptar(page: Page, tratarLead: (r: Route) => Promise<void> | void, lerCorpo = true): Promise<Capturas> {
  const cap: Capturas = { corpos: [], waUrls: [] };
  await page.context().route('https://wa.me/**', (r) => { cap.waUrls.push(r.request().url()); return r.fulfill({ status: 200, contentType: 'text/html', body: '<title>wa</title>' }); });
  await page.route('**/api/site/lead', async (r) => {
    if (lerCorpo) cap.corpos.push(r.request().postDataJSON());
    await tratarLead(r);
  });
  return cap;
}
const responder = (status: number) => (r: Route) => r.fulfill({ status, contentType: 'application/json', body: status === 202 ? '{"ok": true}' : '{"detail":"x"}' });

async function preencher(page: Page, nome = 'Marina Teste', zap = '42900000001') {
  await page.locator('#contato-nome').fill(nome);
  await page.locator('#contato-whatsapp').fill(zap);
}

for (const tela of [{ nome: 'desktop', viewport: { width: 1280, height: 900 } }, { nome: 'celular 390 px', viewport: { width: 390, height: 844 } }]) {
  test.describe(`contato do site, ${tela.nome}`, () => {
    test.use({ viewport: tela.viewport });

    test('CALD.21: bloco depois do Plano, nicho marcado e cadastro segue como único coral', async ({ page }) => {
      await page.goto('/estetica/');
      const ordem = await page.locator('main > section').evaluateAll((ss) => ss.map((s) => s.id || s.getAttribute('aria-labelledby')));
      expect(ordem.indexOf('contato')).toBe(ordem.indexOf('plano') + 1);
      await expect(page.locator('#contato h2')).toHaveText('Prefere conversar antes de testar?');
      await expect(page.locator('#contato-nicho')).toHaveValue('estetica');
      await expect(page.locator('#contato-nicho option:checked')).toHaveText('Estética/clínica');
      // Nada coral dentro do bloco (fundo coral só no cadastro e no fechamento).
      const coral = await page.locator('#contato *').evaluateAll((els) => els.filter((e) => getComputedStyle(e).backgroundColor === 'rgb(255, 90, 54)').length);
      expect(coral).toBe(0);
      const submit = page.locator('#contato button[type=submit]');
      expect(await submit.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(15, 42, 48)');
      // Sem rolagem horizontal.
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });

    test('CALD.22: POST com os campos e depois wa.me com a P3 e a faixa', async ({ page }) => {
      const cap = await interceptar(page, responder(202));
      await page.goto('/estetica/?utm_source=instagram&utm_campaign=lanc&fbclid=ABC&gclid=XYZ');
      await preencher(page);
      await expect(page.locator('#contato-whatsapp')).toHaveValue('(42) 90000-0001');
      await page.locator('#contato-volume').selectOption('20_50');
      await page.locator('#contato button[type=submit]').click();
      await page.waitForURL(/wa\.me/);
      expect(cap.corpos).toHaveLength(1);
      expect(cap.corpos[0]).toMatchObject({
        nome: 'Marina Teste', whatsapp: '(42) 90000-0001', nicho: 'estetica', volume: '20_50', pagina: '/estetica/', site: '',
        campanha: { utm_source: 'instagram', utm_campaign: 'lanc', fonte: 'instagram' },
      });
      expect(JSON.stringify(cap.corpos[0])).not.toMatch(/fbclid|gclid|ABC|XYZ/);
      expect(String((cap.corpos[0] as { politica_versao: string }).politica_versao)).toMatch(/^\d+$/);
      expect(cap.waUrls).toHaveLength(1);
      const u = new URL(cap.waUrls[0]);
      expect(u.pathname).toBe(`/${NUMERO}`);
      expect(u.searchParams.get('text')).toBe(`${MSG_P3} Recebo 20 a 50 mensagens por dia.`);
    });

    for (const [rotulo, tratar] of [
      ['429', responder(429)],
      ['500', responder(500)],
      ['sem rede', (r: Route) => r.abort('connectionfailed')],
    ] as const) {
      test(`CALD.23: API com ${rotulo} ainda leva ao WhatsApp`, async ({ page }) => {
        const cap = await interceptar(page, tratar);
        await page.goto('/estetica/');
        await preencher(page);
        await page.locator('#contato button[type=submit]').click();
        await page.waitForURL(/wa\.me/, { timeout: 3500 });
        expect(new URL(cap.waUrls[0]).searchParams.get('text')).toBe(MSG_P3);
      });
    }

    test('CALD.23: API que demora mais de 3 s não segura a pessoa (vai ao WhatsApp em até 3 s)', async ({ page }) => {
      const cap = await interceptar(page, () => new Promise(() => { /* nunca responde */ }), false);
      await page.goto('/estetica/');
      await preencher(page);
      // O relógio começa no envio do formulário (o clique do Playwright ainda rola a página e pode demorar).
      let envioEm = 0;
      await page.exposeFunction('__envio', () => { envioEm = Date.now(); });
      await page.addInitScript(() => document.addEventListener('submit', () => (window as unknown as { __envio: () => void }).__envio(), true));
      await page.reload();
      await preencher(page);
      const pedido = page.waitForRequest(/wa\.me/, { timeout: 6000 });
      await page.locator('#contato button[type=submit]').click();
      await pedido; // o instante em que a navegação sai, não o fim do carregamento
      const gasto = Date.now() - envioEm;
      expect(envioEm).toBeGreaterThan(0);
      expect(gasto).toBeGreaterThanOrEqual(2900);
      expect(gasto).toBeLessThanOrEqual(3400);
      await page.waitForURL(/wa\.me/);
      expect(cap.waUrls).toHaveLength(1);
    });

    test('CALD.24: erro na linha do campo, sem enviar e sem apagar o digitado', async ({ page }) => {
      const cap = await interceptar(page, responder(202));
      await page.goto('/estetica/');
      await preencher(page, 'A', '+1 415 555 2671');
      await page.locator('#contato button[type=submit]').click();
      await expect(page.locator('[data-erro="nome"]')).toBeVisible();
      await expect(page.locator('[data-erro="whatsapp"]')).toBeVisible();
      await expect(page.locator('[data-erro="nome"]')).toContainText('nome');
      await expect(page.locator('#contato-nome')).toHaveValue('A');
      await expect(page.locator('#contato-whatsapp')).toHaveValue('(14) 15555-2671');
      await expect(page.locator('#contato-nome')).toBeFocused();
      expect(cap.corpos).toHaveLength(0);
      expect(cap.waUrls).toHaveLength(0);
      expect(new URL(page.url()).pathname).toBe('/estetica/');
    });

    test('CALD.25: botão direto leva ao wa.me com a P4, sem chamar a API', async ({ page }) => {
      const cap = await interceptar(page, responder(202));
      await page.goto('/estetica/');
      const botao = page.locator('#contato [data-whatsapp-direto]');
      await expect(botao).toBeVisible();
      const href = new URL((await botao.getAttribute('href'))!);
      expect(href.origin + href.pathname).toBe(`https://wa.me/${NUMERO}`);
      expect(href.searchParams.get('text')).toBe(MSG_P4);
      const [popup] = await Promise.all([page.context().waitForEvent('page'), botao.click()]);
      await popup.waitForURL(/wa\.me/);
      expect(cap.corpos).toHaveLength(0);
      expect(cap.waUrls).toHaveLength(1);
      // O mesmo link existe no Fechamento.
      const fech = page.locator('#teste [data-whatsapp-direto]');
      expect(new URL((await fech.getAttribute('href'))!).searchParams.get('text')).toBe(MSG_P4);
    });
  });
}

test('sem o JS do contato: botão desabilitado, nenhuma navegação com dados na URL e o botão direto à mão', async ({ page }) => {
  await page.route('**/_astro/Contato*.js', (r) => r.abort());
  await page.goto('/estetica/');
  const botao = page.locator('#contato button[type=submit]');
  await expect(botao).toBeDisabled();
  await page.locator('#contato-nome').fill('Marina Teste');
  await page.locator('#contato-whatsapp').fill('42900000001');
  await page.locator('#contato-nome').press('Enter'); // envio implícito: botão desabilitado não envia
  await page.waitForTimeout(300);
  expect(new URL(page.url()).search).toBe('');
  await expect(page.locator('#contato [data-whatsapp-direto]')).toBeVisible();
});

test.describe('medição e texto (CALD.26, CALD.27)', () => {
  test('CALD.26: eventos de medição levam nicho e origem, nunca nome ou número', async ({ page }) => {
    const eventos: [string, Record<string, string> | undefined][] = [];
    await page.exposeFunction('__registrar', (e: string, d?: Record<string, string>) => { eventos.push([e, d]); });
    await page.addInitScript(() => {
      (window as unknown as { umami: unknown }).umami = { track: (e: string, d: unknown) => (window as unknown as { __registrar: (e: string, d: unknown) => void }).__registrar(e, d) };
    });
    await interceptar(page, responder(202));
    await page.goto('/estetica/?utm_source=instagram');
    await page.locator('#contato [data-whatsapp-direto]').evaluate((a) => a.removeAttribute('target'));
    await page.locator('#contato [data-whatsapp-direto]').click();
    await page.waitForURL(/wa\.me/);
    await page.goBack();
    await preencher(page);
    await page.locator('#contato button[type=submit]').click();
    await page.waitForURL(/wa\.me/);
    await page.goBack();
    const nomes = eventos.map((e) => e[0]);
    expect(nomes).toContain('lead_whatsapp_direto');
    expect(nomes).toContain('lead_formulario');
    expect(nomes).not.toContain('cta_clique');
    const form = eventos.find((e) => e[0] === 'lead_formulario')![1]!;
    expect(form).toMatchObject({ nicho: 'estetica', fonte: 'instagram' });
    expect(JSON.stringify(eventos)).not.toMatch(/Marina|90000|42900/);
  });

  test('CALD.27: texto da LGPD com link para a Política e nada verde do WhatsApp', async ({ page }) => {
    await page.goto('/estetica/');
    const lgpd = page.locator('#contato .lgpd');
    await expect(lgpd).toHaveText('Usamos seus dados só para falar com você sobre a Deu Retorno. Veja a Política de privacidade.');
    await expect(lgpd.locator('a')).toHaveAttribute('href', '/privacidade/');
    const verdes = await page.locator('body *').evaluateAll((els) => els.filter((e) => {
      const cs = getComputedStyle(e);
      return [cs.color, cs.backgroundColor, cs.borderTopColor, cs.fill].some((c) => /rgb\(37, 211, 102\)|rgb\(18, 140, 126\)|rgb\(7, 94, 84\)/.test(c));
    }).length);
    expect(verdes).toBe(0);
  });

  test('isca fora da tela e fora do foco', async ({ page }) => {
    await page.goto('/estetica/');
    const isca = page.locator('#contato-site');
    expect(await isca.evaluate((e) => e.getBoundingClientRect().right < 0)).toBe(true);
    await expect(isca).toHaveAttribute('tabindex', '-1');
    await expect(isca).toHaveAttribute('autocomplete', 'off');
  });
});
