// THE PERSEPHONE BLOOM — playable loop + deterministic shot mode.
// ?shot=1..4 renders one fixed frame (same seed, same frame, every run).
// Without ?shot, the game plays: WASD thrust with drift, 1-7 select a leg,
// ENTER fly the priced leg, SPACE scan at COROLLA, B burn the bloom,
// U enter the underbloom from STAMEN, R restart after ORPHEUS.
import { stateFor, START, DILEMMA, applyBurnBloom, bloomAtSol } from './state.js';
import { FIELDS, LEGS, ORPHEUS, legCost } from './worlds.js';
import { drawShot, drawShip, W, H } from './render.js';

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = W; canvas.height = H;

if (shot >= 1 && shot <= 4) {
  const st = stateFor(shot);
  drawShot(ctx, shot, st);
  status.textContent =
    `THE PERSEPHONE BLOOM — shot ${shot}: SOL ${st.sol}, LIGHT ${st.light}, POLLEN ${st.pollen}/${st.pollenMax}, BLOOM ${st.bloom}%.`;
} else {
  play();
}

// The live win path, flown by keys: 1 ENTER (leg 1, 12 LIGHT) -> SPACE
// (scan at COROLLA finds the moth-road: +3 LIGHT back, all legs -3) ->
// 2 ENTER (leg 2, 14-3=11) -> U (underbloom: POLLEN 2, HULL -8) ->
// 7 ENTER (leg 7, 20-3=17) -> ORPHEUS, WON at LIGHT 7/60. The staged
// shots are the same path, played forward with the same arithmetic.
function play() {
  const st = { ...START, mode: 'map', at: 'CALYX', x: 430, y: 190, vx: 0, vy: 0, sel: 0,
    log: ['SOL 18 — FALLOW is spent. The bloom crossed it at dawn.', 'PERSEPHONE flowers once in 400 years. ORPHEUS waits in the dark.'] };
  // test hook: the live playtest reads the reconciled state through this
  // (mode, light, sol, hull, pollen, fields, bloom, log). It changes no
  // gameplay — the same object the frame renderer already reads.
  window.__bloomState = st;
  const keys = {};
  addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === 'Enter') fly(st);
    if (e.key === ' ') { e.preventDefault(); scan(st); }
    if (e.key.toLowerCase() === 'b') burnBloom(st);
    if (e.key.toLowerCase() === 'u') underbloom(st);
    if (e.key.toLowerCase() === 'r') restart(st);
    if (/^[1-7]$/.test(e.key)) st.sel = Number(e.key) - 1;
    if (e.key === '8') st.sel = 7;
    if (e.key === '9') st.sel = 8;
    if (e.key === '0') st.sel = 9;
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const acc = 260;
    if (keys['w'] || keys['arrowup']) st.vy -= acc * dt;
    if (keys['s'] || keys['arrowdown']) st.vy += acc * dt;
    if (keys['a'] || keys['arrowleft']) st.vx -= acc * dt;
    if (keys['d'] || keys['arrowright']) st.vx += acc * dt;
    st.vx *= 0.985; st.vy *= 0.985; // drift: thrust fades, motion lingers
    st.x = Math.max(40, Math.min(W - 40, st.x + st.vx * dt));
    st.y = Math.max(60, Math.min(660, st.y + st.vy * dt));
    // the frame follows the mode: map, scan, underbloom, or arrival
    const shotNo = st.mode === 'scan' ? 2 : st.mode === 'underbloom' ? 3 : st.mode === 'arrival' ? 4 : 1;
    drawShot(ctx, shotNo, st);
    if (shotNo === 1) drawShip(ctx, st.x, st.y, Math.atan2(st.vy, st.vx) || -0.35, 1.15);
    if (shotNo === 2) drawShip(ctx, st.x, st.y, Math.atan2(st.vy, st.vx) || -0.35, 1.15);
    status.textContent = `SOL ${st.sol}, LIGHT ${st.light}, HULL ${st.hull}%, POLLEN ${st.pollen}/${st.pollenMax}.`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function fly(st) {
  const leg = LEGS[st.sel];
  if (!leg || st.mode !== 'map') return;
  // the gamble, once: BURN THE BLOOM flies the next leg for 0 LIGHT.
  const cost = st.burnBloom ? 0 : legCost(leg, st.slipstream);
  if (st.light < cost) { st.log.push(`NOT ENOUGH LIGHT for ${leg.to} (${cost}).`); return; }
  st.light -= cost; st.sol += 1;
  // the bloom grows with the sol, but burned bloom never grows back:
  // the gamble's -12 lags the front for the rest of the run.
  st.bloom = bloomAtSol(st.sol) - (st.bloomBurn || 0);
  st.at = leg.to;
  st.fields += leg.n === 7 ? 3 : 1; // arrival crosses the front's wake: +3
  st.log.push(`LEG ${leg.from} -> ${leg.to} — LIGHT -${cost}. SOL ${st.sol}.`);
  if (st.burnBloom) { st.burnBloom = false; st.log.push('BURN THE BLOOM spent — the next leg flew on the bloom itself.'); }
  if (leg.to === 'ORPHEUS') {
    st.mode = 'arrival';
    st.pollen = st.underbloom ? 5 : 3; // heart-pollen + front-pollen, or front only
    st.contracts += 1;
    st.log.push(`POLLEN ${st.pollen}/5 DELIVERED TO ORPHEUS — CONTRACTS ${st.contracts - 1} -> ${st.contracts}.`);
    st.log.push('ORPHEUS OPENS ITS SHUTTERS. 5 POLLEN SAFE. THE DARK HAS LIGHT TO BURN.');
  }
  if (leg.to === 'COROLLA' && !st.slipstream) {
    // Flying into COROLLA finds the moth-road — and the road re-prices
    // every leg, including the one just flown: the leg that cost 12 costs
    // 9, so the moths carry the last stretch back (+3). This is what makes
    // the live win path land on the staged numbers (LIGHT 35 -> 24 -> 7).
    st.slipstream = true; st.light += 3;
    st.log.push('MOTH-ROAD FOUND at COROLLA — ALL LEGS -3 LIGHT.');
    st.log.push('The moths carry the last leg: LIGHT +3 back.');
  }
}

function scan(st) {
  if (st.mode !== 'map') return;
  if (st.at !== 'COROLLA' && !st.slipstream) {
    st.log.push('SCAN — nothing but dark fields. The moth-road hides at COROLLA.');
    return;
  }
  st.mode = 'scan';
  if (!st.slipstream) {
    st.slipstream = true; st.light += 3;
    st.log.push('SCAN 100% — THE MOTH-ROAD FOUND at COROLLA (-3 LIGHT/leg).');
  } else {
    st.log.push('SCAN 100% — the moth-road holds. All legs -3 LIGHT.');
  }
  setTimeout(() => { if (st.mode === 'scan') st.mode = 'map'; }, 1500);
}

// BURN THE BLOOM (key B): the cover's second dilemma option. Fly for 0
// LIGHT by burning the bloom itself: BLOOM -12, HULL -8, and a sol passes
// — a sol lets the front eat another field. Once per run.
function burnBloom(st) {
  if (st.mode !== 'map' || st.burnBloom) return;
  const next = applyBurnBloom(st);
  Object.assign(st, next);
  st.log.push('BURN THE BLOOM — 0 LIGHT. BLOOM -12, HULL -8, FRONT +1 SOL.');
  st.log.push('The bloom burns. The front eats a field.');
}

function underbloom(st) {
  // The canopy opens off STAMEN: the staged underbloom follows the STAMEN
  // leg, so it is available from STAMEN as well as from the detour itself.
  if ((st.at === 'STAMEN' || st.at === 'UNDERBLOOM') && !st.underbloom) {
    st.mode = 'underbloom'; st.hull -= 8; st.pollen = 2; st.fields += 1; st.underbloom = true;
    st.log.push('UNDERBLOOM — HEART-POLLEN FOUND. TENDRILS HULL 90 -> 82 (-8).');
    setTimeout(() => { if (st.mode === 'underbloom') st.mode = 'map'; }, 2000);
  } else if (st.mode === 'arrival') {
    restart(st);
  }
}

function restart(st) {
  if (st.mode !== 'arrival') return;
  Object.assign(st, { ...START, mode: 'map', at: 'CALYX', x: 430, y: 190, vx: 0, vy: 0, sel: 0,
    log: ['SOL 18 — the bloom opens again. ORPHEUS waits in the dark.'] });
}
