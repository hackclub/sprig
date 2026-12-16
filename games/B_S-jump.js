/*
@title: Cyber Jump
@author: sifat
@description: Jump over spikes and collect 5 coins to activate a shield!
@tags: ['music', 'runner']
@addedOn: 2026-12-15
*/
const b = "b";
const s = "s";
const c = "c";
const g = "g";

setLegend(
  [b, bitmap`
................
................
......2222......
....22222222....
...2222222222...
..222222222222..
..222222222222..
..222222222222..
..222222222222..
...2222222222...
....22222222....
......2222......
................
................
................
................`],
  [s, bitmap`
................
.......3........
......333.......
.....33333......
....3333333.....
...333333333....
..33333333333...
.3333333333333..
333333333333333.
333333333333333.
333333333333333.
333333333333333.
................
................
................
................`],
  [c, bitmap`
................
......6666......
.....666666.....
....66666666....
...6666666666...
...6666666666...
...6666666666...
....66666666....
.....666666.....
......6666......
................
................
................
................
................
................`],
  [g, bitmap`
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111`]
);

setMap(map`
..........
..........
..........
..........
..........
..........
..........
gggggggggg
`);

addSprite(1, 6, b);
let p = getFirst(b);
let score = 0;
let coins = 0;
let jump = 0;
let game = true;
let time = 0;

function clearAllItems() {
  const spikes = getAll(s) || [];
  for (const a of [...spikes]) {
    if (a) a.remove();
  }
  const allCoins = getAll(c) || [];
  for (const a of [...allCoins]) {
    if (a) a.remove();
  }
}

onInput("w", () => {
  if (game && p && p.y == 6) {
    jump = 3;
    playTune(tune`150: g4`);
  }
});

onInput("i", () => {
  if (game && p && p.y == 6) {
    jump = 3;
    playTune(tune`150: g4`);
  }
});

onInput("j", () => {
  clearAllItems();
  if (p) {
    p.x = 1;
    p.y = 6;
  }
  score = 0;
  coins = 0;
  jump = 0;
  time = 0;
  game = true;
  clearText();
});

setInterval(() => {
  if (!game || !p) return;
  time++;
  score++;

  if (jump > 0) {
    p.y = 4;
    jump--;
  } else {
    p.y = 6;
  }

  if (time % 8 == 0) addSprite(9, 6, s);
  if (time % 11 == 0) addSprite(9, 4, c);

  const spikes = getAll(s) || [];
  for (const a of [...spikes]) {
    if (!a) continue;
    a.x--;
    if (a.x < 0) {
      a.remove();
    } else if (a.x == p.x && a.y == p.y) {
      if (coins >= 5) {
        coins -= 5;
        a.remove();
      } else {
        game = false;
      }
    }
  }

  const allCoins = getAll(c) || [];
  for (const a of [...allCoins]) {
    if (!a) continue;
    a.x--;
    if (a.x < 0) {
      a.remove();
    } else if (a.x == p.x && a.y == p.y) {
      coins++;
      playTune(tune`150: c5`);
      a.remove();
    }
  }

  clearText();
  addText("SCORE: " + score, { x: 1, y: 1 });
  addText("COINS: " + coins, { x: 1, y: 3 });
  if (!game) addText("OVER! PRESS J", { x: 1, y: 5 });
}, 300);
