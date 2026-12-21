/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Climb-a-thing?
@author: chahatesh
@description: So essentially you have a few platforms, you gotta jump onto them and make it to the end of the game.
@tags: ['platformer', 'puzzle']
@addedOn: 2026-11-20
*/

const player = "p"
const blocks = "b"
const blockd = "q"
const win = "w"
const changeint = 10000

setLegend(
  [ player, bitmap`
.......00.......
......0..0......
.....0....0.....
.....0....0.....
.....0....0.....
......0..0......
.......00.......
.......00.......
.....000000.....
....00.00.00....
....0..00..0....
....0..00..0....
......0..0......
.....0....0.....
.....0....0.....
.....0....0.....` ],
  [ blocks, bitmap`
7777777777777777
7577777777775777
7777577777777777
7777777577757577
5755757557577575
5777777757757555
7757557575757755
5555575555755555
5575557557555575
5755755755555755
5555555755755555
5555555555555555
5557555557555555
5555555555555555
5555555555555555
5555555555555555` ],
[ blockd, bitmap`
0000000000000000
0000000000000000
03....33......30
0.3..3333....3.0
0.333...33.33..0
0..3.....333...0
0.3333...33....0
0.3...3.33.33..0
03.....33...3.30
0333.33.3...3330
0..333...3..3330
0..333...333...0
033...3..33....0
03.....333.3...0
03.....33...3330
0000000000000000` ],
  [ win, bitmap`
4444444444444444
................
4444444444444444
................
4444444444444444
................
4444444444444444
................
4444444444444444
................
4444444444444444
................
4444444444444444
................
4444444444444444
................` ],
)

setSolids([player, blocks, blockd])


let level = 0
const levels = [
  map`
..........
.w........
.b........
.bqq..bb..
..........
.bbbb.....
..........
.....bbbb.
.p........
bbbbbbbbbb`,
  map`
..........
..........
....qw....
...qqqq...
.....b....
bbb..bbbb.
.....b....
...bbb...b
.p...b....
bbbbbbbbbb`,
  map`
..........
..p...qq..
bbbb...b..
...b...b..
...b...b..
...b...b..
...b...b..
...b...b..
...b...bww
...b...bbb`
]


let blinkVisible = true
let blinkSpots = []
let jumpRemaining = 0
let gameWon = false

function loadLevel() {
  setMap(levels[level])
  blinkSpots = getAll(blockd).map(s => ({
    x: s.x,
    y: s.y
  }))
  blinkVisible = true
  jumpRemaining = 0
  gameWon = false
  clearText()
}

function isSolid(x, y) {
  if (x < 0 || x >= width() || y < 0 || y >= height()) {
    return true
  }

  return getTile(x, y).some(s =>
    s.type === blocks || s.type === blockd
  )
}

function toggleBlinkBlocks() {
  if (gameWon) return

  blinkVisible = !blinkVisible

  if (!blinkVisible) {
    for (const s of getAll(blockd)) {
      s.remove()
    }
  } else {
    const p = getFirst(player)

    for (const spot of blinkSpots) {
      if (p && p.x === spot.x && p.y === spot.y) {
        continue
      }

      addSprite(spot.x, spot.y, blockd)
    }
  }
}

function checkWin() {
  if (gameWon) return

  if (tilesWith(win, player).length > 0) {
    if (level + 1 < levels.length) {
      level++
      loadLevel()
    } else {
      gameWon = true
      addText("You win!", {
        y: 4,
        color: color`3`
      })
    }
  }
}

onInput("a", () => {
  if (gameWon) return
  const p = getFirst(player)

  if (p && !isSolid(p.x - 1, p.y)) {
    p.x -= 1
  }
})

onInput("d", () => {
  if (gameWon) return
  const p = getFirst(player)

  if (p && !isSolid(p.x + 1, p.y)) {
    p.x += 1
  }
})

onInput("w", () => {
  if (gameWon) return
  const p = getFirst(player)

  if (p && jumpRemaining === 0 &&
      isSolid(p.x, p.y + 1)) {
    jumpRemaining = 3
  }
})

onInput("s", () => {
  if (gameWon) return
  const p = getFirst(player)

  jumpRemaining = 0

  if (p && !isSolid(p.x, p.y + 1)) {
    p.y += 1
  }
})

onInput("i", () => {
  loadLevel()
})

afterInput(() => {
  checkWin()
})

setInterval(() => {
  if (gameWon) return

  const p = getFirst(player)
  if (!p) return

  if (jumpRemaining > 0) {
    if (!isSolid(p.x, p.y - 1)) {
      p.y -= 1
      jumpRemaining--
    } else {
      jumpRemaining = 0
    }
  } else {
    if (!isSolid(p.x, p.y + 1)) {
      p.y += 1
    }
  }

  checkWin()
}, 180)

setInterval(() => {
  toggleBlinkBlocks()
}, changeint)

loadLevel()

  getFirst(player).y += 1
})
