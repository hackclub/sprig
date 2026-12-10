/*
@title: its raining tacos?!?!
@author: theodd1isoutman56
@description: Simple game made in sprig. basically, tacos fall from the sky, and you have to catch them in your bucket! thx to hack club for developing the sprig console + engine, this is all really cool.
@tags: ['taco', 'catch']
@addedOn: 2026-12-05
*/

// define the sprites in our game
const player = "p";
const taco = 't';
const grass = 'g';
const air = 'a';
const sound = tune`
200: C4-100,
`;

let score = 0;
let game = true;

// assign bitmap art to each sprite
setLegend(
  [player, bitmap`
................
..66666.........
.6666666........
.6006600........
.6666666........
.6066660........
.F600006........
..FFFFF.........
.55555556666....
.555555566CCC...
.5555555.C...C..
.5555555CCCCCCC.
.555555C9C9C9C9C
.5555555C9C9C9C.
.5555555.C9C9C..
.5555555..CCC...`],
  [taco, bitmap`
................
................
................
................
................
................
................
......F43C......
.....666C69.....
....66F66F66....
....66666666....
................
................
................
................
................`],
  [grass, bitmap`
DDDDDDDDDDDDDDDD
DDDDDDDDDD4DDDDD
DDDDDDDDD44DDDDD
44444444444444D4
D444444444444444
444444444D444444
44444D4444444444
44D44444444444D4
44444444444444D4
44444444D4444444
4444D4444444D444
D444444CFCCCCCCC
CCCCCCCFFCFFFCCC
CCCCFFFFFFCCFFFF
CCFFFCCCCFFCCCCF
CFFCCCCCCCFFFFFC`],
  [air, bitmap`
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777`]
);


// create the game map
const level = map`
........
........
........
........
........
........
...p....
gggggggg`;

setMap(level);
setBackground(air);

// simple movement

onInput("d", () => {
  getFirst(player).x += 1;
});


onInput("a", () => {
  getFirst(player).x += -1;
});

// taco time (now RANDOMIZED?!?!??!?!?!!!!?!?!?!??!?!?!???!!!!)

function fall() {
  if (!game) return;
  const tacos = getAll(taco);
  for (let i = 0; i < tacos.length; i++) {
    tacos[i].y += 1;
  }
}

function caught() {
  if (!game) return;
  const tacos = getAll(taco);

  for (let i = 0; i < tacos.length; i++) {
    if (
      tacos[i].x === getFirst(player).x &&
      tacos[i].y === getFirst(player).y
    ) {
      tacos[i].remove();
      playTune(sound);
      score += 1;
      if (score >= 100) {
        win();
      }
      tacoscore();
    }
  }
}
setInterval(caught, 50);

function grasscaught() {
  if (!game) return;
  const tacos = getAll(taco);

  for (let i = 0; i < tacos.length; i++) {
    if (tacos[i].y >= height() - 1) {
      tacos[i].remove();
      score -= 1;
      tacoscore();
    }
  }
}
setInterval(grasscaught, 500);

setInterval(fall, 300);

function tacotaco() {
  const x = Math.floor(Math.random() * 8);
  addSprite(x, 0, taco);
}
setInterval(tacotaco, 300);
tacotaco();

addText("taco: " + score, {
  x: 2,
  y: 1,
  color: color`3`
});


function tacoscore() {
  if (!game) return;
  clearText();
  addText("taco: " + score, {
    x: 2,
    y: 1,
    color: color`3`
  });
}


function win() {
  game = false;
  clearText();
  addText("\n\n    YOU WIN!!!!\n\n\n(and you have a\nlifetime supply of\ntacos now :D)", {
    x: 1,
    y: 2,
    color: color`3`
  });
}
