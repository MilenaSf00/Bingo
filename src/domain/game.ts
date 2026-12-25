export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const letters = 'BINGO';
export function letterOf(n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 75)
    throw new RangeError('Número inválido');
  return letters[Math.floor((n - 1) / 15)];
}
export const label = (n: number) => letterOf(n) + '-' + n;
export const balls = range(75).map((i) => i + 1);
export function shuffle<T>(items: T[], random: () => number) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export const validId = (id: number) =>
  Number.isInteger(id) && id >= 1 && id <= 999999;
export type Series = 'original' | 'E' | number;
export function seriesLabel(series: Series = 'original') {
  return series === 'original' ? 'Sem série' : 'Série ' + series;
}
export function newSeries(used: number[]) {
  let code: number;
  do {
    code =
      100000000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000000);
  } while (used.includes(code));
  return code;
}

// Mantém a sequência das cartelas já impressas sem indicação de série.
function originalCard(id: number) {
  if (!validId(id)) throw new RangeError('ID inválido');
  let seed = id;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const columns = range(5).map((i) =>
    shuffle(balls.slice(i * 15, i * 15 + 15), random),
  );
  return range(25).map((i) =>
    i === 12 ? 0 : columns[i % 5][Math.floor(i / 5)],
  );
}

function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Cada grupo de três cartelas reparte os 15 números de uma coluna.
// Em N, quatro sequências de 15 preenchem 15 cartelas de quatro casas.
function balancedColumn(index: number, column: number, seed: number) {
  const pool = balls.slice(column * 15, column * 15 + 15);
  const center = column === 2;
  const size = center ? 4 : 5;
  const group = center ? 15 : 3;
  const random = seededRandom((Math.floor(index / group) * 5 + column) ^ seed);
  const start = (index % group) * size;
  const sequence = shuffle(pool, random);
  while (sequence.length < start + size) {
    // Uma cartela pode atravessar a fronteira entre duas sequências.
    // Adie os números já presentes nela até completar essa cartela.
    const count = sequence.length % size;
    const tail = sequence.slice(-count);
    const next = shuffle(pool, random);
    const first = next.filter((n) => !tail.includes(n)).slice(0, size - count);
    sequence.push(...first, ...next.filter((n) => !first.includes(n)));
  }
  return sequence.slice(start, start + size);
}

export function card(id: number, series: Series = 'E') {
  if (!validId(id)) throw new RangeError('ID inválido');
  if (series === 'original') return originalCard(id);
  // A série E mantém a semente anterior. Disperse códigos consecutivos.
  if (
    series !== 'E' &&
    (!Number.isInteger(series) || series < 100000000 || series > 999999999)
  )
    throw new RangeError('Série inválida');
  const seed = series === 'E' ? 0 : Math.imul(series, 0x9e3779b1);
  const columns = range(5).map((column) =>
    balancedColumn(id - 1, column, seed),
  );
  columns[2].splice(2, 0, 0);
  return range(25).map((i) => columns[i % 5][Math.floor(i / 5)]);
}
const rows = range(5).map((i) => range(5).map((j) => 5 * i + j));
const columns = range(5).map((i) => rows.map((row) => row[i]));
const diagonals = [range(5).map((i) => 6 * i), range(5).map((i) => 4 + i * 4)];
export const levels = ['Fácil', 'Médio', 'Difícil'];
function pattern(name: string, level: number, hint: string, forms: number[][]) {
  return {
    name,
    level: levels[level],
    hint,
    forms: forms.map((form) => [...new Set(form)]),
  };
}
export const patterns = [
  pattern('Linha horizontal', 0, 'Complete qualquer linha horizontal.', rows),
  pattern('Linha vertical', 0, 'Complete qualquer coluna.', columns),
  pattern('Diagonal', 0, 'Complete uma das duas diagonais.', diagonals),
  pattern('Quatro cantos', 1, 'Marque os quatro cantos.', [[0, 4, 20, 24]]),
  pattern('Letra T', 1, 'Complete o topo e a coluna central.', [
    [...rows[0], ...columns[2]],
  ]),
  pattern('Letra L', 1, 'Complete a coluna esquerda e a base.', [
    [...columns[0], ...rows[4]],
  ]),
  pattern('Letra X', 2, 'Complete as duas diagonais.', [diagonals.flat()]),
  pattern('Moldura', 2, 'Complete toda a borda.', [
    [...rows[0], ...rows[4], ...columns[0], ...columns[4]],
  ]),
  pattern('Cartela cheia', 2, 'Marque todos os números.', [range(25)]),
];
export type Pattern = (typeof patterns)[number];
export function pickPattern(active: string[], random: () => number) {
  const options = patterns.filter((p) => active.includes(p.level));
  if (!options.length) throw new RangeError('Selecione um nível');
  return options[Math.floor(random() * options.length)];
}
export function missing(
  id: number,
  pattern: Pattern,
  drawn: number[],
  series: Series = 'E',
) {
  const marked = new Set([0, ...drawn]);
  const numbers = card(id, series);
  return Math.min(
    ...pattern.forms.map(
      (form) => form.filter((i) => !marked.has(numbers[i])).length,
    ),
  );
}
