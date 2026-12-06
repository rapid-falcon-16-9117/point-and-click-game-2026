// Main: boot the game, run the frame loop, and stage screenshot scenes from ?shot=.
// Exposes window.__game for play-testing: the world, a click helper, and a ready flag the
// screenshot script waits on.

import { VIEW } from './config.js';
import { bindInput, handleClick } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { newWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = newWorld();
const { hoverLabel } = bindInput(canvas, world);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  // A staged screenshot: play the real rules forward at once, then paint one frame.
  stageShot(shot, world);
  render(ctx, world, hoverLabel);
  window.__game = { world, shot, clickAt: (x, y) => handleClick(world, x, y) };
  window.__shotReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepWorld(world, dt);
    render(ctx, world, hoverLabel);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  window.__game = { world, clickAt: (x, y) => handleClick(world, x, y) };
  window.__shotReady = true;
}
