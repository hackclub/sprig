/*
@title: ROOFTOP JINX
@author: adityarai0133 rajput
@description: Hop roofs, grab batteries, pop gates, and dodge guards in 8 levels!
@tags: ['puzzle', 'stealth', 'music']
@addedOn: 2026-12-29
*/

const wall = 'w'
const guy = 'p'
const door = 'g'
const cop = 'c'
const floor = 'f'
const bat = 'b'
const exit = 'e'
const spike = 's'

let stage = 0
let power = 0
let steps = 0
let done = false
let msg = ""

const music = tune`
155: e4-1, g4-1, a4-1, b4-1, a4-1, g4-1
155: d4-1, f#4-1, a4-1, g4-1, e4-1
`

const batterySound = tune`520: a5-1, d6-1`
const clearSound = tune`380: c5-1, e5-1, g5-1, c6-2`
const hitSound = tune`210: e3-1, b2-2`
const doorSound = tune`340: c4-1, g4-1`

setLegend(
        [door, bitmap`
8888888888888888
8999899989998998
8999899989998998
8999899989998998
8999899989998998
8999899989998998
8888888888888888
8999899989998998
8999899989998998
8999899989998998
8999899989998998
8999899989998998
8999899989998998
8999899989998998
8999899989998998
8888888888888888`],
  
  [floor, bitmap`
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
  
[wall, bitmap`
1111111111111111
1222222222222221
1211111111111121
1212222222222121
1212222222222121
1212222222222121
1212222222222121
1212222222222121
1212222222222121
1212222222222121
1212222222222121
1212222222222121
1212222222222121
1211111111111121
1222222222222221
1111111111111111`],

  [bat, bitmap`
8..............8
................
................
.....76767......
....7777777.....
....7080807.....
DDDDDDDDDDDDDDD.
DDDDDDDDDDDDDDDD
DDDD9999999DDDDD
DDDDD99999DDDDDD
DDDDDDDDDDDDDDDD
................
................
................
................
8888888888888888`],
 
 [guy, bitmap`
................
................
....8444444.....
....4555554.....
....4505054.....
....4555554.....
.....444444.....
...666666666....
...66.666666....
...66.6.666666..
......6..66.....
.....866.66.....
.....33...33....
....333...333...
................
................`],
 
  [exit, bitmap`
................
................
...2222222222...
..244444444442..
..242222222242..
..242444444242..
..2424.88.4242..
..242444444242..
..242222222242..
..244444444442..
...2222222222...
......22..22....
......22..22....
.....222222.....
................
................`],

  [spike, bitmap`
................
................
................
................
......83........
......33........
.....333........
....33333.......
...33...33......
..33.....33.....
.33.......338...
................
................
................
................
................`],

  [cop, bitmap`
................
................
.....888888.....
....82222228....
....82822828....
....82222228....
.....888888.....
...222222222....
...22.222222....
...22.2.222222..
......2..22.....
......22.22.....
.....11...11....
....111...111...
................
................`]
)

const maps = [
  map`
wwwwwwwwwwww
wp...b....bw
w.wwwwwwww.w
w.......g..w
w.s.....w.ew
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
wp...b.....w
w...c......w
w......b...w
w.......g.ew
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
wp.b..s...bw
w.wwwwwwww.w
w..c....g..w
w....s....ew
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
wp..b...c..w
w..wwwww...w
w..b...g...w
w....c...e.w
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
wp.b.c..g.bw
w.wwwwwwww.w
w.b....g.c.w
w..s......ew
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
wp..s...b..w
w.b.w.c.w..w
w...w...w.gw
w..s......ew
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
wp..b...c..w
w..s...s...w
w..c...b...w
w.......g.ew
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
wp.b.c.g.b.w
w.wwwwwwww.w
w.s..g..c.bw
w....w....ew
wwwwwwwwwwww`
]

function reset() {
  done = false
  loadLevel(0)
}

function hit() {
  playTune(hitSound)
  reset()
}

function hud() {
  clearText()
  if (done) {
    addText("JINX DONE!", { x: 3, y: 2 })
    addText("K: PLAY AGAIN", { x: 2, y: 4 })
    return
  }
  let top = `L${stage + 1}/8 BAT:${power}`
  if (msg) top += ` ${msg}`
  addText(top, { x: 0, y: 0 })
}

function blocked(x, y) {
  if (x < 0 || x >= 12 || y < 0 || y >= 6) return true
  for (const t of getTile(x, y)) {
    if (t.type === wall || t.type === door) return true
  }
  return false
}

function openDoor() {
  if (done) return
  if (power <= 0) {
    msg = "NO BAT"
    hud()
    return
  }

  const p = getFirst(guy)
  if (!p) return

  let opened = false
  for (const d of getAll(door)) {
    if (Math.abs(d.x - p.x) + Math.abs(d.y - p.y) === 1) {
      d.remove()
      opened = true
    }
  }

  if (opened) {
    power--
    playTune(doorSound)
    msg = "OPEN"
  } else {
    msg = "NO GATE"
  }
  hud()
}

function loadLevel(n) {
  if (n >= maps.length) {
    done = true
    playTune(clearSound)
    hud()
    return
  }

  stage = n
  power = 0
  steps = 0
  msg = ""
  done = false

  setMap(maps[stage])
  hud()
}

function guardsMove() {
  const enemies = getAll(cop)
  const p = getFirst(guy)
  if (!p) return

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]
    const dir = (steps + i) % 2 === 0 ? 1 : -1
    let nx = e.x + dir

    if (blocked(nx, e.y)) nx = e.x - dir
    if (!blocked(nx, e.y)) e.x = nx

    if (e.x === p.x && e.y === p.y) {
      hit()
      return
    }
  }
}

function checkTile(x, y) {
  for (const t of getTile(x, y)) {
    if (t.type === bat) {
      t.remove()
      power++
      playTune(batterySound)
      msg = "+1BAT"
      hud()
    } else if (t.type === spike) {
      hit()
      return false
    } else if (t.type === exit) {
      if (power > 0) {
        playTune(clearSound)
        loadLevel(stage + 1)
      } else {
        msg = "NEED BAT"
        hud()
      }
      return false
    }
  }
  return true
}

function move(dx, dy) {
  if (done) return
  const p = getFirst(guy)
  if (!p) return

  const nx = p.x + dx
  const ny = p.y + dy
  if (blocked(nx, ny)) return

  p.x = nx
  p.y = ny
  steps++

  if (!checkTile(nx, ny)) return
  guardsMove()
}

onInput("w", () => move(0, -1))
onInput("s", () => move(0, 1))
onInput("a", () => move(-1, 0))
onInput("d", () => move(1, 0))
onInput("j", openDoor)
onInput("k", reset)

afterInput(() => {
  if (done) return
  const p = getFirst(guy)
  if (!p) return

  for (const e of getAll(cop)) {
    if (e.x === p.x && e.y === p.y) {
      hit()
      return
    }
  }
})

loadLevel(0)
  playTune(music, Infinity)
