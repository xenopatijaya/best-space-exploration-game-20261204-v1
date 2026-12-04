// The tiered mission chain: one active objective at a time, credit rewards on
// completion, and the Grand Survey finale (chart everything, dock home).

import { FLIGHT, MISSIONS } from './config.js';

export function missionProgress(state) {
  const mission = MISSIONS[state.missionIndex];
  if (!mission) return { done: true, text: 'ALL MISSIONS COMPLETE', frac: 1 };
  const surveyed = state.world.planets.filter((p) => p.surveyed).length;
  const total = state.world.planets.length;
  switch (mission.id) {
    case 'chart3':
      return { text: `${Math.min(3, surveyed)} / 3 WORLDS CHARTED`, frac: Math.min(1, surveyed / 3), met: surveyed >= 3 };
    case 'ore120':
      return { text: `${Math.min(120, Math.floor(state.stats.oreEarned))} / 120 ORE`, frac: Math.min(1, state.stats.oreEarned / 120), met: state.stats.oreEarned >= 120 };
    case 'giant': {
      const giant = state.world.planets.find((p) => p.isGiant);
      return { text: giant.surveyed ? `${giant.name} CHARTED` : `REACH ${giant.name}`, frac: giant.surveyed ? 1 : 0, met: giant.surveyed, target: giant };
    }
    case 'storm':
      return {
        text: `${Math.min(FLIGHT.stormMissionSeconds, state.stormSeconds).toFixed(0)} / ${FLIGHT.stormMissionSeconds}s IN STORM`,
        frac: Math.min(1, state.stormSeconds / FLIGHT.stormMissionSeconds),
        met: state.stormSeconds >= FLIGHT.stormMissionSeconds,
      };
    case 'grand':
      return {
        text: surveyed >= total ? 'ALL WORLDS CHARTED — DOCK HOME' : `${surveyed} / ${total} WORLDS CHARTED`,
        frac: surveyed / total,
        met: false, // completes on docking with a full chart (see tryCompleteOnDock)
        chartComplete: surveyed >= total,
      };
    default:
      return { text: '', frac: 0, met: false };
  }
}

/** Advance the chain if the active mission is met. Returns completed mission or null. */
export function checkMissions(state) {
  if (state.missionIndex >= MISSIONS.length) return null;
  const progress = missionProgress(state);
  if (!progress.met) return null;
  const mission = MISSIONS[state.missionIndex];
  state.credits += mission.reward;
  state.stats.missionsDone += 1;
  state.missionIndex += 1;
  state.banner = { text: `MISSION COMPLETE — ${mission.title}`, sub: `+${mission.reward} CREDITS`, until: state.time + 3.2 };
  return mission;
}

/** Grand Survey finishes when docking with every world charted. */
export function tryCompleteOnDock(state) {
  const mission = MISSIONS[state.missionIndex];
  if (!mission || mission.id !== 'grand') return false;
  const progress = missionProgress(state);
  if (!progress.chartComplete) return false;
  state.credits += mission.reward;
  state.stats.missionsDone += 1;
  state.missionIndex += 1;
  return true;
}

/** Victory rank from chart completeness, hull preserved, speed and data haul. */
export function victoryRank(state) {
  const total = state.world.planets.length;
  const surveyed = state.world.planets.filter((p) => p.surveyed).length;
  const hullFrac = state.ship.hull / state.maxHullNow;
  const minutes = state.time / 60;
  let score = (surveyed / total) * 50 + hullFrac * 25 + Math.min(15, state.data / 220);
  if (minutes < 9) score += 10;
  else if (minutes < 13) score += 6;
  else if (minutes < 18) score += 3;
  if (score >= 88) return 'S';
  if (score >= 74) return 'A';
  if (score >= 58) return 'B';
  return 'C';
}
