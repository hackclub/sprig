
const player = "p"
const wall = "w"
const coin = "c"
const key = "k"
const door = "d"
const enemy = "e"
const floor = "f"

// SOUNDS
const moveSound = tune`C4/16`
const coinSound = tune`E5/8 G5/8`
const hitSound = tune`C3/8`
const winSound = tune`C4/8 E4/8 G4/8 C5/4`

// SPRITES
setLegend(
  // WHITE PLAYER - COLOR 2
  [player, bitmap`
................
......222.......
.....22222......
....2222222.....
....22.22.22....
....22222222....
.....222222.....
......222.......
....22222222....
...2222222222...
...2222222222...
...2222222222...
.....22..22.....
.....22..22.....
....222..222....
................`],

  // BROWN WALL - COLOR 9
  [wall, bitmap`
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999
9999999999999999`],

  // GREEN ROUND COIN - COLOR 6
  [coin, bitmap`
................
......6666......
....66666666....
...6666666666...
..666666666666..
.66666666666666.
.66666666666666.
6666666666666666
6666666666666666
.66666666666666.
.66666666666666.
..666666666666..
...6666666666...
....66666666....
......6666......
................`],

  // WHITE KEY - COLOR 2
  [key, bitmap`
................
....2222........
...222222.......
..22....22......
..22....22......
...222222.......
....2222........
......22........
......22........
......222222....
......222222....
......22........
......22........
................
................
................`],

  // WHITE EXIT DOOR - COLOR 2
  [door, bitmap`
................
....22222222....
...2222222222...
..22..........22
..22..........22
..22..222222..22
..22..222222..22
..22..222222..22
..22..222222..22
..22..222222..22
..22..222222..22
..22..222222..22
..22..222222..22
..22..........22
...2222222222...
................`],

  // RED ENEMY - COLOR 3
  [enemy, bitmap`
................
.....333333.....
....33333333....
...3333333333...
..333333333333..
..33..3333..33..
..333333333333..
...3333333333...
....33333333....
...3333333333...
..33........33..
..33........33..
...33......33...
....33....33....
.....33..33.....
................`],

  // BLACK FLOOR - COLOR 0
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
0000000000000000`]
)

setBackground(floor)
setSolids([player, wall])

// MAZE MAP
const level = map`
wwwwwwwwww
wp.c.w.e.w
w.w.....cw
w.c.w...cw
w...w.w..w
w.c...c..w
w.w.w...ew
w.c.c..kdw`

let coins = 0
let hasKey = false
let lives = 3
let gameOver = false
let won = false

// HUD - WHITE COLOR 2
function updateHUD() {
  clearText()

  addText("DARK MAZE", {
    x: 1, y: 0, color: color`7`
  })

  addText("COINS: " + coins + "/8", {
    x: 1, y: 1, color: color`7`
  })

  addText("LIVES: " + lives, {
    x: 1, y: 2, color: color`7`
  })

  addText("KEY: " + (hasKey ? "YES" : "NO"), {
    x: 1, y: 3, color: color`7`
  })
}

// RESTART
function restartGame() {
  coins = 0
  hasKey = false
  lives = 3
  gameOver = false
  won = false

  setMap(level)
  updateHUD()
}

// GAME OVER
function endGame() {
  gameOver = true
  clearText()

  addText("GAME OVER!", {
    x: 3, y: 3, color: color`2`
  })

  addText("PRESS I TO RESTART", {
    x: 1, y: 5, color: color`2`
  })

  playTune(hitSound)
}

// MISSION COMPLETE - COLOR 8
function winGame() {
  won = true
  clearText()

  addText("MISSION COMPLETE!", {
    x: 1, y: 2, color: color`4`
  })

  addText("YOU ESCAPED!", {
    x: 2, y: 4, color: color`4`
  })

  addText("COINS: " + coins + "/8", {
    x: 2, y: 6, color: color`4`
  })

  addText("PRESS I TO RESTART", {
    x: 1, y: 8, color: color`4`
  })

  playTune(winSound)
}

// CHECK ENEMY
function checkEnemy() {
  const danger = tilesWith(player, enemy)

  if (danger.length > 0) {
    lives--
    playTune(hitSound)

    if (lives <= 0) {
      endGame()
      return true
    }

    const p = getFirst(player)
    p.x = 1
    p.y = 1

    updateHUD()
    return true
  }

  return false
}

// ENEMY MOVEMENT
function moveEnemies() {
  const monsters = getAll(enemy)

  for (const monster of monsters) {
    const directions = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0]
    ]

    const direction =
      directions[Math.floor(Math.random() * directions.length)]

    const nx = monster.x + direction[0]
    const ny = monster.y + direction[1]

    const target = getTile(nx, ny)

    const blocked = target.some(sprite =>
      sprite.type === wall ||
      sprite.type === enemy ||
      sprite.type === door ||
      sprite.type === key ||
      sprite.type === coin
    )

    if (!blocked) {
      monster.x = nx
      monster.y = ny
    }
  }
}

// PLAYER MOVEMENT
function movePlayer(dx, dy) {
  if (gameOver || won) return

  const p = getFirst(player)
  if (!p) return

  p.x += dx
  p.y += dy

  playTune(moveSound)
}

// AFTER INPUT
afterInput(() => {
  if (gameOver || won) return

  const p = getFirst(player)
  if (!p) return

  if (checkEnemy()) return

  // COLLECT COINS
  const allCoins = getAll(coin)

  for (const item of allCoins) {
    if (item.x === p.x && item.y === p.y) {
      item.remove()
      coins++

      playTune(coinSound)
      updateHUD()
    }
  }

  // COLLECT KEY
  const allKeys = getAll(key)

  for (const item of allKeys) {
    if (item.x === p.x && item.y === p.y) {
      if (coins >= 8) {
        item.remove()
        hasKey = true

        playTune(coinSound)
        updateHUD()
      } else {
        clearText()

        addText("KEY LOCKED!", {
          x: 2, y: 5, color: color`2`
        })

        addText("FIND ALL 8 COINS", {
          x: 1, y: 7, color: color`2`
        })
      }
    }
  }

  // EXIT DOOR
  const doors = tilesWith(player, door)

  if (doors.length > 0 && hasKey) {
    winGame()
    return
  }

  moveEnemies()
  checkEnemy()
})

// CONTROLS
onInput("w", () => movePlayer(0, -1))
onInput("s", () => movePlayer(0, 1))
onInput("a", () => movePlayer(-1, 0))
onInput("d", () => movePlayer(1, 0))

// RESTART
onInput("i", () => restartGame())

restartGame()
