// Rendering for The Ninth Tide: pure functions from state G to HTML strings.
import { CARD_BY_ID, RARITY_COLOR, TYPE_GLYPH } from './cards.js';
import { RELIC_BY_ID } from './enemies.js';
import { NODE_META, ROWS } from './map.js';
import { costOf, defOf, textOf } from './combat.js';
import { backdrop, enemyArt, priestArt } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (v, max) => Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100));

export function statusChips(st) {
  const chips = [];
  if (st.str) chips.push(`<span class="chip buff" title="Strength">💪 ${st.str}</span>`);
  if (st.vuln) chips.push(`<span class="chip vuln" title="Vulnerable: takes 50% more damage">💔 ${st.vuln}</span>`);
  if (st.weak) chips.push(`<span class="chip weak" title="Weak: deals 25% less damage">🌀 ${st.weak}</span>`);
  if (st.burn) chips.push(`<span class="chip burn" title="Burn: loses HP each turn">🔥 ${st.burn}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

export function cardHtml(inst, opts = {}) {
  const def = defOf(inst);
  const playable = opts.playable !== false;
  const cls = ['card', `rarity-${def.rarity}`, `type-${def.type.toLowerCase()}`,
    opts.selected ? 'selected' : '', playable ? '' : 'unplayable', opts.static ? 'static' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const act = opts.action ? ` data-act="${opts.action}" data-arg="${opts.arg ?? ''}"` : '';
  return `<div class="${cls}"${style}${act} role="button" tabindex="-1"
      title="${esc(def.name)}${inst.up ? '+' : ''} — ${esc(textOf(inst))}">
    <div class="card-cost">${costOf(inst)}</div>
    <div class="card-name">${esc(def.name)}${inst.up ? '<span class="plus">+</span>' : ''}</div>
    <div class="card-art"><span class="card-glyph">${TYPE_GLYPH[def.type]}</span>
      <span class="card-waves">〰〰〰</span></div>
    <div class="card-type">${def.type}${def.target ? ' · Target' : ''}</div>
    <div class="card-text">${esc(textOf(inst))}</div>
    <div class="card-rarity" style="background:${RARITY_COLOR[def.rarity]}"></div>
    ${opts.price != null ? `<div class="card-price">🪙 ${opts.price}</div>` : ''}
    ${opts.keyHint ? `<div class="card-key">${opts.keyHint}</div>` : ''}
  </div>`;
}

function floatersHtml(G, anchor) {
  return G.floaters.filter((f) => f.anchor === anchor)
    .map((f, i) => `<div class="floater ${f.cls}" style="left:${54 + i * 16}%;animation-delay:${i * 0.12}s">${esc(f.text)}</div>`).join('');
}
function burstsHtml(G, anchor) {
  return G.bursts.filter((b) => b.anchor === anchor).map((b) =>
    `<div class="burst">${Array.from({ length: 10 }, (_, i) =>
      `<span style="--a:${i * 36}deg;background:${b.color}"></span>`).join('')}</div>`).join('');
}

function hpBar(hp, max, cls = '') {
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct(hp, max)}%"></div>
    <span class="hptext">${Math.max(0, hp)} / ${max}</span></div>`;
}

function enemyHtml(G, e, idx) {
  const c = G.combat;
  const dead = e.hp <= 0;
  const targetable = c.selected >= 0 && defOf(c.hand[c.selected]).target && !dead;
  const w = Math.round(168 * e.scale);
  return `<div class="unit enemy ${dead ? 'dead' : ''} ${e.flash ? 'flash' : ''} ${targetable ? 'targetable' : ''}"
      style="width:${w}px" ${targetable ? `data-act="target" data-arg="${idx}"` : ''}>
    ${dead ? '' : `<div class="intent intent-${e.intent.k}" title="Enemy intent">
      <span class="intent-icon">${e.intent.icon}</span><span class="intent-val">${esc(e.intent.label)}</span></div>`}
    <div class="unit-art" style="height:${Math.round(150 * e.scale)}px">${enemyArt(e.art, e.hue)}
      ${floatersHtml(G, `e${e.uid}`)}${burstsHtml(G, `e${e.uid}`)}</div>
    <div class="unit-name">${e.boss ? '👑 ' : e.elite ? '💀 ' : ''}${esc(e.name)}</div>
    ${hpBar(e.hp, e.maxHp, 'enemy-hp')}
    <div class="unit-sub">
      ${e.block > 0 ? `<span class="block-badge">🛡 ${e.block}</span>` : ''}
      ${statusChips(e.status)}
    </div>
  </div>`;
}

function playerHtml(G) {
  const p = G.player, c = G.combat;
  return `<div class="unit player">
    <div class="unit-art priest">${priestArt()}${floatersHtml(G, 'player')}${burstsHtml(G, 'player')}</div>
    <div class="unit-name">🌊 The Tide-Priest</div>
    ${hpBar(p.hp, p.maxHp, 'player-hp')}
    <div class="unit-sub">
      ${c && c.block > 0 ? `<span class="block-badge">🛡 ${c.block}</span>` : ''}
      ${c ? statusChips(c.status) : ''}
    </div>
  </div>`;
}

export function hudHtml(G) {
  const p = G.player;
  const relics = p.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  return `<header class="hud">
    <div class="hud-title">🌊 THE NINTH TIDE</div>
    <div class="hud-item hp">❤️ <b>${p.hp}</b><span class="dim">/${p.maxHp}</span>
      <span class="mini-bar"><span style="width:${pct(p.hp, p.maxHp)}%"></span></span></div>
    <div class="hud-item">🪙 <b>${p.gold}</b></div>
    <div class="hud-item">🗺️ Floor <b>${p.floor}</b><span class="dim">/${ROWS}</span></div>
    <div class="hud-relics">${relics || '<span class="dim small">no relics yet</span>'}</div>
    <div class="hud-spacer"></div>
    <button class="hud-btn" data-act="deck" title="View deck (D)">🂡 Deck ${p.deck.length}</button>
    <button class="hud-btn" data-act="mappeek" title="View map (M)">🗺️ Map</button>
    <button class="hud-btn" data-act="mute" title="Toggle sound">${G.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function combatHtml(G) {
  const c = G.combat;
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(inst, {
      playable: costOf(inst) <= c.energy && !c.over,
      selected: c.selected === i,
      keyHint: i + 1,
      action: 'card', arg: i,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${10 + i}`,
    });
  }).join('');
  const hint = c.selected >= 0
    ? '🎯 Choose a target — or press Esc to cancel'
    : 'Click a card to play it · keys 1–9 select · E ends turn';
  return `<main class="stage combat-stage">
    <div class="battlefield">
      ${playerHtml(G)}
      <div class="enemies">${c.enemies.map((e, i) => enemyHtml(G, e, i)).join('')}</div>
    </div>
    <div class="combat-hint">${hint}</div>
    <div class="pile draw-pile" title="Draw pile"><div class="pile-card">🌊</div><span>${c.draw.length}</span><label>Draw</label></div>
    <div class="pile discard-pile" title="Discard pile"><div class="pile-card dim-card">🂠</div><span>${c.discard.length}</span><label>Discard</label></div>
    <div class="pile exhaust-pile" title="Exhaust pile"><div class="pile-card dim-card">🔥</div><span>${c.exhaust.length}</span><label>Exhaust</label></div>
    <div class="energy-orb" title="Energy"><b>${c.energy}</b><span>/${c.maxEnergy}</span><label>ENERGY</label></div>
    <button class="end-turn" data-act="endturn" ${c.over ? 'disabled' : ''}>END TURN ➤<small>Turn ${c.turn}</small></button>
    <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
  </main>`;
}

export function mapHtml(G, peek = false) {
  const { rows, byId } = G.map;
  const avail = new Set(G.available);
  const W = 860, H = 560;
  const pos = (node) => ({ x: 60 + node.x * (W - 120), y: H - 44 - (node.row / (ROWS - 1)) * (H - 92) });
  let edges = '';
  for (const row of rows) for (const node of row) for (const toId of node.edges) {
    const a = pos(node), b = pos(byId[toId]);
    const taken = node.visited && byId[toId].visited;
    const open = G.current === node.id && avail.has(toId);
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      class="edge ${taken ? 'taken' : ''} ${open ? 'open' : ''}"/>`;
  }
  let nodes = '';
  for (const row of rows) for (const node of row) {
    const { x, y } = pos(node);
    const meta = NODE_META[node.type];
    const state = G.current === node.id ? 'current' : node.visited ? 'visited'
      : avail.has(node.id) ? 'available' : 'locked';
    const r = node.type === 'boss' ? 25 : 16;
    const showLabel = state === 'available' || state === 'current' || node.type === 'boss';
    nodes += `<g class="map-node ${state}" transform="translate(${x},${y})"
        ${state === 'available' && !peek ? `data-act="node" data-arg="${node.id}"` : ''}>
      <circle r="${r}" fill="#0b3542" stroke="${meta.color}" stroke-width="${state === 'available' ? 4 : 2.5}"/>
      <text class="node-icon" y="2">${meta.icon}</text>
      ${showLabel ? `<text class="node-label" y="${r + 14}">${meta.label}</text>` : ''}
      ${state === 'current' ? '<text class="node-you" x="-22" y="5" style="text-anchor:end">YOU ▶</text>' : ''}
    </g>`;
  }
  const legend = Object.values(NODE_META)
    .map((m) => `<div class="legend-row"><span style="color:${m.color}">${m.icon}</span> ${m.label}</div>`).join('');
  return `<main class="stage map-stage">
    <div class="map-panel">
      <h2>🗺️ The Drowned Archipelago</h2>
      <p class="map-sub">${peek ? 'Your route so far — gold is the path taken.' : 'Choose your next island. The Chronarch waits at the top.'}</p>
      <svg class="map-svg" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>
    </div>
    <aside class="map-side">
      <h3>Legend</h3>${legend}
      <div class="map-stats">
        <div>❤️ HP <b>${G.player.hp}/${G.player.maxHp}</b></div>
        <div>🪙 Gold <b>${G.player.gold}</b></div>
        <div>🂡 Deck <b>${G.player.deck.length} cards</b></div>
        <div>🏺 Relics <b>${G.player.relics.length}</b></div>
      </div>
      ${peek ? '<button class="big-btn" data-act="closemodal">Close (Esc)</button>' : ''}
    </aside>
  </main>`;
}

function rewardHtml(G) {
  const r = G.reward;
  const cards = r.cards.map((inst, i) =>
    cardHtml(inst, { static: true, action: 'reward-card', arg: i })).join('');
  const relic = r.relic ? `<div class="reward-relic" data-act="reward-relic">
      <span class="reward-relic-icon">${RELIC_BY_ID[r.relic].icon}</span>
      <div><b>${esc(RELIC_BY_ID[r.relic].name)}</b><p>${esc(RELIC_BY_ID[r.relic].text)}</p></div>
      <span class="take-tag">${r.relicTaken ? 'TAKEN ✓' : 'TAKE'}</span></div>` : '';
  return `<div class="overlay"><div class="panel reward-panel">
    <h2>🏆 Victory!</h2>
    <p class="panel-sub">The tide gives back <b class="gold">🪙 ${r.gold} Gold</b>. Choose a card for your deck:</p>
    <div class="reward-cards">${cards}</div>
    ${relic}
    <button class="big-btn ghost" data-act="reward-skip">Skip card ➤</button>
  </div></div>`;
}

function shopHtml(G) {
  const s = G.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="card static sold">SOLD</div>'
    : cardHtml(item.inst, { static: true, price: item.price, action: 'shop-card', arg: i })).join('');
  const relic = s.relic ? `<div class="shop-relic ${s.relic.sold ? 'sold' : ''}" ${s.relic.sold ? '' : 'data-act="shop-relic"'}>
      <span class="reward-relic-icon">${RELIC_BY_ID[s.relic.id].icon}</span>
      <div><b>${esc(RELIC_BY_ID[s.relic.id].name)}</b><p>${esc(RELIC_BY_ID[s.relic.id].text)}</p></div>
      <span class="take-tag">${s.relic.sold ? 'SOLD' : `🪙 ${s.relic.price}`}</span></div>` : '';
  return `<main class="stage panel-stage"><div class="panel wide-panel">
    <h2>🛒 The Lantern Market</h2>
    <p class="panel-sub">"Everything the sea took, I sell back." &nbsp; You have <b class="gold">🪙 ${G.player.gold}</b></p>
    <div class="reward-cards">${cards}</div>
    ${relic}
    <div class="panel-actions">
      <button class="big-btn" data-act="shop-remove" ${s.removed || G.player.gold < s.removePrice ? 'disabled' : ''}>
        ✂️ Remove a card — 🪙 ${s.removePrice}${s.removed ? ' (done)' : ''}</button>
      <button class="big-btn ghost" data-act="leave">Leave ➤</button>
    </div>
    ${s.removing ? `<h3>Choose a card to remove:</h3><div class="deck-grid small-grid">${
      G.player.deck.map((inst, i) => cardHtml(inst, { static: true, action: 'shop-remove-card', arg: i })).join('')}</div>` : ''}
  </div></main>`;
}

function restHtml(G) {
  const heal = Math.round(G.player.maxHp * 0.3);
  return `<main class="stage panel-stage"><div class="panel">
    <h2>🔥 A Quiet Cove</h2>
    <p class="panel-sub">Warm sand, a driftwood fire, and a moment the tide cannot take.</p>
    ${G.restMode === 'upgrade'
      ? `<h3>Choose a card to upgrade:</h3><div class="deck-grid small-grid">${
          G.player.deck.map((inst, i) => inst.up
            ? cardHtml(inst, { static: true, playable: false })
            : cardHtml(inst, { static: true, action: 'rest-upgrade', arg: i })).join('')}</div>`
      : `<div class="choice-row">
          <button class="choice" data-act="rest-heal"><span>🛌</span><b>Rest</b><p>Heal ${heal} HP</p></button>
          <button class="choice" data-act="rest-smith"><span>🔨</span><b>Sharpen</b><p>Upgrade a card</p></button>
        </div>`}
  </div></main>`;
}

function eventHtml(G) {
  const ev = G.event;
  return `<main class="stage panel-stage"><div class="panel">
    <div class="event-icon">${ev.icon}</div>
    <h2>${esc(ev.title)}</h2>
    <p class="panel-sub event-body">${esc(ev.body)}</p>
    ${G.eventResult
      ? `<p class="event-result">${esc(G.eventResult)}</p><button class="big-btn" data-act="leave">Sail on ➤</button>`
      : `<div class="choice-col">${ev.choices.map((ch, i) =>
          `<button class="choice wide" data-act="event-choice" data-arg="${i}"><b>${esc(ch.label)}</b><p>${esc(ch.sub)}</p></button>`).join('')}</div>`}
  </div></main>`;
}

function treasureHtml(G) {
  const r = RELIC_BY_ID[G.treasureRelic];
  return `<main class="stage panel-stage"><div class="panel">
    <div class="event-icon">💎</div>
    <h2>A Sunken Vault</h2>
    <p class="panel-sub">Inside: <b class="gold">🪙 ${G.treasureGold} Gold</b> and something older than the flood.</p>
    <div class="reward-relic static-relic"><span class="reward-relic-icon">${r.icon}</span>
      <div><b>${esc(r.name)}</b><p>${esc(r.text)}</p></div></div>
    <button class="big-btn" data-act="treasure-take">Take everything ➤</button>
  </div></main>`;
}

function titleHtml(G) {
  return `<main class="stage title-stage">
    <div class="title-box">
      <div class="title-wave">🌊 ⚙️ 🌊</div>
      <h1>THE NINTH TIDE</h1>
      <p class="title-sub">A roguelike deckbuilder. Sail a drowned clockwork archipelago,
        build your deck island by island, and face the Drowned Chronarch before the ninth tide takes all.</p>
      <button class="big-btn huge" data-act="start">⛵ Set Sail</button>
      <div class="howto">
        <div><b>🗺️ Chart</b><p>Pick your path through 13 rows of islands — battles, elites, shops, shrines.</p></div>
        <div><b>🂡 Build</b><p>Win cards, relics and gold. Upgrade at coves, prune at markets.</p></div>
        <div><b>⚔️ Fight</b><p>3 energy a turn. Read enemy intents, stack Vulnerable, Burn and Block.</p></div>
      </div>
      <p class="title-keys">Mouse or keys <b>1–9</b> play cards · <b>E</b> end turn · <b>D</b> deck · <b>M</b> map · seed <b>${G.seed}</b></p>
    </div>
  </main>`;
}

function endHtml(G, victory) {
  const s = G.stats;
  const score = G.score;
  return `<main class="stage panel-stage"><div class="panel end-panel">
    <div class="event-icon">${victory ? '👑' : '🌊'}</div>
    <h2>${victory ? 'The Tide Recedes!' : 'Taken by the Tide'}</h2>
    <p class="panel-sub">${victory
      ? 'The Chronarch\'s gears grind to a stop. Dawn breaks over a drowned world — and for the first time in a century, the water is going down.'
      : 'The ninth tide closes over the archipelago. Somewhere below, a lantern still burns for the next priest.'}</p>
    <div class="score-grid">
      <div><span>${s.floors}</span><label>Floors climbed</label></div>
      <div><span>${s.kills}</span><label>Enemies felled</label></div>
      <div><span>${s.cardsPlayed}</span><label>Cards played</label></div>
      <div><span>${s.damage}</span><label>Damage dealt</label></div>
      <div><span>${G.player.deck.length}</span><label>Deck size</label></div>
      <div><span>${G.player.relics.length}</span><label>Relics</label></div>
    </div>
    <div class="final-score">SCORE <b>${score}</b></div>
    <button class="big-btn huge" data-act="restart">⛵ Sail Again</button>
  </div></main>`;
}

function deckOverlay(G) {
  const sorted = G.player.deck.slice().sort((a, b) =>
    defOf(a).name.localeCompare(defOf(b).name) || (a.up ? 1 : 0) - (b.up ? 1 : 0));
  return `<div class="overlay"><div class="panel wide-panel deck-panel">
    <h2>🂡 Your Deck (${sorted.length})</h2>
    <div class="deck-grid">${sorted.map((inst) => cardHtml(inst, { static: true })).join('')}</div>
    <button class="big-btn" data-act="closemodal">Close (Esc)</button>
  </div></div>`;
}

export function render(G) {
  let body = '';
  if (G.screen === 'title') body = titleHtml(G);
  else if (G.screen === 'map') body = mapHtml(G);
  else if (G.screen === 'combat' || G.screen === 'reward') body = combatHtml(G);
  else if (G.screen === 'shop') body = shopHtml(G);
  else if (G.screen === 'rest') body = restHtml(G);
  else if (G.screen === 'event') body = eventHtml(G);
  else if (G.screen === 'treasure') body = treasureHtml(G);
  else if (G.screen === 'victory') body = endHtml(G, true);
  else if (G.screen === 'defeat') body = endHtml(G, false);

  let overlay = '';
  if (G.screen === 'reward') overlay = rewardHtml(G);
  if (G.modal === 'deck') overlay += deckOverlay(G);
  if (G.modal === 'map') overlay += `<div class="overlay">${mapHtml(G, true)}</div>`;

  return `${backdrop()}
    ${G.screen === 'title' ? '' : hudHtml(G)}
    ${body}
    ${G.banner ? `<div class="banner">${esc(G.banner)}</div>` : ''}
    ${overlay}`;
}
