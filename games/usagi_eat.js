/*
@title: fat bunny
@description: fat bunny eats a lot
@author:rlu
@tags: ['fat', 'bunny']
@addedOn: 2026-11-18
*/

const topLeft = "a"
const topRight = "b"
const bottomLeft = "c"
const bottomRight = "d"
const carrot = "e"
const background = "g"
const star = "f"
const planet = "h"
const floater = "i"
const goldenCarrot = "k"
const sparkle = "l"
const evil = "m"
const bat = "n"
const caveBackground = "o"
const crystal = "p"
const rock = "q"
const oceanBackground = "r"
const coral = "t"
const starfish = "u"
const jellyfish = "v"

let gameStarted = false
let score = 0
let sparkleCountdown = 0
let lives = 3
let enemySprite = null
let batEnemies = []
let jellyfishEnemies = []
let enemyCooldown = 0
let currentLevel = 1
let transitionScreen = false

setLegend(
  [background, bitmap`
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
4444444444444444
4444444444444444
4444444444444444`],

  [topLeft, bitmap`
.............00.
............0860
............0860
............0860
..........006666
.........0666666
........06600666
........06066666
.......066660666
.......066602066
.......066600066
.......068880660
.......068886600
........06666666
........06666660
.........0066666`],

  [topRight, bitmap`
00..............
680.............
680.............
680.............
66600...........
666660..........
6600660.........
6666060.........
66066660........
60206660........
60006660........
66088860........
06688860........
6666660.........
6666660.........
666600..........`],

  [bottomLeft, bitmap`
.......006666666
.......066666666
........00666666
.........0666666
..........066666
...........06666
............0660
.............00.
................
................
................
................
................
................
................
................`],

  [bottomRight, bitmap`
66666600........
66666660........
6666600.........
666660..........
66660...........
6660............
660.............
00..............
................
................
................
................
................
................
................
................`],

  [carrot, bitmap`
................
.........0......
.....DD.0C0.....
....D44DC0......
.....DD4C00.....
....099DC660....
...0339966690...
...0339966990...
...0333999930...
...0333333330...
...0333333330...
....03333330....
.....000000.....
................
................
................`],

  [goldenCarrot, bitmap`
................
................
........0.......
.......090......
.....00960......
.....02330......
...002233200....
..022223322200..
..0222222222200.
..0666666666660.
..0666666666660.
..0233233323320.
..0666666666660.
...00000000000..
................
................`],

  [star, bitmap`
................
................
......0000......
.....022220.....
.....022220.....
...0022222200...
..022226622220..
..022266662220..
..022226622220..
...0022222200...
.....022220.....
.....022220.....
......0000......
................
................
................`],

  ["j", bitmap`
................
.......6........
................
.......6........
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

  [planet, bitmap`
................
................
......00........
.....0880.......
....088880...0..
....088880..0...
..00088880.0....
.0880888800000..
.08888888660..0.
.08888886600....
.008888660......
...008660.......
....0600........
....00..........
................
................`],

  [floater, bitmap`
................
................
................
................
................
................
................
................
......D..D......
......D..D......
......D..D......
......D..D......
................
................
................
................`],

  [sparkle, bitmap`
................
..6.............
..6.............
.666............
66666...........
.666............
..6.............
..6.............
................
.............6..
.............6..
............666.
...........66666
............666.
.............6..
.............6..`],

  [evil, bitmap`
................
.....00.........
....0770........
....07700000....
.000077006600...
.077777006660...
.077706006060...
..07006606660...
..06006600660...
..0660066000....
..006600660.....
..00066000......
.0..0000........
................
................
................`],

  [bat, bitmap`
................
................
................
................
......0..0......
......0000......
.....030030.....
.00000000000000.
0000000000000000
0100000000L0L010
..010100001010..
.....100001.....
.......00.......
................
................
................`],

  [caveBackground, bitmap`
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111`],

  [crystal, bitmap`
................
................
.......0........
......020.......
......0720......
......07200.....
......07220.0...
.....007220020..
....0007722020..
....0205722520..
...05225777520..
...00525557500..
....000000000...
................
................
................`],

  [rock, bitmap`
................
................
................
.......LLL......
......LLLLLL....
......LLLLLLL...
.......LLLLLL...
........LLL.....
..L.............
...LLL..........
...LLLL.........
....LL..........
................
................
................
................`],

  [oceanBackground, bitmap`
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777`],

  [coral, bitmap`
................
................
................
................
................
................
................
..555....555...5
.5...5..5...5..5
.5....55.....55.
................
................
................
................
................
................`],

  [starfish, bitmap`
................
................
..........0.....
....000..090....
....09900990....
....09999690....
....00996990....
...0999699690...
..099696999990..
...0009969000...
......09900.....
......0990......
......090.......
.......0........
................
................`],

  [jellyfish, bitmap`
................
................
................
.....00000......
....0882220.....
...088882220....
..08888888880...
..00888888800...
...033333330....
....3.3.3.3.....
....3.3.3.3.....
...3..3.3..3....
..3..3...3..3...
................
................
................`]
)

setSolids([])

setBackground(background)

setMap(map`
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
................`)

addSprite(7, 7, topLeft)
addSprite(8, 7, topRight)
addSprite(7, 8, bottomLeft)
addSprite(8, 8, bottomRight)

addText("fat bunny eats", {
  x: 3,
  y: 3,
  color: color`2`
})

addText("apple&cake", {
  x: 5,
  y: 5,
  color: color`2`
})

addText("wasd to move", {
  x: 4,
  y: 9,
  color: color`D`
})

addText("press j", {
  x: 6,
  y: 11,
  color: color`D`
})

const level = map`
................
................
..k.............
................
...........e....
................
................
.......ab.......
.......cd.......
................
....e...........
................
.............e..
................
................
`

const level2 = map`
................
................
..k.............
................
...........e....
................
................
.......ab.......
.......cd.......
................
....e...........
................
.............e..
................
................
`

const level3 = map`
................
................
..k.............
................
...........e....
................
................
.......ab.......
.......cd.......
................
....e...........
................
.............e..
................
................
`

function updateScore() {
  clearText()
  addText("lives: " + lives, {
    x: 3,
    y: 13,
    color: color`0`
  })
  addText("score: " + score, {
    x: 3,
    y: 14,
    color: color`0`
  })
}

function gameOver() {
  gameStarted = false
  transitionScreen = false
  clearText()
  addText("too greedy!", {
    x: 5,
    y: 6,
    color: color`2`
  })
  addText("score: " + score, {
    x: 6,
    y: 8,
    color: color`D`
  })
  addText("press j", {
    x: 6,
    y: 10,
    color: color`0`
  })
}

function showVictory() {
  gameStarted = false
  transitionScreen = false

  const allSprites = getAll()

  for (const item of allSprites) {
    if (
      item.type !== topLeft &&
      item.type !== topRight &&
      item.type !== bottomLeft &&
      item.type !== bottomRight
    ) {
      item.remove()
    }
  }

  const bunnyParts = [
    getFirst(topLeft),
    getFirst(topRight),
    getFirst(bottomLeft),
    getFirst(bottomRight)
  ]

  const startX = bunnyParts[0].x
  const startY = bunnyParts[0].y

  const offsets = bunnyParts.map(part => ({
    x: part.x - startX,
    y: part.y - startY
  }))

  const movements = [
    [-2, 0],
    [0, 0],
    [2, 0],
    [0, 0],
    [0, -2],
    [0, 0],
    [0, 2],
    [0, 0]
  ]

  let movement = 0
  let pauseCount = 0
  let finishedSearching = false

  clearText()

  addText("where'd it go?", {
    x: 3,
    y: 5,
    color: color`6`
  })

  addText("score: " + score, {
    x: 6,
    y: 9,
    color: color`5`
  })

  addText("press j", {
    x: 7,
    y: 11,
    color: color`5`
  })

  const animation = setInterval(() => {
    if (gameStarted) {
      clearInterval(animation)
      return
    }

    if (movement < movements.length) {
      const [dx, dy] = movements[movement]

      const targetX = Math.max(0, Math.min(width() - 2, startX + dx))
      const targetY = Math.max(0, Math.min(height() - 2, startY + dy))

      for (let i = 0; i < bunnyParts.length; i++) {
        const part = bunnyParts[i]

        if (!part) continue

        part.x = targetX + offsets[i].x
        part.y = targetY + offsets[i].y
      }

      movement++
      return
    }

    if (!finishedSearching) {
      clearText()

      addText("?", {
        x: startX + 1,
        y: startY - 1,
        color: color`6`
      })

      addText("...", {
        x: 8,
        y: 5,
        color: color`6`
      })

      addText("score: " + score, {
        x: 6,
        y: 9,
        color: color`5`
      })

      addText("press j", {
        x: 7,
        y: 11,
        color: color`5`
      })

      finishedSearching = true
      return
    }

    pauseCount++

    if (pauseCount >= 3) {
      clearText()

      addText("?", {
        x: startX + 1,
        y: startY - 1,
        color: color`6`
      })

      addText("im not even", {
        x: 4,
        y: 5,
        color: color`6`
      })

      addText("full yet :(", {
        x: 4,
        y: 7,
        color: color`6`
      })

      addText("score: " + score, {
        x: 6,
        y: 9,
        color: color`5`
      })

      addText("press j", {
        x: 7,
        y: 11,
        color: color`5`
      })

      clearInterval(animation)
    }
  }, 500)
}

function checkEnemyCollision() {
  if (!gameStarted || transitionScreen || enemyCooldown > 0) return

  let enemies = []

  if (currentLevel === 1) {
    enemies = [enemySprite]
  }

  if (currentLevel === 2) {
    enemies = batEnemies
  }

  if (currentLevel === 3) {
    enemies = jellyfishEnemies
  }

  const parts = [
    getFirst(topLeft),
    getFirst(topRight),
    getFirst(bottomLeft),
    getFirst(bottomRight)
  ]

  for (const part of parts) {
    if (!part) continue

    if (enemies.some(enemy => enemy && part.x === enemy.x && part.y === enemy.y)) {
      lives--
      enemyCooldown = 4

      if (lives <= 0) {
        gameOver()
      } else {
        updateScore()
      }

      return
    }
  }
}

function moveEnemy() {
  if (!gameStarted || transitionScreen) return

  let enemies = []

  if (currentLevel === 1) {
    enemies = [enemySprite]
  }

  if (currentLevel === 2) {
    enemies = batEnemies
  }

  if (currentLevel === 3) {
    enemies = jellyfishEnemies
  }

  for (const enemy of enemies) {
    if (!enemy) continue

    const dx = Math.floor(Math.random() * 3) - 1
    const dy = Math.floor(Math.random() * 3) - 1

    const newX = enemy.x + dx
    const newY = enemy.y + dy

    if (
      newX >= 0 && newX < width() &&
      newY >= 0 && newY < height()
    ) {
      enemy.x = newX
      enemy.y = newY
    }
  }

  checkEnemyCollision()
}

function goldenEffect() {
  const bunnyParts = [
    getFirst(topLeft),
    getFirst(topRight),
    getFirst(bottomLeft),
    getFirst(bottomRight)
  ]

  for (const part of bunnyParts) {
    if (!part) continue
    addSprite(part.x, part.y, sparkle)
  }

  sparkleCountdown = 1
}

function spawnCarrot() {
  let x
  let y

  do {
    x = Math.floor(Math.random() * width())
    y = Math.floor(Math.random() * height())
  } while (getTile(x, y).length > 0)

  if (Math.random() < 0.2) {
    addSprite(x, y, goldenCarrot)
  } else {
    addSprite(x, y, carrot)
  }
}

function showTransition() {
  transitionScreen = true
  enemyCooldown = 0

  const allSprites = getAll()

  for (const item of allSprites) {
    if (
      item.type !== topLeft &&
      item.type !== topRight &&
      item.type !== bottomLeft &&
      item.type !== bottomRight
    ) {
      item.remove()
    }
  }

  clearText()

  addText("oh boy.", {
    x: 7,
    y: 3,
    color: color`2`
  })

  addText("i ate it all.", {
    x: 4,
    y: 5,
    color: color`2`
  })

  addText("press j", {
    x: 6,
    y: 10,
    color: color`2`
  })
}

function nextLevel() {
  score = 0
  lives = 3
  enemyCooldown = 0

  if (currentLevel === 1) {
    currentLevel = 2

    setMap(level2)
    setBackground(caveBackground)

    addSprite(1, 2, crystal)
    addSprite(4, 5, crystal)
    addSprite(14, 3, crystal)
    addSprite(12, 11, crystal)
    addSprite(13, 2, crystal)
    addSprite(1, 13, crystal)
    addSprite(14, 13, crystal)
    addSprite(3, 11, crystal)

    addSprite(2, 13, rock)
    addSprite(7, 2, rock)
    addSprite(14, 13, rock)
    addSprite(1, 9, rock)
    addSprite(12, 3, rock)
    addSprite(13, 2, rock)
    addSprite(2, 10, rock)
    addSprite(1, 13, rock)
    addSprite(10, 4, rock)
    addSprite(10, 4, rock)
    addSprite(13, 1, rock)
    addSprite(13, 13, rock)
    addSprite(3, 5, rock)
    addSprite(13, 6, rock)

    batEnemies = []

    addSprite(10, 10, bat)
    addSprite(4, 3, bat)
    addSprite(12, 7, bat)

    batEnemies = getAll(bat)
  }

  else if (currentLevel === 2) {
    currentLevel = 3

    setMap(level3)
    setBackground(oceanBackground)

    addSprite(1, 2, coral)
    addSprite(4, 4, coral)
    addSprite(13, 2, coral)
    addSprite(2, 12, coral)
    addSprite(12, 12, coral)
    addSprite(7, 1, coral)
    addSprite(6, 7, coral)
    addSprite(5, 10, coral)
    addSprite(4, 8, coral)
    addSprite(14, 4, coral)
    addSprite(13, 6, coral)

    addSprite(3, 2, starfish)
    addSprite(12, 1, starfish)
    addSprite(6, 12, starfish)
    addSprite(14, 10, starfish)
    addSprite(1, 9, starfish)
    addSprite(9, 5, starfish)

    jellyfishEnemies = []

    addSprite(10, 2, jellyfish)
    addSprite(3, 10, jellyfish)
    addSprite(13, 7, jellyfish)

    jellyfishEnemies = getAll(jellyfish)
  }

  updateScore()
  transitionScreen = false
}


function checkFood() {
  if (transitionScreen) return

  const parts = [
    getFirst(topLeft),
    getFirst(topRight),
    getFirst(bottomLeft),
    getFirst(bottomRight)
  ]

  let pointsEarned = 0
  let gotGoldenCarrot = false

  for (const part of parts) {
    if (!part) continue

    const items = getTile(part.x, part.y)

    for (const item of items) {
      if (item.type === carrot) {
        item.remove()
        pointsEarned += 1
      }

      if (item.type === goldenCarrot) {
        item.remove()
        pointsEarned += 5
        gotGoldenCarrot = true
      }
    }
  }

  if (gotGoldenCarrot) {
    goldenEffect()
  }

  if (pointsEarned > 0) {
    score += pointsEarned

    if (score >= 30) {
      if (currentLevel === 3) {
        showVictory()
      } else {
        showTransition()
      }

      return
    }

    updateScore()
    spawnCarrot()
  }
}

function moveCharacter(dx, dy) {
  if (!gameStarted || transitionScreen) return

  const a = getFirst(topLeft)
  const b = getFirst(topRight)
  const c = getFirst(bottomLeft)
  const d = getFirst(bottomRight)

  if (!a || !b || !c || !d) return

  if (a.x + dx < 0 || a.x + dx + 1 >= width()) return
  if (a.y + dy < 0 || a.y + dy + 1 >= height()) return

  a.x += dx
  b.x += dx
  c.x += dx
  d.x += dx

  a.y += dy
  b.y += dy
  c.y += dy
  d.y += dy

  checkFood()
  checkEnemyCollision()
}


function startGame() {
  if (!gameStarted) {
    gameStarted = true
    score = 0
    sparkleCountdown = 0
    lives = 3
    enemyCooldown = 0
    currentLevel = 1
    transitionScreen = false

    setMap(level)
    setBackground(background)

    addSprite(1, 1, star)
    addSprite(5, 2, star)
    addSprite(14, 1, star)
    addSprite(2, 6, star)
    addSprite(14, 6, star)
    addSprite(1, 12, star)
    addSprite(6, 13, star)
    addSprite(14, 12, star)
    addSprite(9, 1, star)
    addSprite(12, 14, star)

    addSprite(13, 3, planet)
    addSprite(1, 9, planet)

    addSprite(3, 4, floater)
    addSprite(12, 10, floater)
    addSprite(7, 4, floater)
    addSprite(12, 1, floater)
    addSprite(4, 8, floater)
    addSprite(13, 6, floater)
    addSprite(10, 6, floater)
    addSprite(6, 11, floater)
    addSprite(13, 13, floater)
    addSprite(3, 13, floater)
    addSprite(9, 3, floater)
    addSprite(10, 10, floater)
    addSprite(11, 8, floater)
    addSprite(5, 5, floater)
    addSprite(2, 10, floater)

    addSprite(10, 10, evil)
    enemySprite = getFirst(evil)

    updateScore()

    const stars = getAll(star)
    const planets = getAll(planet)

    let planetDirections = [-1, 1]
    let floatSteps = 0

    setInterval(() => {
      if (!gameStarted || transitionScreen) return

      if (enemyCooldown > 0) {
        enemyCooldown--
      }

      moveEnemy()

      if (!gameStarted || transitionScreen) return

      if (sparkleCountdown > 0) {
        sparkleCountdown--

        if (sparkleCountdown === 0) {
          const remainingSparkles = getAll(sparkle)

          for (const item of remainingSparkles) {
            item.remove()
          }
        }
      }

      for (let i = 0; i < planets.length; i++) {
        const item = planets[i]

        if (!item) continue

        if (item.y >= (i === 0 ? 1 : 10)) {
          planetDirections[i] = -1
        }

        if (item.y <= (i === 0 ? 2 : 10)) {
          planetDirections[i] = 1
        }

        item.y += planetDirections[i]
      }

      floatSteps++

      if (currentLevel === 1) {
        for (let i = 0; i < stars.length; i++) {
          const item = stars[i]

          if (!item) continue

          if ((floatSteps + i) % 2 === 0) {
            item.type = star
          } else {
            item.type = "j"
          }
        }
      }
    }, 500)
  }
}

onInput("j", () => {
  if (transitionScreen) {
    nextLevel()
  } else if (!gameStarted) {
    startGame()
  }
})

onInput("w", () => {
  moveCharacter(0, -1)
})

onInput("s", () => {
  moveCharacter(0, 1)
})

onInput("a", () => {
  moveCharacter(-1, 0)
})

onInput("d", () => {
  moveCharacter(1, 0)
})
