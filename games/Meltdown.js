/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Meltdown
@description: Navigate through obstacles and avoid lava to reach the exit
@author: Aryan jha
@tags: ['puzzle', 'strategy']
@addedOn: 2026-12-13
*/

const player = "p";
const wall= "w";
const floor="f";
const lava ="l";
const exit ="e";

setLegend(
  [ player, bitmap`
................
.......333......
......33333.....
.....3333333....
....333333333...
....66666666....
....66666666....
....66676766....
....66666666....
....66666666....
....66666666....
....66666666....
.....HHHHH......
.....HH.HH......
....HHH.HHH.....
................` ],
  [wall, bitmap`
    LLLLLLLLLLLLLLLL
    L222222LL222222L
    L222222LL222222L
    LLLLLLLLLLLLLLLL
    L222LL2222LL222L
    L222LL2222LL222L
    LLLLLLLLLLLLLLLL
    L222222LL222222L
    L222222LL222222L
    LLLLLLLLLLLLLLLL
    L222LL2222LL222L
    L222LL2222LL222L
    LLLLLLLLLLLLLLLL
    L222222LL222222L
    L222222LL222222L
    LLLLLLLLLLLLLLLL`
  ],
  [floor, bitmap`
    ................
    .77777777777777.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .7FFFFFFFFFFFF7.
    .77777777777777.
    ................`
  ],
  [lava, bitmap`
    3333333333333333
    3399333333993333
    3999933339999333
    3399333333993333
    3333339933333333
    3333399993333333
    3333339933333333
    3333333333339933
    3399333333399993
    3999933333339933
    3399333333333333
    3333333993333333
    3333339999333333
    3333333993333333
    3333333333333333
    3333333333333333`
    ],
      [exit, bitmap`
    ....44444444....
    ...4888888884...
    ..488888888884..
    ..488888888884..
    ..488888888884..
    ..488888888884..
    ..488888888444..
    ..488888888444..
    ..488888888884..
    ..488888888884..
    ..488888888884..
    ..488888888884..
    ..488888888884..
    ..488888888884..
    ..444444444444..
    ................`
  ],
);
setSolids([player,wall]);
setBackground(lava);

let level = 0;
let gamewon=false;
const levels = [
  map`
    wwwwww
    wpffew
    wffffw
    wwwwww
  `,
  map`
wwwwwww
wpwwffw
wfffffw
wffffew
wwwwwww`,
  map`
wwwwwwww
wpfffffw
wffffwfw
wffwwwew
wwwwwwww`,
  map`
wwwwwwww
wfffffew
wfwfffww
wpwfffww
wwwwwwww`,
  map`
wwwwwwwww
wpwwffffw
wfwwfwwfw
wfwfffffw
wfwfwfwww
wfffwffew
wwwwwwwww`,
  map`
wwwwwwwwww
wpwffffwww
wfwfwwffew
wfwffffwww
wffffffwww
wwwwwwwwww`,
  map`
wwwwwwwww
wffffffew
wffwwwwww
wwffffffw
wffpwwwfw
wfffffffw
wwwwwwwww`,
  map`
wwwwwwwwww
wpwwwwwfew
wfwwffwfww
wfwfffwffw
wfwfffwwfw
wffffffffw
wwwwwwwwww`,
];
function loadlevel() {
  clearText();
  setMap(levels[level]);
  addText("LVL" + (level + 1), { x: 1, y: 0, color: color`L` });
  const start = getFirst(player);
  addSprite(start.x, start.y, floor);
}
loadlevel();
const cracksound = tune`
500,
500: E4~500,
500: E4~500,
500: E4~500,
500: F4~500 + E4~500,
500: E4~500 + F4~500 + G4~500,
500: E4~500 + F4~500 + G4~500,
500: E4~500 + F4~500,
500: E4~500,
500: E4~500,
500: E4~500,
500: E4~500,
500: E4~500 + F4~500,
500: E4~500 + F4~500,
500: E4~500 + F4~500,
500: E4~500 + F4~500,
500: E4~500 + F4~500,
500: E4~500,
500: E4~500,
500: E4~500 + F4~500,
500: F4~500 + E4~500,
500: E4~500,
500: E4~500 + F4~500,
500: F4~500,
500: F4~500 + E4~500,
500: E4~500,
500: E4~500,
500: E4~500,
500: F4~500,
500: F4~500,
500: F4~500 + E4~500,
500: E4~500 + F4~500`;
const losesound= tune`
319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: F4~319.1489361702128 + E4~319.1489361702128,
319.1489361702128: E4~319.1489361702128 + F4~319.1489361702128,
319.1489361702128: F4~319.1489361702128 + E4~319.1489361702128,
319.1489361702128: E4~319.1489361702128 + F4~319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: F4~319.1489361702128 + E4~319.1489361702128,
319.1489361702128: F4~319.1489361702128 + E4~319.1489361702128,
319.1489361702128: E4~319.1489361702128 + F4~319.1489361702128,
319.1489361702128: E4~319.1489361702128 + F4~319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4~319.1489361702128 + F4~319.1489361702128,
319.1489361702128: F4~319.1489361702128 + E4~319.1489361702128,
319.1489361702128: E4~319.1489361702128 + F4~319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4~319.1489361702128 + F4~319.1489361702128,
319.1489361702128: F4~319.1489361702128 + E4~319.1489361702128,
319.1489361702128: E4~319.1489361702128 + F4~319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128,
319.1489361702128: E4^319.1489361702128`;
const winsound= tune`
144.92753623188406,
144.92753623188406: E4-144.92753623188406 + F4/144.92753623188406,
144.92753623188406: E4-144.92753623188406 + F4/144.92753623188406,
144.92753623188406: E4-144.92753623188406 + F4/144.92753623188406,
144.92753623188406: E4/144.92753623188406,
144.92753623188406: E4/144.92753623188406,
144.92753623188406: E4~144.92753623188406,
144.92753623188406: E4/144.92753623188406,
144.92753623188406: E4-144.92753623188406,
144.92753623188406: E4-144.92753623188406,
144.92753623188406,
144.92753623188406: E4-144.92753623188406 + F4-144.92753623188406,
144.92753623188406: E4~144.92753623188406,
144.92753623188406: E4~144.92753623188406 + F4-144.92753623188406,
144.92753623188406: F4-144.92753623188406,
144.92753623188406: E4~144.92753623188406 + F4-144.92753623188406,
144.92753623188406: F4-144.92753623188406 + E4-144.92753623188406,
144.92753623188406: E4-144.92753623188406 + G4-144.92753623188406,
144.92753623188406,
144.92753623188406: F4-144.92753623188406 + E4-144.92753623188406,
289.8550724637681,
144.92753623188406: F4-144.92753623188406 + D4-144.92753623188406 + E4~144.92753623188406,
144.92753623188406: E4-144.92753623188406 + F4~144.92753623188406,
144.92753623188406,
144.92753623188406: E4-144.92753623188406,
289.8550724637681,
144.92753623188406: E4~144.92753623188406,
144.92753623188406: E4~144.92753623188406,
144.92753623188406,
144.92753623188406: D4-144.92753623188406`;
function move(dx, dy) {
  if (gamewon) return;
  const p = getFirst(player);
  const old = p.x;
  const oldy = p.y;
  p.x += dx;
  p.y += dy;
  if (p.x !== old || p.y !== oldy) {
    clearTile(old, oldy);
    addSprite(old, oldy, lava);
    playTune(cracksound);
  }
}

setPushables({
  [player]: []
})

onInput("w", () => move(0, -1));
onInput("s", () => move(0, 1));
onInput("a", () => move(-1, 0));
onInput("d", () => move(1, 0));

onInput("j", () => {
  if (!gamewon) {
    playTune(losesound);
    loadlevel();
  }
});

afterInput(() => {
  if (gamewon) return;

  if (tilesWith(player, lava).length > 0) {
    playTune(losesound);
    loadlevel();
    return;
  }

  if (tilesWith(player, exit).length > 0) {
    if (getAll(floor).length === 0) {
      playTune(winsound);
      level++;
      if (level < levels.length) {
        loadlevel();
      } else {
        gamewon = true;
        clearText();
        addText("you escaped!", { x: 2, y: 3, color: color`7` });
        addText("press K to replay", { x: 1, y: 5, color: color`L` });
      }
    } else {
      clearText();
      addText("clear all tiles!", { x: 1, y: 0, color: color`3` });
    }
  }
});

onInput("k", () => {
  if (gamewon) {
    level = 0;
    gamewon = false;
    loadlevel();
  }
});
