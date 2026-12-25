import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('confere o mesmo ID conforme a série impressa', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'bingo.round',
      JSON.stringify({
        round: 1,
        drawn: [12, 28, 31, 55, 64],
        winners: [],
        pattern: 0,
        ready: true,
      }),
    ),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Conferir cartela' }).click();
  await page.getByLabel('ID da cartela').fill('1');
  const verify = page.getByRole('button', { name: 'Verificar cartela' });
  await verify.click();
  await expect(page.getByRole('status')).toContainText('Falta');
  await page.getByLabel('Série impressa').selectOption('original');
  await verify.click();
  await expect(page.getByText('Você tem sorte!')).toBeVisible();
});
test('configurar, sortear, recuperar offline, conferir e registrar', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  await button('Configurações').click();
  await page.getByLabel('Animar globo').uncheck();
  await button('Concluir').click();
  await button('Silenciar voz').click();
  await button('Escolher padrão').click();
  await page.getByRole('button', { name: /Quatro cantos/ }).click();
  await button('Sortear primeira bola').click();
  await button('Deu bingo!').click();
  await page.getByLabel('ID da cartela').fill('123');
  await button('Verificar cartela').click();
  await expect(page.getByRole('status')).toContainText('Faltam');
  await button('Voltar à rodada').click();
  await button('Desfazer').click();
  await expect(page.getByText('0 / 75')).toBeVisible();
  for (let i = 0; i < 75; i++) await page.keyboard.press('s');
  await expect(button('Globo vazio')).toBeDisabled();
  await page.reload();
  await page.evaluate(() => {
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
  await button('Ativar voz').click();
  await button('Deu bingo!').click();
  await expect(page.locator('body')).toHaveAttribute('data-sound', '87.mp3');
  await page.getByLabel('ID da cartela').fill('123');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Você tem sorte!')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute(
    'data-sound',
    'applause.mp3',
  );
  await button('Confirmar vencedor').click();
  await button('Conferir outra cartela').click();
  await page.getByLabel('ID da cartela').fill('123');
  await button('Verificar cartela').click();
  await expect(page.getByRole('status')).toContainText('já registrada');
  await page.keyboard.press('Escape');
  await button('Nova rodada').click();
  await button('Confirmar nova rodada').click();
  await button('Sortear padrão').click();
  await page.keyboard.press('Escape');
  await button('Vencedores').click();
  await expect(page.getByText(/#123/)).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const clip = new Audio('./audio/75.mp3');
      await clip.play();
      clip.pause();
      return clip.duration;
    }),
  ).toBeGreaterThan(0);
});
test('acessibilidade e animação', async ({ page }) => {
  await page.goto('/');
  const result = await new AxeBuilder({ page }).analyze();
  expect(
    result.violations.map((v) => [v.id, v.nodes[0].failureSummary]),
  ).toEqual([]);
  await page.keyboard.press('s');
  await page.getByRole('button', { name: 'Sortear padrão' }).click();
  await page.keyboard.press('s');
  await page.keyboard.press('Escape');
  await expect(page.getByText('1 / 75')).toBeVisible();
  await page.keyboard.press('s');
  await expect(page.getByText('2 / 75')).toBeVisible();
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
test('impressão com cortes em A4', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Cartelas', { exact: true }).click();
  await page.getByLabel(/Jogadores/).fill('2');
  const caption = 'Bingo 2026 · Natal em Família · Feliz Natal!';
  await expect(page.locator('dialog figcaption')).toHaveText(caption);
  for (const n of [1, 2, 4, 6, 8]) {
    await page.getByLabel('Cartelas por página').selectOption(String(n));
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.print section')).toHaveCount(Math.ceil(8 / n));
    await expect(page.locator('.print figcaption')).toHaveText(
      Array(8).fill(caption),
    );
    expect(
      await page.locator('.print .ticket').evaluateAll((tickets) =>
        tickets.every((ticket) => {
          const area = ticket.parentElement!.getBoundingClientRect();
          const title = ticket
            .querySelector('figcaption')!
            .getBoundingClientRect();
          const frame = ticket
            .querySelector('.ticket-frame')!
            .getBoundingClientRect();
          return (
            title.top >= area.top &&
            title.bottom < frame.top &&
            frame.bottom <= area.bottom &&
            frame.left >= area.left &&
            frame.right <= area.right
          );
        }),
      ),
    ).toBe(true);
    const pdf = await page.pdf({ preferCSSPageSize: true });
    expect(pdf.toString('latin1').match(/\/Type \/Page\b/g)?.length).toBe(
      Math.ceil(8 / n),
    );
    await page.emulateMedia({ media: 'screen' });
  }
});

test('sorteia, reimprime e recupera uma série sem histórico local', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByText('Cartelas', { exact: true }).click();
  const picker = page.getByLabel('Série do lote');
  const code = await picker.inputValue();
  expect(code).toMatch(/^[1-9][0-9]{8}$/);
  const grid = page.locator('dialog .ticket-grid span');
  const first = await grid.allTextContents();
  await page.getByLabel(/Jogadores/).fill('3');
  await expect(grid).toHaveText(first);
  await page.getByText('Sortear nova série').click();
  await expect(grid).not.toHaveText(first);
  await picker.selectOption(code);
  await expect(grid).toHaveText(first);
  await expect(page.locator('.print strong').first()).toContainText(code);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Cartelas', { exact: true }).click();
  await picker.selectOption('manual');
  await page.getByLabel('Código de 9 dígitos').fill(code);
  await expect(grid).toHaveText(first);

  await page.evaluate((drawn) => {
    localStorage.clear();
    localStorage.setItem(
      'bingo.round',
      JSON.stringify({ round: 1, drawn, winners: [], pattern: 0, ready: true }),
    );
  }, first.slice(0, 5).map(Number));
  await page.reload();
  await page.getByRole('button', { name: 'Conferir cartela' }).click();
  await page.getByLabel('Série impressa').selectOption('manual');
  await page.getByLabel('Código de 9 dígitos').fill(code);
  await page.getByLabel('ID da cartela').fill('1');
  await page.getByRole('button', { name: 'Verificar cartela' }).click();
  await expect(page.getByText('Você tem sorte!')).toBeVisible();
  await expect(page.locator('dialog')).toContainText(code);
});
