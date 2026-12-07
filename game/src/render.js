// THE PERSEPHONE BLOOM — canvas renderer. One 1280x720 frame per shot, drawn
// from the reconciled state in state.js, so the four screenshots agree.
// Black void, gold-green bloom: a dark world flowering once in 400 years,
// a glowing front sweeping its face, moths riding the light.
import { FIELDS, LEGS, ORPHEUS, DEMETER, POLLEN, legCost, routeTotal } from './worlds.js';
import { DILEMMA } from './state.js';
import { frontLineY, frontSpent, drawFront } from './bloom.js';
import { drawMothSwarm, drawMothRoad, drawMoth } from './moths.js';

export const W = 1280, H = 720;
const FONT = '"ui-monospace", Menlo, Consolas, monospace';
const PERSEPHONE = { x: 300, y: 350, r: 200 };

// Deterministic stars: same sky every run, no Math.random in a shot.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const stars = (() => {
  const rnd = mulberry32(20261207);
  const out = [];
  for (let i = 0; i < 220; i++) out.push({ x: rnd() * W, y: rnd() * H, r: rnd() * 1.4 + 0.3, a: 0.25 + rnd() * 0.6 });
  return out;
})();

function bg(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#05070a'); g.addColorStop(0.55, '#0d0a06'); g.addColorStop(1, '#030304');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint gold-green nebula blobs
  for (const [x, y, r, c] of [[220, 140, 260, 'rgba(255,209,102,0.05)'], [1050, 520, 300, 'rgba(168,224,99,0.05)'], [640, 640, 280, 'rgba(255,184,77,0.04)']]) {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (const s of stars) {
    ctx.globalAlpha = s.a; ctx.fillStyle = '#ffe9c4';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
}

function panel(ctx, x, y, w, h, fill = 'rgba(10,8,4,0.85)', stroke = 'rgba(255,209,102,0.45)') {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function text(ctx, s, x, y, size = 13, color = '#f5ead0', bold = false, align = 'left') {
  ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function wrapText(ctx, s, x, y, maxW, size = 13, color = '#f5ead0', lh = 18) {
  ctx.font = `${size}px ${FONT}`;
  const words = s.split(' '); let line = '', yy = y;
  for (const wd of words) {
    const test = line ? line + ' ' + wd : wd;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillStyle = color; ctx.fillText(line, x, yy); line = wd; yy += lh;
    } else line = test;
  }
  if (line) { ctx.fillStyle = color; ctx.fillText(line, x, yy); }
  return yy + lh;
}

// PERSEPHONE: a dark sphere, near-black with faint gold-green bands — a dead
// world, lit only where the bloom front crosses it. The front band (bloom.js)
// is the only bright thing on the face.
function drawPersephone(ctx, st) {
  const { x, y, r } = PERSEPHONE;
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
  g.addColorStop(0, '#3a2f14'); g.addColorStop(0.25, '#1c1508'); g.addColorStop(1, '#05070a');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // faint bands, clipped to the sphere
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffd166';
  for (let i = -2; i <= 2; i++) ctx.fillRect(x - r, y + i * r * 0.38 - r * 0.07, r * 2, r * 0.14);
  ctx.globalAlpha = 1;
  // the bloom front: the event sweeping the face
  drawFront(ctx, x, y, r, frontLineY(st));
  ctx.restore();
  // sphere rim light, gold from DEMETER's side
  ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, -1.2, 0.9); ctx.stroke();
  // name + subtitle stacked ABOVE the sphere: the bottom of the face is
  // covered by the log panel on map shots, so nothing may hang below it.
  text(ctx, 'PERSEPHONE', x, y - r - 24, 14, '#f5ead0', true, 'center');
  text(ctx, 'THE BLOOMING WORLD', x, y - r - 8, 11, '#b8a888', false, 'center');
}

// A bloom-field: a small glowing node on PERSEPHONE's face. A spent field is
// greyed and crossed — the front has passed it and its light is gone.
function drawField(ctx, f, opts = {}) {
  const { x, y, r } = f;
  const spent = !!opts.spent;
  if (spent) {
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,160,160,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - r * 0.55, y - r * 0.55); ctx.lineTo(x + r * 0.55, y + r * 0.55);
    ctx.moveTo(x + r * 0.55, y - r * 0.55); ctx.lineTo(x - r * 0.55, y + r * 0.55); ctx.stroke();
  } else {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, f.color); g.addColorStop(1, '#141005');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,168,0.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke();
  }
  if (opts.label !== false) {
    text(ctx, f.name, x, y - r - 8, 13, spent ? '#8a8a8a' : '#f5ead0', true, 'center');
    // a spent field reads by its cross and grey name alone — the "SPENT"
    // note under every crossed field is redundant, and on arrival it sits
    // on the front label's plate (round-2 fix). FALLOW keeps its note:
    // it is not a leg endpoint, so the map would not otherwise name it lost.
    const noteText = spent ? (f.name === 'FALLOW' ? 'SPENT' : '') : (typeof opts.note === 'string' ? opts.note : f.note);
    if (noteText) text(ctx, noteText, x, y + r + 16, 10, spent ? '#8a8a8a' : '#b8a888', false, 'center');
  }
}

// DEMETER, the sun: a gold glow at the frame's top-right edge.
function drawDemeter(ctx) {
  const { x, y, r } = DEMETER;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
  g.addColorStop(0, 'rgba(255,209,102,0.9)');
  g.addColorStop(0.3, 'rgba(255,184,77,0.45)');
  g.addColorStop(1, 'rgba(255,184,77,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'DEMETER', x - 8, y + r + 18, 11, '#ffe9a8', true, 'right');
}

// ORPHEUS STATION: a ring station with spokes and a hub. Dark and unlit on
// shots 1-2 (a station in permanent shadow); on arrival it is lit gold, its
// shutters open, moths swarming it — the delivery visibly changes the map.
function drawOrpheus(ctx, lit) {
  const { x, y, r } = ORPHEUS;
  ctx.save(); ctx.translate(x, y);
  if (lit) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3);
    g.addColorStop(0, 'rgba(255,209,102,0.5)');
    g.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = lit ? '#ffd166' : '#5a5a5a'; ctx.lineWidth = lit ? 4 : 3;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
  }
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a3a3a';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
  // docking arms
  ctx.strokeStyle = lit ? '#ffd166' : '#5a5a5a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(-r - 18, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(r + 18, 0); ctx.stroke();
  ctx.restore();
  text(ctx, 'ORPHEUS STATION', x, y - r - 10, 12, lit ? '#ffe9a8' : '#8a8a8a', true, 'center');
  text(ctx, lit ? 'LIT — THE DARK HAS LIGHT' : 'DARK — WAITING FOR LIGHT', x, y + r + 16, 10, lit ? '#a8e063' : '#8a8a8a', false, 'center');
  if (lit) {
    // the moths swarm the station as it lights up — the locals celebrate
    const swarm = [[x - 44, y - 30], [x + 40, y - 38], [x + 52, y + 8], [x - 50, y + 22], [x + 18, y - 48], [x - 12, y + 46]];
    for (const [mx, my] of swarm) drawMoth(ctx, mx, my, 1, 0.95);
  }
}

// SV NECTAR: a light-trawler — dart hull with a gold light-scoop at the nose
// and a green-gold thrust plume. The scoop is the silhouette: it gathers
// bloom-light as it rides the front.
export function drawShip(ctx, x, y, angle = -0.5, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
  const plume = ctx.createLinearGradient(-14, 0, -72, 0);
  plume.addColorStop(0, 'rgba(168,224,99,0.9)'); plume.addColorStop(0.5, 'rgba(255,209,102,0.6)');
  plume.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = plume;
  ctx.beginPath(); ctx.moveTo(-12, -3); ctx.lineTo(-72, -9); ctx.lineTo(-72, 9); ctx.lineTo(-12, 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f5ead0';
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, -10); ctx.lineTo(-6, 0); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill();
  // the light-scoop: a gold arc at the nose, open to the front
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(14, 0, 8, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#ffb84d'; ctx.beginPath(); ctx.arc(2, 0, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function topBar(ctx, st) {
  ctx.fillStyle = 'rgba(5,5,8,0.92)'; ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = 'rgba(255,209,102,0.4)'; ctx.fillRect(0, 34, W, 1);
  text(ctx, 'THE PERSEPHONE BLOOM', 16, 22, 15, '#ffd166', true);
  text(ctx, 'SV NECTAR · CAPT. AMARA DIALLO', 270, 22, 12, '#b8a888');
  const right = `SOL ${st.sol} · LIGHT ${st.light}/${st.lightMax} · HULL ${st.hull}% · POLLEN ${st.pollen}/${st.pollenMax}`;
  text(ctx, right, W - 16, 22, 12, '#f5ead0', true, 'right');
}

function bottomBar(ctx, st) {
  ctx.fillStyle = 'rgba(5,5,8,0.92)'; ctx.fillRect(0, 686, W, 34);
  ctx.fillStyle = 'rgba(255,209,102,0.4)'; ctx.fillRect(0, 686, W, 1);
  const figs = [
    `LIGHT ${st.light}/${st.lightMax}`, `HULL ${st.hull}%`, `CREW ${st.crew}`,
    `BLOOM ${st.bloom}%`, `FIELDS ${st.fields}/${st.fieldsMax}`,
    `CONTRACTS ${st.contracts}/${st.contractsMax}`, `POLLEN ${st.pollen}/${st.pollenMax}`,
    `FRONT DUE SOL ${st.frontSol}`,
  ];
  text(ctx, figs.join('   ·   '), 16, 708, 12, '#ffe9c4');
}

function logPanel(ctx, x, y, w, h, title, lines) {
  panel(ctx, x, y, w, h);
  text(ctx, title, x + 12, y + 20, 12, '#ffd166', true);
  const all = [];
  for (const ln of lines) all.push(...wrapLines(ctx, ln, w - 24, 12));
  const maxLines = Math.floor((h - 42) / 18) + 1;
  const shown = all.slice(-maxLines);
  shown.forEach((ln, i) => text(ctx, ln, x + 12, y + 42 + i * 18, 12, '#f5ead0'));
}
function wrapLines(ctx, s, maxW, size = 13) {
  ctx.font = `${size}px ${FONT}`;
  const words = s.split(' '); const out = []; let line = '';
  for (const wd of words) {
    const test = line ? line + ' ' + wd : wd;
    if (ctx.measureText(test).width > maxW && line) { out.push(line); line = wd; }
    else line = test;
  }
  if (line) out.push(line);
  return out;
}

function dilemmaBox(ctx, x, y, w, h) {
  // Chained layout: every block is wrapped and the next starts after the
  // last wrapped line — a long title or math line can never sit on the
  // block below it (round-1 fix: the fixed offsets collided).
  panel(ctx, x, y, w, h, 'rgba(30,20,4,0.9)', 'rgba(255,209,102,0.65)');
  let yy = y + 22;
  text(ctx, 'A CHOICE, CAPTAIN', x + 14, yy, 12, '#ffb84d', true);
  yy += 24;
  yy = wrapText(ctx, DILEMMA.title, x + 14, yy, w - 28, 14, '#ffd166', 18);
  yy += 4;
  yy = wrapText(ctx, DILEMMA.body, x + 14, yy, w - 28, 12, '#f5ead0', 16);
  yy += 6;
  yy = wrapText(ctx, DILEMMA.math, x + 14, yy, w - 28, 12, '#ff9d5c', 16);
  yy += 6;
  yy = wrapText(ctx, DILEMMA.opt1, x + 14, yy, w - 28, 11, '#ffe9c4', 15);
  yy += 2;
  wrapText(ctx, DILEMMA.opt2, x + 14, yy, w - 28, 11, '#ffe9c4', 15);
}

// ---- shared map: PERSEPHONE + fields + route arcs + ship + moths ----
function drawMap(ctx, st, focus, hidden = [], hideNotes = []) {
  const spent = frontSpent(st);
  const notes = st.notes || {};
  // DEMETER first (behind everything), then the sphere, then the fields
  drawDemeter(ctx);
  drawPersephone(ctx, st);
  // route arcs between the fields, in leg order
  ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  const order = ['CALYX', 'COROLLA', 'STAMEN SPIRE', 'PETAL DRIFT', 'AMBER FIELD', 'MOTH ROAD', 'NIGHTFALL'];
  for (let i = 0; i < order.length - 1; i++) {
    const a = FIELDS.find((f) => f.name === order[i]);
    const b = FIELDS.find((f) => f.name === order[i + 1]);
    if (hidden.includes(a.name) || hidden.includes(b.name)) continue;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // ORPHEUS leg: NIGHTFALL -> ORPHEUS
  ctx.beginPath(); ctx.moveTo(485, 300); ctx.lineTo(ORPHEUS.x, ORPHEUS.y); ctx.stroke();
  ctx.setLineDash([]);
  // the moths ride the front line
  drawMothSwarm(ctx, frontLineY(st));
  for (const f of FIELDS) {
    if (hidden.includes(f.name)) continue;
    drawField(ctx, f, { spent: spent.includes(f.name), note: hideNotes.includes(f.name) ? '' : notes[f.name] });
  }
  drawOrpheus(ctx, st.mode === 'arrival');
  if (focus) {
    ctx.strokeStyle = 'rgba(255,233,168,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(focus.x, focus.y, focus.r + 12, 0, Math.PI * 2); ctx.stroke();
  }
}

function routeTable(ctx, x, y, w, st) {
  // On arrival the front has spent legs 1-6 and the detours 8-10: they strike
  // through as SPENT, leg 7 reads FLOWN, and the footer names the loss.
  // This is the ledger design change: the taking re-prices the route, not
  // just the map.
  const arrival = st.mode === 'arrival';
  const spentLegs = arrival ? [1, 2, 3, 4, 5, 6, 8, 9, 10] : [];
  // always room for the second line: the total is split — one line
  // overflows the 330px panel (round-1 fix).
  const h = 34 + LEGS.length * 21 + 30 + 21;
  panel(ctx, x, y, w, h);
  text(ctx, 'ROUTE — TEN PRICED LEGS', x + 12, y + 22, 12, '#ffd166', true);
  LEGS.forEach((leg, i) => {
    const yy = y + 46 + i * 21;
    const cost = legCost(leg, st.slipstream);
    const label = `${String(leg.n).padStart(2, ' ')}  ${leg.from} -> ${leg.to}${leg.detour ? '  (detour)' : ''}`;
    if (spentLegs.includes(leg.n)) {
      text(ctx, label, x + 12, yy, 12, '#6a6a72');
      ctx.font = `12px ${FONT}`;
      const tw = ctx.measureText(label).width;
      ctx.strokeStyle = 'rgba(255,107,107,0.85)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + 12, yy - 4); ctx.lineTo(x + 12 + tw, yy - 4); ctx.stroke();
      text(ctx, 'SPENT', x + w - 12, yy, 12, '#ff6b6b', true, 'right');
    } else if (arrival && leg.n === 7) {
      text(ctx, label, x + 12, yy, 12, '#f5ead0');
      text(ctx, `${leg.base} -> ${cost} FLOWN`, x + w - 12, yy, 12, '#a8e063', true, 'right');
    } else {
      text(ctx, label, x + 12, yy, 12, leg.detour ? '#b8a888' : '#f5ead0');
      text(ctx, `${leg.base}${st.slipstream ? ' -> ' + cost : ''}`, x + w - 12, yy, 12, st.slipstream ? '#a8e063' : '#f5ead0', true, 'right');
    }
  });
  const total = routeTotal(st.slipstream);
  text(ctx, `TOTAL ${total} LIGHT vs TANK ${st.lightMax}`, x + 12, y + h - 31, 11, '#ff9d5c', true);
  if (arrival) text(ctx, 'THE FRONT TOOK THE FIELDS — ORPHEUS HAS THE LIGHT', x + 12, y + h - 10, 11, '#ff6b6b', true);
  else text(ctx, 'LIGHT IS THE DECISION', x + 12, y + h - 10, 11, '#ff9d5c', true);
}

function mothRoadBoard(ctx, x, y, w, st) {
  const h = 132;
  panel(ctx, x, y, w, h, 'rgba(12,16,4,0.88)', 'rgba(168,224,99,0.6)');
  text(ctx, 'MOTH-ROAD — SLIPSTREAM', x + 12, y + 22, 12, '#a8e063', true);
  const lines = [
    '· SLIPSTREAM FOUND — ALL LEGS -3 LIGHT',
    '· 16 MOTHS RIDING THE FRONT',
    '· FRONT DUE SOL 23 — RIDE IT OR LOSE IT',
  ];
  lines.forEach((ln, i) => text(ctx, ln, x + 12, y + 46 + i * 20, 12, '#e8f5d0'));
  text(ctx, 'FRONT = CLOCK, FUEL, ROUTE', x + 12, y + 110, 11, '#ffd166', true);
  text(ctx, 'FOLLOW THE MOTHS. THEY KNOW THE WAY.', x + 12, y + 128, 11, '#a8e063');
}

function pollenBoard(ctx, x, y, w, st) {
  // five rows + a footer: the footer sits BELOW the last row, not on it
  // (round-1 fix: at h=118 the footer struck through POLLEN 4).
  const h = 34 + 5 * 20 + 30;
  panel(ctx, x, y, w, h);
  text(ctx, 'POLLEN — THE DELIVERY', x + 12, y + 22, 12, '#ffd166', true);
  POLLEN.forEach((p, i) => {
    const got = i < st.pollen;
    text(ctx, `${got ? '✦' : '○'}  POLLEN ${p.n} — ${p.name}`, x + 12, y + 46 + i * 20, 12, got ? '#a8e063' : '#b8a888');
    text(ctx, p.where, x + w - 12, y + 46 + i * 20, 11, '#b8a888', false, 'right');
  });
  text(ctx, `POLLEN ${st.pollen}/${st.pollenMax} — DELIVERED TO ORPHEUS`, x + 12, y + h - 10, 11, '#ffd166', true);
}

// ---- the four shots ----
function shotCover(ctx, st) {
  bg(ctx);
  drawMap(ctx, st, null);
  // SV NECTAR rides the front line itself, thrust bright behind it
  drawShip(ctx, 430, 190, -0.35, 1.3);
  dilemmaBox(ctx, 800, 56, 330, 236);
  logPanel(ctx, 16, 520, 480, 150, 'DISCOVERY LOG', st.log);
  text(ctx, 'WASD thrust · 1-7 select · ENTER fly · SPACE scan · B burn bloom · U underbloom · R restart', 520, 676, 11, '#b8a888');
  topBar(ctx, st); bottomBar(ctx, st);
}

function shotScan(ctx, st) {
  bg(ctx);
  // COROLLA's and NIGHTFALL's map notes are hidden on this shot: the
  // moth-road label would stack on NIGHTFALL's "LAST FIELD" note, and
  // COROLLA's "SCAN HERE" note on the label itself (round-3 fix).
  drawMap(ctx, st, FIELDS.find((f) => f.name === 'COROLLA'), [], ['COROLLA', 'NIGHTFALL']);
  // scan rings on COROLLA
  const co = FIELDS.find((f) => f.name === 'COROLLA');
  ctx.strokeStyle = 'rgba(168,224,99,0.85)'; ctx.lineWidth = 2;
  for (const rr of [50, 76, 102]) { ctx.beginPath(); ctx.arc(co.x, co.y, rr, 0, Math.PI * 2); ctx.stroke(); }
  // the scan rings on COROLLA — the caption is the log + the MOTH-ROAD
  // board, not a third text on the map (round-1 fix: it crowded STAMEN).
  drawMothRoad(ctx, co, FIELDS.find((f) => f.name === 'MOTH ROAD'));
  // the ship rides the front at its new line
  drawShip(ctx, 420, 300, -0.35, 1.3);
  routeTable(ctx, 800, 56, 330, st);
  mothRoadBoard(ctx, 800, 380, 330, st);
  logPanel(ctx, 16, 520, 480, 150, 'DISCOVERY LOG', st.log);
  topBar(ctx, st); bottomBar(ctx, st);
}

function shotUnderbloom(ctx, st) {
  // THE UNDERBLOOM: beneath the canopy — full-bleed macro view. Giant
  // luminous petals, dense pollen motes, the ship's lamp-beam, moths
  // guiding the way out. A different scale from the orbital chart:
  // macro, not depth.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d1206'); g.addColorStop(0.6, '#070b03'); g.addColorStop(1, '#020302');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // giant petals, gold-green, curved across the frame
  const petals = [
    { x: 180, y: 120, rx: 200, ry: 90, rot: 0.5, c: 'rgba(255,209,102,0.16)' },
    { x: 1080, y: 180, rx: 220, ry: 100, rot: -0.4, c: 'rgba(168,224,99,0.14)' },
    { x: 120, y: 560, rx: 190, ry: 80, rot: -0.3, c: 'rgba(168,224,99,0.12)' },
    { x: 1120, y: 580, rx: 210, ry: 95, rot: 0.35, c: 'rgba(255,209,102,0.13)' },
  ];
  for (const p of petals) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,168,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // petal veins
  ctx.strokeStyle = 'rgba(255,233,168,0.18)'; ctx.lineWidth = 1.5;
  for (const [x0, y0, x1, y1] of [[180, 120, 330, 210], [1080, 180, 930, 270], [120, 560, 280, 480], [1120, 580, 960, 490]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  // dense pollen motes (200, same seed, same order)
  const rnd = mulberry32(5150);
  for (let i = 0; i < 200; i++) {
    const x = 60 + rnd() * 1160, y = 60 + rnd() * 600;
    ctx.globalAlpha = 0.3 + rnd() * 0.6;
    ctx.fillStyle = ['#ffd166', '#a8e063', '#ffe9a8'][i % 3];
    ctx.beginPath(); ctx.arc(x, y, 1.5 + rnd() * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // canopy ruler (left of the log panel) — 0m at the canopy top
  text(ctx, '0m', 515, 48, 11, '#b8a888');
  text(ctx, '40m', 515, 360, 11, '#b8a888');
  text(ctx, '80m', 515, 640, 11, '#b8a888', true);
  ctx.strokeStyle = 'rgba(184,168,136,0.4)';
  ctx.beginPath(); ctx.moveTo(505, 40); ctx.lineTo(505, 650); ctx.stroke();
  // the ship's lamp-beam: a cone of light down into the canopy, and the
  // moths guiding the way out along it
  ctx.fillStyle = 'rgba(255,233,168,0.10)';
  ctx.beginPath(); ctx.moveTo(628, 300); ctx.lineTo(652, 300); ctx.lineTo(700, 560); ctx.lineTo(580, 560); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,0.22)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(628, 300); ctx.lineTo(580, 560); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(652, 300); ctx.lineTo(700, 560); ctx.stroke();
  // the moths, guiding the way out in a rising path
  const guide = [[640, 560], [628, 480], [652, 410], [636, 340], [644, 270]];
  for (const [mx, my] of guide) drawMoth(ctx, mx, my, 1.2, 1);
  text(ctx, 'THE MOTHS SHOW THE WAY OUT', 700, 300, 11, '#ffd166', true, 'left');
  drawShip(ctx, 640, 300, Math.PI / 2, 1.6);
  // heart-pollen: a glowing cache at the canopy floor
  ctx.fillStyle = 'rgba(255,209,102,0.25)';
  ctx.beginPath(); ctx.ellipse(640, 580, 120, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  for (const [hx, hy] of [[600, 570], [640, 590], [680, 568]]) {
    ctx.beginPath(); ctx.arc(hx, hy, 5, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'HEART-POLLEN — THE CANOPY’S GIFT', 640, 655, 12, '#ffd166', true, 'center');
  panel(ctx, 380, 56, 520, 74, 'rgba(10,8,4,0.9)', 'rgba(168,224,99,0.65)');
  text(ctx, 'HEART-POLLEN FOUND — THE UNDERBLOOM GLOWS', 640, 86, 15, '#a8e063', true, 'center');
  text(ctx, 'THE MOTHS REMEMBER THE WAY HOME · POLLEN 2/5', 640, 110, 12, '#f5ead0', false, 'center');
  // pollen gauge: the delivery, read live from state
  panel(ctx, 380, 140, 520, 44, 'rgba(10,8,4,0.9)', 'rgba(255,184,77,0.65)');
  text(ctx, `POLLEN ${st.pollen}/${st.pollenMax} — HEART-POLLEN · TENDRILS HULL ${st.hull}%`, 640, 158, 12, '#ffd166', true, 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(400, 166, 480, 10);
  const pg = ctx.createLinearGradient(400, 0, 880, 0);
  pg.addColorStop(0, '#a8e063'); pg.addColorStop(1, '#ffd166');
  ctx.fillStyle = pg; ctx.fillRect(400, 166, 480 * (st.pollen / st.pollenMax), 10);
  logPanel(ctx, 16, 520, 480, 150, 'UNDERBLOOM LOG', st.log);
  text(ctx, 'TENDRIL SCRAPE HULL 90 -> 82 (-8) · POLLEN 2/5 · HEART-POLLEN FOUND', 16, 500, 12, '#ff9d9d', true);
  topBar(ctx, st); bottomBar(ctx, st);
}

function shotArrival(ctx, st) {
  bg(ctx);
  // The front has swept to y=520: the last field is spent, and the route
  // table strikes its legs through. ORPHEUS is lit — the delivery is the
  // visible change on the map.
  drawMap(ctx, st, null);
  // SV NECTAR docked at ORPHEUS, a small docking burn still lit
  drawShip(ctx, 555, 170, 0, 1.0);
  panel(ctx, 700, 56, 440, 108, 'rgba(10,8,4,0.9)', 'rgba(168,224,99,0.7)');
  text(ctx, 'ORPHEUS OPENS ITS SHUTTERS', 920, 92, 20, '#a8e063', true, 'center');
  text(ctx, '5 POLLEN SAFE — THE DARK HAS LIGHT TO BURN', 920, 122, 14, '#ffd166', true, 'center');
  text(ctx, 'PRESS R TO SAIL AGAIN', 920, 148, 12, '#f5ead0', false, 'center');
  pollenBoard(ctx, 700, 184, 440, st);
  routeTable(ctx, 700, 358, 440, st);
  // taller log panel: five lines, and the order is the fix — pollen
  // delivered comes before the front-took line.
  logPanel(ctx, 16, 520, 480, 150, 'ARRIVAL LOG', st.log);
  topBar(ctx, st); bottomBar(ctx, st);
}

export function drawShot(ctx, shot, st) {
  if (shot === 1) shotCover(ctx, st);
  else if (shot === 2) shotScan(ctx, st);
  else if (shot === 3) shotUnderbloom(ctx, st);
  else shotArrival(ctx, st);
}
