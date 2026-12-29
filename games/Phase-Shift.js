/*
First time? Check out the tutorial game:
https://hackclub.com

@title: Phase Shift
@description: Switch between Red and Blue dimensions to activate matching bridges, push energy cores, and reach the exit portal
@author: Gebe
@tags: ['puzzle', 'grid']
@addedOn: 2026-12-02
*/

const player = "p";
const wall = "w";
const redBridge = "R";   // Aktif saat PHASE: RED (bisa diinjak)
const redBarrier = "r";  // Nonaktif saat PHASE: BLUE (jadi penghalang)
const blueBridge = "B";  // Aktif saat PHASE: BLUE (bisa diinjak)
const blueBarrier = "b"; // Nonaktif saat PHASE: RED (jadi penghalang)
const box = "x";
const switchTile = "s";
const exit = "e";

// Urutan di setLegend menentukan lapisan gambar (yang di atas digambar paling depan)
setLegend(
  [player, bitmap`
................
.....666666.....
....66666666....
....66066066....
....66666666....
.....666666.....
....55555555....
...5555555555...
...55.5555.55...
...55.5555.55...
......5555......
.....55..55.....
.....55..55.....
....111..111....
................
................
`],
  [box, bitmap`
................
..666666666666..
..677777777776..
..676666666676..
..676......676..
..676.4444.676..
..676.4444.676..
..676.4444.676..
..676.4444.676..
..676......676..
..676666666676..
..677777777776..
..666666666666..
................
................
................
`],
  [switchTile, bitmap`
................
....44444444....
...4........4...
..4...4444...4..
..4..4....4..4..
..4..4.44.4..4..
..4..4.44.4..4..
..4..4....4..4..
..4...4444...4..
...4........4...
....44444444....
................
................
................
................
................
`],
  [exit, bitmap`
..444444444444..
.44LLLLLLLLLL44.
.4L4444444444L4.
.4L4........4L4.
.4L4..LLLL..4L4.
.4L4.L4444L.4L4.
.4L4.L4..4L.4L4.
.4L4.L4..4L.4L4.
.4L4.L4444L.4L4.
.4L4..LLLL..4L4.
.4L4........4L4.
.4L4444444444L4.
.44LLLLLLLLLL44.
..444444444444..
................
................
`],
  [wall, bitmap`
1111111111111111
1222222222222221
1211111111111121
1212222222222121
1212111111112121
1212122222212121
1212122222212121
1212111111112121
1212222222222121
1211111111111121
1222222222222221
1111111111111111
1222222222222221
1211111111111121
1222222222222221
1111111111111111
`],
  [redBridge, bitmap`
3333333333333333
3777777777777773
3733333333333373
3737777777777373
3737333333337373
3737333333337373
3737333333337373
3737333333337373
3737333333337373
3737333333337373
3737333333337373
3737333333337373
3737777777777373
3733333333333373
3777777777777773
3333333333333333
`],
  [redBarrier, bitmap`
3.3.3.3.3.3.3.3.
................
3..............3
................
3..............3
................
3..............3
................
3..............3
................
3..............3
................
3..............3
................
3.3.3.3.3.3.3.3.
................
`],
  [blueBridge, bitmap`
5555555555555555
5888888888888885
5855555555555585
5858888888888585
5858555555558585
5858555555558585
5858555555558585
5858555555558585
5858555555558585
5858555555558585
5858555555558585
5858555555558585
5858888888888585
5855555555555585
5888888888888885
5555555555555555
`],
  [blueBarrier, bitmap`
5.5.5.5.5.5.5.5.
................
5..............5
................
5..............5
................
5..............5
................
5..............5
................
5..............5
................
5..............5
................
5.5.5.5.5.5.5.5.
................
`]
);

const levels = [
  // Level 1: Saat PHASE: RED, lantai Merah (R) aktif & bisa diinjak!
  map`
    wwwwwwwwww
    w.p..R...w
    w....R...w
    w....R.e.w
    w....R...w
    w....R...w
    w........w
    wwwwwwwwww
  `,
  // Level 2: Lewati Merah saat PHASE: RED, lalu tekan I/L ke PHASE: BLUE untuk lewati Biru (B)
  map`
    wwwwwwwwww
    wp.R..B..w
    w..R..B..w
    w..R..B..w
    w..R..B.ew
    w..R..B..w
    w........w
    wwwwwwwwww
  `,
  // Level 3: Dorong kotak ke Switch (s)
  map`
    wwwwwwwwww
    wp...R...w
    w.x..R...w
    w....R.s.w
    w..wwwwwww
    w..R...e.w
    w..R.....w
    wwwwwwwwww
  `,
  // Level 4: Kombinasi Dimensi & Dorong Kotak
  map`
    wwwwwwwwww
    wp.B.R...w
    w..B.R.x.w
    w..B.R...w
    w..B.R.s.w
    w..B.R.e.w
    w........w
    wwwwwwwwww
  `,
  // Level 5: Tantangan Akhir
  map`
    wwwwwwwwww
    wp.R.B.R.w
    w..R.B.R..
    w.xR.B.Rs.
    w..R.B.R.w
    w..R.B.Re.
    w........w
    wwwwwwwwww
  `
];

let levelIdx = 0;
let isRedPhase = true;

function applyPhase() {
  clearText();
  if (isRedPhase) {
    // PHASE RED: Merah aktif (bisa diinjak), Biru mati (jadi penghalang)
    for (let s of getAll(redBarrier)) s.type = redBridge;
    for (let s of getAll(blueBridge)) s.type = blueBarrier;
    addText("PHASE: RED", { x: 1, y: 0, color: color`3` });
  } else {
    // PHASE BLUE: Biru aktif (bisa diinjak), Merah mati (jadi penghalang)
    for (let s of getAll(redBridge)) s.type = redBarrier;
    for (let s of getAll(blueBarrier)) s.type = blueBridge;
    addText("PHASE: BLUE", { x: 1, y: 0, color: color`5` });
  }
  addText(`LVL ${levelIdx + 1}/${levels.length}`, { x: 12, y: 0, color: color`L` });
}

function loadLevel(idx) {
  isRedPhase = true;
  setMap(levels[idx]);
  // Hanya Barrier (yang sedang mati) yang bersifat solid/menghalangi
  setSolids([player, wall, redBarrier, blueBarrier, box]);
  setPushables({ [player]: [box] });
  applyPhase();
}

function togglePhase() {
  if (levelIdx >= levels.length) return;
  isRedPhase = !isRedPhase;
  playTune(tune`600: c5~60, g5~80`);
  applyPhase();
}

function checkWin() {
  if (levelIdx >= levels.length) return;

  const p = getFirst(player);
  const e = getFirst(exit);
  const s = getFirst(switchTile);
  const b = getFirst(box);

  if (s && b) {
    if (b.x !== s.x || b.y !== s.y) return;
  }

  if (p && e && p.x === e.x && p.y === e.y) {
    playTune(tune`500: c5~100, e5~100, g5~200`);
    levelIdx++;
    if (levelIdx < levels.length) {
      loadLevel(levelIdx);
    } else {
      clearText();
      addText("YOU WIN!", { x: 6, y: 7, color: color`4` });
      addText("PRESS K: REPLAY", { x: 2, y: 9, color: color`L` });
    }
  }
}

// Kontrol Gerak
onInput("w", () => { if (levelIdx < levels.length) getFirst(player).y -= 1; });
onInput("s", () => { if (levelIdx < levels.length) getFirst(player).y += 1; });
onInput("a", () => { if (levelIdx < levels.length) getFirst(player).x -= 1; });
onInput("d", () => { if (levelIdx < levels.length) getFirst(player).x += 1; });

// Kontrol Ganti Fase (bebas dipencet kapan saja!)
onInput("i", togglePhase);
onInput("l", togglePhase);

// Reset level (tombol J)
onInput("j", () => {
  if (levelIdx < levels.length) loadLevel(levelIdx);
});

// Replay dari awal setelah menang (tombol K)
onInput("k", () => {
  if (levelIdx >= levels.length) {
    levelIdx = 0;
    loadLevel(levelIdx);
  }
});

afterInput(() => {
  checkWin();
});

// Mulai game
loadLevel(0);
