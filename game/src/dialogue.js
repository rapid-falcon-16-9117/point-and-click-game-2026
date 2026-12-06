// Dialogue: every line the game speaks, and Bram's memory — what he says depends on what
// Wren has already done, so he never repeats a hint she has outgrown.

/** Bram's opening line, and Wren's answer, when the game begins. */
export const INTRO_LINES = [
  { speaker: 'Grandfather Bram', text: 'Wren! The Great Clock stopped at eleven forty-seven — and midnight is thirteen minutes away.' },
  { speaker: 'Wren', text: "I'll fix it, Grandfather. The clock has never beaten me yet." },
];

/** What Bram says when Wren talks to him. He remembers what she has done. */
export function bramLine(state) {
  if (state.wound) return { speaker: 'Grandfather Bram', text: 'You did it, my clever Wren. The Great Clock ticks again — Brasswick sleeps sound tonight.' };
  if (state.oiled) return { speaker: 'Grandfather Bram', text: 'Oiled and shining! Now wind it, Wren. Turn the key slow, and listen for the chime.' };
  if (state.hasKey) return { speaker: 'Grandfather Bram', text: 'You found the key! The gears have been dry since Tuesday. Oil them first, or the key will only stick.' };
  if (state.hasOil) return { speaker: 'Grandfather Bram', text: 'Oil in hand — good. But the key is in my workbench drawer, and only the key can wind her.' };
  return { speaker: 'Grandfather Bram', text: 'The winding key is in my workbench drawer, child. I put it there myself — then forgot.' };
}

/** The drawer: the key, then an empty drawer. */
export function drawerLines(state) {
  if (state.hasKey) return [{ speaker: 'Wren', text: 'Empty now, but for dust and one bent nail.' }];
  return [
    { speaker: 'Wren', text: 'A brass winding key — still warm from Grandfather’s pocket.' },
    { speaker: 'Wren', text: 'One key, one clock, thirteen minutes. Right.' },
  ];
}

/** The shelf: the oil can, then jars of spare parts. */
export function shelfLines(state) {
  if (state.hasOil) return [{ speaker: 'Wren', text: 'Jars of gears and springs. Nothing else we need tonight.' }];
  return [
    { speaker: 'Wren', text: 'Clock oil, and a rag. One drop and the gears will sing.' },
  ];
}

/** The clock, answered according to the state of the puzzle. */
export function clockLines(state, usedItem) {
  if (state.wound) return [{ speaker: 'Wren', text: 'Tick… tock… tick… tock. Music, that is.' }];
  if (usedItem === 'oil') {
    if (state.oiled) return [{ speaker: 'Wren', text: 'Already oiled — shining like a new penny.' }];
    return [
      { speaker: 'Wren', text: 'The gears drink the oil. Now they only want winding.' },
      { speaker: 'Grandfather Bram', text: 'That’s the sound, Wren! Now the key!' },
    ];
  }
  if (usedItem === 'key') {
    if (!state.oiled) return [{ speaker: 'Wren', text: 'The key turns half a notch — and sticks. The gears are dry. They need oil first.' }];
    return [{ speaker: 'Wren', text: 'The key turns… the gears catch… she lives!' }];
  }
  if (!state.hasKey && !state.hasOil) return [{ speaker: 'Wren', text: 'Stopped at 11:47. She needs winding — and oil, by the sound of that grind.' }];
  if (state.hasKey && !state.oiled) return [{ speaker: 'Wren', text: 'The key alone won’t do it — the gears grind dry. Oil first.' }];
  if (state.oiled) return [{ speaker: 'Wren', text: 'Oiled and waiting. Now the winding key.' }];
  return [{ speaker: 'Wren', text: 'Stopped at 11:47. Something in there wants oil, and something wants winding.' }];
}

/** The small hint shown under the inventory when an item is selected. */
export function useHint(selectedItem) {
  if (selectedItem === 'oil') return 'Clock Oil selected — click the Great Clock to oil her gears.';
  if (selectedItem === 'key') return 'Brass Key selected — click the Great Clock to wind her.';
  return 'Click a hotspot to walk over and use it. Keys 1 / 2 pick up an object; Tab moves between hotspots.';
}
