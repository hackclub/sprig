/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Swapped
@description: Simple puzzle game, but you can swap the world to another dimension with J where blocks are swapped! Use heavy objects to push buttons for you, and push your beloved block to the goal!
@author: DinDurpH
@tags: ['Puzzle', 'Swapping']
@addedOn: 2026-12-10
*/

const player = "p"
const box = "b"
const pit = "d"
const wall = "y"
const button = "t"
const weight = "g"
const goal = "e"
const wall2 = "u"
const floor = "f"
const btnblocks = "i"
const floor2 = "j"

setLegend(
  [floor, bitmap`
FFFFFFFFFFFFFFFF
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
F66666666666666F
FFFFFFFFFFFFFFFF`],
  [floor2, bitmap`
9999999999999999
9333888888883339
9338888888888339
9388888888888839
9888888888888889
9888888888888889
9888888888888889
9888888888888889
9888888888888889
9888888888888889
9888888888888889
9888888888888889
9388888888888839
9338888888888339
9333888888883339
9999999999999999`],
  [player, bitmap`
..111111111111..
.11222222222211.
1122222222222211
1222202222202221
1222202222202221
1222202222202221
1222202222202221
1222202222202221
1222202222202221
1222202222202221
1222222222222221
1222222222222221
1222222222222221
1122222222222211
.11222222222211.
..111111111111..`],
  [box, bitmap`
FFFFFFFFFFFFFFFF
FCCCCCCCCCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCCCCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCFFCCCCCCF
FCCCCCCCCCCCCCCF
FFFFFFFFFFFFFFFF
................`],
  [weight, bitmap`
..LLLLLLLLLLLL..
.LLLLLLLLLLLLLL.
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLL1111LLLLLL
LLLLL1LLLL1LLLLL
LLLLLL1LL1LLLLLL
LLLLL111111LLLLL
LLLL11111111LLLL
LLL1111111111LLL
LLL1111111111LLL
LLL1111111111LLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
.LLLLLLLLLLLLLL.
..LLLLLLLLLLLL..`],
  [button, bitmap`
LLLLLLLLLLLLLLLL
L33333333333333L
L33333355333333L
L33333355333333L
L33333355333333L
L33333355333333L
L33333355333333L
L33333355333333L
L33333355333333L
L33333355333333L
L33333355333333L
L33333333333333L
L33333355333333L
L33333355333333L
L33333333333333L
LLLLLLLLLLLLLLLL`],
  [goal, bitmap`
................
....33333333....
...3333333333...
..333......333..
.3333......3333.
.33..3....3..33.
.33...3..3...33.
.33....33....33.
.33....33....33.
.33...3..3...33.
.33..3....3..33.
.3333......3333.
..333......333..
...3333333333...
....33333333....
................`],
  [wall, bitmap`
HHHHHHHHHHHHHHHH
H98888888888889H
H89888888888898H
H88988888888988H
H88898888889888H
H88889888898888H
H88888988988888H
H88888899888888H
H88888899888888H
H88888988988888H
H88889888898888H
H88898888889888H
H88988888888988H
H89888888888898H
H98888888888889H
HHHHHHHHHHHHHHHH`],
  [wall2, bitmap`
5555555555555555
5477777777777745
5747777777777475
5774777777774775
5777477777747775
5777747777477775
5777774774777775
5777777447777775
5777777447777775
5777774774777775
5777747777477775
5777477777747775
5774777777774775
5747777777777475
5477777777777745
5555555555555555`],
  [btnblocks, bitmap`
9999999449999999
9999999449999999
9999999449999999
9999999449999999
9999999449999999
9999999449999999
9999999449999999
4444444444444444
4444444444444444
9999999449999999
9999999449999999
9999999449999999
9999999449999999
9999999449999999
9999999449999999
9999999449999999`],
)

setBackground(floor)

setSolids([])

let level = 0
const levels = [
  map`
.u...uue
.ub..uu.
.u......
.u.u.u..
pu.....u`,
  map`
...i.e
....i.
.b...i
...g..
..t...
.....p`,
  map`
  ei..........y...u..
  iiuu...uu...y...ub.
  .........u..y...uuu
  .g.......u..y......
  .........u..y......
  .......t.u..y.....p`,
  map`
  t.y.u.............ie
  yyy.u.............ii
  uuuuu...uuuuu.......
  ........u.p.uy.yyyy.
  ........uyyyu.u.....
  ..........b...u.g...
  ..............u.....`,
  map`
  ...........yut
  ......y....yuu
  .....ypy...yyy
  u....iei......
  yu....i.......
  .yu...........
  ..yu.......uuu
  .g.yu......ub.
  ....yu.....u..
  `,
  map`
ytu....y...iuey
.y.u...y...uiiu
..ygu..y..u.y..
...y.u.y.u.y...
....y.uyu.y....
yyyyyyyuyyyyyyy
..y...uyu...y..
pyb..u.y.u...y.
y...u..y..u...y`
]

let db = true
let db2 = true

setMap(levels[level])

setSolids(
  [player, weight, box, wall, wall2, btnblocks]
)

setPushables({
  [player]: [box, weight]
})

onInput("w", () => {
  getFirst(player).y -= 1
})

onInput("s", () => {
  getFirst(player).y += 1
})

onInput("a", () => {
  getFirst(player).x -= 1
})

onInput("d", () => {
  getFirst(player).x += 1
})

onInput("k", () => {
  setMap(levels[level])
})

onInput("j", () => {
  if (db2 == true) {
    db2 = false
    setSolids(
      [player, wall, box, weight, btnblocks]
    )
    setBackground(floor2)
  } else {
    db2 = true
    setSolids(
      [player, wall2, box, weight, btnblocks]
    )
    setBackground(floor)
  }
})

afterInput(() => {
  if (getFirst(box).y == getFirst(goal).y) {
    if (getFirst(box).x == getFirst(goal).x) {
      if (level < 5) {
        level += 1
        db = true
        setMap(levels[level])
      } else {
        addText("You Win!!!!", {
          x: 6,
          y: 6,
          color: color`2`
        })
      }
    }
  }
  if (level == 1 || level == 2 || level == 3 || level == 4 || level == 5) {
    if (getFirst(weight).y == getFirst(button).y) {
      if (getFirst(weight).x == getFirst(button).x) {
        if (db == true) {
          db = false
          getFirst(btnblocks).remove()
          getFirst(btnblocks).remove()
          getFirst(btnblocks).remove()
        }
      }
    }
  }
})
