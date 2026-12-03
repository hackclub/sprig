
/*
@title: getting_started
@description: A box-pushing puzzle game.
@author: leo, edits
@tags: ['tutorial']
*/

// Define sprites
const player = "p";
const box = "b";
const goal = "g";
const wall = "w";

// Sprite textures
setLegend(
  [player, bitmap`
................
................
................
.......0........
.....00.000.....
....0.....00....
....0.0.0..0....
....0......0....
....0......0....
....00....0.....
......00000.....
......0...0.....
....000...000...
................
................
................`],
  [box, bitmap`
................
................
................
...88888888888..
...8....8....8..
...8....8....8..
...8....8....8..
...8....8....8..
...88888888888..
...8....8....8..
...8....8....8..
...8....8....8..
...8....8....8..
...88888888888..
................
................`],
  [goal, bitmap`
................
................
................
....444444......
...44....44.....
...4......4.....
...4.......4....
...4.......4....
...4.......4....
...44......4....
....4......4....
....44....44....
.....444444.....
................
................
................`],
  [wall, bitmap`
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000`]
);

// Game variables
let level = 0;
let moves = 0;
let finished = false;

// Game levels
const levels = [
  map`
..p.
.b.g
....`,
  map`
p..
.b.
..g`,
  map`
p.wg
.b..
....
..w.`,
  map`
p...
...b
...b
.bbg`,
  map`
...
.p.
...`,
  map`
p.w.
.bwg
....
..bg`
];

// Load the first level
setMap(levels[level]);

// Solid sprites
setSolids([player, box, wall]);

// Pushable sprites
setPushables({
  [player]: [box],
  [box]: [box]
});

// Display level and move counters
function updateCounters() {
  clearText();

  addText("Level: " + (level + 1), {
    x: 1,
    y: 13,
    color: color`0`
  });

  addText("Moves: " + moves, {
    x: 1,
    y: 14,
    color: color`0`
  });
}

// Player movement
function movePlayer(dx, dy) {
  if (finished) return;

  const p = getFirst(player);

  // Save the original position
  const oldX = p.x;
  const oldY = p.y;

  // Attempt movement
  if (dx !== 0) p.x += dx;
  if (dy !== 0) p.y += dy;

  // Only count successful movements
  if (p.x !== oldX || p.y !== oldY) {
    moves += 1;
  }
}

// Movement controls
onInput("w", () => {
  movePlayer(0, -1);
});

onInput("s", () => {
  movePlayer(0, 1);
});

onInput("a", () => {
  movePlayer(-1, 0);
});

onInput("d", () => {
  movePlayer(1, 0);
});

// Reset the current level
onInput("j", () => {
  if (finished) return;

  moves = 0;
  setMap(levels[level]);
  updateCounters();
});

// Check whether the level is completed
afterInput(() => {
  if (finished) return;

  const targetNumber = tilesWith(goal).length;
  const numberCovered = tilesWith(goal, box).length;

  if (numberCovered === targetNumber) {

    // Check whether another level exists
    if (level + 1 < levels.length) {
      level += 1;
      moves = 0;

      setMap(levels[level]);
    } else {
      finished = true;

      clearText();

      addText("You win!", {
        x: 6,
        y: 6,
        color: color`3`
      });

      addText("Moves: " + moves, {
        x: 1,
        y: 14,
        color: color`0`
      });

      return;
    }
  }

  updateCounters();
});

// Display counters when the game starts
updateCounters();
