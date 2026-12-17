import { test, expect, open } from './fixtures';

const slug = '/publications/qa-ai-01-llms-in-qa-map';
for (const lang of ['es', 'en'] as const) {
  test(
    'animated lesson has opt-in sound and a full version in ' + lang,
    async ({ page }) => {
      const es = lang === 'es';
      await open(page, (es ? '/es' : '') + slug);
      const video = page.locator('article video');
      await expect(video).toHaveJSProperty('paused', true);
      await expect(video.locator('source')).toHaveAttribute(
        'src',
        '/publications/qa-ai/shorts/d01-' + lang + '.mp4'
      );
      await expect(video.locator('track')).toHaveAttribute('srclang', lang);
      const play = page.locator('article figcaption button');
      await play.click();
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
        .toBeGreaterThan(0.15);
      await expect(video).toHaveJSProperty('muted', false);
      await expect(video).toHaveJSProperty('playsInline', true);
      await play.click();
      await expect(video).toHaveJSProperty('paused', true);
      await page.locator('.guide-media details summary').click();
      await expect(page.locator('.guide-media details p')).toContainText(
        es ? 'doscientos' : 'two hundred'
      );
      await page
        .getByRole('button', { name: es ? 'Clase completa' : 'Full lesson' })
        .click();
      await expect(video.locator('source')).toHaveAttribute(
        'src',
        '/publications/qa-ai/videos/d01-' + lang + '.mp4'
      );
      await expect(video).toHaveJSProperty('paused', true);
      const exercise = page.locator('.coupon-lab');
      await exercise.getByRole('button', { name: '$200' }).click();
      await expect(exercise.getByRole('status')).toContainText(
        es ? 'Probá' : 'Try'
      );
      await exercise.getByRole('button', { name: '$180' }).click();
      await expect(exercise.getByRole('status')).toContainText(
        es ? 'Exacto' : 'Exactly'
      );
    }
  );
}
test('filter by topic, search and continue the series in Spanish', async ({
  page,
}) => {
  await open(page, '/es/publications');
  await expect(page.locator('.guide-catalog li')).toHaveCount(33);
  await page.getByRole('button', { name: 'Agentes', exact: true }).click();
  await expect(page.locator('.guide-catalog li')).toHaveCount(7);
  await page.locator('#publications input').fill('healer');
  await page.locator('.guide-catalog a[href*="qa-ai-11-"]').click();
  await page.locator('.coupon-lab summary').click();
  await expect(page.locator('.coupon-lab details p')).toContainText('Restaurá');
  await page.locator('.guide-index summary').click();
  await page
    .locator('.guide-index a')
    .filter({ hasText: 'Requisitos' })
    .click();
  await expect(page).toHaveURL(/#section-/);
  await page.locator('article a[href^="/es/publications/qa-ai-12-"]').click();
  await expect(page).toHaveURL(/\/es\/publications\/qa-ai-12-/);
});

test('the home guide works with reduced motion', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/es#publications');
  await expect(page.getByRole('button', { name: /Animar/ })).toBeVisible();
  await page.locator('#publications .guide-feature').click();
  await expect(page).toHaveURL(/es\/publications\/qa-ai-01-/);
  expect(errors).toEqual([]);
});
test('the last lesson opens its own short, transcript and original class', async ({
  page,
}) => {
  await open(page, '/es/publications');
  const lesson = page.locator('.guide-catalog a[href*="/qa-ai-31-"]');
  await expect(lesson.locator('.guide-clip')).toContainText(/Corto · \d+ s/);
  await lesson.click();
  const video = page.locator('article video');
  await expect(video.locator('source')).toHaveAttribute(
    'src',
    '/publications/qa-ai/shorts/d31-es.mp4'
  );
  await expect(video.locator('track')).toHaveAttribute(
    'src',
    '/publications/qa-ai/shorts/d31-es.vtt'
  );
  await expect(video).toHaveAttribute(
    'poster',
    '/publications/qa-ai/shorts/d31-es.jpg'
  );
  await expect(video).toHaveAttribute('preload', 'none');
  await expect(video).toHaveJSProperty('paused', true);
  await page.locator('.guide-media summary').click();
  await expect(page.locator('.guide-media details p')).toContainText(
    'rama de prueba'
  );
  await page.getByRole('button', { name: 'Iniciar video' }).click();
  await expect
    .poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(0.15);
  await expect(video).toHaveJSProperty('muted', false);
  await page.getByRole('button', { name: 'Clase completa' }).click();
  await expect(video.locator('source')).toHaveAttribute(
    'src',
    '/publications/qa-ai/videos/d31-es.mp4'
  );
  await expect(video).toHaveJSProperty('paused', true);
  await expect(page.locator('.guide-media details')).toHaveCount(0);
  await page.getByRole('button', { name: /Corto animado/ }).click();
  await expect(video).toHaveJSProperty('paused', true);
  await expect(page.locator('.coupon-lab details')).toHaveCount(1);
});
