// Screens: title menu (ship + sector select showing scope), station dock /
// upgrade bay, full sector map, pause, Grand Survey victory and wreck.
// Each draw function records clickable regions into `regions` for main.js.

import { SECTORS, SHIPS, UPGRADES, VIEW, WORLD } from './config.js';
import { drawShipShape } from './render.js';
import { fmt } from './hud.js';
import { missionProgress, victoryRank } from './missions.js';

const KIND_DOT = {
  giant: '#f7c873', ocean: '#6fd3f2', desert: '#f2c98a', ice: '#eaf7ff', volcanic: '#ff7a4d',
  jungle: '#7fe0a0', crystal: '#d9b8ff', derelict: '#c8cfd8', comet: '#aee6ff', anomaly: '#c86bff', terran: '#8fe3c0',
};

function dim(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(3,6,16,${alpha})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function card(ctx, x, y, w, h, selected) {
  ctx.fillStyle = selected ? 'rgba(20,36,64,0.94)' : 'rgba(8,14,30,0.88)';
  ctx.strokeStyle = selected ? '#ffd94d' : 'rgba(127,200,240,0.35)';
  ctx.lineWidth = selected ? 3 : 1.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
  if (selected) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = '900 15px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('✓', x + w - 12, y + 22);
  }
}

export function drawButton(ctx, regions, id, x, y, w, h, label, opts = {}) {
  const disabled = opts.disabled;
  ctx.save();
  ctx.fillStyle = disabled ? 'rgba(40,50,70,0.9)' : (opts.primary ? '#ffd94d' : 'rgba(16,34,60,0.95)');
  ctx.strokeStyle = disabled ? 'rgba(140,160,190,0.4)' : (opts.primary ? '#ffe98a' : '#7fe7ff');
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = disabled ? '#8a9ab2' : (opts.primary ? '#231a04' : '#eaf6ff');
  ctx.font = `900 ${opts.size || 17}px "Arial Narrow", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  if (!disabled) regions.push({ id, x, y, w, h });
}

function statPips(ctx, x, y, label, value) {
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '800 11px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 4);
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i < value ? '#ffd94d' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(x + 52 + i * 17, y - 4, 13, 8, 2); ctx.fill();
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

export function drawMenu(ctx, state, regions) {
  dim(ctx, 0.42);
  const ui = state.ui;

  // Title block.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7fe7ff';
  ctx.font = '800 16px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('A SURVEY OF UNCHARTED SPACE', 44, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 76px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('VOID CARTOGRAPHER', 40, 122);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '800 19px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('FLY · SCAN EVERY WORLD · DODGE PIRATES & STORMS · DOCK HOME RICH', 44, 152);
  if (state.best) {
    ctx.fillStyle = '#a8f0c0';
    ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`BEST SURVEY — RANK ${state.best.rank} · ${fmt(state.best.data)} DATA · ${state.best.sector}`, 44, 178);
  }

  // Ship cards.
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '900 15px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('1 · CHOOSE YOUR SHIP', 44, 206);
  SHIPS.forEach((ship, i) => {
    const x = 44 + i * 318;
    const y = 216;
    const w = 300; const h = 218;
    card(ctx, x, y, w, h, ui.shipIndex === i);
    regions.push({ id: `ship:${i}`, x, y, w, h });
    ctx.save();
    ctx.translate(x + w / 2, y + 50);
    drawShipShape(ctx, ship, -0.12, 1.75, 0.75, false, state.time, false);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 25px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(ship.name, x + 16, y + 116);
    ctx.fillStyle = ship.accent;
    ctx.font = '800 12px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(ship.role, x + 16, y + 133);
    statPips(ctx, x + 16, y + 150, 'SPEED', ship.bars.SPEED);
    statPips(ctx, x + 162, y + 150, 'HULL', ship.bars.HULL);
    statPips(ctx, x + 16, y + 168, 'SCAN', ship.bars.SCAN);
    statPips(ctx, x + 162, y + 168, 'CARGO', ship.bars.CARGO);
    ctx.fillStyle = 'rgba(220,238,250,0.85)';
    ctx.font = '700 11.5px "Arial Narrow", Arial, sans-serif';
    wrapText(ctx, ship.blurb, x + 16, y + 187, w - 30, 13);
  });

  // Sector cards with mini-maps: scope visible in the first frame.
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '900 15px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('2 · CHOOSE YOUR SECTOR', 44, 462);
  SECTORS.forEach((sector, i) => {
    const x = 44 + i * 318;
    const y = 472;
    const w = 300; const h = 168;
    card(ctx, x, y, w, h, ui.sectorIndex === i);
    regions.push({ id: `sector:${i}`, x, y, w, h });
    // Mini-map.
    const mx = x + 14; const my = y + 14; const mw = 128; const mh = 92;
    ctx.fillStyle = 'rgba(5,10,24,0.9)';
    ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(127,200,240,0.3)';
    ctx.stroke();
    for (const p of sector.planets) {
      ctx.fillStyle = KIND_DOT[p.kind];
      ctx.beginPath();
      ctx.arc(mx + (p.x / WORLD.width) * mw, my + (p.y / WORLD.height) * mh, p.kind === 'giant' ? 5 : 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 10px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', mx + (sector.station.x / WORLD.width) * mw, my + (sector.station.y / WORLD.height) * mh + 3);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15.5px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(sector.name, x + 154, y + 34);
    ctx.fillStyle = '#ffd98a';
    ctx.font = '800 10px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(sector.tag, x + 154, y + 50);
    ctx.fillStyle = 'rgba(220,238,250,0.85)';
    ctx.font = '700 11.5px "Arial Narrow", Arial, sans-serif';
    wrapText(ctx, sector.blurb, x + 156, y + 72, 132, 14);
    ctx.fillStyle = '#9fd8ee';
    ctx.font = '800 12px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`${sector.planets.length} WORLDS · ${sector.pirates} PIRATES · ${sector.storms} STORM${sector.storms > 1 ? 'S' : ''}`, x + 14, y + h - 14);
  });

  // Right rail: how to play + launch.
  const rx = 1012;
  ctx.fillStyle = 'rgba(8,14,30,0.9)';
  ctx.strokeStyle = 'rgba(127,200,240,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(rx, 216, 224, 424, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 16px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('HOW TO SURVEY', rx + 16, 244);
  const lines = [
    ['WASD', 'fly (drift physics)'],
    ['SHIFT', 'boost — burns fuel'],
    ['E / SPACE', 'hold to SCAN a world'],
    ['E at ★', 'dock: repair & upgrade'],
    ['F', 'EMP pulse — stuns pirates'],
    ['Q / CLICK', 'set nav target'],
    ['M', 'sector map'],
    ['P', 'pause'],
  ];
  ctx.font = '700 12.5px "Arial Narrow", Arial, sans-serif';
  lines.forEach(([key, desc], i) => {
    const y = 268 + i * 21;
    ctx.fillStyle = '#7fe7ff';
    ctx.fillText(key, rx + 16, y);
    ctx.fillStyle = '#eaf6ff';
    ctx.fillText(desc, rx + 86, y);
  });
  ctx.fillStyle = 'rgba(220,238,250,0.85)';
  ctx.font = '700 12px "Arial Narrow", Arial, sans-serif';
  wrapText(ctx, 'Complete 5 missions. The last one: chart EVERY world and dock home for the Grand Survey rank.', rx + 16, 448, 192, 15);
  drawButton(ctx, regions, 'launch', rx + 16, 528, 192, 56, '▶ LAUNCH SURVEY', { primary: true, size: 19 });
  ctx.fillStyle = 'rgba(190,220,245,0.6)';
  ctx.font = '700 10px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ARROWS CHOOSE · ENTER LAUNCHES', rx + 112, 606);

  ctx.fillStyle = 'rgba(190,220,245,0.55)';
  ctx.font = '700 12px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('5 MISSIONS · 3 SHIPS · 3 SECTORS · 27 WORLDS · UPGRADES · PIRATES · STORMS — ONE SECTOR, FULLY CHARTED, IS A WIN', 44, 686);
}

export function drawDock(ctx, state, regions) {
  dim(ctx, 0.62);
  const x = 150; const y = 70; const w = 980; const h = 580;
  ctx.fillStyle = 'rgba(8,16,34,0.97)';
  ctx.strokeStyle = '#7fe7ff';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7fe7ff';
  ctx.font = '800 14px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('DOCKED · REPAIR & UPGRADE BAY', x + 28, y + 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`★ ${state.world.station.name}`, x + 28, y + 72);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 26px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`¢ ${fmt(state.credits)}`, x + w - 28, y + 52);
  ctx.fillStyle = '#ff9a4d';
  ctx.font = '800 16px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`◆ ${fmt(state.ore)} ORE · ${fmt(state.data)} DATA`, x + w - 28, y + 74);

  const ship = state.ship;
  const repairCost = state.economy.repairCost;
  const refuelCost = state.economy.refuelCost;

  // Left: services.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '900 16px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('SERVICES', x + 28, y + 112);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`HULL ${Math.ceil(ship.hull)} / ${state.maxHullNow}`, x + 28, y + 142);
  drawButton(ctx, regions, 'repair', x + 28, y + 154, 300, 44,
    ship.hull >= state.maxHullNow ? 'HULL FULL' : `REPAIR ALL — ¢ ${repairCost}`,
    { disabled: ship.hull >= state.maxHullNow || state.credits < repairCost });
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`FUEL ${Math.ceil(ship.fuel)} / ${state.maxFuelNow}`, x + 28, y + 232);
  drawButton(ctx, regions, 'refuel', x + 28, y + 244, 300, 44,
    ship.fuel >= state.maxFuelNow ? 'TANKS FULL' : `REFUEL ALL — ¢ ${refuelCost}`,
    { disabled: ship.fuel >= state.maxFuelNow || state.credits < refuelCost });

  const progress = missionProgress(state);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '800 14px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('ACTIVE OBJECTIVE', x + 28, y + 330);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '700 13.5px "Arial Narrow", Arial, sans-serif';
  const mission = state.missionIndex < 5 ? progress.text : 'ALL MISSIONS COMPLETE';
  wrapText(ctx, mission, x + 28, y + 352, 300, 17);
  ctx.fillStyle = 'rgba(220,238,250,0.8)';
  ctx.font = '700 12.5px "Arial Narrow", Arial, sans-serif';
  wrapText(ctx, 'Tip: scan worlds for credits. The far giant and the anomaly pay the most.', x + 28, y + 420, 300, 16);

  // Right: upgrade tracks.
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '900 16px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('UPGRADES — 3 TIERS EACH', x + 380, y + 112);
  UPGRADES.forEach((up, i) => {
    const uy = y + 128 + i * 74;
    const tier = state.upgrades[up.id];
    ctx.fillStyle = 'rgba(16,30,56,0.9)';
    ctx.strokeStyle = 'rgba(127,200,240,0.3)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(x + 380, uy, 572, 64, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(up.name, x + 396, uy + 26);
    ctx.fillStyle = 'rgba(220,238,250,0.85)';
    ctx.font = '700 12.5px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(up.desc, x + 396, uy + 46);
    for (let t = 0; t < 3; t += 1) {
      ctx.fillStyle = t < tier ? '#54e08a' : 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.roundRect(x + 640 + t * 30, uy + 22, 24, 14, 3); ctx.fill();
    }
    if (tier >= 3) {
      ctx.fillStyle = '#54e08a';
      ctx.font = '900 16px "Arial Narrow", Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('MAXED', x + 936, uy + 38);
      ctx.textAlign = 'left';
    } else {
      const cost = up.costs[tier];
      drawButton(ctx, regions, `upgrade:${up.id}`, x + 800, uy + 12, 136, 40, `BUY ¢ ${cost}`,
        { disabled: state.credits < cost, size: 15 });
    }
  });

  drawButton(ctx, regions, 'undock', x + w / 2 - 150, y + h - 66, 300, 46, 'UNDOCK — BACK TO SPACE [U]', { primary: true, size: 16 });
}

export function drawMap(ctx, state, regions) {
  dim(ctx, 0.72);
  const x = 110; const y = 50; const w = 1060; const h = 620;
  ctx.fillStyle = 'rgba(6,12,28,0.97)';
  ctx.strokeStyle = '#7fe7ff';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`${state.world.layout.name} — SECTOR MAP`, x + 26, y + 44);
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '800 14px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('CLICK A WORLD TO SET NAV TARGET · M / ESC TO CLOSE', x + 26, y + 68);

  const mx = x + 26; const my = y + 86; const mw = w - 52; const mh = h - 170;
  ctx.fillStyle = 'rgba(4,8,20,0.9)';
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 8); ctx.fill();
  const sx = (wx) => mx + (wx / WORLD.width) * mw;
  const sy = (wy) => my + (wy / WORLD.height) * mh;

  for (const storm of state.world.storms) {
    ctx.fillStyle = 'rgba(170,100,255,0.28)';
    ctx.beginPath(); ctx.arc(sx(storm.x), sy(storm.y), (storm.r / WORLD.width) * mw, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e0aaff';
    ctx.font = '800 11px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☢ STORM', sx(storm.x), sy(storm.y));
  }
  for (const rock of state.world.asteroids) {
    ctx.fillStyle = 'rgba(190,170,140,0.5)';
    ctx.beginPath(); ctx.arc(sx(rock.x), sy(rock.y), 1.8, 0, Math.PI * 2); ctx.fill();
  }
  for (const planet of state.world.planets) {
    const px = sx(planet.x); const py = sy(planet.y);
    const pr = Math.max(7, (planet.r / WORLD.width) * mw);
    ctx.fillStyle = planet.surveyed ? '#54e08a' : KIND_DOT[planet.kind];
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    if (state.navTarget === planet) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(px, py, pr + 6, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12.5px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(planet.surveyed ? `✓ ${planet.name}` : planet.name, px, py - pr - 5);
    regions.push({ id: `nav:${planet.id}`, x: px - 26, y: py - 26, w: 52, h: 52 });
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 17px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', sx(state.world.station.x), sy(state.world.station.y) + 6);
  ctx.font = '800 12px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('HOME', sx(state.world.station.x), sy(state.world.station.y) + 22);
  ctx.save();
  ctx.translate(sx(state.ship.x), sy(state.ship.y));
  ctx.rotate(state.ship.angle);
  ctx.fillStyle = '#7fe7ff';
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -5); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '800 12px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('YOU', sx(state.ship.x), sy(state.ship.y) - 12);

  const surveyed = state.world.planets.filter((p) => p.surveyed).length;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`CHARTED ${surveyed} / ${state.world.planets.length} WORLDS · SURVEY DATA ${fmt(state.data)}`, x + 26, y + h - 24);
  drawButton(ctx, regions, 'close-map', x + w - 196, y + h - 58, 170, 40, 'CLOSE [M]', { size: 15 });
}

export function drawPause(ctx, state, regions) {
  dim(ctx, 0.66);
  const x = VIEW.width / 2 - 230; const y = 190; const w = 460; const h = 340;
  ctx.fillStyle = 'rgba(8,16,34,0.97)';
  ctx.strokeStyle = '#7fe7ff';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, y + 58);
  ctx.fillStyle = '#9fd8ee';
  ctx.font = '800 14px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`${state.world.layout.name} · ${fmt(state.data)} SURVEY DATA`, VIEW.width / 2, y + 84);
  drawButton(ctx, regions, 'resume', x + 80, y + 110, 300, 46, 'RESUME [P]', { primary: true });
  drawButton(ctx, regions, 'restart', x + 80, y + 168, 300, 46, 'RESTART SURVEY');
  drawButton(ctx, regions, 'quit-menu', x + 80, y + 226, 300, 46, 'QUIT TO MENU');
  ctx.fillStyle = 'rgba(190,220,245,0.6)';
  ctx.font = '700 12px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('WASD FLY · E SCAN/DOCK · F EMP · Q NAV · M MAP', VIEW.width / 2, y + 310);
}

function statsTable(ctx, state, x, y) {
  const mins = Math.floor(state.time / 60);
  const secs = Math.floor(state.time % 60);
  const rows = [
    ['SURVEY TIME', `${mins}:${String(secs).padStart(2, '0')}`],
    ['SURVEY DATA', fmt(state.data)],
    ['ORE RECOVERED', fmt(state.stats.oreEarned)],
    ['CREDITS EARNED', fmt(state.stats.creditsEarned)],
    ['WORLDS CHARTED', `${state.world.planets.filter((p) => p.surveyed).length} / ${state.world.planets.length}`],
    ['MISSIONS DONE', `${state.stats.missionsDone} / 5`],
    ['HULL REMAINING', `${Math.ceil(state.ship.hull)} / ${state.maxHullNow}`],
    ['DAMAGE TAKEN', fmt(state.stats.damageTaken)],
  ];
  ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
  rows.forEach(([label, value], i) => {
    const ry = y + i * 26;
    ctx.fillStyle = '#9fd8ee';
    ctx.textAlign = 'left';
    ctx.fillText(label, x, ry);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText(value, x + 320, ry);
  });
}

function logList(ctx, state, x, y, maxRows) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 15px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('DISCOVERY LOG — EVERYTHING FOUND', x, y);
  ctx.font = '700 12.5px "Arial Narrow", Arial, sans-serif';
  state.log.slice(0, maxRows).forEach((entry, i) => {
    const ry = y + 24 + i * 20;
    ctx.fillStyle = KIND_DOT[entry.kind] || '#fff';
    ctx.beginPath(); ctx.arc(x + 6, ry - 4, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${entry.name} — ${entry.label}`, x + 18, ry);
    ctx.fillStyle = '#a8f0c0';
    ctx.textAlign = 'right';
    ctx.fillText(`+${entry.data} DATA`, x + 400, ry);
    ctx.textAlign = 'left';
  });
  if (state.log.length === 0) {
    ctx.fillStyle = '#cfe8f7';
    ctx.fillText('Nothing was found. The void keeps its secrets.', x, y + 24);
  }
}

export function drawResults(ctx, state, regions) {
  dim(ctx, 0.6);
  const x = 90; const y = 60; const w = 1100; const h = 600;
  ctx.fillStyle = 'rgba(8,16,34,0.97)';
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();

  const rank = state.finalRank || victoryRank(state);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7fe7ff';
  ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`GRAND SURVEY COMPLETE · ${state.world.layout.name}`, x + 30, y + 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('THE SECTOR IS CHARTED', x + 30, y + 86);

  // Rank medallion.
  ctx.save();
  ctx.translate(x + 120, y + 230);
  ctx.fillStyle = rank === 'S' ? '#ffd94d' : rank === 'A' ? '#cfe8f7' : '#e8b07d';
  ctx.beginPath(); ctx.arc(0, 0, 84, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 72, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#231a04';
  ctx.font = '900 96px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(rank, 0, 34);
  ctx.restore();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 16px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CARTOGRAPHER RANK', x + 120, y + 342);
  ctx.fillStyle = 'rgba(220,238,250,0.85)';
  ctx.font = '700 12.5px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(rank === 'S' ? 'A flawless chart.' : rank === 'A' ? 'A superb chart.' : rank === 'B' ? 'A solid chart.' : 'Battered, but charted.', x + 120, y + 364);
  ctx.fillText('Legends will navigate by it.', x + 120, y + 382);

  // The ship that did it, cruising under the stats.
  ctx.save();
  ctx.translate(x + 430, y + 422);
  drawShipShape(ctx, state.shipDef, -0.06, 1.95, 0.9, false, state.time, false);
  ctx.restore();
  ctx.fillStyle = 'rgba(190,220,245,0.65)';
  ctx.font = '800 12px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`${state.shipDef.name} · ${state.world.layout.name}`, x + 430, y + 498);

  statsTable(ctx, state, x + 280, y + 150);
  logList(ctx, state, x + 660, y + 140, 10);

  drawButton(ctx, regions, 'keep-flying', x + 30, y + h - 70, 300, 48, 'KEEP FLYING — FREE SURVEY', { size: 15 });
  drawButton(ctx, regions, 'new-survey', x + 350, y + h - 70, 300, 48, 'NEW SURVEY [R]', { primary: true });
  drawButton(ctx, regions, 'quit-menu', x + 670, y + h - 70, 300, 48, 'BACK TO MENU');
}

export function drawWreck(ctx, state, regions) {
  dim(ctx, 0.68);
  const x = 140; const y = 80; const w = 1000; const h = 560;
  ctx.fillStyle = 'rgba(24,8,12,0.97)';
  ctx.strokeStyle = '#ff5d5d';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ff9a9a';
  ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(`SIGNAL LOST · ${state.world.layout.name}`, x + 30, y + 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('SHIP WRECKED', x + 30, y + 90);
  ctx.fillStyle = '#ffd0d0';
  ctx.font = '700 16px "Arial Narrow", Arial, sans-serif';
  ctx.fillText(state.wreckCause || 'The void claimed another cartographer.', x + 30, y + 120);

  statsTable(ctx, state, x + 30, y + 170);
  logList(ctx, state, x + 430, y + 160, 9);

  drawButton(ctx, regions, 'restart', x + 30, y + h - 70, 300, 48, 'TRY AGAIN [R]', { primary: true });
  drawButton(ctx, regions, 'quit-menu', x + 350, y + h - 70, 300, 48, 'BACK TO MENU');
  ctx.fillStyle = 'rgba(255,220,220,0.7)';
  ctx.font = '700 12.5px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('Tip: dock early, buy Plating, and use the EMP pulse [F] to shake pirates.', x + 30, y + h - 84);
}
