// Deterministic screenshot scenes behind ?shot=cover|end|final|title. Each one stages a real
// world state through the game's own model and lets the normal renderer paint it.

import { SHEET } from './config.js';

function resetScene(state) {
  state.stones = [];
  state.trail = [];
  state.currentId = null;
  state.endHistory = [];
  state.endTimer = 0;
  state.thinkTimer = 0;
  state.aiSweep = false;
  state.sweepOn = false;
  state.power = 0;
  state.aimAngle = 0;
  state.spin = 1;
  state.winner = null;
}

export function stageShot(name, world) {
  const state = world.state;
  world.startMatch();
  resetScene(state);

  if (name === 'cover') {
    state.phase = 'sliding';
    state.end = 2;
    state.hammer = 'blue';
    state.scores = { red: 1, blue: 0 };
    state.throwsLeft = { red: 0, blue: 1 };
    state.throwIndex = 6;
    state.turn = 'red';
    state.endHistory = [{ end: 1, red: 1, blue: 0, team: 'red', points: 1 }];

    world.placeStone('red', 2.05, 7.35);
    world.placeStone('red', 1.7, 9.5);
    world.placeStone('red', 1.1, 13.6);
    world.placeStone('blue', 2.95, 8.72);
    world.placeStone('blue', 2.4, 6.5);
    world.placeStone('blue', 3.9, 12.2);

    const current = world.placeStone('red', 2.25, 15.6);
    current.vx = 0.22;
    current.vy = -5.0;
    current.moving = true;
    current.spin = 1;
    state.currentId = current.id;
    state.power = 0.34;
    state.spin = 1;
    state.aimAngle = 0.02;
    state.sweepOn = true;

    const trail = [];
    const count = 90;
    for (let i = 0; i < count; i += 1) {
      const t = i / (count - 1);
      trail.push({
        x: 2.55 - 0.30 * t,
        y: SHEET.startY - 6.3 - (SHEET.startY - 6.3 - 15.6) * t,
        side: i % 2 === 0 ? 1 : -1,
      });
    }
    state.trail = trail;
    state.message = 'SWEEP! Hold SPACE or click to carry it home';
    return { screen: 'play' };
  }

  if (name === 'end') {
    state.phase = 'endbreak';
    state.end = 2;
    state.hammer = 'red';
    state.scores = { red: 1, blue: 2 };
    state.throwsLeft = { red: 0, blue: 0 };
    state.throwIndex = 8;
    state.endHistory = [
      { end: 1, red: 1, blue: 0, team: 'red', points: 1 },
      { end: 2, red: 0, blue: 2, team: 'blue', points: 2 },
    ];
    world.placeStone('blue', 2.55, 7.45);
    world.placeStone('blue', 2.05, 7.25);
    world.placeStone('blue', 2.4, 6.2);
    world.placeStone('red', 2.95, 8.85);
    world.placeStone('red', 1.55, 9.5);
    world.placeStone('red', 4.05, 6.1);
    state.endTimer = 3.2;
    state.message = 'BLUE SCORES 2';
    return { screen: 'end' };
  }

  if (name === 'final') {
    state.phase = 'final';
    state.end = 3;
    state.hammer = 'blue';
    state.scores = { red: 3, blue: 2 };
    state.winner = 'red';
    state.throwsLeft = { red: 0, blue: 0 };
    state.throwIndex = 8;
    state.endHistory = [
      { end: 1, red: 1, blue: 0, team: 'red', points: 1 },
      { end: 2, red: 0, blue: 2, team: 'blue', points: 2 },
      { end: 3, red: 2, blue: 0, team: 'red', points: 2 },
    ];
    world.placeStone('red', 2.2, 7.25);
    world.placeStone('red', 1.7, 9.6);
    world.placeStone('blue', 2.85, 8.75);
    world.placeStone('blue', 2.4, 6.5);
    state.message = 'RED WINS THE MATCH';
    return { screen: 'final' };
  }

  state.phase = 'title';
  state.end = 1;
  state.hammer = 'blue';
  state.scores = { red: 0, blue: 0 };
  state.throwsLeft = { red: 2, blue: 2 };
  state.throwIndex = 0;
  world.placeStone('red', 2.1, 7.4);
  world.placeStone('blue', 2.9, 8.7);
  world.placeStone('red', 1.6, 9.5);
  world.placeStone('blue', 2.4, 6.5);
  state.message = 'Three ends. Four stones a side.';
  return { screen: 'title' };
}
