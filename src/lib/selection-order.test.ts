import { describe, it, expect } from 'vitest';
import { seededShuffle, duelPairs, pairKey } from './selection-order';

describe('selection order', () => {
  it('gives the same order for the same investor and week', () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    expect(seededShuffle(ids, 'Test:42')).toEqual(seededShuffle(ids, 'Test:42'));
    expect(seededShuffle(ids, 'Test:42').sort()).toEqual(ids);
  });
  it('caps duels at 10 distinct pairs and never repeats a played pair', () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const pairs = duelPairs(ids, 's');
    expect(pairs).toHaveLength(10);
    expect(new Set(pairs.map(([x, y]) => pairKey(x, y))).size).toBe(10);
    const done = pairs.slice(0, 3).map(([x, y]) => pairKey(x, y));
    const rest = duelPairs(ids, 's', done);
    expect(rest).toHaveLength(7);
    expect(rest.some(([x, y]) => done.includes(pairKey(x, y)))).toBe(false);
  });
});
