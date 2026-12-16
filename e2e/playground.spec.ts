import { test, expect, open } from './fixtures';

test('checkout catches the intentional regression and keeps the report', async ({
  page,
}) => {
  test.setTimeout(75000);
  await open(page, '/es/playground');
  const run = page.getByRole('button', { name: 'Ejecutar pruebas' });
  await run.click();
  await expect(page.locator('.qa-status')).toContainText(
    'Todas las pruebas pasaron',
    { timeout: 32000 }
  );
  await expect(page.locator('[data-status=passed]')).toHaveCount(3);
  const download = page.waitForEvent('download');
  await page.getByText('Descargar reporte').click();
  expect((await download).suggestedFilename()).toBe('playwright-report.json');
  await page.getByLabel('Simular regresión').check();
  await expect(run).toBeEnabled();
  await run.click();
  await expect(page.locator('.qa-status')).toContainText(
    'Regresión detectada',
    { timeout: 32000 }
  );
  await expect(page.locator('[data-status=failed]')).toContainText(
    'Obtenido 190'
  );
  await page.reload();
  await expect(page.locator('.qa-history li')).toHaveCount(2);
  await expect(page.locator('.qa-summary')).toContainText('83%');
});
test('terminal answers questions, navigates and clears history', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: 'Assistant and terminal' }).click();
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('textbox');
  await input.fill('How did he use Kubernetes?');
  await input.press('Enter');
  await expect(dialog.getByRole('log')).toContainText('Testkube');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('How did he use Kubernetes?');
  await dialog.getByRole('button', { name: 'clear' }).click();
  await expect(dialog.getByRole('log')).toBeEmpty();
  await dialog.getByRole('button', { name: 'test', exact: true }).click();
  await dialog.getByRole('link').click();
  await expect(page).toHaveURL(/\/playground$/);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
  await page.keyboard.press('Alt+Backquote');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
test('interview requests include a future UTC time and need confirmation', async ({
  page,
}) => {
  let payload;
  await page.route('**/api/contactForm', (r) => {
    payload = r.request().postDataJSON();
    return r.fulfill({ json: { ok: true } });
  });
  await open(page, '/es/contact#interview');
  await page.locator('[name=name]').fill('QA');
  await page.locator('[name=email]').fill('qa@example.com');
  await page.locator('textarea').fill('Entrevista');
  const date = page.locator('[type=datetime-local]');
  await date.fill('2020-09-07T12:00');
  expect(
    await date.evaluate((el) => (el as HTMLInputElement).validity.valid)
  ).toBe(false);
  await date.fill('2090-09-07T12:00');
  await expect(page.locator('.interview')).toContainText('Buenos Aires');
  await page.getByRole('button', { name: 'Pedir entrevista' }).click();
  await expect(page.getByRole('status')).toContainText(
    'Esperá la confirmación'
  );
  expect(payload).toMatchObject({
    subject: 'Interview',
    minutes: '30',
    startAt: expect.stringMatching(/^2090-09-.*Z$/),
  });
});
test('timeline reverses and pipeline advances', async ({ page }) => {
  await open(page, '/cv');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true);
  const first = page.locator('.career li').first();
  const current = await first.innerText();
  await page.getByRole('button', { name: 'Newest first' }).click();
  await expect(first).not.toHaveText(current);
  await first.getByRole('button').click();
  await expect(first.getByRole('button')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await open(page, '/projects');
  await page.getByRole('button', { name: 'Animate AWS architecture' }).click();
  await expect(page.locator('.gg-pipe')).toHaveAttribute('data-step', '1');
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.locator('.gg-pipe')).not.toHaveClass(/active/);
});
for (const route of ['/', '/es/playground', '/contact#interview']) {
  test('WCAG A and AA ' + route, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, route);
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const violations = await page.evaluate(async () => {
      await document.fonts.ready;
      const { axe } = window as unknown as { axe: typeof import('axe-core') };
      const { violations } = await axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
        },
      });
      return violations.map((v) => [
        v.id,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]);
    });
    expect(violations).toEqual([]);
  });
}
