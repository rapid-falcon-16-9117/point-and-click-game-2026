// Screenshot scenes (?shot=title|play|dialogue|inventory|win). Each one plays the real
// rules forward — the same useHotspot / selectItem / clickHotspot the player drives —
// with the walk skipped (Wren is placed where she would arrive), so the frame is a state
// a real play-through reaches, and the same shot always gives the same frame.

import { HOTSPOTS } from './config.js';
import { newWorld, selectItem, startGame, useHotspot } from './world.js';

/**
 * Set `world` to the named scene and return the screen to draw. Unknown names are the title.
 * The win scene solves the whole puzzle: key, oil, oil on the clock, key on the clock.
 */
export function stageShot(name, world) {
  const fresh = newWorld();
  Object.assign(world, fresh);
  if (name === 'play') {
    startGame(world);
    solveTo(world, 'oiled');
    world.dialogue = [{ speaker: 'Wren', text: 'The gears drink the oil. Now they only want winding.' }];
    world.hover = 'clock';
    return;
  }
  if (name === 'dialogue') {
    startGame(world);
    useHotspot(world, 'drawer');
    teleport(world, 'bram');
    useHotspot(world, 'bram');
    world.hover = 'bram';
    return;
  }
  if (name === 'inventory') {
    startGame(world);
    solveTo(world, 'oiled');
    world.dialogue = [{ speaker: 'Wren', text: 'Oiled and waiting. Now the winding key.' }];
    selectItem(world, 'oil');
    world.hover = 'clock';
    return;
  }
  if (name === 'win') {
    startGame(world);
    solveTo(world, 'wound');
    world.screen = 'win';
    world.elapsed = 187;
    world.clicks = 9;
    return;
  }
  // title (and anything else): the opening frame over the painted room.
}

/** Walk Wren to a hotspot's spot at once, then run its interaction for real. */
function teleport(world, hotspotId) {
  world.wrenX = HOTSPOTS[hotspotId].walkX;
  world.wrenDir = hotspotId === 'drawer' ? -1 : 1;
  world.walking = false;
}

/**
 * Play the puzzle forward to a stage through the real interactions:
 * 'oiled' = key found, oil found, oil used on the clock; 'wound' = and the key wound it.
 */
function solveTo(world, stage) {
  teleport(world, 'drawer');
  useHotspot(world, 'drawer');
  teleport(world, 'shelf');
  useHotspot(world, 'shelf');
  teleport(world, 'clock');
  world.selected = 'oil';
  useHotspot(world, 'clock');
  world.selected = null;
  if (stage === 'wound') {
    world.selected = 'key';
    useHotspot(world, 'clock');
    world.selected = null;
    world.winT = 1.2;
  }
  // Leave Wren standing by the clock, where the cover wants her.
  world.wrenX = 600;
  world.wrenDir = 1;
  world.walking = false;
}
