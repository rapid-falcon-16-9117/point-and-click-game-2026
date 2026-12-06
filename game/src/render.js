// Render: one frame of the game — the painted room, the hotspot glow, Wren, the dialogue
// bar, the inventory strip, and the title and ending screens over it all.

import { DIALOGUE, HOTSPOTS, INVENTORY, ITEMS, PALETTE as P, SLOT, VIEW } from './config.js';
import { drawBram, drawClock, drawFireplace, drawKeyIcon, drawOilIcon, drawRoom, drawShelf, drawWorkbench, drawWren, roundRect } from './art.js';
import { currentLine, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { useHint } from './dialogue.js';

/** Draw the whole game for this frame. */
export function render(ctx, world, hoverLabel) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawRoom(ctx);
  drawWorkbench(ctx, world);
  drawClock(ctx, world, world.time);
  drawShelf(ctx, world);
  drawFireplace(ctx, world.time);
  drawBram(ctx, world);
  if (world.screen !== SCREEN_TITLE) drawHotspotGlow(ctx, world);
  drawWren(ctx, world.wrenX, world.wrenDir, world.walking, world.time);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  drawHoverLabel(ctx, world, hoverLabel);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (world.screen === SCREEN_WIN) drawWin(ctx, world);
}

/** A gold dashed outline around the hovered (or keyboard-focused) hotspot, plus its name. */
function drawHotspotGlow(ctx, world) {
  const id = world.hover && !world.hover.startsWith('slot:') ? world.hover : null;
  if (id === null) return;
  const spot = HOTSPOTS[id];
  ctx.save();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.shadowColor = P.gold;
  ctx.shadowBlur = 14;
  roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(29, 20, 16, 0.92)';
  ctx.font = 'bold 17px Georgia, serif';
  const label = spot.label;
  const w = ctx.measureText(label).width + 24;
  const lx = Math.max(8, Math.min(1280 - w - 8, spot.x + spot.w / 2 - w / 2));
  roundRect(ctx, lx, spot.y - 34, w, 26, 8);
  ctx.fill();
  ctx.fillStyle = P.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + w / 2, spot.y - 20);
}

/** The dialogue bar: speaker in gold, line in cream, a "click to continue" hint. */
function drawDialogue(ctx, world) {
  const line = currentLine(world);
  ctx.fillStyle = P.panel;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
  ctx.fill();
  ctx.strokeStyle = P.panelBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
  ctx.stroke();
  if (line === null) {
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Brasswick sleeps, the fire crackles, and the Great Clock waits…', DIALOGUE.x + 24, DIALOGUE.y + DIALOGUE.h / 2);
    return;
  }
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(line.speaker, DIALOGUE.x + 24, DIALOGUE.y + 28);
  ctx.fillStyle = P.text;
  ctx.font = '20px Georgia, serif';
  wrapText(ctx, line.text, DIALOGUE.x + 24, DIALOGUE.y + 56, DIALOGUE.w - 140, 26);
  if (world.dialogue.length > 1) {
    ctx.fillStyle = P.textDim;
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click ▸', DIALOGUE.x + DIALOGUE.w - 20, DIALOGUE.y + DIALOGUE.h - 14);
  }
}

/** Wrap text to a width, one line at a time. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

/** The inventory strip: Wren's satchel, two slots, and a hint line. */
function drawInventory(ctx, world) {
  ctx.fillStyle = P.panel;
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 12);
  ctx.fill();
  ctx.strokeStyle = P.panelBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 12);
  ctx.stroke();
  ctx.fillStyle = P.textDim;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', INVENTORY.x + 24, INVENTORY.y + 16);
  drawSlot(ctx, world, 'key', 110);
  drawSlot(ctx, world, 'oil', 110 + SLOT.w + SLOT.gap);
  ctx.fillStyle = P.textDim;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(useHint(world.selected), 362, INVENTORY.y + INVENTORY.h / 2 + 2);
  ctx.textAlign = 'right';
  ctx.fillText('1 / 2 select · Tab cycle · R restart', INVENTORY.x + INVENTORY.w - 20, INVENTORY.y + INVENTORY.h / 2 + 2);
}

/** One inventory slot: the object's drawing, or an empty outline. */
function drawSlot(ctx, world, itemId, x) {
  const y = INVENTORY.y + 6;
  const owns = itemId === 'key' ? world.hasKey : world.hasOil;
  const selected = world.selected === itemId;
  const hovered = world.hover === `slot:${itemId}`;
  ctx.fillStyle = owns ? '#3a2c1c' : 'rgba(0,0,0,0.35)';
  roundRect(ctx, x, y, SLOT.w, SLOT.h, 8);
  ctx.fill();
  ctx.strokeStyle = selected ? P.gold : hovered ? '#f5e9c8' : '#6b5a44';
  ctx.lineWidth = selected ? 3 : 2;
  roundRect(ctx, x, y, SLOT.w, SLOT.h, 8);
  ctx.stroke();
  if (!owns) {
    ctx.fillStyle = '#6b5a44';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('— empty —', x + SLOT.w / 2, y + SLOT.h / 2 + 4);
    return;
  }
  if (itemId === 'key') drawKeyIcon(ctx, x + 28, y + SLOT.h / 2, 1);
  else drawOilIcon(ctx, x + 28, y + SLOT.h / 2, 1);
  ctx.fillStyle = P.text;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(ITEMS[itemId].name, x + 54, y + 20);
  ctx.fillStyle = P.textDim;
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`[${ITEMS[itemId].key}]`, x + 54, y + 40);
}

/** The floating name tag that follows the cursor over a hotspot. */
function drawHoverLabel(ctx, world, hoverLabel) {
  if (world.screen !== SCREEN_PLAY || !hoverLabel || hoverLabel.text === '') return;
  ctx.fillStyle = 'rgba(29, 20, 16, 0.9)';
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(hoverLabel.text).width + 20;
  const lx = Math.max(8, Math.min(1280 - w - 8, hoverLabel.x + 14));
  const ly = Math.max(8, hoverLabel.y - 34);
  roundRect(ctx, lx, ly, w, 24, 7);
  ctx.fill();
  ctx.fillStyle = P.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(hoverLabel.text, lx + 10, ly + 13);
}

/** The title screen over the painted room. */
function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20, 12, 8, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('The Clockmaker’s Apprentice', 640, 250);
  ctx.fillStyle = P.text;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The Great Clock of Brasswick stopped at 11:47. Midnight is thirteen minutes away.', 640, 300);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = P.textDim;
  ctx.fillText('Point and click to walk, talk, pick things up — and use them on the clock.', 640, 344);
  ctx.fillText('Find the winding key. Oil the gears. Wind her before midnight.', 640, 376);
  const pulse = 0.65 + Math.sin(world.time * 3) * 0.35;
  ctx.fillStyle = `rgba(232, 195, 60, ${pulse})`;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('— Click to begin —', 640, 452);
  ctx.fillStyle = P.textDim;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('A tiny mystery in one room · mouse and keyboard · no sound needed to play', 640, 500);
}

/** The ending screen: midnight, the clock alive, and the run's numbers. */
function drawWin(ctx, world) {
  ctx.fillStyle = 'rgba(20, 12, 8, 0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Midnight — and the clock lives!', 640, 250);
  ctx.fillStyle = P.text;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Twelve chimes roll over Brasswick. Grandfather Bram is already snoring again,', 640, 300);
  ctx.fillText('smiling this time. Wren, the apprentice, saved the town’s time.', 640, 334);
  ctx.fillStyle = P.textDim;
  ctx.font = '20px Georgia, serif';
  const minutes = Math.floor(world.elapsed / 60);
  const seconds = Math.floor(world.elapsed % 60);
  ctx.fillText(`Solved in ${minutes}:${String(seconds).padStart(2, '0')} · ${world.clicks} clicks · both objects found`, 640, 392);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Thank you for playing —', 640, 448);
  ctx.fillStyle = P.panel;
  roundRect(ctx, 540, 560, 200, 60, 12);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, 540, 560, 200, 60, 12);
  ctx.stroke();
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play again (R)', 640, 591);
  ctx.textBaseline = 'alphabetic';
}
