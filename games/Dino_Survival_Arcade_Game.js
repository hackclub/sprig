
/*
@title: Dino Survival Arcade Game
@description: Try to stay alive in in the age of the dinosaurs.
@author: Alaap Kundu
@tags: ['arcade', 'dinosaur', 'survival']
@addedOn: 2026-12-06
*/

const defaultPlayer = "p"
const bluePlayer = "u"
const redPlayer = "v"
const whitePlayer = "t"
const greenPlayer = "h"
const goldenPlayer = "o"

let player = defaultPlayer

const ground = "g"
const meteorite = "r"
const boss = "b"

let bossStarted = false
let bossRemaining = 0

let coins = 0
let ownedSkins = ["Default"]
let equippedSkin = "Default"

let score = 0
let gameOver = false
let gameWon = false
let shopOpen = false
let gameStarted = false

let shield = false
let blueTicks = 0
let freezeTicks = 0
let goldTicks = 0
let slowToggle = false

setLegend(
  [defaultPlayer, bitmap`
................
................
.......00000....
.....0000000000.
.....0000000000.
......000000....
.......00000..00
0.....000000000.
00..000000000...
0000000000000...
....000...000...
....000...000...
....000...000...
................
................
................`],

  [bluePlayer, bitmap`
................
................
.......11111....
.....1111111111.
.....1111111111.
......111111....
.......11111..11
1.....111111111.
11..111111111...
1111111111111...
....111...111...
....111...111...
....111...111...
................
................
................`],

  [redPlayer, bitmap`
................
................
.......33333....
.....3333333333.
.....3333333333.
......333333....
.......33333..33
3.....333333333.
33..333333333...
3333333333333...
....333...333...
....333...333...
....333...333...
................
................
................`],

  [whitePlayer, bitmap`
................
................
.......55555....
.....5555555555.
.....5555555555.
......555555....
.......55555..55
5.....555555555.
55..555555555...
5555555555555...
....555...555...
....555...555...
....555...555...
................
................
................`],

  [greenPlayer, bitmap`
................
................
.......66666....
.....6666666666.
.....6666666666.
......666666....
.......66666..66
6.....666666666.
66..666666666...
6666666666666...
....666...666...
....666...666...
....666...666...
................
................
................`],

  [goldenPlayer, bitmap`
................
................
.......44444....
.....4444444444.
.....4444444444.
......444444....
.......44444..44
4.....444444444.
44..444444444...
4444444444444...
....444...444...
....444...444...
....444...444...
................
................
................`],

  [meteorite, bitmap`
................
.......3........
......333.......
....3333333.....
...336666633....
...366666663....
....6666666.....
.....66666......
................
................
................
................
................
................
................
................`],

  [boss, bitmap`
................
.....333333.....
...3333333333...
..333333333333..
.33333333333333.
..333333333333..
..333333333333..
.....333333.....
................
................
................
................
................
................
................
................`],

  [ground, bitmap`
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
5555555555555555
5555555555555555
5555555555555555`]
)

const level = map`
........
........
........
........
........
........
........
p.......`

function applySkin() {
  let dino = getFirst(player)
  if (!dino) return

  if (equippedSkin == "Blue") {
    dino.type = bluePlayer
    player = bluePlayer
  } else if (equippedSkin == "Red") {
    dino.type = redPlayer
    player = redPlayer
  } else if (equippedSkin == "White") {
    dino.type = whitePlayer
    player = whitePlayer
  } else if (equippedSkin == "Green") {
    dino.type = greenPlayer
    player = greenPlayer
  } else if (equippedSkin == "Golden") {
    dino.type = goldenPlayer
    player = goldenPlayer
  } else {
    dino.type = defaultPlayer
    player = defaultPlayer
  }
}

function renderShop() {
  clearText()
  addText("DINO SKIN SHOP", { x: 1, y: 0, color: color`3` })
  addText("Coins: " + coins, { x: 1, y: 1, color: color`6` })
  addText("Blue: 25 (W)", { x: 1, y: 2, color: color`1` })
  addText("Red: 50 (I)", { x: 1, y: 3, color: color`3` })
  addText("White: 100 (J)", { x: 1, y: 4, color: color`5` })
  addText("Green: 500 (S)", { x: 1, y: 5, color: color`6` })
  addText("Gold: 1000 (L)", { x: 1, y: 6, color: color`4` })
  addText("K: Close shop", { x: 1, y: 7, color: color`3` })
}

function buySkin(name, price) {
  if (!shopOpen) return

  if (ownedSkins.includes(name)) {
    equippedSkin = name
    clearText()
    addText(name + " equipped!", { x: 1, y: 3, color: color`6` })
    addText("Press K to return", { x: 1, y: 5, color: color`3` })
    return
  }

  if (coins < price) {
    clearText()
    addText("Not enough coins!", { x: 1, y: 3, color: color`3` })
    addText("Coins: " + coins, { x: 1, y: 4, color: color`6` })
    addText("Press K to return", { x: 1, y: 5, color: color`3` })
    return
  }

  coins -= price
  ownedSkins.push(name)
  equippedSkin = name

  clearText()
  addText(name + " unlocked!", { x: 1, y: 3, color: color`6` })
  addText("Automatically equipped!", { x: 1, y: 4, color: color`6` })
  addText("Coins: " + coins, { x: 1, y: 5, color: color`6` })
  addText("Press K to return", { x: 1, y: 6, color: color`3` })
}

function finishGame(won) {
  gameOver = true
  gameWon = won
  clearText()

  if (won) {
    addText("YOU HAVE WON!!!", { x: 2, y: 3, color: color`6` })
  } else {
    addText("GAME OVER", { x: 1, y: 3, color: color`3` })
  }

  addText("K: Skin shop", { x: 1, y: 5, color: color`6` })
  addText("L: Play again", { x: 1, y: 6, color: color`3` })
}

function startGame() {
  score = 0
  bossStarted = false
  bossRemaining = 0
  gameOver = false
  gameWon = false
  shopOpen = false
  gameStarted = true

  shield = false
  blueTicks = 0
  freezeTicks = 0
  goldTicks = 0
  slowToggle = false

  player = defaultPlayer
  setMap(level)
  applySkin()

  if (equippedSkin == "Blue") {
    blueTicks = 8
  }

  if (equippedSkin == "Red") {
    coins += 15
  }

  if (equippedSkin == "White") {
    shield = true
  }

  if (equippedSkin == "Green") {
    freezeTicks = 8
  }

  if (equippedSkin == "Golden") {
    goldTicks = 22
  }

  clearText()
  addText("Score: 0 Coins: " + coins, { x: 1, y: 0, color: color`3` })
}

function spawnBoss() {
  let x = Math.floor(Math.random() * 8)
  addSprite(x, 0, boss)
  bossRemaining--
}

function checkCollision(sprite) {
  let dino = getFirst(player)

  if (!dino || sprite.x != dino.x || sprite.y != dino.y) {
    return false
  }

  if (shield) {
    shield = false
    sprite.remove()
    addText("SHIELD USED!", { x: 1, y: 7, color: color`6` })
    return true
  }

  finishGame(false)
  return true
}

function moveMeteorites() {
  let meteors = getAll(meteorite)

  for (let i = 0; i < meteors.length; i++) {
    meteors[i].y += 1

    if (checkCollision(meteors[i])) {
      if (gameOver) return
      continue
    }

    if (meteors[i].y >= 7) {
      meteors[i].remove()
    }
  }
}

setMap(level)

addText("DINO SURVIVAL", { x: 2, y: 2, color: color`3` })
addText("Press L to play!!!", { x: 2, y: 4, color: color`6` })

onInput("a", () => {
  if (!gameStarted || gameOver || shopOpen) return

  let dino = getFirst(player)
  if (dino && dino.x > 0) dino.x -= 1
})

onInput("d", () => {
  if (!gameStarted || gameOver || shopOpen) return

  let dino = getFirst(player)
  if (dino && dino.x < 7) dino.x += 1
})

onInput("k", () => {
  if (!gameOver) return

  shopOpen = !shopOpen

  if (shopOpen) {
    renderShop()
  } else {
    finishGame(gameWon)
  }
})

onInput("w", () => buySkin("Blue", 25))
onInput("i", () => buySkin("Red", 50))
onInput("j", () => buySkin("White", 100))
onInput("s", () => buySkin("Green", 500))

onInput("l", () => {
  if (shopOpen) {
    buySkin("Golden", 1000)
    return
  }

  if (!gameStarted || gameOver) {
    startGame()
  }
})

setInterval(() => {
  if (!gameStarted || gameOver || shopOpen || bossStarted) return

  score++

  if (score % 5 == 0) {
    coins += goldTicks > 0 ? 3 : 1
  }

  if (score >= 10000) {
    bossStarted = true
    bossRemaining = Math.floor(Math.random() * 5) + 8
    spawnBoss()
    return
  }

  if (freezeTicks > 0) {
    freezeTicks--
  } else if (blueTicks > 0) {
    slowToggle = !slowToggle
    if (slowToggle) moveMeteorites()
    blueTicks--
  } else {
    moveMeteorites()
  }

  if (gameOver) return

  if (score % 2 == 0 && freezeTicks == 0) {
    let randomX = Math.floor(Math.random() * 8)
    addSprite(randomX, 0, meteorite)
  }

  if (goldTicks > 0) {
    goldTicks--
  }

  clearText()
  addText("Score: " + score + " Coins: " + coins, { x: 1, y: 0, color: color`3` })

  if (shield) {
    addText("Shield ready", { x: 1, y: 1, color: color`6` })
  } else if (blueTicks > 0) {
    addText("Slow motion!", { x: 1, y: 1, color: color`1` })
  } else if (freezeTicks > 0) {
    addText("Freeze!", { x: 1, y: 1, color: color`6` })
  } else if (goldTicks > 0) {
    addText("3x coins!", { x: 1, y: 1, color: color`4` })
  }
}, 700)

setInterval(() => {
  if (!gameStarted || gameOver || shopOpen || !bossStarted) return

  let meteor = getFirst(boss)

  if (!meteor) {
    if (bossRemaining > 0) {
      spawnBoss()
    } else {
      finishGame(true)
    }
    return
  }

  meteor.y += 1

  if (checkCollision(meteor)) {
    if (gameOver) return
  }

  if (meteor.y >= 7 && getFirst(boss)) {
    getFirst(boss).remove()
  }

  if (!getFirst(boss)) {
    if (bossRemaining > 0) {
      spawnBoss()
    } else {
      finishGame(true)
    }
  }
}, 70)
