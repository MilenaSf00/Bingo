import { expect, it } from 'vitest';
import { patterns } from './domain/game';
import lines from './lines.json';

it('anuncia o nome correto de cada padrão antes da primeira bola', () => {
  patterns.forEach(({ name }, index) => {
    expect(lines[78 + index]).toContain(name);
    expect(lines[78 + index]).toContain('Todos estão prontos? Vamos sortear!');
  });
});
