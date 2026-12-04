// VOID CARTOGRAPHER — static configuration: canvas, world size, ships, sectors,
// planet catalogue, upgrade tracks and the mission chain. Pure data, no logic.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 4400, height: 3100 };
export const STEP = 1 / 60;
export const BEST_KEY = 'void-cartographer-best-v1';

// Three survey ships. Stats are multipliers on the base flight model.
export const SHIPS = [
  {
    id: 'kestrel', name: 'KESTREL', role: 'SURVEYOR · BALANCED',
    blurb: 'The cartographer’s workhorse. Even thrust, even plating, a scanner that never lies.',
    thrust: 1.0, maxSpeed: 1.0, hull: 100, fuel: 100, scanSpeed: 1.0, cargo: 1.0,
    hullColor: '#e8eef7', accent: '#ffb454', canopy: '#7fe7ff',
    bars: { SPEED: 3, HULL: 3, SCAN: 3, CARGO: 3 },
  },
  {
    id: 'dart', name: 'DART', role: 'PATHFINDER · FAST, FRAGILE',
    blurb: 'All engine and optics. Charts fast — if it survives.',
    thrust: 1.45, maxSpeed: 1.4, hull: 68, fuel: 82, scanSpeed: 1.35, cargo: 0.85,
    hullColor: '#ffe9d6', accent: '#ff5d73', canopy: '#aef3ff',
    bars: { SPEED: 5, HULL: 2, SCAN: 5, CARGO: 2 },
  },
  {
    id: 'hauler', name: 'HAULER', role: 'PROSPECTOR · TOUGH, SLOW',
    blurb: 'A flying warehouse with a telescope. Rich on every find.',
    thrust: 0.78, maxSpeed: 0.8, hull: 165, fuel: 145, scanSpeed: 0.85, cargo: 1.5,
    hullColor: '#d9f2e2', accent: '#54d68a', canopy: '#8ff0d2',
    bars: { SPEED: 2, HULL: 5, SCAN: 2, CARGO: 5 },
  },
];

// Planet kinds: rendering recipe + survey yields + flavour readouts.
export const PLANET_KINDS = {
  giant:    { label: 'RINGED GAS GIANT', data: 320, ore: 40, credits: 90, temp: '-140°C', hab: 'NONE', scan: 1.6 },
  ocean:    { label: 'OCEAN WORLD', data: 210, ore: 25, credits: 60, temp: '14°C', hab: 'HIGH', scan: 1.0 },
  desert:   { label: 'DESERT WORLD', data: 150, ore: 55, credits: 55, temp: '61°C', hab: 'LOW', scan: 0.9 },
  ice:      { label: 'ICE WORLD', data: 170, ore: 35, credits: 50, temp: '-88°C', hab: 'LOW', scan: 1.0 },
  volcanic: { label: 'VOLCANIC WORLD', data: 190, ore: 80, credits: 70, temp: '240°C', hab: 'NONE', scan: 1.1 },
  jungle:   { label: 'JUNGLE WORLD', data: 230, ore: 30, credits: 65, temp: '27°C', hab: 'HIGH', scan: 1.05 },
  crystal:  { label: 'CRYSTAL WORLD', data: 260, ore: 95, credits: 120, temp: '-12°C', hab: 'NONE', scan: 1.2 },
  derelict: { label: 'DERELICT STATION', data: 240, ore: 70, credits: 150, temp: '-270°C', hab: 'NONE', scan: 1.15 },
  comet:    { label: 'COMET', data: 140, ore: 45, credits: 45, temp: '-160°C', hab: 'NONE', scan: 0.8 },
  anomaly:  { label: 'GRAVITY ANOMALY', data: 380, ore: 20, credits: 160, temp: '???', hab: '???', scan: 1.7 },
  terran:   { label: 'TERRAN WORLD', data: 250, ore: 40, credits: 80, temp: '18°C', hab: 'PRIME', scan: 1.1 },
};

// Sector layouts: hand-placed worlds (x, y in world units), hazard density, nebula tint.
// The ringed giant is the "far giant" mission target in every sector.
export const SECTORS = [
  {
    id: 'kepler', name: 'KEPLER VERGE', tag: 'GENTLE FRONTIER',
    blurb: 'A quiet charting ground. Wide lanes, one slow storm, pirates who mostly watch.',
    tint: ['#16255c', '#0a2e4a', '#3b2a6e'], pirates: 2, storms: 1, asteroidFields: 3, salvage: 6,
    station: { x: 560, y: 1550, name: 'VERGE ANCHOR' },
    planets: [
      { name: 'AURELIA', kind: 'ocean', x: 1250, y: 900, r: 120 },
      { name: 'BRAMBLE', kind: 'jungle', x: 1150, y: 2300, r: 105 },
      { name: 'CINDER', kind: 'desert', x: 2100, y: 1600, r: 95 },
      { name: 'HALCYON', kind: 'terran', x: 2350, y: 650, r: 115 },
      { name: 'PALE REACH', kind: 'ice', x: 2900, y: 2400, r: 100 },
      { name: 'VOSTOK-9', kind: 'derelict', x: 3100, y: 1150, r: 70 },
      { name: 'LUMEN', kind: 'crystal', x: 3650, y: 2000, r: 90 },
      { name: 'THESSALY', kind: 'giant', x: 3850, y: 700, r: 190 },
    ],
  },
  {
    id: 'ember', name: 'THE EMBER REACH', tag: 'HAZARD BELT',
    blurb: 'Volcanoes, rock belts and trigger-happy drones. Rich ore for pilots who fly careful.',
    tint: ['#4a1630', '#571f10', '#2c1450'], pirates: 4, storms: 2, asteroidFields: 6, salvage: 8,
    station: { x: 520, y: 1500, name: 'EMBER ANCHOR' },
    planets: [
      { name: 'ASHFALL', kind: 'volcanic', x: 1200, y: 750, r: 105 },
      { name: 'SIROCCO', kind: 'desert', x: 1300, y: 2350, r: 110 },
      { name: 'MIRAGE', kind: 'ocean', x: 2050, y: 1500, r: 115 },
      { name: 'PYRE', kind: 'volcanic', x: 2400, y: 600, r: 95 },
      { name: 'GLASSWIND', kind: 'crystal', x: 2650, y: 2450, r: 95 },
      { name: 'HOLLOW CROWN', kind: 'derelict', x: 3200, y: 1600, r: 72 },
      { name: 'VERDANT', kind: 'jungle', x: 3400, y: 750, r: 108 },
      { name: 'LONGFALL', kind: 'comet', x: 3750, y: 2500, r: 62 },
      { name: 'EMBERLORD', kind: 'giant', x: 3950, y: 1300, r: 195 },
    ],
  },
  {
    id: 'marsh', name: 'VOID MARSH', tag: 'DEEP SURVEY',
    blurb: 'Far worlds, stacked storms and an anomaly that bends light. The full cartographer’s exam.',
    tint: ['#24104d', '#0d2b3a', '#3d0f3a'], pirates: 5, storms: 3, asteroidFields: 5, salvage: 9,
    station: { x: 540, y: 1600, name: 'MARSH ANCHOR' },
    planets: [
      { name: 'SILT', kind: 'desert', x: 1150, y: 800, r: 95 },
      { name: 'WETLAND', kind: 'ocean', x: 1200, y: 2400, r: 118 },
      { name: 'MURMUR', kind: 'jungle', x: 1950, y: 1550, r: 105 },
      { name: 'FROSTBITE', kind: 'ice', x: 2300, y: 600, r: 100 },
      { name: 'KINDLING', kind: 'volcanic', x: 2500, y: 2500, r: 98 },
      { name: 'RELIQUARY', kind: 'derelict', x: 3050, y: 1200, r: 70 },
      { name: 'PRISM', kind: 'crystal', x: 3250, y: 2200, r: 92 },
      { name: 'WAYFARER', kind: 'comet', x: 3650, y: 650, r: 60 },
      { name: 'THE EYE', kind: 'anomaly', x: 3800, y: 2550, r: 88 },
      { name: 'MARSH KING', kind: 'giant', x: 4000, y: 1450, r: 200 },
    ],
  },
];

// Five upgrade tracks, three tiers each. Costs in credits.
export const UPGRADES = [
  { id: 'engine', name: 'ENGINE', desc: '+12% thrust & top speed', costs: [60, 140, 280] },
  { id: 'scanner', name: 'SCANNER', desc: '+40 range · 18% faster scans', costs: [50, 120, 240] },
  { id: 'plating', name: 'PLATING', desc: '+25 max hull · cheaper repairs', costs: [60, 150, 300] },
  { id: 'tanks', name: 'FUEL TANKS', desc: '+25 max fuel · 10% less burn', costs: [40, 100, 200] },
  { id: 'cargo', name: 'CARGO BAY', desc: '+25% survey yields', costs: [70, 160, 320] },
];

// Tiered mission chain. `check` keys are interpreted by missions.js.
export const MISSIONS = [
  { id: 'chart3', title: 'CHART 3 WORLDS', detail: 'Scan any three planets or sites', reward: 80 },
  { id: 'ore120', title: 'RECOVER 120 ORE', detail: 'Surveys and salvage both count', reward: 100 },
  { id: 'giant', title: 'SURVEY THE FAR GIANT', detail: 'Chart the ringed giant at the sector edge', reward: 160 },
  { id: 'storm', title: 'WEATHER A STORM', detail: 'Hold position inside a radiation storm for 15s', reward: 140 },
  { id: 'grand', title: 'GRAND SURVEY', detail: 'Chart every world, then dock home', reward: 300 },
];

export const FLIGHT = {
  thrustAccel: 340,        // units/s^2 at full thrust (before ship/engine multipliers)
  maxSpeed: 460,           // units/s cruise cap before multipliers
  boostMult: 1.7,
  damping: 0.74,           // velocity retained per second with no thrust (space drift)
  brakeDamping: 0.06,
  turnRate: 9,             // rad/s ship nose easing toward velocity/aim
  fuelThrust: 2.6,         // fuel per second at full thrust
  fuelBoost: 7.5,
  scanRangeBase: 300,      // beyond the planet's radius
  scanTimeBase: 3.4,       // seconds for a kind with scan factor 1.0
  dockRange: 210,
  pulseCooldown: 8,
  pulseFuel: 5,
  pulseRadius: 340,
  stormHullDrain: 3.2,     // hull per second inside a storm
  stormMissionSeconds: 15,
};

export const REPAIR_COST_PER_HULL = 0.5;   // credits per hull point (plating discounts)
export const FUEL_COST_PER_UNIT = 0.34;    // credits per fuel unit
