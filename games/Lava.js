/*
@title: Lava!
@description: Cross the crumbling purple stone bridges above boiling lava! Play through handcrafted levels or survive Endless mode.
@author: Divit Sikand
@tags: ['voxel', 'puzzle', 'arcade']
@addedOn: 2026-12-04
*/

const player = "p"
const tile = "t"
const cracked = "c"
const gem = "g"
const exit = "e"
const lava = "l"
const menuStone = "m"

// Retro Chiptune Sound Effects
const menuBlip = tune`
600: c5~600`

const stepSound = tune`
800: g3~800`

const crackSound = tune`
900: d3~900, a2~900`

const gemSound = tune`
900: e5~900, g5~900, c6~900`

const lavaSound = tune`
600: f3~600, d3~600, a2~600, d2~600`

const winSound = tune`
600: c5~600, e5~600, g5~600, c6~400`

setLegend(
  [ player, bitmap`
................
.....444444.....
....47777774....
....47077074....
....47777774....
....45555554....
.....555555.....
...4444444444...
..477777777774..
..477777777774..
..455555555554..
...5555555555...
....000..000....
....000..000....
................
................` ],
  [ gem, bitmap`
................
.......77.......
......7447......
.....747747.....
....74777747....
...7477557747...
...7477557747...
....74777747....
.....744447.....
......7557......
.......77.......
................
.....000000.....
......0000......
................
................` ],
  [ exit, bitmap`
.44444444444444.
4777777777777774
4744444444444474
4745555555555474
4745444444445474
4745455555545474
4745454444545474
4745455555545474
4745444444445474
4745555555555474
4744444444444474
4111111111111174
4111111111111174
4111111111111174
.00000000000000.
................` ],
  [ tile, bitmap`
.11111111111111.
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1111111111111111
1111111111111111
1111111111111111
1111111111111111
.00000000000000.
................` ],
  [ cracked, bitmap`
.11111111111111.
1222200222222221
1222220022222221
1222200222222221
1222220002222221
1222222200222221
1222222002222221
1222220022222221
1222200222222221
1222002222222221
1110011111111111
1100111111111111
1110011111111111
1111001111111111
.00000000000000.
................` ],
  [ lava, bitmap`
3399993333999966
3996699333996676
3996769333399669
9999699333339993
9669993333333333
9676933333999933
9969933339966993
3999333339967693
3333333339966993
3339999333999933
3399669933333333
3399676933333333
3399669933399933
3339999333996693
3333333333996693
3333333333399933` ],
  [ menuStone, bitmap`
1111111111111111
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1111111111111111
1111111111111111
1111111111111111
1111111111111111
0000000000000000
0000000000000000` ]
)

const levels = [
  map`
..........
.ptttgttt.
.t......t.
.ttgtttte.
..........`,
  map`
............
.pttttttttt.
.t...t....t.
.ttgtt.ttgt.
.t.....t..t.
.tttttttte..
............`,
  map`
............
.ptttgttttt.
...t...t..t.
.gtttttt.gt.
.t...t....t.
.ttgtttttte.
............`
]

let gameState = "menu"
let selectedMode = 0 // 0 = LEVELS, 1 = ENDLESS
let level = 0
let endlessStage = 1
let score = 0
let prevX = 0
let prevY = 0
let moved = false

function drawMenu() {
  gameState = "menu"
  clearText()
  setBackground(menuStone)
  setMap(map`
..........
..........
..........
..........
..........
..........
..........`)

  addText("LAVA!", { x: 7, y: 2, color: color`9` })
  addText("=====", { x: 7, y: 3, color: color`3` })

  if (selectedMode === 0) {
    addText("> LEVELS", { x: 5, y: 6, color: color`6` })
    addText("  ENDLESS", { x: 5, y: 8, color: color`7` })
  } else {
    addText("  LEVELS", { x: 5, y: 6, color: color`7` })
    addText("> ENDLESS", { x: 5, y: 8, color: color`6` })
  }

  addText("W/S:PICK D:PLAY", { x: 2, y: 12, color: color`6` })
}

function generateEndlessMap() {
  const w = 10
  const h = 7
  let grid = Array.from({ length: h }, () => Array(w).fill("."))
  let x = 1
  let y = Math.floor(Math.random() * 3) + 2
  grid[y][x] = "p"

  while (x < w - 2) {
    const dir = Math.random()
    if (dir < 0.55) {
      x++
    } else if (dir < 0.77 && y > 1) {
      y--
    } else if (y < h - 2) {
      y++
    } else {
      x++
    }

    if (grid[y][x] === ".") {
      grid[y][x] = Math.random() < 0.25 ? "g" : "t"
    }
  }
  grid[y][x] = "e"

  let hasGem = grid.some(row => row.includes("g"))
  if (!hasGem) {
    for (let r = 1; r < h - 1; r++) {
      let idx = grid[r].indexOf("t")
      if (idx !== -1) {
        grid[r][idx] = "g"
        break
      }
    }
  }

  return grid.map(row => row.join("")).join("\n")
}

function updateHUD() {
  clearText()
  if (selectedMode === 0) {
    addText(`LVL ${level + 1}/${levels.length}`, { x: 1, y: 0, color: color`7` })
  } else {
    addText(`STAGE ${endlessStage}`, { x: 1, y: 0, color: color`7` })
  }
  addText(`SCORE:${score}`, { x: 10, y: 0, color: color`6` })
  addText("I:RETRY K:MENU", { x: 3, y: 15, color: color`7` })
}

function startLevel() {
  gameState = "playing"
  setBackground(lava)

  if (selectedMode === 0) {
    setMap(levels[level])
  } else {
    setMap(generateEndlessMap())
  }

  const p = getFirst(player)
  addSprite(p.x, p.y, tile)
  for (let g of getAll(gem)) {
    addSprite(g.x, g.y, tile)
  }

  updateHUD()
}

function showWinScreen() {
  gameState = "win"
  clearText()
  setBackground(menuStone)
  setMap(map`
..........
..........
..........
..........
..........
..........
..........`)

  addText("YOU WIN!", { x: 6, y: 4, color: color`6` })
  addText(`SCORE: ${score}`, { x: 5, y: 7, color: color`7` })
  addText("PRESS K FOR MENU", { x: 2, y: 11, color: color`9` })
}

drawMenu()

function handleDirection(dx, dy, key) {
  if (gameState === "menu") {
    if (key === "w" || key === "s") {
      selectedMode = selectedMode === 0 ? 1 : 0
      playTune(menuBlip)
      drawMenu()
    } else if (key === "d") {
      playTune(winSound)
      level = 0
      endlessStage = 1
      score = 0
      startLevel()
    }
    return
  }

  if (gameState !== "playing") return

  const p = getFirst(player)
  prevX = p.x
  prevY = p.y
  p.x += dx
  p.y += dy
  moved = true
}

onInput("w", () => handleDirection(0, -1, "w"))
onInput("s", () => handleDirection(0, 1, "s"))
onInput("a", () => handleDirection(-1, 0, "a"))
onInput("d", () => handleDirection(1, 0, "d"))

// I: Start from menu or Retry current stage
onInput("i", () => {
  if (gameState === "menu") {
    playTune(winSound)
    level = 0
    endlessStage = 1
    score = 0
    startLevel()
  } else if (gameState === "win") {
    playTune(menuBlip)
    drawMenu()
  } else if (gameState === "playing") {
    playTune(lavaSound)
    startLevel()
  }
})

// K: Exit to start screen from anywhere
onInput("k", () => {
  if (gameState === "playing" || gameState === "win") {
    playTune(menuBlip)
    drawMenu()
  }
})

afterInput(() => {
  if (gameState !== "playing" || !moved) return
  moved = false

  const p = getFirst(player)
  let tileCracked = false
  let tileCollapsed = false

  // 1. Crumble the tile you just stepped off of
  const prevTiles = getTile(prevX, prevY)
  for (let s of prevTiles) {
    if (s.type === tile) {
      s.type = cracked
      tileCracked = true
    } else if (s.type === cracked) {
      s.remove()
      tileCollapsed = true
    }
  }

  // 2. Check what you stepped onto
  const currentTiles = getTile(p.x, p.y)
  let onSafeGround = false
  let gotGem = false

  for (let s of currentTiles) {
    if (s.type === tile || s.type === cracked || s.type === exit) {
      onSafeGround = true
    }
    if (s.type === gem) {
      s.remove()
      score += 100
      gotGem = true
      updateHUD()
    }
  }

  // 3. Fell into the lava? Play lava splash and restart stage!
  if (!onSafeGround) {
    playTune(lavaSound)
    startLevel()
    return
  }

  // 4. Reached the exit portal?
  const onExit = currentTiles.some(s => s.type === exit)
  if (onExit) {
    if (getAll(gem).length === 0) {
      playTune(winSound)
      if (selectedMode === 0) {
        level++
        if (level < levels.length) {
          startLevel()
        } else {
          showWinScreen()
        }
      } else {
        endlessStage++
        score += 250
        startLevel()
      }
      return
    } else {
      addText("GET ALL GEMS!", { x: 4, y: 14, color: color`7` })
    }
  }

  // 5. Play sound effect for movement/gem/crack
  if (gotGem) {
    playTune(gemSound)
  } else if (tileCollapsed) {
    playTune(crackSound)
  } else if (tileCracked) {
    playTune(stepSound)
  }
})
