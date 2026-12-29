/*
@title: Box Pusher
@description: Push every box onto a goal. W/A/S/D to move, J to restart the level.
*/

const player = "p"
const box = "b"
const goal = "g"
const wall = "w"
const hazard = "h"
const star = "i"   // power-up: 5 seconds of immunity to hazards

// Order matters: sprites listed first are drawn on top.
setLegend(
  [player, bitmap`
................
................
....77777777....
...7777777777...
...7707777077...
...7707777077...
...7777777777...
...7777777777...
....77777777....
.....777777.....
....77777777....
...7777777777...
...7777777777...
....77....77....
....77....77....
................`],
  [box, bitmap`
0000000000000000
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0444444444444440
0000000000000000`],
  [goal, bitmap`
................
................
................
................
....55555555....
....5......5....
....5......5....
....5......5....
....5......5....
....5......5....
....5......5....
....55555555....
................
................
................
................`],
  [star, bitmap`
................
.......66.......
.......66.......
......6666......
......6666......
.66666666666666.
..666666666666..
...6666666666...
....66666666....
....66666666....
...6666666666...
...6666..6666...
..666......666..
..66........66..
................
................`],
  [hazard, bitmap`
3333333333333333
3333333333333333
3330000000003333
3303300000033333
3300330000333033
3300033000330033
3300003303300033
3300000333000033
3300000333000033
3300003333000033
3300333003300033
3303330000330033
3333300000033033
3333300000003333
3333333333333333
3333333333333333
3333333333333333`],
  [wall, bitmap`
LLLLLLLLLLLLLLLL
L11111111111111L
L1LLLLLLLLLLLL1L
L1L1111111111L1L
L1L1LLLLLLLL1L1L
L1L1L111111L1L1L
L1L1L1LLLL1L1L1L
L1L1L1L11L1L1L1L
L1L1L1L11L1L1L1L
L1L1L1LLLL1L1L1L
L1L1L111111L1L1L
L1L1LLLLLLLL1L1L
L1L1111111111L1L
L1LLLLLLLLLLLL1L
L11111111111111L
LLLLLLLLLLLLLLLL`]
)

setSolids([player, box, wall])
setPushables({
  [player]: [box]
})

// Short, low "tick" played each time the player takes a stepdd
const footstep = tune`
277.77777777777777,
138.88888888888889: C4^138.88888888888889,
138.88888888888889: C4^138.88888888888889,
3888.8888888888887`

const levels = [
  map`
wwwwwww
wp....w
w.b.g.w
w.....w
wwwwwww`,//0
  map`
wwwwwwww
wp.....w
w.bb...w
w......w
w.g..g.w
wwwwwwww`,//1
  map`
wwwwwwww
wp.....w
w.b....w
w......w
w....g.w
wwwwwwww`,//2
  map`
wwwwwwwww
wp......w
w.b.w...w
w...w.b.w
w.g.w.g.w
wwwwwwwww`,//3
  map`
wwwwwwwww
wp......w
w.b.b.b.w
w.......w
w..ggg..w
wwwwwwwww`,//4
  map`
wwwwwwwwww
w....w...w
w.p..w...w
w.b......w
w....w.g.w
wwwwwwwwww`,//5
  // Hazard level: don't touch the red ones
  map`
wwwwwwwwww
wp...h...w
w.b..h...w
w....h...w
w....h...w
w......g.w
wwwwwwwwww`,//6
  // Star level: grab the star
  //then cross the hazard wall within 5 seconds
  map`
wwwwwwwww
w...hhhhw
w...hhhhw
wpbihhhgw
w...hhhhw
w...hhhhw
wwwwwwwww`,//7
  map`
wwwwwwwwww
wph.hi.h.w
w....h.h.w
whbh...h.w
w....h.h.w
whhh.h.hgw
wwwwwwwwww`,//8
  map`
wwwwwwwwwww
whhhhhhwhhw
whhhhhhwhhw
wh.ihhhwhhw
whpbwhhhhgw
wh..hhhwhhw
whhhhhhwhhw
wwwwwwwwwww`,//9
  map`
whhhhhhhhhihhh..
whwwhhghhwhhhw..
wiwhihhhhwhwhhhw
wwwhhhwwwwhhhhww
whhhhwwwwwwwhhwi
whihhhhwwihhhhhh
hhhhhhhhwhhhbhwh
hhhhhhhhhhhwhwhh
hwhhhwhhwwhhhhhh
hbhhiwwwwwhhhhhh
iwhhhhhhwwhhhwhw
pihhhhhhwwhhhhhg`,//10
   map`
wwwwwwwwwwwwwwwwwwww
wp................iw
wwwwwwwwwwwwwwwwwwhw
whwhhhhhhhwwhhhhhhhw
whhhwhhhhhhhhhhhhwhw
whwwwwwwwwwwwwwwwwww
whhhhhhwhhhihhwhhhhw
whhwhhhhhhhwhhhhhwhw
wwwwwwwwwwwwwwwwwwhw
w......hhhhwhhhhhhhw
wgb......hhhhhhhwhhw
wwwwwwwwwwwwwwwwwwww`,//11SS
  map`
wwwwwhhiwwwwhhhg
ih.....hhiwhhgwh
hp.w....hh..gwwi
h.wwhwwwhw...hhh
wihbbhhhiw......
whh..wwwwwwhhhhh
whwwwwihhhhiwwhw
whhhhhhw..whwwhw
wihhhbhhb.....hh
wwwwwhhh......hg`,//12
 map`
whhhhhhhhhgwwwww
ihwwwwwwwbwwwwww
hhhiihhhhhwwwiiw
hgwwwhwwwiwwwhhw
hwhhhhhhhhwghpiw
hwhiwbwhihhhhhhw
hwhwwhwhwwghhwww
ihhhihwhwiwwhwih
whwwwwwhh.bhhhbh
whhhhhhiwwwwwhhh` //13
  
]

let level = 0
let won = false

// ---- Immunity power-up ----
const IMMUNITY_MS = 5000 // 5 seconds
let immuneUntil = 0
let immuneTimer = null

function isImmune() {
  return Date.now() < immuneUntil
}

function stopImmunity() {
  immuneUntil = 0
  if (immuneTimer) {
    clearInterval(immuneTimer)
    immuneTimer = null
  }
  clearText()
}

function startImmunity() {
  immuneUntil = Date.now() + IMMUNITY_MS
  if (immuneTimer) clearInterval(immuneTimer)

  const update = () => {
    const secondsLeft = Math.ceil((immuneUntil - Date.now()) / 1000)
    if (secondsLeft > 0) {
      clearText()
      addText(`Immune: ${secondsLeft}`, { x: 1, y: 0, color: color`6` })
    } else {
      stopImmunity()
    }
  }

  update()
  immuneTimer = setInterval(update, 250)
}

let lastPos = null // where the player was after the previous move

function loadLevel() {
  stopImmunity() // also clears any on-screen text
  setMap(levels[level])
  const start = getFirst(player)
  lastPos = { x: start.x, y: start.y }
}

loadLevel()

onInput("w", () => { if (!won) getFirst(player).y -= 1 })
onInput("s", () => { if (!won) getFirst(player).y += 1 })
onInput("a", () => { if (!won) getFirst(player).x -= 1 })
onInput("d", () => { if (!won) getFirst(player).x += 1 })

// Restart the current level
onInput("j", () => {
  if (!won) loadLevel()
})

afterInput(() => {
  if (won) return

  // Footstep: only play if the player actually moved (walls block movement)
  const p = getFirst(player)
  if (lastPos && (p.x !== lastPos.x || p.y !== lastPos.y)) {
    playTune(footstep)
  }
  lastPos = { x: p.x, y: p.y }

  // Pick up a star: remove it and start the 10 second immunity
  getAll(star).forEach((s) => {
    if (s.x === p.x && s.y === p.y) {
      s.remove()
      startImmunity()
    }
  })

  // Touching a hazard restarts the level (unless you're immune)
  if (!isImmune() && tilesWith(player, hazard).length > 0) {
    loadLevel()
    return
  }

  const goalsTotal = tilesWith(goal).length
  const goalsCovered = tilesWith(goal, box).length

  if (goalsCovered === goalsTotal) {
    if (level < levels.length - 1) {
      level++
      loadLevel()
    } else {
      won = true
      stopImmunity() // so the timer can't clear the win text
      addText("You win!", { x: 6, y: 7, color: color`4` })
    }
  }
})
