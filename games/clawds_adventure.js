/*
@title: Clawd's Adventure
@description: Guide Clawd through 3 puzzle levels, push crates, collect all coins, and reach the exit!
@author: Keogan555dev
@tags: ['puzzle', 'adventure', 'clawd']
@addedOn: 2026-12-09
*/

const player = "p"
const wall = "w"
const box = "b"
const coin = "c"
const goal = "g"

setLegend(
  [ player, bitmap`
................
.....00000000...
....3333333333..
....3303333033..
....3303333033..
..33333333333333
..33333333333333
..33333333333333
..33000000000033
....33........33
....33........33
....33........33
................
................
................
................` ],
  [ wall, bitmap`
4444444444444444
4555555445555554
4555555445555554
4444444444444444
4554455555544554
4554455555544554
4444444444444444
4555555445555554
4555555445555554
4444444444444444
4554455555544554
4554455555544554
4444444444444444
4555555445555554
4555555445555554
4444444444444444` ],
  [ box, bitmap`
................
.66666666666666.
.67777777777776.
.67666666666676.
.67677777777676.
.67677777777676.
.67677777777676.
.67677777777676.
.67677777777676.
.67677777777676.
.67677777777676.
.67666666666676.
.67777777777776.
.66666666666666.
................
................` ],
  [ coin, bitmap`
................
................
......3333......
.....322223.....
....32233223....
....323..323....
....323..323....
....323..323....
....32233223....
.....322223.....
......3333......
................
................
................
................
................` ],
  [ goal, bitmap`
...8888888888...
..811111111118..
..818888888818..
..818111111818..
..818111111818..
..818111111818..
..818111181818..
..818111111818..
..818111111818..
..818111111818..
..818111111818..
..818111111818..
..818111111818..
..818111111818..
..888888888888..
................` ]
)

const wiltedRose = bitmap`
................
.......33.......
......3223......
.......33.......
......22........
.....22.........
.....22.55......
.....22555......
.....22.55......
.....22.........
.....22.........
.....22.........
.....22.........
....5225........
................
................`

setSolids([ player, wall, box ])

setPushables({
  [ player ]: [ box ]
})

const titleMap = map`
wwwwwwwwww
w........w
w...p....w
w........w
w........w
w........w
wwwwwwwwww`

const levels = [
  map`
wwwwwwwwww
wp..c....w
w..wwww..w
w..w..c..w
w..w..w..w
w.....w.gw
wwwwwwwwww`,

  map`
wwwwwwwwww
wp.w..c..w
w..b..w..w
w..w..w..w
w.cw..b..w
w..w....gw
wwwwwwwwww`,

  map`
wwwwwwwwww
wp...c...w
w.www.w..w
wc..b..c.w
w...b....w
w..w...bgw
wwwwwwwwww`
]

let mode = "title" // "title" | "playing" | "won" | "limit_over"
let level = 0
let transitioning = false
let moveCount = 0
const maxClawdMoves = 140

// =========================================================
// INDIVIDUAL TUNES (Easy to inspect and tune one by one)
// =========================================================
let soundEnabled = true

// 1. Step tune (player move)
const stepSound = tune`
500: F4~500 + G4~500,
15500`

// 2. Bump tune (hitting wall / blocked box)
const bumpSound = tune`
500: D4~500,
500: D4^500,
15000`

// 3. Coin tune (collecting a coin)
const coinSound = tune`
520: G5-520
`

// 4. Exit tune (advancing to next level)
const exitSound = tune`
500: A5-500
`

// 5. Win tune (completing all 3 levels)
const winSound = tune`
480: C4 E4 G4 C5
`

// 6. Limit over tune ("YOUR CLAWD LIMIT IS OVER")
const limitOverSound = tune`
550: G3 E3 D3 C3
`

function playTuneSafe(t) {
  if (!soundEnabled || !t) return
  try {
    playTune(t)
  } catch (e) {}
}

function showTitleScreen() {
  mode = "title"
  try { clearText() } catch (e) {}
  setMap(titleMap)
  addText("CLAWD'S ADVENTURE", { x: 1, y: 1, color: color`3` })
  addText("PRESS W/A/S/D", { x: 2, y: 4, color: color`7` })
  addText("(C) 2026 KEOGANDEV555", { x: 1, y: 6, color: color`.` })
}

function showWinScreen() {
  mode = "won"
  try { clearText() } catch (e) {}
  addText("CLAWD'S ADVENTURE", { x: 1, y: 2, color: color`3` })
  addText("NO TOKENS LEFT!", { x: 5, y: 4, color: color`6` })
  addText("(C) 2026 KEOGANDEV555", { x: 1, y: 6, color: color`1` })
  playTuneSafe(winSound)
}

function showLimitOverEnding() {
  mode = "limit_over"
  try { clearText() } catch (e) {}
  setMap(titleMap)
  const p = getFirst(player)
  if (p) {
    try { p.setBitmap(wiltedRose) } catch (e) {}
  }
  addText("YOUR CLAWD LIMIT", { x: 1, y: 1, color: color`3` })
  addText("IS OVER", { x: 5, y: 2, color: color`3` })
  addText("(C) 2026 KEOGANDEV555", { x: 1, y: 6, color: color`4` })
  playTuneSafe(limitOverSound)
}

function startGame() {
  mode = "playing"
  level = 0
  moveCount = 0
  transitioning = false
  try { clearText() } catch (e) {}
  setMap(levels[level])
  playTuneSafe(coinSound)
}

showTitleScreen()

function movePlayer(dx, dy) {
  if (mode === "title") {
    startGame()
    return
  }

  if (mode !== "playing" || transitioning) return

  const p = getFirst(player)
  if (!p) return

  const oldX = p.x
  const oldY = p.y

  p.x += dx
  p.y += dy

  if (p.x !== oldX || p.y !== oldY) {
    moveCount++
    playTuneSafe(stepSound)
  } else {
    playTuneSafe(bumpSound)
  }
}

onInput("w", () => movePlayer(0, -1))
onInput("s", () => movePlayer(0, 1))
onInput("a", () => movePlayer(-1, 0))
onInput("d", () => movePlayer(1, 0))

afterInput(() => {
  if (mode !== "playing" || transitioning) return

  if (moveCount >= maxClawdMoves) {
    showLimitOverEnding()
    return
  }

  const p = getFirst(player)
  if (!p) return

  let currentTile = null
  try {
    currentTile = getTile(p.x, p.y)
  } catch (e) {
    currentTile = null
  }

  if (!Array.isArray(currentTile)) return

  const foundCoin = currentTile.find(sprite => sprite && sprite.type === coin)
  if (foundCoin) {
    try {
      foundCoin.remove()
      playTuneSafe(coinSound)
    } catch (e) {}
  }

  const reachedGoal = currentTile.some(sprite => sprite && sprite.type === goal)
  if (reachedGoal) {
    let remainingCoins = 0
    try {
      const coinsList = getAll(coin)
      remainingCoins = Array.isArray(coinsList) ? coinsList.length : 0
    } catch (e) {
      remainingCoins = 0
    }

    if (remainingCoins === 0) {
      transitioning = true
      playTuneSafe(exitSound)

      level++
      if (level < levels.length) {
        setMap(levels[level])
        transitioning = false
      } else {
        transitioning = false
        showWinScreen()
      }
    }
  }
})
