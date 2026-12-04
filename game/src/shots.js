// Screenshot staging behind ?shot=cover|menu|dock|results. Each scene is a
// real simulated state of the game (real surveys completed through the real
// scan-completion path, real hazards placed, real HUD) frozen at a chosen
// moment — never a composited mock-up.

export function stageShot(name, api) {
  const { state, startSurvey, completeScan, dockNow, computeEconomy, spawnParticle } = api;

  if (name === 'menu') {
    state.screen = 'menu';
    state.ui.shipIndex = 0;
    state.ui.sectorIndex = 0;
    state.time = 18.4;
    state.cam = { x: 1050, y: 1250 };
    state.shotInfo = { shot: 'menu' };
    return;
  }

  if (name === 'dock') {
    startSurvey(0, 0);
    const byName = (n) => state.world.planets.find((p) => p.name === n);
    completeScan(byName('AURELIA'));
    completeScan(byName('BRAMBLE'));
    completeScan(byName('CINDER'));
    state.upgrades = { engine: 2, scanner: 1, plating: 1, tanks: 0, cargo: 2 };
    state.credits = 640;
    computeEconomy();
    state.ship.hull = 72;
    state.ship.fuel = 45;
    state.ship.x = state.world.station.x + 200;
    state.ship.y = state.world.station.y;
    state.cam = { x: state.world.station.x + 120, y: state.world.station.y };
    state.time = 214;
    computeEconomy();
    state.screen = 'dock';
    state.banner = null;
    state.shotInfo = { shot: 'dock', credits: state.credits };
    return;
  }

  if (name === 'results') {
    startSurvey(0, 0);
    for (const planet of [...state.world.planets]) completeScan(planet);
    state.stormSeconds = 16;
    api.checkMissions(state);
    state.time = 512;
    state.ship.hull = state.maxHullNow;
    state.ship.x = state.world.station.x + 200;
    state.ship.y = state.world.station.y;
    state.cam = { x: state.world.station.x + 120, y: state.world.station.y };
    state.banner = null;
    dockNow(); // Grand Survey completes on docking with a full chart
    state.shotInfo = { shot: 'results', rank: state.finalRank, data: state.data };
    return;
  }

  // Cover: mid-scan of the ringed giant THESSALY, pirate closing in.
  startSurvey(0, 0);
  const byName = (n) => state.world.planets.find((p) => p.name === n);
  completeScan(byName('AURELIA'));
  completeScan(byName('BRAMBLE'));
  completeScan(byName('CINDER'));
  completeScan(byName('HALCYON'));

  const giant = byName('THESSALY');
  const ship = state.ship;
  ship.x = giant.x - 470;
  ship.y = giant.y + 210;
  ship.vx = 150;
  ship.vy = -70;
  ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.thrustLevel = 1;
  ship.boosting = false;
  ship.hull = 86;
  ship.fuel = 64;
  state.credits = 486;
  state.time = 42.5;
  state.banner = null;
  state.navTarget = giant;

  giant.scanProgress = 0.62;
  state.scan.target = giant;
  state.scan.nearTarget = giant;

  // Pirate closing in over the giant's shoulder, one bolt in flight.
  const pirate = state.world.pirates[0];
  pirate.x = giant.x + 250;
  pirate.y = giant.y - 160;
  pirate.angle = Math.atan2(ship.y - pirate.y, ship.x - pirate.x);
  pirate.alert = 1;
  state.world.bolts = [{
    x: pirate.x - 160, y: pirate.y + 80, vx: -330, vy: 210, life: 1.2,
  }];

  // Asteroid cluster filling the mid-left of the frame.
  const spots = [[-180, -120], [-240, -40], [-140, -190], [-260, -160]];
  spots.forEach(([dx, dy], i) => {
    const rock = state.world.asteroids[i];
    if (rock) { rock.x = ship.x + dx; rock.y = ship.y + dy; }
  });

  // Keep the storm out of the cover frame; it stars on the map instead.
  for (const storm of state.world.storms) { storm.x = 900; storm.y = 2700; }

  // Data stream + thrust particles, frozen mid-flight.
  for (let i = 0; i < 14; i += 1) {
    const t = i / 14;
    const px = giant.x - 60 + (ship.x - giant.x + 60) * t + Math.sin(i * 2.1) * 16;
    const py = giant.y + 40 + (ship.y - giant.y - 40) * t + Math.cos(i * 1.7) * 16;
    spawnParticle(px, py, -160, 60, 0.8, '#7fe7ff', 2.4, 'data');
  }
  for (let i = 0; i < 10; i += 1) {
    spawnParticle(
      ship.x - 30 - i * 9, ship.y + 8 + Math.sin(i * 1.3) * 5,
      -70, 26, 0.6, '#ffb454', 2.4, 'thrust',
    );
  }

  state.cam = { x: giant.x - 200, y: giant.y - 10 };
  state.screen = 'play';
  computeEconomy();
  state.shotInfo = { shot: 'cover', data: state.data, log: state.log.length, scan: giant.scanProgress };
}
