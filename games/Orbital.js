/*
@title: Orbital
@author: Evyvaan-Space-Lover
@description: about orbital basically you're a spaceship pilot stuck navigating a bunch of planetary systems.
@tags: ['runner', 'shooter']
@addedOn: 2026-12-10
*/

/*
  CONTROLS:
  W A S D = Thrust
  I       = Brake
  J       = Interact / launch / continue
  K       = Refuel (when docked)
  L       = Pause
*/

const P = "p"
const PLANET = "o"
const BEACON = "b"
const EXIT = "e"
const ROCK = "r"
const FUEL = "f"
const STAR = "t"
const STATION = "h"
const WALL = "x"

setLegend(
  [P, bitmap`
................
......77........
.....7777.......
....777777......
...77777777.....
..7777777777....
.777777777777...
77777777777777..
7777777777777777
77777777777777..
.777777777777...
..7777777777....
...77777777.....
....777777......
.....7777.......
......77........`],

  [PLANET, bitmap`
................
.....55555......
...555555555....
..555555555555..
.55555555555555.
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
.55555555555555.
..555555555555..
...555555555....
.....55555......
................`],

  [BEACON, bitmap`
................
.......6........
......666.......
.....66666......
....6666666.....
...666666666....
..66666666666...
.6666666666666..
.6666666666666..
..66666666666...
...666666666....
....6666666.....
.....66666......
......666.......
.......6........
................`],

  [EXIT, bitmap`
................
....33333333....
...33......33...
..3..........3..
.3............3.
.3............3.
.3............3.
.3............3.
.3............3.
.3............3.
.3............3.
..3..........3..
...33......33...
....33333333....
................
................`],

  [ROCK, bitmap`
................
......777.......
....7777777.....
...777777777....
..77777777777...
.7777777777777..
.7777777777777..
777777777777777.
777777777777777.
.7777777777777..
.7777777777777..
..77777777777...
...777777777....
....7777777.....
......777.......
................`],

  [FUEL, bitmap`
................
.....44444......
....4444444.....
...444444444....
...444444444....
...444444444....
...444444444....
....4444444.....
.....44444......
.......4........
.......4........
.......4........
......444.......
......444.......
................
................`],

  [STAR, bitmap`
................
................
.......6........
.......6........
................
.....6...6......
......666.......
...666666666....
......666.......
.....6...6......
................
.......6........
.......6........
................
................
................`],

  [STATION, bitmap`
................
....33333333....
...3333333333...
..33..3333..33..
.33...3333...33.
3333333333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
.33...3333...33.
..33..3333..33..
...3333333333...
....33333333....
................
................`],

  [WALL, bitmap`
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555`]
)

setBackground(STAR)

const missions = [
  {
    name: "FIRST ORBIT",
    description: "LEARN TO FLY",
    start: [1, 6],
    planet: [5, 3],
    beacon: [8, 1],
    exit: [8, 6],
    rocks: [[2, 2]],
    fuel: [2, 5],
    station: [1, 1],
    gravity: 0.10,
    fuelMax: 35
  },
  {
    name: "RED GIANT",
    description: "MASTER GRAVITY",
    start: [1, 6],
    planet: [4, 3],
    beacon: [8, 1],
    exit: [8, 6],
    rocks: [[7, 3], [2, 1]],
    fuel: [2, 5],
    station: [1, 1],
    gravity: 0.15,
    fuelMax: 32
  },
  {
    name: "DEBRIS FIELD",
    description: "AVOID THE ROCKS",
    start: [1, 6],
    planet: [5, 2],
    beacon: [8, 6],
    exit: [8, 1],
    rocks: [[3, 3], [7, 3], [2, 5]],
    fuel: [1, 1],
    station: [1, 7],
    gravity: 0.12,
    fuelMax: 38
  },
  {
    name: "DEEP SPACE",
    description: "CONSERVE FUEL",
    start: [1, 6],
    planet: [5, 4],
    beacon: [8, 1],
    exit: [8, 6],
    rocks: [[2, 2], [7, 4]],
    fuel: [2, 5],
    station: [1, 1],
    gravity: 0.18,
    fuelMax: 25
  },
  {
    name: "HOMEBOUND",
    description: "FINAL EXPEDITION",
    start: [1, 6],
    planet: [4, 3],
    beacon: [8, 1],
    exit: [8, 6],
    rocks: [[2, 2], [7, 3], [6, 6]],
    fuel: [2, 5],
    station: [1, 1],
    gravity: 0.20,
    fuelMax: 30
  }
]

let screen = "title"
let level = 0
let fuel = 35
let vx = 0
let vy = 0
let score = 0
let paused = false
let collected = false
let turn = 0

let player = null
let planet = null
let beacon = null
let destination = null
let station = null

function hud(title, line1, line2, line3) {
  clearText()

  addText(title, {
    x: 0,
    y: 0,
    color: color`6`
  })

  addText(line1, {
    x: 0,
    y: 2,
    color: color`3`
  })

  addText(line2, {
    x: 0,
    y: 4,
    color: color`6`
  })

  addText(line3, {
    x: 0,
    y: 6,
    color: color`3`
  })
}

function titleScreen() {
  screen = "title"

  setMap(map`
..........
..........
..........
..........
..........
..........
..........
..........`)

  hud(
    "orbital",
    "meow",
    "5 Mmisaions",
    "J TO START"
  )

  addSprite(4, 3, PLANET)
  addSprite(1, 5, P)
  addSprite(8, 2, STAR)
  addSprite(7, 6, STAR)
}

function loadMission() {
  const m = missions[level]

  screen = "game"
  paused = false
  collected = false
  turn = 0

  fuel = m.fuelMax
  vx = 0
  vy = 0

  setMap(map`
..........
..........
..........
..........
..........
..........
..........
..........`)

  player = addSprite(m.start[0], m.start[1], P)
  planet = addSprite(m.planet[0], m.planet[1], PLANET)
  beacon = addSprite(m.beacon[0], m.beacon[1], BEACON)
  destination = addSprite(m.exit[0], m.exit[1], EXIT)
  station = addSprite(m.station[0], m.station[1], STATION)

  for (let i = 0; i < m.rocks.length; i++) {
    addSprite(m.rocks[i][0], m.rocks[i][1], ROCK)
  }

  addSprite(2, 0, STAR)
  addSprite(7, 0, STAR)
  addSprite(0, 3, STAR)
  addSprite(9, 4, STAR)
  addSprite(3, 7, STAR)
  addSprite(6, 6, STAR)

  drawHUD()
}

function drawHUD() {
  clearText()

  addText("FUEL " + fuel, {
    x: 0,
    y: 0,
    color: color`6`
  })

  addText("DATA " + (collected ? "OK" : "--"), {
    x: 0,
    y: 2,
    color: color`3`
  })

  addText("M " + (level + 1) + "/5", {
    x: 6,
    y: 0,
    color: color`6`
  })

  addText("V " + Math.floor(
    Math.sqrt(vx * vx + vy * vy) * 10
  ), {
    x: 6,
    y: 2,
    color: color`3`
  })
}

function distance(x1, y1, x2, y2) {
  const dx = x2 - x1
  const dy = y2 - y1
  return Math.sqrt(dx * dx + dy * dy)
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function checkTile(x, y) {
  const tile = getTile(x, y)

  for (let i = 0; i < tile.length; i++) {
    const s = tile[i]

    if (s.type === BEACON && !collected) {
      s.remove()
      collected = true
      score += 100
      hud("DATA RECOVERED", "NAVIGATION DATA", "EXTRACTION READY", "CONTINUE")
      return
    }

    if (s.type === FUEL) {
      s.remove()
      fuel = Math.min(fuel + 10, missions[level].fuelMax)
    }

    if (s.type === EXIT && collected) {
      completeMission()
      return
    }

    if (s.type === ROCK) {
      crash("ASTEROID IMPACT")
      return
    }
  }

  if (x === station.x && y === station.y) {
    fuel = Math.min(fuel + 3, missions[level].fuelMax)
  }
}

function crash(reason) {
  screen = "crash"
  hud(
    "MISSION FAILED",
    reason,
    "SCORE " + score,
    "J TO RETRY"
  )
}

function completeMission() {
  screen = "complete"
  score += fuel * 5 + 100

  if (level === missions.length - 1) {
    hud(
      "EXPEDITION DONE",
      "ALL SYSTEMS EXPLORED",
      "SCORE " + score,
      "J TO VIEW RESULTS"
    )
  } else {
    hud(
      "MISSION COMPLETE",
      "NEXT: " + missions[level + 1].name,
      "SCORE " + score,
      "J TO CONTINUE"
    )
  }
}

function thrust(dx, dy) {
  if (screen !== "game" || paused) return

  if (fuel <= 0) {
    hud("no gas bro", "FIND A STATION", "BRAKE CAREFULLY", " ")
    return
  }

  fuel--

  vx += dx * 0.45
  vy += dy * 0.45

  physics()
}

function physics() {
  if (screen !== "game" || paused) return

  const m = missions[level]

  const dx = planet.x - player.x
  const dy = planet.y - player.y

  const d = Math.max(1, distance(
    player.x, player.y,
    planet.x, planet.y
  ))

  // Simplified inverse-square gravitational acceleration.
  const acceleration = m.gravity / (d * d)

  vx += (dx / d) * acceleration
  vy += (dy / d) * acceleration

  // Velocity damping.
  vx *= 0.88
  vy *= 0.88

  vx = clamp(vx, -1.2, 1.2)
  vy = clamp(vy, -1.2, 1.2)

  const nx = Math.round(player.x + vx)
  const ny = Math.round(player.y + vy)

  if (
    nx < 0 || nx >= width() ||
    ny < 0 || ny >= height()
  ) {
    crash("LOST IN SPACE")
    return
  }

  const pd = distance(
    nx, ny,
    planet.x, planet.y
  )

  if (pd <= 1) {
    crash("PLANETARY COLLISION")
    return
  }

  player.x = nx
  player.y = ny

  turn++

  checkTile(nx, ny)

  if (screen === "game") {
    drawHUD()
  }
}

function brake() {
  if (screen !== "game" || paused) return

  vx *= 0.2
  vy *= 0.2

  physics()
}

function pauseGame() {
  if (screen !== "game") return

  paused = !paused

  if (paused) {
    hud("PAUSED", "FLIGHT SUSPENDED", "PRESS L", " ")
  } else {
    drawHUD()
  }
}

// Directional controls
onInput("w", () => thrust(0, -1))
onInput("s", () => thrust(0, 1))
onInput("a", () => thrust(-1, 0))
onInput("d", () => thrust(1, 0))

// Special controls
onInput("i", brake)
onInput("l", pauseGame)

onInput("k", () => {
  if (screen !== "game" || paused) return

  if (distance(
    player.x, player.y,
    station.x, station.y
  ) <= 1) {
    fuel = missions[level].fuelMax
    drawHUD()
  }
})

// Main interaction button
onInput("j", () => {
  if (screen === "title") {
    level = 0
    score = 0
    loadMission()
    return
  }

  if (screen === "crash") {
    loadMission()
    return
  }

  if (screen === "complete") {
    if (level < missions.length - 1) {
      level++
      loadMission()
    } else {
      screen = "results"
      hud(
        "ORBITAL COMPLETE",
        "FINAL SCORE",
        "" + score,
        "J TO RESTART"
      )
    }
    return
  }

  if (screen === "results") {
    titleScreen()
  }
})

titleScreen()
