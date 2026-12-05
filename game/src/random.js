// A tiny seeded random generator (mulberry32) and a shuffle that uses it.
// The game is fully deterministic for a given seed: the same seed always deals the
// same ten rounds in the same order, so a screenshot can be reproduced exactly.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle that returns a new array and never mutates its input.
export function shuffled(items, rand) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Draw `count` items from `pool` without replacement, using the seeded shuffle.
export function draw(pool, count, rand) {
  return shuffled(pool, rand).slice(0, count);
}
