import { test, expect, open } from './fixtures';
test('the resume is actionable and media is deferred', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await open(page);
  await page.locator('#hero a[href$=".pdf"]').click({ trial: true });
  expect(requests.filter((u) => /tv-remote.*mp4|pdf\?_rsc/.test(u))).toEqual(
    []
  );
  await open(page, '/lab');
  await expect(page.locator('main video[src*="tv-remote"]')).toHaveCount(0);
  await page.getByRole('button', { name: /Play demo/ }).click();
  await expect(page.locator('main video[controls]')).toBeVisible();
});
test('search and keyboard escape', async ({ page, isMobile }) => {
  await open(page);
  if (isMobile) {
    const menu = page.locator('[aria-controls="navigation"]');
    await menu.click();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();
  }
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('searchbox').fill('VERA');
  await expect(dialog.locator('a[href*="vera-playwright"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
test('Spanish article, metadata and localized contact', async ({ page }) => {
  await open(page, '/es/publications/qa-ai-01-llms-in-qa-map');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    /\/es\/publications\/qa-ai-01/
  );
  await expect(page.locator('article video source')).toHaveAttribute(
    'src',
    /-es.mp4$/
  );
  await open(page, '/es/contact');
  await expect(
    page.getByRole('button', { name: 'Enviar mensaje' })
  ).toBeVisible();
  await expect(page.locator('input[name=company]')).not.toHaveAttribute(
    'required',
    ''
  );
});
test('case studies, workflow and interactive CV', async ({ page }) => {
  await open(page, '/projects');
  await page.getByRole('button', { name: 'Kubernetes' }).click();
  await expect(page.locator('#pipeline')).toContainText('Pods run');
  await open(page, '/cv');
  await page.getByRole('button', { name: 'Globant' }).click();
  await expect(page.locator('#experience h3')).toContainText('Globant');
});
test('contact keeps the message for a retry without a company', async ({
  page,
}) => {
  let count = 0;
  await page.route('**/api/contactForm', (r) =>
    r.fulfill({ status: ++count === 1 ? 502 : 200, json: { ok: true } })
  );
  await open(page, '/es/contact');
  await page.locator('[name=name]').fill('QA');
  await page.locator('[name=email]').fill('qa@example.com');
  const message = page.locator('textarea');
  await message.fill('Prueba');
  const send = page.getByRole('button', { name: 'Enviar mensaje' });
  await send.click();
  await expect(page.getByRole('status')).toContainText('Volvé');
  await expect(message).toHaveValue('Prueba');
  await send.click();
  await expect(page.getByRole('status')).toContainText('Gracias');
});
test('studio collections filter the grid', async ({ page }) => {
  await open(page, '/es/studio');
  await page.getByRole('button', { name: 'Retratos', exact: true }).click();
  const grid = page.locator('#gallery button img[alt^="Retratos"]');
  await expect(grid.first()).toBeAttached();
  await page.getByRole('button', { name: 'Viajes', exact: true }).click();
  await expect(grid).toHaveCount(0);
  await expect(
    page.locator('#gallery button img[alt^="Viajes"]').first()
  ).toBeAttached();
});
