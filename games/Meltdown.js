/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Meltdown
@description: Manage your heat, grab coolant, and press I to lava-hop across gaps to reach the exit!
@author: Aryan jha
@tags: ['puzzle', 'strategy']
@addedOn: 2025-12-13
*/

const player = "p";
const wall= "w";
const floor="f";
const lava ="l";
const exit ="e";
const coolant="c";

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
  [coolant, bitmap`
................
.....555555.....
....58888885....
....58444485....
...5848888485...
...5848558485...
...5848558485...
...5848888485...
...5844444485...
....58888885....
.....555555.....
......5885......
......5555......
................
................
................`],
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
    3333333333333333`],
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
let heat = 0;
let dashReady = false;
const maxHeat = 18;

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
wpffffcw
wffffwfw
wffwwwew
wwwwwwww`,
  map`
wwwwwwww
wffffcew
wfwfffww
wpwfffww
wwwwwwww`,
  map`
wwwwwwwww
wplffwfew
wffflwffw
wwwwwwwww`,
  map`
wwwwwwwwww
wpwfflwfew
wfwfcwwffw
wfwffflffw
wwwwwwwwww`,
  map`
wwwwwwwww
wffflffew
wffwwwwww
wwcffflfw
wffpwwwfw
wfffffffw
wwwwwwwww`,
  map`
wwwwwwwwww
wpwwfflfew
wfwwcfwfww
wfwfflwffw
wfwfffwwfw
wffffffffw
wwwwwwwwww`,
];
function updateHUD(msg) {
  clearText();
  if (msg) {
    addText(msg, { x: 1, y: 0, color: color`3` });
    return;
  }
  const status = dashReady ? "HOP!" : "HT:" + heat + "/" + maxHeat;
  addText("LVL" + (level + 1) + " " + status, { x: 1, y: 0, color: color`L` });
}
function loadlevel() {
  heat = 0;
  dashReady = false;
  setMap(levels[level]);
  const start = getFirst(player);
  addSprite(start.x, start.y, floor);
  updateHUD();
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
if (dashReady) {
    const targetX = old + dx * 2;
    const targetY = oldy + dy * 2;
    const targetSprites = getTile(targetX, targetY);
    const hitWall = targetSprites.some(s => s.type === wall);

   if (!hitWall && targetX >= 0 && targetX < width() && targetY >= 0 && targetY < height()) {
      p.x = targetX;
      p.y = targetY;
      heat += 2;
      dashReady = false;
    } else {
      dashReady = false;
      updateHUD("blocked!");
      return;
    }
  } else {
    p.x += dx;
    p.y += dy;
    if (p.x !== old || p.y !== oldy) {
      heat += 1;
    }
  }
  if (p.x !== old || p.y !== oldy) {

    const wasOnExit = getTile(old, oldy).some(s => s.type === exit);
    if (!wasOnExit) {
      clearTile(old, oldy);
      addSprite(old, oldy, lava);
    }
    playTune(cracksound);
  }
}

setPushables({
  [player]: []
});

onInput("w", () => move(0, -1));
onInput("s", () => move(0, 1));
onInput("a", () => move(-1, 0));
onInput("d", () => move(1, 0));

onInput("i", () => {
  if (gamewon) return;
  if (heat >= 2) {
    dashReady = !dashReady;
    playTune(cracksound)
    updateHUD();
  } else {
    updateHUD("need 2+ heat!");
  }
});

onInput("j", () => {
  if (!gamewon) {
    playTune(losesound);
    loadlevel();
  }
});

afterInput(() => {
  if (gamewon) return;
    const p = getFirst(player);
   if (tilesWith(player, coolant).length > 0) {
    heat = 0;
    const cSprite = getTile(p.x, p.y).find(s => s.type === coolant);
    if (cSprite) cSprite.remove();
    playTune(winsound);
    updateHUD("cooled down!");
    return;
  }
   if (tilesWith(player, lava).length > 0 || heat > maxHeat) {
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
      updateHUD("clear all tiles!");
    }
    return;
  }

  updateHUD();
});

onInput("k", () => {
  if (gamewon) {
    level = 0;
    gamewon = false;
    loadlevel();
  }
});
