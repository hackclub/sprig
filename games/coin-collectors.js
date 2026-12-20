/*
@title: coin collector
@description: Collect all the coins in 3 levels to win.
@author: 
@tags: ['puzzle']
@addedOn: 2026-12-20
*/

// Controls: W A S D to move, K to replay after winning

const player = "p"
const coin = "c"
const wall = "w"

setLegend(
  [ player, bitmap`
................
................
.....000000.....
....07777770....
....07777770....
....07277270....
....07777770....
.....000000.....
....00000000....
....07777770....
....07777770....
....07777770....
....00000000....
....00....00....
....00....00....
................` ],
  [ coin, bitmap`
................
................
.....DDDDDD.....
....DDDDDDDD....
...DDDDDDDDDD...
...DDDD00DDDD...
...DDDD00DDDD...
...DDDD00DDDD...
...DDDD00DDDD...
...DDDDDDDDDD...
....DDDDDDDD....
.....DDDDDD.....
................
................
................
................` ],
  [ wall, bitmap`
LLLLLLLLLLLLLLLL
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
L11111111111111L
LLLLLLLLLLLLLLLL` ]
)

// 3 levels: w = wall, p = player, c = coin
const levels = [
  map`
wwwwwwwwww
wp...w..cw
w.ww.w.w.w
w.c..w.w.w
w.wwww.w.w
w...c..w.w
wwwwww...w
wwwwwwwwww`,
  map`
wwwwwwwwww
wp..w...cw
w.w.w.ww.w
w.w...wc.w
w.www.w.ww
w..cw....w
wwwwwwwwww
wwwwwwwwww`,
  map`
wwwwwwwwww
wp...w..cw
w.ww.w.w.w
w.c..w.w.w
wwww.w.w.w
w........w
wc.w..w.cw
wwwwwwwwww`
]

let level = 0
let coinsLeft = 0
let finished = false

// Load the current level
function startLevel() {
  clearText()
  setMap(levels[level])
  coinsLeft = getAll(coin).length
  addText("LEVEL " + (level + 1) + "/" + levels.length, { x: 1, y: 0, color: color`3` })
}

// Move the player, but only if the next tile is not a wall
function move(dx, dy) {
  if (finished) return
  const p = getFirst(player)
  const newX = p.x + dx
  const newY = p.y + dy
  const hitsWall = getTile(newX, newY).some(t => t.type === wall)
  if (!hitsWall) {
    p.x = newX
    p.y = newY
  }
}

onInput("w", () => move(0, -1))
onInput("s", () => move(0, 1))
onInput("a", () => move(-1, 0))
onInput("d", () => move(1, 0))

// K = play again after winning
onInput("k", () => {
  if (finished) {
    finished = false
    level = 0
    startLevel()
  }
})

// After every move: pick up a coin if we are standing on one
afterInput(() => {
  if (finished) return

  const p = getFirst(player)
  getTile(p.x, p.y).slice().forEach(t => {
    if (t.type === coin) {
      t.remove()
      coinsLeft -= 1
    }
  })

  // All coins collected: next level, or win
  if (coinsLeft === 0) {
    level += 1
    if (level >= levels.length) {
      finished = true
      clearText()
      addText("YOU WIN!", { x: 6, y: 7, color: color`3` })
      addText("press K to replay", { x: 1, y: 9, color: color`3` })
    } else {
      startLevel()
    }
  }
})

startLevel()
