// Input: mouse and keyboard. Hovering a hotspot glows it and names it; clicking walks Wren
// over and uses it. Keys: 1/2 pick up an object, Esc puts it down, Tab cycles hotspots,
// Enter uses the focused one, arrows walk, R starts over.

import { HOTSPOTS } from './config.js';
import {
  advanceDialogue, clickFloor, clickHotspot, currentLine, cycleFocus, dialogueAt,
  hotspotAt, inventorySlotAt, resetWorld, selectItem, startGame,
} from './world.js';
import { sfx } from './audio.js';

/** Canvas coordinates of a pointer event, in the game's 1280x720 space. */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

/** Wire the canvas and the keyboard to a world. Returns helpers the screenshots use. */
export function bindInput(canvas, world) {
  const hoverLabel = { x: 0, y: 0, text: '' };

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    const spot = hotspotAt(p.x, p.y);
    const slot = inventorySlotAt(p.x, p.y);
    const next = spot ?? (slot ? `slot:${slot}` : null);
    if (next !== world.hover && spot !== null) sfx.hover();
    world.hover = next;
    hoverLabel.x = p.x;
    hoverLabel.y = p.y;
    hoverLabel.text = spot ? HOTSPOTS[spot].label : '';
    canvas.style.cursor = (spot !== null || slot !== null) ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    world.hover = null;
    hoverLabel.text = '';
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    handleClick(world, p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    handleKey(world, event);
  });

  return { hoverLabel };
}

/** One click at canvas point (x, y): title, dialogue, inventory, hotspot or floor. */
export function handleClick(world, x, y) {
  if (world.screen === 'title') {
    startGame(world);
    sfx.click();
    return;
  }
  if (world.screen === 'win') {
    if (y >= 560 && y <= 620 && x >= 540 && x <= 740) resetWorld(world);
    return;
  }
  if (dialogueAt(x, y)) {
    advanceDialogue(world);
    return;
  }
  const slot = inventorySlotAt(x, y);
  if (slot !== null) {
    selectItem(world, slot);
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot !== null) {
    clickHotspot(world, spot);
    return;
  }
  if (y < 540) clickFloor(world, x);
}

/** One key press. */
export function handleKey(world, event) {
  if (world.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    startGame(world);
    event.preventDefault();
    return;
  }
  if (event.key === 'r' || event.key === 'R') {
    resetWorld(world);
    return;
  }
  if (world.screen !== 'play') return;
  if (event.key === '1') selectItem(world, 'key');
  else if (event.key === '2') selectItem(world, 'oil');
  else if (event.key === 'Escape') {
    if (currentLine(world)) advanceDialogue(world);
    else world.selected = null;
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (currentLine(world)) advanceDialogue(world);
    else clickHotspot(world, world.hover ?? 'clock');
    event.preventDefault();
  } else if (event.key === 'Tab') {
    cycleFocus(world);
    event.preventDefault();
  } else if (event.key === 'ArrowLeft') {
    world.wrenX = Math.max(90, world.wrenX - 24);
    world.wrenDir = -1;
    world.walking = false;
  } else if (event.key === 'ArrowRight') {
    world.wrenX = Math.min(1200, world.wrenX + 24);
    world.wrenDir = 1;
    world.walking = false;
  }
}
