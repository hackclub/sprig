/*
@title: One last leaf
@author: guptasamriddhi177
@description: Play as a frog collecting leaves before a storm destroys your tiny pond.
@tags: ['puzzle']
@addedOn: 2026-12-10
*/
/*
One Last Leaf
Play as a frog collecting leaves before a storm destroys your tiny pond.
Controls: W/A/S/D
*/

const frog = "f"
const wall = "w"
const pond = "p"
const leaf = "l"
const storm = "s"

setLegend(
  [ frog, bitmap`
................
................
....333..333....
...3333333333...
..333.3333.333..
..333333333333..
..333333333333..
...3333333333...
....33333333....
..33..3333..33..
.33333333333333.
.33333333333333.
..333333333333..
...33..33..33...
...33..33..33...
................` ],
  [ wall, bitmap`
1111111111111111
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
1111111111111111` ],
  [ pond, bitmap`
................
................
......4444......
....44444444....
...4444444444...
..444444444444..
..444444444444..
..444444444444..
...4444444444...
....44444444....
......4444......
................
................
................
................
................` ],
  [ leaf, bitmap`
................
.......6........
......66........
.....666........
....6666........
.....666........
......66........
.......6........
.......6........
......66........
.....6.6........
....6...6.......
................
................
................
................` ],
  [ storm, bitmap`
................
................
...7777777777...
..777777777777..
.77777777777777.
...7777777777...
.....777777.....
....77777777....
...7777777777...
..777777777777..
.77777777777777.
................
................
................
................
................` ]
)

setBackground(pond)
setSolids([frog, wall])
setPushables({ [frog]: [] })

const level = map`
wwwwwwwwwwwwwwww
w..............w
w..l.......l...w
w..............w
w......w.......w
w......w..l....w
w..............w
w..l...........w
w.........w....w
w..............w
w....f.........w
w..............w
w...l..........w
w..............w
w..............w
wwwwwwwwwwwwwwww`

setMap(level)

let turnsLeft = 30
let gameOver = false
let stormPulse = 0

function showStatus() {
  clearText()
  if (gameOver) return

  const remaining = getAll(leaf).length
  addText(`LEAVES: ${remaining}`, {
    x: 1,
    y: 0,
    color: color`3`
  })
  addText(`STORM: ${turnsLeft}`, {
    x: 10,
    y: 0,
    color: turnsLeft <= 8 ? color`2` : color`3`
  })
}

function collectLeaf() {
  const player = getFirst(frog)
  if (!player) return

  const leavesOnPlayer = getTile(player.x, player.y)
    .filter(sprite => sprite.type === leaf)

  leavesOnPlayer.forEach(sprite => sprite.remove())
}

function lose() {
  gameOver = true
  const player = getFirst(frog)
  if (player) player.remove()

  addSprite(8, 7, storm)
  clearText()
  addText("THE STORM ARRIVED!", {
    x: 2,
    y: 5,
    color: color`2`
  })
  addText("PRESS I TO RESTART", {
    x: 2,
    y: 8,
    color: color`3`
  })
}

function win() {
  gameOver = true
  clearText()
  addText("POND SAVED!", {
    x: 4,
    y: 6,
    color: color`6`
  })
  addText("THE FROG IS SAFE", {
    x: 2,
    y: 8,
    color: color`3`
  })
}

function restart() {
  setMap(level)
  turnsLeft = 30
  gameOver = false
  stormPulse = 0
  showStatus()
}

function takeTurn() {
  if (gameOver) return

  collectLeaf()

  if (getAll(leaf).length === 0) {
    win()
    return
  }

  turnsLeft -= 1
  stormPulse += 1

  // A small warning marker appears as the storm gets closer.
  if (turnsLeft <= 10 && stormPulse % 3 === 0) {
    const x = 2 + ((stormPulse * 3) % 12)
    const y = 2 + ((stormPulse * 5) % 11)
    if (getTile(x, y).length === 0) addSprite(x, y, storm)
  }

  if (turnsLeft <= 0) {
    lose()
    return
  }

  showStatus()
}

onInput("w", () => {
  if (!gameOver) getFirst(frog).y -= 1
  takeTurn()
})

onInput("a", () => {
  if (!gameOver) getFirst(frog).x -= 1
  takeTurn()
})

onInput("s", () => {
  if (!gameOver) getFirst(frog).y += 1
  takeTurn()
})

onInput("d", () => {
  if (!gameOver) getFirst(frog).x += 1
  takeTurn()
})

onInput("i", () => {
  restart()
})

showStatus()
