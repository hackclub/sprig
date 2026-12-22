/*
@title: p0ler
@description: Catch fish, dodge icicles, survive the storm!
@author: ashutoshpatraa
@tags: ['arcade', 'endless']
@addedOn: 2026-12-23
*/

const player = "p"
const fish = "f"
const ice = "i"
const sky = "s"

setLegend(
  [ player, bitmap`
................
..00........00..
.0220......0220.
.022000000002200
..022222222220..
..022222222220..
.02202222220220.
.02222222222220.
.02222200222220.
.02222200222220.
..022222222220..
..022220022220..
.02222222222220.
.02220000002220.
.0000......0000.
................` ],
  [ fish, bitmap`
................
................
................
......999.......
....999999....9.
...99999999..99.
..999099999999..
..999999999999..
..999999999999..
...99999999..99.
....999999....9.
......999.......
................
................
................
................` ],
  [ ice, bitmap`
.77777777777777.
.77227777777777.
..772777777777..
..772777777777..
...7727777777...
...7727777777...
....77277777....
....77277777....
.....772777.....
.....772777.....
......7277......
......7277......
.......77.......
.......77.......
................
................` ],
  [ sky, bitmap`
0000000000000000
0000000000000000
0000000000000000
0002000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000020000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000` ]
)

setBackground(sky)
setSolids([])

setMap(map`
..........
..........
..........
..........
..........
..........
..........
....p.....`)

const catchSound = tune`
60: c5^60,
60: g5^60,
1800`
const hurtSound = tune`
100: e4-100,
150: c4-150,
2950`

let score = 0
let best = 0
let lives = 3
let tick = 0
let playing = true

function drawHud() {
  clearText()
  addText("SCORE " + score, { x: 1, y: 0, color: color`2` })
  addText("HP " + lives, { x: 15, y: 0, color: color`3` })
}

function gameOver() {
  playing = false
  best = Math.max(best, score)
  clearText()
  addText("GAME OVER", { x: 5, y: 5, color: color`3` })
  addText("SCORE " + score, { x: 6, y: 7, color: color`2` })
  addText("BEST " + best, { x: 6, y: 9, color: color`6` })
  addText("PRESS I TO RETRY", { x: 2, y: 11, color: color`2` })
}

function checkHits() {
  const p = getFirst(player)

  getTile(p.x, p.y).forEach(thing => {
    if (!playing) return

    if (thing.type === fish) {
      thing.remove()
      score += 1
      playTune(catchSound)
      drawHud()
    } else if (thing.type === ice) {
      thing.remove()
      lives -= 1
      playTune(hurtSound)
      if (lives <= 0) gameOver()
      else drawHud()
    }
  })
}

function fall() {
  getAll(fish).concat(getAll(ice)).forEach(thing => {
    if (thing.y === height() - 1) thing.remove()
    else thing.y += 1
  })

  const x = Math.floor(Math.random() * width())
  addSprite(x, 0, Math.random() < 0.35 ? fish : ice)

  checkHits()
}

function restart() {
  getAll(fish).concat(getAll(ice)).forEach(thing => thing.remove())
  score = 0
  lives = 3
  tick = 0
  playing = true
  drawHud()
}

onInput("a", () => {
  if (!playing) return
  getFirst(player).x -= 1
  checkHits()
})

onInput("d", () => {
  if (!playing) return
  getFirst(player).x += 1
  checkHits()
})

onInput("i", () => {
  if (!playing) restart()
})

drawHud()

setInterval(() => {
  if (!playing) return
  tick += 1
  const speed = Math.max(2, 6 - Math.floor(score / 5))
  if (tick >= speed) {
    tick = 0
    fall()
  }
}, 80)