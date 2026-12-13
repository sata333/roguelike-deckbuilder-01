// The Ninth Tide — game flow, input and screenshot staging.
import { makeRng } from './rng.js';
import { CARDS, STARTER_DECK } from './cards.js';
import { ELITE_POOL, EVENTS, NORMAL_POOL, RELICS } from './enemies.js';
import { generateMap } from './map.js';
import {
  canPlay, costOf, defOf, endTurn, floater, makeEnemy, mkCard, playCard, startCombat,
} from './combat.js';
import { render } from './render.js';
import { isMuted, sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
const app = document.getElementById('app');

const G = {
  seed, rng: makeRng(seed), screen: 'title', modal: null, banner: null, muted: false,
  player: null, map: null, current: null, available: [], combat: null, outcome: null,
  reward: null, shop: null, event: null, eventResult: null, restMode: null,
  treasureRelic: null, treasureGold: 0, score: 0,
  floaters: [], bursts: [],
  stats: { floors: 0, kills: 0, cardsPlayed: 0, damage: 0 },
};

function newRun() {
  G.rng = makeRng(G.seed);
  G.player = {
    hp: 72, maxHp: 72, gold: 99, floor: 0,
    deck: STARTER_DECK.map((id) => mkCard(id)), relics: [],
  };
  G.map = generateMap(G.rng);
  G.current = null;
  G.available = G.map.rows[0].map((n) => n.id);
  G.combat = null; G.outcome = null; G.modal = null; G.banner = null;
  G.floaters = []; G.bursts = [];
  G.stats = { floors: 0, kills: 0, cardsPlayed: 0, damage: 0 };
}
newRun();

function draw() { app.innerHTML = render(G); }
let bannerTimer = null;
function showBanner(text) {
  G.banner = text;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { G.banner = null; draw(); }, 1700);
}
function clearFx() {
  G.floaters = []; G.bursts = [];
  if (G.combat) for (const e of G.combat.enemies) e.flash = false;
}

const hasRelic = (id) => G.player.relics.includes(id);
function gainRelic(id) {
  if (!id || hasRelic(id)) return;
  G.player.relics.push(id);
  if (id === 'coral') { G.player.maxHp += 12; G.player.hp += 12; }
}
function randomRelic() {
  const pool = RELICS.filter((r) => !hasRelic(r.id));
  return pool.length ? G.rng.pick(pool).id : null;
}
function randomCardId(rarity = null) {
  const roll = G.rng.next();
  const want = rarity || (roll < 0.55 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare');
  return G.rng.pick(CARDS.filter((c) => c.rarity === want)).id;
}
function heal(n) { G.player.hp = Math.min(G.player.maxHp, G.player.hp + n); }
function gainGold(n) { G.player.gold += Math.round(n * (hasRelic('coin') ? 1.25 : 1)); }

function enemyComp(kind, floor) {
  if (kind === 'boss') return ['boss'];
  if (kind === 'elite') return floor >= 9 ? [G.rng.pick(ELITE_POOL), G.rng.pick(NORMAL_POOL)] : [G.rng.pick(ELITE_POOL)];
  const count = floor <= 1 ? G.rng.int(1, 2) : floor <= 5 ? 2 : G.rng.int(2, 3);
  const pool = NORMAL_POOL.filter((t) => floor >= 3 || (t !== 'barnacle' && t !== 'angler'));
  return Array.from({ length: count }, () => G.rng.pick(pool));
}

function enterNode(id) {
  const node = G.map.byId[id];
  if (!node || !G.available.includes(id)) return;
  G.current = id;
  node.visited = true;
  G.player.floor = node.row + 1;
  G.stats.floors = Math.max(G.stats.floors, G.player.floor);
  G.available = node.edges.slice();
  clearFx();
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    G.outcome = null;
    startCombat(G, enemyComp(node.type, G.player.floor), node.type);
    showBanner(G.banner);
  } else if (node.type === 'rest') {
    G.screen = 'rest'; G.restMode = null;
  } else if (node.type === 'shop') {
    const price = (base) => Math.round(base * (hasRelic('wheel') ? 0.8 : 1));
    const cards = [0, 1, 2].map(() => {
      const id2 = randomCardId();
      const rarity = CARDS.find((c) => c.id === id2).rarity;
      return { inst: mkCard(id2), price: price(rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55), sold: false };
    });
    const relicId = randomRelic();
    G.shop = {
      cards, relic: relicId ? { id: relicId, price: price(160), sold: false } : null,
      removePrice: price(75), removed: false, removing: false,
    };
    G.screen = 'shop';
  } else if (node.type === 'event') {
    G.event = G.rng.pick(EVENTS);
    G.eventResult = null;
    G.screen = 'event';
  } else if (node.type === 'treasure') {
    G.treasureRelic = randomRelic();
    G.treasureGold = G.rng.int(45, 85);
    G.screen = 'treasure';
  }
  draw();
}

function toMap() {
  G.screen = 'map'; G.modal = null; G.combat = null; clearFx(); draw();
}

function finishRun(victory) {
  G.score = G.stats.floors * 100 + G.stats.kills * 60 + G.stats.damage
    + G.player.gold + G.player.deck.length * 15 + G.player.relics.length * 80
    + (victory ? 1000 + G.player.hp * 10 : 0);
  G.screen = victory ? 'victory' : 'defeat';
  if (victory) sfx.win(); else sfx.lose();
  draw();
}

function afterCombat() {
  const kind = G.combat.kind;
  G.stats.kills += G.combat.enemies.length;
  if (G.outcome === 'defeat') { finishRun(false); return; }
  if (hasRelic('pearl')) heal(3);
  if (kind === 'boss') { finishRun(true); return; }
  const gold = kind === 'elite' ? G.rng.int(55, 80) : G.rng.int(18, 38);
  gainGold(gold);
  const ids = new Set();
  while (ids.size < 3) ids.add(randomCardId(kind === 'elite' ? (G.rng.chance(0.4) ? 'rare' : 'uncommon') : null));
  G.reward = {
    gold, cards: [...ids].map((id) => mkCard(id)),
    relic: kind === 'elite' ? randomRelic() : null, relicTaken: false,
  };
  G.screen = 'reward';
  sfx.coin();
  draw();
}

function checkOutcome() {
  if (!G.combat || !G.combat.over) return false;
  draw();
  setTimeout(afterCombat, 850);
  return true;
}

function doPlayCard(idx, targetIdx = -1) {
  clearFx();
  const def = defOf(G.combat.hand[idx]);
  if (playCard(G, idx, targetIdx)) {
    if (def.type === 'Attack') sfx.hit(); else if (def.type === 'Power') sfx.buff(); else sfx.play();
    if (!checkOutcome()) draw();
  }
}

function doEndTurn() {
  clearFx();
  const hpBefore = G.player.hp;
  endTurn(G);
  if (G.player.hp < hpBefore) sfx.hurt(); else sfx.draw();
  if (G.banner) showBanner(G.banner);
  if (!checkOutcome()) draw();
}

function applyEvent(act) {
  const p = G.player;
  switch (act) {
    case 'offer':
      if (p.gold < 40) { G.eventResult = 'Your purse is too light. The shrine stays silent.'; break; }
      p.gold -= 40; gainRelic(randomRelic());
      G.eventResult = 'The bowl sinks, and something ancient rises in its place. Relic gained!';
      break;
    case 'pray': heal(14); G.eventResult = 'Warm rain. You feel the tide loosen its grip. +14 HP.'; break;
    case 'dive': p.hp = Math.max(1, p.hp - 8); gainGold(90); G.eventResult = 'Cut on barnacles, but your pockets sing. -8 HP, +90 Gold.'; break;
    case 'salvage': p.deck.push(mkCard(randomCardId('uncommon'))); G.eventResult = 'A brass-bound technique, still legible. Card added to your deck.'; break;
    case 'sing': {
      const up = p.deck.filter((c) => !c.up);
      if (up.length) G.rng.pick(up).up = true;
      G.eventResult = 'Your voice finds the harmony. A card is upgraded.';
      break;
    }
    case 'ears': gainGold(50); G.eventResult = 'You hum a sea shanty instead and find a purse on the rocks. +50 Gold.'; break;
    case 'tea': p.maxHp += 6; p.hp = Math.max(1, p.hp - 6); G.eventResult = 'It tastes of lightning and plums. +6 Max HP, -6 HP.'; break;
    case 'charm':
      if (p.gold < 60) { G.eventResult = 'The merchant shrugs. "No coin, no charm."'; break; }
      p.gold -= 60; heal(20); G.eventResult = 'The charm is warm as a held hand. +20 HP.';
      break;
    case 'take': p.deck.push(mkCard(randomCardId('rare'))); G.eventResult = 'The brass card is heavier than it looks. Rare card added!'; break;
    case 'bow': heal(10); G.eventResult = 'You rest in her shadow. +10 HP.'; break;
    default: G.eventResult = 'You sail on. The tide keeps its secrets.';
  }
  sfx.buff();
}

const actions = {
  start() { G.screen = 'map'; sfx.click(); draw(); },
  restart() { G.seed = Math.floor(Math.random() * 1e9); newRun(); G.screen = 'map'; draw(); },
  node(arg) { enterNode(arg); },
  leave() { toMap(); },
  mute() { G.muted = toggleMute(); draw(); },
  deck() { G.modal = G.modal === 'deck' ? null : 'deck'; draw(); },
  mappeek() { if (G.screen !== 'map') { G.modal = G.modal === 'map' ? null : 'map'; draw(); } },
  closemodal() { G.modal = null; draw(); },
  card(arg) {
    const idx = Number(arg);
    if (!canPlay(G, idx)) { sfx.click(); return; }
    if (defOf(G.combat.hand[idx]).target) {
      G.combat.selected = G.combat.selected === idx ? -1 : idx;
      sfx.click(); draw();
    } else doPlayCard(idx);
  },
  target(arg) { if (G.combat.selected >= 0) doPlayCard(G.combat.selected, Number(arg)); },
  endturn() { doEndTurn(); },
  'reward-card'(arg) {
    G.player.deck.push(G.reward.cards[Number(arg)]);
    sfx.buff(); toMap();
  },
  'reward-relic'() {
    if (!G.reward.relicTaken) { gainRelic(G.reward.relic); G.reward.relicTaken = true; sfx.coin(); draw(); }
  },
  'reward-skip'() { toMap(); },
  'shop-card'(arg) {
    const item = G.shop.cards[Number(arg)];
    if (item.sold || G.player.gold < item.price) return;
    G.player.gold -= item.price; item.sold = true;
    G.player.deck.push(item.inst); sfx.coin(); draw();
  },
  'shop-relic'() {
    const r = G.shop.relic;
    if (!r || r.sold || G.player.gold < r.price) return;
    G.player.gold -= r.price; r.sold = true; gainRelic(r.id); sfx.coin(); draw();
  },
  'shop-remove'() { G.shop.removing = !G.shop.removing; draw(); },
  'shop-remove-card'(arg) {
    if (G.player.gold < G.shop.removePrice) return;
    G.player.gold -= G.shop.removePrice;
    G.player.deck.splice(Number(arg), 1);
    G.shop.removed = true; G.shop.removing = false; sfx.coin(); draw();
  },
  'rest-heal'() { heal(Math.round(G.player.maxHp * 0.3)); sfx.buff(); toMap(); },
  'rest-smith'() { G.restMode = 'upgrade'; draw(); },
  'rest-upgrade'(arg) { G.player.deck[Number(arg)].up = true; sfx.buff(); toMap(); },
  'event-choice'(arg) { applyEvent(G.event.choices[Number(arg)].act); draw(); },
  'treasure-take'() { gainGold(G.treasureGold); gainRelic(G.treasureRelic); sfx.coin(); toMap(); },
};

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset.arg);
});

document.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'escape') {
    if (G.modal) { G.modal = null; draw(); }
    else if (G.combat && G.combat.selected >= 0) { G.combat.selected = -1; draw(); }
    return;
  }
  if (k === 'd') { actions.deck(); return; }
  if (k === 'm') { actions.mappeek(); return; }
  if (G.screen !== 'combat' || !G.combat || G.combat.over) {
    if (k === 'enter' && G.screen === 'title') actions.start();
    return;
  }
  if (k === 'e' || k === ' ') { ev.preventDefault(); doEndTurn(); return; }
  const idx = Number(k) - 1;
  if (idx >= 0 && idx < G.combat.hand.length) actions.card(String(idx));
});

// ---------- Screenshot staging (?shot=combat|map|reward|boss&seed=N) ----------
// Builds rich mid-run states through the game's own state and render code.
function stageBase() {
  newRun();
  G.player.hp = 54; G.player.gold = 186; G.player.floor = 7;
  G.player.deck = ['strike', 'strike', 'guard', 'guard', 'surge', 'lantern', 'harpoon', 'foam',
    'ember', 'flurry', 'keel', 'aegis', 'wave', 'gear', 'bell', 'riptide', 'anchor', 'hymn']
    .map((id, i) => mkCard(id, i % 5 === 3));
  G.player.relics = ['compass', 'anchor', 'lantern', 'flame'];
  G.stats = { floors: 7, kills: 9, cardsPlayed: 41, damage: 388 };
}

function stageCombat() {
  stageBase();
  G.outcome = null;
  startCombat(G, ['barnacle', 'angler', 'jelly'], 'battle');
  const c = G.combat;
  G.banner = null;
  c.turn = 3; c.energy = 3; c.block = 8; c.status.str = 1;
  const [knight, angler, jelly] = c.enemies;
  knight.hp = 31; knight.block = 6; knight.intent = { k: 'attack', v: 12, icon: '⚔️', label: '12' };
  knight.status.vuln = 2;
  angler.hp = 27; angler.intent = { k: 'multi', v: 5, hits: 2, icon: '⚔️', label: '5×2' };
  angler.status.burn = 4;
  jelly.hp = 19; jelly.intent = { k: 'debuff', v: 1, icon: '🌀', label: 'Weak' };
  c.hand = [mkCard('keel', true), mkCard('harpoon'), mkCard('foam', true),
    mkCard('flurry'), mkCard('ember'), mkCard('guard', true)];
  c.draw = G.player.deck.slice(0, 9);
  c.discard = G.player.deck.slice(9, 14);
  c.exhaust = [mkCard('lantern'), mkCard('current')];
  floater(G, `e${angler.uid}`, '-14', 'dmg');
  floater(G, 'player', '+8 🛡', 'blk');
}

function stageMap() {
  stageBase();
  let node = G.map.rows[0][1];
  for (let row = 0; row <= 6; row++) {
    node.visited = true;
    G.current = node.id;
    if (row < 6) node = G.map.byId[node.edges[0]];
  }
  G.available = G.map.byId[G.current].edges.slice();
  G.screen = 'map';
}

function stageReward() {
  stageCombat();
  G.floaters = []; G.bursts = [];
  G.reward = {
    gold: 64,
    cards: [mkCard('ninth'), mkCard('pharos'), mkCard('maelstrom')],
    relic: 'shell', relicTaken: false,
  };
  G.screen = 'reward';
}

function stageBoss() {
  stageBase();
  G.player.hp = 31; G.player.gold = 242; G.player.floor = 13;
  G.player.relics = ['compass', 'anchor', 'lantern', 'flame', 'shell'];
  G.outcome = null;
  startCombat(G, ['boss', 'jelly'], 'boss');
  const c = G.combat;
  c.turn = 6; c.energy = 3; c.block = 12; c.status.str = 2; c.status.weak = 1;
  const [boss, jelly] = c.enemies;
  boss.hp = 96; boss.block = 10;
  boss.intent = { k: 'attack', v: 22, icon: '⚔️', label: '22' };
  boss.status.vuln = 2; boss.status.burn = 6;
  jelly.hp = 14; jelly.intent = { k: 'attack', v: 8, icon: '⚔️', label: '8' };
  c.hand = [mkCard('executioner', true), mkCard('leviathan'), mkCard('aegis', true),
    mkCard('hourglass'), mkCard('bell'), mkCard('strike', true)];
  c.draw = G.player.deck.slice(0, 7);
  c.discard = G.player.deck.slice(7, 13);
  c.exhaust = [mkCard('lantern')];
  floater(G, `e${boss.uid}`, '-18', 'dmg');
  G.banner = null;
}

const shot = params.get('shot');
if (shot === 'combat') stageCombat();
else if (shot === 'map') stageMap();
else if (shot === 'reward') stageReward();
else if (shot === 'boss') stageBoss();
draw();
