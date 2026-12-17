import { expect, open, test } from './fixtures';

test('switching language to Spanish translates the page', async ({ page }) => {
  await open(page);
  await expect(page.locator('#hero')).toContainText(
    'I build tools and infrastructure for automated testing'
  );

  await page.getByTestId('language-button').click();
  await page.getByRole('menuitem', { name: 'Spanish' }).click();

  await expect(page.locator('#hero')).toContainText(
    'Construyo herramientas e infraestructura'
  );
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('#hero .availability')).toHaveText(
    'Buenos Aires, Argentina'
  );
  await expect(page.locator('#hero a[href$=".pdf"]')).toHaveAttribute(
    'href',
    '/resume_es.pdf'
  );
  await page.locator('#hero a[href="/es/contact#interview"]').click();
  await expect(page.locator('h1')).toHaveText('Contacto');
});

test('the Spanish home opens without a blocking promo and links to Services', async ({
  page,
}) => {
  await open(page);
  await page.getByTestId('language-button').click();
  await page.getByRole('menuitem', { name: 'Spanish' }).click();

  await expect(page.locator('#hero')).toContainText(
    'Construyo herramientas e infraestructura'
  );
  await expect(
    page.getByRole('complementary', { name: 'Veni a Ver para comercios' })
  ).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
  const menu = page.locator('[aria-controls=navigation]');
  if (await menu.isVisible()) await menu.click();
  await page.getByTestId('persona-services').click();
  await expect(
    page.getByRole('link', { name: /Probar un diseño/ })
  ).toHaveAttribute('href', 'https://veniaver.com/generador?ref=portfolio');
  const offer = page.locator('#veni-a-ver');
  await expect(offer).toContainText('una tanda de cambios por mes');
  await expect(offer).toContainText('se pagan aparte');
  await expect(offer).not.toContainText('ilimitados');
});
