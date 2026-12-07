// THE BLOOM-MOTHS — small glowing guides on the front, never cargo.
// One job: the moth-road slipstream (the scan discovery), the moth render,
// and the plotted slipstream leg. The moths are locals: the ship FOLLOWS
// them — it never escorts them. They read as small (insect-scale, many,
// glowing wing-dots), clearly not megafauna: each moth is a 3-pixel glow
// with two wing ticks, and there are dozens of them, never one big body.
const FONT = '"ui-monospace", Menlo, Consolas, monospace';
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Moth positions along the front line: deterministic, same swarm every run.
// A moth is a glow dot with two wing ticks; the swarm hugs the front.
export function mothPositions(lineY, n = 16) {
  const rnd = mulberry32(1207);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      x: 130 + rnd() * 340,
      y: lineY - 10 + rnd() * 24,
      s: 0.7 + rnd() * 0.7,
      a: 0.5 + rnd() * 0.5,
    });
  }
  return out;
}

export function drawMoth(ctx, x, y, s = 1, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alpha;
  // wings: two small ticks, gold-green
  ctx.strokeStyle = 'rgba(255,233,168,0.9)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-5, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, 4); ctx.stroke();
  // body glow
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawMothSwarm(ctx, lineY) {
  for (const m of mothPositions(lineY)) drawMoth(ctx, m.x, m.y, m.s, m.a);
}

// The moth-road slipstream, plotted after the scan: a dashed gold leg from
// COROLLA to MOTH ROAD, the new leg the scan discovery adds to the map.
// The slipstream is what makes the pinched route flyable: -3 LIGHT per leg.
export function drawMothRoad(ctx, from, to) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
  ctx.setLineDash([]);
  // moths riding the slipstream itself
  const n = 7;
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    drawMoth(ctx, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t - 6, 0.9, 0.9);
  }
  // the label, short: the "-3 LIGHT/leg" figure lives in the MOTH-ROAD
  // board, not on the map (round-1 fix: the long label crowded STAMEN).
  ctx.font = `700 11px ${FONT}`;
  ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
  ctx.fillText('THE MOTH-ROAD — SLIPSTREAM', (from.x + to.x) / 2, (from.y + to.y) / 2 - 18);
  ctx.restore();
}
