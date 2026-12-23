import { test, expect } from '@playwright/test';
test('voz, troca, efeito, mudança de padrão e cursor na TV', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener(
        'playing',
        () => (document.body.dataset.sound = this.src.split('/').pop()),
        { once: true },
      );
      return play.call(this);
    };
  });
  await page.goto('/');
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  const sound = (name: string) =>
    expect(page.locator('body')).toHaveAttribute('data-sound', name + '.mp3', {
      timeout: 20000,
    });
  await button('Preparar rodada').click();
  await sound('77');
  await page.getByRole('button', { name: /Linha horizontal/ }).click();
  await sound('78');
  const ready = page.getByRole('dialog', { name: 'Rodada pronta' });
  await expect(ready.locator('h3')).toHaveText('Linha horizontal');
  await expect(ready.locator('.diagram .on')).toHaveCount(5);
  await button('Sortear primeira bola').click();
  await sound('spin');
  await page.keyboard.press('Escape');
  await button('Escolher padrão').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Letra X/ }).click();
  await expect(page.getByText('1 / 75')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Letra X/ })).toBeVisible();
  await button('Configurações').click();
  await page.getByLabel('Troca entre rodadas').check();
  await button('Concluir').click();
  await button('Nova rodada').click();
  await button('Confirmar nova rodada').click();
  await sound('76');
  await expect(page.getByRole('timer')).toHaveText('50 s');
  await sound('clock');
  await expect(page.getByRole('timer')).toHaveText('49 s');
  await page.getByRole('dialog').getByText('Escolher padrão').click();
  await sound('77');
  await button('Sortear padrão').click();
  await expect(ready.getByText(/Padrão sorteado/)).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute(
    'data-sound',
    /^(7[89]|8[0-6])\.mp3$/,
  );
  await page.keyboard.press('Escape');
  await expect(page.getByText('0 / 75')).toBeVisible();
  await button('Modo TV').click();
  await expect(button('Modo TV')).toHaveCSS('cursor', 'pointer');
});
