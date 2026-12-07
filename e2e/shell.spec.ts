import { expect, test } from '@playwright/test';

test.describe('Phase 00 Shell', () => {
  test('renders in PT-BR, switches to EN, navigates routes, and makes no external network calls', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    const consoleErrors: string[] = [];

    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith('http://127.0.0.1:4200') && !url.startsWith('data:')) {
        externalRequests.push(url);
      }
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'PokéExpedition' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Base da Guilda' })).toBeVisible();

    // Navigate to Play and verify explicit unavailable notice
    await page.getByRole('link', { name: 'Jogar' }).click();
    await expect(page.getByRole('heading', { name: 'Expedição (Jogar)' })).toBeVisible();
    await expect(page.getByText('Recurso ainda em construção')).toBeVisible();

    // Navigate to Lab
    await page.getByRole('link', { name: 'Laboratório' }).click();
    await expect(page.getByRole('heading', { name: 'Laboratório Procedural' })).toBeVisible();

    // Navigate to Settings and switch language to EN and theme to Light
    await page.getByRole('link', { name: 'Configurações' }).click();
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.getByRole('button', { name: 'Light' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Keyboard navigation back to Menu
    await page.getByRole('link', { name: 'Back to menu' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Guild Base' })).toBeVisible();

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
