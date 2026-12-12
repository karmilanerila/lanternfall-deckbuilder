// DOM rendering for every Lanternfall screen: title, map, combat, rewards.
import { RELICS, POTIONS, cardView } from './cards.js';
import { NODE_META } from './map.js';
import { currentIntent, intentLabel } from './combat.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export function cardHtml(instance, opts = {}) {
  const card = cardView(instance);
  const classes = ['card', card.type, card.rarity, opts.small ? 'small' : '',
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  const key = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  return `<div class="${classes}" data-action="${opts.action || 'play-card'}" data-uid="${instance.uid}" data-id="${card.id}" title="${esc(card.desc)}">
    <div class="cost">${card.cost}</div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-art">${card.icon}</div>
    <div class="card-type">${card.type} · ${card.rarity}</div>
    <div class="card-desc">${esc(card.desc)}</div>${key}
  </div>`;
}

export function topbarHtml(run, muted) {
  const relics = run.relics.map((id) => {
    const relic = RELICS.find((r) => r.id === id);
    return `<span title="${esc(relic.name)}: ${esc(relic.desc)}">${relic.icon}</span>`;
  }).join('');
  return `<span class="brand">🏮 LANTERNFALL</span>
    <span class="pill hp">❤️ ${run.hp} / ${run.maxHp}</span>
    <span class="pill gold">🪙 ${run.gold} gold</span>
    <span class="pill floor">🗺️ Act I · Floor ${run.floor} / 8</span>
    <span class="pill">🂠 Deck ${run.deck.length}</span>
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    <button class="icon-btn" data-action="show-map">🗺️ Map (M)</button>
    <button class="icon-btn" data-action="show-deck">🂠 Deck</button>
    <button class="icon-btn" data-action="toggle-mute">${muted ? '🔇 Sound' : '🔊 Sound'}</button>`;
}

export function titleHtml(sampleCards) {
  return `<div class="title-wrap">
    <div class="title-lanterns">🏮🏮🏮</div>
    <h1 class="game-title">LANTERNFALL</h1>
    <p class="tagline">The harbor drowned, the fog learned your name, and every card you burn
    lights one more room of the road home.</p>
    <p class="mechanic-line">🔥 Play cards to raise <b>Ember</b> — then spend it all on one enormous
    Emberfall. Read every enemy intent. Reach the Mother of Fog.</p>
    <button class="big-btn" data-action="start-run">▶ Light the first lantern</button>
    <div class="title-cards">${sampleCards.map((c) => cardHtml(c, { small: true, action: 'noop' })).join('')}</div>
    <p class="controls-line">Mouse: click a card, then click its target · Keys 1–5 play cards · E ends turn · M opens the map</p>
  </div>`;
}

export function mapHtml(run) {
  const { floors, byId } = run.map;
  const current = byId[run.position];
  const reachable = new Set(run.screen === 'map' ? current.next : []);
  const pos = (node) => ({
    x: 8 + (node.col / 3) * 84,
    y: 94 - (node.floor / 8) * 88,
  });
  let lines = '';
  for (const row of floors) {
    for (const node of row) {
      for (const nextId of node.next) {
        const a = pos(node);
        const b = pos(byId[nextId]);
        const walked = run.visited.includes(node.id) && run.visited.includes(nextId);
        lines += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"
          stroke="${walked ? '#ffd24d' : 'rgba(200,230,240,.45)'}" stroke-width="${walked ? 5 : 3}" stroke-dasharray="${walked ? '' : '7 6'}"/>`;
      }
    }
  }
  let nodes = '';
  for (const row of floors) {
    for (const node of row) {
      const meta = NODE_META[node.type];
      const p = pos(node);
      const classes = ['map-node',
        run.visited.includes(node.id) ? 'visited' : '',
        node.id === run.position ? 'current' : '',
        reachable.has(node.id) ? 'reachable' : '',
        node.type === 'boss' ? 'boss-node' : ''].join(' ');
      nodes += `<div class="${classes}" style="left:${p.x}%;top:${p.y}%"
        ${reachable.has(node.id) ? `data-action="enter-node" data-id="${node.id}"` : ''}
        title="${meta.label} — floor ${node.floor}">
        <div class="node-icon">${meta.icon}</div><div class="node-label">${meta.label}</div></div>`;
    }
  }
  return `<h2 class="map-title">🗺️ The Lantern Road — Act I</h2>
    <p class="map-sub">Choose a glowing room. Every road ends at the Mother of Fog on floor 8.
    HP ${run.hp}/${run.maxHp} · 🪙 ${run.gold} · Deck ${run.deck.length} cards</p>
    <div class="map-board"><svg preserveAspectRatio="none">${lines}</svg>${nodes}</div>`;
}

function statusChips(fighter, isPlayer) {
  const chips = [];
  if (fighter.block > 0) chips.push(`<span class="status-chip">🛡️ Block ${fighter.block}</span>`);
  if (fighter.str > 0) chips.push(`<span class="status-chip">💪 Strength ${fighter.str}</span>`);
  if (fighter.burn > 0) chips.push(`<span class="status-chip">🔥 Burn ${fighter.burn}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="status-chip">🌀 Weak ${fighter.weak}</span>`);
  if (fighter.vuln > 0) chips.push(`<span class="status-chip">🎯 Vulnerable ${fighter.vuln}</span>`);
  if (isPlayer && fighter.powers.blockPerTurn) chips.push(`<span class="status-chip">🧍 +${fighter.powers.blockPerTurn} Block/turn</span>`);
  if (isPlayer && fighter.powers.emberPerTurn) chips.push(`<span class="status-chip">☀️ +${fighter.powers.emberPerTurn} Ember/turn</span>`);
  return chips.join('') || '<span class="status-chip">—</span>';
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="fill" style="width:${pct}%"></div>
    <div class="hp-text">❤️ ${Math.max(0, hp)} / ${maxHp}</div></div>`;
}

export function combatHtml(run, selectedUid) {
  const c = run.combat;
  const enemies = c.enemies.map((enemy) => {
    const intent = intentLabel(enemy);
    const floaters = c.floaters.filter((f) => f.target === enemy.slot)
      .map((f) => `<div class="floater ${f.kind}">${esc(f.text)}</div>`).join('');
    return `<div class="enemy-box ${enemy.hp > 0 ? 'targetable' : 'dead'}" data-action="target-enemy" data-slot="${enemy.slot}">
      ${enemy.hp > 0 ? `<div class="intent ${intent.kind}">${intent.icon} ${esc(intent.text)}</div>` : '<div class="intent block">💀 Slain</div>'}
      <div class="enemy-art ${enemy.boss ? 'boss' : ''}">${enemy.icon}</div>
      <div class="fighter-name">${enemy.elite ? '💀 ' : ''}${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      <div class="status-row">${statusChips(enemy, false)}</div>${floaters}
    </div>`;
  }).join('');
  const playerFloaters = c.floaters.filter((f) => f.target === 'player')
    .map((f) => `<div class="floater ${f.kind}">${esc(f.text)}</div>`).join('');
  const emberPips = '🔥'.repeat(c.ember) + '·'.repeat(Math.max(0, 10 - c.ember));
  const potions = run.potions.map((id, i) => {
    const potion = POTIONS.find((p) => p.id === id);
    return `<button class="potion-btn" data-action="use-potion" data-index="${i}" title="${esc(potion.desc)}">${potion.icon} ${esc(potion.name)}</button>`;
  }).join('');
  return `<div class="combat-top">
      <div class="hero-box">
        <div class="intent block">🏮 You — the Keeper</div>
        <div class="hero-art">🧙</div>
        <div class="fighter-name">Lantern Keeper</div>
        ${hpBar(run.hp, run.maxHp)}
        <div class="status-row">${statusChips(c, true)}</div>${playerFloaters}
      </div>
      <div class="enemies-row">${enemies}</div>
    </div>
    <div class="turn-banner">${c.nodeType === 'boss' ? '🌫️ FINAL BOSS — the fog itself is watching your lantern.'
      : c.nodeType === 'elite' ? '💀 ELITE — a warden bars the road. Rich rewards if you live.'
      : `⚔️ Turn ${c.turn} — read the intents above each enemy, then spend your energy.`}</div>
    <div class="combat-mid">
      <div class="pile-box">🂠 Draw pile<div class="big">${c.drawPile.length}</div></div>
      <div class="energy-orb"><div class="num">⚡${c.energy}/${c.maxEnergy}</div><div class="lbl">ENERGY</div></div>
      <div class="ember-meter">EMBER<div class="ember-pips">${emberPips}</div>${c.ember} / 10 — Emberfall spends it all</div>
      <div class="pile-box">🗑️ Discard<div class="big">${c.discard.length}</div></div>
      <div class="potion-row">${potions}</div>
      <button class="end-turn-btn" data-action="end-turn">End Turn ⏭️ (E)</button>
    </div>`;
}

export function handHtml(run, selectedUid) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return '';
  return `<div class="hand-row">${c.hand.map((instance, i) => cardHtml(instance, {
    selected: instance.uid === selectedUid,
    unplayable: cardView(instance).cost > c.energy,
    keyHint: i < 5 ? String(i + 1) : '',
  })).join('')}</div>`;
}

export function rewardHtml(run) {
  const reward = run.reward;
  const relic = reward.relic ? RELICS.find((r) => r.id === reward.relic) : null;
  return `<h2 class="panel-title">🏆 Victory! Choose a card</h2>
    <p class="panel-sub">The fog pulls back. Add one card to your deck (${run.deck.length} cards) — or skip and keep it lean.</p>
    <div class="reward-gold">🪙 +${reward.gold} gold${relic ? ` &nbsp;·&nbsp; ${relic.icon} Relic: ${esc(relic.name)} — ${esc(relic.desc)}` : ''}</div>
    <div class="choice-row">${reward.cards.map((id) => cardHtml({ uid: 0, id, upgraded: false }, { action: 'take-reward-card' })).join('')}</div>
    <div class="skip-row"><button class="choice-btn" data-action="skip-reward">Skip card → back to the map 🗺️</button></div>`;
}

export function shopHtml(run) {
  const shop = run.shop;
  const items = shop.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml({ uid: 0, id: item.id, upgraded: false }, { action: item.sold ? 'noop' : 'buy-card' })}
      <div class="price-tag">${item.sold ? 'SOLD' : `🪙 ${item.price} gold`}</div></div>`).join('');
  const relic = shop.relic ? RELICS.find((r) => r.id === shop.relic.id) : null;
  return `<h2 class="panel-title">🛒 The Drowned Market</h2>
    <p class="panel-sub">A ferryman sells what the river gave up. You hold 🪙 ${run.gold} gold.</p>
    <div class="choice-row">${items}</div>
    <div class="choice-btns">
      ${relic ? `<button class="choice-btn" data-action="buy-relic" ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>${relic.icon} ${esc(relic.name)} — ${esc(relic.desc)} · 🪙 ${shop.relic.sold ? 'SOLD' : shop.relic.price}</button>` : ''}
      <button class="choice-btn" data-action="buy-potion" ${run.gold < 40 || run.potions.length >= 3 ? 'disabled' : ''}>🧪 Random potion · 🪙 40</button>
      <button class="choice-btn" data-action="remove-card" ${run.gold < 60 ? 'disabled' : ''}>✂️ Remove a card · 🪙 60</button>
      <button class="big-btn" data-action="leave-shop">Leave → map 🗺️</button>
    </div>`;
}

export function restHtml(run) {
  return `<div class="panel-box"><div class="big-icon">🏕️</div>
    <h2 class="panel-title">A Dry Rooftop</h2>
    <p>Above the fog line, someone left a kettle and a whetstone.
    HP ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards.</p>
    <div class="choice-btns">
      <button class="choice-btn" data-action="rest-heal">🍵 Rest — heal ${Math.floor(run.maxHp * 0.3)} HP</button>
      <button class="choice-btn" data-action="rest-upgrade">🔨 Upgrade a random card (+)</button>
    </div></div>`;
}

export function eventHtml(run) {
  const ev = run.event;
  return `<div class="panel-box"><div class="big-icon">${ev.icon}</div>
    <h2 class="panel-title">${esc(ev.title)}</h2><p>${esc(ev.text)}</p>
    <div class="choice-btns">${ev.choices.map((choice, i) =>
      `<button class="choice-btn" data-action="event-choice" data-index="${i}">${esc(choice.label)}</button>`).join('')}
    </div></div>`;
}

export function treasureHtml(run) {
  const relic = RELICS.find((r) => r.id === run.treasureRelic);
  return `<div class="panel-box"><div class="big-icon">💎</div>
    <h2 class="panel-title">A Sunken Strongbox</h2>
    <p>Inside, dry as a church: <b>${relic ? `${relic.icon} ${esc(relic.name)} — ${esc(relic.desc)}` : 'a pile of river gold'}</b>
    and 🪙 ${run.treasureGold} gold.</p>
    <div class="choice-btns"><button class="big-btn" data-action="take-treasure">Take it → map 🗺️</button></div></div>`;
}

export function deckHtml(run, mode) {
  const sorted = run.deck.slice().sort((a, b) => cardView(a).name.localeCompare(cardView(b).name));
  return `<h2 class="panel-title">🂠 Your Deck — ${run.deck.length} cards</h2>
    <p class="panel-sub">${mode === 'remove' ? 'Click a card to remove it forever.' : 'Every card you have drafted on this run.'}</p>
    <div class="deck-grid">${sorted.map((instance) => cardHtml(instance, {
      small: true, action: mode === 'remove' ? 'confirm-remove' : 'noop',
    })).join('')}</div>
    <div class="skip-row"><button class="choice-btn" data-action="close-deck">← Back</button></div>`;
}

export function endHtml(run, won) {
  return `<div class="title-wrap">
    <div class="title-lanterns">${won ? '🏮☀️🏮' : '🌫️🕯️🌫️'}</div>
    <h1 class="game-title" style="font-size:76px">${won ? 'DAWN BREAKS' : 'THE FOG TAKES YOU'}</h1>
    <p class="tagline">${won
      ? 'The Mother of Fog unravels into ordinary morning mist. Every lantern on the road lights at once.'
      : `Your lantern gutters out on floor ${run.floor}. The road keeps your cards for the next keeper.`}</p>
    <p class="mechanic-line">Floors cleared: ${run.floor} / 8 · Combats won: ${run.combatsWon} ·
    Deck: ${run.deck.length} cards · Relics: ${run.relics.length} · Gold: 🪙 ${run.gold} · Seed: ${esc(run.seed)}</p>
    <button class="big-btn" data-action="start-run">↻ New run — light it again</button>
  </div>`;
}

export { currentIntent };
