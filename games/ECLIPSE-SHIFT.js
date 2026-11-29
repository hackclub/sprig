/*
@title: ECLIPSE-SHIFT
@author: ayushannigeri
@description: Shift between Solar and Eclipse phases to toggle barriers, push relays onto pads, and warp through portals to collect Star Cores.
@tags: ['puzzle', 'sci-fi']
@addedOn: 2026-11-29
*/

const bg = "z";
const wall = "#";
const player = "p";
const blueSolid = "b";
const blueGhost = "B";
const redSolid = "r";
const redGhost = "R";
const star = "*";
const relay = "m";
const pad = "t";
const field = "f";
const fieldOff = "F";
const gate = "g";
const openGate = "o";

setLegend(
  [bg, bitmap`
0000000000000000
0000000000000000
00L0000000000000
0000000000000000
000000000000L000
0000000000000000
0000000000000000
0000000000000000
0000000L00000000
0000000000000000
0000000000000000
00000000000000L0
0000000000000000
0L00000000000000
0000000000000000
0000000000000000`],

  [wall, bitmap`
0000000000000000
01111111111111L0
01LLLLLLLLLLLLL0
01L0000000000LL0
01L0LLLLLLLL0LL0
01L0L111111L0LL0
01L0L1LLLL1L0LL0
01L0L1LLLL1L0LL0
01L0L1LLLL1L0LL0
01L0L1LLLL1L0LL0
01L0L111111L0LL0
01L0LLLLLLLL0LL0
01L0000000000LL0
01LLLLLLLLLLLLL0
0LLLLLLLLLLLLLL0
0000000000000000`],

  [player, bitmap`
.......77.......
.......77.......
.....222222.....
....22222222....
...2255555522...
...2252255522...
...2255555522...
....22222222....
.....112211.....
....22222222....
...2212772122...
...2212222122...
.....22..22.....
.....11..11.....
....77....77....
................`],

  [blueSolid, bitmap`
6666666666666666
6555555555555556
6566666666666656
6565555555555656
6565666666665656
6565652222565656
6565625555265656
6565625225265656
6565625225265656
6565625555265656
6565652222565656
6565666666665656
6565555555555656
6566666666666656
6555555555555556
6666666666666666`],

  [blueGhost, bitmap`
555..55..55..555
5..............5
5..............5
................
5..............5
5..............5
................
................
................
................
5..............5
5..............5
................
5..............5
5..............5
555..55..55..555`],

  [redSolid, bitmap`
3333333333333333
3HHHHHHHHHHHHHH3
3H333333333333H3
3H3HHHHHHHHHH3H3
3H3H33333333H3H3
3H3H3H7777H3H3H3
3H3H37HHHH73H3H3
3H3H37H77H73H3H3
3H3H37H77H73H3H3
3H3H37HHHH73H3H3
3H3H3H7777H3H3H3
3H3H33333333H3H3
3H3HHHHHHHHHH3H3
3H333333333333H3
3HHHHHHHHHHHHHH3
3333333333333333`],

  [redGhost, bitmap`
333..33..33..333
3..............3
3..............3
................
3..............3
3..............3
................
................
................
................
3..............3
3..............3
................
3..............3
3..............3
333..33..33..333`],

  [star, bitmap`
................
.......77.......
.......77.......
......7777......
......7227......
.....772277.....
..777722227777..
.77722222222777.
.77722222222777.
..777722227777..
.....772277.....
......7227......
......7777......
.......77.......
.......77.......
................`],

  [relay, bitmap`
................
.11111111111111.
.1LLLLLLLLLLLL1.
.1LFFFFFFFFFFL1.
.1LF88888888FL1.
.1LF8FFFFFF8FL1.
.1LF8F2222F8FL1.
.1LF8F2882F8FL1.
.1LF8F2882F8FL1.
.1LF8F2222F8FL1.
.1LF8FFFFFF8FL1.
.1LF88888888FL1.
.1LFFFFFFFFFFL1.
.1LLLLLLLLLLLL1.
.11111111111111.
................`],

  [pad, bitmap`
................
..4444....4444..
.4DDDD....DDDD4.
.4D..........D4.
.4D...4444...D4.
.4D..4DDDD4..D4.
.....4D44D4.....
.....4D44D4.....
.....4D44D4.....
.....4D44D4.....
.4D..4DDDD4..D4.
.4D...4444...D4.
.4D..........D4.
.4DDDD....DDDD4.
..4444....4444..
................`],

  [field, bitmap`
..44..44..44..44
..47..47..47..47
..44..44..44..44
..47..47..47..47
..44..44..44..44
..47..47..47..47
..44..44..44..44
..47..47..47..47
..44..44..44..44
..47..47..47..47
..44..44..44..44
..47..47..47..47
..44..44..44..44
..47..47..47..47
..44..44..44..44
..47..47..47..47`],

  [fieldOff, bitmap`
..DD........DD..
..DD........DD..
................
................
................
................
................
................
................
................
................
................
................
................
..DD........DD..
..DD........DD..`],

  [gate, bitmap`
..LLLLLLLLLLLL..
.L111111111111L.
.L100000000001L.
.L103300003301L.
.L100330033001L.
.L100033330001L.
.L100003300001L.
.L100003300001L.
.L100033330001L.
.L100330033001L.
.L103300003301L.
.L100000000001L.
.L111111111111L.
..LLLLLLLLLLLL..
................
................`],

  [openGate, bitmap`
..555555555555..
.5FFFFFFFFFFFF5.
.5F5555555555F5.
.5F5FFFFFFFF5F5.
.5F5F552255F5F5.
.5F5F522225F5F5.
.5F5F22FF22F5F5.
.5F5F22FF22F5F5.
.5F5F522225F5F5.
.5F5F552255F5F5.
.5F5FFFFFFFF5F5.
.5F5555555555F5.
.5FFFFFFFFFFFF5.
..555555555555..
................
................`]
);

// --- Sound Effects ---
const startTune = tune`
90: 90~c5~triangle,
90: 90~e5~triangle,
160: 160~g5~triangle`;

const shiftSolarTune = tune`
70: 70~e5~sine,
110: 110~b5~sine`;

const shiftEclipseTune = tune`
70: 70~b4~triangle,
110: 110~e4~triangle`;

const blockedTune = tune`
80: 80~a3~sawtooth,
100: 100~f3~sawtooth`;

const starTune = tune`
70: 70~g5~square,
120: 120~c6~square`;

const powerTune = tune`
80: 80~d5~triangle,
80: 80~f5~triangle,
140: 140~a5~triangle`;

const winTune = tune`
90: 90~c5~square,
90: 90~e5~square,
90: 90~g5~square,
180: 180~c6~square`;

const victoryTune = tune`
100: 100~c5~square,
100: 100~e5~square,
100: 100~g5~square,
100: 100~c6~square,
100: 100~g5~square,
260: 260~c6~square+260~e5~triangle`;

// --- Maps ---
const titleMap = map`
##########
#b*....*r#
#........#
#........#
#........#
#........#
#r.p..o.b#
##########`;

const levels = [
  // Level 1: First Shift
  map`
##########
#p..b...*#
#...b....#
#...b.RRR#
#...b.R.g#
#..*b.R..#
#...b.R..#
##########`,

  // Level 2: Alternating Chambers
  map`
##########
#p.b..R.*#
#..b..R..#
#bbb..bbb#
#..R..R..#
#*bR..R.g#
#..R..R..#
##########`,

  // Level 3: Power Relay
  map`
##########
#p..b.#.*#
#.m.b.f..#
#...b.#..#
#...b.#..#
#..tb.#g.#
#...b.#..#
##########`,

  // Level 4: Phase Push
  map`
##########
#p.b..#.*#
#..b..f..#
#.mb..#g.#
#..b..####
#..R....t#
#..R.....#
##########`,

  // Level 5: Twin Lock
  map`
##########
#*b.p..R*#
#tb.m..Rt#
#.b....R.#
#.b..m.R.#
#.b...#f##
#.b...#g##
##########`,

  // Level 6: Total Eclipse
  map`
##########
#p.b.*R.*#
#.mb..R..#
#..b.mR..#
#t.b..R.t#
#..b..R###
#*....f.g#
##########`
];

let screen = "TITLE"; // "TITLE", "PLAY", "WIN"
let levelIndex = 0;
let phase = "SOLAR";  // "SOLAR" (blue solid) or "ECLIPSE" (red solid)
let moves = 0;

setBackground(bg);
setSolids([player, wall, blueSolid, redSolid, field, relay]);
setPushables({
  [player]: [relay]
});

function replaceAll(oldType, newType) {
  const sprites = getAll(oldType);
  for (const s of sprites) {
    const x = s.x;
    const y = s.y;
    s.remove();
    addSprite(x, y, newType);
  }
}

function showTitle() {
  screen = "TITLE";
  setMap(titleMap);
  clearText();
  addText("   ECLIPSE SHIFT    ", { x: 0, y: 4, color: color`7` });
  addText("  SOLAR  /  ECLIPSE ", { x: 0, y: 6, color: color`5` });
  addText(" WASD:MOVE  I:SHIFT ", { x: 0, y: 9, color: color`2` });
  addText("  PRESS I TO START  ", { x: 0, y: 11, color: color`3` });
}

function drawHUD(warning) {
  clearText();
  if (screen === "WIN") {
    addText("  ECLIPSE CLEARED!  ", { x: 0, y: 5, color: color`7` });
    addText(`   TOTAL MOVES:${moves}`, { x: 0, y: 7, color: color`2` });
    addText("  PRESS J TO REPLAY ", { x: 0, y: 10, color: color`5` });
    return;
  }

  const phaseColor = phase === "SOLAR" ? color`5` : color`3`;
  addText(`LV ${levelIndex + 1}/${levels.length}`, { x: 1, y: 0, color: color`2` });
  addText(phase, { x: 12, y: 0, color: phaseColor });

  if (warning) {
    addText(warning, { x: 2, y: 15, color: color`3` });
  } else {
    addText("I:SHIFT  J:RESET", { x: 2, y: 15, color: color`1` });
  }
}

function loadLevel(idx) {
  screen = "PLAY";
  levelIndex = idx;
  phase = "SOLAR";
  setMap(levels[levelIndex]);
  drawHUD();
}

function startGame() {
  moves = 0;
  playTune(startTune);
  loadLevel(0);
}

function togglePhase() {
  if (screen === "TITLE") {
    startGame();
    return;
  }
  if (screen !== "PLAY") return;

  if (phase === "SOLAR") {
    const blocked =
      tilesWith(player, redGhost).length > 0 ||
      tilesWith(relay, redGhost).length > 0;
    if (blocked) {
      playTune(blockedTune);
      drawHUD(" SHIFT BLOCKED! ");
      return;
    }
    replaceAll(blueSolid, blueGhost);
    replaceAll(redGhost, redSolid);
    phase = "ECLIPSE";
    playTune(shiftEclipseTune);
  } else {
    const blocked =
      tilesWith(player, blueGhost).length > 0 ||
      tilesWith(relay, blueGhost).length > 0;
    if (blocked) {
      playTune(blockedTune);
      drawHUD(" SHIFT BLOCKED! ");
      return;
    }
    replaceAll(redSolid, redGhost);
    replaceAll(blueGhost, blueSolid);
    phase = "SOLAR";
    playTune(shiftSolarTune);
  }

  moves += 1;
  drawHUD();
}

function movePlayer(dx, dy) {
  if (screen !== "PLAY") return;
  const p = getFirst(player);
  if (!p) return;
  p.x += dx;
  p.y += dy;
  moves += 1;
}

onInput("w", () => movePlayer(0, -1));
onInput("s", () => movePlayer(0, 1));
onInput("a", () => movePlayer(-1, 0));
onInput("d", () => movePlayer(1, 0));

onInput("i", togglePhase);
onInput("l", togglePhase);

onInput("j", () => {
  if (screen === "TITLE" || screen === "WIN") {
    startGame();
  } else {
    loadLevel(levelIndex);
  }
});

afterInput(() => {
  if (screen !== "PLAY") return;

  // 1. Collect Star Cores
  let pickedStar = false;
  for (const tile of tilesWith(player, star)) {
    for (const s of tile) {
      if (s.type === star) {
        s.remove();
        pickedStar = true;
      }
    }
  }
  if (pickedStar) playTune(starTune);

  // 2. Unlock Warp Gate once all Star Cores are collected
  if (getAll(star).length === 0 && getAll(gate).length > 0) {
    replaceAll(gate, openGate);
  }

  // 3. Check Power Pads & Forcefields
  const totalPads = getAll(pad).length;
  if (totalPads > 0) {
    const coveredPads = tilesWith(pad, relay).length;
    if (coveredPads === totalPads && getAll(field).length > 0) {
      replaceAll(field, fieldOff);
      playTune(powerTune);
    } else if (coveredPads < totalPads && getAll(fieldOff).length > 0) {
      const occupied =
        tilesWith(player, fieldOff).length > 0 ||
        tilesWith(relay, fieldOff).length > 0;
      if (!occupied) {
        replaceAll(fieldOff, field);
      }
    }
  }

  // 4. Check Level Clear
  if (tilesWith(player, openGate).length > 0) {
    if (levelIndex + 1 < levels.length) {
      playTune(winTune);
      loadLevel(levelIndex + 1);
    } else {
      screen = "WIN";
      playTune(victoryTune);
      setMap(map`
##########
#........#
#........#
#........#
#........#
#........#
#........#
##########`);
      drawHUD();
    }
    return;
  }

  drawHUD();
});

showTitle();
