// Branching archipelago map: 13 rows, boss at the top, every node reachable
// from the row below it and able to reach the row above.
export const NODE_META = {
  battle:   { icon: '⚔️', label: 'Battle', color: '#ff7a59' },
  elite:    { icon: '💀', label: 'Elite', color: '#ff5d73' },
  rest:     { icon: '🔥', label: 'Rest', color: '#ffb454' },
  shop:     { icon: '🛒', label: 'Shop', color: '#ffd166' },
  event:    { icon: '❓', label: 'Event', color: '#c792ea' },
  treasure: { icon: '💎', label: 'Treasure', color: '#5fb2e8' },
  boss:     { icon: '👑', label: 'Boss', color: '#ffd166' },
};
export const ROWS = 13;

function nodeType(rng, row) {
  if (row === 0) return 'battle';
  if (row === ROWS - 1) return 'boss';
  if (row === ROWS - 2) return 'rest';
  if (row === 6) return rng.chance(0.6) ? 'treasure' : 'event';
  const r = rng.next();
  if (row >= 3 && r < 0.14) return 'elite';
  if (r < 0.28) return 'event';
  if (r < 0.40) return 'rest';
  if (r < 0.52) return 'shop';
  return 'battle';
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < ROWS; row++) {
    const count = row === ROWS - 1 ? 1 : row === 0 ? 3 : rng.int(2, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0.5 : 0.5 + (i - (count - 1) / 2) * 0.23 + (rng.next() - 0.5) * 0.04;
      nodes.push({ id: `${row}-${i}`, row, col: i, x, type: nodeType(rng, row), edges: [], visited: false });
    }
    rows.push(nodes);
  }
  // Connect each node upward to the nearest 1–2 nodes in the next row,
  // then patch any next-row node left without a parent.
  for (let row = 0; row < ROWS - 1; row++) {
    const cur = rows[row], nxt = rows[row + 1];
    for (const n of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
      n.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) n.edges.push(sorted[1].id);
    }
    for (const m of nxt) {
      if (!cur.some((n) => n.edges.includes(m.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        nearest.edges.push(m.id);
      }
    }
  }
  const byId = {};
  for (const row of rows) for (const n of row) byId[n.id] = n;
  return { rows, byId };
}
