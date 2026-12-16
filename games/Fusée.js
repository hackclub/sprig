/*
@title: Fusée
@author: Ilyas
@tags: ['arcade']
@addedOn: 2026-12-16
*/

// Contrôles : A = Left, D = Right, J = play again after [game over]

const ship = "s";
const boostA = "a";
const boostB = "c";
const rock = "r";
const space = "b";

setLegend(
  [ship, bitmap`
.......22.......
......2222......
.....222222.....
.....22LL22.....
.....22LL22.....
.....222222.....
.....222222.....
.....222222.....
....32222223....
...3.222222.3...
..33.222222.33..
.....LLLLLL.....
......3333......
.......33.......
................
................`],
  [boostA, bitmap`
.......22.......
......2222......
.....222222.....
.....22LL22.....
.....22LL22.....
.....222222.....
.....222222.....
.....222222.....
....32222223....
...3.222222.3...
..33.222222.33..
.....LLLLLL.....
.....332233.....
......3223......
......3333......
.......33.......`],
  [boostB, bitmap`
.......22.......
......2222......
.....222222.....
.....22LL22.....
.....22LL22.....
.....222222.....
.....222222.....
.....222222.....
....32222223....
...3.222222.3...
..33.222222.33..
.....LLLLLL.....
......3223......
.....333333.....
.......33.......
......3333......`],
  [rock, bitmap`
................
................
.....LLLL.......
...LL1111LL.....
..L1111111LLL...
..L11L1111111L..
.L111111L11111L.
.L11111111L111L.
.L1111L111111LL.
..L11111111LL...
..LL11111LLL....
....LLLLLL......
................
................
................
................`],
  [space, bitmap`
0000000000000000
0000000000200000
0000000000000000
0200000000000000
0000000000000L00
0000000000000000
0000000L00000000
0000000000000000
0000000000002000
00L0000000000000
0000000000000000
0000002000000000
0000000000000000
0000000000000L00
0020000000000000
0000000000000000`]
);

setBackground(space);

setMap(map`
..........
..........
..........
..........
..........
..........
..........
....s.....`);

let score = 0;
let gameOver = false;
let tick = 0;
let boost = 0;
let cooldown = 0;

function level() {
  return 1 + Math.floor(score / 100);
}

function delay() {
  const base = Math.max(90, 260 - (level() - 1) * 20);
  return boost > 0 ? Math.floor(base * 0.6) : base;
}

function getShip() {
  return getFirst(ship) || getFirst(boostA) || getFirst(boostB);
}

function setShipType(t) {
  const s = getShip();
  if (s.type === t) return;
  const x = s.x;
  s.remove();
  addSprite(x, height() - 1, t);
}

function showHud() {
  clearText();
  addText("Score: " + score, { x: 1, y: 0, color: color`2` });
  addText("Niveau " + level(), { x: 11, y: 0, color: color`2` });
}

function checkHit() {
  const p = getShip();
  for (const r of getAll(rock)) {
    if (r.x === p.x && r.y === p.y) {
      endGame();
      return;
    }
  }
}

function endGame() {
  gameOver = true;
  clearText();
  addText("GAME OVER", { x: 5, y: 5, color: color`3` });
  addText("Score: " + score, { x: 6, y: 7, color: color`2` });
  addText("J pour rejouer", { x: 3, y: 10, color: color`2` });
}

function restart() {
  for (const r of getAll(rock)) r.remove();
  setShipType(ship);
  getShip().x = 4;
  score = 0;
  tick = 0;
  boost = 0;
  cooldown = 0;
  gameOver = false;
  showHud();
}

onInput("a", () => {
  if (gameOver) return;
  const p = getShip();
  if (p.x > 0) p.x -= 1;
  checkHit();
});

onInput("d", () => {
  if (gameOver) return;
  const p = getShip();
  if (p.x < width() - 1) p.x += 1;
  checkHit();
});

onInput("w", () => {
  if (gameOver || boost > 0 || cooldown > 0) return;
  boost = 8;
  setShipType(boostA);
});

onInput("j", () => {
  if (gameOver) restart();
});

function step() {
  tick++;
  const points = boost > 0 ? 2 : 1;

  for (const r of getAll(rock)) {
    if (r.y >= height() - 1) {
      r.remove();
      score += points;
    } else {
      r.y += 1;
    }
  }

  if (tick % 2 === 0) {
    addSprite(Math.floor(Math.random() * width()), 0, rock);
  }

  if (boost > 0) {
    boost--;
    if (boost === 0) {
      setShipType(ship);
      cooldown = 15;
    } else {
      setShipType(tick % 2 === 0 ? boostA : boostB);
    }
  } else if (cooldown > 0) {
    cooldown--;
  }

  checkHit();
  if (!gameOver) showHud();
}

function loop() {
  if (!gameOver) step();
  setTimeout(loop, delay());
}

showHud();
loop();
