// THE PERSEPHONE BLOOM — one reconciled save state, played forward shot by shot.
// Every number on every screenshot comes from here, so the four frames agree
// with each other: light, hull, bloom, fields, contracts and pollen only ever
// move in the direction the log says they moved. No frame reverts a number.
//
// The loop in one line: LIGHT is both the fuel and the cargo — every mile
// flown burns the light ORPHEUS was hired to receive. The route totals 80
// vs tank 60 once the moth-road slipstream is found, and the dilemma still
// pinches: 46 > LIGHT 44.
export const START = {
  sol: 18, light: 44, lightMax: 60, hull: 90, crew: 12,
  bloom: 41, fields: 2, fieldsMax: 9,
  contracts: 4, contractsMax: 16, pollen: 0, pollenMax: 5,
  slipstream: false, // the COROLLA moth-road: -3 LIGHT per leg once found
  burnBloom: false, // the gamble, once: the next leg flies for 0 LIGHT
  bloomBurn: 0, // BLOOM burned by the gamble: the front's growth lags by this
  underbloom: false, // heart-pollen gathered in the canopy
  frontSol: 23, // the bloom ends: the front must be ridden before SOL 23
};

// The bloom grows 11 points a sol while the ship rides it: 41 -> 52 -> 63 -> 74.
export function bloomAtSol(sol) {
  return Math.min(100, 41 + 11 * (sol - 18));
}

// The dilemma on the cover: COROLLA 12 + STAMEN 14 + ORPHEUS 20 = 46 > LIGHT 44.
export const DILEMMA = {
  title: 'LIGHT 44 — COROLLA or STAMEN, NOT BOTH.',
  body: 'ORPHEUS waits in the dark. PERSEPHONE flowers once in 400 years — and every mile burns the light it is owed.',
  math: 'COROLLA 12 + STAMEN 14 + ORPHEUS 20 = 46 > LIGHT 44',
  opt1: '[1] BURN 12 LIGHT — safe, slow, the moths gain a day',
  opt2: '[2] BURN THE BLOOM — 0 LIGHT, BLOOM -12, HULL -8, FRONT +1 SOL',
};

// The BURN THE BLOOM gamble, as a pure state step: the next leg flies for 0
// LIGHT, but the bloom itself is burned (BLOOM -12), the hull is scorched
// (HULL -8), and a sol passes — a sol lets the front eat another field.
// The live game offers it as the cover's second dilemma option (key B);
// the staged path flies BURN instead.
export function applyBurnBloom(st) {
  return {
    ...st, burnBloom: true, bloom: st.bloom - 12, hull: st.hull - 8,
    bloomBurn: (st.bloomBurn || 0) + 12, sol: st.sol + 1, frontSol: st.frontSol,
  };
}

// Shot states: each is START played forward by the moves its log describes.
// `notes` overrides a field's note on that shot: a string replaces it, null
// hides it, {x, y, align} moves it.
export function stateFor(shot) {
  if (shot === 1) return { ...START, shot: 1, mode: 'map', at: 'CALYX',
    notes: {},
    log: [
      'SOL 18 — FALLOW is spent. The bloom crossed it at dawn.',
      'PERSEPHONE flowers once in 400 years. ORPHEUS waits in the dark.',
    ]};
  if (shot === 2) return { // COROLLA scan: leg 12-3=9, moth-road found
    ...START, shot: 2, sol: 19, light: 35, fields: 3, bloom: 52,
    slipstream: true, mode: 'scan', at: 'COROLLA',
    notes: {},
    log: [
      'SCAN 100% — THE MOTH-ROAD FOUND at COROLLA (-3 LIGHT/leg).',
      'All legs re-priced. The moths plot the slipstream.',
      'THE FRONT CROSSES CALYX — the field goes dark behind us.',
      'FOLLOW THE MOTHS. They know the way through.',
    ]};
  if (shot === 3) return { // UNDERBLOOM: leg STAMEN 14-3=11, heart-pollen 2
    ...START, shot: 3, sol: 20, light: 24, hull: 82, fields: 5, bloom: 63,
    pollen: 2, slipstream: true, underbloom: true, mode: 'underbloom', at: 'STAMEN',
    log: [
      'UNDERBLOOM — HEART-POLLEN FOUND. TENDRILS HULL 90 -> 82 (-8).',
      'POLLEN 2/5 — the moths guide us out.',
      'LEG STAMEN 14-3=11 — LIGHT 35 -> 24. The canopy lets go.',
    ]};
  // ORPHEUS arrival: leg 20-3=17, pollen delivered, contract paid.
  // Log order is the fix: pollen delivered FIRST, then the front passes the
  // last field, then ORPHEUS lights up, then homecoming — so the +3 pollen
  // reads as a delivery, not light lost.
  return { ...START, shot: 4, sol: 21, light: 7, hull: 82, fields: 8, bloom: 74,
    pollen: 5, contracts: 5, slipstream: true, underbloom: true, mode: 'arrival',
    at: 'ORPHEUS',
    notes: {},
    log: [
      'POLLEN 5/5 DELIVERED TO ORPHEUS — CONTRACTS 4 -> 5.',
      'LEG ORPHEUS 20-3=17 — LIGHT 24 -> 7. Last of the light.',
      'THE FRONT REACHES NIGHTFALL AT DAWN — THE FIELDS ARE SPENT.',
      'ORPHEUS OPENS ITS SHUTTERS. 5 POLLEN SAFE.',
      'THE DARK HAS LIGHT TO BURN. SV NECTAR IS HOME.',
    ]};
}
