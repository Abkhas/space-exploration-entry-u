// THE BLOOM FRONT — the event as terrain, not a timer.
// One job: the front's line across PERSEPHONE's face per shot, which fields
// are spent per shot, and the front render. The line sweeps DOWN the face
// (180 -> 300 -> 520): fields above it are SPENT (dark), fields below it
// are UNBLOOMED (dark), and only the line itself blooms. The front is the
// clock, the fuel source and the route — one bright thing, not three systems.
// Live play has no shot number, so the front advances with the sol instead.
export const FRONT = {
  lineY: { 1: 180, 2: 300, 4: 520 }, // shot 3 is the underbloom — no front
  spent: {
    1: ['FALLOW'],
    2: ['FALLOW', 'CALYX'],
    4: ['FALLOW', 'CALYX', 'COROLLA', 'STAMEN SPIRE', 'PETAL DRIFT', 'AMBER FIELD', 'MOTH ROAD'],
  },
  liveY: { 18: 180, 19: 300, 20: 410, 21: 520 },
};

export function frontLineY(st) {
  if (st.shot && FRONT.lineY[st.shot] !== undefined) return FRONT.lineY[st.shot];
  // live play: the front advances with the sol, and stays at its furthest
  // advance once the bloom is spent (sol 21+) — it never jumps back.
  if (st.sol >= 21) return 520;
  return FRONT.liveY[st.sol] ?? 180;
}

export function frontSpent(st) {
  if (st.shot && FRONT.spent[st.shot]) return FRONT.spent[st.shot];
  if (st.sol >= 21) return FRONT.spent[4];
  if (st.sol >= 19) return FRONT.spent[2];
  return FRONT.spent[1];
}

export function frontSpentNote(name) {
  return 'SPENT';
}

const FONT = '"ui-monospace", Menlo, Consolas, monospace';
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// THE BLOOM FRONT: a glowing gold-green band across PERSEPHONE's face at
// line y, clipped to the sphere, with petal scallops along its lower edge.
// Fields above the band read spent-dark; the band is the only light on
// the face — the event, not a body.
export function drawFront(ctx, cx, cy, r, lineY) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  // the band itself: gold core, green edges
  const band = ctx.createLinearGradient(0, lineY - 14, 0, lineY + 14);
  band.addColorStop(0, 'rgba(168,224,99,0)');
  band.addColorStop(0.35, 'rgba(168,224,99,0.85)');
  band.addColorStop(0.5, 'rgba(255,209,102,0.95)');
  band.addColorStop(0.65, 'rgba(168,224,99,0.85)');
  band.addColorStop(1, 'rgba(168,224,99,0)');
  ctx.fillStyle = band;
  ctx.fillRect(cx - r, lineY - 14, r * 2, 28);
  // petal scallops hanging below the band — the bloom opening downward
  const rnd = mulberry32(400);
  ctx.fillStyle = 'rgba(255,209,102,0.55)';
  for (let x = cx - r + 12; x < cx + r - 12; x += 26) {
    const w = 9 + rnd() * 8, h = 8 + rnd() * 14;
    ctx.beginPath();
    ctx.ellipse(x, lineY + 12 + h * 0.4, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // spent dark above the band: the front has passed, the light is gone
  const spent = ctx.createLinearGradient(0, cy - r, 0, lineY);
  spent.addColorStop(0, 'rgba(5,5,8,0.55)');
  spent.addColorStop(1, 'rgba(5,5,8,0)');
  ctx.fillStyle = spent;
  ctx.fillRect(cx - r, cy - r, r * 2, lineY - (cy - r));
  ctx.restore();
  // the front's label, centered on the band above it, on a dark plate —
  // the petal scallops rise into the label line and would eat its letters
  // (round-1 fix: "THE BLOOM FRONT" read "HE BLOOM FRON…"). The left
  // end is cut by the sphere's rim; the right end crowds the field notes.
  ctx.fillStyle = 'rgba(5,5,2,0.88)';
  ctx.fillRect(cx - 72, lineY - 36, 144, 20);
  ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 1;
  ctx.strokeRect(cx - 72, lineY - 36, 144, 20);
  ctx.font = `700 11px ${FONT}`;
  ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
  ctx.fillText('THE BLOOM FRONT', cx, lineY - 22);
}
