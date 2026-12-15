/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: The_Legend_of_Sprelda
@description: Push rocks in 4 unique rooms to buttons!
@author: BinaC_Studios
@tags: ['zelda', 'sprelda', 'game', 'fun', 'puzzle']
@addedOn: 2026-12-14
*/

const player = "p"
const bg = "b"
const wall = "w"
const leftd = "l"
const rightd = "d"
const upl = "u"
const upr = "q"
const top = "t"
const bottom = "z"
const rock = "r"
const cave = "c"
const goal = "g"
const oldman = "o"
const fire = "f"

const bpr = tune`
83.33333333333333: E5/83.33333333333333 + E4/83.33333333333333,
83.33333333333333: D5/83.33333333333333 + D4/83.33333333333333,
83.33333333333333: C5/83.33333333333333 + C4/83.33333333333333,
83.33333333333333: B4/83.33333333333333 + B5/83.33333333333333,
83.33333333333333: C5/83.33333333333333 + C4/83.33333333333333,
83.33333333333333: D5/83.33333333333333 + D4/83.33333333333333,
83.33333333333333: E5/83.33333333333333 + E4/83.33333333333333,
2083.333333333333`

const walk = tune`
125: G4-125,
125: D4-125,
3750`

setLegend(
  [ player, bitmap`
.....DDDDDD.....
....DDDDDDDD....
..4.D999999D.4..
..4.99999999.4..
..4494D44D4944..
..449494494944..
...44444444449..
...DD449944DD9..
.999994444DD999.
9949999DDDDD499.
944499499DD4449.
9949994D9999444.
994999499DDDD4..
9999994DDDDD....
.444449..999....
....999.........` ],
  [ bg, bitmap`
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111` ],
  [ wall, bitmap`
.L0LLLLLLLLLLL..
.LL00LLLLLLLLL..
LLLL0LLLLLLLLLL.
LL000LLLLLLLLLLL
L00L0LLLLLLLLLLL
00LL0LLLLLLLLLLL
LLLLL0LLLLLLLL00
LLLLLL0LLLLLL00L
LLLLLLL0LLLL00LL
LLLLLLL0LLLL0LLL
LLLLLL00LL000000
LLLLLL0L000LLLL0
LLLLLL00LLLLLLLL
00LLLLL0LLLLLLLL
..0LLLL00LLLLLL.
....LLLL0LLLL...` ],
  [ leftd, bitmap`
.L0LLLLLLLL00LLL
.LL00LLLLLL0LLLL
LLLL0LLLLLL0LLL.
LL000LLLL00LLLLL
L00L0LLL00LLLLL.
00LL0LL0LLLLLL..
LLLLL000LLLLL...
LLLLLLLLLLLL....
LLLLLLLLLLL.....
LLLLLLLLLL......
L00LLLLLL.......
00LLLLLL........
0LLLLLL.........
LLLLL...........
LLLL............
L...............` ],
  [ rightd, bitmap`
.L0LLLLLLLLLLL..
.LL00LLLLLLLLL..
.LLL0LLLLLLLLLL.
..000LLLLLLLLLLL
..0L0LLLLLLLLLLL
...L0LLLLLLLLLLL
....L0LLLLLLLL00
....LL0LLLLLL00L
.....LL0LLLL00LL
......L0LLLL0LLL
.......0LL000000
........000LLLL0
..........LLLLLL
...........LLLLL
............LLL.
................` ],
  [ upl, bitmap`
................
................
LL..............
LL..............
LL0.............
L00L............
00LLL...........
00LLL...........
L00LLL..........
LL0LLLL.........
L0000LLLL.......
L0LL00LLLLL.....
L00LLLLLLL0L....
LL0LLLLLL0LLL...
.LLLLLLL00LLLL..
....LLL00LLLLLL.` ],
  [ upr, bitmap`
................
................
...............L
.............LLL
...........LLLL0
.........LLLLL00
.........LLLLL0L
.......LLLLLL00L
......LLLLLLL0LL
.....LLLLLLLL00L
....LLLLLLLLLL00
...LL0LLLLLLLL00
...L0000LL0LL00L
..000LL0L0LLL0LL
.LLLLLL0L0LLL0L.
.LLLLLL000LLL0L.` ],
  [ top, bitmap`
................
................
......LLLLL.....
....0LLLLLLL....
...L0LLLLLLLL...
..LL0LLLLLLLL...
..LLL0LLLLLLL...
.LLLLL0LLLLLL...
.LLLLLL0LLLL00..
.LLLLLL0LLLL0L..
.LLLLL00LL0000..
.LLLLL0L000LLLL.
.LLLL000LLLLLLL.
.LLL0LL0LLLLLLL.
.LL00LL00LLLLLL.
.LL0LLLL0LLLLLL.` ],
  [ bottom, bitmap`
..LLL0LLLLL0LL..
.LLLL0LLLLL0LLL.
.LLL00LL0LL00LL.
.0000LLL0LL00LL.
.LLL0000LL000LL.
..0L0LLLLL0LLL..
.L000LLLLL0LL...
..0000LLLL0L....
..L0L0LLLLLL....
..L0LL0LLLLL....
..LLLL0LLLLL....
...LLL0LLLLL....
....LL0LLLL.....
.....L0LLL......
................
................` ],
  [ rock, bitmap`
................
................
.....0000000....
...00LLLLLL00...
..00LLLLLLLL0...
..0LLLLLLLLL00..
..0LLLLLLLL000..
.00LLLLLLLL0L00.
.0LLLLLLLL0L0L0.
.0LLLLLLLLLL0L00
.0LL00LLLLLLLLL0
.000LLLLLLLLLLL0
0LL00LLLLLLLLLL0
0LLLL0LLLLLLLLL0
0LLLLLLLLLLLLLL0
0LLLLLLLLLLLLLL0` ],
  [ cave, bitmap`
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
  [ goal, bitmap`
................
................
..000000000000..
..001111111100..
..010111111010..
..011000000110..
..0110LLLL0110..
..0110LLLL0110..
..0110LLLL0110..
..0110LLLL0110..
..011000000110..
..010111111010..
..001111111100..
..000000000000..
................
................` ],
  [ oldman, bitmap`
.....444444.....
....24244242....
....44044044....
....44044044....
....32444423....
...3222222223...
..332200002233..
.33223222232233.
4332332222332334
4333332222333334
4333.332233.3334
.333.333333.333.
.333.333333.333.
..3.33333333.3..
....33333333....
...3344334433...` ],
  [ fire, bitmap`
................
.........333....
...3.....333....
...3.....33.....
..333....333....
..3333..33333...
..33333333933...
..33993339933...
...3399999933...
...3399999933333
...339999993333.
...339969999333.
...399966999333.
..3399966999933.
.333999666999933
.339996666699933` ]
)

setBackground(bg)
setSolids([player, wall, rock, leftd, rightd, upl, upr, top, bottom, oldman])

let level = 0
let rf = 0

const levels = [
  map`
wwwww.wwww
wwwcl.wwww
wwl...dwww
wl........
.....p..qw
wu......ww
wwwwwwwwww
wwwwwwwwww`,
  map`
g....dwwww
t.t.r..dww
l.w.w.r.dw
....w.rrpd
..t.w.r...
..dww..qwu
..r.wuqwww
....rwwwww`,
  map`
w.wg.....w
w.w.w....w
l.z.z.t.qw
.p....w.dw
u.t.t.w...
w.w.w.w.t.
w.r.......
w.w.w.w...`,
  map`
w.........
wrqwu.qwu.
w.w.....w.
w.dwu.qwl.
l...w.w...
..dww.www.
....rp....
wwwww.wwug`,
  map`
....g..dww
.ww.......
..f.o.f...
........dw
.r.t.t...w
...w.w.r.w
.qwwpw...w
.dww.wwwww`
]

let currentLevel = levels[level]

if (currentLevel !== undefined) {
  clearText()
  setMap(currentLevel)
}

setPushables({
  [player]: [rock],
  [rock]: [rock]
})

onInput("s", () => {
  getFirst(player).y += 1
  playTune(walk)
})

onInput("w", () => {
  getFirst(player).y -= 1
  playTune(walk)
})

onInput("a", () => {
  getFirst(player).x -= 1
  playTune(walk)
})

onInput("d", () => {
  getFirst(player).x += 1
  playTune(walk)
})

afterInput(() => {
  if (getFirst(player).x === 0) {
    if (level === 0) {
      level = 1
      setMap(levels[level])
    }
  }
  if (getFirst(player).x === 9) {
    if (level === 1) {
      level = 0
      setMap(levels[level])
    }
  }
  
  if (getFirst(player).x === 0) {
    if (level === 2) {
      level = 0
      setMap(levels[level])
    }
  }
  
  if (getFirst(player).y === 7) {
    if (level === 3) {
      level = 0
      setMap(levels[level])
    }
  }

  if (getFirst(player).y === 7) {
    if (level === 4) {
      level = 0
      setMap(levels[level])
    }
  }
  
  if (level === 1) {
    for (const r of getAll(rock)) {
      if (r.x === 0 && r.y === 0) {
        playTune(bpr)
        rf = rf + 1
        level = 0
        setMap(levels[level])
        break
      }
    }
  }
  if (rf === 4) {
    addText("you win!", { y: 4, color: color`2` })
  }
  if (getFirst(player).x === 9) {
    if (level === 0) {
      level = 2
      setMap(levels[level])
    }
  }
  if (level === 2) {
    for (const r of getAll(rock)) {
      if (r.x === 3 && r.y === 0) {
        playTune(bpr)
        rf = rf + 1
        level = 0
        setMap(levels[level])
        break
      }
    }
  }
  if (getFirst(player).y === 0) {
    if (level === 0) {
      level = 3
      setMap(levels[level])
    }
  }
  if (level === 3) {
    for (const r of getAll(rock)) {
      if (r.x === 9 && r.y === 7) {
        playTune(bpr)
        rf = rf + 1
        level = 0
        setMap(levels[level])
        break
      }
    }
  }
  if (getFirst(player).y === 1) {
    if (getFirst(player).x === 3) {
      if (level === 0) {
        level = 4
        setMap(levels[level])
      }
    }
  }
  if (level === 4) {
    setBackground(cave)
  }
  else {
    setBackground(bg)
  }
  if (level === 4) {
    for (const r of getAll(rock)) {
      if (r.x === 4 && r.y === 0) {
        playTune(bpr)
        rf = rf + 1
        level = 0
        setMap(levels[level])
        break
      }
    }
  }
})
