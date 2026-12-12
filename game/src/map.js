// Branching lantern-road map: 8 floors of rooms ending in the boss floor.
export const NODE_META = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '💀', label: 'Elite' },
  shop: { icon: '🛒', label: 'Shop' },
  rest: { icon: '🏕️', label: 'Rest' },
  event: { icon: '❓', label: 'Event' },
  treasure: { icon: '💎', label: 'Treasure' },
  boss: { icon: '🌚', label: 'BOSS' },
  start: { icon: '🏮', label: 'Start' },
};

export const FLOORS = 9;

function nodeTypeFor(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === 4) return rng.chance(0.5) ? 'treasure' : 'event';
  if (floor === 8) return 'rest';
  const roll = rng.next();
  if (roll < 0.46) return 'battle';
  if (roll < 0.60) return 'elite';
  if (roll < 0.72) return 'event';
  if (roll < 0.84) return 'shop';
  if (roll < 0.94) return 'rest';
  return 'treasure';
}

export function generateMap(rng) {
  const floors = [];
  floors.push([{ id: 'f0n0', floor: 0, col: 1.5, type: 'start', next: [] }]);
  for (let floor = 1; floor < FLOORS; floor++) {
    const count = floor === FLOORS - 1 ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const col = count === 1 ? 1.5 : (i * 3) / (count - 1);
      nodes.push({
        id: `f${floor}n${i}`,
        floor,
        col,
        type: floor === FLOORS - 1 ? 'boss' : nodeTypeFor(rng, floor),
        next: [],
      });
    }
    floors.push(nodes);
  }
  // Connect each node to 1-2 nearest nodes on the next floor; guarantee every
  // next-floor node has at least one incoming edge so the boss is reachable.
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const here = floors[floor];
    const above = floors[floor + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
    for (const node of here) node.next = [...new Set(node.next)];
  }
  const byId = {};
  for (const row of floors) for (const node of row) byId[node.id] = node;
  return { floors, byId };
}

export function bossReachable(map) {
  const seen = new Set(['f0n0']);
  const queue = ['f0n0'];
  while (queue.length) {
    const node = map.byId[queue.shift()];
    for (const id of node.next) {
      if (!seen.has(id)) {
        seen.add(id);
        queue.push(id);
      }
    }
  }
  return [...seen].some((id) => map.byId[id].type === 'boss');
}
