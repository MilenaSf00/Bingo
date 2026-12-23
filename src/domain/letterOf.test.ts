import { it, expect } from 'vitest';
import { letterOf } from './game';
it('inclui os dois limites de cada letra', () => {
  expect([1, 15, 16, 30, 31, 45, 46, 60, 61, 75].map(letterOf).join('')).toBe(
    'BBIINNGGOO',
  );
  for (const n of [0, 76, 1.5]) expect(() => letterOf(n)).toThrow();
});
