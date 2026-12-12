/*
@title: Paani Daak
@description: Sail a tiny boat through monsoon currents to deliver letters across 8 flooded town levels. Collect multiple letters, avoid drains, use lilypads as safe spots against 4-move water pushes, brace against rain gusts, and find extra anchors!
@author: JayantRegar
@tags: ['puzzle', 'strategy']
@addedOn: 2026-12-11
*/

// PAANI DAAK - simple sprig game

const boat = "p"
const water = "w"
const letter = "e"
const house = "h"
const wall = "#"
const rock = "r"
const drain = "d"
const leaf = "l"
const rain = "n"
const anchorItem = "a"

// sprites (boat pehle hai taaki baaki tiles ke upar dikhe)
setLegend(
  [ boat, bitmap`
................
................
.......22.......
......2222......
.....221122.....
....22122122....
...2212222122...
..222222222222..
.22222222222222.
..111111111111..
...1111111111...
....11111111....
...7777777777...
................
................
................
` ],
  [ water, bitmap`
5555555555555555
5555555555555555
5577755555555555
5555555555555555
5555555555555555
5555555557775555
5555555555555555
5555555555555555
5555555555555555
5555777555555555
5555555555555555
5555555555555555
5555555555557755
5555555555555555
5555555555555555
5555555555555555
` ],
  [ letter, bitmap`
................
................
................
..222222222222..
..202222222202..
..220222222022..
..222022220222..
..222203302222..
..222223322222..
..222222222222..
..222222222222..
..222222222222..
..111111111111..
................
................
................
` ],
  [ house, bitmap`
................
.......33.......
......3333......
.....333333.....
....33333333....
...3333333333...
..333333333333..
..CCCCCCCCCCCC..
..CC666CC666CC..
..CC666CC666CC..
..CCCCCCCCCCCC..
..CCCCC00CCCCC..
..CCCCC00CCCCC..
..CCCCC00CCCCC..
..CCCCCCCCCCCC..
................
` ],
  [ wall, bitmap`
0000000000000000
0LLLLLL0LLLLLLL0
0LLLLLL0LLLLLLL0
0000000000000000
0LLL0LLLLLL0LLL0
0LLL0LLLLLL0LLL0
0000000000000000
0LLLLLL0LLLLLLL0
0LLLLLL0LLLLLLL0
0000000000000000
0LLL0LLLLLL0LLL0
0LLL0LLLLLL0LLL0
0000000000000000
0LLLLLL0LLLLLLL0
0LLLLLL0LLLLLLL0
0000000000000000
` ],
  [ rock, bitmap`
................
................
.....11111......
....1111111.....
...1111L1111....
..11111L11111...
..111LLL11111...
..11LLLLL1111...
..1LLLLLL1111...
..LLLLLLLLLLL...
...LLLLLLLLL....
....LLLLLLL.....
.....00000......
................
................
................
` ],
  [ drain, bitmap`
................
................
...LLLLLLLLLL...
..L00L0000L00L..
..L00L0000L00L..
..L00L0000L00L..
..L00L0000L00L..
..L00L0000L00L..
..L00L0000L00L..
..L00L0000L00L..
..L00L0000L00L..
..L00L0000L00L..
...LLLLLLLLLL...
................
................
................
` ],
  [ leaf, bitmap`
................
................
................
................
......444.......
.....44444......
....4444444.....
....444444......
.....4444.......
......44........
.......4........
................
................
................
................
................
` ],
  [ rain, bitmap`
................
................
.....7..........
....7...........
................
...........7....
..........7.....
................
................
...7............
..7.............
................
..........7.....
.........7......
................
................
` ],
  [ anchorItem, bitmap`
................
.......11.......
......1..1......
.......11.......
.......11.......
....11111111....
.......11.......
.......11.......
...1...11...1...
...1...11...1...
....1..11..1....
.....111111.....
.......11.......
................
................
................
` ]
)

// sound effects
const letterSound = tune`
90: E5~90,
90: G5~90,
90: B5~90`

const anchorSound = tune`
90: G4^90,
90: D4^90`

const pushSound = tune`
80: C4~80,
80: E4~80`

const deadSound = tune`
120: G4/120,
120: E4/120,
120: C4/120`

const clearSound = tune`
100: C4~100,
100: E4~100,
100: G4~100,
100: C5~100`

const winSound = tune`
110: C4~110,
110: E4~110,
110: G4~110,
110: C5~110,
110: E5~110,
110: G5~110,
110: E5~110,
110: C5~110`

setBackground(water)
setSolids([wall, rock])

// khali map title, msg, dead aur win screen ke liye
const blankMap = map`
..........
..........
..........
..........
..........
..........
..........
..........
`

// 8 levels (easy se hard)
const level1Map = map`
##########
#p.......#
#..rr.d..#
#...e....#
#....rr..#
#.d.....h#
#........#
##########
`

const level2Map = map`
##########
#p.......#
#..dddddd#
#...l...e#
#..dddddd#
#e.r.....#
#.....d.h#
##########
`

const level3Map = map`
##########
#p..n....#
#.dddddd.#
#..l...er#
#.dddddd.#
#e..n.l..#
#.d.....h#
##########
`

const level4Map = map`
##########
#p.d..n.a#
#..d.dddd#
#..dl...e#
#.ed.dddd#
#..d.l...#
#.......h#
##########
`

const level5Map = map`
##########
#p.dddd.e#
#..l.n...#
#.ddddddd#
#e....a..#
#ddddddd.#
#e..l...h#
##########
`

const level6Map = map`
##########
#p.dddddd#
#....l..a#
#..dddddd#
#e......e#
#.ddddddd#
#e..n...h#
##########
`

const level7Map = map`
##########
#p..n.l.a#
#..dddddd#
#e......e#
#..dddddd#
#..n....e#
#h.rrdddd#
##########
`

const level8Map = map`
##########
#a..n.l.p#
#dddddd..#
#ea.....e#
#dddddd..#
#e....n..#
#dddddd.h#
##########
`

const levels = [
  { map: level1Map, name: "Lv1: First Rain", startAnchors: 2, story: "Ma waited all week" },
  { map: level2Map, name: "Lv2: Lily Bridge", startAnchors: 2, story: "Old friend smiled." },
  { map: level3Map, name: "Lv3: Monsoon Gust", startAnchors: 2, story: "Teacher read aloud" },
  { map: level4Map, name: "Lv4: Twin Channels", startAnchors: 1, story: "Dadi blessed you." },
  { map: level5Map, name: "Lv5: 3 Postcards", startAnchors: 1, story: "Baker shared chai!" },
  { map: level6Map, name: "Lv6: Anchorless", startAnchors: 0, story: "Doctor felt relief" },
  { map: level7Map, name: "Lv7: Whirlpool", startAnchors: 1, story: "Kids cheered loud!" },
  { map: level8Map, name: "Lv8: Last Daak", startAnchors: 0, story: "Postmaster bowed!" }
]

// game variables
let currentLevel = 0
let cycleMoves = 0
let levelStartMoves = 0
let totalMoves = 0
let bestMoves = 0
let currentDirection = -1 // 0=right 1=down 2=left 3=up
let totalLetters = 0
let anchorsLeft = 2
let anchorActive = false
let gameState = "title" // title, play, message, dead, win
let statusMessage = ""
let deliveryStory = ""

function loadLevel(levelIndex) {
  currentLevel = levelIndex
  cycleMoves = 0
  // retry pe failed moves na jode isliye
  totalMoves = levelStartMoves
  currentDirection = -1
  anchorsLeft = levels[currentLevel].startAnchors
  anchorActive = false
  gameState = "play"
  statusMessage = levels[currentLevel].name

  setMap(levels[currentLevel].map)
  totalLetters = getAll(letter).length
  drawScreen()
}

function startNewGame() {
  levelStartMoves = 0
  totalMoves = 0
  loadLevel(0)
}

function getDirectionName() {
  if (currentDirection === 0) return "RIGHT"
  if (currentDirection === 1) return "DOWN"
  if (currentDirection === 2) return "LEFT"
  if (currentDirection === 3) return "UP"
  return "CALM"
}

function drawTitleScreen() {
  addText("PAANI DAAK", { x: 5, y: 1, color: color`6` })
  addText("8 levels. 1 boat.", { x: 1, y: 3, color: color`2` })
  addText("WASD = Move boat", { x: 1, y: 5, color: color`7` })
  addText("I = Drop anchor", { x: 1, y: 6, color: color`7` })
  addText("J = Restart level", { x: 1, y: 7, color: color`7` })
  addText("Leaf: Safe spot", { x: 1, y: 9, color: color`4` })
  addText("Rain: +1 move gust", { x: 1, y: 10, color: color`7` })
  addText("Anchor: +1 anchor", { x: 1, y: 11, color: color`2` })
  addText("Press I to Start", { x: 2, y: 13, color: color`6` })
}

function drawMessageScreen() {
  addText("Letter Delivered!", { x: 1, y: 2, color: color`6` })
  addText("Level " + (currentLevel + 1) + "/" + levels.length, { x: 5, y: 4, color: color`7` })
  addText(deliveryStory, { y: 7, color: color`2` })
  addText("Moves: " + totalMoves, { y: 10, color: color`4` })
  addText("Press I for Next", { x: 2, y: 13, color: color`6` })
}

function drawDeadScreen() {
  addText("BOAT SANK!", { x: 5, y: 3, color: color`3` })
  addText("Level " + (currentLevel + 1) + "/" + levels.length, { x: 5, y: 6, color: color`2` })
  addText("Pulled into drain.", { x: 1, y: 8, color: color`7` })
  addText("Press J to Retry", { x: 2, y: 12, color: color`6` })
}

function drawWinScreen() {
  addText("ALL " + levels.length + " DELIVERED!", { x: 2, y: 2, color: color`6` })
  addText("The town smiled", { x: 2, y: 5, color: color`2` })
  addText("in the first rain.", { x: 1, y: 6, color: color`2` })
  addText("Moves: " + totalMoves, { y: 9, color: color`4` })
  addText("Best: " + bestMoves, { y: 10, color: color`7` })
  addText("Press J to Replay", { x: 1, y: 13, color: color`6` })
}

function drawGameplayHud() {
  let lettersLeft = getAll(letter).length
  let lettersGot = totalLetters - lettersLeft
  addText("LV:" + (currentLevel + 1) + "/" + levels.length + " LTR:" + lettersGot + "/" + totalLetters, { x: 1, y: 0, color: color`2` })

  let anchorStar = ""
  if (anchorActive) {
    anchorStar = "*"
  }
  addText("CUR:" + getDirectionName() + " ANC:" + anchorsLeft + anchorStar, { x: 1, y: 1, color: color`6` })

  if (statusMessage !== "") {
    addText(statusMessage, { x: 1, y: 14, color: color`2` })
  }
  addText("M:" + cycleMoves + "/4 I:Anc J:Rst", { x: 1, y: 15, color: color`7` })
}

function drawScreen() {
  clearText()

  if (gameState === "title") {
    drawTitleScreen()
  } else if (gameState === "message") {
    drawMessageScreen()
  } else if (gameState === "dead") {
    drawDeadScreen()
  } else if (gameState === "win") {
    drawWinScreen()
  } else {
    drawGameplayHud()
  }
}

function tileHasSprite(x, y, spriteType) {
  let spritesHere = getTile(x, y)
  for (let i = 0; i < spritesHere.length; i++) {
    if (spritesHere[i].type === spriteType) {
      return true
    }
  }
  return false
}

// check wall ya rock
function isBlocked(x, y) {
  if (x < 0 || x >= width() || y < 0 || y >= height()) {
    return true
  }
  if (tileHasSprite(x, y, wall) || tileHasSprite(x, y, rock)) {
    return true
  }
  return false
}

function finishCurrentLevel() {
  levelStartMoves = totalMoves
  deliveryStory = levels[currentLevel].story

  if (currentLevel === levels.length - 1) {
    if (bestMoves === 0 || totalMoves < bestMoves) {
      bestMoves = totalMoves
    }
  }

  gameState = "message"
  playTune(clearSound)
  setMap(blankMap)
}

// letter, anchor, rain, leaf, drain aur house check
function handleTileEffects(player, wasPushed) {
  let spritesHere = getTile(player.x, player.y)

  for (let i = 0; i < spritesHere.length; i++) {
    let tile = spritesHere[i]

    if (tile.type === letter) {
      tile.remove()
      playTune(letterSound)
      let lettersLeft = getAll(letter).length
      if (lettersLeft === 0) {
        statusMessage = "All got! Go house!"
      } else {
        statusMessage = "Got it! " + lettersLeft + " left"
      }
    }

    if (tile.type === anchorItem) {
      tile.remove()
      anchorsLeft = anchorsLeft + 1
      playTune(letterSound)
      statusMessage = "+1 Anchor! (" + anchorsLeft + ")"
    }

    if (tile.type === rain) {
      cycleMoves = cycleMoves + 1
      if (wasPushed) {
        statusMessage = "Push + Rain! +1M"
      } else {
        statusMessage = "Rain gust! +1 move"
      }
    }

    if (tile.type === leaf && !wasPushed && cycleMoves < 4) {
      statusMessage = "Safe on lilypad!"
    }

    if (tile.type === drain) {
      gameState = "dead"
      playTune(deadSound)
      setMap(blankMap)
      return
    }

    if (tile.type === house) {
      let lettersLeft = getAll(letter).length
      if (lettersLeft === 0) {
        finishCurrentLevel()
        return
      } else if (lettersLeft === 1) {
        statusMessage = "1 letter left!"
      } else {
        statusMessage = lettersLeft + " letters left!"
      }
    }
  }
}

// water push
function pushBoatWithCurrent(player) {
  let targetX = player.x
  let targetY = player.y

  if (currentDirection === 0) {
    targetX = targetX + 1
    statusMessage = "Push RIGHT!"
  } else if (currentDirection === 1) {
    targetY = targetY + 1
    statusMessage = "Push DOWN!"
  } else if (currentDirection === 2) {
    targetX = targetX - 1
    statusMessage = "Push LEFT!"
  } else if (currentDirection === 3) {
    targetY = targetY - 1
    statusMessage = "Push UP!"
  }

  if (!isBlocked(targetX, targetY)) {
    player.x = targetX
    player.y = targetY
    return true
  } else {
    statusMessage = "Blocked by wall!"
    return false
  }
}

// har 4 move pe current change
function applyWaterCurrent(player) {
  cycleMoves = 0
  currentDirection = currentDirection + 1
  if (currentDirection > 3) {
    currentDirection = 0
  }

  if (tileHasSprite(player.x, player.y, leaf)) {
    statusMessage = "Lilypad held boat!"
  } else if (anchorActive) {
    anchorActive = false
    statusMessage = "Anchor stopped it"
  } else {
    let didPush = pushBoatWithCurrent(player)
    if (didPush) {
      handleTileEffects(player, true)
      if (gameState === "play") {
        playTune(pushSound)
      }
    }
  }
}

// boat move karne ka function
function moveBoat(stepX, stepY) {
  if (gameState !== "play") {
    return
  }

  let player = getFirst(boat)
  if (!player) return

  let targetX = player.x + stepX
  let targetY = player.y + stepY

  if (isBlocked(targetX, targetY)) {
    statusMessage = "Cant go there"
    drawScreen()
    return
  }

  player.x = targetX
  player.y = targetY
  cycleMoves = cycleMoves + 1
  totalMoves = totalMoves + 1
  statusMessage = ""

  handleTileEffects(player, false)
  if (gameState !== "play") {
    drawScreen()
    return
  }

  if (cycleMoves >= 4) {
    applyWaterCurrent(player)
  }

  drawScreen()
}

// controls
onInput("w", () => {
  moveBoat(0, -1)
})

onInput("s", () => {
  moveBoat(0, 1)
})

onInput("a", () => {
  moveBoat(-1, 0)
})

onInput("d", () => {
  moveBoat(1, 0)
})

onInput("i", () => {
  if (gameState === "title") {
    startNewGame()
    return
  }

  if (gameState === "message") {
    if (currentLevel + 1 >= levels.length) {
      gameState = "win"
      playTune(winSound)
      setMap(blankMap)
      drawScreen()
    } else {
      loadLevel(currentLevel + 1)
    }
    return
  }

  if (gameState === "play") {
    if (anchorsLeft > 0 && !anchorActive) {
      anchorsLeft = anchorsLeft - 1
      anchorActive = true
      playTune(anchorSound)
      statusMessage = "Anchor ready!"
    } else if (anchorActive) {
      statusMessage = "Already anchored"
    } else {
      statusMessage = "No anchors left"
    }
    drawScreen()
  }
})

onInput("j", () => {
  if (gameState === "win") {
    startNewGame()
    return
  }

  if (gameState === "play" || gameState === "dead") {
    loadLevel(currentLevel)
  }
})

// start me title screen
setMap(blankMap)
drawScreen()