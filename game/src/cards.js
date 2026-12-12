// Card, relic, potion and enemy definitions for Lanternfall.
// Every card you play feeds the Ember meter; Ember cards spend or scale with it.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

export const CARDS = [
  { id: 'cinder-jab', name: 'Cinder Jab', cost: 1, type: 'attack', rarity: 'starter', icon: '🔥', dmg: 6, desc: 'Deal 6 damage.', up: { dmg: 9, desc: 'Deal 9 damage.' } },
  { id: 'ashen-guard', name: 'Ashen Guard', cost: 1, type: 'skill', rarity: 'starter', icon: '🛡️', block: 5, desc: 'Gain 5 Block.', up: { block: 8, desc: 'Gain 8 Block.' } },
  { id: 'kindle', name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', icon: '✨', draw: 1, ember: 1, desc: 'Draw 1 card. Gain 1 Ember.', up: { draw: 2, desc: 'Draw 2 cards. Gain 1 Ember.' } },
  { id: 'flare-lance', name: 'Flare Lance', cost: 2, type: 'attack', rarity: 'starter', icon: '🗡️', dmg: 11, desc: 'Deal 11 damage.', up: { dmg: 15, desc: 'Deal 15 damage.' } },
  { id: 'twin-sparks', name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', icon: '⚡', dmg: 4, hits: 2, desc: 'Deal 4 damage twice.', up: { dmg: 6, desc: 'Deal 6 damage twice.' } },
  { id: 'soot-veil', name: 'Soot Veil', cost: 1, type: 'skill', rarity: 'common', icon: '🌫️', block: 7, weak: 1, desc: 'Gain 7 Block. Apply 1 Weak.', up: { block: 10, weak: 2, desc: 'Gain 10 Block. Apply 2 Weak.' } },
  { id: 'oil-slick', name: 'Oil Slick', cost: 1, type: 'skill', rarity: 'common', icon: '🫙', vuln: 2, desc: 'Apply 2 Vulnerable.', up: { vuln: 3, desc: 'Apply 3 Vulnerable.' } },
  { id: 'ember-toss', name: 'Ember Toss', cost: 1, type: 'attack', rarity: 'common', icon: '☄️', dmg: 5, burn: 2, desc: 'Deal 5 damage. Apply 2 Burn.', up: { dmg: 7, burn: 3, desc: 'Deal 7 damage. Apply 3 Burn.' } },
  { id: 'lantern-swing', name: 'Lantern Swing', cost: 1, type: 'attack', rarity: 'common', icon: '🏮', dmg: 7, ember: 1, desc: 'Deal 7 damage. Gain 1 Ember.', up: { dmg: 10, desc: 'Deal 10 damage. Gain 1 Ember.' } },
  { id: 'wax-wall', name: 'Wax Wall', cost: 2, type: 'skill', rarity: 'common', icon: '🧱', block: 13, desc: 'Gain 13 Block.', up: { block: 17, desc: 'Gain 17 Block.' } },
  { id: 'breath-of-coals', name: 'Breath of Coals', cost: 1, type: 'skill', rarity: 'common', icon: '🌬️', draw: 2, desc: 'Draw 2 cards.', up: { draw: 3, desc: 'Draw 3 cards.' } },
  { id: 'stoke', name: 'Stoke the Wick', cost: 0, type: 'skill', rarity: 'uncommon', icon: '🕯️', ember: 3, exhaust: true, desc: 'Gain 3 Ember. Exhaust.', up: { ember: 4, desc: 'Gain 4 Ember. Exhaust.' } },
  { id: 'emberfall', name: 'Emberfall', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🌋', dmg: 8, emberScale: 2, desc: 'Deal 8 damage, +2 per Ember. Spend all Ember.', up: { dmg: 11, emberScale: 3, desc: 'Deal 11 damage, +3 per Ember. Spend all Ember.' } },
  { id: 'glass-dagger', name: 'Glass Dagger', cost: 0, type: 'attack', rarity: 'uncommon', icon: '🔪', dmg: 5, desc: 'Deal 5 damage.', up: { dmg: 8, desc: 'Deal 8 damage.' } },
  { id: 'fogcutter', name: 'Fogcutter', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🌁', dmg: 9, weak: 1, desc: 'Deal 9 damage. Apply 1 Weak.', up: { dmg: 12, weak: 2, desc: 'Deal 12 damage. Apply 2 Weak.' } },
  { id: 'second-dawn', name: 'Second Dawn', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🌅', energy: 1, draw: 1, exhaust: true, desc: 'Gain 1 Energy. Draw 1. Exhaust.', up: { energy: 2, desc: 'Gain 2 Energy. Draw 1. Exhaust.' } },
  { id: 'iron-wick', name: 'Iron Wick', cost: 1, type: 'power', rarity: 'uncommon', icon: '⚙️', str: 2, desc: 'Gain 2 Strength.', up: { str: 3, desc: 'Gain 3 Strength.' } },
  { id: 'keeper-stance', name: "Keeper's Stance", cost: 1, type: 'power', rarity: 'uncommon', icon: '🧍', blockPerTurn: 3, desc: 'Gain 3 Block each turn.', up: { blockPerTurn: 5, desc: 'Gain 5 Block each turn.' } },
  { id: 'pyre-pact', name: 'Pyre Pact', cost: 0, type: 'skill', rarity: 'rare', icon: '📜', selfDmg: 3, energy: 2, draw: 2, exhaust: true, desc: 'Lose 3 HP. Gain 2 Energy, draw 2. Exhaust.', up: { selfDmg: 2, draw: 3, desc: 'Lose 2 HP. Gain 2 Energy, draw 3. Exhaust.' } },
  { id: 'sun-in-a-jar', name: 'Sun in a Jar', cost: 2, type: 'power', rarity: 'rare', icon: '☀️', emberPerTurn: 2, drawPerTurn: 1, desc: 'Each turn: +2 Ember, draw 1 extra.', up: { cost: 1, desc: 'Each turn: +2 Ember, draw 1 extra.' } },
  { id: 'cathedral-bell', name: 'Cathedral Bell', cost: 2, type: 'attack', rarity: 'rare', icon: '🔔', dmg: 14, vuln: 2, desc: 'Deal 14 damage. Apply 2 Vulnerable.', up: { dmg: 19, desc: 'Deal 19 damage. Apply 2 Vulnerable.' } },
  { id: 'all-the-lanterns', name: 'All the Lanterns', cost: 3, type: 'attack', rarity: 'rare', icon: '🎆', dmg: 10, hits: 3, desc: 'Deal 10 damage 3 times.', up: { dmg: 13, desc: 'Deal 13 damage 3 times.' } },
  { id: 'moth-swarm', name: 'Moth Swarm', cost: 1, type: 'attack', rarity: 'rare', icon: '🦋', dmg: 3, hits: 4, desc: 'Deal 3 damage 4 times.', up: { dmg: 4, desc: 'Deal 4 damage 4 times.' } },
  { id: 'last-light', name: 'Last Light', cost: 2, type: 'skill', rarity: 'rare', icon: '💡', block: 10, heal: 6, exhaust: true, desc: 'Gain 10 Block. Heal 6. Exhaust.', up: { block: 14, heal: 9, desc: 'Gain 14 Block. Heal 9. Exhaust.' } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function cardView(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.upgraded) return { ...base, upgraded: false };
  return { ...base, ...base.up, name: base.name + '+', upgraded: true };
}

export const STARTER_DECK = [
  'cinder-jab', 'cinder-jab', 'cinder-jab', 'cinder-jab',
  'ashen-guard', 'ashen-guard', 'ashen-guard', 'ashen-guard',
  'kindle', 'flare-lance',
];

export const RELICS = [
  { id: 'brass-key', name: 'Brass Keeper Key', icon: '🗝️', desc: 'Start each combat with 2 Ember.' },
  { id: 'salt-locket', name: 'Salt Locket', icon: '🧂', desc: '+12 Max HP. Heal 12 now.' },
  { id: 'tide-compass', name: 'Tide Compass', icon: '🧭', desc: 'Draw 1 extra card on turn 1.' },
  { id: 'ember-heart', name: 'Ember Heart', icon: '❤️‍🔥', desc: 'Gain 1 Energy on turn 1.' },
  { id: 'wax-boots', name: 'Wax Boots', icon: '🥾', desc: 'Start each combat with 6 Block.' },
  { id: 'gilded-wick', name: 'Gilded Wick', icon: '✂️', desc: 'Gain 25% more gold.' },
  { id: 'moth-charm', name: 'Moth Charm', icon: '🦋', desc: 'Heal 4 HP after each combat.' },
  { id: 'iron-bell', name: 'Iron Bell', icon: '🔔', desc: 'Start each combat with 1 Strength.' },
];

export const POTIONS = [
  { id: 'flare-flask', name: 'Flare Flask', icon: '🧪', desc: 'Deal 12 damage to all enemies.' },
  { id: 'ward-tonic', name: 'Ward Tonic', icon: '🍶', desc: 'Gain 12 Block.' },
  { id: 'dawn-draught', name: 'Dawn Draught', icon: '🌞', desc: 'Gain 2 Energy and draw 2.' },
];

// Intent kinds: attack, multi, block, buff, debuff, charge (telegraphed big hit next)
export const ENEMIES = [
  { id: 'fog-pup', name: 'Fog Pup', icon: '🐺', hp: [24, 30], pattern: [{ kind: 'attack', n: 6 }, { kind: 'attack', n: 8 }, { kind: 'block', n: 6 }] },
  { id: 'brine-husk', name: 'Brine Husk', icon: '🦀', hp: [34, 42], pattern: [{ kind: 'block', n: 8 }, { kind: 'attack', n: 9 }, { kind: 'attack', n: 11 }] },
  { id: 'candle-thief', name: 'Candle Thief', icon: '🦝', hp: [28, 34], pattern: [{ kind: 'debuff', n: 1 }, { kind: 'attack', n: 7 }, { kind: 'multi', n: 3, hits: 2 }] },
  { id: 'drowned-cantor', name: 'Drowned Cantor', icon: '🎭', hp: [40, 48], pattern: [{ kind: 'buff', n: 2 }, { kind: 'attack', n: 10 }, { kind: 'debuff', n: 2 }] },
  { id: 'glass-eel', name: 'Glass Eel', icon: '🐍', hp: [30, 38], pattern: [{ kind: 'multi', n: 4, hits: 3 }, { kind: 'attack', n: 8 }, { kind: 'block', n: 7 }] },
  { id: 'ash-revenant', name: 'Ash Revenant', icon: '👻', hp: [46, 56], pattern: [{ kind: 'attack', n: 12 }, { kind: 'charge', n: 0 }, { kind: 'attack', n: 18 }] },
  { id: 'lantern-warden', name: 'Lantern Warden', icon: '🗿', elite: true, hp: [78, 88], pattern: [{ kind: 'attack', n: 13 }, { kind: 'block', n: 12 }, { kind: 'multi', n: 5, hits: 3 }, { kind: 'buff', n: 2 }] },
  { id: 'mother-of-fog', name: 'Mother of Fog', icon: '🌚', boss: true, hp: [150, 150], pattern: [{ kind: 'debuff', n: 2 }, { kind: 'attack', n: 15 }, { kind: 'multi', n: 6, hits: 3 }, { kind: 'charge', n: 0 }, { kind: 'attack', n: 24 }, { kind: 'block', n: 16 }] },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export function rewardPool(rarityRoll) {
  if (rarityRoll < 0.08) return CARDS.filter((c) => c.rarity === 'rare');
  if (rarityRoll < 0.42) return CARDS.filter((c) => c.rarity === 'uncommon');
  return CARDS.filter((c) => c.rarity === 'common');
}
