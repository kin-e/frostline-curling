// The moving pieces on the ice: stone bodies, the sweeping brush, and the pale brush trail
// that shows where the sweepers have carried the stone.

import { PALETTE, STONE_R, TEAM } from './config.js';
import { toScreen } from './rink.js';

export function drawTrail(ctx, trail) {
  if (!trail || trail.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < trail.length; i += 1) {
    const p = toScreen(trail[i].x, trail[i].y);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.26)';
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,235,255,0.38)';
  ctx.lineWidth = 5;
  ctx.stroke();

  for (let i = 0; i < trail.length; i += 1) {
    const p = toScreen(trail[i].x, trail[i].y);
    const t = (i + 1) / trail.length;
    const alpha = 0.14 + 0.6 * t;
    const side = trail[i].side || 1;
    const spread = 5 + (i % 3) * 2;
    ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(p.x - spread, p.y - 4 * side);
    ctx.lineTo(p.x + spread, p.y + 2 * side);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x - spread * 0.6, p.y + 5 * side);
    ctx.lineTo(p.x + spread * 0.6, p.y - 2 * side);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawStone(ctx, stone, p, moving) {
  const pal = TEAM[stone.team];
  ctx.save();
  if (moving) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, STONE_R + 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(p.x + 2.5, p.y + 4, STONE_R * 1.02, STONE_R * 0.58, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(5,20,35,0.34)';
  ctx.fill();

  const g = ctx.createRadialGradient(p.x - 4, p.y - 4, 1.5, p.x, p.y, STONE_R * 1.15);
  g.addColorStop(0, pal.light);
  g.addColorStop(0.5, pal.color);
  g.addColorStop(1, pal.dark);
  ctx.beginPath();
  ctx.arc(p.x, p.y, STONE_R, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(p.x, p.y, STONE_R * 0.46, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(250,252,255,0.92)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x, p.y, STONE_R * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = pal.color;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(p.x, p.y, STONE_R * 0.84, Math.PI * 1.05, Math.PI * 1.55);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

export function drawStones(ctx, stones, currentId) {
  const live = stones.filter((s) => s.active).slice().sort((a, b) => a.y - b.y);
  for (const stone of live) {
    const p = toScreen(stone.x, stone.y);
    drawStone(ctx, stone, p, stone.id === currentId && stone.moving);
  }
}

export function drawBroom(ctx, stone) {
  const p = toScreen(stone.x, stone.y);
  ctx.save();
  ctx.translate(p.x + 24, p.y + 2);
  ctx.strokeStyle = '#c89b52';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -20);
  ctx.lineTo(2, 2);
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(12, 2);
  ctx.lineTo(9, 15);
  ctx.lineTo(-5, 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  for (let i = -6; i <= 10; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 2);
    ctx.lineTo(i - 1, 15);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.lineTo(-20, 4);
  ctx.moveTo(-13, 11);
  ctx.lineTo(-19, 12);
  ctx.stroke();
  ctx.restore();
}
