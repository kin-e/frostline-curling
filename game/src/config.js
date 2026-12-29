// Frozen constants: the sheet's geometry, the physics tuning, match length and the team palette.

export const VIEW = { width: 1280, height: 720 };

/** The simulation's fixed step in seconds: 120 updates a second. */
export const STEP = 1 / 120;

export const SHEET = {
  width: 5,
  length: 46,
  houseY: 8,
  hackY: 44,
  stoneR: 0.145,
  ringRadii: [1.83, 1.22, 0.61, 0.15],
  startY: 43.3,
  hogFar: 20.5,
  hogNear: 28,
  backLine: 3,
};

/** Where the sheet is painted on the 1280 x 720 stage. */
export const RINK = { left: 196, top: 56, width: 352, height: 608 };

/** Pixels per metre used for the house rings and stone bodies. */
export const HOUSE_SCALE = 46;
export const STONE_R = 10;

export const PHYS = {
  friction: 1.25,
  sweepFriction: 0.82,
  curl: 0.0052,
  sweepCurl: 0.62,
  restitution: 0.88,
  stopSpeed: 0.08,
  minSpeed: 8,
  maxSpeed: 12.6,
  chargeTime: 1.15,
  maxAim: 0.22,
};

export const MATCH = { ends: 3, perTeam: 4 };

export const TEAM = {
  red: { name: 'RED', color: '#d94545', dark: '#8f2028', light: '#ff938a' },
  blue: { name: 'BLUE', color: '#3f74e8', dark: '#1e3d94', light: '#a6c5ff' },
};

export const PALETTE = {
  backdrop: '#050d16',
  nightTop: '#07131f',
  nightBottom: '#14344a',
  auroraA: 'rgba(94,255,205,0.10)',
  auroraB: 'rgba(120,160,255,0.10)',
  boards: '#102c3c',
  boardsEdge: '#e2b45e',
  iceTop: '#eefaff',
  iceBottom: '#bfe2f4',
  sheetLine: 'rgba(46,104,142,0.45)',
  ringBlue: '#3f7fe6',
  ringRed: '#e05555',
  ringWhite: '#f9fdff',
  panel: 'rgba(7,21,35,0.94)',
  panelEdge: 'rgba(150,210,255,0.22)',
  text: '#eef8ff',
  muted: '#93b9d2',
  gold: '#f4c667',
  green: '#5be3a5',
};

export const FONT = "'Segoe UI', 'Trebuchet MS', 'Helvetica Neue', Arial, sans-serif";
