/*
@title: Fusée
@author: Ilyas
@tags: ['arcade']
@addedOn: 2026-12-16
*/

// Contrôles : A = Left, D = Right, J = play again after [game over]

setLegend(
  ["s", bitmap`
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
  ["a", bitmap`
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
  ["c", bitmap`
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
  ["r", bitmap`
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
  ["b", bitmap`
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

setBackground("b");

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
let level = 1;
let gameover = false;
let tick = 0;
let boostTime = 0;
let cooldown = 0;
let currentShip = "s";

function showText() {
  clearText();
  addText("Score: " + score, { x: 1, y: 0, color: color`2` });
  addText("Niveau " + level, { x: 11, y: 0, color: color`2` });
}

function changeShip(newType) {
  if (currentShip == newType) {
    return;
  }
  let oldShip = getFirst(currentShip);
  let x = oldShip.x;
  oldShip.remove();
  addSprite(x, 7, newType);
  currentShip = newType;
}

function checkHit() {
  let ship = getFirst(currentShip);
  let rocks = getAll("r");
  for (let i = 0; i < rocks.length; i++) {
    if (rocks[i].x == ship.x && rocks[i].y == ship.y) {
      gameover = true;
      clearText();
      addText("GAME OVER", { x: 5, y: 5, color: color`3` });
      addText("Score: " + score, { x: 6, y: 7, color: color`2` });
      addText("J pour rejouer", { x: 3, y: 10, color: color`2` });
    }
  }
}

function moveRocks() {
  let rocks = getAll("r");
  let points = 1;
  if (boostTime > 0) {
    points = 2;
  }
  for (let i = 0; i < rocks.length; i++) {
    if (rocks[i].y == 7) {
      rocks[i].remove();
      score = score + points;
    } else {
      rocks[i].y = rocks[i].y + 1;
    }
  }
}

function updateBoost() {
  if (boostTime > 0) {
    boostTime = boostTime - 1;
    if (boostTime == 0) {
      changeShip("s");
      cooldown = 15;
    } else if (tick % 2 == 0) {
      changeShip("a");
    } else {
      changeShip("c");
    }
  } else if (cooldown > 0) {
    cooldown = cooldown - 1;
  }
}

onInput("a", () => {
  if (gameover == false) {
    let ship = getFirst(currentShip);
    if (ship.x > 0) {
      ship.x = ship.x - 1;
    }
    checkHit();
  }
});

onInput("d", () => {
  if (gameover == false) {
    let ship = getFirst(currentShip);
    if (ship.x < 9) {
      ship.x = ship.x + 1;
    }
    checkHit();
  }
});

onInput("w", () => {
  if (gameover == false && boostTime == 0 && cooldown == 0) {
    boostTime = 8;
    changeShip("a");
  }
});

onInput("j", () => {
  if (gameover == true) {
    let rocks = getAll("r");
    for (let i = 0; i < rocks.length; i++) {
      rocks[i].remove();
    }
    changeShip("s");
    getFirst("s").x = 4;
    score = 0;
    level = 1;
    tick = 0;
    boostTime = 0;
    cooldown = 0;
    gameover = false;
    showText();
  }
});

function gameLoop() {
  if (gameover == false) {
    tick = tick + 1;
    moveRocks();
    if (tick % 2 == 0) {
      addSprite(Math.floor(Math.random() * 10), 0, "r");
    }
    updateBoost();
    level = Math.floor(score / 100) + 1;
    checkHit();
    if (gameover == false) {
      showText();
    }
  }

  let speed = 260 - (level - 1) * 20;
  if (speed < 90) {
    speed = 90;
  }
  if (boostTime > 0) {
    speed = speed * 0.6;
  }
  setTimeout(gameLoop, speed);
}

showText();
gameLoop();