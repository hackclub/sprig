/*
@title: Cornered
@author: FroggyWad
@description: Dodge the red tiles!
@tags: ['action', 'dodging', 'timing', 'simple', 'top-down']
@addedOn: 2026-12-02
*/

const player = "p";
const safe = "c";
const warn = "w";
const red = "r";

const move = tune`
500: C5^500 + F4^500 + C4-500,
15500`
const button = tune`
500: E4/500 + C4/500 + B4/500,
15500`
const warning = tune`
500: G4/500,
15500`
const danger = tune`
500: G4-500 + F4/500 + F5/500 + D5~500 + C5~500,
15500`
const music = tune`
176.47058823529412: E4-176.47058823529412 + D5/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + D5/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + D5/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + D5/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + C5/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + C5/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + C5/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + C5/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + D5/176.47058823529412 + F5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + D5/176.47058823529412 + F5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + D5/176.47058823529412 + F5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + D5/176.47058823529412 + F5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412 + A4/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412 + A4/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412 + A4/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412 + A4/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + G5/176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + G5/176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + G5/176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + G5/176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + C5/176.47058823529412 + E5/176.47058823529412 + A4/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + C5/176.47058823529412 + E5/176.47058823529412 + A4/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + F5/176.47058823529412 + D5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + F5/176.47058823529412 + D5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + F5/176.47058823529412 + D5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + F5/176.47058823529412 + D5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + G5/176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + G5/176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + G5/176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + G5/176.47058823529412 + E5/176.47058823529412 + C5/176.47058823529412,
176.47058823529412: E4-176.47058823529412 + D5/176.47058823529412 + F5/176.47058823529412 + B4/176.47058823529412,
176.47058823529412: D4-176.47058823529412 + D5/176.47058823529412 + F5/176.47058823529412 + B4/176.47058823529412`

setLegend(
  [player, bitmap`
................
................
................
........3.......
........0.......
.....000000.....
....0D444440....
....0D024020....
....0D004000....
....0DDDDDD0....
.....000000.....
................
................
................
................
................`],
  [safe, bitmap`
1111111111111111
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1LLLLLLLLLLLLLL1
1111111111111111`],
  [warn, bitmap`
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222`],
  [red, bitmap`
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333`]
);

setMap(map`
cc
cc`);

const tiles = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 1 }
];

let state = "menu";
let score = 0;
let best = 0;
let redTiles = [];
let timer = null;

function drawScreen() {
  clearText();

  if (state == "menu") {
    addText("CORNERED", { x: 6, y: 3, color: color`3` });
    addText("Dodge red tiles!", { x: 2, y: 6, color: color`5` });
    addText("WASD to move", { x: 4, y: 8, color: color`5` });
    addText("Press J to Start", { x: 2, y: 11, color: color`3` });
  } else if (state == "playing") {
    addText("Score: " + score, { x: 1, y: 0, color: color`5` });
  } else if (state == "gameover") {
    addText("GAME OVER!", { x: 5, y: 3, color: color`2` });
    addText("Score: " + score, { x: 6, y: 6, color: color`5` });
    addText("Best: " + best, { x: 6, y: 8, color: color`7` });
    addText("Press J to Retry", { x: 2, y: 11, color: color`2` });
  }
}

function changeTile(x, y, type) {
  for (let item of getTile(x, y)) {
    if (item.type != player) {
      item.type = type;
    }
  }
}

function checkHit() {
  if (state != "playing") return;
  let p = getFirst(player);
  if (!p) return;

  for (let t of redTiles) {
    if (t.x == p.x && t.y == p.y) {
      // lose da game
      state = "gameover";
      clearTimeout(timer);
      p.remove();
      if (score > best) best = score;
      drawScreen();
      return;
    }
  }
}

function startGame() {
  clearTimeout(timer);
  score = 0;
  state = "playing";
  redTiles = [];

  for (let t of tiles) {
    changeTile(t.x, t.y, safe);
  }

  let p = getFirst(player);
  if (!p) {
    addSprite(0, 0, player);
  } else {
    p.x = 0;
    p.y = 0;
  }

  drawScreen();
  timer = setTimeout(nextRound, 800);
}

// movement
onInput("w", () => {
  let p = getFirst(player);
  if (state == "playing" && p.y > 0) p.y -= 1;
  playTune(move, 1)
});

onInput("s", () => {
  let p = getFirst(player);
  if (state == "playing" && p.y < 1) p.y += 1;
  playTune(move, 1)
});

onInput("a", () => {
  let p = getFirst(player);
  if (state == "playing" && p.x > 0) p.x -= 1;
  playTune(move, 1)
});

onInput("d", () => {
  let p = getFirst(player);
  if (state == "playing" && p.x < 1) p.x += 1;
  playTune(move, 1)
});

// menu input
onInput("j", () => {
  if (state == "menu" || state == "gameover") {
    startGame();
    playTune(button, 1)
  }
});

afterInput(() => {
  checkHit();
});

function nextRound() {
  if (state != "playing") return;

  // speed up when score gets higher
  let speed = score * 35;
  let warnDelay = 1000 - speed;
  let redDelay = 800 - speed;
  let waitDelay = 1000 - speed;

  // cap speeds
  if (warnDelay < 300) warnDelay = 300;
  if (redDelay < 250) redDelay = 250;
  if (waitDelay < 200) waitDelay = 200;

  // pick 1 to 3 random tiles
  let howMany = Math.floor(Math.random() * 3) + 1;
  let picked = [];

  while (picked.length < howMany) {
    let randomIndex = Math.floor(Math.random() * tiles.length);
    let randomTile = tiles[randomIndex];
    if (!picked.includes(randomTile)) {
      picked.push(randomTile);
    }
  }

  for (let t of picked) { //change to the warning tile
    changeTile(t.x, t.y, warn);
    playTune(warning, 1)
  }

  timer = setTimeout(() => { //change to the RED TILE!!!!
    if (state != "playing") return;
    redTiles = picked;
    for (let t of picked) {
      changeTile(t.x, t.y, red);
      playTune(danger, 1)
    }
    checkHit();

    timer = setTimeout(() => {
      if (state != "playing") return;
      redTiles = [];
      for (let t of picked) {
        changeTile(t.x, t.y, safe);
      }
      // update score for dopamine
      score += 1;
      drawScreen();
      timer = setTimeout(nextRound, waitDelay);
    }, redDelay);

  }, warnDelay);
}

drawScreen();