// Editorial HUD: sector banner + objective (top-left), 64px SURVEY DATA
// resource figure (top-right), hull/fuel/speed (bottom-left), the discovery
// log of what was found (bottom-right), sector minimap (top-centre), nav
// edge arrow, mission banners and hazard warnings. Kept to the frame edges
// so the arena fills the middle.

import { MISSIONS, VIEW, WORLD } from './config.js';
import { missionProgress } from './missions.js';
import { speedOf } from './ship.js';

const KIND_DOT = {
  giant: '#f7c873', ocean: '#6fd3f2', desert: '#f2c98a', ice: '#eaf7ff', volcanic: '#ff7a4d',
  jungle: '#7fe0a0', crystal: '#d9b8ff', derelict: '#c8cfd8', comet: '#aee6ff', anomaly: '#c86bff', terran: '#8fe3c0',
};

function panel(ctx, x, y, w, h, alpha = 0.62) {
  ctx.fillStyle = `rgba(6,12,26,${alpha})`;
  ctx.strokeStyle = 'rgba(127,200,240,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, back = 'rgba(255,255,255,0.14)') {
  ctx.fillStyle = back;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) { ctx.beginPath(); ctx.roundRect(x, y, fw, h, h / 2); ctx.fill(); }
}

export function fmt(n) { return Math.floor(n).toLocaleString('en-US'); }

function drawMinimap(ctx, state) {
  const w = 216; const h = 152;
  const x = VIEW.width / 2 - w / 2;
  const y = 12;
  panel(ctx, x, y, w, h, 0.66);
  const sx = (wx) => x + 8 + (wx / WORLD.width) * (w - 16);
  const sy = (wy) => y + 22 + (wy / WORLD.height) * (h - 30);
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '800 11px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SECTOR MAP', x + 9, y + 15);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(200,230,250,0.75)';
  ctx.fillText('M — FULL MAP', x + w - 9, y + 15);

  for (const storm of state.world.storms) {
    ctx.fillStyle = 'rgba(170,100,255,0.3)';
    ctx.beginPath();
    ctx.arc(sx(storm.x), sy(storm.y), (storm.r / WORLD.width) * (w - 16), 0, Math.PI * 2);
    ctx.fill();
  }
  for (const planet of state.world.planets) {
    ctx.fillStyle = planet.surveyed ? '#54e08a' : KIND_DOT[planet.kind];
    ctx.beginPath();
    ctx.arc(sx(planet.x), sy(planet.y), planet.isGiant ? 5.5 : 4, 0, Math.PI * 2);
    ctx.fill();
    if (planet.surveyed) {
      ctx.fillStyle = '#06280f';
      ctx.font = '800 7px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', sx(planet.x), sy(planet.y) + 2.5);
    }
    if (state.navTarget === planet) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(sx(planet.x), sy(planet.y), 8.5, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Station star.
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 11px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', sx(state.world.station.x), sy(state.world.station.y) + 4);
  // Ship arrow.
  const ship = state.ship;
  ctx.save();
  ctx.translate(sx(ship.x), sy(ship.y));
  ctx.rotate(ship.angle);
  ctx.fillStyle = '#7fe7ff';
  ctx.beginPath();
  ctx.moveTo(6, 0); ctx.lineTo(-4, -3.6); ctx.lineTo(-4, 3.6);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawNavArrow(ctx, state) {
  const target = state.navTarget;
  if (!target) return;
  const ship = state.ship;
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy);
  const sx = VIEW.width / 2 + dx;
  const sy = VIEW.height / 2 + dy;
  if (sx > 30 && sx < VIEW.width - 30 && sy > 30 && sy < VIEW.height - 30) return; // on screen
  const angle = Math.atan2(dy, dx);
  const ex = Math.max(44, Math.min(VIEW.width - 44, sx));
  const ey = Math.max(44, Math.min(VIEW.height - 44, sy));
  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(16, 0); ctx.lineTo(-8, -9); ctx.lineTo(-3, 0); ctx.lineTo(-8, 9);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe9a0';
  ctx.font = '800 13px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${target.name} · ${Math.max(0, Math.round((dist - target.r) / 10))} km`, ex, ey + 28);
}

export function drawHUD(ctx, state) {
  const ship = state.ship;
  const time = state.time;

  // ---- Top-left: sector banner + objective ----
  panel(ctx, 12, 12, 372, 108);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7fe7ff';
  ctx.font = '800 13px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`VOID CARTOGRAPHER · ${state.shipDef.name}`, 24, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 27px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(state.world.layout.name, 24, 63);
  const mission = MISSIONS[state.missionIndex];
  const progress = missionProgress(state);
  ctx.font = '800 14.5px "Arial Narrow", Arial, sans-serif';
  ctx.fillStyle = '#ffd98a';
  const surveyedCount = state.world.planets.filter((p) => p.surveyed).length;
  ctx.fillText(mission ? `OBJECTIVE — ${mission.title}` : 'OBJECTIVE — FREE SURVEY', 24, 86);
  ctx.fillStyle = '#cfe8f7';
  ctx.font = '700 13px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`${progress.text}   ·   WORLDS ${surveyedCount}/${state.world.planets.length}`, 24, 104);
  bar(ctx, 24, 110, 348, 5, progress.frac, '#ffd94d');

  // ---- Top-right: the resource figure, editorial 64px ----
  panel(ctx, VIEW.width - 322, 12, 310, 108);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '800 13px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('SURVEY DATA', VIEW.width - 26, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(fmt(state.data), VIEW.width - 26, 82);
  ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`¢ ${fmt(state.credits)} CREDITS`, VIEW.width - 26, 104);
  ctx.fillStyle = '#ff9a4d';
  ctx.textAlign = 'left';
  ctx.fillText(`◆ ${fmt(state.ore)} ORE`, VIEW.width - 310, 104);
  ctx.textAlign = 'right';

  drawMinimap(ctx, state);

  // ---- Bottom-left: hull / fuel / speed ----
  panel(ctx, 12, VIEW.height - 128, 330, 116);
  ctx.textAlign = 'left';
  ctx.font = '800 13px "Arial Narrow", Arial, sans-serif';
  ctx.fillStyle = '#ff9a9a';
  ctx.fillText('HULL', 24, VIEW.height - 100);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`${Math.ceil(ship.hull)} / ${state.maxHullNow}`, 76, VIEW.height - 100);
  bar(ctx, 24, VIEW.height - 92, 306, 10, ship.hull / state.maxHullNow, ship.hull / state.maxHullNow > 0.3 ? '#54e08a' : '#ff5d5d');
  ctx.font = '800 13px "Arial Narrow", Arial, sans-serif';
  ctx.fillStyle = '#8ad6ff';
  ctx.fillText('FUEL', 24, VIEW.height - 66);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`${Math.ceil(ship.fuel)} / ${state.maxFuelNow}`, 76, VIEW.height - 66);
  bar(ctx, 24, VIEW.height - 58, 306, 10, ship.fuel / state.maxFuelNow, ship.fuel / state.maxFuelNow > 0.22 ? '#54c8ff' : '#ff9a4d');
  ctx.font = '800 14px "Arial Narrow", Arial, sans-serif';
  ctx.fillStyle = '#cfe8f7';
  const speed = speedOf(ship);
  ctx.fillText(`VELOCITY ${(speed / 10).toFixed(1)} km/s${ship.boosting ? ' · BOOST' : ''}`, 24, VIEW.height - 26);
  ctx.fillStyle = ship.pulseTimer > 0 ? 'rgba(200,220,240,0.5)' : '#7fe7ff';
  ctx.fillText(ship.pulseTimer > 0 ? `EMP ${ship.pulseTimer.toFixed(0)}s` : 'EMP READY [F]', 208, VIEW.height - 26);

  // ---- Bottom-right: discovery log — what was found ----
  const logW = 332;
  const logX = VIEW.width - logW - 12;
  const logY = VIEW.height - 178;
  panel(ctx, logX, logY, logW, 166);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 15px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('DISCOVERY LOG', logX + 12, logY + 22);
  ctx.fillStyle = 'rgba(200,230,250,0.7)';
  ctx.font = '700 11.5px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`${state.log.length} FINDS THIS SURVEY`, logX + 150, logY + 22);
  const recent = state.log.slice(-4).reverse();
  if (recent.length === 0) {
    ctx.fillStyle = '#cfe8f7';
    ctx.font = '700 13.5px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('No finds yet. Fly to a world and', logX + 12, logY + 52);
    ctx.fillText('hold E to scan it.', logX + 12, logY + 72);
  } else {
    recent.forEach((entry, i) => {
      const y = logY + 48 + i * 30;
      ctx.fillStyle = KIND_DOT[entry.kind] || '#ffffff';
      ctx.beginPath(); ctx.arc(logX + 18, y - 4, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 14.5px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(entry.name, logX + 30, y);
      ctx.fillStyle = 'rgba(200,230,250,0.8)';
      ctx.font = '700 11.5px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(entry.label, logX + 30, y + 13);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#a8f0c0';
      ctx.font = '800 13px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(`+${entry.data} DATA`, logX + logW - 12, y);
      ctx.fillStyle = '#ff9a4d';
      ctx.font = '700 11.5px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(`+${entry.ore} ORE · +${entry.credits}¢`, logX + logW - 12, y + 13);
      ctx.textAlign = 'left';
    });
  }

  drawNavArrow(ctx, state);

  // ---- Context prompts ----
  const stationDist = Math.hypot(ship.x - state.world.station.x, ship.y - state.world.station.y);
  ctx.textAlign = 'center';
  if (stationDist < 340) {
    ctx.fillStyle = 'rgba(6,12,26,0.8)';
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 190, VIEW.height - 196, 380, 34, 8); ctx.fill();
    ctx.fillStyle = '#bfe9ff';
    ctx.font = '800 16px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('PRESS E — DOCK AT HOME STATION', VIEW.width / 2, VIEW.height - 174);
  } else if (state.scan.nearTarget && !state.scan.target) {
    ctx.fillStyle = 'rgba(6,12,26,0.8)';
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 210, VIEW.height - 196, 420, 34, 8); ctx.fill();
    ctx.fillStyle = '#bfe9ff';
    ctx.font = '800 16px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`HOLD E — SCAN ${state.scan.nearTarget.name}`, VIEW.width / 2, VIEW.height - 174);
  }

  // ---- Storm warning banner ----
  if (state.inStorm) {
    const pulse = 0.75 + Math.sin(time * 6) * 0.25;
    ctx.fillStyle = `rgba(120,30,160,${0.55 * pulse})`;
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 250, 176, 500, 36, 8); ctx.fill();
    ctx.strokeStyle = '#e0aaff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 17px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('☢ RADIATION STORM — HULL DRAINING', VIEW.width / 2, 200);
  }

  // ---- Mission / discovery banner ----
  if (state.banner && time < state.banner.until) {
    const remain = state.banner.until - time;
    ctx.globalAlpha = Math.min(1, remain / 0.5);
    ctx.fillStyle = 'rgba(6,12,26,0.85)';
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 280, 224, 560, 58, 10); ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    ctx.font = '900 20px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(state.banner.text, VIEW.width / 2, 250);
    ctx.fillStyle = '#eaf6ff';
    ctx.font = '700 14px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(state.banner.sub, VIEW.width / 2, 270);
    ctx.globalAlpha = 1;
  }

  // ---- Damage vignette ----
  if (ship.damageFlash > 0) {
    const grad = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.32, VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.75);
    grad.addColorStop(0, 'rgba(255,40,40,0)');
    grad.addColorStop(1, `rgba(255,40,40,${0.4 * ship.damageFlash})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  // ---- Controls hint, quiet in the corner ----
  ctx.fillStyle = 'rgba(190,220,245,0.55)';
  ctx.font = '700 11.5px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD FLY · SHIFT BOOST · E SCAN/DOCK · F EMP · Q NAV · M MAP · P PAUSE', VIEW.width / 2, VIEW.height - 8);
}
