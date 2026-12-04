/*
@title: Amogus
@description: Avoid the space-like objects while flying around in space
@author: guccimortyerik
@tags: ['infinite', 'space',' among us']
@addedOn: 2026-11-11
*/

const player = "p"
const asteroid = "a"
const gigaAsteroid = "b"
const missile = "m"
const ufo = "u"
const debris = "d"
const star = "s"
const space = "z"

setLegend(
  [space, bitmap`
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

  [player, bitmap`
................
....3333333333..
....3333333333..
.LLL333333377777
.LLL333333377777
.LLL333333377777
.LLL3333333333..
.LLL3333333333..
.LLL3333333333..
.LLL3333333333..
.33.3333333333..
.99.3333333333..
.66.3333333333..
.66.3333..3333..
....3333..3333..
....3333..3333..`],

  [asteroid, bitmap`
................
................
................
......LLLLLL....
....LLLL1LLLLLL.
...LLLLLLLLLLLL.
..LLL1LLLL1LLLLL
..LLLLLLLLLL1LLL
.LLLLLLLLLLLLLLL
.LLL1LL1LLLLLLL.
.LLLLLLLLL1LLLL.
..LLLLLLLLLLLLL.
...LLLLLL1LLLL..
.......LLLL.....
................
................`],

  [gigaAsteroid, bitmap`
....LLLLLLLLL...
..LLLLL1LLLLLL..
.LLLLLLLLLL1LLL.
LLLLLLLLLLLLLLLL
L1LLLL1LLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLL1LLLL
LLL1LLLLLLLLLLLL
LLLLLLLLLLLLL1LL
LLLLLLLLL1LLLLLL
LLLLLLLLLLLLLL1L
LLL1LLLLLLLLLLLL
.LLLLLLLLLLLLLLL
..LLLLLLLL1LLLL.
...LLL1LLLLLL...
.....LLLLLL.....`],

  [missile, bitmap`
................
................
................
................
................
..11111111L396..
.111111111L3966.
1111111111L39666
.111111111L3966.
..11111111L396..
................
................
................
................
................
................`],

  [ufo, bitmap`
..D..4....4.D...
.D...4....4..D..
.....444444.....
...4444444444...
..444444444444..
..444444444444..
.....444444.....
.....DDDDDD.....
....DDDDDDDD....
......DDDD......
..D..........D..
...D........D...
....D......D....
.....D....D.....
......DDDD......
................`],

  [debris, bitmap`
................
.1.............1
....1......11..1
...111.....11...
................
............11..
...........111..
....11.......1..
...111..11......
.........1......
................
................
11..111....11...
11...1.....11...
.1.............1
................`],

  [star, bitmap`
................
................
................
.......66.......
......6666......
.......66.......
................
................
................
................
................
................
................
................
................
................`]
)

setBackground(space)

setMap(map`
..................
..................
..................
..................
..................
..................
..................
..................
..................
..................
..................
..................
..................
..................
..................
..................
..p...............
..................`)

const TICK_MS = 220
const SPAWN_CD = 10
const STAR_COUNT = 15
const LAST_COLUMN = width() - 1
const ENEMIES = [asteroid, gigaAsteroid, missile, ufo, debris]

let score = 0
let gameOver = false

const randomRow = () => Math.floor(Math.random() * height())
const clampRow = y => Math.max(0, Math.min(y, height() - 1))

function playerHit() {
  const p = getFirst(player)
  return getTile(p.x, p.y).some(sprite => ENEMIES.includes(sprite.type))
}

function stepLeft(sprite) {
  if (sprite.x === 0) sprite.remove()
  else sprite.x--
}

function moveLeft(type) {
  getAll(type).forEach(stepLeft)
}

function moveDebris(piece) {
  const roll = Math.random()
  if (roll < 0.15) piece.y = clampRow(piece.y - 1)
  else if (roll < 0.30) piece.y = clampRow(piece.y + 1)

  if (Math.random() < 0.8) stepLeft(piece)
}

function randomStarGen() {
  for (const s of getAll(star)) {
    if (s.x === 0) {
      s.x = LAST_COLUMN
      s.y = randomRow()
    } else {
      s.x--
    }
  }
}

function spawnDebrisField() {
  const count = 4 + Math.floor(Math.random() * 5)
  for (let i = 0; i < count; i++) {
    addSprite(LAST_COLUMN, randomRow(), debris)
  }
}

function spawnWave() {
  const roll = Math.random()

  if (roll < 0.25) addSprite(LAST_COLUMN, randomRow(), asteroid)

  else if (roll < 0.40) addSprite(LAST_COLUMN, randomRow(), gigaAsteroid)
  else if (roll < 0.55) addSprite(LAST_COLUMN, randomRow(), ufo)
  else if (roll < 0.95) spawnDebrisField()
  else addSprite(LAST_COLUMN, randomRow(), missile)
}

function showScore() {
  clearText()
  addText(String(score), { x: 0, y: 0, color: color`3` })
}

function endGame() {
  gameOver = true
  clearInterval(gameLoop)
  clearText()
  addText("GAME OVER", { x: 2, y: 6, color: color`3` })
  addText("SCORE " + score, { x: 2, y: 8, color: color`3` })
}

function movePlayer(dy) {
  if (gameOver) return

  const p = getFirst(player)
  p.y = clampRow(p.y + dy)

  if (playerHit()) endGame()
}

onInput("w", () => movePlayer(-1))
onInput("s", () => movePlayer(1))

function tick() {
  score++
  showScore()

  if (score % 2 === 0) {
    randomStarGen()
    moveLeft(gigaAsteroid)
  }
  
  moveLeft(asteroid)
  moveLeft(ufo)
  moveLeft(missile)
  getAll(debris).forEach(moveDebris)
  if (playerHit()) return endGame()

  moveLeft(missile)
  if (playerHit()) return endGame()

  if (score % SPAWN_CD === 0) spawnWave()
}

for (let i = 0; i < STAR_COUNT; i++) {
  addSprite(Math.floor(Math.random() * width()), randomRow(), star)
}

const gameLoop = setInterval(tick, TICK_MS)
