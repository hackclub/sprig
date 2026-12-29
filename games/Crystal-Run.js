
const player = "p"
const wall = "w"
const crystal = "c"
const exit = "e"
const enemy = "d"

setLegend(
  [player, bitmap`
................
.....33.........
....3333........
....3553........
...333333.......
...3.33.3.......
...333333.......
....3..3........
...33..33.......
...33..33.......
....3..3........
....3..3........
...33..33.......
................
................
................`],

  [wall, bitmap`
1111111111111111
1111111111111111
11...........111
11...........111
1111111111111111
1111111111111111
11...........111
11...........111
1111111111111111
1111111111111111
11...........111
11...........111
1111111111111111
1111111111111111
1111111111111111
1111111111111111`],

  [crystal, bitmap`
................
................
......3333......
.....333333.....
....33333333....
...3333333333...
...3333333333...
...3333333333...
...3333333333...
....33333333....
.....333333.....
......3333......
................
................
................
................`],

  [exit, bitmap`
................
....555555......
...55555555.....
..5555555555....
.555555555555...
.555555555555...
.555555555555...
.555555555555...
.555555555555...
.555555555555...
..5555555555....
...55555555.....
....555555......
................
................
................`],

  [enemy, bitmap`
................
....444444......
...44444444.....
..44CCCCCC44....
.44CCCCCCCC44...
.44CC44..44CC...
.44CCCCCCCC44...
..4444444444....
....44..44......
...44....44.....
...44....44.....
................
................
................
................
................`]
)

setSolids([player, wall])

const levels = [
  map`
wwwwwwww
wp.....w
w..c...w
w.ww...w
w...d..w
wc.....e
w......w
wwwwwwww`,

  map`
wwwwwwww
wp..c..w
w.ww...w
w...d..w
w.ww...w
wc.....w
w......e
wwwwwwww`,

  map`
wwwwwwww
wp...c.w
w.ww...w
w....d.w
w.ww...w
wc.....w
w......e
wwwwwwww`
]

let currentLevel = 0

function startLevel() {
  setMap(levels[currentLevel])
}

function movePlayer(x, y) {
  const p = getFirst(player)
  p.x += x
  p.y += y
}

function collectCrystals() {
  const p = getFirst(player)

  for (const c of getAll(crystal)) {
    if (c.x === p.x && c.y === p.y) {
      c.remove()
    }
  }
}

function moveEnemy() {
  const bots = getAll(enemy)
  const p = getFirst(player)

  for (const bot of bots) {
    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]

    const direction = directions[
      Math.floor(Math.random() * directions.length)
    ]

    const x = bot.x + direction[0]
    const y = bot.y + direction[1]

    if (!getTile(x, y).some(s => s.type === wall)) {
      bot.x = x
      bot.y = y
    }

    if (bot.x === p.x && bot.y === p.y) {
      startLevel()
      return
    }
  }
}

function checkExit() {
  const p = getFirst(player)

  const atExit = getTile(p.x, p.y).some(
    s => s.type === exit
  )

  if (!atExit) return

  if (getAll(crystal).length === 0) {
    currentLevel++

    if (currentLevel === levels.length) {
      clearText()
      addText("YOU ESCAPED!", {
        x: 3,
        y: 5,
        color: color`3`
      })
      return
    }

    startLevel()
  }
}

startLevel()

onInput("w", () => movePlayer(0, -1))
onInput("s", () => movePlayer(0, 1))
onInput("a", () => movePlayer(-1, 0))
onInput("d", () => movePlayer(1, 0))

onInput("j", () => {
  currentLevel = 0
  startLevel()
})

afterInput(() => {
  collectCrystals()
  checkExit()

  if (currentLevel < levels.length) {
    moveEnemy()
  }
})
