/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Pit Lane Panic
@description: a small mini F1 style game coded by me focusing on simple sounds, simple maps simple graphics but following the curbing as well as safety car with intuitive F1 themed power ups! MADE WITH NO AI :)
@author: Aditya Jain
@tags: ['racing', 'endless', 'arcade']
@addedOn: 2026-12-08
*/

const P = "p", GHOST = "q", R = "r", W = "w", T = "t", F = "f", O = "o",
      D = "d", X = "x", GR = "g", KA = "a", KB = "b", BG = "z"

const gen = f => Array.from({ length: 16 }, (_, y) =>
  Array.from({ length: 16 }, (_, x) => f(x, y)).join("")).join("\n")
const CAR = ` 
................
...3333333333...
......3333......
.00...3333...00.
.00..333333..00.
.00..333333..00.
......3333......
.....336633.....
.....330033.....
.....333333.....
.00..333333..00.
.00.33333333.00.
.00.33333333.00.
.....333333.....
...3333333333...
................`  

setLegend(
  [P, CAR],
  [GHOST, CAR.replace(/3/g, "7")],
  [R, CAR.replace(/3/g, "5")],
  [W, CAR.replace(/3/g, "9")],
  [T, gen((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5)
    return d > 6.5 ? "." : d > 4 ? "0" : d > 3.2 ? "6" : d > 1.5 ? "1" : "L"
  })],
  [F, gen((x, y) => {
    if (y === 1 && x >= 6 && x <= 9) return "4"
    if (y === 2 && (x === 6 || x === 9)) return "4"
    if (y >= 3 && y <= 13 && x >= 3 && x <= 12)
      return (y >= 5 && y <= 10 && x >= 6 && x <= 9) ? "2" : "4"
    return "."
  })],
  [O, gen((x, y) => {
    const e = ((x - 7.5) / 7) ** 2 + ((y - 8) / 4) ** 2
    if (e >= 1) return "."
    return (x >= 6 && x <= 9 && y >= 6 && y <= 7) ? "H" : "0"
  })],
  [D, gen((x, y) => {
    const a = Math.abs(x - 7.5)
    if (y >= 1 && y <= 5) return a < y + 0.5 ? "7" : "."
    if (y >= 6 && y <= 13) return a < 2 ? "7" : "."
    return "."
  })],
  [X, gen((x, y) => {
    const m = Math.abs(x - 7.5) + Math.abs(y - 7.5)
    return m < 4 ? "6" : m < 7 && (x + y) % 3 ? "9" : "."
  })],
  [GR, gen((x, y) => (x * 3 + y * 5) % 7 === 0 ? "D" : "4")],
  [KA, gen((x, y) => ((y >> 2) & 1) ? "2" : "3")],
  [KB, gen((x, y) => ((y >> 2) & 1) ? "3" : "2")],
  [BG, gen((x, y) => (x * 7 + y * 13) % 23 === 0 ? "1" : "L")]
)

setBackground(BG)

const TRACK = map`
ga......ag
gb......bg
ga......ag
gb......bg
ga......ag
gb......bg
ga......ag
gb......bg`

/* Musica */

const T_PICK = tune`
60: E5^60,
60: B5^60,
1800`
const T_NEAR = tune`
40: G5-40`
const T_CRASH = tune`
80: C3/80 + C2-80,
80: A2/80,
160: F2/160`
const T_OIL = tune`
100: E4~100,
100: C4~100,
100: A3~100`
const T_BOOST = tune`
60: C5-60,
60: E5-60,
60: G5-60,
60: C6-60`
const T_PIT = tune`
120: G4^120,
120: G4^120,
240: C5^240`
const T_LAP = tune`
100: C5^100,
100: E5^100,
100: G5^100,
200: C6^200`
const T_OVER = tune`
200: G4~200,
200: E4~200,
200: C4~200,
400: C3~400`
const T_MUSIC = tune`
150: C3-150,
150: C3-150,
150: G3-150,
150: C3-150,
150: F3-150,
150: F3-150,
150: G3-150,
150: E3-150`


const HAZ = [R, W, T, F, O, D, X]
let state = "title", paused = false, best = 0, musicOn = true, music = null
let car, score, hp, fuel, combo, mult, lap, dist, inv, slide, boost, drs,
    safety, msg, msgT, cleanLap, pitT, hudCache

const clampX = x => Math.max(2, Math.min(7, x))
const cx = s => Math.max(0, 10 - Math.floor(s.length / 2))
const sfx = t => playTune(t)
const isCar = t => t === P || t === GHOST

function startMusic() { if (musicOn && !music) music = playTune(T_MUSIC, Infinity) }
function stopMusic() { if (music) { music.end(); music = null } }
function flash(t, n = 8) { msg = t; msgT = n; hudCache = "" }

function reset() {
  setMap(TRACK)
  addSprite(4, 6, P)
  car = getFirst(P)
  score = 0; hp = 3; fuel = 100; combo = 0; mult = 1; lap = 1; dist = 0
  inv = 0; slide = 0; boost = 0; drs = 1; safety = 0
  msg = ""; msgT = 0; cleanLap = true; pitT = 0; hudCache = ""
}


//Screens// 
function title() {
  state = "title"
  setMap(TRACK)
  addSprite(4, 6, P); addSprite(3, 2, R); addSprite(6, 3, W)
  clearText()
  addText("PIT LANE", { x: 6, y: 2, color: "3" })
  addText("PANIC", { x: 7, y: 3, color: "6" })
  addText("WASD drive", { x: 5, y: 6, color: "2" })
  addText("J DRS  K pit", { x: 4, y: 7, color: "2" })
  addText("I pause", { x: 6, y: 8, color: "2" })
  addText("L to start", { x: 5, y: 11, color: "4" })
  addText("I music:" + (musicOn ? "on" : "off"), { x: 4, y: 13, color: "7" })
  if (best) addText("BEST " + best, { x: cx("BEST " + best), y: 14, color: "6" })
}

function over(reason) {
  state = "over"
  best = Math.max(best, score)
  stopMusic(); sfx(T_OVER)
  clearText(); hudCache = ""
  const lines = [
    [reason, 4, "3"], ["SCORE " + score, 6, "2"], ["BEST " + best, 7, "6"],
    ["LAP " + lap, 8, "2"], ["L to retry", 11, "4"]
  ]
  for (const [t, y, c] of lines) addText(t, { x: cx(t), y, color: c })
}

function hud() {
  if (state !== "play" && state !== "pit") return
  const bar = "#".repeat(Math.ceil(fuel / 10))
  const key = [score, mult, hp, bar, lap, drs, msg, paused, boost > 0].join()
  if (key === hudCache) return  
  hudCache = key
  clearText()
  addText("" + score, { x: 0, y: 0, color: "2" })
  addText("x" + mult, { x: 9, y: 0, color: "6" })
  addText("HP" + hp, { x: 16, y: 0, color: hp > 1 ? "4" : "3" })
  addText("F" + bar, { x: 0, y: 15, color: fuel < 25 ? "3" : "4" })
  addText("L" + lap, { x: 13, y: 15, color: "2" })
  addText("D" + drs, { x: 17, y: 15, color: boost ? "6" : "7" })
  if (msg) addText(msg, { x: cx(msg), y: 7, color: "6" })
  if (paused) addText("PAUSED", { x: 7, y: 8, color: "2" })
}
//Gameplay Main//

function hits() {
  for (const s of getTile(car.x, car.y)) {
    const t = s.type
    if (isCar(t) || t === X) continue
    if (t === R || t === W) {
      if (inv) continue
      s.remove()
      hp--; combo = 0; mult = 1; inv = 10; cleanLap = false
      addSprite(car.x, car.y, X)
      sfx(T_CRASH)
      if (hp <= 0) return over("CRASHED OUT")
      flash("DAMAGE!", 5)
    } else if (t === T) {
      s.remove()
      combo++
      mult = Math.min(5, 1 + Math.floor(combo / 3))
      score += 10 * mult
      sfx(T_PICK)
      if (combo % 3 === 0) flash("COMBO x" + mult, 5)
    } else if (t === F) {
      s.remove()
      fuel = Math.min(100, fuel + 35); score += 5
      sfx(T_PICK); flash("FUEL +35", 4)
    } else if (t === O) {
      s.remove()
      slide = 10; combo = 0; mult = 1
      sfx(T_OIL); flash("OIL!", 5)
    } else if (t === D) {
      s.remove()
      drs = Math.min(3, drs + 1)
      sfx(T_PICK); flash("DRS +1", 4)
    }
  }
}

function spawn() {
  const lanes = [2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5)
  let i = 0
  if (Math.random() < Math.min(0.8, 0.4 + lap * 0.06))
    addSprite(lanes[i++], 0, lap > 1 && Math.random() < 0.3 ? W : R)
  if (lap > 3 && Math.random() < 0.2) addSprite(lanes[i++], 0, R)
  if (Math.random() < 0.3) {
    const r = Math.random()
    const t = fuel < 40 && r < 0.35 ? F
      : r < 0.55 ? T : r < 0.65 ? F : r < 0.92 ? O : D
    addSprite(lanes[i], 0, t)
  }
}

function tick() {
  dist++

  //Kerbing/
 const ka = getAll(KA), kb = getAll(KB)
  ka.forEach(s => s.type = KB)
  kb.forEach(s => s.type = KA)

  //SC//
  if (!(safety && dist % 2)) {
    for (const s of getAll()) {
      const t = s.type
      if (!HAZ.includes(t)) continue
      if (s.y >= 7) { s.remove(); continue }
      if (t === W && Math.random() < 0.3)
        s.x = clampX(s.x + (Math.random() < 0.5 ? -1 : 1))
      s.y++
      if ((t === R || t === W) && !inv && s.y === car.y && Math.abs(s.x - car.x) === 1) {
        score += 5 * mult; sfx(T_NEAR); flash("CLOSE!", 3)
      }
    }
    spawn()
  }

  hits(); if (state !== "play") return

  if (slide && Math.random() < 0.5) {
    car.x = clampX(car.x + (Math.random() < 0.5 ? -1 : 1))
    hits(); if (state !== "play") return
  }

  fuel -= boost ? 0.9 : 0.45
  if (fuel <= 0) { fuel = 0; return over("OUT OF FUEL") }

  score += mult * (boost ? 2 : 1)

  if (dist % 150 === 0) {
    lap++
    if (cleanLap) { score += 200; flash("CLEAN LAP +200", 8) }
    else flash("LAP " + lap, 6)
    cleanLap = true
    sfx(T_LAP)
  }

  if (!safety && lap > 1 && Math.random() < 0.005) {
    safety = 30; flash("SAFETY CAR", 8); sfx(T_OIL)
  } else if (safety && --safety === 0) flash("GREEN FLAG", 5)

  if (inv) { inv--; car.type = inv && inv % 2 ? GHOST : P }
  if (boost) boost--
  if (slide) slide--
  if (msgT && --msgT === 0) { msg = ""; hudCache = "" }

  hud()
}
//Single game loop//
function step() {
  let delay = 150
  if (state === "play" && !paused) {
    tick()
    delay = Math.max(70, 240 - (lap - 1) * 18) * (boost ? 0.6 : 1)
  } else if (state === "pit") {
    if (--pitT <= 0) { state = "play"; flash("GO GO GO", 5) }
    hud()
    delay = 200
  }
  setTimeout(step, delay)
}

//Controllability//
function move(dx, dy) {
  if (state !== "play" || paused) return
  car.x = clampX(car.x + dx)
  car.y = Math.max(3, Math.min(7, car.y + dy))
  hits(); hud()
}
onInput("a", () => move(-1, 0))
onInput("d", () => move(1, 0))
onInput("w", () => move(0, -1))
onInput("s", () => move(0, 1))

onInput("j", () => {
  if (state === "play" && !paused && drs > 0 && !boost) {
    drs--; boost = 20
    sfx(T_BOOST); flash("DRS OPEN", 5)
  }
})

onInput("k", () => {
  if (state !== "play" || paused || (hp === 3 && fuel >= 90)) return
  state = "pit"; pitT = 8
  for (const s of getAll()) if (HAZ.includes(s.type)) s.remove()
  hp = 3; fuel = 100; combo = 0; mult = 1; boost = 0; slide = 0; inv = 0
  car.type = P
  score = Math.max(0, score - 100)
  sfx(T_PIT); flash("BOX BOX -100", 8)
})

onInput("l", () => {
  if (state === "title" || state === "over") {
    reset(); state = "play"
    flash("LIGHTS OUT!", 6)
    startMusic()
  }
})

onInput("i", () => {
  if (state === "play") { paused = !paused; hudCache = ""; hud() }
  else if (state === "title") { musicOn = !musicOn; title() }
})

title()
step()



  
