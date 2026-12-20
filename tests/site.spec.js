const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const profile = 'https://www.instagram.com/terra_sports_ct/';

test.beforeEach(async ({ page }) => {
  // Keep the suite independent of Instagram availability and changing posts.
  await page.route(profile + 'embed/**', route => route.abort());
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
    const url = new URL(await card.getByRole('link').getAttribute('href'));
    expect(url.origin + url.pathname).toBe('https://wa.me/555531950556');
    expect(url.searchParams.get('text')).toContain((await summary.innerText()).trim().toLowerCase());
  }
  await audit();
});

test('mensagens personalizadas do WhatsApp identificam a origem no site', async ({ page }) => {
  const links = page.locator('a[href^="https://wa.me/555531950556?text="]');
  await expect(links).toHaveCount(7);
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
  if (isMobile) await expect(page.getByRole('navigation')).toBeHidden();
  await page.getByText('Pular publicações incorporadas').press('Enter');
  await expect(page.locator('#destaques')).toBeFocused();
  await expect(page.getByText('Contato técnico')).toHaveAttribute('href', 'https://knebel.inf.br');
  await page.getByText('Voltar ao topo').click();
  await expect(page).toHaveURL(/#inicio$/);
});

test('feed indisponível preserva perfil, destaques e endereço', async ({ page }) => {
  await page.locator('#instagram').scrollIntoViewIfNeeded();
  await expect(page.locator('iframe')).toHaveAttribute('src', profile + 'embed/?hl=pt-br');
  await expect(page.locator('.intro a')).toHaveAttribute('href', profile);
  await expect(page.locator('#destaques a')).toHaveCount(2);
  await expect(page.locator('address')).toContainText('98700-115');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(schema.address.postalCode).toBe('98700-115');
  await expect(page.locator('.feed-fallback')).toBeVisible({ timeout: 12000 });
});

test('sem rolagem horizontal nas larguras de celular a desktop', async ({ page }) => {
  for (const width of [320, 360, 375, 390, 412, 430, 680, 681, 768, 780, 781, 820, 980, 981, 1024, 1181, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), String(width)).toBeLessThanOrEqual(width);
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
