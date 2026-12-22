import { expect, test } from '@playwright/test';

// A browser that cannot draw 3D (no GPU, hardware acceleration off, a locked-down work PC) must get a message and a
// working app, not a blank page. This is its own file because app.spec.ts waits for the canvas and expects no errors.
test('says so, and keeps working, when WebGL is not available', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await expect(page.getByText('The 3D view could not start')).toBeVisible();

  // With nothing to animate, turns finish at once, so keys and playback still work.
  await page.keyboard.press('r');
  await expect(page.getByTestId('move-count')).toHaveText('1');
  await expect(page.getByTestId('cube-status')).toHaveText('Unsolved');
  await page.getByRole('button', { name: 'Execute', exact: true }).click();
  await expect(page.getByTestId('playback-position')).toHaveText('4 / 4');
});
