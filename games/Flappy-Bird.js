/*
@title: Flappy Bird+ (Sprig)
@author: Xayden
@description: This game mimics the main gameplay loop of flappy bird but aslo adds coins that can be collected for extra points.
@tags: ['classic', 'endless']
@addedOn: 2026-12-19
*/

const BIRD = "b"
const PIPE_TOP = "T"
const PIPE_BOTTOM = "P"
const GROUND = "g"
const SKY = "s"
const STAR = "c"

const MAP_W = 16
const MAP_H = 16
const PLAYABLE_H = MAP_H - 1

const FLAP_TUNE = "C5:0.06 E5:0.06"
const POINT_TUNE = "G5:0.06 B5:0.08"
const HIT_TUNE = "C4:0.12 A3:0.18"

function safePlayTune(tuneStr) {
  try {
    if (typeof playTune === "function") {
      playTune(tuneStr)
    }
  } catch (err) {
    // Ignore audio errors if audio context is unavailable
  }
}

setLegend(
  [ SKY, bitmap`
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
................` ],

  [ BIRD, bitmap`
................
................
................
.......77.......
......7777......
.....777777.....
....77777777....
...7777777777...
..777777777777..
.77777777777777.
.77007770007770.
..770000000077..
...7700000077...
....77707777....
.....777777.....
......7777......` ],

  [ PIPE_TOP, bitmap`
................
................
................
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..555555555555..
................` ],

  [ PIPE_BOTTOM, bitmap`
................
..555555555555..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
................` ],

  [ STAR, bitmap`
................
.......55.......
.......55.......
.....555555.....
..555555555555..
....55555555....
.....555555.....
....55555555....
...5555..5555...
..555........555
................
................
................
................
................
................` ],

  [ GROUND, bitmap`
4444444444444444
2222222222222222
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444` ]
)

setBackground(SKY)
setSolids([PIPE_TOP, PIPE_BOTTOM, GROUND])

const baseMap = map`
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
gggggggggggggggg`
setMap(baseMap)

getAll(GROUND).forEach(s => s.remove())
for (let x = 0; x < MAP_W; x++) addSprite(x, MAP_H - 1, GROUND)

addSprite(2, 7, BIRD)
let bird = getFirst(BIRD)

let birdFy = bird.y
let gravity = 0
let score = 0
let bestScore = 0
let state = "ready" // "ready" | "playing" | "gameover"
let tickId = 0

let pipes = []
let stars = []
const GAP_SIZE = 4
const BASE_SCROLL_SPEED = 0.42
const MAX_SCROLL_SPEED = 0.72
const TICK_MS = 80
const SPAWN_TICKS = 13
let spawnCounter = 0

function getScrollSpeed() {
  const ramped = BASE_SCROLL_SPEED + score * 0.015
  return Math.min(MAX_SCROLL_SPEED, ramped)
}

function addPipeAtColumn(colX) {
  const minGapY = 1
  const maxGapY = Math.max(minGapY, PLAYABLE_H - GAP_SIZE - 1)
  const gapY = Math.floor(Math.random() * (maxGapY - minGapY + 1)) + minGapY

  pipes.push({ x: colX, gapY: gapY, gapSize: GAP_SIZE, passed: false })

  if (Math.random() < 0.5) {
    const starY = gapY + Math.floor(GAP_SIZE / 2)
    stars.push({ x: colX, y: starY, collected: false })
  }
}

function setupInitialPipes() {
  pipes = []
  stars = []
  spawnCounter = 0

  for (let i = 0; i < 3; i++) {
    const startX = MAP_W - 1 + i * Math.floor(SPAWN_TICKS * BASE_SCROLL_SPEED) + i * 6
    addPipeAtColumn(startX)
  }
}

function renderWorld() {
  getAll(PIPE_TOP).forEach(s => s.remove())
  getAll(PIPE_BOTTOM).forEach(s => s.remove())
  getAll(STAR).forEach(s => s.remove())

  pipes.forEach(p => {
    const col = Math.round(p.x)
    if (col >= 0 && col < MAP_W) {
      for (let y = 0; y < p.gapY; y++) {
        addSprite(col, y, PIPE_TOP)
      }
      const bottomStart = p.gapY + p.gapSize
      for (let y = bottomStart; y < PLAYABLE_H; y++) {
        addSprite(col, y, PIPE_BOTTOM)
      }
    }
  })

  stars.forEach(st => {
    if (st.collected) return
    const col = Math.round(st.x)
    if (col >= 0 && col < MAP_W && st.y >= 0 && st.y < PLAYABLE_H) {
      addSprite(col, st.y, STAR)
    }
  })
}

function showReadyScreen() {
  clearText()
  addText("FLAPPY+", { x: 4, y: 4, color: color`5` })
  addText("W: Flap", { x: 5, y: 10, color: color`3` })
}

function tick() {
  if (state !== "playing") return

  const currentTick = ++tickId
  const speed = getScrollSpeed()

  gravity += 0.18
  if (gravity > 3) gravity = 3
  birdFy += gravity

  if (birdFy < 0) birdFy = 0
  if (birdFy > PLAYABLE_H - 1) birdFy = PLAYABLE_H - 1
  bird.y = Math.round(birdFy)

  pipes.forEach(p => {
    p.x -= speed
  })
  stars.forEach(st => {
    st.x -= speed
  })

  while (pipes.length > 0 && pipes[0].x < -2) {
    pipes.shift()
  }
  stars = stars.filter(st => !st.collected && st.x >= -2)

  spawnCounter++
  if (spawnCounter >= SPAWN_TICKS) {
    addPipeAtColumn(MAP_W - 1)
    spawnCounter = 0
  }

  renderWorld()

  const bx = Math.floor(bird.x)
  const by = Math.floor(bird.y)

  stars.forEach(st => {
    if (!st.collected && Math.round(st.x) === bx && st.y === by) {
      st.collected = true
      score += 2
      if (score > bestScore) bestScore = score
      safePlayTune(POINT_TUNE)
    }
  })

  pipes.forEach(p => {
    if (!p.passed && bird.x > p.x + 0.5) {
      p.passed = true
      score++
      if (score > bestScore) bestScore = score
      safePlayTune(POINT_TUNE)
    }
  })

  const tileSprites = getTile(bx, by)
  const hitPipe = tileSprites.some(s => s.type === PIPE_TOP || s.type === PIPE_BOTTOM)
  const hitGround = by >= PLAYABLE_H

  if (hitPipe || hitGround) {
    state = "gameover"
    safePlayTune(HIT_TUNE)
    clearText()
    addText("Game Over", { x: 4, y: 5, color: color`3` })
    addText("Score: " + score, { x: 4, y: 7, color: color`3` })
    addText("Best: " + bestScore, { x: 4, y: 8, color: color`5` })
    addText("S: Restart", { x: 3, y: 10, color: color`3` })
    return
  }

  clearText()
  addText("Score: " + score, { x: 1, y: 1, color: color`3` })

  if (state === "playing" && currentTick === tickId) {
    setTimeout(tick, TICK_MS)
  }
}

function flap() {
  if (state === "gameover") return

  if (state === "ready") {
    state = "playing"
    setupInitialPipes()
    tick()
  }

  gravity = -0.9
  birdFy += gravity
  if (birdFy < 0) birdFy = 0
  if (birdFy > PLAYABLE_H - 1) birdFy = PLAYABLE_H - 1
  bird.y = Math.round(birdFy)
  safePlayTune(FLAP_TUNE)
}

onInput("w", flap)
onInput("i", flap)

onInput("s", () => {
  if (state !== "gameover") return

  tickId++
  bird.x = 2
  birdFy = 7
  bird.y = Math.round(birdFy)
  gravity = 0
  score = 0
  state = "ready"
  renderWorld()
  showReadyScreen()
})

setupInitialPipes()
renderWorld()
showReadyScreen()