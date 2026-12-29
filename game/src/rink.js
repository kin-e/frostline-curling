// The sheet's geometry: mapping between metres and stage pixels, the house, and the scoring
// rule that counts which team's stones lie closer to the button.

import { RINK, SHEET } from './config.js';

export function toScreen(x, y) {
  return {
    x: RINK.left + (x / SHEET.width) * RINK.width,
    y: RINK.top + (y / SHEET.length) * RINK.height,
  };
}

export function toWorld(px, py) {
  return {
    x: ((px - RINK.left) / RINK.width) * SHEET.width,
    y: ((py - RINK.top) / RINK.height) * SHEET.length,
  };
}

export function tee() {
  return { x: SHEET.width / 2, y: SHEET.houseY };
}

export function houseDistance(stone) {
  const t = tee();
  return Math.hypot(stone.x - t.x, stone.y - t.y);
}

export function inHouse(stone) {
  return houseDistance(stone) <= SHEET.ringRadii[0];
}

/** How many stones each team counts this end: only one team scores, the one holding the shot. */
export function scoreHouse(stones) {
  const live = stones.filter((s) => s.active && inHouse(s));
  const reds = live.filter((s) => s.team === 'red').sort((a, b) => houseDistance(a) - houseDistance(b));
  const blues = live.filter((s) => s.team === 'blue').sort((a, b) => houseDistance(a) - houseDistance(b));
  if (reds.length === 0 && blues.length === 0) return { team: null, points: 0, red: 0, blue: 0 };
  if (blues.length === 0) return { team: 'red', points: reds.length, red: reds.length, blue: 0 };
  if (reds.length === 0) return { team: 'blue', points: blues.length, red: 0, blue: blues.length };
  const dr = houseDistance(reds[0]);
  const db = houseDistance(blues[0]);
  if (dr < db) {
    const n = reds.filter((s) => houseDistance(s) < db).length;
    return { team: 'red', points: n, red: n, blue: 0 };
  }
  const n = blues.filter((s) => houseDistance(s) < dr).length;
  return { team: 'blue', points: n, red: 0, blue: n };
}
