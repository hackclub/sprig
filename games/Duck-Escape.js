/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Learn
@description: 
@author: 
@tags: ['tag1', 'tag2']
@addedOn: 2025-00-00
*/

// w to move up
// s to move down
// d to move right
// a to move left
// l to reset level

const player = "p"
const wall = "w"
const block = "b"
const door = "d"
const key = "k"

setLegend(
  [ player, bitmap`
................
................
................
................
................
................
..666...........
.6606...........
06666...........
.66666666666....
..66666666666...
..666666666666..
..666666666666..
..666666666666..
...6666666666...
....66666666....` ],
  [ wall, bitmap`
0000000000000000
00000LLLLLL00000
00LLLLLLLLLLLL00
00LLLLLLLLLLLL00
00LLL1111111LL00
00LL11221111LLL0
00LL12222211LLL0
00L112222211LLL0
00L11222221LLL00
00LL1222211LLL00
00LL1111111LLL00
00LL111111LLLL00
00LLLLLLLLLLLL00
00LLLLLLLLLLLL00
0000LLL000000000
0000000000000000` ],
  [ block, bitmap`
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333` ],
  [ door, bitmap`
....CCCCCCCC....
...CCCCCCCCCC...
..CCCCCCCCCCCC..
.CCCCCCCCCCCCCC.
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCC00CCC
CCCCCCCCCCC00CCC
CCCCCCCCCCC00CCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC` ],
  [ key, bitmap`
................
................
........66666...
........66.66...
........6...6...
........66.66...
.......666666...
......666.......
.....666........
....666.........
...666..........
..66666.........
.666.666........
.6666.666.......
...666.66.......
....66..........` ]
)

setSolids([player, wall, block, key])

let level = 0
const levels = [

  map`
wwwwwwww
w......w
wp.kb..w
w..w..dw
w......w
wwwwwwww`,

  map`
wwwwwwwww
w.p.....w
w.bwww..w
w..k..b.w
w..w.w..w
w......dw
wwwwwwwww`,

  map`
wwwwwwwww
w...w...w
wp.b..b.w
w.w.w...w
w.wk..wdw
w.b.....w
wwwwwwwww`,

  map`
wwwwwwwwww
w...w....w
wp..b..b.w
w.w.w..w.w
w.wk...wdw
w.w.ww...w
w.b....b.w
w...w....w
w...w....w
wwwwwwwwww`,

  map`
wwwwwwwwwwww
w...w......w
wp..b..b...w
w.w.w..w.w.w
w.wk...w...w
w.w.ww.w.w.w
w.b..b...wdw
w..........w
wwwwwwwwwwww`
]

setMap(levels[level])

setPushables({
  [player]: [block, key]
})

onInput("s", () => {
  getFirst(player).y += 1
})
onInput("w", () => {
  getFirst(player).y -= 1
})
onInput("a", () => {
  getFirst(player).x -= 1
})
onInput("d", () => {
  getFirst(player).x += 1
})
onInput("l", () => {
  clearText()
  setMap(levels[level])
})

afterInput(() => {
  if (tilesWith(key, door).length >= 1) {
    if (level < levels.length - 1) {
      level += 1
      clearText()
      setMap(levels[level])
    } else {
      addText("You Escaped!", { x: 4, y: 4, color: color`9` })
    }
  }
})