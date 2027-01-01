/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Kiwi
@description: Be a good kiwi and shoot UFOs away (click I to shoot and be under UFOs)
@author: PhasedGapple
@tags: ['shooter']
@addedOn: 2026-12-13
*/
function repeat() {
  const player = "p"
  let deadsession = false
setLegend(
  [ player, bitmap`
................
................
................
................
................
.......4444.....
......44..44....
......4....4....
......4....4....
.....44....4....
....44.....4....
....4......4....
....44....44....
.....44...4.....
.....444444.....
................` ],
  [ "u", bitmap`
................
................
................
................
................
......5555......
.....511115.....
.....511115.....
.....511115.....
.....511115.....
.....511115.....
.....511115.....
....55555555....
....51111115....
...5555555555...
................`],
  [ "d", bitmap`
................
.0.0............
.0.0..0..0.0....
..0..0.0.0.0....
..0...0...00....
................
................
.3...3..........
.3...3..3..3.3..
.3.3.3.3.3.33.3.
..3.3...3..3..3.
................
4444444444444444
5555555555555555
DDDDDDDDDDDDDDDD
7777777777777777`],
  [ "1", bitmap``],
  [ "2", bitmap``],
  [ "3", bitmap``]
)

setSolids([])

const firstRow = [".", ".", ".", ".", ".", "."]
let a1solve1 = 0
let a1solved1 = true
let a1solve2 = 0
let a1solved2 = true
for (let i = 0; i < 2; i++) {
  let random
  do {
    random = Math.floor(Math.random() * 6)
  } while (firstRow[random] === "u")
  if (a1solved1)
    {
      a1solve1 = random
      a1solved1 = false
    }
    else if (a1solved2)
    {
      a1solve2 = random
      a1solved2 = false
    }
  firstRow[random] = "u"
}
const a2Row = [".", ".", ".", ".", ".", "."]

let a2solve1 = 0
let a2solved1 = true
let a2solve2 = 0
let a2solved2 = true
for (let i = 0; i < 2; i++) {
  let random
  do {
    random = Math.floor(Math.random() * 6)
  } while (a2Row[random] === "u")
  if (a2solved1)
    {
      a2solve1 = random
      a2solved1 = false
    }
    else if (a2solved2)
    {
      a2solve2 = random
      a2solved2 = false
    }
  a2Row[random] = "u"
}
let a3Row = [".", ".", ".", ".", ".", "."]
let a3solve1 = 0
let a3solved1 = true
let a3solve2 = 0
let a3solved2 = true
for (let i = 0; i < 2; i++) {
  let random
  do {
    random = Math.floor(Math.random() * 6)
  } while (a3Row[random] === "u")

  if (a3solved1)
    {
      a3solve1 = random
      a3solved1 = false
    }
    else if (a3solved2)
    {
      a3solve2 = random
      a3solved2 = false
    }
  
  a3Row[random] = "u"
}
let a4Row = [".", ".", ".", ".", ".", "."]
let a4solve1 = 0
let a4solved1 = true
let a4solve2 = 0
let a4solved2 = true
for (let i = 0; i < 2; i++) {
  let random
  do {
    random = Math.floor(Math.random() * 6)
  } while (a4Row[random] === "u")
  if (a4solved1)
    {
      a4solve1 = random
      a4solved1 = false
    }
    else if (a4solved2)
    {
      a4solve2 = random
      a4solved2 = false
    }
  a4Row[random] = "u";
}
let a5Row = [".", ".", ".", ".", ".", "."]
let a5solve1 = 0
let a5solved1 = true
let a5solve2 = 0
let a5solved2 = true
for (let i = 0; i < 2; i++) {
  let random
  do {
    random = Math.floor(Math.random() * 6)
  } while (a5Row[random] === "u")
  if (a5solved1)
    {
      a5solve1 = random
      a5solved1 = false
    }
    else if (a5solved2)
    {
      a5solve2 = random
      a5solved2 = false
    }
  a5Row[random] = "u"
}

function fillRow(row) {
  row.fill(".")
  let placed = 0
  while (placed < 2) {
    const r = Math.floor(Math.random() * 6)
    if (row[r] === ".") {
      row[r] = "u"
      placed++
    }
  }
}

function createLevel(row) {
  const x = getFirst(player)?.x ?? 0
  return map`
${row.join("")}
......
${".".repeat(x)}p${".".repeat(5 - x)}`
}
let level = 0
let canShoot = true
const levels = [
  createLevel(firstRow),
  createLevel(a2Row),
  createLevel(a3Row),
  createLevel(a4Row),
  createLevel(a5Row)
]

setMap(createLevel(firstRow))
let moveDirection = 1

setInterval(() => {
  if (deadsession || level >= 5) return

  const rows = [firstRow, a2Row, a3Row, a4Row, a5Row]
  const row = rows[level]

  const positions = []
  for (let i = 0; i < 6; i++) {
    if (row[i] === "u") positions.push(i)
  }

  positions.sort(() => Math.random() - 0.5)

  for (const i of positions) {
    const directions = [-1, 1]
    if (Math.random() < 0.5) directions.reverse()

    for (const direction of directions) {
      const next = i + direction

      if (next >= 0 && next < 6 && row[next] === ".") {
        row[next] = "u"
        row[i] = "."
        break
      }
    }
  }

  setMap(createLevel(row))
}, 1000)
setPushables({
  [ player ]: []
})

onInput("a", () => {
  if (deadsession) return
  const p = getFirst(player)
  if (p.x > 0) p.x--
})

onInput("d", () => {
  if (deadsession) return
  const p = getFirst(player)
  if (p.x < 5) p.x++
})

onInput("i", () => {
  if (deadsession || !canShoot) return
  canShoot = false
  setTimeout(() => {
    canShoot = true
  }, 500)

  const rows = [firstRow, a2Row, a3Row, a4Row, a5Row]
  const row = rows[level]
  const x = getFirst(player).x

  if (row[x] !== "u") return
  row[x] = "."

  if (!row.includes("u")) {
    level++
    if (level >= rows.length) {
      rows.forEach(fillRow)
      level = 0
    }
  }
  setMap(createLevel(rows[level]))
})}
repeat()
