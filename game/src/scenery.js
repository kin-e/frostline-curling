// The winter night behind the game and the curling sheet itself: boards, ice, lines, house,
// hack and a few pines for a northern character.

import { HOUSE_SCALE, PALETTE, RINK, SHEET } from './config.js';
import { toScreen } from './rink.js';
import { roundRect } from './util.js';

function pine(ctx, x, baseY, height, width) {
  ctx.fillStyle = '#0a2233';
  for (let tier = 0; tier < 3; tier += 1) {
    const top = baseY - height + tier * height * 0.24;
    const bottom = top + height * 0.44;
    const half = width * (0.45 + tier * 0.27);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + half, bottom);
    ctx.lineTo(x - half, bottom);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - width * 0.06, baseY - height * 0.14, width * 0.12, height * 0.16);
}

export function drawBackground(ctx) {
  const night = ctx.createLinearGradient(0, 0, 0, 720);
  night.addColorStop(0, PALETTE.nightTop);
  night.addColorStop(1, PALETTE.nightBottom);
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, 1280, 720);

  for (let i = 0; i < 84; i += 1) {
    const x = (i * 197.7 + 13) % 1280;
    const y = (i * 113.3 + 7) % 430;
    const r = 0.5 + ((i * 37) % 10) / 12;
    const alpha = 0.14 + ((i * 53) % 10) / 26;
    ctx.fillStyle = `rgba(220,240,255,${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let band = 0; band < 4; band += 1) {
    ctx.strokeStyle = band % 2 === 0 ? PALETTE.auroraA : PALETTE.auroraB;
    ctx.lineWidth = 30 + band * 12;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 40) {
      const y = 70 + band * 30 + Math.sin((x / 1280) * Math.PI * 2 + band * 1.2) * 42;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  pine(ctx, 40, 720, 150, 58);
  pine(ctx, 96, 720, 112, 46);
  pine(ctx, 16, 720, 96, 40);
  pine(ctx, 1238, 720, 160, 60);
  pine(ctx, 1186, 720, 116, 46);
}

function drawWorldLine(ctx, x1, y1, x2, y2, color, width) {
  const a = toScreen(x1, y1);
  const b = toScreen(x2, y2);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawRing(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawRink(ctx) {
  ctx.save();
  roundRect(ctx, RINK.left - 18, RINK.top - 18, RINK.width + 36, RINK.height + 36, 20);
  ctx.fillStyle = PALETTE.boards;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.boardsEdge;
  ctx.stroke();

  const x = RINK.left;
  const y = RINK.top;
  const w = RINK.width;
  const h = RINK.height;
  ctx.save();
  roundRect(ctx, x, y, w, h, 8);
  ctx.clip();

  const ice = ctx.createLinearGradient(0, y, 0, y + h);
  ice.addColorStop(0, PALETTE.iceTop);
  ice.addColorStop(1, PALETTE.iceBottom);
  ctx.fillStyle = ice;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath();
  ctx.moveTo(x + 26, y);
  ctx.lineTo(x + 96, y);
  ctx.lineTo(x + 28, y + h);
  ctx.lineTo(x - 42, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(x + 190, y);
  ctx.lineTo(x + 236, y);
  ctx.lineTo(x + 168, y + h);
  ctx.lineTo(x + 122, y + h);
  ctx.closePath();
  ctx.fill();

  drawWorldLine(ctx, SHEET.width / 2, 0, SHEET.width / 2, SHEET.length, PALETTE.sheetLine, 1.4);
  drawWorldLine(ctx, 0, SHEET.houseY, SHEET.width, SHEET.houseY, 'rgba(46,104,142,0.55)', 2);
  drawWorldLine(ctx, 0, SHEET.hogFar, SHEET.width, SHEET.hogFar, PALETTE.sheetLine, 2);
  drawWorldLine(ctx, 0, SHEET.hogNear, SHEET.width, SHEET.hogNear, PALETTE.sheetLine, 2);
  drawWorldLine(ctx, 0, SHEET.backLine, SHEET.width, SHEET.backLine, PALETTE.sheetLine, 1.5);

  const centre = toScreen(SHEET.width / 2, SHEET.houseY);
  const radii = SHEET.ringRadii.map((value) => value * HOUSE_SCALE);
  drawRing(ctx, centre.x, centre.y, radii[0], PALETTE.ringBlue);
  drawRing(ctx, centre.x, centre.y, radii[1], PALETTE.ringWhite);
  drawRing(ctx, centre.x, centre.y, radii[2], PALETTE.ringRed);
  drawRing(ctx, centre.x, centre.y, radii[3], PALETTE.ringWhite);
  for (const r of radii) {
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(30,70,100,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(centre.x - 7, centre.y);
  ctx.lineTo(centre.x + 7, centre.y);
  ctx.moveTo(centre.x, centre.y - 7);
  ctx.lineTo(centre.x, centre.y + 7);
  ctx.stroke();

  const hk = toScreen(SHEET.width / 2, SHEET.hackY);
  ctx.fillStyle = '#2b3d48';
  ctx.fillRect(hk.x - 16, hk.y - 5, 11, 10);
  ctx.fillRect(hk.x + 5, hk.y - 5, 11, 10);
  ctx.fillStyle = '#d8b25e';
  ctx.fillRect(hk.x - 16, hk.y - 5, 11, 2);
  ctx.fillRect(hk.x + 5, hk.y - 5, 11, 2);
  ctx.restore();

  roundRect(ctx, x, y, w, h, 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
