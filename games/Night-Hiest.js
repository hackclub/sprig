/*
@title: Echoes of the Deep
@description: Pulse sonar to reveal pearls and walls—but watch out, the sound wakes the hunters!
@author: Sarthak Mathur
@tags: ['puzzle', 'stealth', 'maze']
@addedOn: 2026-12-20
*/

const player = "p"
const wall = "w"
const pearl = "c"
const hunter = "h"
const door = "d"
const pulse = "s"
const seenWall = "v"

setLegend(
  [player, bitmap`
................
.....000000.....
....00111100....
...0111111110...
...0110110110...
...0111111110...
....00111100....
.....000000.....
...0000110000...
..00..0110..00..
......0110......
.....00..00.....
....00....00....
................
................
................`],
  [wall, bitmap`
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
................
................
................
................
................
................`],
  [seenWall, bitmap`
8888888888888888
8999999999999998
8988888888888898
8989999999999898
8989888888889898
8989899999989898
8989898888989898
8989898888989898
8989899999989898
8989888888889898
8989999999999898
8988888888888898
8999999999999998
8888888888888888
................
................`],
  [pearl, bitmap`
................
................
......3333......
.....333333.....
....33311333....
...3331111333...
...3331111333...
...3333113333...
...3333333333...
....33333333....
.....333333.....
......3333......
................
................
................
................`],
  [hunter, bitmap`
................
....44444444....
...4444444444...
..444114411444..
..444144441444..
..444444444444..
..444444444444..
...4444444444...
..44.44..44.44..
.44..44..44..44.
.4...44..44...4.
................
................
................
................
................`],
  [door, bitmap`
..555555555555..
.55555555555555.
.55..555555..55.
.55..55..55..55.
.55..55..55..55.
.55..55..55..55.
.55..555555..55.
.55..555555..55.
.55..55..55..55.
.55..55..55..55.
.55..55..55..55.
.55..555555..55.
.55555555555555.
..555555555555..
................
................`],
  [pulse, bitmap`
................
......2222......
....22....22....
...2........2...
..2...2222...2..
..2..2....2..2..
.2..2..22..2..2.
.2..2..22..2..2.
..2..2....2..2..
..2...2222...2..
...2........2...
....22....22....
......2222......
................
................
................`]
)

setSolids([player, wall, seenWall])

const levels = [
  map`
wwwwwwwwww
wp...w...w
w.ww.w.c.w
w..w...w.w
ww.www.w.w
w.c..h...w
w.wwwwww.w
w......d.w
wwwwwwwwww`,

  map`
wwwwwwwwww
wp.w..c..w
w..w.www.w
w.ww...w.w
w..h.w...w
ww.www.w.w
w.c..w.h.w
w..w...d.w
wwwwwwwwww`,

  map`
wwwwwwwwww
wp..h..w.w
www.ww.w.w
w.c....w.w
w.wwww.w.w
w..h...c.w
ww.www.www
w..c...d.w
wwwwwwwwww`
]

let levelIndex = 0
let pearlsLeft = 0
let sonarCount = 5
let gameOver = false
let gameWon = false
let huntersAwake = false
let timers = []

function clearAllTimers() {
  timers.forEach(t => clearTimeout(t))
  timers = []
}

function updateHUD() {
  clearText()
  if (gameWon) {
    addText("YOU ESCAPED!", { x: 4, y: 6, color: color`3` })
    addText("Press J to play", { x: 2, y: 8, color: color`2` })
    return
  }
  if (gameOver) {
    addText("CAUGHT IN THE DARK", { x: 1, y: 6, color: color`4` })
    addText("Press J to retry", { x: 2, y: 8, color: color`2` })
    return
  }
  addText(`L:${levelIndex + 1} P:${pearlsLeft} S:${sonarCount}`, { x: 2, y: 15, color: color`3` })
}

function loadLevel(idx) {
  clearAllTimers()
  levelIndex = idx
  gameOver = false
  gameWon = false
  huntersAwake = false
  sonarCount = 5 + idx
  setMap(levels[levelIndex])
  pearlsLeft = getAll(pearl).length
  updateHUD()
}

function triggerSonar() {
  if (gameOver || gameWon || sonarCount <= 0) return
  sonarCount--
  huntersAwake = true

  const p = getFirst(player)
  if (!p) return

  getAll(wall).forEach(w => {
    const dist = Math.abs(w.x - p.x) + Math.abs(w.y - p.y)
    if (dist <= 3) {
      const wx = w.x
      const wy = w.y
      w.remove()
      addSprite(wx, wy, seenWall)
    }
  })

  
  addSprite(p.x, p.y, pulse)
  timers.push(setTimeout(() => {
    getAll(pulse).forEach(s => s.remove())
  }, 300))

  timers.push(setTimeout(() => {
    getAll(seenWall).forEach(vw => {
      const vx = vw.x
      const vy = vw.y
      vw.remove()
      addSprite(vx, vy, wall)
    })
    huntersAwake = false
  }, 2000))

  updateHUD()
}

function moveHunters() {
  const p = getFirst(player)
  if (!p || gameOver || gameWon) return

  getAll(hunter).forEach(h => {
    const dist = Math.abs(h.x - p.x) + Math.abs(h.y - p.y)
    if (huntersAwake || dist <= 2) {
      const dx = Math.sign(p.x - h.x)
      const dy = Math.sign(p.y - h.y)

      const canMove = (nx, ny) =>
        !getTile(nx, ny).some(s => s.type === wall || s.type === seenWall || s.type === hunter)

      if (dx !== 0 && canMove(h.x + dx, h.y)) {
        h.x += dx
      } else if (dy !== 0 && canMove(h.x, h.y + dy)) {
        h.y += dy
      }
    }

    if (h.x === p.x && h.y === p.y) {
      gameOver = true
      clearAllTimers()
      updateHUD()
    }
  })
}

loadLevel(0)


onInput("j", () => {
  if (gameWon) loadLevel(0)
  else loadLevel(levelIndex)
})

onInput("i", () => triggerSonar())

onInput("w", () => { if (!gameOver && !gameWon) getFirst(player).y-- })
onInput("s", () => { if (!gameOver && !gameWon) getFirst(player).y++ })
onInput("a", () => { if (!gameOver && !gameWon) getFirst(player).x-- })
onInput("d", () => { if (!gameOver && !gameWon) getFirst(player).x++ })

afterInput(() => {
  if (gameOver || gameWon) return
  const p = getFirst(player)
  if (!p) return


  getAll(pearl).forEach(c => {
    if (c.x === p.x && c.y === p.y) {
      c.remove()
      pearlsLeft--
    }
  })

  const d = getFirst(door)
  if (d && d.x === p.x && d.y === p.y && pearlsLeft === 0) {
    if (levelIndex + 1 < levels.length) {
      loadLevel(levelIndex + 1)
      return
    } else {
      gameWon = true
      clearAllTimers()
      updateHUD()
      return
    }
  }

  moveHunters()
  updateHUD()
})
