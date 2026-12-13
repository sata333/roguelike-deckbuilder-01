// Enemies, relics and events for The Ninth Tide.
// Enemy move kinds: attack, multi (value x hits), block, buff (strength),
// debuff (weak/vuln on player), burn (burn on player -> loses HP each turn).
export const ENEMIES = {
  crab:    { name: 'Brassback Crab', hp: [26, 32], art: 'crab', hue: '#ff7a59', scale: 1,
             moves: [{ k: 'attack', v: 7 }, { k: 'block', v: 8 }, { k: 'attack', v: 9 }] },
  jelly:   { name: 'Lantern Jelly', hp: [22, 28], art: 'jelly', hue: '#ffb454', scale: 0.95,
             moves: [{ k: 'attack', v: 6 }, { k: 'debuff', v: 1 }, { k: 'attack', v: 8 }] },
  eel:     { name: 'Clockwork Eel', hp: [24, 30], art: 'eel', hue: '#5fb2e8', scale: 1,
             moves: [{ k: 'multi', v: 3, hits: 2 }, { k: 'attack', v: 8 }, { k: 'buff', v: 2 }] },
  barnacle:{ name: 'Barnacle Knight', hp: [38, 46], art: 'knight', hue: '#7fd1c0', scale: 1.1,
             moves: [{ k: 'attack', v: 10 }, { k: 'block', v: 12 }, { k: 'attack', v: 12 }] },
  angler:  { name: 'Abyss Angler', hp: [34, 42], art: 'angler', hue: '#c792ea', scale: 1.1,
             moves: [{ k: 'attack', v: 11 }, { k: 'burn', v: 3 }, { k: 'multi', v: 4, hits: 2 }] },
  gull:    { name: 'Rogue Gull', hp: [18, 24], art: 'gull', hue: '#e8f4f2', scale: 0.85,
             moves: [{ k: 'attack', v: 6 }, { k: 'multi', v: 2, hits: 3 }, { k: 'buff', v: 1 }] },
  warden:  { name: 'Tide Warden', hp: [58, 68], art: 'warden', hue: '#ff5d73', scale: 1.3, elite: true,
             moves: [{ k: 'attack', v: 14 }, { k: 'block', v: 14 }, { k: 'multi', v: 5, hits: 3 }, { k: 'buff', v: 2 }] },
  kraken:  { name: 'Gear Kraken', hp: [64, 76], art: 'kraken', hue: '#ff8a5c', scale: 1.35, elite: true,
             moves: [{ k: 'multi', v: 4, hits: 3 }, { k: 'attack', v: 16 }, { k: 'debuff', v: 2 }] },
  boss:    { name: 'The Drowned Chronarch', hp: [150, 150], art: 'boss', hue: '#ffd166', scale: 1.9, boss: true,
             moves: [{ k: 'attack', v: 18 }, { k: 'multi', v: 6, hits: 3 }, { k: 'buff', v: 3 }, { k: 'attack', v: 22 }, { k: 'block', v: 20 }] },
};
export const NORMAL_POOL = ['crab', 'jelly', 'eel', 'gull', 'barnacle', 'angler'];
export const ELITE_POOL = ['warden', 'kraken'];

export const RELICS = [
  { id: 'compass', icon: '🧭', name: 'Brass Compass', text: 'Start each combat with 6 Block.' },
  { id: 'pearl', icon: '🦪', name: 'Moon Pearl', text: 'Heal 3 HP after each battle.' },
  { id: 'anchor', icon: '⚓', name: 'Lucky Anchor', text: '+1 Strength in every combat.' },
  { id: 'lantern', icon: '🏮', name: 'Storm Lantern', text: 'Draw 1 extra card on turn 1.' },
  { id: 'coin', icon: '🪙', name: 'Sunken Doubloon', text: 'Gain 25% more Gold.' },
  { id: 'coral', icon: '🪸', name: 'Coral Heart', text: '+12 Max HP. Heal 12 now.' },
  { id: 'key', icon: '🗝️', name: 'Tide Key', text: 'Gain 1 Energy on turn 1.' },
  { id: 'shell', icon: '🐚', name: 'Echo Shell', text: 'The first Attack each combat deals +4 damage.' },
  { id: 'wheel', icon: '☸️', name: "Helm's Wheel", text: 'Shop prices are 20% lower.' },
  { id: 'flame', icon: '🔥', name: 'Undying Wick', text: 'Enemies start combat with 3 Burn.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const EVENTS = [
  { id: 'shrine', icon: '⛩️', title: 'Shrine of the Ninth Wave',
    body: 'A coral shrine hums with the tide. A brass bowl waits for an offering — or a prayer.',
    choices: [
      { label: 'Offer 40 Gold', sub: 'Gain a random Relic', act: 'offer' },
      { label: 'Pray', sub: 'Heal 14 HP', act: 'pray' },
      { label: 'Leave', sub: 'Nothing happens', act: 'leave' },
    ] },
  { id: 'wreck', icon: '🚢', title: 'The Clockwork Wreck',
    body: 'Gears still turn inside the hull of a drowned airship. Something glints below deck.',
    choices: [
      { label: 'Dive below deck', sub: 'Lose 8 HP, gain 90 Gold', act: 'dive' },
      { label: 'Salvage the deck', sub: 'Add a random uncommon card', act: 'salvage' },
      { label: 'Sail on', sub: 'Nothing happens', act: 'leave' },
    ] },
  { id: 'choir', icon: '🎶', title: 'Voices Under the Water',
    body: 'A choir sings from a flooded cathedral. Their hymn could steady your hand — for a price.',
    choices: [
      { label: 'Sing along', sub: 'Upgrade a random card', act: 'sing' },
      { label: 'Plug your ears', sub: 'Gain 50 Gold', act: 'ears' },
      { label: 'Leave', sub: 'Nothing happens', act: 'leave' },
    ] },
  { id: 'market', icon: '🌊', title: 'The Floating Market',
    body: 'A raft of lanterns drifts by. The merchant grins with too many teeth. "First taste is free, priest."',
    choices: [
      { label: 'Drink the glowing tea', sub: '+6 Max HP, lose 6 HP', act: 'tea' },
      { label: 'Buy a charm', sub: 'Pay 60 Gold, heal 20 HP', act: 'charm' },
      { label: 'Leave', sub: 'Nothing happens', act: 'leave' },
    ] },
  { id: 'statue', icon: '🗿', title: 'Statue of the First Priest',
    body: 'Her stone hand holds a card of hammered brass. Taking it feels like both theft and inheritance.',
    choices: [
      { label: 'Take the brass card', sub: 'Add a random rare card', act: 'take' },
      { label: 'Bow and rest', sub: 'Heal 10 HP', act: 'bow' },
      { label: 'Leave', sub: 'Nothing happens', act: 'leave' },
    ] },
];
