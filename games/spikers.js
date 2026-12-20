/*
@title: spikers
@description: Escape the spiky dungeon! Grab the key, dodge spikes and skeletons, and reach the door. 5 levels.
@author: Abdulla
@tags: ['puzzle', 'dungeon']
@addedOn: 2026-12-20
*/

// ================= CONTROLS =================
// W A S D = move | J = restart level | K = start / retry

// ================= NAMES =================
const player = "p"
const ghost = "e"       // skeleton: left-right patrol
const bat = "E"         // bat: up-down patrol
const gem = "g"
const keyItem = "k"
const spike = "s"       // always-up spike (deadly)
const spikeUp = "c"     // pulsing spike: UP (deadly)
const spikeWarn = "b"   // pulsing spike: WARNING (yellow, still safe)
const spikeDown = "a"   // pulsing spike: DOWN (safe)
const doorOpen = "o"
const doorShut = "d"
const wall = "w"
const hud = "h"
const floor = "f"

const TOTAL_GEMS = 7    // saare levels ke gems ka total

// Legend: jo pehle hai wo upar draw hota hai
setLegend(
  [ player, bitmap`
................
.....000000.....
....01111110....
...0111111110...
...0100000010...
...0102002010...
...0100000010...
....01111110....
..00777777770...
..077777777770..
..0777CCCC7770..
..077777777770..
...0777007770...
...0LL0..0LL0...
...0000..0000...
................` ],
  [ ghost, bitmap`
................
.....222222.....
....22222222....
....20022002....
....20322302....
....22222222....
.....202020.....
......2222......
....22222222....
....2L2222L2....
....22L22L22....
....2L2222L2....
.....222222.....
.....22..22.....
.....22..22.....
....222..222....` ],
  [ bat, bitmap`
................
................
.3............3.
.33....LL....33.
.333..LLLL..333.
.3333LLLLLL3333.
.33333L22L33333.
..3333LLLL3333..
...333.LL.333...
....3..LL..3....
................
................
................
................
................
................` ],
  [ gem, bitmap`
................
................
................
.......88.......
......8888......
.....882288.....
....88822888....
...8888888888...
...8888888888...
....88888888....
.....888888.....
......8888......
.......88.......
................
................
................` ],
  [ keyItem, bitmap`
................
................
.....DDDD.......
....DD..DD......
....D....D......
....DD..DD......
.....DDDD.......
......DD........
......DD........
......DDDD......
......DD........
......DDD.......
......DD........
................
................
................` ],
  [ spike, bitmap`
................
................
................
................
..33...33...33..
..33...33...33..
.L22L.L22L.L22L.
.L22L.L22L.L22L.
.L22L.L22L.L22L.
.L22L.L22L.L22L.
.L22L.L22L.L22L.
LLLLLLLLLLLLLLLL
................
................
................
................` ],
  [ spikeUp, bitmap`
................
................
................
................
..33...33...33..
..33...33...33..
.L22L.L22L.L22L.
.L22L.L22L.L22L.
.L22L.L22L.L22L.
.L22L.L22L.L22L.
.L22L.L22L.L22L.
LLLLLLLLLLLLLLLL
................
................
................
................` ],
  [ spikeWarn, bitmap`
................
................
................
................
................
................
................
................
................
..DD...DD...DD..
..DD...DD...DD..
LLLLLLLLLLLLLLLL
................
................
................
................` ],
  [ spikeDown, bitmap`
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
..LL...LL...LL..
LLLLLLLLLLLLLLLL
................
................
................
................` ],
  [ doorOpen, bitmap`
LLLLLLLLLLLLLLLL
L00000000000000L
L08888888888880L
L08888888888880L
L08882222228880L
L08822222222880L
L08822222222880L
L08822222222880L
L08822222222880L
L08822222222880L
L08822222222880L
L08822222222880L
L08888888888880L
L08888888888880L
L00000000000000L
LLLLLLLLLLLLLLLL` ],
  [ doorShut, bitmap`
LLLLLLLLLLLLLLLL
L00000000000000L
L0CCCCC00CCCCC0L
L0CCCCC00CCCCC0L
L0CCCCC00CCCCC0L
L0CCCCC00CCCCC0L
L0CCCCC00CCCCC0L
L0CCCCCDDCCCCC0L
L0CCCCCDDCCCCC0L
L0CCCCC00CCCCC0L
L0CCCCC00CCCCC0L
L0CCCCC00CCCCC0L
L0CCCCC00CCCCC0L
L0CCCCC00CCCCC0L
L00000000000000L
LLLLLLLLLLLLLLLL` ],
  [ wall, bitmap`
0000000000000000
1111111011111110
1111111011111110
LLLLLLL0LLLLLLL0
0000000000000000
1110111111101111
1110111111101111
LLL0LLLLLLL0LLLL
0000000000000000
1111111011111110
1111111011111110
LLLLLLL0LLLLLLL0
0000000000000000
1110111111101111
1110111111101111
LLL0LLLLLLL0LLLL` ],
  [ hud, bitmap`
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
0000000000000000` ],
  [ floor, bitmap`
0000000000000000
0000000000000000
0000000000000000
0000000L00000000
0000000000000000
0000000000000000
0000000000000000
0000000000000L00
0000000000000000
0000000000000000
0000L00000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000` ]
)

setBackground(floor)
setSolids([wall, hud, doorShut])
setPushables({ [player]: [] })

// ================= SOUNDS =================
const gemTune = tune`
80: C5~80,
80: E5~80,
80: G5~80`
const keyTune = tune`
120: G4~120,
120: B4~120,
240: D5~240`
const doorTune = tune`
100: C5~100,
100: E5~100,
100: G5~100,
300: C6~300`
const hitTune = tune`
80: E3^80,
80: C3^80,
160: A2^160`
const overTune = tune`
200: G3^200,
200: E3^200,
400: C3^400`
const winTune = tune`
120: C5~120,
120: E5~120,
120: G5~120,
120: C6~120,
120: G5~120,
360: C6~360`

// ================= MAPS =================
// w wall | p player | s spike | a pulsing spike | k key | d door
// g gem | e skeleton (left-right) | E bat (up-down) | h HUD bar
const levels = [
  // LEVEL 1: spikes, key, door
  map`
wwwwwwwwww
wp...s...w
w.ww.s.w.w
w.g..s.wkw
w.ww...w.w
w....s.wdw
w........w
hhhhhhhhhh`,
  // LEVEL 2: pulsing spikes - timing!
  map`
wwwwwwwwww
wp.ww....w
w..ww.k..w
w..ww....w
w..aa....w
w..ww..wdw
w.gww..g.w
hhhhhhhhhh`,
  // LEVEL 3: skeleton patrol + spikes
  map`
wwwwwwwwww
wp.....g.w
w.wwwwwwww
w...e...kw
w..s..s..w
wwwwwwwwdw
wwwwwwwwww
hhhhhhhhhh`,
  // LEVEL 4: pulsing corridor + skeleton hall
  map`
wwwwwwwwww
wp.aaa..kw
wwwwwwww.w
w.g.e....w
w...s..s.w
w.wwwwwwww
w..aa...dw
hhhhhhhhhh`,
  // LEVEL 5: final dungeon
  map`
wwwwwwwwww
wp.a..s.kw
w.ww.ww..w
w..e.....w
w.s..a.sEw
w.gww....w
wd.aa..sgw
hhhhhhhhhh`
]

const titleMap = map`
wwwwwwwwww
w........w
w........w
w........w
w........w
w.p......w
wsasasasaw
hhhhhhhhhh`

// ================= GAME STATE =================
let state = "title"   // title | play | over | win
let level = 0
let lives = 3
let score = 0
let gemsHere = 0      // is level me uthaye gems
let hasKey = false
let tickCount = 0
let enemies = []

// ================= HELPERS =================
function drawHud(msg) {
  clearText()
  addText("LV" + (level + 1), { x: 1, y: 14, color: color`2` })
  addText("HP:" + lives, { x: 7, y: 14, color: color`3` })
  addText("GEM:" + score, { x: 12, y: 14, color: color`2` })
  addText(msg || (hasKey ? "KEY OK - GO TO DOOR" : "FIND THE KEY"), { x: 1, y: 15, color: color`2` })
}

function flash(msg) {
  drawHud(msg)
  setTimeout(() => {
    if (state === "play") drawHud()
  }, 1100)
}

function loadLevel(msg) {
  setMap(levels[level])
  hasKey = false
  gemsHere = 0
  tickCount = 0
  enemies = []
  getAll(ghost).forEach(s => enemies.push({ s: s, dx: 1, dy: 0 }))
  getAll(bat).forEach(s => enemies.push({ s: s, dx: 0, dy: -1 }))
  if (msg) flash(msg)
  else drawHud()
}

function showScreen(kind) {
  state = kind
  setMap(titleMap)
  tickCount = 0
  clearText()
  if (kind === "title") {
    addText("SPIKERS", { x: 6, y: 2, color: color`3` })
    addText("escape the dungeon", { x: 1, y: 4, color: color`2` })
    addText("WASD to move", { x: 4, y: 6, color: color`2` })
    addText("press K to start", { x: 2, y: 8, color: color`2` })
  } else if (kind === "over") {
    addText("GAME OVER", { x: 5, y: 3, color: color`3` })
    addText("gems: " + score + "/" + TOTAL_GEMS, { x: 5, y: 5, color: color`2` })
    addText("press K to retry", { x: 2, y: 8, color: color`2` })
  } else {
    addText("YOU ESCAPED!", { x: 4, y: 3, color: color`2` })
    addText("gems: " + score + "/" + TOTAL_GEMS, { x: 5, y: 5, color: color`2` })
    addText(score >= TOTAL_GEMS ? "PERFECT RUN!" : "can you get all?", { x: 4, y: 6, color: color`3` })
    addText("press K to replay", { x: 1, y: 8, color: color`2` })
  }
}

function startGame() {
  level = 0
  lives = 3
  score = 0
  state = "play"
  loadLevel("LEVEL 1")
}

function nextLevel() {
  level += 1
  if (level >= levels.length) {
    playTune(winTune)
    showScreen("win")
  } else {
    playTune(doorTune)
    loadLevel("LEVEL " + (level + 1))
  }
}

function hurt() {
  playTune(hitTune)
  lives -= 1
  score -= gemsHere
  if (lives <= 0) {
    playTune(overTune)
    showScreen("over")
    return
  }
  loadLevel("OUCH! Try again")
}

function checkDanger() {
  if (state !== "play") return false
  const p = getFirst(player)
  if (!p) return false
  const deadly = getTile(p.x, p.y).some(s =>
    s.type === spike || s.type === spikeUp || s.type === ghost || s.type === bat)
  if (deadly) {
    hurt()
    return true
  }
  return false
}

function openDoors() {
  getAll(doorShut).forEach(s => {
    const x = s.x
    const y = s.y
    s.remove()
    addSprite(x, y, doorOpen)
  })
}

// ----- pulsing spikes -----
function swapSpikes(from, to) {
  getAll(from).forEach(s => {
    const x = s.x
    const y = s.y
    s.remove()
    addSprite(x, y, to)
  })
}

function pulse() {
  const phase = tickCount % 6
  if (phase === 0) swapSpikes(spikeUp, spikeDown)
  else if (phase === 3) swapSpikes(spikeDown, spikeWarn)
  else if (phase === 4) swapSpikes(spikeWarn, spikeUp)
}

// ----- enemies -----
function blocked(x, y) {
  if (x < 0 || y < 0 || x >= width() || y >= height()) return true
  return getTile(x, y).some(s =>
    s.type === wall || s.type === hud || s.type === doorShut || s.type === doorOpen)
}

function moveEnemies() {
  enemies.forEach(e => {
    if (blocked(e.s.x + e.dx, e.s.y + e.dy)) {
      e.dx = -e.dx
      e.dy = -e.dy
    }
    if (!blocked(e.s.x + e.dx, e.s.y + e.dy)) {
      e.s.x += e.dx
      e.s.y += e.dy
    }
  })
}

// ================= GAME LOOP =================
setInterval(() => {
  tickCount += 1
  pulse()
  if (state !== "play") return
  if (tickCount % 2 === 0) moveEnemies()
  checkDanger()
}, 400)

// ================= INPUT =================
// player ke liye solid check (wall, HUD bar, band door)
function solidAt(x, y) {
  if (x < 0 || y < 0 || x >= width() || y >= height()) return true
  return getTile(x, y).some(s =>
    s.type === wall || s.type === hud || s.type === doorShut)
}

function move(dx, dy) {
  if (state !== "play") return
  const p = getFirst(player)
  if (!p) return
  if (solidAt(p.x + dx, p.y + dy)) return
  p.x += dx
  p.y += dy
}

onInput("w", () => move(0, -1))
onInput("s", () => move(0, 1))
onInput("a", () => move(-1, 0))
onInput("d", () => move(1, 0))

onInput("k", () => {
  if (state !== "play") startGame()
})

onInput("j", () => {
  if (state === "play") {
    score -= gemsHere
    loadLevel("RESTART")
  }
})

afterInput(() => {
  if (state !== "play") return
  if (checkDanger()) return
  const p = getFirst(player)
  if (!p) return
  let reached = false
  getTile(p.x, p.y).slice().forEach(s => {
    if (s.type === gem) {
      s.remove()
      score += 1
      gemsHere += 1
      playTune(gemTune)
      drawHud()
    } else if (s.type === keyItem) {
      s.remove()
      hasKey = true
      openDoors()
      playTune(keyTune)
      flash("DOOR UNLOCKED!")
    } else if (s.type === doorOpen) {
      reached = true
    }
  })
  if (reached) nextLevel()
})

// ================= START =================
showScreen("title")
