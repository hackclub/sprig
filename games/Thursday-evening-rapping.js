const bg = "_"
const flashT = "x"
const types = ["l", "d", "u", "r"]
const oppTypes = ["L", "D", "U", "R"]
const laneX = { l: 6, d: 7, u: 8, r: 9 }
const oppX = { l: 0, d: 1, u: 2, r: 3 }
const oppOf = { l: "L", d: "D", u: "U", r: "R" }
const BF = { idle: "p", sing: "P", icon: "o" }
const enemies = [
  { n: "Sunny", idle: "a", sing: "A", icon: "s" },
  { n: "Neon", idle: "b", sing: "B", icon: "t" },
  { n: "Ghoul", idle: "c", sing: "C", icon: "y" },
  { n: "Bruno", idle: "e", sing: "E", icon: "z" }
]

setLegend(
  [bg, bitmap`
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
  [flashT, bitmap`
................
......2222......
....22222222....
...2222222222...
..222222222222..
.22222222222222.
.22222222222222.
.22222222222222.
.22222222222222.
.22222222222222.
.22222222222222.
..222222222222..
...2222222222...
....22222222....
......2222......
................`],
  ["j", bitmap`
................
................
.......2........
......22........
.....2.2........
....2..2........
...22222222222..
..2..........2..
..2..........2..
...22222222222..
....2..2........
.....2.2........
......22........
.......2........
................
................`],
  ["k", bitmap`
................
................
................
.....222222.....
.....2....2.....
.....2....2.....
.....2....2.....
.....2....2.....
.....2....2.....
..2222....2222..
...2........2...
....2......2....
.....2....2.....
......2..2......
.......22.......
................`],
  ["m", bitmap`
................
.......22.......
......2..2......
.....2....2.....
....2......2....
...2........2...
..2222....2222..
.....2....2.....
.....2....2.....
.....2....2.....
.....2....2.....
.....2....2.....
.....222222.....
................
................
................`],
  ["n", bitmap`
................
................
........2.......
........22......
........2.2.....
........2..2....
..22222222222...
..2..........2..
..2..........2..
..22222222222...
........2..2....
........2.2.....
........22......
........2.......
................
................`],
  ["l", bitmap`
................
................
.......7........
......77........
.....777........
....7777........
...77777777777..
..777777777777..
..777777777777..
...77777777777..
....7777........
.....777........
......77........
.......7........
................
................`],
  ["d", bitmap`
................
................
................
.....555555.....
.....555555.....
.....555555.....
.....555555.....
.....555555.....
.....555555.....
..555555555555..
...5555555555...
....55555555....
.....555555.....
......5555......
.......55.......
................`],
  ["u", bitmap`
................
.......33.......
......3333......
.....333333.....
....33333333....
...3333333333...
..333333333333..
.....333333.....
.....333333.....
.....333333.....
.....333333.....
.....333333.....
.....333333.....
................
................
................`],
  ["r", bitmap`
................
................
........6.......
........66......
........666.....
........6666....
..66666666666...
..666666666666..
..666666666666..
..66666666666...
........6666....
........666.....
........66......
........6.......
................
................`],
  ["L", bitmap`
................
................
.......L........
......LL........
.....LLL........
....LLLL........
...LLLLLLLLLLL..
..LLLLLLLLLLLL..
..LLLLLLLLLLLL..
...LLLLLLLLLLL..
....LLLL........
.....LLL........
......LL........
.......L........
................
................`],
  ["D", bitmap`
................
................
................
.....LLLLLL.....
.....LLLLLL.....
.....LLLLLL.....
.....LLLLLL.....
.....LLLLLL.....
.....LLLLLL.....
..LLLLLLLLLLLL..
...LLLLLLLLLL...
....LLLLLLLL....
.....LLLLLL.....
......LLLL......
.......LL.......
................`],
  ["U", bitmap`
................
.......LL.......
......LLLL......
.....LLLLLL.....
....LLLLLLLL....
...LLLLLLLLLL...
..LLLLLLLLLLLL..
.....LLLLLL.....
.....LLLLLL.....
.....LLLLLL.....
.....LLLLLL.....
.....LLLLLL.....
.....LLLLLL.....
................
................
................`],
  ["R", bitmap`
................
................
........L.......
........LL......
........LLL.....
........LLLL....
..LLLLLLLLLLL...
..LLLLLLLLLLLL..
..LLLLLLLLLLLL..
..LLLLLLLLLLL...
........LLLL....
........LLL.....
........LL......
........L.......
................
................`],
  ["p", bitmap`
................
.....777777.....
....77777777....
...7777777777...
....22222222....
....20222022....
....22222222....
.....222222.....
....33333333....
...3333333333...
...3333333333...
..233333333332..
....33333333....
....11....11....
....11....11....
...222....222...`],
  ["P", bitmap`
................
.....777777.....
....77777777.LL.
...7777777777LL.
....22222222.22.
....20222022.22.
....22222222.33.
.....200002..33.
....33333333.33.
...333333333333.
...3333333333...
..23333333333...
....33333333....
....11....11....
....11....11....
...222....222...`],
  ["a", bitmap`
....6..66..6....
....66666666....
...6666666666...
....22222222....
....20222022....
....22222222....
.....222222.....
....55555555....
...5555555555...
...5555555555...
..255555555552..
....55555555....
....55555555....
....11....11....
....11....11....
...222....222...`],
  ["A", bitmap`
....6..66..6....
....66666666....
...6666666666...
..2.22222222.2..
..2.20222022.2..
..5.22222222.5..
..5..200002..5..
..555555555555..
...5555555555...
...5555555555...
....55555555....
....55555555....
....55555555....
....11....11....
....11....11....
...222....222...`],
  ["b", bitmap`
.....777777.....
....77777777....
..L.77777777.L..
..LL77777777LL..
..LL22222222LL..
..LL00000000LL..
..LL22222222LL..
.....222222.....
....11111111....
...1111771111...
...1111771111...
..211117711112..
....11111111....
....11....11....
....11....11....
...LLL....LLL...`],
  ["B", bitmap`
.....777777.....
....77777777....
..L.77777777.L..
..LL77777777LL..
..LL22222222LL..
..LL00000000LL..
..LL22222222LL..
.....200002.....
....11111111.2..
...1111771111.1.
...1111771111.1.
..21111771111...
....11111111....
....11....11....
....11....11....
...LLL....LLL...`],
  ["c", bitmap`
......2222......
....22222222....
...2222222222...
..222222222222..
..220022002222..
..220022002222..
..222222222222..
..222222222222..
..222222222222..
..222222222222..
..222222222222..
..222222222222..
..222222222222..
..22.22.22.22...
..2..22..22..2..
................`],
  ["C", bitmap`
......2222......
....22222222....
...2222222222...
..222222222222..
..220022002222..
..220022002222..
..222200002222..
..222200002222..
..222222222222..
.222222222222222
..222222222222..
..222222222222..
..222222222222..
..22.22.22.22...
..2..22..22..2..
................`],
  ["e", bitmap`
.....222222.....
....22222222....
....33333333....
....22222222....
....20222022....
....22222222....
.....222222.....
....22222222....
..332222222233..
..332222222233..
....22222222....
....77777777....
....77777777....
....22....22....
....22....22....
...333....333...`],
  ["E", bitmap`
.....222222.....
....22222222....
....33333333....
..33.22222222.33
..33.20222022.33
..33.22222222.33
.....200002.....
....22222222....
....22222222....
....22222222....
....22222222....
....77777777....
....77777777....
....22....22....
....22....22....
...333....333...`],
  ["o", bitmap`
................
...7777777777...
..777777777777..
..777777777777..
..222222222222..
..222022220222..
..222222222222..
..222222222222..
..222200002222..
..222222222222..
...2222222222...
....22222222....
................
................
................
................`],
  ["s", bitmap`
................
...6.6.66.6.6...
..666666666666..
..666666666666..
..222222222222..
..222022220222..
..222222222222..
..222222222222..
..222200002222..
..222222222222..
...2222222222...
....22222222....
................
................
................
................`],
  ["t", bitmap`
................
...7777777777...
..LL77777777LL..
..LL77777777LL..
..LL22222222LL..
..LL00000000LL..
..LL22222222LL..
..222222222222..
..222200002222..
..222222222222..
...2222222222...
....22222222....
................
................
................
................`],
  ["y", bitmap`
................
....22222222....
...2222222222...
..222222222222..
..220022002222..
..220022002222..
..222222222222..
..222200002222..
..222222222222..
..22.22.22.22...
................
................
................
................
................
................`],
  ["z", bitmap`
................
....22222222....
..222222222222..
..333333333333..
..222222222222..
..222022220222..
..222222222222..
..222200002222..
..222222222222..
...2222222222...
....22222222....
................
................
................
................
................`],
  ["w", bitmap`
................
................
................
................
2222222222222222
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
2222222222222222
................
................
................
................`],
  ["v", bitmap`
................
................
................
................
2222222222222222
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
2222222222222222
................
................
................
................`]
)

setBackground(bg)

const blankMap = map`
..........
..........
..........
..........
..........
..........
..........
..........`

const playMap = map`
..........
..........
..........
..........
..........
jkmn..jkmn
..........
..........`

const tuneSunny = tune`
180: C3/170 + E5^170,
180: G5^170 + C7^30,
180: G3/170 + C6^170,
180: G5^170 + C7^30,
180: A2/170 + E5^170,
180: A5^170 + C7^30,
180: E3/170 + C6^170,
180: A5^170 + C7^30,
180: F2/170 + F5^170,
180: A5^170 + C7^30,
180: C3/170 + C6^170,
180: A5^170 + C7^30,
180: G2/170 + D5^170,
180: G5^170 + C7^30,
180: D3/170 + B5^170,
180: G5^170 + C7^30,
180: C3/170 + G5^170,
180: E5^170 + C7^30,
180: G3/170 + G5^170,
180: C6^170 + C7^30,
180: A2/170 + A5^170,
180: E5^170 + C7^30,
180: E3/170 + A5^170,
180: C6^170 + C7^30,
180: F2/170 + A5^170,
180: F5^170 + C7^30,
180: C3/170 + A5^170,
180: C6^170 + C7^30,
180: G2/170 + B5^170,
180: D5^170 + C7^30,
180: D3/170 + G5^170,
180: B5^170 + C7^30,`

const tuneNeon = tune`
180: A2/120 + E5^150,
180: A2/120 + A5^150 + C7^30,
180: A3/120 + C6^150,
180: A2/120 + E6^150 + C7^30,
180: F2/120 + F5^150,
180: F2/120 + A5^150 + C7^30,
180: F3/120 + C6^150,
180: F2/120 + F6^150 + C7^30,
180: C3/120 + E5^150,
180: C3/120 + G5^150 + C7^30,
180: C4/120 + C6^150,
180: C3/120 + E6^150 + C7^30,
180: G2/120 + D5^150,
180: G2/120 + G5^150 + C7^30,
180: G3/120 + B5^150,
180: G2/120 + D6^150 + C7^30,
180: A2/120 + E6^150,
180: A2/120 + C6^150 + C7^30,
180: A3/120 + A5^150,
180: A2/120 + C6^150 + C7^30,
180: F2/120 + F6^150,
180: F2/120 + C6^150 + C7^30,
180: F3/120 + A5^150,
180: F2/120 + C6^150 + C7^30,
180: C3/120 + E6^150,
180: C3/120 + C6^150 + C7^30,
180: C4/120 + G5^150,
180: C3/120 + C6^150 + C7^30,
180: G2/120 + D6^150,
180: G2/120 + B5^150 + C7^30,
180: G3/120 + G5^150,
180: G2/120 + B5^150 + C7^30,`

const tuneGhoul = tune`
180: E2-700 + B4~300,
180: G4~200,
180: E5~300,
180: B4~200,
180: C3-700 + G4~300,
180: E4~200,
180: C5~300,
180: G4~200,
180: A2-700 + E5~300,
180: C5~200,
180: A4~300,
180: E5~200,
180: B2-700 + D#5~300,
180: F#5~200,
180: B5~300,
180: F#5~200 + C7^30,
180: E2-170 + E5~300,
180: E3-170 + G5~170 + C7^30,
180: E2-170 + B5~300,
180: E3-170 + G5~170 + C7^30,
180: C3-170 + C6~300,
180: C4-170 + G5~170 + C7^30,
180: C3-170 + E5~300,
180: C4-170 + G5~170 + C7^30,
180: A2-170 + A5~300,
180: A3-170 + E5~170 + C7^30,
180: A2-170 + C6~300,
180: A3-170 + E5~170 + C7^30,
180: B2-170 + D#6~300,
180: B3-170 + F#5~170 + C7^30,
180: B2-170 + B5~300,
180: B3-170 + F#6~170 + C7^30,`

const tuneBruno = tune`
130: E2/100 + E5^110 + C7^25,
130: E2/100 + G5^110 + C7^25,
130: E3/100 + B5^110 + C7^25,
130: E2/100 + E6^110 + C7^25,
130: C3/100 + E5^110 + C7^25,
130: C3/100 + G5^110 + C7^25,
130: C4/100 + C6^110 + C7^25,
130: C3/100 + E6^110 + C7^25,
130: G2/100 + D5^110 + C7^25,
130: G2/100 + G5^110 + C7^25,
130: G3/100 + B5^110 + C7^25,
130: G2/100 + D6^110 + C7^25,
130: D3/100 + D5^110 + C7^25,
130: D3/100 + F#5^110 + C7^25,
130: D4/100 + A5^110 + C7^25,
130: D3/100 + D6^110 + C7^25,
130: E2/100 + E6^110 + C7^25,
130: E2/100 + B5^110 + C7^25,
130: E3/100 + G5^110 + C7^25,
130: E2/100 + B5^110 + C7^25,
130: C3/100 + E6^110 + C7^25,
130: C3/100 + C6^110 + C7^25,
130: C4/100 + G5^110 + C7^25,
130: C3/100 + C6^110 + C7^25,
130: G2/100 + D6^110 + C7^25,
130: G2/100 + B5^110 + C7^25,
130: G3/100 + G5^110 + C7^25,
130: G2/100 + B5^110 + C7^25,
130: D3/100 + D6^110 + C7^25,
130: D3/100 + A5^110 + C7^25,
130: D4/100 + F#5^110 + C7^25,
130: D3/100 + A5^110 + C7^25,`

const weeks = [
  {
    name: "Sunny Side", tune: tuneSunny,
    songs: [
      { n: "Warm Up", ph: ["l.d.u.r.l.d.u.r.", "l...d...u...r...", "ld..ru..ld..ru..", "l.d.l.u.r.u.d.r."] },
      { n: "Cool Down", ph: ["l.l.d.d.u.u.r.r.", "ld.dru.ur.ld.dr.", "l..d..u..r..l.d.", "lrud....lrud...."] }
    ]
  },
  {
    name: "Neon Rave", tune: tuneNeon,
    songs: [
      { n: "Neon Night", ph: ["lu.ru.ld.dr.ud..", "l.ud.r.lu.d.r.ud", "ld.ru.dl.ur.ld.r", "lrlrudud.l.r.u.d"] },
      { n: "City Lights", ph: ["ud.ud.lr.lr.dudu", "l.r.l.r.udud.l.r", "dl.ur.dl.ur.dlur", "lu.dr.lu.dr.l.d."] }
    ]
  },
  {
    name: "Haunted", tune: tuneGhoul,
    songs: [
      { n: "Spooky Dance", ph: ["l..u..r..d..l.u.", "ld.ld.ru.ru.ldru", "l.u.l.d.r.u.r.d.", "..lr..ud.lr.ud.."] },
      { n: "Midnight Boss", ph: ["lrudlrud.l.u.r.d", "ldur.ldur.ldurlr", "ud.lr.ud.lr.udlr", "l.lul.rdr.dldu.u"] }
    ]
  },
  {
    name: "Ring Night", tune: tuneBruno,
    songs: [
      {
        n: "Knockout", ms: 130,
        secs: [
          ["o", "l...d...u...r..."],
          ["p", "l...d...u...r..."],
          ["o", "l.d.u.r.l.d.u.r."],
          ["p", "l.d.u.r.l.d.u.r."],
          ["p", "l.d.l.u.r.u.d.r."],
          ["o", "ldurldurldurldur"],
          ["p", "ldur.ldur.ldur.."],
          ["p", "ludrludrdlrudlru"],
          ["p", "lrudlrudlrudlrud"],
          ["o", "dlurdlurdlurdlur"],
          ["p", "ld . ur . ld . ur . lr . ud . lr . ud ."],
          ["p", "ld . ur . lu . dr . ld . ur . lu . dr ."],
          ["p", "ld ur ld ur lu dr lu dr ld ur ld ur lr ud lr ud"],
          ["p", "l d u r ld ur l d u r lr ud d u l r"],
          ["p", "ldu . rdl . urd . lur . ldu . rdl . urd . lur ."],
          ["p", "ld ur ld ur lu dr lu dr lr ud lr ud ldur . ldur ."]
        ]
      }
    ]
  }
]

const diffs = [
  { n: "Easy", miss: 2, minY: 3, col: color`5` },
  { n: "Normal", miss: 3, minY: 3, col: color`6` },
  { n: "Hard", miss: 4, minY: 4, col: color`3` }
]

let state = "title"
let tick = 0
let wi = 0
let di = 1
let si = 0
let score = 0
let combo = 0
let hp = 10
let hits = 0
let misses = 0
let weight = 0
let totalP = 0
let weekScore = 0
let msg = ""
let msgT = 0
let msgCol = color`2`
let notes = []
let ptr = 0
let songTick = 0
let cdT = 0
let pb = null
let loop = null
let chartLen = 128
let bfSing = 0
let enSing = 0

function setLoop(ms) {
  if (loop) clearInterval(loop)
  loop = setInterval(step, ms)
}

function stopMusic() {
  if (pb) {
    pb.end()
    pb = null
  }
}

function putEnemy(x, y, k) {
  enemies.forEach(e => {
    getAll(e.idle).forEach(s => s.remove())
    getAll(e.sing).forEach(s => s.remove())
  })
  addSprite(x, y, enemies[k].idle)
}

function pose(idle, sing, on) {
  const cur = getFirst(on ? idle : sing)
  if (!cur) return
  const x = cur.x
  const y = cur.y
  cur.remove()
  addSprite(x, y, on ? sing : idle)
}

function drawTitle() {
  clearText()
  addText("THURSDAY", { x: 6, y: 1, color: color`6` })
  addText("EVENING", { x: 6, y: 3, color: color`2` })
  addText("RAPPING", { x: 6, y: 5, color: color`3` })
  addText("(TER)", { x: 7, y: 11, color: color`7` })
  if (Math.floor(tick / 5) % 2 === 0) {
    addText("PRESS J", { x: 6, y: 14, color: color`2` })
  }
}

function showTitle() {
  state = "title"
  setLoop(180)
  stopMusic()
  setMap(blankMap)
  addSprite(3, 4, "l")
  addSprite(4, 4, "d")
  addSprite(5, 4, "u")
  addSprite(6, 4, "r")
  addSprite(2, 5, BF.idle)
  putEnemy(7, 5, 0)
  drawTitle()
}

function drawMenu() {
  clearText()
  addText("WEEK SELECT", { x: 4, y: 1, color: color`6` })
  weeks.forEach((w, k) => {
    addText((k === wi ? ">" : " ") + " " + (k + 1) + " " + w.name, {
      x: 1, y: 3 + k * 2, color: k === wi ? color`5` : color`2`
    })
  })
  addText(enemies[wi].n, { x: 15, y: 8, color: color`3` })
  addText("Tracks", { x: 1, y: 11, color: color`7` })
  weeks[wi].songs.forEach((s, k) => {
    addText("- " + s.n, { x: 1, y: 12 + k, color: color`2` })
  })
  addText("< " + diffs[di].n + " >", { x: 11, y: 14, color: diffs[di].col })
  addText("J Play K Back", { x: 1, y: 15, color: color`L` })
}

function showMenu() {
  state = "menu"
  setLoop(180)
  stopMusic()
  setMap(blankMap)
  putEnemy(8, 3, wi)
  drawMenu()
}

function hud() {
  clearText()
  addText("Score " + score, { x: 0, y: 0, color: color`6` })
  addText("x" + combo, { x: 16, y: 0, color: color`5` })
  if (state === "play" && weeks[wi].songs[si].secs) {
    addText("RND " + (Math.floor(songTick / 16) + 1), { x: 7, y: 1, color: color`7` })
  }
  if (msgT > 0) addText(msg, { x: 7, y: 3, color: msgCol })
  if (state === "count") {
    const c = cdT < 4 ? "3" : cdT < 8 ? "2" : cdT < 12 ? "1" : "GO!"
    addText(c, { x: 9, y: 7, color: color`2` })
  }
}

function bar() {
  ;["w", "v", "o", "s", "t", "y", "z"].forEach(k => getAll(k).forEach(s => s.remove()))
  const bx = Math.round(((20 - hp) * 8) / 20)
  for (let x = 0; x < 10; x++) {
    if (x < bx) addSprite(x, 7, "w")
    else if (x > bx + 1) addSprite(x, 7, "v")
  }
  addSprite(bx, 7, enemies[wi].icon)
  addSprite(bx + 1, 7, BF.icon)
}

function buildChart(song) {
  notes = []
  ptr = 0
  let skip = 0
  const secs = song.secs ||
    [0, 1, 2, 3, 4, 5, 6, 7].map(k => [k % 2 === 0 ? "o" : "p", song.ph[k % song.ph.length]])
  chartLen = secs.length * 16
  secs.forEach((sec, k) => {
    const side = sec[0]
    const ph = sec[1]
    const toks = ph.includes(" ") ? ph.split(" ") : ph.split("")
    toks.forEach((tk, j) => {
      if (tk === "." || !tk) return
      tk.split("").forEach(ch => {
        if (side === "p" && di === 0) {
          skip++
          if (skip % 2 === 0) return
        }
        notes.push({ t: k * 16 + j, ch, side })
      })
    })
  })
  totalP = notes.filter(n => n.side === "p").length
}

function startSong() {
  stopMusic()
  buildChart(weeks[wi].songs[si])
  setLoop(weeks[wi].songs[si].ms || 180)
  setMap(playMap)
  addSprite(4, 4, enemies[wi].idle)
  addSprite(5, 4, BF.idle)
  score = 0
  combo = 0
  hp = 10
  hits = 0
  misses = 0
  weight = 0
  songTick = 0
  msg = ""
  msgT = 0
  cdT = 0
  bfSing = 0
  enSing = 0
  state = "count"
  bar()
  hud()
}

function startWeek() {
  si = 0
  weekScore = 0
  startSong()
}

function flash(x) {
  addSprite(x, 5, flashT)
  setTimeout(() => {
    getTile(x, 5).filter(s => s.type === flashT).forEach(s => s.remove())
  }, 110)
}

function say(m, c) {
  msg = m
  msgCol = c
  msgT = 8
}

function die() {
  state = "dead"
  stopMusic()
  setMap(blankMap)
  putEnemy(8, 4, wi)
  clearText()
  addText("GAME OVER", { x: 4, y: 3, color: color`3` })
  addText("Score " + score, { x: 4, y: 6, color: color`6` })
  addText("J Retry", { x: 4, y: 10, color: color`2` })
  addText("K Menu", { x: 4, y: 12, color: color`2` })
}

function missNote() {
  combo = 0
  misses++
  hp -= diffs[di].miss
  say("MISS", color`3`)
  if (hp <= 0) {
    die()
    return
  }
  bar()
}

function judge(d) {
  combo++
  hits++
  hp = Math.min(20, hp + 1)
  if (d === 0) {
    score += 350 + combo
    weight += 1
    say("SICK!!", color`5`)
  } else if (d === 1) {
    score += 200 + combo
    weight += 0.75
    say("GOOD", color`6`)
  } else {
    score += 100
    weight += 0.5
    say("BAD", color`3`)
  }
  if (bfSing === 0) pose(BF.idle, BF.sing, true)
  bfSing = 3
  bar()
}

function press(t) {
  if (state !== "play") return
  flash(laneX[t])
  let best = null
  getAll(t).forEach(s => {
    if (s.y >= diffs[di].minY && s.y <= 6 && (!best || Math.abs(s.y - 5) < Math.abs(best.y - 5))) best = s
  })
  if (best) {
    const d = Math.abs(best.y - 5)
    best.remove()
    judge(d)
    hud()
  }
}

function endSong() {
  stopMusic()
  state = "result"
  weekScore += score
  const acc = totalP > 0 ? Math.round((weight / totalP) * 100) : 100
  const rank = acc >= 95 ? "S" : acc >= 85 ? "A" : acc >= 70 ? "B" : acc >= 55 ? "C" : "D"
  const last = si + 1 >= weeks[wi].songs.length
  setMap(blankMap)
  addSprite(8, 4, BF.sing)
  clearText()
  addText(last ? "WEEK CLEAR!" : "SONG CLEAR!", { x: 3, y: 1, color: color`5` })
  addText(weeks[wi].songs[si].n, { x: 3, y: 3, color: color`7` })
  addText("Score  " + score, { x: 3, y: 6, color: color`6` })
  addText("Acc    " + acc + "%", { x: 3, y: 8, color: color`2` })
  addText("Misses " + misses, { x: 3, y: 10, color: color`2` })
  addText("RANK " + rank, { x: 3, y: 12, color: rank === "S" ? color`6` : color`5` })
  if (last) addText("Total " + weekScore, { x: 3, y: 13, color: color`6` })
  addText(last ? "J Menu" : "J Next song", { x: 3, y: 15, color: color`L` })
}

function spawn(n) {
  if (n.side === "p") addSprite(laneX[n.ch], 0, n.ch)
  else addSprite(oppX[n.ch], 0, oppOf[n.ch])
}

function singEnemy() {
  const e = enemies[wi]
  if (enSing === 0) pose(e.idle, e.sing, true)
  enSing = 3
}

function playStep() {
  songTick++

  types.forEach(t => {
    getAll(t).forEach(s => {
      s.y += 1
      if (s.y >= 7) {
        s.remove()
        if (state === "play") missNote()
      }
    })
  })
  if (state !== "play") return

  oppTypes.forEach(t => {
    getAll(t).forEach(s => {
      s.y += 1
      if (s.y >= 5) {
        flash(s.x)
        s.remove()
        singEnemy()
      }
    })
  })

  while (ptr < notes.length && notes[ptr].t <= songTick) {
    spawn(notes[ptr])
    ptr++
  }

  const e = enemies[wi]
  if (bfSing > 0) {
    bfSing--
    if (bfSing === 0) pose(BF.idle, BF.sing, false)
  }
  if (enSing > 0) {
    enSing--
    if (enSing === 0) pose(e.idle, e.sing, false)
  }

  const bf = getFirst(BF.idle) || getFirst(BF.sing)
  const ec = getFirst(e.idle) || getFirst(e.sing)
  if (bf) bf.y = songTick % 4 < 2 ? 3 : 4
  if (ec) ec.y = (songTick + 2) % 4 < 2 ? 3 : 4

  if (msgT > 0) msgT--
  hud()

  if (ptr >= notes.length && songTick > chartLen + 8) endSong()
}

function step() {
  tick++
  if (state === "title") {
    getAll("l").concat(getAll("d"), getAll("u"), getAll("r")).forEach((s, k) => {
      s.y = 3 + ((tick + k) % 4 < 2 ? 1 : 0)
    })
    const bf = getFirst(BF.idle)
    if (bf) bf.y = 5 + (tick % 4 < 2 ? 0 : 1)
    if (tick % 30 === 0) putEnemy(7, 5, Math.floor(tick / 30) % enemies.length)
    const en = getFirst(enemies[Math.floor(tick / 30) % enemies.length].idle)
    if (en) en.y = 5 + ((tick + 2) % 4 < 2 ? 0 : 1)
    if (tick % 5 === 0) drawTitle()
  } else if (state === "count") {
    cdT++
    if (cdT % 4 === 0) hud()
    if (cdT >= 15) {
      state = "play"
      msg = ""
      msgT = 0
      pb = playTune(weeks[wi].tune, Infinity)
      hud()
    }
  } else if (state === "play") {
    playStep()
  }
}

function confirm() {
  if (state === "title") showMenu()
  else if (state === "menu") startWeek()
  else if (state === "dead") startSong()
  else if (state === "result") {
    if (si + 1 < weeks[wi].songs.length) {
      si++
      startSong()
    } else {
      showMenu()
    }
  }
}

function back() {
  if (state === "menu") showTitle()
  else if (state === "dead") showMenu()
}

function changeWeek(d) {
  wi = (wi + d + weeks.length) % weeks.length
  putEnemy(8, 3, wi)
  drawMenu()
}

function changeDiff(d) {
  di = (di + d + diffs.length) % diffs.length
  drawMenu()
}

onInput("a", () => (state === "menu" ? changeDiff(-1) : press("l")))
onInput("d", () => (state === "menu" ? changeDiff(1) : press("r")))
onInput("w", () => (state === "menu" ? changeWeek(-1) : press("u")))
onInput("s", () => (state === "menu" ? changeWeek(1) : press("d")))

onInput("j", () => (state === "play" ? press("l") : confirm()))
onInput("k", () => (state === "play" ? press("d") : back()))
onInput("i", () => press("u"))
onInput("l", () => press("r"))

showTitle()
