// The Clockmaker's Apprentice — shared constants: canvas size, palette, hotspot geometry.
// One small room, one mystery: wind the Great Clock before midnight.

export const VIEW = { width: 1280, height: 720 };
export const SCENE_H = 540; // the painted room ends here; dialogue + inventory live below
export const FLOOR_Y = 472; // where feet stand
export const DIALOGUE = { x: 16, y: 548, w: 1248, h: 88 };
export const INVENTORY = { x: 16, y: 644, w: 1248, h: 68 };
export const SLOT = { w: 110, h: 56, gap: 12 };

export const PALETTE = {
  wall: '#7a5233',
  wallDark: '#5d3d24',
  wainscot: '#4a2f1c',
  floor: '#54402a',
  floorLine: '#3d2c1b',
  skyTop: '#33406e',
  skyMid: '#7a5a8e',
  skyLow: '#d97b4f',
  clockFace: '#f5e9c8',
  brass: '#c9a227',
  brassDark: '#8a6d1d',
  iron: '#2b2b2b',
  wrenDress: '#2e7f7a',
  wrenApron: '#f2e6c9',
  wrenHair: '#5a3a22',
  bramRobe: '#6b4f8e',
  bramBeard: '#e8e8e8',
  panel: 'rgba(29, 20, 16, 0.94)',
  panelBorder: '#c9a227',
  text: '#f5e9c8',
  textDim: '#cbb98a',
  gold: '#e8c33c',
  rug: '#8e2f32',
  rugTrim: '#c9a227',
};

/** The four things you can click in the room. walkX is where Wren stops to use it. */
export const HOTSPOTS = {
  clock: { id: 'clock', label: 'The Great Clock', x: 565, y: 62, w: 190, h: 196, walkX: 660 },
  drawer: { id: 'drawer', label: 'Workbench drawer', x: 78, y: 392, w: 232, h: 72, walkX: 200 },
  shelf: { id: 'shelf', label: 'Tool shelf', x: 996, y: 108, w: 248, h: 142, walkX: 1110 },
  bram: { id: 'bram', label: 'Grandfather Bram', x: 1002, y: 330, w: 206, h: 142, walkX: 1050 },
};

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', key: '1' },
  oil: { id: 'oil', name: 'Clock Oil', key: '2' },
};

/** Wren walks this fast, pixels per second. */
export const WALK_SPEED = 280;
/** How long the win chime plays before the ending screen, in seconds. */
export const WIN_DELAY = 1.6;
