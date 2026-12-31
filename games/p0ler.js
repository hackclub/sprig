/*
@title: p0ler
@description: Catch fish, dodge icicles, brave the wind and roar through the storm!
@author: ashutoshpatraa
@tags: ['arcade', 'endless']
@addedOn: 2026-12-23
*/

const player = "p"
const fish = "f"
const ice = "i"
const sky = "s"
const gold = "g"

const ROAR_COST = 5
const WIND_WAIT = 14 // falls between gusts
const WIND_WARNING = 15 // ticks of warning before a gust
const WIND_LENGTH = 6 // falls a gust lasts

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
  [ gold, bitmap`
................
................
................
......666.......
....666666....6.
...66666666..66.
..666066666666..
..666666666666..
..666666666666..
...66666666..66.
....666666....6.
......666.......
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
let charge = 0
let wind = 0 // -1 left, 0 calm, 1 right
let warning = 0
let windLeft = 0
let calmFalls = 0

const roarSound = tune`
80: c4~80 + g4^80,
80: c5~80 + g5^80,
80: e5~80 + c6^80,
2320`
const windSound = tune`
150: c5~150,
150: d5~150,
150: c5~150,
4350`

function drawHud() {
  clearText()
  addText("SCORE " + score, { x: 1, y: 0, color: color`2` })
  addText("HP " + lives, { x: 15, y: 0, color: color`3` })

  if (charge >= ROAR_COST) addText("W: ROAR!", { x: 1, y: 1, color: color`6` })
  else addText("ROAR " + charge + "/" + ROAR_COST, { x: 1, y: 1, color: color`L` })

  if (wind === -1) addText("<< WIND", { x: 12, y: 1, color: color`7` })
  if (wind === 1) addText("WIND >>", { x: 12, y: 1, color: color`7` })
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
      charge = Math.min(ROAR_COST, charge + 1)
      playTune(catchSound)
      drawHud()
    } else if (thing.type === gold) {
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

function falling() {
  return getAll(fish).concat(getAll(ice), getAll(gold))
}

// Turns every icicle on screen into a golden fish.
function roar() {
  if (charge < ROAR_COST) return
  charge = 0
  getAll(ice).forEach(thing => {
    const { x, y } = thing
    thing.remove()
    addSprite(x, y, gold)
  })
  playTune(roarSound)
  drawHud()
  checkHits()
}

function calmWind() {
  wind = 0
  warning = 0
  windLeft = 0
  calmFalls = 0
}

// Runs once per fall: starts a gust warning, or winds down a gust.
function updateWind() {
  if (windLeft > 0) {
    windLeft -= 1
    if (windLeft === 0) {
      calmWind()
      drawHud()
    }
  } else if (wind === 0) {
    calmFalls += 1
    if (calmFalls >= WIND_WAIT) {
      wind = Math.random() < 0.5 ? -1 : 1
      warning = WIND_WARNING
      playTune(windSound)
      drawHud()
    }
  }
}

function fall() {
  const push = windLeft > 0 ? wind : 0

  falling().forEach(thing => {
    if (thing.y === height() - 1) {
      thing.remove()
      return
    }
    thing.y += 1
    // blown off one side, comes back on the other
    thing.x = (thing.x + push + width()) % width()
  })

  const x = Math.floor(Math.random() * width())
  addSprite(x, 0, Math.random() < 0.35 ? fish : ice)

  checkHits()
  if (playing) updateWind()
}

function restart() {
  falling().forEach(thing => thing.remove())
  score = 0
  lives = 3
  tick = 0
  playing = true
  charge = 0
  calmWind()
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

onInput("w", () => {
  if (playing) roar()
})

onInput("i", () => {
  if (!playing) restart()
})

drawHud()

setInterval(() => {
  if (!playing) return
  tick += 1
  if (warning > 0) {
    warning -= 1
    if (warning === 0) windLeft = WIND_LENGTH
  }
  const speed = Math.max(2, 6 - Math.floor(score / 5))
  if (tick >= speed) {
    tick = 0
    fall()
  }
}, 80)