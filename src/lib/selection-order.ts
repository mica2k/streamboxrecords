/** Deterministic per-investor ordering and duel pairing for the weekly selection. */

const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

/** mulberry32 PRNG seeded from a string. */
export const seededRandom = (seed: string) => {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Same seed always yields the same order. */
export const seededShuffle = <T,>(items: T[], seed: string): T[] => {
  const out = [...items];
  const rand = seededRandom(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export const MAX_DUELS = 10;
export const pairKey = (a: string, b: string) => [a, b].sort().join('|');

/** Up to MAX_DUELS distinct random pairs, excluding pairs already played. */
export const duelPairs = (ids: string[], seed: string, done: string[] = []): [string, string][] => {
  const all: [string, string][] = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) all.push([ids[i], ids[j]]);
  const played = new Set(done);
  const left = Math.max(0, MAX_DUELS - played.size);
  return seededShuffle(all, `${seed}:duels`).filter(([a, b]) => !played.has(pairKey(a, b))).slice(0, left);
};
