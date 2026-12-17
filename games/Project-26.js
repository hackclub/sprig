/*
@title: PROJECT ZERO
@author: sifat
@description: Find energy and escape the robot lab!
@tags: ['adventure', 'puzzle']
@addedOn: 2026-12-17
*/

const p = "p"
const w = "w"
const e = "e"
const c = "c"
const k = "k"
const d = "d"
const t = "t"
const b = "b"

let hp = 3
let score = 0
let level = 0
let energy = 0
let hasKey = false
let hacked = false
let shield = false
let bossOff = false
let gameOver = false
let gameWin = false
let faceX = 1
let faceY = 0

setLegend(
  [p, bitmap`
................
......2222......
.....222222.....
....22222222....
....22222222....
.....222222.....
......2222......
.......22.......
......2222......
.....222222.....
....22.22.22....
....22.22.22....
.......22.......
.......22.......
......2..2......
................`],

  [w, bitmap`
1111111111111111
1111111111111111
11............11
11............11
11............11
11............11
11............11
11............11
11............11
11............11
11............11
11............11
11............11
11............11
1111111111111111
1111111111111111`],

  [e, bitmap`
................
....333333......
...33333333.....
..3333333333....
..33..33..33....
..33..33..33....
..3333333333....
...33333333.....
....333333......
.....3333.......
......33........
.....3..3.......
....3....3......
................
................
................`],

  [c, bitmap`
................
.......6........
......666.......
.....66666......
....6666666.....
...666666666....
..66666666666...
.6666666666666..
..66666666666...
...666666666....
....6666666.....
.....66666......
......666.......
.......6........
................
................`],

  [k, bitmap`
................
......444.......
.....4...4......
....4.....4.....
....4.....4.....
.....4...4......
......444.......
.......4........
.......4........
.......4........
.......4........
.......4........
......444.......
................
................
................`],

  [d, bitmap`
................
....55555555....
....55555555....
....55....55....
....55.55.55....
....55.55.55....
....55....55....
....55555555....
....55555555....
....55....55....
....55....55....
....55....55....
....55555555....
....55555555....
................
................`],

  [t, bitmap`
................
....55555555....
....5......5....
....5.5555.5....
....5.5..5.5....
....5.5555.5....
....5......5....
....55555555....
.......55.......
.......55.......
.......55.......
.......55.......
................
................
................
................`],

  [b, bitmap`
................
....33333333....
...3333333333...
..333333333333..
..33..33..33..33
..33..33..33..33
..333333333333..
...3333333333...
....33333333....
.....33..33.....
....33....33....
...33......33...
..33........33..
................
................
................`]
)

setSolids([p, w])

const levels = [
  map`
wwwwwwwwwwww
w..........w
w.p....e...w
w..........w
w..ww......w
w..w...t...w
w..w.......w
w......c..kw
w.........dw
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
w..........w
w.p........w
w...e......w
w......ww..w
w..c.......w
w......t...w
w..ww....k.w
w.........dw
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
w..........w
w.p........w
w....e.....w
w..ww......w
w......c...w
w..t.......w
w.......k..w
w.........dw
wwwwwwwwwwww`,

  map`
wwwwwwwwwwww
w..........w
w.p........w
w..........w
w.......b..w
w..........w
w..c...c...w
w..........w
w.........dw
wwwwwwwwwwww`
]

function showStatus() {
  clearText()

  addText("PROJECT ZERO", {
    x: 1,
    y: 0,
    color: color`6`
  })

  addText("HP:" + hp + " S:" + score, {
    x: 1,
    y: 1,
    color: color`2`
  })

  addText("LV:" + (level + 1) + " E:" + energy, {
    x: 1,
    y: 2,
    color: color`4`
  })
}

function getPlayer() {
  return getFirst(p)
}

function findThing(x, y, type) {
  let list = getTile(x, y)

  for (let i = 0; i < list.length; i++) {
    if (list[i].type == type) {
      return list[i]
    }
  }

  return null
}

function removeThing(x, y, type) {
  let thing = findThing(x, y, type)

  if (thing != null) {
    thing.remove()
    return true
  }

  return false
}

function loadLevel() {
  setMap(levels[level])

  energy = 0
  hasKey = false
  hacked = false
  bossOff = false
  shield = false

  showStatus()
}

function finishGame() {
  clearText()

  if (gameWin) {
    addText("YOU WIN!", {
      x: 4,
      y: 4,
      color: color`4`
    })
  } else {
    addText("GAME OVER", {
      x: 3,
      y: 4,
      color: color`3`
    })
  }

  addText("SCORE:" + score, {
    x: 3,
    y: 6,
    color: color`2`
  })

  addText("PRESS L TO PLAY", {
    x: 1,
    y: 9,
    color: color`6`
  })
}

function damage() {
  if (shield) {
    shield = false
  } else {
    hp = hp - 1
  }

  if (hp <= 0) {
    gameOver = true
    finishGame()
  } else {
    showStatus()
  }
}

function collectItems() {
  let pl = getPlayer()

  if (pl == null) {
    return
  }

  if (removeThing(pl.x, pl.y, c)) {
    energy = energy + 1
    score = score + 20
  }

  if (removeThing(pl.x, pl.y, k)) {
    hasKey = true
    score = score + 10
  }

  showStatus()
}

function canMove(x, y) {
  if (findThing(x, y, w) != null) {
    return false
  }

  if (findThing(x, y, e) != null) {
    return false
  }

  if (findThing(x, y, b) != null) {
    return false
  }

  return true
}

function movePlayer(dx, dy) {
  if (gameOver || gameWin) {
    return
  }

  let pl = getPlayer()

  if (pl == null) {
    return
  }

  faceX = dx
  faceY = dy

  let nx = pl.x + dx
  let ny = pl.y + dy

  if (canMove(nx, ny)) {
    pl.x = nx
    pl.y = ny
  }

  collectItems()
  enemyMove()
  checkDoor()
}

function enemyMove() {
  let enemies = getAll(e)
  let pl = getPlayer()

  if (pl == null) {
    return
  }

  for (let i = 0; i < enemies.length; i++) {
    if (gameOver) {
      return
    }

    let en = enemies[i]
    let dx = pl.x - en.x
    let dy = pl.y - en.y

    if (Math.abs(dx) + Math.abs(dy) == 1) {
      damage()
    } else if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0 && canMove(en.x + 1, en.y)) {
        en.x = en.x + 1
      } else if (dx < 0 && canMove(en.x - 1, en.y)) {
        en.x = en.x - 1
      }
    } else {
      if (dy > 0 && canMove(en.x, en.y + 1)) {
        en.y = en.y + 1
      } else if (dy < 0 && canMove(en.x, en.y - 1)) {
        en.y = en.y - 1
      }
    }
  }
}

function pulse() {
  if (gameOver || gameWin) {
    return
  }

  let pl = getPlayer()

  if (pl == null) {
    return
  }

  let x = pl.x + faceX
  let y = pl.y + faceY

  if (removeThing(x, y, e)) {
    score = score + 30
  }

  showStatus()
}

function hack() {
  if (gameOver || gameWin) {
    return
  }

  let pl = getPlayer()

  if (pl == null) {
    return
  }

  let terminal = findThing(
    pl.x + faceX,
    pl.y + faceY,
    t
  )

  if (terminal != null) {
    if (energy >= 1) {
      terminal.remove()
      hacked = true
      score = score + 50
      showStatus()
    } else {
      clearText()
      addText("NEED ENERGY!", {
        x: 2,
        y: 5,
        color: color`3`
      })
    }

    return
  }

  if (level == 3) {
    let boss = findThing(
      pl.x + faceX,
      pl.y + faceY,
      b
    )

    if (boss != null && energy >= 2) {
      boss.remove()
      bossOff = true
      score = score + 100
      showStatus()
    } else {
      clearText()
      addText("NEED 2 ENERGY!", {
        x: 1,
        y: 5,
        color: color`3`
      })
    }
  }
}

function checkDoor() {
  let pl = getPlayer()

  if (pl == null) {
    return
  }

  let door = findThing(pl.x, pl.y, d)

  if (door == null) {
    return
  }

  if (level < 3) {
    if (hasKey && hacked && energy >= 1) {
      level = level + 1
      score = score + 100
      loadLevel()
    }
  } else {
    if (bossOff) {
      gameWin = true
      finishGame()
    }
  }
}

function useShield() {
  if (gameOver || gameWin) {
    return
  }

  shield = true

  clearText()

  addText("SHIELD READY!", {
    x: 2,
    y: 5,
    color: color`4`
  })
}

function restart() {
  hp = 3
  score = 0
  level = 0
  energy = 0
  hasKey = false
  hacked = false
  shield = false
  bossOff = false
  gameOver = false
  gameWin = false
  faceX = 1
  faceY = 0

  loadLevel()
}

onInput("w", () => {
  movePlayer(0, -1)
})

onInput("s", () => {
  movePlayer(0, 1)
})

onInput("a", () => {
  movePlayer(-1, 0)
})

onInput("d", () => {
  movePlayer(1, 0)
})

onInput("i", () => {
  pulse()
})

onInput("j", () => {
  hack()
})

onInput("k", () => {
  useShield()
})

onInput("l", () => {
  if (gameOver || gameWin) {
    restart()
  } else {
    useShield()
  }
})

restart()