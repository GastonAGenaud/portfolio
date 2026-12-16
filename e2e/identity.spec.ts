import { test, open, expect } from './fixtures';

test('portrait, resume, interview and products are visible on the home page', async ({
  page,
}) => {
  await open(page, '/es');
  const hero = page.locator('#hero');
  await expect(
    hero.getByRole('img', { name: 'Gaston Genaud' })
  ).toBeInViewport();
  await expect(hero.locator('h1')).toHaveText('Gaston Genaud');
  await expect(hero).toContainText('Senior SDET · QA Lead · SRE');
  await expect(hero).toContainText('Buenos Aires, Argentina');
  await expect(hero.getByRole('link', { name: /Ver mi CV/ })).toHaveAttribute(
    'href',
    '/es/cv'
  );
  await expect(
    hero.getByRole('link', { name: /Pedir entrevista/ })
  ).toHaveAttribute('href', '/es/contact#interview');
  const products = page.locator('#projects');
  await expect(products.locator('h3')).toHaveText([
    'Vení a Ver',
    'VERA',
    'QA Harness',
  ]);
  for (const card of await products.locator('article').all()) {
    await card.scrollIntoViewIfNeeded();
    const svg = card.locator('svg').first();
    await expect(svg).toBeVisible();
    const bounds = await svg.boundingBox(),
      desc = await card.locator('p').boundingBox();
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(desc!.y + 1);
  }
  await products.getByRole('button', { name: /Pausar animaciones/ }).click();
  await expect(products.getByRole('button', { name: /Animar/ })).toBeVisible();
  await expect(
    products.getByRole('link', { name: /Iniciar sesión en VERA/ })
  ).toHaveAttribute('href', 'https://vera.thevirginia.site/');
  await expect(
    products.getByRole('link', { name: /Probar mi diseño/ })
  ).toHaveAttribute('href', 'https://veniaver.com/generador?ref=portfolio');
});
test('photo selection supports keyboard navigation and booking', async ({
  page,
}) => {
  await open(page, '/es');
  await page.locator('.jump-photo').click();
  await expect(page.locator('#photography')).toBeInViewport();
  await page.locator('.contact-sheet button').first().click();
  const viewer = page.getByRole('dialog');
  await expect(viewer.getByRole('img')).toHaveAttribute(
    'alt',
    'Retrato junto al lago'
  );
  await page.keyboard.press('ArrowRight');
  await expect(viewer.getByRole('img')).toHaveAttribute(
    'alt',
    'Reflejos en la ciudad'
  );
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await page.getByRole('link', { name: /Pedir una sesión/ }).click();
  await expect(page.locator('[name=subject]')).toHaveValue('Photography');
});
test('Vení a Ver can be dismissed and stays dismissed on reload', async ({
  page,
}) => {
  await open(page, '/es');
  const promo = page.getByRole('complementary', {
    name: 'Veni a Ver para comercios',
  });
  await expect(promo).toBeVisible({ timeout: 10000 });
  await promo.getByRole('button', { name: 'Cerrar' }).click();
  await expect(promo).toBeHidden();
  await page.reload();
  expect(
    await page.evaluate(() => localStorage.getItem('veni-promo-dismissed'))
  ).toBe('1');
  await expect(promo).toBeHidden();
});
test.describe('Spanish locale', () => {
  test.use({ locale: 'es-AR' });
  test('language follows the browser until a choice is saved', async ({
    page,
  }) => {
    await open(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await page.getByTestId('language-button').click();
    await page.getByRole('menuitem', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});
test('search identifies the platform and opens the site search', async ({
  page,
  isMobile,
}) => {
  for (const platform of ['Win32', 'MacIntel']) {
    await page.addInitScript(
      (p) =>
        Object.defineProperty(navigator, 'platform', {
          value: p,
          configurable: true,
        }),
      platform
    );
    await open(page);
    const button = page.locator('.site-search');
    await expect(button).toContainText('Search');
    if (isMobile) await expect(button.locator('kbd')).toBeHidden();
    else
      await expect(button.locator('kbd')).toHaveText(
        platform === 'Win32' ? 'Ctrl K' : '⌘ K'
      );
    await page.keyboard.press(platform === 'Win32' ? 'Control+k' : 'Meta+k');
    await expect(page.getByRole('searchbox')).toBeFocused();
    await page.keyboard.press('Escape');
  }
});
