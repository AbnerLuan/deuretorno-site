import { expect, test } from '@playwright/test';
import { calcular, formatarNumero } from '../../src/lib/calculadora';
import { site } from '../../src/config';
import { formatarTelefone } from '../../src/lib/links';

const CADASTRO = 'https://app.deuretorno.com.br/admin/cadastro';

test.describe('página de estética', () => {
  test('carrega só recursos do próprio site (CA01.13) e sem espaço reservado visível (CA01.8)', async ({ page }) => {
    const externos: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1:4321/') && !r.url().startsWith('data:')) externos.push(r.url()); });
    await page.goto('/estetica/');
    await page.waitForLoadState('networkidle');
    expect(externos).toEqual([]);
    const texto = await page.locator('body').innerText();
    expect(texto).not.toMatch(/\[[^\]]{3,}\]|espaço reservado/i);
  });

  test('títulos na ordem da referência (CA01.1)', async ({ page }) => {
    await page.goto('/estetica/');
    const titulos = await page.locator('h1, h2').allInnerTexts();
    expect(titulos).toEqual([
      'Quem chama no WhatsApp recebe resposta em 1 minuto.',
      'Quem pergunta o preço às 20h não espera até as 9h.',
      'Atende, marca e não deixa ninguém para trás.',
      'Todo mês, o resultado em uma tela.',
      'Quanto fica com a concorrência todo mês?',
      'Do cadastro à primeira conversa em 4 passos.',
      'Gente de verdade, não uma central.',
      'Um plano só. Tudo incluído.',
      'Prefere conversar antes de testar?',
      'Antes de testar, você quer saber.',
      'Atendimento que dá retorno.',
    ]);
  });

  test('botões levam ao cadastro com a campanha da visita (CA01.2)', async ({ page }) => {
    await page.goto('/estetica/?utm_source=instagram&utm_campaign=lancamento&fbclid=f1');
    const hrefs = await page.locator('a[data-cadastro]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    expect(hrefs).toHaveLength(6);
    for (const h of hrefs) {
      const u = new URL(h);
      expect(`${u.origin}${u.pathname}`).toBe(CADASTRO);
      expect(u.searchParams.get('nicho')).toBe('estetica');
      expect(u.searchParams.get('utm_source')).toBe('instagram');
      expect(u.searchParams.get('fbclid')).toBe('f1');
      expect(u.searchParams.get('origem')).toBeTruthy();
    }
  });

  test('calculadora começa em R$ 3.870 e responde ao controle (CA01.10)', async ({ page }) => {
    await page.goto('/estetica/');
    const total = page.locator('[data-total]');
    await expect(total).toHaveText('R$ 3.870');
    await page.locator('#calc-m').fill('42');
    await page.locator('#calc-v').fill('1250');
    const esperado = calcular({ m: 42, t: 2, f: 5, v: 1250 });
    await expect(total).toHaveText(`R$ ${formatarNumero(esperado.total)}`);
    await expect(page.locator('[data-valor="v"]')).toHaveText('R$ 1.250');
    await expect(page.locator('[data-aval]')).toHaveText(String(esperado.avaliacoes));
  });

  test('sanfonas abrem e fecham (CA01.12)', async ({ page }) => {
    await page.goto('/estetica/');
    const primeira = page.locator('details').first();
    await expect(primeira).not.toHaveAttribute('open');
    await primeira.locator('summary').click();
    await expect(primeira).toHaveAttribute('open');
    await expect(primeira.locator('p')).toBeVisible();
  });

  test('conversa sem animação com "reduzir movimento" (CA01.12)', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/estetica/');
    const opacidades = await page.locator('.conversa li').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(opacidades).toEqual(['1', '1', '1', '1']);
    await ctx.close();
  });

  test('foco visível no teclado (CA01.12)', async ({ page }) => {
    await page.goto('/estetica/');
    await page.keyboard.press('Tab');
    await expect(page.locator('.pular-conteudo')).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const estilo = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const s = getComputedStyle(el);
      return { texto: el.textContent?.trim(), outline: s.outlineStyle, largura: s.outlineWidth };
    });
    expect(estilo.texto).toBe('Testar 30 dias grátis');
    expect(estilo.outline).toBe('solid');
    expect(estilo.largura).toBe('3px');
  });

  test('texto sobre coral é sempre petróleo (CA01.11)', async ({ page }) => {
    await page.goto('/estetica/');
    const cores = await page.evaluate(() => {
      const coral = 'rgb(255, 90, 54)';
      const erros: string[] = [];
      for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
        if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
        let fundo = '';
        for (let p: HTMLElement | null = el; p; p = p.parentElement) {
          const bg = getComputedStyle(p).backgroundColor;
          if (bg !== 'rgba(0, 0, 0, 0)') { fundo = bg; break; }
        }
        if (fundo === coral && getComputedStyle(el).color !== 'rgb(15, 42, 48)') erros.push(`${el.tagName}: ${el.textContent!.trim().slice(0, 40)} -> ${getComputedStyle(el).color}`);
      }
      return erros;
    });
    expect(cores).toEqual([]);
  });

  test('indexável, robots.txt liberando e sitemap com a página (CA01.14, lançamento)', async ({ page, request }) => {
    await page.goto('/estetica/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Allow: /');
    expect(robots).not.toContain('Disallow: /');
    const mapa = await request.get('/sitemap.xml');
    expect(mapa.status()).toBe(200);
    expect(await mapa.text()).toContain('https://deuretorno.com.br/estetica/');
  });

  test('"/" leva à página de estética', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/estetica\/$/);
  });
});

test.describe('celular (390 px)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('barra fixa visível e sem cobrir o rodapé (CA01.11)', async ({ page }) => {
    await page.goto('/estetica/');
    const barra = page.locator('[data-barra-fixa]');
    await expect(barra).toBeVisible();
    const caixa = await barra.boundingBox();
    expect(Math.round(caixa!.y + caixa!.height)).toBe(844);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const termos = page.locator('footer a[href="/termos/"]');
    const t = await termos.boundingBox();
    const b = await barra.boundingBox();
    expect(t!.y + t!.height).toBeLessThanOrEqual(b!.y);
  });

  test('alvos de toque com 44 px ou mais (CA01.11)', async ({ page }) => {
    await page.goto('/estetica/');
    const pequenos = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('a, button, summary, input'))
      .filter((el) => el.offsetParent !== null && !el.classList.contains('pular-conteudo'))
      .map((el) => ({ el: `${el.tagName} ${el.textContent?.trim().slice(0, 30) || (el as HTMLInputElement).name}`, h: el.getBoundingClientRect().height }))
      .filter((x) => x.h < 44));
    expect(pequenos).toEqual([]);
  });

  test('sem rolagem horizontal', async ({ page }) => {
    await page.goto('/estetica/');
    const largura = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(largura).toBeLessThanOrEqual(390);
  });

  test('no celular o cabeçalho rola com a página e a barra de baixo fica (CA02.7)', async ({ page }) => {
    await page.goto('/estetica/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await expect(page.locator('[data-cabecalho]')).not.toBeInViewport();
    await expect(page.locator('[data-barra-fixa]')).toBeInViewport();
  });

  test('botão do cabeçalho curto no celular, na mesma linha do logo (CA02.7)', async ({ page }) => {
    await page.goto('/estetica/');
    const botao = page.locator('header [data-cta="cabecalho"]');
    await expect(botao).toHaveText('Testar grátis', { useInnerText: true });
    const logo = await page.locator('header .logo').boundingBox();
    const b = await botao.boundingBox();
    expect(Math.abs((b!.y + b!.height / 2) - (logo!.y + logo!.height / 2))).toBeLessThan(4);
  });
});

test.describe('computador (1280 px)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  test('barra fixa escondida (CA01.11)', async ({ page }) => {
    await page.goto('/estetica/');
    await expect(page.locator('[data-barra-fixa]')).toBeHidden();
  });

  test('cabeçalho com "Testar 30 dias grátis" fixo no topo ao rolar (CA02.7)', async ({ page }) => {
    await page.goto('/estetica/');
    await page.locator('#plano').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    const botao = page.locator('header [data-cta="cabecalho"]');
    await expect(botao).toHaveText('Testar 30 dias grátis');
    await expect(botao).toBeInViewport();
    const topo = await page.locator('[data-cabecalho]').boundingBox();
    expect(topo!.y).toBe(0);
  });

  test('"Pular para o conteúdo" aparece por cima do cabeçalho fixo ao receber o foco (CA01.12)', async ({ page }) => {
    await page.goto('/estetica/');
    await page.keyboard.press('Tab');
    const link = page.locator('.pular-conteudo');
    await expect(link).toBeFocused();
    const caixa = await link.boundingBox();
    const noCentro = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.pular-conteudo') !== null,
      { x: caixa!.x + caixa!.width / 2, y: caixa!.y + caixa!.height / 2 });
    expect(noCentro).toBe(true);
  });

  test('texto dos botões é um item só do flex, sem espaço extra entre as palavras', async ({ page }) => {
    await page.goto('/estetica/');
    const quebrados = await page.locator('a.botao').evaluateAll((els) => els
      .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()))
      .map((el) => el.textContent!.trim()));
    expect(quebrados).toEqual([]);
    // o rótulo do cabeçalho ocupa a mesma largura que o mesmo texto corrido
    const [rotulo, corrido] = await page.locator('header a.botao .rotulo').evaluate((el) => {
      const copia = document.createElement('span');
      copia.textContent = el.textContent!.replace(/\s+/g, ' ').trim();
      copia.style.cssText = `font:${getComputedStyle(el).font};white-space:nowrap;position:absolute`;
      document.body.append(copia);
      const r = [el.getBoundingClientRect().width, copia.getBoundingClientRect().width];
      copia.remove();
      return r;
    });
    expect(Math.abs(rotulo - corrido)).toBeLessThan(2);
  });

  test('termos sem cabeçalho fixo não ganham folga de âncora', async ({ page }) => {
    await page.goto('/termos/');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop)).toBe('auto');
  });

  test('âncora não fica escondida atrás do cabeçalho fixo (CA02.7)', async ({ page }) => {
    await page.goto('/estetica/#plano');
    const cabecalho = await page.locator('[data-cabecalho]').boundingBox();
    const titulo = await page.locator('#titulo-plano').boundingBox();
    expect(titulo!.y).toBeGreaterThanOrEqual(cabecalho!.y + cabecalho!.height);
  });
});

test.describe('suporte e medição (CA02.6, CA02.10)', () => {
  test('links de suporte abrem o WhatsApp do suporte em nova aba', async ({ page }) => {
    await page.goto('/estetica/');
    const links = page.locator('a[data-suporte]');
    await expect(links).toHaveCount(5);
    for (const href of await links.evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href))) {
      expect(href).toBe(`https://wa.me/${site.empresa.whatsappSuporte}`);
    }
    await expect(page.locator('footer')).toContainText(`WhatsApp ${formatarTelefone(site.empresa.whatsappSuporte)}`);
  });

  test('medição desligada: sem script de medição e sem aviso de cookies', async ({ page }) => {
    await page.goto('/estetica/');
    const scripts = await page.locator('script[src]').evaluateAll((els) => els.map((e) => (e as HTMLScriptElement).src));
    expect(scripts.filter((s) => !s.startsWith('http://127.0.0.1:4321/'))).toEqual([]);
    await expect(page.locator('[data-consentimento]')).toHaveCount(0);
    await expect(page.locator('[data-abrir-consentimento]')).toHaveCount(0);
  });
});

test.describe('termos e privacidade (CA01.18)', () => {
  for (const caminho of ['/termos/', '/privacidade/', '/termos/contrato-de-servico/', '/termos/tratamento-de-dados/', '/termos/termo-do-teste/', '/termos/termo-de-risco-da-conexao/']) {
    test(`${caminho} sem RASCUNHO, com CNPJ e sede (CN6) e indexável depois do lançamento`, async ({ page }) => {
      await page.goto(caminho);
      await expect(page.locator('.rascunho')).toHaveCount(0);
      await expect(page).not.toHaveTitle(/RASCUNHO/);
      await expect(page.locator('main')).toContainText('70.626.908/0001-90');
      await expect(page.locator('main')).not.toContainText('(a informar)');
      await expect(page.locator('footer')).toContainText('CNPJ 70.626.908/0001-90');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    });
  }
});

test('termos: textos do app (versão vigente), links entre documentos e nenhuma anotação interna', async ({ page }) => {
  await page.goto('/termos/');
  await expect(page.locator('h1')).toHaveText('Termos de uso');
  const lista = page.locator('ul.outros a');
  await expect(lista).toHaveCount(5);
  await expect(page.locator('main')).not.toContainText('A CONFIRMAR');
  await expect(page.locator('main')).not.toContainText('Nota interna');
  // [[Política de privacidade]] virou link para a página
  await expect(page.locator('main a[href="/privacidade/"]').first()).toBeVisible();
  await lista.filter({ hasText: 'Contrato de serviço' }).click();
  await expect(page).toHaveURL(/\/termos\/contrato-de-servico\/$/);
  await expect(page.locator('h1')).toHaveText('Contrato de serviço');
  await page.goto('/privacidade/');
  await expect(page.locator('h1')).toHaveText('Política de privacidade');
  await expect(page.locator('main')).toContainText('Versão 5');
  await expect(page.locator('main')).toContainText('Curitiba/PR');
  // link do texto do app (/termos/contrato-de-servico) leva à página do site
  await page.goto('/termos/termo-do-teste/');
  await page.locator('main a[href="/termos/contrato-de-servico/"]').first().click();
  await expect(page).toHaveURL(/\/termos\/contrato-de-servico\/$/);
});

test('endereço inexistente mostra a página 404 da marca', async ({ page }) => {
  const resposta = await page.goto('/nao-existe/');
  expect(resposta?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Esta página não existe.');
});
