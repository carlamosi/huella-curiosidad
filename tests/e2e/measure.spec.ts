import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const L = {
  es: { path: '/', spend: 'Gastar una ficha', keep: 'Guardarla', next: 'Otra pregunta', spent: 'Has gastado una ficha.', kept: 'Te la has guardado.', err: 'Falta tu valoración' },
  en: { path: '/en/', spend: 'Spend a token', keep: 'Keep it', next: 'Another question', spent: 'You spent a token.', kept: 'You kept it.', err: 'Your rating is missing' },
} as const;
const axe = (page: Page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();

for (const [lang, t] of Object.entries(L)) {
  test.describe.skip(lang, () => { // «Mide tu curiosidad» está fuera del recorrido (pedido de Carla); se reactiva al volver a montarlo
    test.beforeEach(async ({ page }) => {
      await page.goto(t.path);
    });

    test('estado vacío: error si decides sin valorar, y axe limpio', async ({ page }) => {
      await page.getByRole('button', { name: t.spend }).click();
      await expect(page.getByRole('alert').filter({ hasText: t.err })).toBeVisible();
      expect((await axe(page)).violations).toEqual([]);
    });

    test('teclado: elegir con flechas, gastar una ficha, siguiente pregunta', async ({ page }) => {
      const radios = page.locator('#medir').getByRole('radio');
      await expect(radios).toHaveCount(7);
      await radios.first().focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(radios.nth(2)).toBeChecked();
      await page.getByRole('button', { name: t.spend }).press('Enter');
      await expect(page.getByRole('status').filter({ hasText: t.spent })).toBeVisible();
      await expect(page.locator('[data-count]')).toHaveText('2');
      await expect(page.getByRole('button', { name: t.spend })).toBeDisabled();
      const before = await page.locator('[data-q-text]').innerText();
      await page.getByRole('button', { name: t.next }).click();
      expect(await page.locator('[data-q-text]').innerText()).not.toBe(before);
      await expect(radios.nth(2)).not.toBeChecked();
      expect((await axe(page)).violations).toEqual([]);
    });

    test('guardarla no gasta; con 0 fichas «gastar» se desactiva; nada se envía', async ({ page }) => {
      const sent: string[] = [];
      page.on('request', (r) => {
        if (r.method() !== 'GET') sent.push(r.method() + ' ' + r.url());
      });
      await page.locator('#medir').getByRole('radio').nth(4).check({ force: true });
      await page.getByRole('button', { name: t.keep }).click();
      await expect(page.getByRole('status').filter({ hasText: t.kept })).toBeVisible();
      await expect(page.locator('[data-count]')).toHaveText('3');
      for (let i = 0; i < 3; i++) {
        await page.getByRole('button', { name: t.next }).click();
        await page.locator('#medir').getByRole('radio').nth(i).check({ force: true });
        await page.getByRole('button', { name: t.spend }).click();
      }
      await expect(page.locator('[data-count]')).toHaveText('0');
      await page.getByRole('button', { name: t.next }).click();
      await expect(page.getByRole('button', { name: t.spend })).toBeDisabled();
      expect(sent).toEqual([]);
    });
  });
}

test('movimiento: los campos de color se mueven y con prefers-reduced-motion se quedan quietos', async ({ page }) => {
  const anim = () => page.locator('.field--music').evaluate((e) => getComputedStyle(e).animationName);
  await page.goto('/');
  expect(await anim()).toBe('drift-a');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await anim()).toBe('none');
});

test('cristal: la nav tiene fondo propio y respaldo opaco sin backdrop-filter', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('.nav__bar');
  expect(await bar.evaluate((e) => getComputedStyle(e).backdropFilter)).toContain('blur');
  await page.addStyleTag({ content: '.glass{backdrop-filter:none!important}' });
  // Sin desenfoque el texto sigue sobre un fondo sólido o casi: contraste ≥ 4,5:1 lo cubre axe.
  expect((await axe(page)).violations).toEqual([]);
});
