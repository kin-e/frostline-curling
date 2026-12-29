// Stone motion on the ice: friction, the sideways curl of a rotating stone, sweeping, elastic
// stone-to-stone collisions and the aim guide's predicted path.

import { PHYS, SHEET } from './config.js';

export function createStone(id, team, x, y, spin) {
  return { id, team, x, y, vx: 0, vy: 0, spin, moving: false, out: false, active: true };
}

export function launch(stone, angle, speed, spin) {
  stone.spin = spin;
  stone.vx = Math.sin(angle) * speed;
  stone.vy = -Math.cos(angle) * speed;
  stone.moving = true;
  stone.out = false;
  stone.active = true;
}

function frictionOf(sweeping) {
  return PHYS.friction * (sweeping ? PHYS.sweepFriction : 1);
}

function curlOf(sweeping) {
  return PHYS.curl * (sweeping ? PHYS.sweepCurl : 1);
}

/** Advance every moving stone by dt seconds; returns the impacts that happened. */
export function advanceStones(stones, dt, sweepId, sweeping) {
  const hits = [];
  for (const stone of stones) {
    if (!stone.active || !stone.moving) continue;
    const sw = sweeping && stone.id === sweepId;
    const speed = Math.hypot(stone.vx, stone.vy);
    if (speed <= PHYS.stopSpeed) {
      stone.vx = 0;
      stone.vy = 0;
      stone.moving = false;
      continue;
    }
    const nextSpeed = Math.max(0, speed - frictionOf(sw) * dt);
    const scale = nextSpeed / speed;
    stone.vx *= scale;
    stone.vy *= scale;
    if (nextSpeed > 0) {
      const lateral = curlOf(sw) * stone.spin * nextSpeed;
      const ux = stone.vx / nextSpeed;
      const uy = stone.vy / nextSpeed;
      stone.vx += -uy * lateral * dt;
      stone.vy += ux * lateral * dt;
    }
    stone.x += stone.vx * dt;
    stone.y += stone.vy * dt;
    if (stone.x < 0 || stone.x > SHEET.width || stone.y < 0 || stone.y > SHEET.length) {
      stone.out = true;
      stone.active = false;
      stone.moving = false;
      stone.vx = 0;
      stone.vy = 0;
    }
  }
  resolveCollisions(stones, hits);
  return hits;
}

function resolveCollisions(stones, hits) {
  const minDist = SHEET.stoneR * 2;
  for (let i = 0; i < stones.length; i += 1) {
    const a = stones[i];
    if (!a.active) continue;
    for (let j = i + 1; j < stones.length; j += 1) {
      const b = stones[j];
      if (!b.active) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= minDist || dist === 0) continue;
      const nx = dx / dist;
      const ny = dy / dist;
      const push = (minDist - dist) / 2;
      a.x -= nx * push;
      a.y -= ny * push;
      b.x += nx * push;
      b.y += ny * push;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) {
        const impulse = (-(1 + PHYS.restitution) * rel) / 2;
        a.vx -= impulse * nx;
        a.vy -= impulse * ny;
        b.vx += impulse * nx;
        b.vy += impulse * ny;
        if (Math.hypot(a.vx, a.vy) > PHYS.stopSpeed) a.moving = true;
        if (Math.hypot(b.vx, b.vy) > PHYS.stopSpeed) b.moving = true;
        hits.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, power: Math.abs(rel) });
      }
    }
  }
}

export function allStopped(stones) {
  for (const stone of stones) {
    if (stone.active && stone.moving) return false;
  }
  return true;
}

/** Where a shot with this angle, speed, spin and sweep flag would come to rest, ignoring stones. */
export function predictPath(angle, speed, spin, sweeping) {
  const points = [];
  let x = SHEET.width / 2;
  let y = SHEET.startY;
  let vx = Math.sin(angle) * speed;
  let vy = -Math.cos(angle) * speed;
  const dt = 0.05;
  for (let step = 0; step < 400; step += 1) {
    const current = Math.hypot(vx, vy);
    if (current <= PHYS.stopSpeed) break;
    const next = Math.max(0, current - frictionOf(sweeping) * dt);
    const scale = next / current;
    vx *= scale;
    vy *= scale;
    if (next > 0) {
      const lateral = curlOf(sweeping) * spin * next;
      const ux = vx / next;
      const uy = vy / next;
      vx += -uy * lateral * dt;
      vy += ux * lateral * dt;
    }
    x += vx * dt;
    y += vy * dt;
    if (step % 2 === 0) points.push({ x, y });
    if (x < -0.3 || x > SHEET.width + 0.3 || y < -0.3 || y > SHEET.length + 0.3) break;
  }
  return points;
}
