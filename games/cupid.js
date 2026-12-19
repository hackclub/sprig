/*
@title: cupid
@author: rizz
@description: space arcade shooter in sprig js
@tags: ['arcade', 'space']
@addedOn: 2026-12-19
*/


const player = "p"
const arrow = "a"
const superArrow = "b"
const alien = "e"
const tough = "t"
const warn = "w"
const laser = "z"
const heart = "h"

setLegend(
  [ player, bitmap`
................
................
.......000......
.......0.0......
......0..0......
......0...0.0...
....0003.30.0...
....0.0...000...
....0.05550.....
......0...0.....
.....0....0.....
.....0...0......
......000.......
......0.0.......
.....00.00......
................` ],
  [ arrow, bitmap`
................
................
................
................
.......3........
......333.......
.0000033333.....
......333.......
.......3........
................
................
................
................
................
................
................` ],
  [ superArrow, bitmap`
................
................
....333..333....
...3553333553...
..355533335553..
..333333333333..
...3333333333...
....33333333....
.....333333.....
......3333......
.......33.......
................
................
................
................
................` ],
  [ alien, bitmap`
................
...22......22...
....22....22....
..222222222222..
.22.22222222.22.
.222222222222222
.22.222..222.22.
.22..22..22..22.
...22......22...
..22..2222..22..
................
................
................
................
................
................` ],
  [ tough, bitmap`
................
..444444444444..
.44.44444444.44.
.44444444444444.
444.44444444.444
4444442222444444
.44442222224444.
..444444444444..
...44..44..44...
..44...44...44..
................
................
................
................
................
................` ],
  [ warn, bitmap`
................
................
.......55.......
.......55.......
.......55.......
.......55.......
.......55.......
................
.......55.......
.......55.......
................
................
................
................
................
................` ],
  [ laser, bitmap`
................
................
.......5........
.......5........
.......5........
.......5........
.......5........
.......5........
.......5........
.......5........
.......5........
.......5........
................
................
................
................` ],
  [ heart, bitmap`
................
................
....333..333....
...3333333333...
..333333333333..
..333333333333..
...3333333333...
....33333333....
.....333333.....
......3333......
.......33.......
................
................
................
................
................` ]
)

setSolids([alien, tough])

const waves = [
  map`
................
...e..e..e..e...
.....e..e..e....
................
................
................
.......h........
................
.......p........`,
  map`
................
..e..t..t..e....
...e..e..e..e...
................
................
..h..........h..
................
................
.......p........`,
  map`
................
.t..e..t..e..t..
..e..t..t..e....
...e..e..e..e...
................
.......h........
................
................
.......p........`
]

let wave = 0
let score = 0
let combo = 1
let hp = 3
let charge = 0
let alienDir = 1
let turn = 0
let gameOver = false
let won = false

// Track arrow/super-arrow velocities by coordinate string key
let shotDirs = {}

function keyOf(x, y) {
  return x + "," + y
}

function removeTypeAt(x, y, type) {
  for (const s of getTile(x, y)) {
    if (s.type === type) s.remove()
  }
}

function loadWave(idx) {
  wave = idx
  alienDir = 1
  turn = 0
  shotDirs = {}
  setMap(waves[wave])
  renderHud()
}

function resetGame() {
  score = 0
  combo = 1
  hp = 3
  charge = 0
  gameOver = false
  won = false
  loadWave(0)
}

function renderHud() {
  clearText()
  if (gameOver) {
    addText(won ? "YOU WIN!" : "GAME OVER", { x: 2, y: 3 })
    addText("SCORE " + score, { x: 2, y: 5 })
    addText("W TO RETRY", { x: 2, y: 7 })
    return
  }
  const bar = charge >= 3 ? "MAX" : String(charge)
  addText("W" + (wave + 1) + " HP" + hp + " x" + combo + " B:" + bar + " S:" + score, { x: 0, y: 0 })
}

function movePlayer(dx, dy) {
  if (gameOver) {
    resetGame()
    return
  }
  const p = getFirst(player)
  if (!p) return

  const nx = p.x + dx
  const ny = p.y + dy
  if (nx < 0 || nx >= width() || ny < 1 || ny >= height()) return

  const here = getTile(nx, ny)
  if (here.some(t => t.type === alien || t.type === tough)) return

  if (here.some(t => t.type === heart)) {
    removeTypeAt(nx, ny, heart)
    if (hp < 3) hp += 1
    else score += 25
  }

  if (here.some(t => t.type === laser || t.type === warn)) {
    removeTypeAt(nx, ny, laser)
    removeTypeAt(nx, ny, warn)
    hp -= 1
    combo = 1
  }

  p.x = nx
  p.y = ny
}

function fire(dx, dy) {
  if (gameOver) {
    resetGame()
    return
  }
  const p = getFirst(player)
  if (!p) return

  const sx = p.x + dx
  const sy = p.y + dy
  if (sx < 0 || sx >= width() || sy < 1 || sy >= height()) return

  const isSuper = charge >= 3
  if (isSuper) charge = 0

  const type = isSuper ? superArrow : arrow
  if (resolveShotHit(sx, sy, type)) return

  addSprite(sx, sy, type)
  shotDirs[keyOf(sx, sy)] = { dx, dy, type }
}

function resolveShotHit(x, y, type) {
  const here = getTile(x, y)
  const hasTough = here.some(t => t.type === tough)
  const hasAlien = here.some(t => t.type === alien)
  const hasLaser = here.some(t => t.type === laser || t.type === warn)

  if (type === superArrow) {
    let hitAny = false
    if (hasTough) {
      removeTypeAt(x, y, tough)
      score += 25 * combo
      hitAny = true
    }
    if (hasAlien) {
      removeTypeAt(x, y, alien)
      score += 20 * combo
      hitAny = true
    }
    if (hasLaser) {
      removeTypeAt(x, y, laser)
      removeTypeAt(x, y, warn)
      score += 5 * combo
      hitAny = true
    }
    if (hitAny) combo = Math.min(4, combo + 1)
    return false
  }

  if (hasTough) {
    removeTypeAt(x, y, tough)
    addSprite(x, y, alien)
    score += 15 * combo
    combo = Math.min(4, combo + 1)
    charge = Math.min(3, charge + 1)
    return true
  }

  if (hasAlien) {
    removeTypeAt(x, y, alien)
    score += 10 * combo
    combo = Math.min(4, combo + 1)
    charge = Math.min(3, charge + 1)
    return true
  }

  if (hasLaser) {
    removeTypeAt(x, y, laser)
    removeTypeAt(x, y, warn)
    score += 5 * combo
    return true
  }

  return false
}

function stepShots() {
  const nextDirs = {}
  const active = [...getAll(arrow), ...getAll(superArrow)]

  for (const s of active) {
    const k = keyOf(s.x, s.y)
    const info = shotDirs[k] || { dx: 0, dy: -1, type: s.type }
    const type = info.type
    const steps = type === superArrow ? 2 : 1

    let cx = s.x
    let cy = s.y
    s.remove()

    let stopped = false
    for (let step = 0; step < steps; step++) {
      const nx = cx + info.dx
      const ny = cy + info.dy
      if (nx < 0 || nx >= width() || ny < 1 || ny >= height()) {
        stopped = true
        break
      }
      if (resolveShotHit(nx, ny, type)) {
        stopped = true
        break
      }
      cx = nx
      cy = ny
    }

    if (!stopped) {
      addSprite(cx, cy, type)
      nextDirs[keyOf(cx, cy)] = info
    } else {
      combo = 1
    }
  }

  shotDirs = nextDirs
}

function stepLasers() {
  const p = getFirst(player)
  if (!p) return

  for (const w of getAll(warn)) {
    const x = w.x
    const y = w.y
    w.remove()
    if (p.x === x && p.y === y) {
      hp -= 1
      combo = 1
    } else {
      addSprite(x, y, laser)
    }
  }

  const bolts = getAll(laser).sort((a, b) => b.y - a.y)
  for (const b of bolts) {
    const x = b.x
    const ny = b.y + 1
    b.remove()
    if (ny >= height()) continue
    if (p.x === x && p.y === ny) {
      hp -= 1
      combo = 1
    } else {
      addSprite(x, ny, laser)
    }
  }
}

function stepAliens() {
  const enemies = [...getAll(alien), ...getAll(tough)]
  if (enemies.length === 0) return

  let hitEdge = false
  for (const e of enemies) {
    const nx = e.x + alienDir
    if (nx < 0 || nx >= width()) {
      hitEdge = true
      break
    }
  }

  if (hitEdge) {
    alienDir *= -1
    const sorted = enemies.sort((a, b) => b.y - a.y)
    for (const e of sorted) {
      const ny = e.y + 1
      if (ny >= height()) {
        e.remove()
        hp -= 1
        combo = 1
      } else {
        e.y = ny
      }
    }
  } else {
    const sorted = enemies.sort((a, b) => alienDir > 0 ? b.x - a.x : a.x - b.x)
    for (const e of sorted) {
      e.x += alienDir
    }
  }

  if (turn % 2 === 1 && enemies.length > 0) {
    const shooter = enemies[Math.floor(Math.random() * enemies.length)]
    const ty = shooter.y + 1
    if (ty < height() && !getTile(shooter.x, ty).some(t => t.type === alien || t.type === tough)) {
      addSprite(shooter.x, ty, warn)
    }
  }
}

function checkState() {
  if (hp <= 0) {
    gameOver = true
    won = false
    renderHud()
    return
  }

  const remaining = getAll(alien).length + getAll(tough).length
  if (remaining === 0) {
    if (wave + 1 < waves.length) {
      loadWave(wave + 1)
    } else {
      gameOver = true
      won = true
      renderHud()
    }
  } else {
    renderHud()
  }
}

loadWave(0)

onInput("w", () => movePlayer(0, -1))
onInput("s", () => movePlayer(0, 1))
onInput("a", () => movePlayer(-1, 0))
onInput("d", () => movePlayer(1, 0))

onInput("i", () => fire(0, -1))
onInput("k", () => fire(0, 1))
onInput("j", () => fire(-1, 0))
onInput("l", () => fire(1, 0))

afterInput(() => {
  if (gameOver) return
  turn += 1
  stepShots()
  stepLasers()
  stepAliens()
  checkState()
})


