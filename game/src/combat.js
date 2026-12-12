// Pure combat engine: no DOM here, so headless tests can play whole fights.
import { CARDS, CARD_BY_ID, ENEMY_BY_ID, STARTER_DECK, cardView, rewardPool } from './cards.js';
import { generateMap } from './map.js';
import { makeRng } from './rng.js';

let uidCounter = 1;
export function makeCardInstance(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded };
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    hp: 72,
    maxHp: 72,
    gold: 99,
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [],
    potions: ['ward-tonic'],
    map: generateMap(rng),
    position: 'f0n0',
    visited: ['f0n0'],
    floor: 0,
    combatsWon: 0,
    screen: 'title',
    combat: null,
    reward: null,
    shop: null,
    log: [],
  };
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function encounterFor(run, nodeType) {
  const floor = run.floor;
  if (nodeType === 'boss') return ['mother-of-fog'];
  if (nodeType === 'elite') return ['lantern-warden'];
  const pool = floor <= 2
    ? ['fog-pup', 'candle-thief', 'brine-husk']
    : floor <= 5
      ? ['brine-husk', 'drowned-cantor', 'glass-eel', 'candle-thief']
      : ['ash-revenant', 'glass-eel', 'drowned-cantor', 'brine-husk'];
  const count = run.rng.chance(floor >= 3 ? 0.55 : 0.3) ? 2 : 1;
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(run.rng.pick(pool));
  return ids;
}

function spawnEnemy(run, id, slot) {
  const def = ENEMY_BY_ID[id];
  const hp = run.rng.int(def.hp[0], def.hp[1]) + (def.boss || def.elite ? 0 : run.floor * 2);
  return {
    slot, id, name: def.name, icon: def.icon, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, burn: 0, weak: 0, vuln: 0, str: 0,
    pattern: def.pattern, intentIndex: run.rng.int(0, def.pattern.length - 1),
  };
}

export function currentIntent(enemy) {
  return enemy.pattern[enemy.intentIndex % enemy.pattern.length];
}

export function intentLabel(enemy) {
  const intent = currentIntent(enemy);
  const str = enemy.str;
  switch (intent.kind) {
    case 'attack': return { icon: '⚔️', text: `Attack ${intent.n + str}`, kind: 'attack' };
    case 'multi': return { icon: '⚔️', text: `Attack ${intent.n + str}×${intent.hits}`, kind: 'attack' };
    case 'block': return { icon: '🛡️', text: `Block ${intent.n}`, kind: 'block' };
    case 'buff': return { icon: '💪', text: `+${intent.n} Strength`, kind: 'buff' };
    case 'debuff': return { icon: '🌀', text: `Weaken you`, kind: 'debuff' };
    case 'charge': return { icon: '☠️', text: 'CHARGING…', kind: 'charge' };
    default: return { icon: '❓', text: '???', kind: 'unknown' };
  }
}

export function startCombat(run, enemyIds, nodeType) {
  const combat = {
    nodeType,
    enemies: enemyIds.map((id, i) => spawnEnemy(run, id, i)),
    drawPile: run.rng.shuffle(run.deck),
    hand: [],
    discard: [],
    exhaust: [],
    energy: 3,
    maxEnergy: 3,
    ember: hasRelic(run, 'brass-key') ? 2 : 0,
    block: hasRelic(run, 'wax-boots') ? 6 : 0,
    str: hasRelic(run, 'iron-bell') ? 1 : 0,
    weak: 0,
    vuln: 0,
    turn: 0,
    powers: { blockPerTurn: 0, emberPerTurn: 0, drawPerTurn: 0 },
    floaters: [],
    over: false,
    won: false,
  };
  run.combat = combat;
  beginPlayerTurn(run, true);
  return combat;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  if (!first) c.block = 0;
  c.energy = c.maxEnergy + (first && hasRelic(run, 'ember-heart') ? 1 : 0);
  c.ember = Math.min(10, c.ember + c.powers.emberPerTurn);
  c.block += c.powers.blockPerTurn;
  const draw = 5 + c.powers.drawPerTurn + (first && hasRelic(run, 'tide-compass') ? 1 : 0);
  drawCards(run, draw);
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
}

export function attackDamage(base, attackerStr, attackerWeak, targetVuln) {
  let dmg = base + attackerStr;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function dealToEnemy(run, enemy, raw) {
  const c = run.combat;
  const blocked = Math.min(enemy.block, raw);
  enemy.block -= blocked;
  const dealt = raw - blocked;
  enemy.hp -= dealt;
  c.floaters.push({ target: enemy.slot, text: dealt > 0 ? `-${dealt}` : 'Blocked', kind: 'dmg' });
  return dealt;
}

function dealToPlayer(run, raw) {
  const c = run.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const dealt = raw - blocked;
  run.hp -= dealt;
  c.floaters.push({ target: 'player', text: dealt > 0 ? `-${dealt}` : 'Blocked', kind: 'hurt' });
  return dealt;
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

export function canPlay(run, instance) {
  const c = run.combat;
  return c && !c.over && cardView(instance).cost <= c.energy;
}

export function playCard(run, uid, targetSlot = 0) {
  const c = run.combat;
  const index = c.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return { ok: false, why: 'not in hand' };
  const instance = c.hand[index];
  const card = cardView(instance);
  if (card.cost > c.energy) return { ok: false, why: 'not enough energy' };
  const targets = livingEnemies(run);
  let target = targets.find((e) => e.slot === targetSlot) || targets[0];
  c.energy -= card.cost;
  c.hand.splice(index, 1);
  c.ember = Math.min(10, c.ember + 1 + (card.ember || 0));
  if (card.selfDmg) run.hp -= card.selfDmg;
  if (card.block) c.block += card.block;
  if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal);
  if (card.energy) c.energy += card.energy;
  if (card.str) c.str += card.str;
  if (card.blockPerTurn) c.powers.blockPerTurn += card.blockPerTurn;
  if (card.emberPerTurn) c.powers.emberPerTurn += card.emberPerTurn;
  if (card.drawPerTurn) c.powers.drawPerTurn += card.drawPerTurn;
  if (target && card.weak) target.weak += card.weak;
  if (target && card.vuln) target.vuln += card.vuln;
  if (target && card.burn) target.burn += card.burn;
  if (target && card.dmg) {
    let base = card.dmg;
    if (card.emberScale) {
      base += card.emberScale * c.ember;
      c.ember = 0;
    }
    const hits = card.hits || 1;
    for (let h = 0; h < hits && target.hp > 0; h++) {
      dealToEnemy(run, target, attackDamage(base, c.str, c.weak, target.vuln));
    }
  }
  if (card.draw) drawCards(run, card.draw);
  if (card.exhaust || card.type === 'power') c.exhaust.push(instance);
  else c.discard.push(instance);
  checkCombatEnd(run);
  return { ok: true, card };
}

export function usePotion(run, index) {
  const c = run.combat;
  const id = run.potions[index];
  if (!id || !c || c.over) return { ok: false };
  run.potions.splice(index, 1);
  if (id === 'flare-flask') for (const e of livingEnemies(run)) dealToEnemy(run, e, 12);
  if (id === 'ward-tonic') c.block += 12;
  if (id === 'dawn-draught') { c.energy += 2; drawCards(run, 2); }
  checkCombatEnd(run);
  return { ok: true };
}

function enemyAct(run, enemy) {
  const c = run.combat;
  if (enemy.burn > 0) {
    enemy.hp -= enemy.burn;
    c.floaters.push({ target: enemy.slot, text: `🔥-${enemy.burn}`, kind: 'burn' });
    enemy.burn -= 1;
    if (enemy.hp <= 0) return;
  }
  enemy.block = 0;
  const intent = currentIntent(enemy);
  enemy.intentIndex += 1;
  if (intent.kind === 'attack') {
    dealToPlayer(run, attackDamage(intent.n, enemy.str, enemy.weak, c.vuln));
  } else if (intent.kind === 'multi') {
    for (let h = 0; h < intent.hits; h++) {
      dealToPlayer(run, attackDamage(intent.n, enemy.str, enemy.weak, c.vuln));
    }
  } else if (intent.kind === 'block') {
    enemy.block += intent.n;
  } else if (intent.kind === 'buff') {
    enemy.str += intent.n;
  } else if (intent.kind === 'debuff') {
    c.weak += intent.n;
    c.vuln += 1;
  }
  if (enemy.weak > 0) enemy.weak -= 1;
  if (enemy.vuln > 0) enemy.vuln -= 1;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  for (const enemy of c.enemies) {
    if (enemy.hp > 0) enemyAct(run, enemy);
    if (run.hp <= 0) break;
  }
  if (!checkCombatEnd(run)) beginPlayerTurn(run);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    c.won = false;
    return true;
  }
  if (livingEnemies(run).length === 0) {
    c.over = true;
    c.won = true;
    run.combatsWon += 1;
    if (hasRelic(run, 'moth-charm')) run.hp = Math.min(run.maxHp, run.hp + 4);
    return true;
  }
  return false;
}

export function rollReward(run, nodeType) {
  const choices = [];
  const seen = new Set();
  while (choices.length < 3) {
    const pool = rewardPool(run.rng.next() - (nodeType === 'elite' || nodeType === 'boss' ? 0.25 : 0));
    const card = run.rng.pick(pool);
    if (!seen.has(card.id)) {
      seen.add(card.id);
      choices.push(card.id);
    }
  }
  // Elites pay roughly double a normal fight, which is the map's core gamble.
  let gold = nodeType === 'boss' ? 120 : nodeType === 'elite' ? run.rng.int(45, 65) : run.rng.int(18, 32);
  if (hasRelic(run, 'gilded-wick')) gold = Math.floor(gold * 1.25);
  return { cards: choices, gold, relic: null };
}

export function gainRelic(run, id) {
  if (run.relics.includes(id)) return false;
  run.relics.push(id);
  if (id === 'salt-locket') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  return true;
}

export function unownedRelics(run) {
  return ['brass-key', 'salt-locket', 'tide-compass', 'ember-heart', 'wax-boots', 'gilded-wick', 'moth-charm', 'iron-bell']
    .filter((id) => !run.relics.includes(id));
}

export { CARDS, CARD_BY_ID };
