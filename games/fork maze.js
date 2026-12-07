/*
@title: the fork maze
@description: can you get in the pasta in time?.
@author: wauwau.
@tags: ['Reachyourgoal', 'WASD', 'Lore']
@addedOn: 2026-12-06
*/

const myTune = tune`
129.31034482758622: C4-129.31034482758622,
4008.620689655173`
const player = "p"
const floor = "a"
const wall = "w"
const door = "d"
const pasta = "g"
const melody = tune`
236.2204724409449,
236.2204724409449: C4~236.2204724409449 + E4^236.2204724409449 + C5/236.2204724409449,
236.2204724409449: D4~236.2204724409449 + F4~236.2204724409449 + D5/236.2204724409449,
236.2204724409449: D4^236.2204724409449 + G4^236.2204724409449 + F4-236.2204724409449,
236.2204724409449: A4^236.2204724409449 + F4-236.2204724409449,
236.2204724409449: G4^236.2204724409449 + E4~236.2204724409449 + C5/236.2204724409449 + B4-236.2204724409449,
236.2204724409449: B4^236.2204724409449 + E4~236.2204724409449 + G4~236.2204724409449 + D5/236.2204724409449 + C5-236.2204724409449,
236.2204724409449: C5^236.2204724409449 + A4-236.2204724409449,
236.2204724409449: B4^236.2204724409449 + G4^236.2204724409449 + E4~236.2204724409449,
236.2204724409449: C4~236.2204724409449 + A4~236.2204724409449 + F4-236.2204724409449 + D4/236.2204724409449,
236.2204724409449: B4~236.2204724409449 + F4-236.2204724409449 + G4^236.2204724409449 + D4/236.2204724409449,
236.2204724409449: A4~236.2204724409449 + F4-236.2204724409449 + C4/236.2204724409449,
236.2204724409449: C5~236.2204724409449 + F4-236.2204724409449 + A4^236.2204724409449 + C4/236.2204724409449,
236.2204724409449: G4~236.2204724409449 + C4/236.2204724409449 + B4/236.2204724409449,
236.2204724409449: B4/236.2204724409449 + G4~236.2204724409449 + D4-236.2204724409449,
236.2204724409449: C5/236.2204724409449 + D5/236.2204724409449 + F4^236.2204724409449,
236.2204724409449: D5/236.2204724409449 + A4~236.2204724409449 + B4~236.2204724409449 + E4-236.2204724409449,
236.2204724409449: B4~236.2204724409449 + G4^236.2204724409449 + F4-236.2204724409449,
236.2204724409449: C5~236.2204724409449 + A4^236.2204724409449,
236.2204724409449: G4-236.2204724409449,
236.2204724409449: A4~236.2204724409449 + F4-236.2204724409449,
236.2204724409449: B4~236.2204724409449 + G4-236.2204724409449,
236.2204724409449: C5~236.2204724409449,
236.2204724409449: A4~236.2204724409449 + E4-236.2204724409449 + D4-236.2204724409449,
236.2204724409449: C4-236.2204724409449 + E4^236.2204724409449,
236.2204724409449: F4~236.2204724409449 + D4-236.2204724409449,
236.2204724409449: F4/236.2204724409449 + G4^236.2204724409449,
236.2204724409449: E4~236.2204724409449 + G4~236.2204724409449 + A4^236.2204724409449,
236.2204724409449: F4/236.2204724409449 + A4^236.2204724409449,
236.2204724409449: A4~236.2204724409449 + B4^236.2204724409449,
236.2204724409449: C5~236.2204724409449,
236.2204724409449`

setLegend(
  [ player, bitmap`
................
................
................
.....0..0..0....
.....0..0..0....
.....0000000....
........0.......
........0.......
.......000......
......00000.....
......00000.....
......00000.....
......00000.....
......00000.....
......00000.....
......00000.....` ],
  [ floor, bitmap`
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL` ],
  [ wall, bitmap`
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC` ],
  [ door, bitmap`
CCCCCCCCCCCCCCCC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CFFFFFFCCFFFFFFC
CCCCCCCCCCCCCCCC` ],
  [ pasta, bitmap`
................
................
................
................
................
................
.......66.......
.....CC666......
....CCCC666.....
....6CC66CC6....
...66666CCCC6...
..6666666CC666..
F66666666666666F
FFFFFFFFFFFFFFFF
.FFFFFFFFFFFFFF.
..FFFFFFFFFFFF..` ]
)

setSolids([ player, wall ])
setBackground(floor)

const levels = [
  map`
p..wdww
ww.w..w
ww..w.w
www.w.w
www...w
wwwwwww`,
  map`
d...w.ww
..w.w.ww
w.w.w.ww
w.w.w.ww
w.w.w.ww
w.....ww
wwwww..p`,
  map`
...wwdwp
.w....w.
.wwwwww.
.w....w.
.w.ww.w.
.w..w.w.
.ww.w.w.
....w...`,
  map`
p.wwwwwww
w..wwwwww
ww.wwwwww
ww...wwww
wwww..www
wwwww..ww
wwwwww..w
wwwwwww.d`,
  map`
...w...w.d
.w.w.w.w..
.w.w.w.w..
.w.w.w.w..
.w.w.w.w..
.w.w.w.w..
.w.w.w.w..
.w.w.w.w..
pw...w....`,
  map`
p...wwww..d
www.www..ww
....www.www
..wwwww.www
w.wwwww..ww
..w...ww.ww
.w..w....ww
....wwwwwww
ww.www.wwww`,
  map`
d.w...w.wwww
w..w..w..www
ww.w.wwwwwww
...ww.wwwwww
..ww.wwwwwww
w..w.www.www
.w...www...p
.w.w.....www
.w..w...w...
.wwww.www...
............`,
  map`
pwwwwwwww....
......www.ww.
wwwww.www.ww.
wwwww.www.ww.
wwwww.www.ww.
wwwww.www.ww.
wwwww.www.ww.
wwwww.....ww.
wwwww.....w..
wwwww.....w.w
wwwwwwwwwww.w
wwwwwwwwwww.d`,
  map`
dw.....w.....w
.w.www.w.www.w
.w..w..w..w..w
.ww.w.www.w.ww
.w..w..w..w...
.w.www.w.www..
.w..w..w..w...
.ww.w.www.w.ww
.w..w..w..w...
.w.www.w.wwww.
.w..w..w..w...
.ww.w.www.w.ww
....w.....w..p`,
  map`
pw...w...w...wg
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.
...w...w...w...`
]
//lore
const levelLore = [
  "thepasta is waiting",
  "we like pasta",
  "do u like pasta?",
  "thepasta is nextroom",
  "im just joking",
  "keep going",
  "thepasta itsgood for urhealt",
  "ITS GETTING COLD",
  "LOOKAT THE TIME",
  "YOU MADE ITTT!"
]

let currentLevel = 0
let hasWon = false
let gameOver = false
let inIntro = true
let playback = null
let timeLeft = 167

setMap(levels[currentLevel])
//intro mensagge
function showIntro() {
  clearText();
  addText("time pasta", { x: 1, y: 2, color: color`F` });
  addText("You are a fork", { x: 1, y: 5, color: color`2` });
  addText("inside a kitchen", { x: 1, y: 6, color: color`2` });
  addText("maze. Reach the", { x: 1, y: 7, color: color`2` });
  addText("pasta before", { x: 1, y: 8, color: color`2` });
  addText("get cold!", { x: 1, y: 9, color: color`2` });
  addText("Press WASD to begin", { x: 1, y: 13, color: color`F` });
}
//tiempo
function updateTimerDisplay() {
  clearText();
  if (!hasWon && !gameOver && !inIntro) {
    addText(`Time: ${timeLeft}`, { x: 1, y: 0, color: color`2` });
    addText(levelLore[currentLevel], { x: 1, y: 15, color: color`2` });
  }
}

showIntro();
//lost
const timerInterval = setInterval(() => {
  if (hasWon || gameOver || inIntro) return;
  timeLeft -= 1;
  if (timeLeft <= 0) {
    gameOver = true;
    clearText();
    addText("The kitchen Collapsed!", { x: 1, y: 5, color: color`F` });
    addText("Lost forever...", { x: 2, y: 7, color: color`F` });
    addText("Press J to retry", { x: 2, y: 10, color: color`F` });
  } else {
    updateTimerDisplay();
  }
}, 1000);
//intro ig
function handleMove(dx, dy) {
  if (gameOver || hasWon) return;
  if (inIntro) {
    inIntro = false;
    updateTimerDisplay();
    playTune(myTune);
    return;
  }
  getFirst(player).x += dx;
  getFirst(player).y += dy;
  playTune(myTune);
}
//movement
onInput("s", () => handleMove(0, 1))
onInput("w", () => handleMove(0, -1))
onInput("a", () => handleMove(-1, 0))
onInput("d", () => handleMove(1, 0))
//time
onInput("j", () => {
  if (inIntro) return;
  clearText();
  if (playback) playback.end();
  if (gameOver || hasWon) {
    currentLevel = 0;
    timeLeft = 167;
    gameOver = false;
    hasWon = false;
  }
  setMap(levels[currentLevel]);
  updateTimerDisplay();
})
//rejoin
afterInput(() => {
  if (gameOver || hasWon || inIntro) return;
  if (tilesWith(player, door).length > 0) {
    currentLevel += 1;
    setMap(levels[currentLevel]);
    updateTimerDisplay();
  }
//won 
  if (tilesWith(player, pasta).length > 0 && !hasWon) {
    hasWon = true;
    clearText();
    playback = playTune(melody, 4);
    addText("you are in the", { x: 2, y: 5, color: color`3` });
    addText("pasta yeiiii", { x: 1, y: 7, color: color`3` });
    addText("Press J to replay", { x: 1, y: 12, color: color`2` });
  }
});
