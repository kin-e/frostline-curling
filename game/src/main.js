// Boot and the game loop. Input is read every frame, the world advances in fixed steps, and
// the renderer paints what is there. ?shot=cover|end|final|title stages a screenshot scene
// instead of running the loop, and ?seed=N fixes the computer opponent's choices.

import { MATCH, PHYS, SHEET, STEP } from './config.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { toWorld } from './rink.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261229;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const world = createWorld(seed);

function announce(text) {
  if (status) status.textContent = text;
}

function runShot(name) {
  stageShot(name, world);
  renderer.draw(world.state);
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(window, renderer.toVirtual);
  let accumulator = 0;
  let last = performance.now();
  let lastMessage = '';

  function frame(now) {
    requestAnimationFrame(frame);
    const state = world.state;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;

    if ((state.phase === 'aim' || state.phase === 'charging') && state.turn === 'red') {
      const worldPointer = toWorld(input.pointer.x, input.pointer.y);
      const dx = worldPointer.x - SHEET.width / 2;
      const dy = SHEET.startY - worldPointer.y;
      let angle = Math.atan2(dx, dy);
      if (!Number.isFinite(angle)) angle = 0;
      state.aimAngle = Math.max(-PHYS.maxAim, Math.min(PHYS.maxAim, angle));
      if (input.spinLeftEdge) state.spin = -1;
      if (input.spinRightEdge) state.spin = 1;
    }

    if (state.phase === 'title') {
      if (input.confirmEdge || input.downEdge) world.startMatch();
    } else if (state.phase === 'aim' && state.turn === 'red') {
      if (input.downEdge) world.beginCharge();
    } else if (state.phase === 'charging' && state.turn === 'red') {
      if (input.upEdge || !input.down) world.release();
    } else if (state.phase === 'endbreak') {
      if (input.confirmEdge || input.downEdge) world.skipBreak();
    } else if (state.phase === 'final') {
      if (input.confirmEdge || input.downEdge) world.startMatch();
    }

    accumulator += dt;
    let guard = 0;
    while (accumulator >= STEP && guard < 60) {
      guard += 1;
      const sweeping = state.phase === 'sliding' && state.turn === 'red' && (input.down || input.space);
      world.step(STEP, sweeping);
      accumulator -= STEP;
    }
    if (accumulator > STEP * 20) accumulator = 0;

    renderer.draw(state);
    if (state.message && state.message !== lastMessage) {
      announce(state.message);
      lastMessage = state.message;
    }
    input.downEdge = false;
    input.upEdge = false;
    input.spinLeftEdge = false;
    input.spinRightEdge = false;
    input.confirmEdge = false;
  }

  announce('Frostline Curling. Click or press Space to throw the first stone.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
