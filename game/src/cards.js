// Card pool for The Ninth Tide. Effects are data; combat.js interprets them.
// Effect kinds: dmg (hits), dmgAll, block, draw, energy, vuln, weak, burn,
// str (strength), heal, gold, blockAll(=block), weakenAll, vulnAll, burnAll,
// shuffleBurn (add Burnt Offering curse-ish status card to discard via 'status').
const C = (id, name, cost, type, rarity, target, text, eff, up = {}) => ({
  id, name, cost, type, rarity, target, text, eff,
  upCost: up.cost ?? cost, upText: up.text ?? text, upEff: up.eff ?? eff,
  exhaust: !!up.exhaust, retain: !!up.retain,
});
const d = (v, hits = 1) => ({ k: 'dmg', v, hits });

export const CARDS = [
  // --- starters ---
  C('strike', 'Brass Strike', 1, 'Attack', 'starter', true, 'Deal 6 damage.', [d(6)], { text: 'Deal 9 damage.', eff: [d(9)] }),
  C('guard', 'Tide Guard', 1, 'Skill', 'starter', false, 'Gain 5 Block.', [{ k: 'block', v: 5 }], { text: 'Gain 8 Block.', eff: [{ k: 'block', v: 8 }] }),
  C('surge', 'Undertow', 1, 'Attack', 'starter', true, 'Deal 4 damage. Apply 1 Weak.', [d(4), { k: 'weak', v: 1 }], { text: 'Deal 6 damage. Apply 2 Weak.', eff: [d(6), { k: 'weak', v: 2 }] }),
  // --- common ---
  C('riptide', 'Riptide Cut', 1, 'Attack', 'common', true, 'Deal 3 damage twice.', [d(3, 2)], { text: 'Deal 4 damage twice.', eff: [d(4, 2)] }),
  C('barnacle', 'Barnacle Shell', 1, 'Skill', 'common', false, 'Gain 7 Block.', [{ k: 'block', v: 7 }], { text: 'Gain 10 Block.', eff: [{ k: 'block', v: 10 }] }),
  C('lantern', 'Signal Lantern', 0, 'Skill', 'common', false, 'Draw 1 card. Exhaust.', [{ k: 'draw', v: 1 }], { text: 'Draw 2 cards. Exhaust.', eff: [{ k: 'draw', v: 2 }], exhaust: true }),
  C('harpoon', 'Harpoon Throw', 1, 'Attack', 'common', true, 'Deal 5 damage. Apply 2 Vulnerable.', [d(5), { k: 'vuln', v: 2 }], { text: 'Deal 7 damage. Apply 3 Vulnerable.', eff: [d(7), { k: 'vuln', v: 3 }] }),
  C('ember', 'Ember Wick', 1, 'Skill', 'common', true, 'Apply 4 Burn.', [{ k: 'burn', v: 4 }], { text: 'Apply 6 Burn.', eff: [{ k: 'burn', v: 6 }] }),
  C('current', 'Swift Current', 0, 'Skill', 'common', false, 'Gain 1 Energy. Exhaust.', [{ k: 'energy', v: 1 }], { cost: 0, text: 'Gain 2 Energy. Exhaust.', eff: [{ k: 'energy', v: 2 }], exhaust: true }),
  C('foam', 'Foam Veil', 1, 'Skill', 'common', false, 'Gain 4 Block. Draw 1 card.', [{ k: 'block', v: 4 }, { k: 'draw', v: 1 }], { text: 'Gain 6 Block. Draw 1 card.', eff: [{ k: 'block', v: 6 }, { k: 'draw', v: 1 }] }),
  C('anchor', 'Drop Anchor', 2, 'Attack', 'common', true, 'Deal 12 damage.', [d(12)], { text: 'Deal 16 damage.', eff: [d(16)] }),
  C('mist', 'Salt Mist', 1, 'Skill', 'common', false, 'Apply 1 Weak to ALL enemies.', [{ k: 'weakAll', v: 1 }], { text: 'Apply 2 Weak to ALL enemies.', eff: [{ k: 'weakAll', v: 2 }] }),
  C('gull', 'Gull Dive', 0, 'Attack', 'common', true, 'Deal 4 damage.', [d(4)], { text: 'Deal 6 damage.', eff: [d(6)] }),
  C('plunder', 'Plunder', 1, 'Attack', 'common', true, 'Deal 6 damage. Gain 8 Gold.', [d(6), { k: 'gold', v: 8 }], { text: 'Deal 8 damage. Gain 14 Gold.', eff: [d(8), { k: 'gold', v: 14 }] }),
  // --- uncommon ---
  C('wave', 'Breaking Wave', 2, 'Attack', 'uncommon', false, 'Deal 9 damage to ALL enemies.', [{ k: 'dmgAll', v: 9 }], { text: 'Deal 12 damage to ALL enemies.', eff: [{ k: 'dmgAll', v: 12 }] }),
  C('gear', 'Clockwork Heart', 1, 'Power', 'uncommon', false, 'Gain 2 Strength.', [{ k: 'str', v: 2 }], { text: 'Gain 3 Strength.', eff: [{ k: 'str', v: 3 }] }),
  C('bell', 'Drowned Bell', 1, 'Skill', 'uncommon', false, 'Apply 2 Vulnerable to ALL enemies.', [{ k: 'vulnAll', v: 2 }], { text: 'Apply 3 Vulnerable to ALL enemies.', eff: [{ k: 'vulnAll', v: 3 }] }),
  C('flurry', 'Coral Flurry', 1, 'Attack', 'uncommon', true, 'Deal 2 damage 4 times.', [d(2, 4)], { text: 'Deal 3 damage 4 times.', eff: [d(3, 4)] }),
  C('aegis', 'Brass Aegis', 2, 'Skill', 'uncommon', false, 'Gain 14 Block.', [{ k: 'block', v: 14 }], { text: 'Gain 18 Block.', eff: [{ k: 'block', v: 18 }] }),
  C('tidepool', 'Tidepool Vision', 1, 'Skill', 'uncommon', false, 'Draw 3 cards. Exhaust.', [{ k: 'draw', v: 3 }], { cost: 0, text: 'Draw 3 cards. Exhaust.', exhaust: true }),
  C('oil', 'Lantern Oil', 1, 'Skill', 'uncommon', true, 'Apply 3 Burn. Draw 1 card.', [{ k: 'burn', v: 3 }, { k: 'draw', v: 1 }], { text: 'Apply 5 Burn. Draw 1 card.', eff: [{ k: 'burn', v: 5 }, { k: 'draw', v: 1 }] }),
  C('riposte', 'Riposte', 1, 'Attack', 'uncommon', true, 'Deal damage equal to your Block.', [{ k: 'dmgBlock', v: 0 }], { text: 'Deal damage equal to your Block +4.', eff: [{ k: 'dmgBlock', v: 4 }] }),
  C('hymn', 'Tide Hymn', 1, 'Skill', 'uncommon', false, 'Heal 6 HP. Exhaust.', [{ k: 'heal', v: 6 }], { text: 'Heal 10 HP. Exhaust.', eff: [{ k: 'heal', v: 10 }], exhaust: true }),
  C('net', 'Weighted Net', 1, 'Skill', 'uncommon', true, 'Apply 2 Weak and 2 Vulnerable.', [{ k: 'weak', v: 2 }, { k: 'vuln', v: 2 }], { text: 'Apply 3 Weak and 3 Vulnerable.', eff: [{ k: 'weak', v: 3 }, { k: 'vuln', v: 3 }] }),
  C('keel', 'Keelbreaker', 2, 'Attack', 'uncommon', true, 'Deal 10 damage. If the enemy is Vulnerable, deal 10 again.', [d(10), { k: 'dmgVuln', v: 10 }], { text: 'Deal 13 damage. If Vulnerable, deal 13 again.', eff: [d(13), { k: 'dmgVuln', v: 13 }] }),
  C('sail', 'Full Sail', 0, 'Skill', 'uncommon', false, 'Gain 1 Energy. Draw 1 card. Exhaust.', [{ k: 'energy', v: 1 }, { k: 'draw', v: 1 }], { text: 'Gain 2 Energy. Draw 1 card. Exhaust.', eff: [{ k: 'energy', v: 2 }, { k: 'draw', v: 1 }], exhaust: true }),
  // --- rare ---
  C('ninth', 'The Ninth Tide', 3, 'Attack', 'rare', false, 'Deal 18 damage to ALL enemies. Draw 2 cards.', [{ k: 'dmgAll', v: 18 }, { k: 'draw', v: 2 }], { cost: 2, text: 'Deal 18 damage to ALL enemies. Draw 2 cards.' }),
  C('leviathan', 'Leviathan Wake', 2, 'Attack', 'rare', true, 'Deal 8 damage 3 times.', [d(8, 3)], { text: 'Deal 10 damage 3 times.', eff: [d(10, 3)] }),
  C('pharos', 'Pharos Light', 2, 'Power', 'rare', false, 'Gain 3 Strength and 10 Block.', [{ k: 'str', v: 3 }, { k: 'block', v: 10 }], { text: 'Gain 4 Strength and 14 Block.', eff: [{ k: 'str', v: 4 }, { k: 'block', v: 14 }] }),
  C('maelstrom', 'Maelstrom', 2, 'Skill', 'rare', false, 'Apply 5 Burn to ALL enemies. Exhaust.', [{ k: 'burnAll', v: 5 }], { text: 'Apply 8 Burn to ALL enemies. Exhaust.', eff: [{ k: 'burnAll', v: 8 }], exhaust: true }),
  C('hourglass', 'Sunken Hourglass', 1, 'Skill', 'rare', false, 'Gain 2 Energy. Draw 2 cards. Exhaust.', [{ k: 'energy', v: 2 }, { k: 'draw', v: 2 }], { cost: 0, text: 'Gain 2 Energy. Draw 2 cards. Exhaust.', exhaust: true }),
  C('cathedral', 'Sunken Cathedral', 2, 'Skill', 'rare', false, 'Gain 20 Block. Heal 4 HP.', [{ k: 'block', v: 20 }, { k: 'heal', v: 4 }], { text: 'Gain 26 Block. Heal 6 HP.', eff: [{ k: 'block', v: 26 }, { k: 'heal', v: 6 }] }),
  C('executioner', 'Tide Executioner', 2, 'Attack', 'rare', true, 'Deal 22 damage. Retain.', [d(22)], { text: 'Deal 30 damage. Retain.', eff: [d(30)], retain: true }),
  C('choir', 'Drowned Choir', 1, 'Power', 'rare', false, 'Gain 1 Strength. Draw 2 cards.', [{ k: 'str', v: 1 }, { k: 'draw', v: 2 }], { text: 'Gain 2 Strength. Draw 2 cards.', eff: [{ k: 'str', v: 2 }, { k: 'draw', v: 2 }] }),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'surge', 'lantern'];
export const RARITY_COLOR = { starter: '#9db8b5', common: '#7fd1c0', uncommon: '#5fb2e8', rare: '#ffb454' };
// Small glyph drawn on each card face, keyed by type.
export const TYPE_GLYPH = { Attack: '💥', Skill: '🔰', Power: '✨' };
