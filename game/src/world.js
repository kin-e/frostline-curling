// The match's rules and state: turns, hammer, sweeping, the computer opponent's shot choice,
// end scoring, and the transitions between title, play, end break and final screens.

import { MATCH, PHYS, SHEET } from './config.js';
import { advanceStones, allStopped, createStone, launch } from './physics.js';
import { createRandom } from './random.js';
import { houseDistance, scoreHouse } from './rink.js';

export function otherTeam(team) {
  return team === 'red' ? 'blue' : 'red';
}

export function createWorld(seed) {
  const rng = createRandom(seed);
  const state = {
    phase: 'title',
    end: 1,
    hammer: 'blue',
    scores: { red: 0, blue: 0 },
    throwsLeft: { red: MATCH.perTeam, blue: MATCH.perTeam },
    throwIndex: 0,
    turn: 'red',
    stones: [],
    nextId: 1,
    currentId: null,
    aimAngle: 0,
    power: 0,
    spin: 1,
    sweepOn: false,
    aiSweep: false,
    trail: [],
    trailClock: 0,
    message: '',
    endHistory: [],
    endTimer: 0,
    thinkTimer: 0,
    winner: null,
    lastPower: 0,
  };

  function currentStone() {
    for (const stone of state.stones) {
      if (stone.id === state.currentId) return stone;
    }
    return null;
  }

  function placeStone(team, x, y) {
    const stone = createStone(state.nextId, team, x, y, 1);
    state.nextId += 1;
    state.stones.push(stone);
    return stone;
  }

  function beginThrow() {
    const first = otherTeam(state.hammer);
    const team = state.throwIndex % 2 === 0 ? first : state.hammer;
    state.turn = team;
    const stone = placeStone(team, SHEET.width / 2, SHEET.startY);
    state.currentId = stone.id;
    state.aimAngle = 0;
    state.power = 0;
    state.spin = 1;
    state.sweepOn = false;
    state.aiSweep = false;
    state.trail = [];
    state.trailClock = 0;
    if (team === 'red') {
      state.phase = 'aim';
      state.message = 'RED TO THROW - aim with the mouse, hold to charge, release to slide';
    } else {
      state.phase = 'ai';
      state.thinkTimer = 0.9;
      state.message = 'BLUE IS LINING UP A SHOT...';
    }
  }

  function startEnd() {
    state.stones = [];
    state.trail = [];
    state.currentId = null;
    state.throwsLeft = { red: MATCH.perTeam, blue: MATCH.perTeam };
    state.throwIndex = 0;
    beginThrow();
  }

  function startMatch() {
    state.scores = { red: 0, blue: 0 };
    state.end = 1;
    state.hammer = 'blue';
    state.winner = null;
    state.endHistory = [];
    state.phase = 'aim';
    startEnd();
  }

  function beginCharge() {
    if (state.phase === 'aim' && state.turn === 'red') {
      state.phase = 'charging';
      state.power = 0;
    }
  }

  function release() {
    if (state.phase !== 'charging') return;
    const stone = currentStone();
    if (!stone) return;
    const speed = PHYS.minSpeed + (PHYS.maxSpeed - PHYS.minSpeed) * state.power;
    launch(stone, state.aimAngle, speed, state.spin);
    state.throwsLeft[state.turn] -= 1;
    state.lastPower = state.power;
    state.trail = [];
    state.trailClock = 0;
    state.phase = 'sliding';
    state.message = state.turn === 'red'
      ? 'SWEEP! Hold SPACE or click to carry the stone'
      : "BLUE'S STONE IS ON ITS WAY...";
  }

  function aiThrow() {
    const origin = { x: SHEET.width / 2, y: SHEET.startY };
    const stone = currentStone();
    const reds = state.stones
      .filter((s) => s.active && s.team === 'red' && s.id !== state.currentId && houseDistance(s) < SHEET.ringRadii[0])
      .sort((a, b) => houseDistance(a) - houseDistance(b));
    const blues = state.stones
      .filter((s) => s.active && s.team === 'blue' && s.id !== state.currentId && houseDistance(s) < SHEET.ringRadii[0])
      .sort((a, b) => houseDistance(a) - houseDistance(b));
    const oppBest = reds.length ? houseDistance(reds[0]) : Infinity;
    const ownBest = blues.length ? houseDistance(blues[0]) : Infinity;
    const wantsTakeout = oppBest < 1.7 && oppBest + 0.18 < ownBest;
    const spin = rng() < 0.5 ? 1 : -1;
    let angle;
    let speed;
    let sweep;
    if (wantsTakeout) {
      const target = reds[0];
      const dist = origin.y - target.y;
      const arrival = 4.2;
      speed = Math.sqrt(2 * PHYS.friction * dist + arrival * arrival);
      const travel = (speed - arrival) / PHYS.friction;
      const shift = PHYS.curl * spin
        * ((speed * travel * travel) / 2 - (PHYS.friction * travel * travel * travel) / 6);
      const aimX = target.x - shift + (rng() - 0.5) * 0.5;
      angle = Math.atan2(aimX - origin.x, dist);
      sweep = false;
    } else {
      const radius = 0.2 + rng() * 0.95;
      const theta = rng() * Math.PI * 2;
      const tx = SHEET.width / 2 + Math.cos(theta) * radius + (rng() - 0.5) * 0.3;
      const ty = SHEET.houseY + Math.sin(theta) * radius * 0.8 + (rng() - 0.5) * 0.3;
      const dist = origin.y - ty;
      const eff = PHYS.friction * PHYS.sweepFriction;
      speed = Math.sqrt(2 * eff * dist);
      const shift = (PHYS.curl * PHYS.sweepCurl * spin * speed * speed * speed) / (3 * eff * eff);
      const aimX = tx - shift + (rng() - 0.5) * 0.35;
      angle = Math.atan2(aimX - origin.x, dist);
      sweep = true;
    }
    angle = Math.max(-PHYS.maxAim, Math.min(PHYS.maxAim, angle + (rng() - 0.5) * 0.012));
    speed *= 1 + (rng() - 0.5) * 0.03;
    let power = (speed - PHYS.minSpeed) / (PHYS.maxSpeed - PHYS.minSpeed);
    power = Math.max(0.05, Math.min(1, power));
    state.aimAngle = angle;
    state.power = power;
    state.spin = spin;
    state.aiSweep = sweep;
    if (stone) launch(stone, angle, speed, spin);
    state.throwsLeft[state.turn] -= 1;
    state.lastPower = power;
    state.trail = [];
    state.trailClock = 0;
    state.phase = 'sliding';
    state.message = sweep ? 'BLUE IS SWEEPING THE DRAW...' : 'BLUE THROWS A TAKE-OUT...';
  }

  function completeEnd() {
    const result = scoreHouse(state.stones);
    if (result.points > 0) {
      state.scores[result.team] += result.points;
      state.hammer = otherTeam(result.team);
    }
    state.endHistory.push({
      end: state.end,
      red: result.red,
      blue: result.blue,
      team: result.team,
      points: result.points,
    });
    state.phase = 'endbreak';
    state.endTimer = 3.4;
    state.message = result.points > 0
      ? `${result.team.toUpperCase()} SCORES ${result.points}`
      : 'BLANK END - THE HAMMER STAYS PUT';
  }

  function advanceAfterBreak() {
    if (state.end >= MATCH.ends) {
      state.phase = 'final';
      state.winner = state.scores.red === state.scores.blue ? null
        : state.scores.red > state.scores.blue ? 'red' : 'blue';
      state.message = state.winner ? `${state.winner.toUpperCase()} WINS THE MATCH` : 'THE MATCH IS TIED';
      return;
    }
    state.end += 1;
    startEnd();
  }

  function skipBreak() {
    if (state.phase === 'endbreak') advanceAfterBreak();
  }

  function finishThrow() {
    state.currentId = null;
    state.sweepOn = false;
    state.throwIndex += 1;
    if (state.throwIndex >= MATCH.perTeam * 2) completeEnd();
    else beginThrow();
  }

  function step(dt, sweepHeld) {
    if (state.phase === 'charging') {
      state.power = Math.min(1, state.power + dt / PHYS.chargeTime);
      return;
    }
    if (state.phase === 'ai') {
      state.thinkTimer -= dt;
      if (state.thinkTimer <= 0) aiThrow();
      return;
    }
    if (state.phase === 'endbreak') {
      state.endTimer -= dt;
      if (state.endTimer <= 0) advanceAfterBreak();
      return;
    }
    if (state.phase !== 'sliding') return;
    const stone = currentStone();
    const sweeping = !!stone && stone.moving
      && (state.turn === 'red' ? !!sweepHeld : state.aiSweep);
    state.sweepOn = sweeping;
    if (sweeping && stone) {
      state.trailClock += dt;
      if (state.trailClock >= 0.045) {
        state.trailClock = 0;
        state.trail.push({
          x: stone.x,
          y: stone.y,
          side: state.trail.length % 2 === 0 ? 1 : -1,
        });
        if (state.trail.length > 180) state.trail.shift();
      }
    }
    advanceStones(state.stones, dt, state.currentId, sweeping);
    if (allStopped(state.stones)) finishThrow();
  }

  return { state, startMatch, beginCharge, release, step, skipBreak, placeStone };
}
