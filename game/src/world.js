// World: the game's state and its rules. Clicking a hotspot walks Wren over and then runs
// the interaction; using an inventory item on a hotspot is how the puzzle is solved.

import { FLOOR_Y, HOTSPOTS, WALK_SPEED, WIN_DELAY } from './config.js';
import { bramLine, clockLines, drawerLines, INTRO_LINES, shelfLines } from './dialogue.js';
import { sfx } from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

/** A fresh game: Wren by the door, the clock stopped, Bram dozing. */
export function newWorld() {
  return {
    screen: SCREEN_TITLE,
    wrenX: 180,
    wrenDir: 1,
    walking: false,
    walkTarget: null,
    pendingUse: null, // { hotspot, item } run when Wren arrives
    hasKey: false,
    hasOil: false,
    oiled: false,
    wound: false,
    spokenToBram: false,
    selected: null, // 'key' | 'oil' | null
    hover: null, // hotspot id under the cursor
    focusIndex: 0, // keyboard cycling through hotspots
    dialogue: [], // queued lines; the first is shown
    clicks: 0,
    startedAt: 0,
    elapsed: 0,
    winT: 0, // seconds since the clock was wound
    time: 0, // scene clock, for flicker and pendulum
  };
}

/** Begin play from the title screen, with Bram's opening lines. */
export function startGame(world) {
  world.screen = SCREEN_PLAY;
  world.startedAt = world.time;
  world.dialogue = [...INTRO_LINES];
}

/** Start over from the title screen. */
export function resetWorld(world) {
  const fresh = newWorld();
  Object.assign(world, fresh);
}

/** The line currently shown in the dialogue bar, or null. */
export function currentLine(world) {
  return world.dialogue.length > 0 ? world.dialogue[0] : null;
}

/** Move to the next queued line. Returns true when a line was waiting. */
export function advanceDialogue(world) {
  if (world.dialogue.length === 0) return false;
  world.dialogue.shift();
  sfx.click();
  return true;
}

/** Wren walks toward x; `then` runs when she arrives. */
function walkTo(world, x, then) {
  world.walkTarget = x;
  world.walking = true;
  world.wrenDir = x >= world.wrenX ? 1 : -1;
  world.pendingUse = then;
}

/** One frame of walking and the win timer. */
export function stepWorld(world, dt) {
  world.time += dt;
  if (world.screen === SCREEN_PLAY) world.elapsed = world.time - world.startedAt;
  if (world.wound) world.winT += dt;
  if (world.wound && world.winT >= WIN_DELAY && world.screen === SCREEN_PLAY) {
    world.screen = SCREEN_WIN;
    sfx.chime();
  }
  if (!world.walking || world.walkTarget === null) return;
  const dx = world.walkTarget - world.wrenX;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    world.wrenX = world.walkTarget;
    world.walking = false;
    world.walkTarget = null;
    const run = world.pendingUse;
    world.pendingUse = null;
    if (run) run();
    return;
  }
  world.wrenX += Math.sign(dx) * step;
  world.wrenDir = Math.sign(dx);
}

/** Run a hotspot's interaction right now (called when Wren arrives). */
export function useHotspot(world, hotspotId) {
  const item = world.selected;
  world.clicks++;
  if (hotspotId === 'drawer') {
    const lines = drawerLines(world);
    if (!world.hasKey) {
      world.hasKey = true;
      sfx.pickup();
    } else {
      sfx.click();
    }
    world.dialogue = lines;
    return;
  }
  if (hotspotId === 'shelf') {
    const lines = shelfLines(world);
    if (!world.hasOil) {
      world.hasOil = true;
      sfx.pickup();
    } else {
      sfx.click();
    }
    world.dialogue = lines;
    return;
  }
  if (hotspotId === 'bram') {
    world.spokenToBram = true;
    world.dialogue = [bramLine(world)];
    sfx.click();
    return;
  }
  if (hotspotId === 'clock') {
    // The lines are written from the state BEFORE this use changes it: oiling must say
    // "the gears drink the oil", not "already oiled".
    const lines = clockLines(world, item);
    if (item === 'oil' && !world.oiled) {
      world.oiled = true;
      sfx.pour();
    } else if (item === 'key' && world.oiled && !world.wound) {
      world.wound = true;
      world.winT = 0;
      sfx.wind();
    } else if (item === 'key' && !world.oiled) {
      sfx.stuck();
    } else {
      sfx.click();
    }
    world.dialogue = lines;
    return;
  }
}

/** Click a hotspot: walk over, then use it (with the selected item, if any). */
export function clickHotspot(world, hotspotId) {
  const spot = HOTSPOTS[hotspotId];
  if (!spot || world.screen !== SCREEN_PLAY) return;
  walkTo(world, spot.walkX, () => useHotspot(world, hotspotId));
}

/** Walk to a bare floor spot (no interaction). */
export function clickFloor(world, x) {
  if (world.screen !== SCREEN_PLAY) return;
  world.clicks++;
  sfx.click();
  walkTo(world, Math.max(90, Math.min(1200, x)), null);
}

/** Pick up or put down an inventory item. */
export function selectItem(world, itemId) {
  if (world.screen !== SCREEN_PLAY) return;
  const owns = itemId === 'key' ? world.hasKey : world.hasOil;
  if (!owns) return;
  world.selected = world.selected === itemId ? null : itemId;
  sfx.click();
}

/** The hotspots in keyboard-cycle order. */
export function hotspotOrder() {
  return ['clock', 'drawer', 'shelf', 'bram'];
}

/** Move the keyboard focus to the next hotspot. */
export function cycleFocus(world) {
  const order = hotspotOrder();
  world.focusIndex = (world.focusIndex + 1) % order.length;
  world.hover = order[world.focusIndex];
  sfx.hover();
}

/** The hotspot id at canvas point (x, y), or null. */
export function hotspotAt(x, y) {
  for (const spot of Object.values(HOTSPOTS)) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot.id;
  }
  return null;
}

/** Whether point (x, y) is inside the inventory strip, and which slot. */
export function inventorySlotAt(x, y) {
  if (y < 648 || y > 708) return null;
  if (x >= 110 && x <= 220) return 'key';
  if (x >= 232 && x <= 342) return 'oil';
  return null;
}

/** Whether point (x, y) is inside the dialogue panel. */
export function dialogueAt(x, y) {
  return x >= 16 && x <= 1264 && y >= 548 && y <= 636;
}

/** Wren's floor position, for the renderer. */
export function wrenFeet() {
  return FLOOR_Y + 58;
}
