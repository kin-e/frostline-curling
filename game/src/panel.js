// The scoreboard and the overlay cards: end, hammer, both scores, stones left, status,
// weight meter, title card, end-break card and the final result.

import { MATCH, PALETTE, RINK, TEAM, VIEW } from './config.js';
import { fillRoundRect, roundRect, wrapText } from './util.js';

const X = 600;
const Y = 44;
const W = 640;
const H = 632;

function label(ctx, text, x, y, size, color, weight, align) {
  ctx.font = `${weight || '600'} ${size}px 'Segoe UI', 'Trebuchet MS', 'Helvetica Neue', Arial, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

function drawHammerIcon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 10);
  ctx.lineTo(9, -9);
  ctx.stroke();
  ctx.save();
  ctx.translate(9, -9);
  ctx.rotate(-0.78);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-9, -6, 18, 12);
  ctx.restore();
  ctx.restore();
}

function scoreCard(ctx, x, y, w, h, team, score, stonesLeft) {
  const pal = TEAM[team];
  fillRoundRect(ctx, x, y, w, h, 16, 'rgba(255,255,255,0.045)', 'rgba(255,255,255,0.10)', 1);
  fillRoundRect(ctx, x, y, 8, h, 4, pal.color);
  label(ctx, pal.name, x + 22, y + 30, 16, PALETTE.muted, '700');
  label(ctx, String(score), x + w - 22, y + 82, 54, pal.color, '700', 'right');
  label(ctx, 'STONES LEFT', x + 22, y + 56, 10, PALETTE.muted, '700');
  for (let i = 0; i < MATCH.perTeam; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 32 + i * 18, y + 86, 5, 0, Math.PI * 2);
    if (i < stonesLeft) {
      ctx.fillStyle = pal.color;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.30)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
}

export function drawHud(ctx, state) {
  ctx.save();
  fillRoundRect(ctx, X, Y, W, H, 24, PALETTE.panel, PALETTE.panelEdge, 1.5);

  const accent = ctx.createLinearGradient(X, Y, X + W, Y);
  accent.addColorStop(0, 'rgba(244,198,103,0.0)');
  accent.addColorStop(0.5, 'rgba(244,198,103,0.55)');
  accent.addColorStop(1, 'rgba(244,198,103,0.0)');
  ctx.fillStyle = accent;
  ctx.fillRect(X + 30, Y + 8, W - 60, 2);

  label(ctx, 'FROSTLINE CURLING', X + 32, Y + 52, 30, PALETTE.gold, '700');
  label(ctx, 'THE NORTHERN RINK  -  3-END MATCH', X + 32, Y + 76, 13, PALETTE.muted, '600');
  ctx.fillStyle = 'rgba(150,210,255,0.16)';
  ctx.fillRect(X + 32, Y + 92, W - 64, 1);

  label(ctx, 'END', X + 32, Y + 122, 14, PALETTE.muted, '700');
  label(ctx, `${state.end} / ${MATCH.ends}`, X + 32, Y + 170, 44, PALETTE.text, '700');

  label(ctx, 'HAMMER', X + 236, Y + 122, 14, PALETTE.muted, '700');
  const hammerTeam = TEAM[state.hammer];
  ctx.beginPath();
  ctx.arc(X + 250, Y + 158, 10, 0, Math.PI * 2);
  ctx.fillStyle = hammerTeam.color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.stroke();
  label(ctx, `${hammerTeam.name} (LAST STONE)`, X + 270, Y + 166, 20, PALETTE.text, '700');
  drawHammerIcon(ctx, X + W - 52, Y + 154);

  scoreCard(ctx, X + 32, Y + 190, 270, 110, 'red', state.scores.red, state.throwsLeft.red);
  scoreCard(ctx, X + 334, Y + 190, 270, 110, 'blue', state.scores.blue, state.throwsLeft.blue);

  const bx = X + 32;
  const by = Y + 316;
  const bw = W - 64;
  const bh = 86;
  fillRoundRect(ctx, bx, by, bw, bh, 14, 'rgba(255,255,255,0.05)', 'rgba(255,255,255,0.08)', 1);
  const msgColor = state.phase === 'sliding' ? PALETTE.gold
    : state.phase === 'final' ? PALETTE.green : PALETTE.text;
  ctx.font = `600 19px 'Segoe UI', 'Trebuchet MS', 'Helvetica Neue', Arial, sans-serif`;
  const lines = wrapText(ctx, state.message, bw - 36).slice(0, 2);
  for (let i = 0; i < lines.length; i += 1) {
    label(ctx, lines[i], bx + 18, by + 36 + i * 26, 19, msgColor, '600');
  }

  const wx = X + 32;
  const wy = Y + 444;
  const ww = W - 64;
  const wh = 24;
  label(ctx, state.turn === 'red' ? 'WEIGHT - HOLD TO CHARGE' : 'WEIGHT', wx, Y + 430, 13, PALETTE.muted, '700');
  fillRoundRect(ctx, wx, wy, ww, wh, 12, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.12)', 1);
  const grad = ctx.createLinearGradient(wx, 0, wx + ww, 0);
  grad.addColorStop(0, '#3fae7a');
  grad.addColorStop(0.35, '#d8c44a');
  grad.addColorStop(0.75, '#e0723f');
  ctx.save();
  roundRect(ctx, wx, wy, ww, wh, 12);
  ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(wx, wy, ww * state.power, wh);
  ctx.restore();

  const zones = [[0.18, 'GUARD'], [0.30, 'DRAW'], [0.50, 'TAKEOUT']];
  for (const [power, name] of zones) {
    const tx = wx + ww * power;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx, wy);
    ctx.lineTo(tx, wy + wh);
    ctx.stroke();
    label(ctx, name, tx, wy + wh + 18, 10, PALETTE.muted, '700', 'center');
  }
  const marker = wx + ww * state.power;
  ctx.beginPath();
  ctx.moveTo(marker, wy - 2);
  ctx.lineTo(marker - 6, wy - 10);
  ctx.lineTo(marker + 6, wy - 10);
  ctx.closePath();
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();

  label(ctx, 'CURL', X + 32, Y + 520, 13, PALETTE.muted, '700');
  const curlText = state.spin > 0
    ? 'RIGHT (clockwise)   A / D to change'
    : 'LEFT (counter-clockwise)   A / D to change';
  label(ctx, curlText, X + 86, Y + 520, 15, PALETTE.text, '600');

  label(ctx, 'MOUSE aim  -  HOLD click build weight  -  RELEASE slide', X + 32, Y + 556, 13, PALETTE.muted, '600');
  label(ctx, 'SPACE or click sweep  -  A / D change curl  -  ENTER restart', X + 32, Y + 576, 13, PALETTE.muted, '600');
  label(ctx, 'FROSTLINE CURLING CLUB  -  EST. 1898', X + W / 2, Y + 612, 11, PALETTE.muted, '600', 'center');
  ctx.restore();
}

export function drawTitle(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,10,18,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 860;
  const h = 468;
  const x = (VIEW.width - w) / 2;
  const y = 132;
  fillRoundRect(ctx, x, y, w, h, 26, 'rgba(6,22,38,0.96)', 'rgba(244,198,103,0.55)', 2);
  label(ctx, 'FROSTLINE CURLING', VIEW.width / 2, y + 92, 60, PALETTE.gold, '700', 'center');
  label(ctx, 'Three ends. Four stones a side. Under the northern lights.', VIEW.width / 2, y + 134, 20, PALETTE.muted, '600', 'center');
  ctx.fillStyle = 'rgba(150,210,255,0.18)';
  ctx.fillRect(x + 70, y + 158, w - 140, 1);
  const lines = [
    'AIM with the mouse - the dotted line shows the curl',
    'HOLD the left button to build weight, then RELEASE to slide',
    'SWEEP with SPACE or click to carry the stone further and straighten its line',
    'A / D flips your curl between right and left',
    'Four stones each: the stone closest to the button scores, and the team that scores gives up the hammer',
  ];
  for (let i = 0; i < lines.length; i += 1) {
    label(ctx, lines[i], VIEW.width / 2, y + 202 + i * 34, 17, PALETTE.text, '600', 'center');
  }
  label(ctx, 'CLICK OR PRESS SPACE TO THROW THE FIRST STONE', VIEW.width / 2, y + 420, 23, PALETTE.gold, '700', 'center');
  ctx.restore();
}

export function drawEndCard(ctx, state) {
  ctx.save();
  const last = state.endHistory[state.endHistory.length - 1];
  const w = 330;
  const h = 190;
  const x = RINK.left + (RINK.width - w) / 2;
  const y = 360;
  fillRoundRect(ctx, x, y, w, h, 20, 'rgba(6,22,38,0.96)', 'rgba(244,198,103,0.5)', 2);
  label(ctx, `END ${state.end} COMPLETE`, x + w / 2, y + 40, 20, PALETTE.muted, '700', 'center');
  const scored = last && last.team;
  const result = scored ? `${TEAM[last.team].name} SCORES ${last.points}` : 'BLANK END';
  label(ctx, result, x + w / 2, y + 84, 30, scored ? TEAM[last.team].light : PALETTE.text, '700', 'center');
  label(ctx, `RED ${state.scores.red}   -   ${state.scores.blue} BLUE`, x + w / 2, y + 124, 24, PALETTE.text, '700', 'center');
  const next = state.end >= MATCH.ends ? 'Click or press SPACE for the final result' : 'Click or press SPACE for the next end';
  label(ctx, next, x + w / 2, y + 166, 14, PALETTE.muted, '600', 'center');
  ctx.restore();
}

export function drawFinal(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,10,18,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 600;
  const h = 360;
  const x = (VIEW.width - w) / 2;
  const y = 180;
  fillRoundRect(ctx, x, y, w, h, 26, 'rgba(6,22,38,0.97)', 'rgba(244,198,103,0.55)', 2);
  const champion = state.winner ? TEAM[state.winner].name : null;
  const colour = state.winner ? TEAM[state.winner].light : PALETTE.text;
  label(ctx, champion ? `${champion} WINS` : 'A TIED MATCH', VIEW.width / 2, y + 92, 56, colour, '700', 'center');
  label(ctx, `${state.scores.red}  -  ${state.scores.blue}`, VIEW.width / 2, y + 180, 64, PALETTE.text, '700', 'center');
  const parts = state.endHistory
    .map((entry) => (entry.team ? `${entry.team === 'red' ? 'R' : 'B'}:${entry.points}` : '0-0'))
    .join('   ');
  label(ctx, `END BY END   ${parts}`, VIEW.width / 2, y + 228, 16, PALETTE.muted, '600', 'center');
  label(ctx, 'CLICK OR PRESS SPACE FOR A REMATCH', VIEW.width / 2, y + 300, 20, PALETTE.gold, '700', 'center');
  ctx.restore();
}
