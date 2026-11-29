
/*
First time playing? Welcome to the dungeon!

@title: Knight Warrior - Dungeon Adventure
@description: Collect 10 coins, avoid traps and escape the dungeon!
@author: Abdulla Salmani
@tags: ['adventure', 'pixel-art', 'dungeon', 'knight']
@addedOn: 2026-11-29
*/

// ==================================================
// 1. GAME KE SPRITES KE NAAM
// ==================================================
// Har object ka apna ek letter hai.
// Inhi letters ko aage game mein use karenge.

const player = "p"
const wall = "w"
const coin = "c"
const goal = "g"
const trap = "t"
const potion = "h"
const torch = "o"
const floor = "f"

// ==================================================
// 2. SPRITES KI DESIGN
// ==================================================
// Yahan saare characters aur objects ki pixel art hai.
// Knight ki original drawing ko same rakha hai.

setLegend(

  // ===== Knight Warrior =====

  [ player, bitmap`
........444.....
.......444......
.......000......
.......060......
......0660......
......06660.0...
....0003630.0...
....0.0666000...
....0.06660.....
.....066660.....
.....066660.....
.....06660......
......000.......
......0.0.......
.....00.00......
................` ],

  // ===== Dungeon Wall =====

  [ wall, bitmap`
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
1111111111111111` ],

  // ===== Gold Coin =====

  [ coin, bitmap`
................
.....CCCCC......
....CC6666......
...CC6666666....
...C66666666....
..CC666666666...
..C66666666666..
..C66666666666..
..C66666666666..
..CC6666666666..
...C666666666...
....66666666....
......6666......
................
................
................` ],

  // ===== Green Exit Portal =====

  [ goal, bitmap`
............00..
...00......0000.
..000......0660.
..0600000000600.
..006666666660..
...00333333360..
....0336334460..
....0443443360..
...0666366330...
...0000066660...
.......006000...
......0006600...
......0666660...
.....006666600..
....0666666660..
....0CCCCCCCC0..` ],

  // ===== Spike Trap =====
  // Red spikes hain, in par chalne se HP kam hogi.

  [ trap, bitmap`
................
.......3........
......333.......
.....33333......
....3333333.....
...333333333....
..33333333333...
.3333333333333..
1111111111111111
1111111111111111
................
................
................
................
................
................` ],

  // ===== Health Potion =====
  // Isko collect karne par 1 HP recover hogi.

  [ potion, bitmap`
................
......7777......
......7777......
......7777......
....77777777....
....77777777....
....77.77.77....
....77777777....
....77777777....
....77777777....
....77777777....
....77777777....
.....777777.....
......7777......
................
................` ],

  // ===== Dungeon Torch =====
  // Ye decorative sprite hai.

  [ torch, bitmap`
................
.......444......
......44444.....
......44444.....
.......333......
.......333......
.......111......
.......111......
......11111.....
......11111.....
......11111.....
......11111.....
......11111.....
......11111.....
................
................` ],

  // ===== Stone Floor =====
  // Floor ko background mein use karenge.

  [ floor, bitmap`
1111111111111111
1..............1
1..............1
1....2.........1
1..............1
1..............1
1.........2....1
1..............1
1..............1
1..2...........1
1..............1
1..............1
1..............1
1.......2......1
1..............1
1111111111111111` ]

)

// ==================================================
// 3. DUNGEON KA MAP
// ==================================================
// w = Wall
// p = Starting position
// . = Empty space
//
// Beech mein kuch stone barriers hain.
// Har row exactly 14 tiles ki hai.

const level = map`
wwwwwwwwwwwwww
w............w
w..p.........w
w....ww......w
w............w
w......ww....w
w............w
wwwwwwwwwwwwww
`

// ==================================================
// 4. GAME KI LOCATIONS
// ==================================================

// ===== Total 10 Coins ki locations =====

const coinPlaces = [
  [10, 1],
  [2, 5],
  [11, 3],
  [4, 4],
  [9, 5],
  [5, 1],
  [12, 5],
  [3, 6],
  [7, 2],
  [10, 4]
]

// ===== Trap ki locations =====
// Total 4 traps hain.
// Har trap ek baar damage karega.

const trapPlaces = [
  [6, 2],
  [9, 3],
  [4, 6],
  [11, 5]
]

// ===== Torches ki locations =====
// Dungeon ko thoda alive dikhane ke liye.

const torchPlaces = [
  [1, 1],
  [12, 1],
  [1, 6],
  [12, 6]
]

// ===== Health Potion ki location =====

const potionX = 2
const potionY = 6

// ==================================================
// 5. GAME VARIABLES
// ==================================================
// Score = collected coins
// Health = player ki jaan
// Won = game complete
// GameOver = health khatam

let score = 0

let health = 3
const maxHealth = 3

let won = false
let gameOver = false

let coinIndex = 0

let statusMessage = "Find 10 coins!"

// ===== Player ki starting position =====

const startX = 3
const startY = 2

// ===== Portal ki location =====

const exitX = 11
const exitY = 6

// ==================================================
// 6. NEXT COIN SPAWN SYSTEM
// ==================================================
// Ek time par sirf ek coin rahega.
// Collect hone par agla coin aayega.

function spawnNextCoin() {

  const spot = coinPlaces[coinIndex]

  addSprite(spot[0], spot[1], coin)

  coinIndex += 1
}

// ==================================================
// 7. SCORE AUR HEALTH DISPLAY
// ==================================================
// Har movement ke baad screen update hogi.

function drawHUD() {

  clearText()

  // ===== Agar player jeet gaya =====

  if (won) {

    addText("YOU ESCAPED!", {
      x: 1,
      y: 1,
      color: color`4`
    })

    addText("Dungeon cleared!", {
      x: 1,
      y: 3,
      color: color`3`
    })

    addText("Great adventure!", {
      x: 1,
      y: 5,
      color: color`6`
    })

  }

  // ===== Agar health khatam ho gayi =====

  else if (gameOver) {

    addText("GAME OVER", {
      x: 1,
      y: 1,
      color: color`3`
    })

    addText("Knight defeated!", {
      x: 1,
      y: 3,
      color: color`6`
    })

    addText("Press J to restart", {
      x: 1,
      y: 5,
      color: color`4`
    })

  }

  // ===== Normal gameplay =====

  else {

    addText("COINS: " + score + "/10", {
      x: 1,
      y: 1,
      color: color`6`
    })

    addText("HP: " + health + "/3", {
      x: 1,
      y: 2,
      color: color`4`
    })

    addText(statusMessage, {
      x: 1,
      y: 3,
      color: color`3`
    })

  }
}

// ==================================================
// 8. GAME START / RESTART SYSTEM
// ==================================================
// J press karne par saari game progress reset hogi.
// Map, traps, coins aur potion dobara spawn honge.

function startGame() {

  score = 0
  health = 3

  won = false
  gameOver = false

  coinIndex = 0

  statusMessage = "Find 10 coins!"

  // Purana game clear karke map dobara load karo.

  setMap(level)

  // Stone floor ko background mein lagana.

  setBackground(floor)

  // Player aur wall ke beech collision.

  setSolids([player, wall])

  // ===== Dungeon mein torches lagana =====

  for (const spot of torchPlaces) {
    addSprite(spot[0], spot[1], torch)
  }

  // ===== Saare spike traps lagana =====

  for (const spot of trapPlaces) {
    addSprite(spot[0], spot[1], trap)
  }

  // ===== Health potion spawn =====

  addSprite(potionX, potionY, potion)

  // ===== Starting coin spawn =====

  spawnNextCoin()

  // Screen update

  drawHUD()
}

// Game ko pehli baar start karna.

startGame()

// ==================================================
// 9. PLAYER MOVEMENT
// ==================================================
// WASD se knight ko control kar sakte ho.
// Wall ke andar nahi ja sakta.

onInput("w", () => {

  if (!won && !gameOver) {
    getFirst(player).y -= 1
  }

})

onInput("s", () => {

  if (!won && !gameOver) {
    getFirst(player).y += 1
  }

})

onInput("a", () => {

  if (!won && !gameOver) {
    getFirst(player).x -= 1
  }

})

onInput("d", () => {

  if (!won && !gameOver) {
    getFirst(player).x += 1
  }

})

// ==================================================
// 10. RESTART BUTTON
// ==================================================
// J press karne par game dobara start hogi.

onInput("j", () => {

  startGame()

})

// ==================================================
// 11. MAIN GAME LOGIC
// ==================================================
// Har movement ke baad ye system chalega.
// Coin, traps, potion aur portal check honge.

afterInput(() => {

  // ================================================
  // GAMEPLAY CHECK
  // ================================================

  if (!won && !gameOver) {

    statusMessage = "Explore the dungeon!"

    const knight = getFirst(player)

    // ==============================================
    // 11A. TRAP DETECTION
    // ==============================================
    // Knight spike trap par gaya toh 1 HP kam hogi.

    const currentTile = getTile(knight.x, knight.y)

    const trapOnTile = currentTile.find(
      sprite => sprite.type === trap
    )

    if (trapOnTile) {

      // Trap ko remove karna, taaki dobara
      // isi trap se damage na ho.

      trapOnTile.remove()

      health -= 1

      if (health <= 0) {

        gameOver = true

        statusMessage = "No HP left!"

      } else {

        // Knight ko starting location par bhejna.

        knight.x = startX
        knight.y = startY

        statusMessage = "Trap! -1 HP"

      }
    }

    // ==============================================
    // 11B. POTION COLLECTION
    // ==============================================
    // Potion lene par 1 HP recover hogi.
    // Maximum health 3 hi rahegi.

    if (!gameOver) {

      const potionTile = getTile(knight.x, knight.y)

      const potionOnTile = potionTile.find(
        sprite => sprite.type === potion
      )

      if (potionOnTile && health < maxHealth) {

        potionOnTile.remove()

        health += 1

        statusMessage = "Potion +1 HP!"

      }
    }

    // ==============================================
    // 11C. COIN COLLECTION
    // ==============================================
    // Knight coin touch karega toh coin gayab hoga.
    // Score +1 hoga aur next coin spawn hoga.

    if (!gameOver) {

      const playerTile = getTile(knight.x, knight.y)

      const coinOnTile = playerTile.find(
        sprite => sprite.type === coin
      )

      if (coinOnTile) {

        // Current coin remove

        coinOnTile.remove()

        // Score increase

        score += 1

        statusMessage = "Coin collected!"

        // ==========================================
        // NEXT COIN YA EXIT UNLOCK
        // ==========================================

        if (score < 10) {

          spawnNextCoin()

        } else {

          // 10 coins complete!
          // Ab portal screen par aayega.

          addSprite(exitX, exitY, goal)

          statusMessage = "Portal unlocked!"

        }
      }
    }

    // ==============================================
    // 11D. EXIT / WIN SYSTEM
    // ==============================================
    // 10 coins collect karne ke baad portal par jao.

    if (!gameOver && score >= 10) {

      const exitTile = getTile(knight.x, knight.y)

      const exitOnTile = exitTile.find(
        sprite => sprite.type === goal
      )

      if (exitOnTile) {

        won = true

      }
    }

  }

  // ================================================
  // 12. UPDATE GAME SCREEN
  // ================================================
  // Score, health aur game messages refresh honge.

  drawHUD()

})

// ==================================================
// END OF KNIGHT WARRIOR
// ==================================================
// Made with Sprig.
// Keep exploring and improving your dungeon!