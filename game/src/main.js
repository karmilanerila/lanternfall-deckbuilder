// Lanternfall boot, input and screen flow. ?seed= fixes a run; ?shot= stages screenshots.
import { CARDS, POTIONS, RELICS, cardView, rewardPool } from './cards.js';
import {
  newRun, startCombat, encounterFor, playCard, endTurn, usePotion,
  rollReward, gainRelic, unownedRelics, makeCardInstance, livingEnemies,
} from './combat.js';
import * as view from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || String(Math.floor(Math.random() * 900000 + 100000));
let run = newRun(seed);
let selectedUid = null;
let deckReturnScreen = 'map';

const stage = document.getElementById('stage');
const handbar = document.getElementById('handbar');
const topbar = document.getElementById('topbar');
const toast = document.getElementById('toast');

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function render() {
  topbar.innerHTML = view.topbarHtml(run, isMuted());
  const screens = {
    title: () => view.titleHtml(['emberfall', 'sun-in-a-jar', 'cathedral-bell'].map((id) => makeCardInstance(id))),
    map: () => view.mapHtml(run),
    combat: () => view.combatHtml(run, selectedUid),
    reward: () => view.rewardHtml(run),
    shop: () => view.shopHtml(run),
    rest: () => view.restHtml(run),
    event: () => view.eventHtml(run),
    treasure: () => view.treasureHtml(run),
    deck: () => view.deckHtml(run, 'view'),
    'deck-remove': () => view.deckHtml(run, 'remove'),
    victory: () => view.endHtml(run, true),
    defeat: () => view.endHtml(run, false),
  };
  stage.innerHTML = (screens[run.screen] || screens.title)();
  handbar.innerHTML = view.handHtml(run, selectedUid);
}

function goToMap() {
  run.screen = 'map';
  selectedUid = null;
  render();
}

function afterCombat() {
  const c = run.combat;
  if (!c.won) {
    run.screen = 'defeat';
    sfx.lose();
    render();
    return;
  }
  if (c.nodeType === 'boss') {
    run.screen = 'victory';
    sfx.win();
    render();
    return;
  }
  run.reward = rollReward(run, c.nodeType);
  if (c.nodeType === 'elite') {
    const pool = unownedRelics(run);
    if (pool.length) run.reward.relic = run.rng.pick(pool);
  }
  run.gold += run.reward.gold;
  if (run.reward.relic) gainRelic(run, run.reward.relic);
  run.screen = 'reward';
  sfx.reward();
  render();
}

function enterNode(nodeId) {
  const node = run.map.byId[nodeId];
  run.position = nodeId;
  run.floor = node.floor;
  if (!run.visited.includes(nodeId)) run.visited.push(nodeId);
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, encounterFor(run, node.type), node.type);
    run.screen = 'combat';
  } else if (node.type === 'shop') {
    run.shop = makeShop();
    run.screen = 'shop';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'treasure') {
    const pool = unownedRelics(run);
    run.treasureRelic = pool.length ? run.rng.pick(pool) : null;
    run.treasureGold = run.rng.int(35, 60);
    run.screen = 'treasure';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
  }
  render();
}

function makeShop() {
  const cards = [];
  const seen = new Set();
  while (cards.length < 3) {
    const card = run.rng.pick(rewardPool(run.rng.next()));
    if (!seen.has(card.id)) {
      seen.add(card.id);
      cards.push({ id: card.id, price: card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 95 : 55, sold: false });
    }
  }
  const pool = unownedRelics(run);
  const relic = pool.length ? { id: run.rng.pick(pool), price: 160, sold: false } : null;
  return { cards, relic };
}

const EVENTS = [
  {
    icon: '🚣', title: 'The Ferryman of Bells',
    text: 'A boatman with no reflection offers a shortcut through the fog. "One memory, keeper. Or coin, if you still trust coin."',
    choices: [
      { label: '🪙 Pay 40 gold — gain a relic', apply(r) { if (r.gold >= 40) { r.gold -= 40; const p = unownedRelics(r); if (p.length) gainRelic(r, r.rng.pick(p)); return 'He rings a bell under the water. Something rises.'; } return 'He shakes his head at your empty purse.'; } },
      { label: '❤️ Give a memory — lose 8 HP, upgrade 2 cards', apply(r) { r.hp -= 8; upgradeRandom(r); upgradeRandom(r); return 'You forget a face. Your hands remember the work.'; } },
      { label: '🚶 Walk the long road', apply() { return 'The fog closes behind his boat like a curtain.'; } },
    ],
  },
  {
    icon: '🕯️', title: 'A Shrine of Stubborn Candles',
    text: 'Hundreds of candles burn underwater, none of them drowning. One flame leans toward you, asking.',
    choices: [
      { label: '🔥 Feed it a card — remove a card, heal 10', apply(r) { const i = r.rng.int(0, r.deck.length - 1); r.deck.splice(i, 1); r.hp = Math.min(r.maxHp, r.hp + 10); return 'The flame eats the card and bows.'; } },
      { label: '🙏 Pray — gain 60 gold', apply(r) { r.gold += 60; return 'Coins surface around the shrine, warm as skin.'; } },
      { label: '🌫️ Leave it burning', apply() { return 'Some lights are not yours to carry.'; } },
    ],
  },
  {
    icon: '🦋', title: 'The Moth Parliament',
    text: 'A thousand moths arrange themselves into a question mark. They want a story with a bright ending.',
    choices: [
      { label: '📖 Tell of dawn — gain a rare card', apply(r) { const rares = CARDS.filter((c) => c.rarity === 'rare'); r.deck.push(makeCardInstance(r.rng.pick(rares).id)); return 'The moths applaud with their wings and leave a gift.'; } },
      { label: '🧪 Trade stories — gain 2 potions', apply(r) { r.potions.push(r.rng.pick(POTIONS).id); if (r.potions.length < 3) r.potions.push(r.rng.pick(POTIONS).id); return 'They bottle the bright parts for you.'; } },
    ],
  },
];

function upgradeRandom(r) {
  const plain = r.deck.filter((c) => !c.upgraded);
  if (plain.length) r.rng.pick(plain).upgraded = true;
}

function needsTarget(card) {
  return Boolean(card.dmg || card.weak || card.vuln || card.burn);
}

function attemptPlay(uid, targetSlot = null) {
  const c = run.combat;
  const instance = c.hand.find((card) => card.uid === uid);
  if (!instance) return;
  const card = cardView(instance);
  if (card.cost > c.energy) {
    showToast(`⚡ Not enough energy for ${card.name} (cost ${card.cost})`);
    return;
  }
  const living = livingEnemies(run);
  if (needsTarget(card) && living.length > 1 && targetSlot === null) {
    selectedUid = uid;
    showToast(`🎯 Choose a target for ${card.name}`);
    render();
    return;
  }
  const result = playCard(run, uid, targetSlot ?? (living[0] ? living[0].slot : 0));
  selectedUid = null;
  if (result.ok) {
    if (card.dmg) sfx.hit(); else if (card.block) sfx.block(); else sfx.playCard();
  }
  if (run.combat.over) afterCombat();
  else render();
}

const ACTIONS = {
  'noop': () => {},
  'start-run': () => { run = newRun(seed); run.screen = 'map'; sfx.click(); render(); },
  'enter-node': (el) => enterNode(el.dataset.id),
  'play-card': (el) => attemptPlay(Number(el.dataset.uid)),
  'target-enemy': (el) => { if (selectedUid !== null) attemptPlay(selectedUid, Number(el.dataset.slot)); },
  'end-turn': () => {
    endTurn(run);
    selectedUid = null;
    sfx.hurt();
    if (run.combat.over) afterCombat();
    else render();
  },
  'use-potion': (el) => {
    usePotion(run, Number(el.dataset.index));
    sfx.reward();
    if (run.combat.over) afterCombat();
    else render();
  },
  'take-reward-card': (el) => {
    run.deck.push(makeCardInstance(el.dataset.id));
    showToast(`🂠 ${cardView({ id: el.dataset.id }).name} added to your deck`);
    goToMap();
  },
  'skip-reward': () => goToMap(),
  'buy-card': (el) => {
    const item = run.shop.cards.find((c) => c.id === el.dataset.id && !c.sold);
    if (!item) return;
    if (run.gold < item.price) { showToast('🪙 Not enough gold'); return; }
    run.gold -= item.price;
    item.sold = true;
    run.deck.push(makeCardInstance(item.id));
    sfx.reward();
    render();
  },
  'buy-relic': () => {
    const item = run.shop.relic;
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      gainRelic(run, item.id);
      sfx.reward();
      render();
    }
  },
  'buy-potion': () => {
    if (run.gold >= 40 && run.potions.length < 3) {
      run.gold -= 40;
      run.potions.push(run.rng.pick(POTIONS).id);
      render();
    }
  },
  'remove-card': () => {
    if (run.gold >= 60) {
      run.gold -= 60;
      deckReturnScreen = 'shop';
      run.screen = 'deck-remove';
      render();
    }
  },
  'confirm-remove': (el) => {
    const uid = Number(el.dataset.uid);
    run.deck = run.deck.filter((c) => c.uid !== uid);
    run.screen = deckReturnScreen;
    render();
  },
  'leave-shop': () => goToMap(),
  'rest-heal': () => {
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
    sfx.reward();
    goToMap();
  },
  'rest-upgrade': () => { upgradeRandom(run); sfx.reward(); goToMap(); },
  'event-choice': (el) => {
    const message = run.event.choices[Number(el.dataset.index)].apply(run);
    showToast(message);
    if (run.hp <= 0) { run.hp = 0; run.screen = 'defeat'; render(); return; }
    goToMap();
  },
  'take-treasure': () => {
    if (run.treasureRelic) gainRelic(run, run.treasureRelic);
    run.gold += run.treasureGold;
    sfx.reward();
    goToMap();
  },
  'show-map': () => {
    if (run.screen === 'combat') { showToast('⚔️ Finish the fight first — the road waits.'); return; }
    if (run.screen !== 'title') goToMap();
  },
  'show-deck': () => {
    if (run.screen === 'title') return;
    deckReturnScreen = run.screen === 'deck-remove' ? deckReturnScreen : run.screen;
    run.screen = 'deck';
    render();
  },
  'close-deck': () => { run.screen = deckReturnScreen; render(); },
  'toggle-mute': () => { setMuted(!isMuted()); render(); },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el && ACTIONS[el.dataset.action]) ACTIONS[el.dataset.action](el);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (run.screen === 'combat') {
    if (key >= '1' && key <= '5') {
      const instance = run.combat.hand[Number(key) - 1];
      const first = livingEnemies(run)[0];
      // Keyboard play targets the first living enemy, so keys alone can fight.
      if (instance) attemptPlay(instance.uid, first ? first.slot : 0);
    } else if (key === 'e') ACTIONS['end-turn']();
  }
  if (key === 'm') ACTIONS['show-map']();
});

// ---------- deterministic screenshot staging (?shot=combat|map|reward|boss) ----------
function enrichDeck() {
  for (const id of ['twin-sparks', 'ember-toss', 'soot-veil', 'lantern-swing', 'iron-wick', 'emberfall']) {
    run.deck.push(makeCardInstance(id));
  }
  run.deck[0].upgraded = true;
}

function stageShot(name) {
  enrichDeck();
  run.hp = 58;
  run.gold = 187;
  gainRelic(run, 'brass-key');
  gainRelic(run, 'moth-charm');
  if (name === 'map') {
    let node = run.map.byId[run.position];
    for (let step = 0; step < 4; step++) {
      node = run.map.byId[node.next[0]];
      run.visited.push(node.id);
    }
    run.position = node.id;
    run.floor = node.floor;
    run.screen = 'map';
  } else if (name === 'reward') {
    run.floor = 5;
    run.reward = { cards: ['all-the-lanterns', 'sun-in-a-jar', 'moth-swarm'], gold: 58, relic: 'ember-heart' };
    run.screen = 'reward';
  } else if (name === 'boss') {
    run.floor = 8;
    gainRelic(run, 'iron-bell');
    run.hp = 44;
    startCombat(run, ['mother-of-fog'], 'boss');
    const c = run.combat;
    c.enemies[0].hp = 96;
    c.enemies[0].intentIndex = 4; // telegraphed 24-damage slam
    c.enemies[0].burn = 3;
    c.enemies[0].vuln = 2;
    c.hand = ['emberfall', 'iron-wick', 'wax-wall', 'twin-sparks', 'kindle'].map((id) => makeCardInstance(id));
    c.hand[0].upgraded = true;
    c.energy = 3;
    c.ember = 7;
    c.block = 8;
    c.turn = 6;
    run.screen = 'combat';
  } else {
    run.floor = 3;
    startCombat(run, ['drowned-cantor', 'glass-eel'], 'battle');
    const c = run.combat;
    c.enemies[0].intentIndex = 1; // Attack 10
    c.enemies[0].hp = 31;
    c.enemies[0].burn = 2;
    c.enemies[1].intentIndex = 0; // Attack 4x3
    c.enemies[1].vuln = 2;
    c.hand = ['emberfall', 'lantern-swing', 'ashen-guard', 'twin-sparks', 'kindle'].map((id) => makeCardInstance(id));
    c.energy = 2;
    c.ember = 4;
    c.block = 5;
    c.turn = 3;
    c.floaters = [{ target: 0, text: '-14', kind: 'dmg' }];
    run.screen = 'combat';
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot); // staged, seeded scenes for the entry screenshots
render();
window.__lanternfall = { get run() { return run; }, RELICS };
