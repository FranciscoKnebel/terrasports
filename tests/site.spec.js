const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const profile = 'https://www.instagram.com/terra_sports_ct/';

test.beforeEach(async ({ page }) => {
  // Keep tests independent of third-party content and network availability.
  await page.route(profile + 'embed/**', route => route.abort());
  await page.route('https://www.google.com/maps**', route => route.abort());
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
});

test('acessibilidade da página e das modalidades expandidas', async ({ page, isMobile }) => {
  const audit = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
  };
  await audit();
  for (const card of await page.locator('details').all()) {
    const summary = card.locator('summary');
    if (isMobile) await summary.tap();
    else await summary.press('Space');
    await expect(page.locator('details[open]')).toHaveCount(1);
    await expect(card.locator('p')).toBeVisible();
    const link = card.getByRole('link');
    const name = (await summary.textContent()).trim().toLowerCase();
    await expect(link).toHaveAccessibleName(`Consultar horários de ${name} pelo WhatsApp`);
    const url = new URL(await link.getAttribute('href'));
    expect(url.origin + url.pathname).toBe('https://wa.me/555531950556');
    expect(url.searchParams.get('text')).toContain(name);
  }
  await audit();
});

test('mensagens personalizadas do WhatsApp identificam a origem no site', async ({ page }) => {
  const links = page.locator('a[href^="https://wa.me/555531950556?text="]');
  await expect(links).toHaveCount(8);
  for (const link of await links.all()) {
    const url = new URL(await link.getAttribute('href'));
    expect(url.searchParams.get('text')).toContain('Vim pelo site');
  }
});

test('menu, atalhos de teclado e contato técnico', async ({ page, isMobile }) => {
  if (isMobile) {
    const button = page.getByRole('button', { name: 'Menu' });
    await button.tap();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
    await button.press('Enter');
    await expect(page.getByRole('navigation')).toBeVisible();
  }
  await page.getByRole('navigation').getByText('Instagram').click();
  await expect(page).toHaveURL(/#instagram$/);
  await expect(page.locator('#instagram')).toBeFocused();
  if (isMobile) await expect(page.getByRole('navigation')).toBeHidden();
  await page.getByText('Pular publicações incorporadas').press('Enter');
  await expect(page.locator('#destaques')).toBeFocused();
  await expect(page.getByText('Contato técnico')).toHaveAttribute('href', 'https://knebel.inf.br');
  await page.getByText('Voltar ao topo').click();
  await expect(page).toHaveURL(/#inicio$/);
});

test('feed indisponível preserva perfil, destaques e endereço', async ({ page }) => {
  await page.locator('#instagram').scrollIntoViewIfNeeded();
  await expect(page.locator('.feed iframe')).toHaveAttribute('src', profile + 'embed/?hl=pt-br');
  await expect(page.locator('.intro a')).toHaveAttribute('href', profile);
  await expect(page.locator('#destaques a')).toHaveCount(2);
  await expect(page.locator('address')).toContainText('98700-115');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(schema.address.postalCode).toBe('98700-115');
  await expect(page.locator('.feed-fallback')).toBeVisible({ timeout: 12000 });
});

test('atalhos e menu mantêm o foco na ordem de leitura', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 320 });
  await page.keyboard.press('Tab');
  await expect(page.getByText('Pular para o conteúdo')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByText('Agendar aula experimental')).toBeFocused();

  const button = page.getByRole('button', { name: 'Menu' });
  await button.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('navigation').getByText('Início')).toBeFocused();
  await page.getByRole('navigation').getByText('Modalidades').press('Enter');
  await expect(page.locator('#modalidades')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('summary').first()).toBeFocused();
});

test('voltar ao modo compacto não reabre o menu', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const button = page.getByRole('button', { name: 'Menu' });
  await button.click();
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator('.toggle')).toHaveAttribute('aria-expanded', 'false');
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(page.getByRole('navigation')).toBeHidden();
});

const widths = [320, 360, 375, 390, 412, 430, 600, 680, 681, 768, 780, 781, 820, 980, 981, 1024, 1136, 1137, 1180, 1181, 1280, 1440, 1920];

async function checkLayout(page, width) {
  await page.setViewportSize({ width, height: 844 });
  const layout = await page.evaluate(() => {
    const wrappers = [...document.querySelectorAll('.wrap')].map(item => item.getBoundingClientRect());
    const clipped = [...document.querySelectorAll('summary')].filter(card => {
      const box = card.getBoundingClientRect();
      const label = card.querySelector('span').getBoundingClientRect();
      const icon = card.querySelector('svg').getBoundingClientRect();
      return label.left < box.left || label.top < box.top || label.right > box.right ||
        label.bottom > box.bottom || icon.right > box.right || icon.bottom > box.bottom ||
        (label.right > icon.left && label.bottom > icon.top);
    });
    return {
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      misaligned: wrappers.some(box => Math.abs(box.left - wrappers[0].left) > 1 ||
        Math.abs(box.right - wrappers[0].right) > 1),
      clipped: clipped.map(card => card.innerText),
    };
  });
  expect(layout, 'Largura de ' + width + ' px').toEqual({ overflow: false, misaligned: false, clipped: [] });
}

test('margens alinhadas e cartões sem cortes em celular, tablet e desktop', async ({ page }) => {
  for (const width of widths) await checkLayout(page, width);
});

test('texto ampliado e espaçamento personalizado preservam o conteúdo', async ({ page }) => {
  await page.addStyleTag({ content: `
    * { letter-spacing: .12em !important; word-spacing: .16em !important; line-height: 1.5 !important; }
    p { margin-bottom: 2em !important; }
  ` });
  for (const width of [320, 781, 981, 1440]) await checkLayout(page, width);
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  await expect(page.locator('body')).toHaveCSS('font-size', '32px');
  for (const width of [320, 390, 768, 1024, 1440]) await checkLayout(page, width);
});

test('alvos de toque visíveis medem pelo menos 44 por 44 px', async ({ page }) => {
  for (const width of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const small = await page.locator('a:not(.skip), button, summary').evaluateAll(controls =>
      controls.filter(el => {
        const { width, height } = el.getBoundingClientRect();
        return width > 0 && (width < 44 || height < 44);
      }).map(el => el.textContent.trim()));
    expect(small, 'Largura de ' + width + ' px').toEqual([]);
  }
});

test('incorporação acompanha a altura informada pelo Instagram', async ({ page }) => {
  await page.route(profile + 'embed/**', route => route.fulfill({
    contentType: 'text/html',
    body: '<script>parent.postMessage(JSON.stringify({type:"MEASURE",details:{height:472}}), "*")</script>',
  }));
  await page.reload();
  await page.locator('#instagram').scrollIntoViewIfNeeded();
  await expect(page.getByTitle('Publicações de @terra_sports_ct no Instagram')).toHaveCSS('height', '472px');
  await expect(page.locator('.feed-fallback')).toBeHidden();
});

test('Funcional Kids tem seção e mensagem próprias', async ({ page }) => {
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation').getByText('Funcional Kids').click();
  const kids = page.getByRole('region', { name: 'Funcional Kids' });
  await expect(kids).toBeFocused();
  const url = new URL(await kids.getByRole('link').getAttribute('href'));
  expect(url.searchParams.get('text')).toContain('Funcional Kids');
});

test('mapa e rotas apontam para o ponto cadastrado e há atalho para o rodapé', async ({ page }) => {
  const { geo } = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const coords = `${geo.latitude},${geo.longitude}`;
  const frame = page.getByTitle(/Terra Sports no Google Maps/);
  const map = new URL(await frame.getAttribute('src'));
  expect(map.searchParams.get('q')).toBe(coords);
  expect(map.searchParams.get('output')).toBe('embed');
  const directions = page.getByText('Como chegar pelo Google Maps');
  await expect(directions).toBeVisible();
  expect(new URL(await directions.getAttribute('href')).searchParams.get('destination')).toBe(coords);
  await page.getByText('Pular mapa').press('Enter');
  await expect(page.getByRole('contentinfo')).toBeFocused();
});

test('a página bloqueia scripts de métricas injetados pelo proxy', async ({ page }) => {
  const beacon = 'https://static.cloudflareinsights.com/beacon.min.js';
  await page.route(beacon, route => route.fulfill({
    contentType: 'application/javascript',
    body: 'window.analyticsLoaded = true',
  }));
  const blocked = await page.evaluate(src => new Promise(resolve => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = src;
    script.onload = () => resolve(false);
    script.onerror = () => resolve(true);
    document.body.append(script);
  }), beacon);
  expect(blocked).toBe(true);
  await expect(page.locator('html')).toHaveClass(/\bjs\b/);
});
