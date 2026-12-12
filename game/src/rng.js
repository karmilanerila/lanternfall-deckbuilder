// Seeded random number generator: the same seed always deals the same run.
// xorshift32 core; string seeds are folded in with FNV-1a hashing.
export function hashSeedText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed) {
  let state = (typeof seed === 'string' ? hashSeedText(seed) : seed >>> 0) || 1;
  function nextFloat() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  }
  return {
    next: nextFloat,
    int(min, max) {
      return min + Math.floor(nextFloat() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(nextFloat() * list.length)];
    },
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    chance(p) {
      return nextFloat() < p;
    },
  };
}
