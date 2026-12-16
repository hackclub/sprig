/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: push the little chick
@author: rodina abdelsattar
@description: push the little chick all the way home, guide chick through a maze of walls and rocks, and push the small chick into the house to win
@tags: ['maze', 'puzzle']
@addedOn: 2026-12-16
*/

const player = "p"
const small = "c"
const background = "b"
const wall = "w"
const rock = "r"
const house = "h"
const titleScreen = "t"

setLegend(
  [ player, bitmap`
................
................
.......000......
.......060......
......0060......
......06660.0...
....0000600.0...
....0.0666000...
....0.06600.....
......06660.....
.....066660.....
.....06660......
......000.......
......0.0.......
.....00.00......
................` ],
  [ small, bitmap`
................
................
................
......0000......
.....066660.....
....06666660....
....02066660....
....00166660....
....0666699900..
....33666999660.
.....066669900..
......066660....
.......00000....
.........0.0....
.........9.9....
................` ],
  [ background, bitmap`
DDDDDDDDDDDDDDDD
DD4DDDDDDDD4DDDD
DDDDDDDDDDDDDDDD
DDDDDD4DDDDDDDDD
DDDDDDDDDDDDD4DD
D4DDDDDDDDDDDDDD
DDDDDDDDD4DDDDDD
DDDDDDDDDDDDDDDD
DDDD4DDDDDDDDDDD
DDDDDDDDDDDD4DDD
DD4DDDDDDDDDDDDD
DDDDDDDDDD4DDDDD
DDDDDDDDDDDDDDDD
DDDDD4DDDDDDD4DD
DDDDDDDDDDDDDDDD
DD4DDDDDDD4DDDDD` ],
  [ wall, bitmap`
1111111111111111
1000000000000001
1011111111111101
101LLLLLLLLLL101
101LLLLLLLLLL101
101LLLLLLLLLL101
101LLLLLLLLLL101
101LLLLLLLLLL101
101LLLLLLLLLL101
101LLLLLLLLLL101
101LLLLLLLLLL101
101LLLLLLLLLL101
101LLLLLLLLLL101
1011111111111101
1000000000000001
1111111111111111` ],
  [ rock, bitmap`
................
.......1111.....
...0LLLLLLL10...
...L1LL1LLLLL1..
..0L1LLLLL1LLL1.
..LLL1LLL1LL1L1.
..L1LLLL11LLLL..
..LLLLLL1LLL0L..
.0L11LL11L11LL..
.0LLL1LLLLL1LL..
..0LLL1LL1LLL0..
..1LL1LL1LLL....
..011LLLLL0.....
....10000.......
................
................` ],
  [ house, bitmap`
......0000......
.....000000.....
....00CCCC00....
...00CCCCCC00...
..00CCCCCCCC00..
.00CCCCCCCCCC00.
00CC77CCCC77CC00
.0CC77CCCC77CC0.
.0CCLLCCCCLLCC0.
.0CCCCCCCCCCCC0.
.0CCCC1111CCCC0.
.0CCCC1111CCCC0.
.0CCCC1111CCCC0.
.0CCCC1111CCCC0.
.0CCCC1111CCCC0.
.00000000000000.` ],
  [ titleScreen, bitmap`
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
0000000000000000` ]
)

setSolids([player, wall, rock, small])

setPushables({
  [ player ]: [rock, small]
})

const levels = [
  map`
p.w......w
..w..w.w.w
..w..wrwrw
..ww.w....
..r.rw.w..
rw...w.w..
..rww..c..
h.......ww`,
  map`
rwwwwbbbbbbb
wbbbbwbbbbwb
pwwbbbbbwwwb
bbbbbwbbwbbb
wwwwbwbbwbbw
wbbbbwbbcbbw
wwwbbbbbwbbr
rbbbbwbwwbbr
hbbbbbbbbbwr`,
  map`
wbbbwbwbwww
wbcbbbrbbbb
wbwbwbbbbbb
wbbbbbbwwbb
wbwbwbbbwbh
bbwbwbbwwbw
bbwbwbbbbbw
pwwwwwbbwww`,
  map`
wwwbwrrwwrrwbbbbwr
bbbbbbbbbbbbbwbbwr
wwbbbwwwwwbbbbbbbw
bbbbbbwbbbbbwbbbbw
bbbbbwwbbbbwwbbbbr
bbbcbwbbbbbbwwwwbb
wwwbbwwwbbbbbbbbbb
bbwwwbwwwbbwwwwwww
bpbbbwwwbbbbbbbbbb
rbwwbbbwwbbbbbbbbw
rwwwbwwwwbbwwwbbbh
rbwbbbwwbbbwwbbbww
bbbwbbbbbbbwbbbbww
bbbwwbwwwwbwwwwwww`
]

let started = false
let currentLevel = 0
function showTitle() {
  started = false
  setMap(map`
tttttttt
tttttttt
tttttttt
tttttttt
tttttttt
tttttttt
tttttttt
tttttttt`)
  clearText()
  addText("MY GAME", {x: 6, y: 4, color: color`2`})
  addText("Press K to start", {x: 2, y: 8, color: color`6`})
}

function startGame() {
  started = true
  clearText()
  setMap(levels[currentLevel])
  setBackground(background)
  addText("J = reset", {x: 5, y: 15, color: color`2`})
}

function move(dx, dy) {
  if (!started) return
  const p = getFirst(player)
  if (!p) return
  p.x += dx
  p.y += dy
}

onInput("s", () => move(0, 1))
onInput("w", () => move(0, -1))
onInput("a", () => move(-1, 0))
onInput("d", () => move(1, 0))

onInput("k", () => {
  if (!started) startGame()
})

onInput("j", () => {
  if (started) startGame()
})

afterInput(() => {
  if (started && tilesWith(small, house).length >= 1) {
    if (currentLevel + 1 < levels.length) {
      currentLevel++
      startGame()
    } else {
      addText("You won!", { x: 6, y: 7, color: color`2` })
    }
  }
})
showTitle()
