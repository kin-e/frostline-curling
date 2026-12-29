// The renderer: turns one frame of state into pixels on the 1280 x 720 stage, letterboxed into
// the window, and exposes the pointer mapping used by aiming.

import { PALETTE, PHYS, SHEET, VIEW } from './config.js';
import { drawEndCard, drawFinal, drawHud, drawTitle } from './panel.js';
import { predictPath } from './physics.js';
import { drawBroom, drawStones, drawTrail } from './pieces.js';
import { toScreen, toWorld } from './rink.js';
import { drawBackground, drawRink } from './scenery.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, ox: 0, oy: 0 };
  const css = { scale: 1, ox: 0, oy: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / VIEW.width, height / VIEW.height);
    view.ox = (width - VIEW.width * view.scale) / 2;
    view.oy = (height - VIEW.height * view.scale) / 2;
    css.scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    css.ox = (window.innerWidth - VIEW.width * css.scale) / 2;
    css.oy = (window.innerHeight - VIEW.height * css.scale) / 2;
  }

  function toVirtual(clientX, clientY) {
    return { x: (clientX - css.ox) / css.scale, y: (clientY - css.oy) / css.scale };
  }

  function drawAim(state) {
    if (state.phase !== 'aim' && state.phase !== 'charging') return;
    if (state.turn !== 'red') return;
    const origin = toScreen(SHEET.width / 2, SHEET.startY);
    const reach = toScreen(
      SHEET.width / 2 + Math.sin(state.aimAngle) * 30,
      SHEET.startY - Math.cos(state.aimAngle) * 30,
    );

    ctx.save();
    ctx.setLineDash([4, 7]);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(reach.x, reach.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const speed = PHYS.minSpeed + (PHYS.maxSpeed - PHYS.minSpeed) * state.power;
    if (state.power > 0.01) {
      const points = predictPath(state.aimAngle, speed, state.spin, false);
      if (points.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < points.length; i += 1) {
          const p = toScreen(points[i].x, points[i].y);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = 'rgba(244,198,103,0.95)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        const end = points[points.length - 1];
        const ep = toScreen(end.x, end.y);
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, 7, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(244,198,103,0.95)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    ctx.beginPath();
    ctx.arc(origin.x, origin.y, 13, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function draw(state) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
    drawBackground(ctx);
    drawRink(ctx);
    drawTrail(ctx, state.trail);
    drawStones(ctx, state.stones, state.currentId);
    if (state.sweepOn) {
      const stone = state.stones.find((s) => s.id === state.currentId);
      if (stone) drawBroom(ctx, stone);
    }
    drawAim(state);
    drawHud(ctx, state);
    if (state.phase === 'title') drawTitle(ctx);
    else if (state.phase === 'endbreak') drawEndCard(ctx, state);
    else if (state.phase === 'final') drawFinal(ctx, state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toVirtual, toWorld };
}
