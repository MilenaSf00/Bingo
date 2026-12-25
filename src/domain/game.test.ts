import { expect, it } from 'vitest';
import {
  balls,
  card,
  patterns,
  pickPattern,
  missing,
  shuffle,
  range,
  letterOf,
} from './game';
it.each([15, 20, 40, 80, 100, 400])(
  'equilibra a frequência em %i cartelas',
  (total) => {
    const counts = Array<number>(76).fill(0);
    for (const i of range(total)) {
      for (const n of card(i + 1)) counts[n]++;
      for (let column = 0; column < 5; column++) {
        const start = column * 15 + 1;
        const values = counts.slice(start, start + 15);
        expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(
          1,
        );
      }
    }
  },
);
it('limita a diferença a duas ocorrências para lotes fora do início de bloco', () => {
  for (const start of [2, 7, 14, 31, 999900]) {
    const counts = Array<number>(76).fill(0);
    for (const i of range(100)) {
      for (const n of card(start + i)) counts[n]++;
      for (let j = 1; j <= 61; j += 15) {
        const values = counts.slice(j, j + 15);
        expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(
          2,
        );
      }
    }
  }
});
it('preserva o ID 1 das duas séries e confere a cartela correta', () => {
  expect(card(1, 'original')).toEqual([
    12, 28, 31, 55, 64, 3, 20, 32, 49, 71, 14, 25, 0, 53, 63, 8, 18, 42, 58, 68,
    2, 22, 38, 50, 74,
  ]);
  expect(card(1)).toEqual([
    5, 19, 39, 52, 69, 8, 20, 38, 58, 70, 13, 29, 0, 48, 71, 14, 17, 32, 60, 62,
    12, 28, 41, 57, 64,
  ]);
  const drawn = [12, 28, 31, 55, 64];
  expect(missing(1, patterns[0], drawn, 'original')).toBe(0);
  expect(missing(1, patterns[0], drawn)).toBeGreaterThan(0);
});
it('esgota as 75 bolas sem alterar o globo', () => {
  const order = shuffle(balls, () => 0);
  expect(order[0]).toBe(2);
  expect(order.sort((a, b) => a - b)).toEqual(balls);
  expect(new Set(order).size).toBe(75);
});
it('reproduz cartelas válidas', () => {
  for (const id of [...range(100).map((i) => i + 1), 999999]) {
    const c = card(id);
    expect(c).toEqual(card(id));
    expect(c[12]).toBe(0);
    expect(new Set(c).size).toBe(25);
    c.forEach((n, i) => {
      if (i !== 12) expect(letterOf(n)).toBe('BINGO'[i % 5]);
    });
  }
  expect(() => card(0)).toThrow();
  expect(card(1)).not.toEqual(card(2));
});
it('filtra níveis', () => {
  expect(pickPattern(['Médio'], () => 0).name).toBe('Quatro cantos');
  expect(pickPattern(['Difícil'], () => 0.999).name).toBe('Cartela cheia');
  expect(() => pickPattern([], Math.random)).toThrow();
});
it.each(patterns)('$name exige todas as casas de uma forma', (p) => {
  const c = card(42);
  for (const form of p.forms) {
    const drawn = form.map((i) => c[i]).filter(Boolean);
    expect(missing(42, p, drawn)).toBe(0);
    for (const n of drawn)
      expect(
        missing(
          42,
          p,
          drawn.filter((x) => x !== n),
        ),
      ).toBe(1);
  }
});
it('conta a casa livre e escolhe a forma mais próxima', () => {
  expect(missing(1, patterns[0], [])).toBe(4);
  expect(missing(1, patterns[8], [])).toBe(24);
});

it('reproduz e confere o lote pela série, mantendo o equilíbrio', () => {
  const code = 123456789;
  const counts = Array<number>(76).fill(0);
  for (const id of range(400).map((i) => i + 1)) {
    const ticket = card(id, code);
    expect(ticket).toEqual(card(id, code));
    expect(ticket).not.toEqual(card(id, code + 1));
    expect(new Set(ticket).size).toBe(25);
    expect(ticket[12]).toBe(0);
    expect(missing(id, patterns[0], ticket.slice(0, 5), code)).toBe(0);
    for (const n of ticket) counts[n]++;
  }
  for (let i = 1; i <= 61; i += 15) {
    const col = counts.slice(i, i + 15);
    expect(Math.max(...col) - Math.min(...col)).toBeLessThanOrEqual(1);
  }
});
