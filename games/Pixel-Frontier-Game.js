/*
@title: Pixel Frontier Game
@author: potatoeater0075
@description: This is a game where you are in space as a player and are trying to navigate to the portals to make it to the end while trying to avoid t...
@tags: ['music', 'puzzle']
@addedOn: 2026-12-29
*/

const player = "p"
const wall = "w"
const floor = "f"
const crystal = "c"
const patrol = "e"
const gate = "g"

setLegend(
  ["p", bitmap`
....66666666....
....66666666....
..669999999966..
..669999999966..
..660099990066..
..660099990066..
..669999999966..
..669999999966..
....66555566....
....66555566....
..665555555566..
..665555555566..
....66....66....
....66....66....
..6666....6666..
..6666....6666..
`],
  ["w", bitmap`
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LL111111111111LL
LL111111111111LL
LL1111LL111111LL
LL1111LL111111LL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LL111111LL1111LL
LL111111LL1111LL
LL111111LL1111LL
LL111111LL1111LL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
0000000000000000
0000000000000000
`],
  ["f", bitmap`
0000000000000000
0000000000000000
0000000000000000
0000000000000000
00000000LL000000
00000000LL000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
000000000000LL00
000000000000LL00
0000000000000000
0000000000000000
0000000000000000
0000000000000000
`],
  ["c", bitmap`
......7777......
......7777......
....77555577....
....77555577....
..775522225577..
..775522225577..
7755222222225577
7755222222225577
..775555555577..
..775555555577..
....77555577....
....77555577....
......7777......
......7777......
................
................
`],
  ["e", bitmap`
....33....33....
....33....33....
..333333333333..
..333333333333..
3333333333333333
3333333333333333
3300333300333333
3300333300333333
3333333333333333
3333333333333333
..333333333333..
..333333333333..
....33....33....
....33....33....
................
................
`],
  ["g", bitmap`
..444444444444..
..444444444444..
4444666666664444
4444666666664444
4466444444446644
4466444444446644
4466446666446644
4466446666446644
4466446666446644
4466446666446644
4466444444446644
4466444444446644
4444666666664444
4444666666664444
..444444444444..
..444444444444..
`]
)

const collectSound = tune`
150: E5~150,
150: G5~150,
4500`
const hitSound = tune`200: E4/200,
250: C4/250`
const winSound = tune`150: C5~150,
150: E5~150,
250: G5~250`

const levels = [
  map`
wwwwwwwwww
wp..c....w
w.ww..ww.w
w.c....c.w
w..ww....w
w.c...e..w
w......g.w
wwwwwwwwww`,
  map`
wwwwwwwwww
wp...w.c.w
w.ww.w...w
w.c..w.e.w
w....w...w
w.c....c.w
w..e..c.gw
wwwwwwwwww`,
  map`
wwwwwwwwww
wp.c.....w
w.ww.wwc.w
w....e...w
w.cww..c.w
w..e..e..w
w.c...c.gw
wwwwwwwwww`,
  map`
wwwwwwwwww
wp.c.....w
w.ww.wwc.w
w.c..e...w
w..ww..c.w
w.e..e...w
w.c...c.gw
wwwwwwwwww`
]

const panel = map`
wwwwwwwwww
wc......cw
w........w
w........w
w........w
w........w
wc......cw
wwwwwwwwww`

let mode = "title"
let stage = 0
let score = 0
let turns = 0
let moves = 0
let best = 0
let directions = []
let sound = true

setBackground(floor)
setSolids([player, wall])

function title() {
  mode = "title"
  clearText()
  setMap(panel)
  addText("PIXEL FRONTIER", {x: 3, y: 4, color: color`6`})
  addText("L: Play", {x: 6, y: 7, color: color`4`})
  addText("I: How to play", {x: 3, y: 9, color: color`2`})
  addText("J: Sound " + (sound ? "ON" : "OFF"), {x: 4, y: 11, color: color`2`})
}

function help() {
  mode = "help"
  clearText()
  setMap(panel)
  addText("HOW TO PLAY", {x: 4, y: 2, color: color`6`})
  addText("W A S D: Move", {x: 3, y: 4, color: color`2`})
  addText("Get all crystals", {x: 2, y: 6, color: color`2`})
  addText("Then reach gate", {x: 2, y: 8, color: color`2`})
  addText("Avoid patrols", {x: 3, y: 10, color: color`2`})
  addText("L: Back", {x: 5, y: 12, color: color`4`})
}

function hud() {
  clearText()
  addText("S" + (stage + 1) + " P" + score + " C" + getAll(crystal).length,
    {x: 1, y: 0, color: color`6`})
}

function loadStage() {
  mode = "game"
  clearText()
  setMap(levels[stage])
  turns = 0
  directions = []
  for (let i = 0; i < getAll(patrol).length; i++) {
    directions.push(i % 2 === 0 ? 1 : -1)
  }
  hud()
}

function start() {
  stage = 0
  score = 0
  moves = 0
  loadStage()
}

function endScreen(won) {
  mode = won ? "win" : "over"
  clearText()
  setMap(panel)
  addText(won ? "FRONTIER WON!" : "GAME OVER", {x: won ? 3 : 5, y: 3, color: color`6`})
  if (won && (best === 0 || moves < best)) best = moves
  addText("Score: " + score, {x: 5, y: 5, color: color`2`})
  addText("Moves: " + moves, {x: 5, y: 7, color: color`2`})
  if (won) addText("Best: " + best, {x: 5, y: 9, color: color`6`})
  addText("L: Play again", {x: 3, y: 11, color: color`4`})
  addText("I: Title", {x: 5, y: 13, color: color`2`})
  if (sound) playTune(won ? winSound : hitSound)
}

function movePatrols() {
  const enemies = getAll(patrol)
  for (let i = 0; i < enemies.length; i++) {
    const enemy = enemies[i]
    let next = enemy.x + directions[i]
    let blocked = next < 0 || next >= width() || getTile(next, enemy.y).some(s => s.type === wall || s.type === patrol)
    if (blocked) {
      directions[i] = -directions[i]
      next = enemy.x + directions[i]
      blocked = next < 0 || next >= width() || getTile(next, enemy.y).some(s => s.type === wall || s.type === patrol)
    }
    if (!blocked) enemy.x = next
  }
}

function move(dx, dy) {
  if (mode !== "game") return
  const hero = getFirst(player)
  const x = hero.x + dx
  const y = hero.y + dy
  if (x < 0 || y < 0 || x >= width() || y >= height()) return
  const tile = getTile(x, y)
  if (tile.some(s => s.type === wall)) return
  if (tile.some(s => s.type === patrol)) {
    endScreen(false)
    return
  }
  hero.x = x
  hero.y = y
  turns++
  moves++
  if (tile.some(s => s.type === crystal)) {
    for (const sprite of tile) {
      if (sprite.type === crystal) sprite.remove()
    }
    score += 10
    if (sound) playTune(collectSound)
  }
  if (tile.some(s => s.type === gate) && getAll(crystal).length === 0) {
    if (stage === levels.length - 1) {
      endScreen(true)
    } else {
      score += 20
      stage++
      loadStage()
    }
    return
  }
  const speed = stage === 0 ? 3 : stage === 1 ? 2 : 1
  if (turns % speed === 0) movePatrols()
  if (getTile(hero.x, hero.y).some(s => s.type === patrol)) {
    endScreen(false)
    return
  }
  hud()
}

onInput("w", () => move(0, -1))
onInput("a", () => move(-1, 0))
onInput("s", () => move(0, 1))
onInput("d", () => move(1, 0))
onInput("l", () => {
  if (mode === "title" || mode === "over" || mode === "win") start()
  else if (mode === "help") title()
})
onInput("i", () => {
  if (mode === "title") help()
  else if (mode === "over" || mode === "win") title()
})
onInput("j", () => {
  sound = !sound
  if (mode === "title") title()
})
onInput("k", () => start())

title()
