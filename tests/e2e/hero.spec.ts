import { expect, test } from '@playwright/test';

test('hidden hero slides mount no Watch CTA and slide selection advances', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('div[data-active="true"] >> button:has-text("Watch")')).toHaveCount(1);
  await expect(page.locator('div[data-active="false"] >> button:has-text("Watch")')).toHaveCount(0);
  const first = await page.locator('div[data-active="true"] h1').textContent();
  await page.getByRole('button', { name: /^Go to slide 2/ }).click();
  await expect(page.locator('div[data-active="true"] h1')).not.toHaveText(first ?? '');
});

test('Watch opens a viewport-contained source dialog and restores keyboard focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const featured = page.getByRole('region', { name: /./ }).filter({
    has: page.getByRole('button', { name: /^watch$/i }),
  });
  const watch = featured.getByRole('button', { name: /^watch$/i });
  await watch.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: 'Choose a source' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close source picker' })).toBeFocused();
  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  if (!bounds) throw new Error('Source dialog has no layout');
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(700);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(watch).toBeFocused();

  await page.getByRole('button', { name: /^Go to slide 2/ }).click();
  await expect(page.getByRole('button', { name: /^Go to slide 2/ })).toHaveAttribute(
    'aria-current',
    'true',
  );
});
