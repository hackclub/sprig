/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Cat and a guy named Matt.
@description: You are a cat and a guy named matt throws you treats(so rude...) you have to catch the treats because you are hungry! 
@author: mertsahiny
@tags: ['rhythm', 'sprig']
@addedOn: 2026-12-23
*/
var loopId = null;
const MAX_MISSES = 999;
const NOTE = "n";
const TARGET = "t";
const HIT_FLASH = "f";
const WALL = "w";
setLegend(
  [NOTE, bitmap`
................
...96C0C0C069...
..96CCCCCCCC69..
..960C0000C069..
..96CC0000CC69..
...96C0000C69...
................
................
................
................
................
................
................
................
................
................`],
  [TARGET, bitmap`
..111111111111..
.1LLLLLLLLLLLL1.
.1LLLLLLLLLLLL1.
.1LLLLLLLLLLLL1.
.1LLLLLLLLLLLL1.
..111111111111..
...0.......0....
..090.....090...
.09H90...09H90..
09HHH90009HHH90.
099999999999990.
099999999999990.
099707999707990.
099707999707990.
099999999999990.
000000000000000.`],
  [HIT_FLASH, bitmap`
    ..777777777777..
    .77777777777777.
    .77777777777777.
    .77777777777777.
    .77777777777777.
    ..777777777777..
    ................
    ................
    ................
    ................
    ................
    ................
    ................
    ................
    ................
    ................`],
  [WALL, bitmap`
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
0.02222222222222
.....22222222222
00.0.22222222222
00..222222222222
...2222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222`]
);

const level = map`
wwwwwwwwww
wwww.wwwww
wwww.wwwww
wwwwwwwwww
wwww.wwwww
wwww.wwwww
wwwwwwwwww
wwww.wwwww
wwww.wwwww
wwwwwwwwww
wwwwwwwwww
wwwwwwwwww`;

const sfxHit = tune`120: c6~16`;
const sfxGood = tune`120: g5~16`;
const sfxMiss = tune`120: c3~16`;
const bgMusic = tune`
120: undefined~120 + C5~120,
1080,
120: C5~120,
120: C5~120,
960,
120: C5~120,
960,
120: C5~120,
120: C5~120,
120`;
var musicPlayback = null;

const BPM = 120;
const MS_PER_BEAT = 60000 / BPM;
const LANE_X = 4;
const SPAWN_Y = 1;
const HIT_Y = 9;
const APPROACH_BEATS = 4;

const CHART_BEATS = [
  4, 5, 6, 7, 8, 8.5, 9, 10, 11, 11.5, 12, 12.5, 13, 14, 16, 17, 18, 19, 20,
  22, 23, 24, 24.5, 25, 26, 27, 28, 28.5, 29, 30, 31, 32,
  34, 35, 36, 36.5, 37, 38, 39, 40, 40.5, 41, 42, 43, 44, 46, 48, 50, 52,
  54, 54.5, 55, 56, 56.5, 57, 58, 59, 60, 60.5, 61, 61.5, 62, 63, 64,
  66, 66.5, 67, 68, 68.5, 69, 70, 71, 72, 72.5, 73, 73.5, 74, 76, 78, 80, 82, 84,
  86, 87, 88, 90, 91, 92, 94, 95, 96, 96.5, 97, 98, 99, 100,
  102, 102.5, 103, 104, 104.5, 105, 106, 107, 108, 108.5, 109, 109.5, 110, 112,
  114, 114.5, 115, 116, 116.5, 117, 118, 118.5, 119, 120, 121, 122, 123,
  124, 124.5, 125, 125.5, 126, 126.5, 127, 128, 130, 132  
  ];

let notes = [];
let startTime = 0;
let score = 0;
let combo = 0;
let judgment = "READY";
let flashUntil = 0;
let gameOver = "false";
let failed = false
let loopID = null;
let misses = 0;

function resetGame () {
  failed = false;
  setMap(level);
  clearText();
  notes = CHART_BEATS.map((beat) => ({
    beat,
    hit: false,
    missed: false,
  }));
  startTime = Date.now();
  if (musicPlayback) musicPlayback.end();
  musicPlayback = playTune(bgMusic, Infinity);
  score = 0;
  combo = 0;
  misses = 0;
  judgment = "PRESS K";
  flashUntil = 0;
  gameOver = false;
  if (loopId) clearInterval(loopID);
  loopId = setInterval(update, 30);
  render();
}

function getCurrentBeat() {
  return (Date.now() - startTime) / MS_PER_BEAT;
}

function handleHit() {
  if (gameOver) return;
  const currentBeat = getCurrentBeat();
  flashUntil = Date.now() + 90;

  let closest = null;
  let bestDiff = Infinity;
  for (const note of notes) {
    if (note.hit || note.missed) continue;
    const diff = Math.abs(note.beat - currentBeat);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = note;
    }
  }


  if(!closest || bestDiff > 0.45) {
    return;
  }

  
  closest.hit = true;

  if (bestDiff <= 0.16) {
    score += 300;
    combo += 1;
    judgment = "PERFECT"
    playTune(sfxHit);
  } else if (bestDiff <= 0.32) {
    score += 100;
    combo += 1;
    judgment = "GOOD"
    playTune(sfxGood);
  } else {
    combo = 0;
    judgment = "BAD";
    playTune(sfxMiss);
  }
}

function update () {
  const currentBeat = getCurrentBeat();
for (const note of notes) {
  if (!note.hit && !note.missed && currentBeat - note.beat > 0.36) {
    note.missed = true;
    combo = 0;
    misses += 1;
    judgment = "GETTING HUNGRY!";
    playTune(sfxMiss);

    if (misses >= MAX_MISSES) {
      failed = true;
      gameOver = true;
      clearInterval(loopId);
      if (musicPlayback) musicPlayback.end();
    }
  }
}
  const lastBeat = CHART_BEATS[CHART_BEATS.length -1];
  if (currentBeat > lastBeat + 2) {
    gameOver = true;
    clearInterval(loopId);
    if (musicPlayback) musicPlayback.end();
  }

  render();
}
function render () {
  if (gameOver) {
    const endMsg = failed ? "SO HUNGRY! J=RETRY" : "FULL! J=RETRY"
    addText(endMsg, { x: 1, y: 11, color: color `7`});
  } else {
    addText(judgment, { x: 1, y: 11, color: color `1`});
  } 
  for (let y = SPAWN_Y; y <= HIT_Y + 1; y++) {
   clearTile(LANE_X, y);
  }

  const receptorType = Date.now() < flashUntil ? HIT_FLASH : TARGET;
  addSprite(LANE_X, HIT_Y, receptorType);

  const currentBeat = getCurrentBeat();
  for (const note of notes) {
    if (note.hit || note.missed) continue;

    const beatsAway = note.beat - currentBeat;
    if (beatsAway <= APPROACH_BEATS && beatsAway >= -0.35) {
      const progress = 1 - beatsAway / APPROACH_BEATS;
      const y = Math.round(SPAWN_Y + progress * (HIT_Y - SPAWN_Y));
      if (y >= SPAWN_Y && y <= HIT_Y + 1) {
        addSprite(LANE_X, y, NOTE);
      }
    }
  }
  // my fingers hurt

  clearText();
  addText(`SCR:${score}`, {x: 1, y: 0, color: color`7` });
  addText(`CMB:${combo}`, {x: 1, y: 1, color: color`3` });

  if(gameOver) {
    addText("HUNGRY! J=RETRY", {x: 1, y: 11, color: color`7`});
  } else {
    addText(judgment, { x: 1, y: 11, color: color`1`});
  }
}
  
        
var started = false;
function showStory() {
  clearText();
  setMap(map`
..........
..........
w.........
w.........
w.........
wwww.....w
wwwwwwwww.
..........
..........
..........
..........
..........
..........`);

  addText("MATT FEEDS TREATS", { x: 1, y: 3, color: color`3`});
  addText("TO CAT BUBBLEGUM.", { x: 1, y: 5, color: color`1`});
  addText("CATCH OR HUNGRY!", { x: 1, y: 7, color: color`7`});
  addText("J TO START JOURNEY!", { x: 1, y: 9, color: color`9`});
}
function onPress() {
  if (!started) {
    started = true;
    resetGame();
  } else {
  handleHit();
  }
}
onInput("k", onPress);
onInput("w", onPress);
onInput("j", () => {
  started = true;
  resetGame();
});

showStory();
