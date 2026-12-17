/*
@title: BLINDCROWN
@description: Single-player chess vs an embedded alpha-beta AI (RP2040-ready) featuring 3 AI difficulties, an opening book, live chess clocks, realistic AI thinking, Fog of War with Radar Scans, 5 verified mate-in-1 puzzles with hints, live eval bar, algebraic notation, capture/promotion/victory/defeat animations, castling, en passant, undo, and 3 board themes.
@author: Amertos
@tags: ['chess', 'ai', 'puzzle', 'strategy', 'fog-of-war']
@addedOn: 2026-12-17
*/

// --- SPRITE KEYS ---
const CUR = "c";
const SEL = "x";
const LFM = "o";
const MOV = "m";
const FOG = "f";
const CHK = "h";
const CAP = "e";
const SPK = "s";
const SCN = "q";
const UI  = "u";

const W1 = "w", D1 = "d"; // CYBER
const W2 = "a", D2 = "z"; // CRIMSON
const W3 = "g", D3 = "t"; // GRID

const WP = "P", WN = "N", WB = "B", WR = "R", WQ = "Q", WK = "K";
const BP = "p", BN = "n", BB = "b", BR = "r", BQ = "q", BK = "k";

const PIECE_KEY = {
  "1": WP, "2": WN, "3": WB, "4": WR, "5": WQ, "6": WK,
  "-1": BP, "-2": BN, "-3": BB, "-4": BR, "-5": BQ, "-6": BK
};

const FILES = "ABCDEFGH";

// Verified Sprig palette: 0=black, 2=white, 3=red, 5=blue, 7=cyan
setLegend(
  [CAP, bitmap`
2..7...33...7..2
.2.7...33...7.2.
..2.7..22..7.2..
...3.2.22.2.3...
.7..3.3223.3..7.
..7..232232..7..
...2232222322...
3322222222222233
3322222222222233
...2232222322...
..7..232232..7..
.7..3.3223.3..7.
...3.2.22.2.3...
..2.7..22..7.2..
.2.7...33...7.2.
2..7...33...7..2`],

  [SPK, bitmap`
7..............7
.7.....22.....7.
..7....77....7..
.......33.......
...3........3...
....3..77..3....
.27...7..7...72.
.27...7..7...72.
....3..77..3....
...3........3...
.......33.......
..7....77....7..
.7.....22.....7.
7..............7
................
................`],

  [SCN, bitmap`
7777777777777777
7..............7
7..777....777..7
7..7........7..7
7..7........7..7
7..7........7..7
7..............7
7..............7
7..............7
7..............7
7..7........7..7
7..7........7..7
7..7........7..7
7..777....777..7
7..............7
7777777777777777`],

  [CUR, bitmap`
77777......77777
7..............7
7..............7
7..............7
7..............7
................
................
................
................
................
................
7..............7
7..............7
7..............7
7..............7
77777......77777`],

  [SEL, bitmap`
2222222222222222
22............22
2..............2
2..............2
2..............2
2..............2
2..............2
2..............2
2..............2
2..............2
2..............2
2..............2
2..............2
2..............2
22............22
2222222222222222`],

  [LFM, bitmap`
555..........555
5..............5
5..............5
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
5..............5
5..............5
555..........555`],

  [MOV, bitmap`
................
................
................
................
................
................
......7777......
.....772277.....
.....772277.....
......7777......
................
................
................
................
................
................`],

  [FOG, bitmap`
0000000000000000
0000000000000000
0050000000500000
0000000000000000
0000000000000000
0000005000000050
0000000000000000
0000000000000000
0050000000500000
0000000000000000
0000000000000000
0000005000000050
0000000000000000
0000000000000000
0050000000500000
0000000000000000`],

  [CHK, bitmap`
3333333333333333
3333333333333333
33............33
33............33
33............33
33............33
33............33
33............33
33............33
33............33
33............33
33............33
33............33
33............33
3333333333333333
3333333333333333`],

  // --- PLAYER PIECES (White + cyan crown) ---
  [WP, bitmap`
................
................
................
......0000......
.....022220.....
.....022220.....
......0220......
.....022220.....
......0220......
......0220......
.....022220.....
....02222220....
...0222222220...
...0000000000...
................
................`],

  [WN, bitmap`
................
.....0000.......
....0222200.....
...022022220....
..02222222220...
..02222002220...
...000..02220...
.......022220...
......0222220...
.....02222220...
....022222220...
...0222222220...
...0000000000...
................
................
................`],

  [WB, bitmap`
................
.......00.......
......0220......
.....022220.....
....02200220....
....02222220....
....02222220....
.....022220.....
......0220......
.....022220.....
....02222220....
...0222222220...
...0000000000...
................
................
................`],

  [WR, bitmap`
................
...000.00.000...
...0200220020...
...0222222220...
...0222222220...
....02222220....
....02222220....
....02222220....
....02222220....
...0222222220...
..022222222220..
..022222222220..
..000000000000..
................
................
................`],

  [WQ, bitmap`
................
..00...00...00..
..070.0220.070..
...0200220020...
...0222222220...
....02222220....
....02722720....
....02222220....
.....022220.....
....02222220....
...0222222220...
..022222222220..
..000000000000..
................
................
................`],

  [WK, bitmap`
.......00.......
......0770......
.....007700.....
......0770......
...0000220000...
..022222222220..
..022222222220..
...0222222220...
....02222220....
....02222220....
...0222222220...
..022222222220..
..000000000000..
................
................
................`],

  // --- AI PIECES (Red + white crown) ---
  [BP, bitmap`
................
................
................
......0000......
.....033330.....
.....033330.....
......0330......
.....033330.....
......0330......
......0330......
.....033330.....
....03333330....
...0333333330...
...0000000000...
................
................`],

  [BN, bitmap`
................
.....0000.......
....0333300.....
...033033330....
..03333333330...
..03333003330...
...000..03330...
.......033330...
......0333330...
.....03333330...
....033333330...
...0333333330...
...0000000000...
................
................
................`],

  [BB, bitmap`
................
.......00.......
......0330......
.....033330.....
....03300330....
....03333330....
....03333330....
.....033330.....
......0330......
.....033330.....
....03333330....
...0333333330...
...0000000000...
................
................
................`],

  [BR, bitmap`
................
...000.00.000...
...0300330030...
...0333333330...
...0333333330...
....03333330....
....03333330....
....03333330....
....03333330....
...0333333330...
..033333333330..
..033333333330..
..000000000000..
................
................
................`],

  [BQ, bitmap`
................
..00...00...00..
..020.0330.020..
...0300330030...
...0333333330...
....03333330....
....03233230....
....03333330....
.....033330.....
....03333330....
...0333333330...
..033333333330..
..000000000000..
................
................
................`],

  [BK, bitmap`
.......00.......
......0220......
.....002200.....
......0220......
...0000330000...
..033333333330..
..033333333330..
...0333333330...
....03333330....
....03333330....
...0333333330...
..033333333330..
..000000000000..
................
................
................`],

  // --- THEME 1: CYBER ---
  [W1, bitmap`
5555555555555555
5505505505505505
5055055055055055
5555555555555555
5505505505505505
5055055055055055
5555555555555555
5505505505505505
5055055055055055
5555555555555555
5505505505505505
5055055055055055
5555555555555555
5505505505505505
5055055055055055
5555555555555555`],

  [D1, bitmap`
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000`],

  // --- THEME 2: CRIMSON ---
  [W2, bitmap`
0303030303030303
3000300030003000
0030003000300030
3000300030003000
0303030303030303
3000300030003000
0030003000300030
3000300030003000
0303030303030303
3000300030003000
0030003000300030
3000300030003000
0303030303030303
3000300030003000
0030003000300030
3000300030003000`],

  [D2, bitmap`
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000`],

  // --- THEME 3: GRID ---
  [W3, bitmap`
7555555555555557
5000000000000005
5000000000000005
5000000000000005
5000000000000005
5000000550000005
5000005005000005
5000005005000005
5000000550000005
5000000000000005
5000000000000005
5000000000000005
5000000000000005
5000000000000005
5000000000000005
7555555555555557`],

  [D3, bitmap`
5000000000000005
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
5000000000000005`],

  [UI, bitmap`
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000`]
);

// --- 10x8 BASE MAP ---
setMap(map`
wdwdwdwduu
dwdwdwdwuu
wdwdwdwduu
dwdwdwdwuu
wdwdwdwduu
dwdwdwdwuu
wdwdwdwduu
dwdwdwdwuu`);

// --- GAME STATE ---
let screen = "menu";
let menuIdx = 2;                  // 0=EASY, 1=MED, 2=HARD, 3=PUZZLE
let aiLevel = 2;
let isPuzzleMode = false;
let puzzleIdx = 0;
let puzzleMsg = "";
let hintSq = -1;

let themeIdx = 0;
const THEME_NAMES = ["CYBER", "CRMSN", "GRID"];
let timeOptions = [180, 300, 599, 0];
let timeOptIdx = 1;
let fogMode = false;

let wins = 0;
let losses = 0;

let board = new Array(64);
let curX = 4;
let curY = 6;
let selIdx = -1;
let legalMoves = [];
let turn = 1;
let gameOver = "";
let inCheck = false;
let lastFrom = -1;
let lastTo = -1;
let lastNotation = "----";
let moveNum = 1;
let halfMoves = 0;
let epSquare = -1;
let pTime = 300;
let cTime = 300;

let scansLeft = 3;
let scanCenter = -1;
let scanActive = false;

let fxSq = -1;
let fxStage = 0;
let fireworks = [];
let defeatRow = -1;
let checkBlink = false;
let menuPulse = 0;
let thinkDot = 0;
let aiTimerId = null;
let fxTimerId = null;
let fxTimerId2 = null;
let scanTimerId = null;
let nextPuzTimerId = null;

let wKingMoved = false, wRLeftMoved = false, wRRightMoved = false;
let bKingMoved = false, bRLeftMoved = false, bRRightMoved = false;

let history = [];

// 5 verified Mate-in-1 puzzles: { pieces: [[idx, val], ...], hint: fromSq }
const PUZZLES = [
  { name: "BACK RANK", pieces: [[6,-6],[13,-1],[14,-1],[15,-1],[60,4],[62,6]], hint: 60 },
  { name: "Q+K MATE",  pieces: [[6,-6],[22,6],[30,5]], hint: 30 },
  { name: "SMOTHERED", pieces: [[7,-6],[6,-4],[14,-1],[15,-1],[19,2],[62,6]], hint: 19 },
  { name: "LADDER",    pieces: [[3,-6],[15,4],[48,4],[60,6]], hint: 48 },
  { name: "SCHOLAR",   pieces: [[4,-6],[3,-5],[5,-3],[6,-2],[11,-1],[12,-1],[13,-1],[34,3],[31,5],[60,6]], hint: 31 }
];

const OPENINGS = [
  [12, 28],
  [10, 26],
  [11, 27],
  [12, 20],
  [6, 21]
];

const MAT = [0, 100, 320, 330, 500, 900, 20000];
const MAT_VAL = [0, 1, 3, 3, 5, 9, 0];

const PST_PAWN = [
   0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
   5,  5, 10, 27, 27, 10,  5,  5,
   0,  0,  0, 24, 24,  0,  0,  0,
   5, -5,-10,  0,  0,-10, -5,  5,
   5, 10, 10,-20,-20, 10, 10,  5,
   0,  0,  0,  0,  0,  0,  0,  0
];
const PST_KNIGHT = [
 -50,-40,-30,-30,-30,-30,-40,-50,
 -40,-20,  0,  0,  0,  0,-20,-40,
 -30,  0, 10, 15, 15, 10,  0,-30,
 -30,  5, 15, 22, 22, 15,  5,-30,
 -30,  0, 15, 22, 22, 15,  0,-30,
 -30,  5, 10, 15, 15, 10,  5,-30,
 -40,-20,  0,  5,  5,  0,-20,-40,
 -50,-40,-30,-30,-30,-30,-40,-50
];
const PST_BISHOP = [
 -20,-10,-10,-10,-10,-10,-10,-20,
 -10,  0,  0,  0,  0,  0,  0,-10,
 -10,  0,  5, 10, 10,  5,  0,-10,
 -10,  5,  5, 10, 10,  5,  5,-10,
 -10,  0, 10, 10, 10, 10,  0,-10,
 -10, 10, 10, 10, 10, 10, 10,-10,
 -10,  5,  0,  0,  0,  0,  5,-10,
 -20,-10,-10,-10,-10,-10,-10,-20
];
const PST_ROOK = [
   0,  0,  0,  0,  0,  0,  0,  0,
   5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
   0,  0,  0,  5,  5,  0,  0,  0
];
const PST_QUEEN = [
 -20,-10,-10, -5, -5,-10,-10,-20,
 -10,  0,  0,  0,  0,  0,  0,-10,
 -10,  0,  5,  5,  5,  5,  0,-10,
  -5,  0,  5,  5,  5,  5,  0, -5,
   0,  0,  5,  5,  5,  5,  0, -5,
 -10,  5,  5,  5,  5,  5,  0,-10,
 -10,  0,  5,  0,  0,  0,  0,-10,
 -20,-10,-10, -5, -5,-10,-10,-20
];
const PST_KING = [
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -20,-30,-30,-40,-40,-30,-30,-20,
 -10,-20,-20,-20,-20,-20,-20,-10,
  20, 20,  0,  0,  0,  0, 20, 20,
  20, 30, 10,  0,  0, 10, 30, 20
];

function lightTile() {
  if (themeIdx === 1) return W2;
  if (themeIdx === 2) return W3;
  return W1;
}
function darkTile() {
  if (themeIdx === 1) return D2;
  if (themeIdx === 2) return D3;
  return D1;
}

function sqToAlg(idx) {
  return FILES.charAt(idx & 7) + (8 - (idx >> 3));
}

function clearPendingTimers() {
  try { if (aiTimerId !== null) clearTimeout(aiTimerId); } catch (e) {}
  try { if (fxTimerId !== null) clearTimeout(fxTimerId); } catch (e) {}
  try { if (fxTimerId2 !== null) clearTimeout(fxTimerId2); } catch (e) {}
  try { if (scanTimerId !== null) clearTimeout(scanTimerId); } catch (e) {}
  try { if (nextPuzTimerId !== null) clearTimeout(nextPuzTimerId); } catch (e) {}
  aiTimerId = null; fxTimerId = null; fxTimerId2 = null; scanTimerId = null; nextPuzTimerId = null;
}

function loadPuzzle(idx) {
  clearPendingTimers();
  puzzleIdx = idx % PUZZLES.length;
  const pz = PUZZLES[puzzleIdx];
  board = new Array(64);
  for (let i = 0; i < 64; i++) board[i] = 0;
  for (let i = 0; i < pz.pieces.length; i++) {
    board[pz.pieces[i][0]] = pz.pieces[i][1];
  }
  curX = pz.hint & 7;
  curY = pz.hint >> 3;
  selIdx = -1;
  legalMoves = [];
  turn = 1;
  gameOver = "";
  inCheck = false;
  lastFrom = -1;
  lastTo = -1;
  lastNotation = "M-IN";
  puzzleMsg = "";
  hintSq = -1;
  fxSq = -1;
  fxStage = 0;
  fireworks = [];
  defeatRow = -1;
  wKingMoved = true; wRLeftMoved = true; wRRightMoved = true;
  bKingMoved = true; bRLeftMoved = true; bRRightMoved = true;
  epSquare = -1;
  history = [];
}

function initBoard() {
  clearPendingTimers();
  board = [
    -4,-2,-3,-5,-6,-3,-2,-4,
    -1,-1,-1,-1,-1,-1,-1,-1,
     0, 0, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0, 0, 0, 0,
     1, 1, 1, 1, 1, 1, 1, 1,
     4, 2, 3, 5, 6, 3, 2, 4
  ];
  curX = 4; curY = 6;
  selIdx = -1;
  legalMoves = [];
  turn = 1;
  gameOver = "";
  inCheck = false;
  lastFrom = -1;
  lastTo = -1;
  lastNotation = "----";
  moveNum = 1;
  halfMoves = 0;
  epSquare = -1;
  pTime = timeOptions[timeOptIdx];
  cTime = timeOptions[timeOptIdx];
  scansLeft = 3;
  scanCenter = -1;
  scanActive = false;
  fxSq = -1;
  fxStage = 0;
  fireworks = [];
  defeatRow = -1;
  hintSq = -1;
  puzzleMsg = "";
  thinkDot = 0;
  wKingMoved = false; wRLeftMoved = false; wRRightMoved = false;
  bKingMoved = false; bRLeftMoved = false; bRRightMoved = false;
  history = [];
}

function saveSnapshot() {
  if (history.length > 24) history.shift();
  history.push({
    b: board.slice(),
    lf: lastFrom, lt: lastTo, ln: lastNotation, mn: moveNum, hm: halfMoves, ep: epSquare,
    wk: wKingMoved, wrl: wRLeftMoved, wrr: wRRightMoved,
    bk: bKingMoved, brl: bRLeftMoved, brr: bRRightMoved
  });
}

function undoTurn() {
  if (isPuzzleMode) { loadPuzzle(puzzleIdx); render(); return; }
  if (turn !== 1 || history.length === 0 || gameOver !== "") return;
  const s = history.pop();
  board = s.b;
  lastFrom = s.lf; lastTo = s.lt; lastNotation = s.ln;
  moveNum = s.mn; halfMoves = s.hm; epSquare = s.ep;
  wKingMoved = s.wk; wRLeftMoved = s.wrl; wRRightMoved = s.wrr;
  bKingMoved = s.bk; bRLeftMoved = s.brl; bRRightMoved = s.brr;
  selIdx = -1;
  legalMoves = [];
  turn = 1;
  inCheck = isInCheck(board, 1);
  render();
}

function triggerRadarScan(sq) {
  if (!fogMode || scansLeft <= 0 || scanActive) return;
  scansLeft -= 1;
  scanCenter = sq;
  scanActive = true;
  render();
  try {
    scanTimerId = setTimeout(() => {
      scanActive = false;
      scanCenter = -1;
      if (screen === "play") render();
    }, 2500);
  } catch (e) {
    scanActive = false;
    scanCenter = -1;
  }
}

function triggerFX(sq, isPromo) {
  try { if (fxTimerId !== null) clearTimeout(fxTimerId); } catch (e) {}
  try { if (fxTimerId2 !== null) clearTimeout(fxTimerId2); } catch (e) {}
  fxSq = sq;
  fxStage = isPromo ? 2 : 1;
  render();
  try {
    if (!isPromo) {
      fxTimerId = setTimeout(() => {
        fxStage = 2;
        if (screen === "play") render();
        fxTimerId2 = setTimeout(() => {
          fxStage = 0; fxSq = -1;
          if (screen === "play") render();
        }, 140);
      }, 140);
    } else {
      fxTimerId = setTimeout(() => {
        fxStage = 0; fxSq = -1;
        if (screen === "play") render();
      }, 260);
    }
  } catch (e) {
    fxStage = 0; fxSq = -1;
  }
}

function launchVictoryFireworks() {
  const spots = [18, 21, 35, 38, 27, 28, 19, 44];
  fireworks = [spots[0], spots[1]];
  render();
  try {
    setTimeout(() => { fireworks = [spots[2], spots[3]]; if (screen === "play") render(); }, 220);
    setTimeout(() => { fireworks = [spots[4], spots[5]]; if (screen === "play") render(); }, 440);
    setTimeout(() => { fireworks = [spots[6], spots[7]]; if (screen === "play") render(); }, 660);
    setTimeout(() => { fireworks = []; if (screen === "play") render(); }, 950);
  } catch (e) { fireworks = []; }
}

function launchDefeatWave() {
  defeatRow = 0;
  render();
  try {
    for (let r = 1; r <= 8; r++) {
      ((row) => {
        setTimeout(() => {
          if (screen === "play" && (gameOver === "LOSE" || gameOver === "TIMEL")) {
            defeatRow = row < 8 ? row : -1;
            render();
          }
        }, row * 110);
      })(r);
    }
  } catch (e) { defeatRow = -1; }
}

function formatClock(sec) {
  if (timeOptions[timeOptIdx] === 0) return "----";
  if (sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ":" + (s < 10 ? "0" : "") + s;
}

function materialDiff() {
  let diff = 0;
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (p > 0) diff += MAT_VAL[p];
    else if (p < 0) diff -= MAT_VAL[-p];
  }
  return diff;
}

function evalBarText() {
  const score = -evaluate(board, true);
  if (score >= 450) return ">>>>";
  if (score >= 220) return ">>> ";
  if (score >= 80)  return ">>  ";
  if (score <= -450) return "<<<<";
  if (score <= -220) return "<<< ";
  if (score <= -80)  return "<<  ";
  return "====";
}

function evalBarColor() {
  const score = -evaluate(board, true);
  if (score >= 80) return color`7`;
  if (score <= -80) return color`3`;
  return color`2`;
}

function inBounds(x, y) {
  return x >= 0 && x < 8 && y >= 0 && y < 8;
}

function getPseudoMoves(b, idx, out, includeSpecial) {
  const p = b[idx];
  if (p === 0) return;
  const side = p > 0 ? 1 : -1;
  const type = p > 0 ? p : -p;
  const x = idx & 7;
  const y = idx >> 3;

  if (type === 1) {
    const dir = side === 1 ? -1 : 1;
    const startRow = side === 1 ? 6 : 1;
    const ny = y + dir;
    if (inBounds(x, ny)) {
      const fIdx = (ny << 3) + x;
      if (b[fIdx] === 0) {
        out.push(fIdx);
        const ny2 = y + dir * 2;
        if (y === startRow && b[(ny2 << 3) + x] === 0) out.push((ny2 << 3) + x);
      }
      if (x > 0) {
        const dl = (ny << 3) + x - 1;
        if (b[dl] * side < 0 || (includeSpecial && dl === epSquare)) out.push(dl);
      }
      if (x < 7) {
        const dr = (ny << 3) + x + 1;
        if (b[dr] * side < 0 || (includeSpecial && dr === epSquare)) out.push(dr);
      }
    }
  } else if (type === 2) {
    const d = [-2,-1, -2,1, -1,-2, -1,2, 1,-2, 1,2, 2,-1, 2,1];
    for (let i = 0; i < 16; i += 2) {
      const nx = x + d[i], ny = y + d[i + 1];
      if (inBounds(nx, ny)) {
        const ti = (ny << 3) + nx;
        if (b[ti] * side <= 0) out.push(ti);
      }
    }
  } else if (type === 6) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx, ny = y + dy;
        if (inBounds(nx, ny)) {
          const ti = (ny << 3) + nx;
          if (b[ti] * side <= 0) out.push(ti);
        }
      }
    }
    if (includeSpecial && !isInCheck(b, side)) {
      if (side === 1 && !wKingMoved && idx === 60) {
        if (!wRRightMoved && b[61] === 0 && b[62] === 0 && b[63] === 4 &&
            !isSquareAttacked(b, 61, -1) && !isSquareAttacked(b, 62, -1)) out.push(62);
        if (!wRLeftMoved && b[59] === 0 && b[58] === 0 && b[57] === 0 && b[56] === 4 &&
            !isSquareAttacked(b, 59, -1) && !isSquareAttacked(b, 58, -1)) out.push(58);
      }
      if (side === -1 && !bKingMoved && idx === 4) {
        if (!bRRightMoved && b[5] === 0 && b[6] === 0 && b[7] === -4 &&
            !isSquareAttacked(b, 5, 1) && !isSquareAttacked(b, 6, 1)) out.push(6);
        if (!bRLeftMoved && b[3] === 0 && b[2] === 0 && b[1] === 0 && b[0] === -4 &&
            !isSquareAttacked(b, 3, 1) && !isSquareAttacked(b, 2, 1)) out.push(2);
      }
    }
  } else {
    const dirs = [];
    if (type === 3 || type === 5) dirs.push(-1,-1, 1,-1, -1,1, 1,1);
    if (type === 4 || type === 5) dirs.push(0,-1, 0,1, -1,0, 1,0);
    for (let i = 0; i < dirs.length; i += 2) {
      let nx = x + dirs[i], ny = y + dirs[i + 1];
      while (inBounds(nx, ny)) {
        const ti = (ny << 3) + nx;
        if (b[ti] === 0) out.push(ti);
        else {
          if (b[ti] * side < 0) out.push(ti);
          break;
        }
        nx += dirs[i];
        ny += dirs[i + 1];
      }
    }
  }
}

function findKing(b, side) {
  const target = side * 6;
  for (let i = 0; i < 64; i++) {
    if (b[i] === target) return i;
  }
  return -1;
}

function isSquareAttacked(b, sq, bySide) {
  const x = sq & 7;
  const y = sq >> 3;

  const pRow = bySide === 1 ? y + 1 : y - 1;
  if (inBounds(x - 1, pRow) && b[(pRow << 3) + x - 1] === bySide) return true;
  if (inBounds(x + 1, pRow) && b[(pRow << 3) + x + 1] === bySide) return true;

  const kd = [-2,-1, -2,1, -1,-2, -1,2, 1,-2, 1,2, 2,-1, 2,1];
  for (let i = 0; i < 16; i += 2) {
    const nx = x + kd[i], ny = y + kd[i + 1];
    if (inBounds(nx, ny) && b[(ny << 3) + nx] === bySide * 2) return true;
  }

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx, ny = y + dy;
      if (inBounds(nx, ny) && b[(ny << 3) + nx] === bySide * 6) return true;
    }
  }

  const diag = [-1,-1, 1,-1, -1,1, 1,1];
  for (let i = 0; i < 8; i += 2) {
    let nx = x + diag[i], ny = y + diag[i + 1];
    while (inBounds(nx, ny)) {
      const p = b[(ny << 3) + nx];
      if (p !== 0) {
        if (p === bySide * 3 || p === bySide * 5) return true;
        break;
      }
      nx += diag[i];
      ny += diag[i + 1];
    }
  }

  const str = [0,-1, 0,1, -1,0, 1,0];
  for (let i = 0; i < 8; i += 2) {
    let nx = x + str[i], ny = y + str[i + 1];
    while (inBounds(nx, ny)) {
      const p = b[(ny << 3) + nx];
      if (p !== 0) {
        if (p === bySide * 4 || p === bySide * 5) return true;
        break;
      }
      nx += str[i];
      ny += str[i + 1];
    }
  }

  return false;
}

function isInCheck(b, side) {
  const k = findKing(b, side);
  if (k < 0) return true;
  return isSquareAttacked(b, k, -side);
}

function getLegalMovesFrom(b, idx, includeSpecial) {
  const p = b[idx];
  if (p === 0) return [];
  const side = p > 0 ? 1 : -1;
  const pseudo = [];
  getPseudoMoves(b, idx, pseudo, includeSpecial);
  const legal = [];

  for (let i = 0; i < pseudo.length; i++) {
    const to = pseudo[i];
    const cap = b[to];
    let epCapIdx = -1, epCapPiece = 0;

    if (includeSpecial && (p === 1 || p === -1) && to === epSquare && cap === 0) {
      epCapIdx = p === 1 ? to + 8 : to - 8;
      epCapPiece = b[epCapIdx];
      b[epCapIdx] = 0;
    }

    b[to] = p;
    b[idx] = 0;
    if (!isInCheck(b, side)) legal.push(to);
    b[idx] = p;
    b[to] = cap;
    if (epCapIdx >= 0) b[epCapIdx] = epCapPiece;
  }
  return legal;
}

function getAllLegalMoves(b, side) {
  const moves = [];
  for (let i = 0; i < 64; i++) {
    if (b[i] * side > 0) {
      const pType = b[i] > 0 ? b[i] : -b[i];
      const leg = getLegalMovesFrom(b, i, false);
      for (let j = 0; j < leg.length; j++) {
        const to = leg[j];
        const cap = b[to];
        const capType = cap > 0 ? cap : -cap;
        const order = capType > 0 ? (MAT[capType] * 10 - MAT[pType]) : 0;
        moves.push([i, to, order]);
      }
    }
  }
  moves.sort((a, b) => b[2] - a[2]);
  return moves;
}

function makeMoveSearch(b, from, to) {
  const p = b[from];
  const cap = b[to];
  b[to] = p;
  b[from] = 0;
  const row = to >> 3;
  if (p === 1 && row === 0) b[to] = 5;
  if (p === -1 && row === 7) b[to] = -5;
  return { p, cap };
}

function undoMoveSearch(b, from, to, info) {
  b[from] = info.p;
  b[to] = info.cap;
}

function applyRealMove(from, to) {
  const p = board[from];
  let didCap = board[to] !== 0;
  let didPromo = false;

  if ((p === 1 || p === -1) && to === epSquare && board[to] === 0) {
    const capSq = p === 1 ? to + 8 : to - 8;
    board[capSq] = 0;
    didCap = true;
  }

  board[to] = p;
  board[from] = 0;

  const fRow = from >> 3, tRow = to >> 3;
  if (p === 1 && fRow === 6 && tRow === 4) epSquare = to + 8;
  else if (p === -1 && fRow === 1 && tRow === 3) epSquare = to - 8;
  else epSquare = -1;

  if (didCap || p === 1 || p === -1) halfMoves = 0;
  else halfMoves += 1;

  if (p === 6 && from === 60) {
    wKingMoved = true;
    if (to === 62) { board[61] = 4; board[63] = 0; wRRightMoved = true; }
    if (to === 58) { board[59] = 4; board[56] = 0; wRLeftMoved = true; }
  }
  if (p === -6 && from === 4) {
    bKingMoved = true;
    if (to === 6) { board[5] = -4; board[7] = 0; bRRightMoved = true; }
    if (to === 2) { board[3] = -4; board[0] = 0; bRLeftMoved = true; }
  }
  if (from === 56 || to === 56) wRLeftMoved = true;
  if (from === 63 || to === 63) wRRightMoved = true;
  if (from === 0  || to === 0)  bRLeftMoved = true;
  if (from === 7  || to === 7)  bRRightMoved = true;

  if (p === 1 && tRow === 0) { board[to] = 5; didPromo = true; }
  if (p === -1 && tRow === 7) { board[to] = -5; didPromo = true; }

  lastFrom = from;
  lastTo = to;
  lastNotation = sqToAlg(from) + sqToAlg(to);
  return { cap: didCap, promo: didPromo };
}

function pstScore(t, idx, isAI) {
  const mi = isAI ? (((7 - (idx >> 3)) << 3) + (idx & 7)) : idx;
  if (t === 1) return PST_PAWN[mi];
  if (t === 2) return PST_KNIGHT[mi];
  if (t === 3) return PST_BISHOP[mi];
  if (t === 4) return PST_ROOK[mi];
  if (t === 5) return PST_QUEEN[mi];
  return PST_KING[mi];
}

function evaluate(b, usePST) {
  let score = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (p === 0) continue;
    const isAI = p < 0;
    const t = isAI ? -p : p;
    const val = MAT[t] + (usePST ? pstScore(t, i, isAI) : 0);
    if (isAI) score += val;
    else score -= val;
  }
  return score;
}

function minimax(b, depth, alpha, beta, maximizingAI, usePST) {
  if (depth === 0) return evaluate(b, usePST);
  const side = maximizingAI ? -1 : 1;
  const moves = getAllLegalMoves(b, side);

  if (moves.length === 0) {
    if (isInCheck(b, side)) return maximizingAI ? -15000 - depth : 15000 + depth;
    return 0;
  }

  if (maximizingAI) {
    let best = -99999;
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const info = makeMoveSearch(b, m[0], m[1]);
      const val = minimax(b, depth - 1, alpha, beta, false, usePST);
      undoMoveSearch(b, m[0], m[1], info);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = 99999;
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const info = makeMoveSearch(b, m[0], m[1]);
      const val = minimax(b, depth - 1, alpha, beta, true, usePST);
      undoMoveSearch(b, m[0], m[1], info);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function aiThinkDelay() {
  if (aiLevel === 0) return 800 + Math.floor(Math.random() * 1000);
  if (aiLevel === 1) return 1500 + Math.floor(Math.random() * 1700);
  return 2400 + Math.floor(Math.random() * 1900);
}

function scheduleAIMove() {
  if (gameOver !== "" || screen !== "play") return;
  turn = -1;
  thinkDot = 0;
  render();

  const delay = aiThinkDelay();
  try {
    aiTimerId = setTimeout(() => {
      aiTimerId = null;
      if (screen === "play" && gameOver === "" && turn === -1) doAIMove();
    }, delay);
  } catch (e) {
    doAIMove();
  }
}

function doAIMove() {
  if (gameOver !== "" || screen !== "play") return;

  const moves = getAllLegalMoves(board, -1);
  if (moves.length === 0) {
    gameOver = isInCheck(board, -1) ? "WIN" : "DRAW";
    if (gameOver === "WIN") { wins += 1; launchVictoryFireworks(); }
    turn = 1;
    render();
    return;
  }

  let chosen = null;

  if (moveNum === 1 && aiLevel >= 1) {
    const startIdx = Math.floor(Math.random() * OPENINGS.length);
    for (let k = 0; k < OPENINGS.length; k++) {
      const om = OPENINGS[(startIdx + k) % OPENINGS.length];
      for (let i = 0; i < moves.length; i++) {
        if (moves[i][0] === om[0] && moves[i][1] === om[1]) {
          chosen = moves[i];
          break;
        }
      }
      if (chosen !== null) break;
    }
  }

  if (chosen === null) {
    const depth = aiLevel === 0 ? 0 : 1;
    const usePST = aiLevel === 2;
    let bestScore = -99999;
    let bestMoves = [];

    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const info = makeMoveSearch(board, m[0], m[1]);
      let val = minimax(board, depth, -99999, 99999, false, usePST);
      undoMoveSearch(board, m[0], m[1], info);

      if (aiLevel === 0) val += Math.floor(Math.random() * 140) - 70;

      if (val > bestScore) {
        bestScore = val;
        bestMoves = [m];
      } else if (val === bestScore) {
        bestMoves.push(m);
      }
    }
    chosen = bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  const res = applyRealMove(chosen[0], chosen[1]);
  turn = 1;
  moveNum += 1;
  inCheck = isInCheck(board, 1);

  const playerMoves = getAllLegalMoves(board, 1);
  if (playerMoves.length === 0) {
    gameOver = inCheck ? "LOSE" : "DRAW";
    if (gameOver === "LOSE") { losses += 1; launchDefeatWave(); }
  } else if (halfMoves >= 100) {
    gameOver = "DRAW";
  }

  if (res.cap) triggerFX(chosen[1], false);
  else if (res.promo) triggerFX(chosen[1], true);
  else render();
}

function isInScanArea(idx) {
  if (!scanActive || scanCenter < 0) return false;
  const sx = scanCenter & 7, sy = scanCenter >> 3;
  const x = idx & 7, y = idx >> 3;
  return Math.abs(x - sx) <= 1 && Math.abs(y - sy) <= 1;
}

function computeVisible() {
  const vis = new Array(64);
  for (let i = 0; i < 64; i++) vis[i] = false;
  if (isPuzzleMode || !fogMode || gameOver !== "") {
    for (let i = 0; i < 64; i++) vis[i] = true;
    return vis;
  }
  const tmp = [];
  for (let i = 0; i < 64; i++) {
    if (isInScanArea(i)) vis[i] = true;
    if (board[i] > 0) {
      vis[i] = true;
      tmp.length = 0;
      getPseudoMoves(board, i, tmp, false);
      for (let j = 0; j < tmp.length; j++) vis[tmp[j]] = true;
      if (board[i] === 1) {
        const px = i & 7, py = i >> 3;
        if (py > 0) {
          if (px > 0) vis[((py - 1) << 3) + px - 1] = true;
          if (px < 7) vis[((py - 1) << 3) + px + 1] = true;
        }
      }
    }
  }
  return vis;
}

// --- RENDER ---
function renderMenu() {
  clearText();
  const lt = lightTile();
  const dt = darkTile();
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 10; x++) {
      clearTile(x, y);
      const isAlt = ((x + y + menuPulse) & 1) === 0;
      addSprite(x, y, isAlt ? dt : lt);
      addSprite(x, y, FOG);
    }
  }

  addText("BLINDCROWN", { x: 5, y: 1, color: color`7` });
  addText("W" + wins + " - L" + losses, { x: 6, y: 2, color: color`2` });

  addText((menuIdx === 0 ? "> " : "  ") + "EASY",   { x: 6, y: 4, color: menuIdx === 0 ? color`7` : color`2` });
  addText((menuIdx === 1 ? "> " : "  ") + "MED",    { x: 6, y: 6, color: menuIdx === 1 ? color`7` : color`2` });
  addText((menuIdx === 2 ? "> " : "  ") + "HARD",   { x: 6, y: 8, color: menuIdx === 2 ? color`3` : color`2` });
  addText((menuIdx === 3 ? "> " : "  ") + "PUZZLE", { x: 6, y: 10, color: menuIdx === 3 ? color`7` : color`2` });

  const tLabel = timeOptions[timeOptIdx] === 0 ? "INF" : formatClock(timeOptions[timeOptIdx]);
  addText("TIME:  " + tLabel, { x: 3, y: 12, color: color`7` });
  addText("THEME: " + THEME_NAMES[themeIdx], { x: 3, y: 13, color: themeIdx === 1 ? color`3` : color`7` });
  addText("FOG:   " + (fogMode ? "ON" : "OFF"), { x: 3, y: 14, color: fogMode ? color`5` : color`2` });
  addText("I:PLAY  J:THEME", { x: 2, y: 15, color: color`2` });
}

function render() {
  if (screen === "menu") {
    renderMenu();
    return;
  }

  clearText();
  const vis = computeVisible();
  const kingIdx = inCheck ? findKing(board, turn) : -1;
  const lt = lightTile();
  const dt = darkTile();

  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const idx = (y << 3) + x;
      clearTile(x, y);
      addSprite(x, y, ((x + y) & 1) === 0 ? lt : dt);

      const p = board[idx];
      if (p !== 0) addSprite(x, y, PIECE_KEY["" + p]);
      if (idx === kingIdx && !checkBlink) addSprite(x, y, CHK);
      if (defeatRow === y) addSprite(x, y, CHK);
      if (idx === lastFrom && vis[idx]) addSprite(x, y, LFM);
      if (idx === lastTo && vis[idx]) addSprite(x, y, SEL);
      if (!vis[idx]) addSprite(x, y, FOG);
      if (isInScanArea(idx)) addSprite(x, y, SCN);
      if (idx === hintSq) addSprite(x, y, SCN);
      if (idx === selIdx) addSprite(x, y, SEL);
      if (legalMoves.indexOf(idx) !== -1) addSprite(x, y, MOV);
      if (fxStage === 1 && idx === fxSq && vis[idx]) addSprite(x, y, CAP);
      if (fxStage === 2 && idx === fxSq && vis[idx]) addSprite(x, y, SPK);
      if (fireworks.indexOf(idx) !== -1) addSprite(x, y, SPK);
      if (x === curX && y === curY) addSprite(x, y, CUR);
    }
  }
  for (let y = 0; y < 8; y++) {
    clearTile(8, y); clearTile(9, y);
    addSprite(8, y, UI); addSprite(9, y, UI);
  }

  // Right sidebar HUD
  if (isPuzzleMode) {
    addText("PUZ", { x: 16, y: 1, color: color`7` });
    addText((puzzleIdx + 1) + "/" + PUZZLES.length, { x: 16, y: 2, color: color`2` });
    addText("MATE", { x: 16, y: 5, color: color`3` });
    addText("IN 1", { x: 16, y: 6, color: color`3` });
    if (puzzleMsg === "OK") {
      addText("YES!", { x: 16, y: 9, color: color`7` });
    } else if (puzzleMsg === "NO") {
      addText("NOPE", { x: 16, y: 9, color: color`3` });
    }
    addText("L:HN", { x: 16, y: 13, color: color`7` });
    addText("J:RS", { x: 16, y: 14, color: color`2` });
    addText("K:MN", { x: 16, y: 15, color: color`2` });
    if (puzzleMsg === "OK") addText("SOLVED! " + PUZZLES[puzzleIdx].name, { x: 0, y: 7, color: color`7` });
    if (puzzleMsg === "NO") addText("WRONG! TRY AGAIN", { x: 1, y: 7, color: color`3` });
    return;
  }

  const cLow = timeOptions[timeOptIdx] > 0 && cTime < 30;
  const pLow = timeOptions[timeOptIdx] > 0 && pTime < 30;

  addText("CPU", { x: 16, y: 0, color: color`3` });
  addText(formatClock(cTime), {
    x: 16, y: 1,
    color: cLow ? color`3` : ((turn === -1 && gameOver === "") ? color`3` : color`2`)
  });

  if (turn === -1 && gameOver === "") {
    const dots = thinkDot === 0 ? ".  " : (thinkDot === 1 ? ".. " : "...");
    addText(dots, { x: 16, y: 2, color: color`3` });
  } else {
    addText(lastNotation, { x: 16, y: 2, color: color`5` });
  }

  addText(evalBarText(), { x: 16, y: 4, color: evalBarColor() });
  const diff = materialDiff();
  const diffStr = diff > 0 ? ("+" + diff) : (diff < 0 ? ("" + diff) : " 0");
  addText(diffStr, { x: 16, y: 5, color: diff > 0 ? color`7` : (diff < 0 ? color`3` : color`2`) });
  addText("M" + moveNum, { x: 16, y: 6, color: color`2` });

  if (gameOver === "WIN" || gameOver === "TIMEW") {
    addText("YOU", { x: 16, y: 8, color: color`7` });
    addText("WIN!", { x: 16, y: 9, color: color`7` });
  } else if (gameOver === "LOSE" || gameOver === "TIMEL") {
    addText("CPU", { x: 16, y: 8, color: color`3` });
    addText("WIN!", { x: 16, y: 9, color: color`3` });
  } else if (gameOver === "DRAW") {
    addText("DRAW", { x: 16, y: 8, color: color`2` });
  } else if (inCheck) {
    addText("CHK!", { x: 16, y: 8, color: color`3` });
  } else {
    addText(turn === 1 ? "YOU" : "CPU", { x: 16, y: 8, color: turn === 1 ? color`7` : color`3` });
  }

  if (fogMode) {
    addText("SC:" + scansLeft, { x: 16, y: 10, color: scansLeft > 0 ? color`7` : color`3` });
  } else {
    const lvlTxt = aiLevel === 0 ? "EASY" : (aiLevel === 1 ? "MED" : "HARD");
    addText(lvlTxt, { x: 16, y: 10, color: aiLevel === 2 ? color`3` : color`7` });
  }

  addText("YOU", { x: 16, y: 13, color: color`7` });
  addText(formatClock(pTime), {
    x: 16, y: 14,
    color: pLow ? color`3` : ((turn === 1 && gameOver === "") ? color`7` : color`2`)
  });
  addText("K:MN", { x: 16, y: 15, color: color`2` });

  if (gameOver === "WIN")   addText("CHECKMATE! YOU WIN", { x: 0, y: 7, color: color`7` });
  if (gameOver === "LOSE")  addText("CHECKMATE! CPU WIN", { x: 0, y: 7, color: color`3` });
  if (gameOver === "TIMEW") addText("CPU TIME OUT! WIN!", { x: 0, y: 7, color: color`7` });
  if (gameOver === "TIMEL") addText("TIME OUT! YOU LOSE", { x: 0, y: 7, color: color`3` });
  if (gameOver === "DRAW")  addText("STALEMATE - DRAW!",  { x: 0, y: 7, color: color`2` });
}

// --- MAIN CLOCK & MENU PULSE (1s tick) ---
try {
  setInterval(() => {
    menuPulse = (menuPulse + 1) & 1;
    if (screen === "menu") {
      render();
      return;
    }
    if (isPuzzleMode || gameOver !== "") return;

    checkBlink = !checkBlink;
    thinkDot = (thinkDot + 1) % 3;

    if (timeOptions[timeOptIdx] > 0) {
      if (turn === 1) {
        pTime -= 1;
        if (pTime <= 0) {
          pTime = 0; gameOver = "TIMEL"; losses += 1; clearPendingTimers(); launchDefeatWave();
        }
      } else {
        cTime -= 1;
        if (cTime <= 0) {
          cTime = 0; gameOver = "TIMEW"; wins += 1; clearPendingTimers(); launchVictoryFireworks();
        }
      }
    }
    render();
  }, 1000);
} catch (e) {}

// --- CONTROLS ---
function moveCursor(dx, dy) {
  const nx = curX + dx;
  const ny = curY + dy;
  if (inBounds(nx, ny)) {
    curX = nx; curY = ny; render();
  }
}

onInput("w", () => {
  if (screen === "menu") { menuIdx = (menuIdx + 3) % 4; render(); return; }
  moveCursor(0, -1);
});

onInput("s", () => {
  if (screen === "menu") { menuIdx = (menuIdx + 1) % 4; render(); return; }
  moveCursor(0, 1);
});

onInput("a", () => {
  if (screen === "menu") {
    timeOptIdx = (timeOptIdx + timeOptions.length - 1) % timeOptions.length;
    render(); return;
  }
  moveCursor(-1, 0);
});

onInput("d", () => {
  if (screen === "menu") {
    timeOptIdx = (timeOptIdx + 1) % timeOptions.length;
    render(); return;
  }
  moveCursor(1, 0);
});

onInput("i", () => {
  if (screen === "menu") {
    if (menuIdx === 3) {
      isPuzzleMode = true;
      loadPuzzle(0);
    } else {
      isPuzzleMode = false;
      aiLevel = menuIdx;
      initBoard();
    }
    screen = "play";
    render();
    return;
  }
  if (turn !== 1 || gameOver !== "") return;

  const idx = (curY << 3) + curX;

  if (selIdx >= 0 && legalMoves.indexOf(idx) !== -1) {
    if (isPuzzleMode) {
      const from = selIdx;
      const res = applyRealMove(from, idx);
      selIdx = -1;
      legalMoves = [];
      hintSq = -1;
      inCheck = isInCheck(board, -1);
      const cpuMoves = getAllLegalMoves(board, -1);

      if (inCheck && cpuMoves.length === 0) {
        puzzleMsg = "OK";
        launchVictoryFireworks();
        nextPuzTimerId = setTimeout(() => {
          if (screen === "play" && isPuzzleMode) {
            loadPuzzle(puzzleIdx + 1);
            render();
          }
        }, 1200);
      } else {
        puzzleMsg = "NO";
        if (res.cap) triggerFX(idx, false);
        else render();
        nextPuzTimerId = setTimeout(() => {
          if (screen === "play" && isPuzzleMode) {
            loadPuzzle(puzzleIdx);
            render();
          }
        }, 900);
      }
      return;
    }

    saveSnapshot();
    const res = applyRealMove(selIdx, idx);
    selIdx = -1;
    legalMoves = [];
    inCheck = isInCheck(board, -1);

    const cpuMoves = getAllLegalMoves(board, -1);
    if (cpuMoves.length === 0) {
      gameOver = inCheck ? "WIN" : "DRAW";
      if (gameOver === "WIN") { wins += 1; launchVictoryFireworks(); }
      turn = 1;
      if (res.cap) triggerFX(idx, false);
      else if (res.promo) triggerFX(idx, true);
      else render();
      return;
    }

    if (res.cap) triggerFX(idx, false);
    else if (res.promo) triggerFX(idx, true);

    scheduleAIMove();
    return;
  }

  if (board[idx] > 0) {
    selIdx = idx;
    legalMoves = getLegalMovesFrom(board, idx, true);
    render();
  } else if (!isPuzzleMode && fogMode && selIdx === -1 && scansLeft > 0) {
    triggerRadarScan(idx);
  } else {
    selIdx = -1;
    legalMoves = [];
    render();
  }
});

onInput("j", () => {
  if (screen === "menu") {
    themeIdx = (themeIdx + 1) % THEME_NAMES.length;
    render();
    return;
  }
  if (selIdx >= 0) {
    selIdx = -1;
    legalMoves = [];
    render();
  } else {
    undoTurn();
  }
});

onInput("k", () => {
  if (screen === "play") {
    clearPendingTimers();
    screen = "menu";
    render();
  }
});

onInput("l", () => {
  if (screen === "play" && isPuzzleMode) {
    hintSq = PUZZLES[puzzleIdx].hint;
    render();
    return;
  }
  fogMode = !fogMode;
  render();
});

initBoard();
render();