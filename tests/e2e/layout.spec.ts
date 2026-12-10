import { test, expect } from '@playwright/test';

for (const width of [320, 560, 768, 1100, 1366]) {
  test(`sin desbordes ni línea de tiempo cortada a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 750 });
    for (const path of ['/', '/en/']) {
      await page.goto(path);
      const over = await page.evaluate(() => {
        const l = document.querySelector('.lanes')!;
        return [document.documentElement.scrollWidth - innerWidth, l.scrollWidth - l.clientWidth];
      });
      expect(over, path).toEqual([0, 0]);
    }
  });
}
