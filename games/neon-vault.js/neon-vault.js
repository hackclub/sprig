/*
@title: Neon Vault
@author: Dodava
@description: Collect every gem, dodge the patrol bots, and reach the door. Five levels that keep getting harder.
@tags: ['maze', 'chase', 'levels']
@addedOn: 2026-12-30
*/

// NEON VAULT — a Sprig game by Dodava
// Collect every gem, dodge the patrol bots, reach the door.
// Finish a level to unlock the next one. Levels get harder as you climb.
// Controls: W A S D to move. You have 3 lives.

const player = "p";
const wall = "w";
const gem = "g";
const bot = "e";
const door = "d";
const floorTile = "f";

setLegend(
  [player, bitmap`
................
....77777777....
...7777777777...
..777777777777..
..770777777077..
..777777777777..
..777777777777..
...7777777777...
....77777777....
......7777......
.....77..77.....
.....77..77.....
....77....77....
....7......7....
................
................`],
  [wall, bitmap`
2222222222222222
2888888888888882
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2822222222222282
2888888888888882
2222222222222222`],
  [gem, bitmap`
................
.......55.......
......5995......
.....599995.....
....59999995....
...5999999995...
..599999999995..
...5999999995...
....59999995....
.....599995.....
......5995......
.......55.......
................
................
................
................`],
  [bot, bitmap`
................
....33333333....
...3333333333...
..333333333333..
..330333333033..
..333333333333..
..333393939333..
..333333333333..
...3333333333...
....33333333....
......3333......
.....33..33.....
.....33..33.....
....33....33....
................
................`],
  [door, bitmap`
................
....44444444....
...4444444444...
...4455555544...
...4454444444...
...4454444444...
...4454444444...
...4454444444...
...4454444444...
...4454444444...
...4444444444...
....44444444....
................
................
................
................`],
  [floorTile, bitmap`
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

setBackground(floorTile);
setSolids([player, wall]);

const levels = [
  [
    "wwwwwwwwwwwwww",
    "wp....g......w",
    "w..ww....ww..w",
    "w............w",
    "w.g....e...g.w",
    "w..ww....ww..w",
    "w............w",
    "w.....g....d.w",
    "wwwwwwwwwwwwww",
  ].join("\n"),
  [
    "wwwwwwwwwwwwww",
    "wp..g......g.w",
    "w..wwwwww....w",
    "w............w",
    "w.g..e....e..w",
    "w....wwwwww..w",
    "w............w",
    "w.g........gdw",
    "wwwwwwwwwwwwww",
  ].join("\n"),
  [
    "wwwwwwwwwwwwww",
    "wp.w....g..w.w",
    "w..w.wwww..w.w",
    "w.gw......w..w",
    "w..wwww.www..w",
    "w....e....eg.w",
    "w.wwww.wwww..w",
    "wg....g....gdw",
    "wwwwwwwwwwwwww",
  ].join("\n"),
  [
    "wwwwwwwwwwwwww",
    "wpg....ww...gw",
    "w..w...ww....w",
    "w..w.e....e..w",
    "w..w...ww....w",
    "w.g....ww..g.w",
    "w..wwww......w",
    "w.e....g.g..dw",
    "wwwwwwwwwwwwww",
  ].join("\n"),
  [
    "wwwwwwwwwwwwww",
    "wpg..w....g..w",
    "w..w.w.ww.w..w",
    "w.gw...e..w.gw",
    "w..wwwwww....w",
    "w.e....g...e.w",
    "w..ww..ww..www",
    "wg...e..g.g.dw",
    "wwwwwwwwwwwwww",
  ].join("\n"),
];

let level = 0;
let lives = 3;
let score = 0;
let gemsLeft = 0;
let started = false;
let gameOver = false;
let won = false;
let moveCount = 0;

function countGems() {
  return getAll(gem).length;
}

function showStatus() {
  clearText();
  addText("L" + (level + 1) + "  Gems:" + gemsLeft + "  Lives:" + lives + "  Score:" + score, {
    x: 1,
    y: 1,
    color: "5",
  });
}

function loadLevel(n) {
  setMap(levels[n]);
  gemsLeft = countGems();
  clearText();
  addText("LEVEL " + (n + 1), { x: 7, y: 3, color: "7" });
  addText("Collect all gems,", { x: 4, y: 4, color: "1" });
  addText("then reach the door!", { x: 3, y: 5, color: "1" });
}

function resetLevel() {
  setMap(levels[level]);
  gemsLeft = countGems();
  showStatus();
}

function endGame(win) {
  gameOver = true;
  won = win;
  clearText();
  if (win) {
    addText("YOU BEAT THE VAULT!", { x: 2, y: 3, color: "6" });
    addText("Final score: " + score, { x: 4, y: 4, color: "5" });
  } else {
    addText("GAME OVER", { x: 6, y: 3, color: "3" });
    addText("Final score: " + score, { x: 4, y: 4, color: "5" });
  }
  addText("Press I to play again", { x: 2, y: 6, color: "1" });
}

loadLevel(0);

onInput("w", () => { if (!gameOver) getFirst(player).y -= 1; });
onInput("s", () => { if (!gameOver) getFirst(player).y += 1; });
onInput("a", () => { if (!gameOver) getFirst(player).x -= 1; });
onInput("d", () => { if (!gameOver) getFirst(player).x += 1; });
onInput("i", () => {
  if (gameOver) {
    level = 0;
    lives = 3;
    score = 0;
    gameOver = false;
    won = false;
    started = false;
    moveCount = 0;
    loadLevel(0);
  }
});

function tileBlocked(x, y) {
  if (x < 0 || y < 0) return true;
  return getTile(x, y).some((s) => s.type === wall);
}

function moveBots() {
  const p = getFirst(player);
  if (!p) return;
  for (const b of getAll(bot)) {
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    if (dx === 0 && dy === 0) continue;
    const tryX = () => {
      const nx = b.x + Math.sign(dx);
      if (dx !== 0 && !tileBlocked(nx, b.y)) { b.x = nx; return true; }
      return false;
    };
    const tryY = () => {
      const ny = b.y + Math.sign(dy);
      if (dy !== 0 && !tileBlocked(b.x, ny)) { b.y = ny; return true; }
      return false;
    };
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (!tryX()) tryY();
    } else {
      if (!tryY()) tryX();
    }
  }
}

afterInput(() => {
  if (gameOver) return;
  if (!started) {
    started = true;
    showStatus();
  }
  const p = getFirst(player);
  if (!p) return;
  moveCount += 1;
  if (moveCount % 2 === 0) moveBots();
  const caught = tilesWith(player, bot).length > 0;
  if (caught) {
    lives -= 1;
    if (lives <= 0) {
      endGame(false);
      return;
    }
    resetLevel();
    return;
  }
  const gemTiles = tilesWith(player, gem);
  if (gemTiles.length > 0) {
    for (const t of gemTiles) {
      for (const s of t) {
        if (s.type === gem) s.remove();
      }
    }
    gemsLeft -= gemTiles.length;
    score += 10 * gemTiles.length;
  }
  const onDoor = tilesWith(player, door).length > 0;
  if (onDoor) {
    if (gemsLeft <= 0) {
      score += 50;
      level += 1;
      if (level >= levels.length) {
        endGame(true);
        return;
      }
      started = false;
      loadLevel(level);
      return;
    }
  }
  showStatus();
});
