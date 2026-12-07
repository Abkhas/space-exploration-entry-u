// THE PERSEPHONE BLOOM — the blooming world: fields, legs, pollen, moth-road.
// Every proper noun here is original to this game. The delivery route is ten
// priced legs; the moth-road slipstream found at COROLLA re-prices every leg
// by -3. LIGHT is both fuel and cargo: every leg flown burns light ORPHEUS
// was hired to receive, so the pinched route only closes because the
// slipstream makes it flyable at all.
export const FIELDS = [
  { name: 'CALYX',       kind: 'first field',      color: '#ffd166', x: 205, y: 250, r: 22, note: 'START — THE SHIP WAITS' },
  { name: 'COROLLA',     kind: 'scan field',       color: '#ffe9a8', x: 355, y: 285, r: 24, note: 'SCAN HERE — THE MOTH-ROAD' },
  { name: 'STAMEN SPIRE', kind: 'spire field',     color: '#ffb84d', x: 425, y: 385, r: 20, note: '' },
  { name: 'PETAL DRIFT', kind: 'drift field',      color: '#f2a65a', x: 300, y: 465, r: 20, note: '' },
  { name: 'AMBER FIELD', kind: 'amber field',      color: '#e07b39', x: 195, y: 480, r: 18, note: '' },
  { name: 'MOTH ROAD',   kind: 'slipstream field', color: '#a8e063', x: 470, y: 430, r: 20, note: 'THE SLIPSTREAM' },
  { name: 'NIGHTFALL',   kind: 'last field',       color: '#8be06a', x: 485, y: 300, r: 20, note: 'LAST FIELD' },
  { name: 'FALLOW',      kind: 'LOST',             color: '#5a5a5a', x: 390, y: 168, r: 16, note: 'SPENT' },
  { name: 'UNDERBLOOM',  kind: 'canopy detour',    color: '#7ddc6a', x: 545, y: 530, r: 15, note: 'HEART-POLLEN' },
];

// Ten priced legs. Base cost is what the leg costs without the slipstream;
// with the COROLLA moth-road every leg costs 3 less. Total base 110;
// with the slipstream 80 vs tank 60. The dilemma legs are 12 + 14 + 20 = 46.
export const LEGS = [
  { n: 1,  from: 'CALYX',      to: 'COROLLA',     base: 12 },
  { n: 2,  from: 'COROLLA',    to: 'STAMEN',      base: 14 },
  { n: 3,  from: 'STAMEN',     to: 'PETAL',       base: 9 },
  { n: 4,  from: 'PETAL',      to: 'AMBER',       base: 11 },
  { n: 5,  from: 'AMBER',      to: 'MOTH ROAD',   base: 8 },
  { n: 6,  from: 'MOTH ROAD',  to: 'NIGHTFALL',  base: 13 },
  { n: 7,  from: 'NIGHTFALL',  to: 'ORPHEUS',     base: 20 },
  { n: 8,  from: 'STAMEN',     to: 'UNDERBLOOM',  base: 6,  detour: true },
  { n: 9,  from: 'PETAL',      to: 'HEART',       base: 7,  detour: true },
  { n: 10, from: 'COROLLA',    to: 'MOTH ROAD',   base: 10, detour: true },
];
export function legCost(leg, slipstream) {
  return leg.base - (slipstream ? 3 : 0);
}
export function routeTotal(slipstream) {
  return LEGS.reduce((s, l) => s + legCost(l, slipstream), 0);
}

// ORPHEUS STATION, the delivery: a ring station in permanent shadow that
// goes dark without bloom-light. Dark on shots 1-2, lit on arrival (shot 4).
export const ORPHEUS = { name: 'ORPHEUS', x: 600, y: 170, r: 30 };

// DEMETER, the sun: a gold glow at the frame's top-right edge.
export const DEMETER = { name: 'DEMETER', x: 1215, y: 52, r: 44 };

// The five pollen of the delivery: two heart-pollen from the underbloom,
// three front-pollen gathered along the bloom front. The arrival board lists
// them the way the log counts them — the delivery is the ledger.
export const POLLEN = [
  { n: 1, name: 'FRONT-POLLEN', where: 'CALYX FRONT', got: true },
  { n: 2, name: 'FRONT-POLLEN', where: 'COROLLA FRONT', got: true },
  { n: 3, name: 'HEART-POLLEN', where: 'UNDERBLOOM CANOPY', got: true },
  { n: 4, name: 'HEART-POLLEN', where: 'UNDERBLOOM CANOPY', got: true },
  { n: 5, name: 'FRONT-POLLEN', where: 'NIGHTFALL FRONT', got: true },
];
