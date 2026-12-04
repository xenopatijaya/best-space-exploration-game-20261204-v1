// Planet survey logic: scan range/time maths, yields and discovery log entries.

import { FLIGHT, PLANET_KINDS } from './config.js';

export function scanRange(state) {
  return FLIGHT.scanRangeBase + state.upgrades.scanner * 40;
}

export function scanDuration(state, planet) {
  const kind = PLANET_KINDS[planet.kind];
  const speed = state.shipDef.scanSpeed * (1 + state.upgrades.scanner * 0.18);
  return (FLIGHT.scanTimeBase * kind.scan) / speed;
}

/** Nearest unscanned planet inside scanner range, or null. */
export function scanTarget(state) {
  const range = scanRange(state);
  let best = null;
  let bestDist = Infinity;
  for (const planet of state.world.planets) {
    if (planet.surveyed) continue;
    const d = Math.hypot(planet.x - state.ship.x, planet.y - state.ship.y) - planet.r;
    if (d <= range && d < bestDist) { best = planet; bestDist = d; }
  }
  return best;
}

/** Yields for completing a survey, scaled by ship cargo and Cargo Bay tiers. */
export function surveyYields(state, planet) {
  const kind = PLANET_KINDS[planet.kind];
  const mult = state.shipDef.cargo * (1 + state.upgrades.cargo * 0.25);
  return {
    data: Math.round(kind.data * mult),
    ore: Math.round(kind.ore * mult),
    credits: Math.round(kind.credits * mult),
    fuel: planet.kind === 'comet' ? 25 : planet.kind === 'ice' ? 12 : 0,
  };
}

export function discoveryEntry(state, planet, yields) {
  const kind = PLANET_KINDS[planet.kind];
  return {
    name: planet.name,
    kind: planet.kind,
    label: kind.label,
    data: yields.data,
    ore: yields.ore,
    credits: yields.credits,
    temp: kind.temp,
    hab: kind.hab,
    time: state.time,
  };
}
