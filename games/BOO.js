/*
@title: Echo
@description: A time-loop puzzle. Rewind, and your past self replays your moves. Work with your echoes to escape.
@author:
@tags: ['puzzle']
@addedOn: 2026-12-21
*/

// WASD move, L wait, J rewind, K restart

const player = "p", ghost = "g", wall = "w", floor = "f", exit = "e"
const redPlate = "a", greenPlate = "b", redDoor = "A", greenDoor = "B"

setLegend(
  [player, bitmap`
................
.....000000.....
....06666660....
...0666666660...
...0660660660...
...0660660660...
...0666666660...
....06666660....
.....000000.....
....05555550....
...0555555550...
...0605555060...
.....055550.....
.....050050.....
....0000.000....
................`],
  [ghost, bitmap`
................
.....777777.....
....7......7....
...7........7...
...7..7..7..7...
...7..7..7..7...
...7........7...
...7........7...
...7........7...
...7........7...
...7........7...
...7........7...
...7........7...
...7.77..77.7...
...77..77..77...
................`],
  [redDoor, bitmap`
3333333333333333
3CCCCCCCCCCCCCC3
3C333333333333C3
3C3CCCCCCCCCC3C3
3C3C33333333C3C3
3C3C3CCCCCC3C3C3
3C3C3C3333C3C3C3
3C3C3C3003C3C3C3
3C3C3C3003C3C3C3
3C3C3C3333C3C3C3
3C3C3CCCCCC3C3C3
3C3C33333333C3C3
3C3CCCCCCCCCC3C3
3C333333333333C3
3CCCCCCCCCCCCCC3
3333333333333333`],
  [greenDoor, bitmap`
4444444444444444
4DDDDDDDDDDDDDD4
4D444444444444D4
4D4DDDDDDDDDD4D4
4D4D44444444D4D4
4D4D4DDDDDD4D4D4
4D4D4D4444D4D4D4
4D4D4D4004D4D4D4
4D4D4D4004D4D4D4
4D4D4D4444D4D4D4
4D4D4DDDDDD4D4D4
4D4D44444444D4D4
4D4DDDDDDDDDD4D4
4D444444444444D4
4DDDDDDDDDDDDDD4
4444444444444444`],
  [exit, bitmap`
................
....00000000....
...0666666660...
..066999999660..
..069966669960..
..069666666960..
..069669966960..
..069669966960..
..069669966960..
..069669966960..
..069666666960..
..069666666960..
..069666666960..
..069666666960..
..000000000000..
................`],
  [redPlate, bitmap`
................
................
................
....33333333....
...3CCCCCCCC3...
..3CCCCCCCCCC3..
..3CCC3333CCC3..
..3CCC3333CCC3..
..3CCC3333CCC3..
..3CCC3333CCC3..
..3CCCCCCCCCC3..
...3CCCCCCCC3...
....33333333....
................
................
................`],
  [greenPlate, bitmap`
................
................
................
....44444444....
...4DDDDDDDD4...
..4DDDDDDDDDD4..
..4DDD4444DDD4..
..4DDD4444DDD4..
..4DDD4444DDD4..
..4DDD4444DDD4..
..4DDDDDDDDDD4..
...4DDDDDDDD4...
....44444444....
................
................
................`],
  [wall, bitmap`
LLLLLLL0LLLLLLL0
LLLLLLL0LLLLLLL0
LLLLLLL0LLLLLLL0
0000000000000000
LLL0LLLLLLL0LLLL
LLL0LLLLLLL0LLLL
LLL0LLLLLLL0LLLL
0000000000000000
LLLLLLL0LLLLLLL0
LLLLLLL0LLLLLLL0
LLLLLLL0LLLLLLL0
0000000000000000
LLL0LLLLLLL0LLLL
LLL0LLLLLLL0LLLL
LLL0LLLLLLL0LLLL
0000000000000000`],
  [floor, bitmap`
1111111111111111
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1222222222222221
1111111111111111`]
)
setBackground(floor)

// # wall, P start, E exit, o/D red plate/door, x/F green plate/door
const levels = [
  { echoes: 1, hint: "stand on red, hit J", grid: [
    "##########",
    "#P.......#",
    "#........#",
    "#..o.....#",
    "######D###",
    "#........#",
    "#.......E#",
    "##########"] },
  { echoes: 2, hint: "two plates. L waits", grid: [
    "##########",
    "#o..#...o#",
    "#...#....#",
    "#...P....#",
    "####D#####",
    "#........#",
    "#.......E#",
    "##########"] },
  { echoes: 2, hint: "help your echo out", grid: [
    "##########",
    "#P..#....#",
    "#...#..x.#",
    "#.o.D....#",
    "#...#....#",
    "#####F####",
    "#E.......#",
    "##########"] },
  { echoes: 2, hint: "one goes ahead", grid: [
    "##########",
    "#P..F..o.#",
    "#...#....#",
    "#.x.######",
    "#........#",
    "######D###",
    "#E.......#",
    "##########"] },
  { echoes: 3, hint: "three of you", grid: [
    "##########",
    "#o..P...o#",
    "#.######.#",
    "#........#",
    "####D#####",
    "#x....#..#",
    "#.....F.E#",
    "##########"] },
  { echoes: 3, hint: "the long way round", grid: [
    "##########",
    "#x..P...x#",
    "#........#",
    "####F#####",
    "#o.......#",
    "######D###",
    "#E.......#",
    "##########"] }
]

const doors = [
  { tile: "D", plate: "o", sprite: redDoor },
  { tile: "F", plate: "x", sprite: greenDoor }
]

const openSound = tune`
60: c5~60,
60: g5~60,
1800`
const rewindSound = tune`
80: g5^80,
80: e5^80,
80: c5^80,
2320`
const winSound = tune`
100: c5-100,
100: e5-100,
100: g5-100,
100: c6-100,
2800`

let level = 0
let echoes = []
let path = []
let turn = 0
let finished = false

function find(tile) {
  const found = []
  levels[level].grid.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === tile) found.push({ x, y })
    }
  })
  return found
}

const current = () => path[path.length - 1]
const echoAt = (echo) => echo[Math.min(turn, echo.length - 1)]

function isOpen(door) {
  const bodies = [current(), ...echoes.map(echoAt)]
  return find(door.plate).every(p => bodies.some(b => b.x === p.x && b.y === p.y))
}

function startLoop() {
  path = [find("P")[0]]
  turn = 0
  draw()
}

function loadLevel() {
  const { grid } = levels[level]
  setMap(grid.map(row => ".".repeat(row.length)).join("\n"))
  const scenery = { "#": wall, E: exit, o: redPlate, x: greenPlate }
  for (const tile in scenery) {
    find(tile).forEach(p => addSprite(p.x, p.y, scenery[tile]))
  }
  echoes = []
  startLoop()
}

function draw() {
  [player, ghost, redDoor, greenDoor].forEach(type => getAll(type).forEach(s => s.remove()))
  doors.filter(door => !isOpen(door)).forEach(door => {
    find(door.tile).forEach(p => addSprite(p.x, p.y, door.sprite))
  })
  echoes.map(echoAt).forEach(p => addSprite(p.x, p.y, ghost))
  addSprite(current().x, current().y, player)

  const { echoes: limit, hint } = levels[level]
  clearText()
  addText("LV" + (level + 1) + "  echoes left:" + (limit - echoes.length), { y: 0, color: color`2` })
  addText(hint, { y: 1, color: color`6` })
  addText("J:echo L:wait K:redo", { y: 15, color: color`2` })
}

function step(dx, dy) {
  if (finished) return
  const x = current().x + dx
  const y = current().y + dy
  const tile = levels[level].grid[y][x]
  const blocker = doors.find(door => door.tile === tile)
  if (tile === "#" || (blocker && !isOpen(blocker))) return

  const usedDoors = doors.filter(door => find(door.tile).length)
  const openBefore = usedDoors.filter(isOpen).length
  path.push({ x, y })
  turn++

  if (tile === "E") return nextLevel()
  if (usedDoors.filter(isOpen).length > openBefore) playTune(openSound)
  draw()
}

function rewind() {
  if (finished || turn === 0 || echoes.length === levels[level].echoes) return
  echoes.push(path)
  playTune(rewindSound)
  startLoop()
}

function restart() {
  if (finished) level = 0
  finished = false
  loadLevel()
}

function nextLevel() {
  playTune(winSound)
  if (level < levels.length - 1) {
    level++
    loadLevel()
    return
  }
  finished = true
  setMap(".")
  clearText()
  addText("YOU ESCAPED!", { y: 5, color: color`4` })
  addText("thanks, past you", { y: 7, color: color`0` })
  addText("K: play again", { y: 10, color: color`0` })
}

onInput("w", () => step(0, -1))
onInput("a", () => step(-1, 0))
onInput("s", () => step(0, 1))
onInput("d", () => step(1, 0))
onInput("l", () => step(0, 0))
onInput("j", rewind)
onInput("k", restart)

loadLevel()
