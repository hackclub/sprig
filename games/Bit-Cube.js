/*
@title: Bit Cube
@description: Collect all coins and avoid traps across 3 stages!
@author: Sifat
@tags: ['puzzle', 'arcade']
@addedOn: 2026-12-17
*/

const chele = "p"
const coin = "c"
const wall = "w"
const trap = "e"

setLegend(
[ chele, bitmap`
................
......9999......
.....999999.....
.....909909.....
.....999999.....
......9999......
.....999999.....
......9..9......
................
................
................
................
................
................
................
................
`],
[ coin, bitmap`
................
................
......8888......
.....888888.....
.....883388.....
.....888888.....
......8888......
................
................
................
................
................
................
................
................
................
`],
[ wall, bitmap`
0000000000000000
0555555555555550
0555555555555550
0555555555555550
0555555555555550
0555555555555550
0555555555555550
0000000000000000
0555555555555550
0555555555555550
0555555555555550
0555555555555550
0555555555555550
0555555555555550
0555555555555550
0000000000000000
`],
[ trap, bitmap`
................
................
.......33.......
......3333......
.....333333.....
....33333333....
...3333333333...
..333333333333..
................
................
................
................
................
................
................
................
`]
)

var stage = 1
var pts = 0
var dead = 0

var stage1 = map`
wwwwwwww
w.c....w
w...p..w
w..e...w
w.....cw
wwwwwwww
`

var stage2 = map`
wwwwwwww
wp...e.w
w..c...w
w.e....w
w....c.w
wwwwwwww
`

var stage3 = map`
wwwwwwww
w.e..c.w
w..p...w
w.c..e.w
w..e...w
wwwwwwww
`

setMap(stage1)
setSolids([chele, wall])

onInput("w", () => {
if (dead == 0) {
var a = getFirst(chele)
a.y = a.y - 1
}
})

onInput("s", () => {
if (dead == 0) {
var a = getFirst(chele)
a.y = a.y + 1
}
})

onInput("a", () => {
if (dead == 0) {
var a = getFirst(chele)
a.x = a.x - 1
}
})

onInput("d", () => {
if (dead == 0) {
var a = getFirst(chele)
a.x = a.x + 1
}
})

afterInput(() => {
if (dead == 1) return

var lag = tilesWith(chele, coin)
if (lag.length > 0) {
var x = lag[0][0]
var y = lag[0][1]
var b = getTile(x, y)
if (b[0].type == coin) b[0].remove()
if (b[1]) {
if (b[1].type == coin) b[1].remove()
}
pts = pts + 1
clearText()
addText("pts:" + pts)
if (stage == 1 && pts == 2) {
stage = 2
setMap(stage2)
}
if (stage == 2 && pts == 4) {
stage = 3
setMap(stage3)
}
if (stage == 3 && pts == 6) {
dead = 1
clearText()
addText("You Win!")
}
}

var k = tilesWith(chele, trap)
if (k.length > 0) {
dead = 1
clearText()
addText("Game Over")
}
})
