// Combat engine for The Ninth Tide. Mutates the shared game state G and
// records floaters/bursts that render.js turns into damage numbers/particles.
import { CARD_BY_ID } from './cards.js';
import { ENEMIES } from './enemies.js';

let uidSeq = 1;
export const mkCard = (id, up = false) => ({ uid: uidSeq++, id, up });
export const defOf = (inst) => CARD_BY_ID[inst.id];
export const costOf = (inst) => (inst.up ? defOf(inst).upCost : defOf(inst).cost);
export const textOf = (inst) => (inst.up ? defOf(inst).upText : defOf(inst).text);
export const effOf = (inst) => (inst.up ? defOf(inst).upEff : defOf(inst).eff);
export const isExhaust = (inst) => defOf(inst).exhaust || textOf(inst).includes('Exhaust') || defOf(inst).type === 'Power';
export const isRetain = (inst) => defOf(inst).retain || textOf(inst).includes('Retain');

export function floater(G, anchor, text, cls = '') {
  G.floaters.push({ id: uidSeq++, anchor, text, cls });
}
export function burst(G, anchor, color = '#ffd166') {
  G.bursts.push({ id: uidSeq++, anchor, color });
}

export function makeEnemy(G, typeId, hpOverride = null) {
  const def = ENEMIES[typeId];
  const hp = hpOverride ?? G.rng.int(def.hp[0], def.hp[1]);
  const e = {
    uid: uidSeq++, type: typeId, name: def.name, art: def.art, hue: def.hue,
    scale: def.scale, boss: !!def.boss, elite: !!def.elite,
    hp, maxHp: hp, block: 0, moveIdx: G.rng.int(0, def.moves.length - 1),
    status: { vuln: 0, weak: 0, burn: 0, str: 0 }, intent: null, flash: false,
  };
  rollIntent(G, e);
  return e;
}

export function rollIntent(G, e) {
  const def = ENEMIES[e.type];
  const move = def.moves[e.moveIdx % def.moves.length];
  e.moveIdx++;
  const str = e.status.str;
  if (move.k === 'attack') e.intent = { k: 'attack', v: move.v + str, icon: '⚔️', label: `${move.v + str}` };
  else if (move.k === 'multi') e.intent = { k: 'multi', v: move.v + str, hits: move.hits, icon: '⚔️', label: `${move.v + str}×${move.hits}` };
  else if (move.k === 'block') e.intent = { k: 'block', v: move.v, icon: '🛡️', label: `${move.v}` };
  else if (move.k === 'buff') e.intent = { k: 'buff', v: move.v, icon: '⬆️', label: `+${move.v} STR` };
  else if (move.k === 'debuff') e.intent = { k: 'debuff', v: move.v, icon: '🌀', label: 'Weak' };
  else if (move.k === 'burn') e.intent = { k: 'burn', v: move.v, icon: '🔥', label: `Burn ${move.v}` };
  return e.intent;
}

const hasRelic = (G, id) => G.player.relics.includes(id);

export function startCombat(G, enemyTypes, kind) {
  const p = G.player;
  G.combat = {
    kind, turn: 1, energy: 3, maxEnergy: 3, block: hasRelic(G, 'compass') ? 6 : 0,
    hand: [], draw: G.rng.shuffle(p.deck.slice()), discard: [], exhaust: [],
    enemies: enemyTypes.map((t) => makeEnemy(G, t)),
    status: { vuln: 0, weak: 0, burn: 0, str: hasRelic(G, 'anchor') ? 1 : 0 },
    selected: -1, firstAttackUsed: false, over: false,
  };
  if (hasRelic(G, 'flame')) for (const e of G.combat.enemies) e.status.burn += 3;
  if (hasRelic(G, 'key')) G.combat.energy += 1;
  drawCards(G, 5 + (hasRelic(G, 'lantern') ? 1 : 0));
  G.banner = kind === 'boss' ? '👑 THE DROWNED CHRONARCH 👑' : kind === 'elite' ? '💀 ELITE ENCOUNTER 💀' : '⚔️ BATTLE ⚔️';
  G.screen = 'combat';
}

export function drawCards(G, n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) {
      if (!c.discard.length) break;
      c.draw = G.rng.shuffle(c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.draw.pop());
  }
}

function damageEnemy(G, e, raw, opts = {}) {
  let v = raw;
  if (!opts.noStr) v += G.combat.status.str;
  if (G.combat.status.weak > 0 && !opts.noWeak) v = Math.floor(v * 0.75);
  if (e.status.vuln > 0) v = Math.floor(v * 1.5);
  v = Math.max(0, v);
  const blocked = Math.min(e.block, v);
  e.block -= blocked;
  const dealt = v - blocked;
  e.hp -= dealt;
  e.flash = true;
  floater(G, `e${e.uid}`, blocked && !dealt ? 'Blocked' : `-${dealt}`, 'dmg');
  burst(G, `e${e.uid}`, e.hue);
  G.stats.damage += dealt;
  return dealt;
}

function damagePlayer(G, raw, opts = {}) {
  const c = G.combat;
  let v = raw;
  if (opts.weakened) v = Math.floor(v * 0.75);
  if (c.status.vuln > 0 && !opts.pierce) v = Math.floor(v * 1.5);
  const blocked = Math.min(c.block, v);
  c.block -= blocked;
  const dealt = v - blocked;
  G.player.hp -= dealt;
  floater(G, 'player', blocked && !dealt ? 'Blocked' : `-${dealt}`, dealt ? 'hurt' : 'blk');
  if (dealt) burst(G, 'player', '#ff5d73');
  return dealt;
}

export function canPlay(G, idx) {
  const c = G.combat;
  return c && !c.over && idx >= 0 && idx < c.hand.length && costOf(c.hand[idx]) <= c.energy;
}

// Play hand[idx]; targetIdx is an enemy index for targeted cards.
export function playCard(G, idx, targetIdx = -1) {
  const c = G.combat;
  if (!canPlay(G, idx)) return false;
  const inst = c.hand[idx];
  const def = defOf(inst);
  const target = targetIdx >= 0 ? c.enemies[targetIdx] : null;
  if (def.target && (!target || target.hp <= 0)) return false;
  c.energy -= costOf(inst);
  c.hand.splice(idx, 1);
  c.selected = -1;
  G.stats.cardsPlayed++;
  const shellBonus = def.type === 'Attack' && !c.firstAttackUsed && hasRelic(G, 'shell') ? 4 : 0;
  if (def.type === 'Attack') c.firstAttackUsed = true;
  let firstDmg = true;
  for (const ef of effOf(inst)) {
    const bonus = firstDmg && (ef.k === 'dmg' || ef.k === 'dmgAll') ? shellBonus : 0;
    if (ef.k === 'dmg') { for (let h = 0; h < (ef.hits || 1); h++) damageEnemy(G, target, ef.v + (h === 0 ? bonus : 0)); firstDmg = false; }
    else if (ef.k === 'dmgAll') { for (const e of c.enemies.filter((x) => x.hp > 0)) damageEnemy(G, e, ef.v + bonus); firstDmg = false; }
    else if (ef.k === 'dmgBlock') damageEnemy(G, target, c.block + ef.v, { noStr: true });
    else if (ef.k === 'dmgVuln') { if (target.status.vuln > 0) damageEnemy(G, target, ef.v); }
    else if (ef.k === 'block') { c.block += ef.v; floater(G, 'player', `+${ef.v} 🛡`, 'blk'); }
    else if (ef.k === 'draw') drawCards(G, ef.v);
    else if (ef.k === 'energy') { c.energy += ef.v; floater(G, 'player', `+${ef.v} ⚡`, 'energy'); }
    else if (ef.k === 'vuln') { target.status.vuln += ef.v; floater(G, `e${target.uid}`, `Vuln ${ef.v}`, 'debuff'); }
    else if (ef.k === 'weak') { target.status.weak += ef.v; floater(G, `e${target.uid}`, `Weak ${ef.v}`, 'debuff'); }
    else if (ef.k === 'burn') { target.status.burn += ef.v; floater(G, `e${target.uid}`, `Burn ${ef.v}`, 'burn'); }
    else if (ef.k === 'vulnAll') for (const e of c.enemies) if (e.hp > 0) { e.status.vuln += ef.v; floater(G, `e${e.uid}`, `Vuln ${ef.v}`, 'debuff'); }
    else if (ef.k === 'weakAll') for (const e of c.enemies) if (e.hp > 0) { e.status.weak += ef.v; floater(G, `e${e.uid}`, `Weak ${ef.v}`, 'debuff'); }
    else if (ef.k === 'burnAll') for (const e of c.enemies) if (e.hp > 0) { e.status.burn += ef.v; floater(G, `e${e.uid}`, `Burn ${ef.v}`, 'burn'); }
    else if (ef.k === 'str') { c.status.str += ef.v; floater(G, 'player', `+${ef.v} STR`, 'buff'); }
    else if (ef.k === 'heal') { const h = Math.min(ef.v, G.player.maxHp - G.player.hp); G.player.hp += h; floater(G, 'player', `+${h} ❤`, 'heal'); }
    else if (ef.k === 'gold') { G.player.gold += ef.v; floater(G, 'player', `+${ef.v} 🪙`, 'gold'); }
  }
  (isExhaust(inst) ? c.exhaust : c.discard).push(inst);
  checkCombatEnd(G);
  return true;
}

export function checkCombatEnd(G) {
  const c = G.combat;
  if (!c || c.over) return;
  if (G.player.hp <= 0) { G.player.hp = 0; c.over = true; G.outcome = 'defeat'; }
  else if (c.enemies.every((e) => e.hp <= 0)) { c.over = true; G.outcome = 'victory'; }
}

export function endTurn(G) {
  const c = G.combat;
  if (!c || c.over) return;
  // Discard hand except retained cards.
  c.hand = c.hand.filter((inst) => {
    if (isRetain(inst)) return true;
    c.discard.push(inst); return false;
  });
  c.selected = -1;
  // Enemies act.
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    if (e.status.burn > 0) {
      e.hp -= e.status.burn;
      floater(G, `e${e.uid}`, `-${e.status.burn} 🔥`, 'burn');
      e.status.burn = Math.max(0, e.status.burn - 1);
      if (e.hp <= 0) continue;
    }
    e.block = 0;
    const it = e.intent;
    const weakened = e.status.weak > 0;
    if (it.k === 'attack') damagePlayer(G, it.v, { weakened });
    else if (it.k === 'multi') for (let h = 0; h < it.hits; h++) damagePlayer(G, it.v, { weakened });
    else if (it.k === 'block') { e.block += it.v; floater(G, `e${e.uid}`, `+${it.v} 🛡`, 'blk'); }
    else if (it.k === 'buff') { e.status.str += it.v; floater(G, `e${e.uid}`, `+${it.v} STR`, 'buff'); }
    else if (it.k === 'debuff') { c.status.weak += it.v; floater(G, 'player', `Weak ${it.v}`, 'debuff'); }
    else if (it.k === 'burn') { c.status.burn += it.v; floater(G, 'player', `Burn ${it.v}`, 'burn'); }
    if (e.status.vuln > 0) e.status.vuln--;
    if (e.status.weak > 0) e.status.weak--;
    rollIntent(G, e);
    if (G.player.hp <= 0) break;
  }
  checkCombatEnd(G);
  if (c.over) return;
  // New player turn.
  c.turn++;
  c.block = 0;
  if (c.status.burn > 0) {
    G.player.hp -= c.status.burn;
    floater(G, 'player', `-${c.status.burn} 🔥`, 'burn');
    c.status.burn = Math.max(0, c.status.burn - 1);
  }
  if (c.status.vuln > 0) c.status.vuln--;
  if (c.status.weak > 0) c.status.weak--;
  c.energy = c.maxEnergy;
  drawCards(G, 5);
  G.banner = `— TURN ${c.turn} —`;
  checkCombatEnd(G);
}
