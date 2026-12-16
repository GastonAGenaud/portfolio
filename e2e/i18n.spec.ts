import { expect, open, test } from './fixtures';

test('switching language to Spanish translates the page', async ({ page }) => {
  await open(page);
  await expect(page.locator('#hero')).toContainText('Hello, I am');

  await page.getByTestId('language-button').click();
  await page.getByRole('menuitem', { name: 'Spanish' }).click();

  await expect(page.locator('#hero')).toContainText('Hola, soy');
  await expect(
    page.getByRole('heading', { name: 'Sobre Mí', exact: true })
  ).toBeVisible();
});

test('the shop preview works in Spanish and respects dismissal', async ({
  page,
}) => {
  await open(page);
  await page.getByTestId('language-button').click();
  await page.getByRole('menuitem', { name: 'Spanish' }).click();

  const promo = page.getByRole('complementary', {
    name: 'Veni a Ver para comercios',
  });
  await expect(promo).toBeVisible({ timeout: 10000 });
  await expect(promo).toContainText('7 días gratis · Sin tarjeta');
  await expect(
    promo.getByRole('link', { name: /Probar un diseño/ })
  ).toHaveAttribute('href', 'https://veniaver.com/generador?ref=portfolio');
  await page.keyboard.press('Escape');
  await expect(promo).toBeHidden();
  expect(
    await page.evaluate(() => localStorage.getItem('veni-promo-dismissed'))
  ).toBe('1');

  await page.getByTestId('persona-services').click();
  const offer = page.locator('#veni-a-ver');
  await expect(offer).toContainText('una tanda de cambios por mes');
  await expect(offer).toContainText('se pagan aparte');
  await expect(offer).not.toContainText('ilimitados');
});
