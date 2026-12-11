
/*
@title: Paani Daak
@author: JayantRegar
@description: Paani Daak is a small top-down puzzle game set in a flooded town during the first monsoon rain.
@tags: ['puzzle']
@addedOn: 2026-12-11
*/
const boat = "p"
const water = "w"
const env = "e"
const house = "h"
const wall = "#"
const rock = "r"
const drain = "d"
const leaf = "l"
const rain = "n"
const ancIcon = "a"

// sprites (simple graphics)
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
  [ env, bitmap`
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
  [ ancIcon, bitmap`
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

setBackground(water)
setSolids([wall, rock])

// khali map title aur win screen ke liye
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

// 3 levels
const lv1 = map`
##########
#p..l....#
#..rr....#
#...e..n.#
#....rr..#
#.n.....h#
#........#
##########
`

const lv2 = map`
##########
#p.r..l.e#
#..r.rr..#
#.....d..#
#rr..r...#
#...nr..h#
#.l......#
##########
`

const lv3 = map`
##########
#p..d...e#
#.rr.rr..#
#..l..d..#
#..r..r..#
#d.r....h#
#.....r..#
##########
`

// game variables
let lvl = 0
let moves = 0
let dir = -1 // 0=right 1=down 2=left 3=up
let hasLetter = false
let anc = 2
let ancOn = false
let state = "title" // title, play, msg, dead, win
let msg = ""
let story = ""

function loadLvl(n) {
  lvl = n
  moves = 0
  dir = -1
  hasLetter = false
  anc = 2
  ancOn = false
  state = "play"
  msg = ""

  if (lvl == 0) {
    setMap(lv1)
    msg = "Lv1: First Rain"
  } else if (lvl == 1) {
    setMap(lv2)
    msg = "Lv2: Narrow Road"
  } else if (lvl == 2) {
    setMap(lv3)
    msg = "Lv3: Last Letter"
  }

  drawHud()
}

function getDirText() {
  if (dir == 0) return "RIGHT"
  if (dir == 1) return "DOWN"
  if (dir == 2) return "LEFT"
  if (dir == 3) return "UP"
  return "CALM"
}

function drawHud() {
  clearText()

  if (state == "title") {
    addText("PAANI DAAK", { x: 5, y: 2, color: color`6` })
    addText("3 letters. 1 boat.", { x: 1, y: 4, color: color`2` })
    addText("WASD = Move boat", { x: 2, y: 7, color: color`7` })
    addText("I = Drop anchor", { x: 2, y: 8, color: color`7` })
    addText("J = Restart level", { x: 2, y: 9, color: color`7` })
    addText("Press I to Start", { x: 2, y: 12, color: color`6` })
    return
  }

  if (state == "msg") {
    addText("Letter Delivered!", { x: 1, y: 4, color: color`6` })
    addText(story, { x: 1, y: 7, color: color`2` })
    addText("Press I for Next", { x: 2, y: 11, color: color`7` })
    return
  }

  if (state == "win") {
    addText("ALL 3 DELIVERED!", { x: 2, y: 3, color: color`6` })
    addText("The town smiled", { x: 2, y: 6, color: color`2` })
    addText("in the first rain.", { x: 1, y: 7, color: color`2` })
    addText("Thanks for playing", { x: 1, y: 10, color: color`7` })
    addText("Press J to Replay", { x: 1, y: 13, color: color`6` })
    return
  }

  // gameplay hud top wall pe
  let ltr = "NO"
  if (hasLetter == true) {
    ltr = "YES"
  }
  addText("LV:" + (lvl + 1) + "/3 LTR:" + ltr, { x: 1, y: 0, color: color`2` })

  let star = ""
  if (ancOn == true) {
    star = "*"
  }
  addText("CUR:" + getDirText() + " ANC:" + anc + star, { x: 1, y: 1, color: color`6` })

  // bottom wall pe info
  if (msg != "") {
    addText(msg, { x: 1, y: 14, color: color`2` })
  }
  addText("M:" + moves + "/4 I:Anc J:Rst", { x: 1, y: 15, color: color`7` })
}

// check wall ya rock
function isBlocked(x, y) {
  if (x < 0 || x > 9 || y < 0 || y > 7) {
    return true
  }
  let list = getTile(x, y)
  for (let i = 0; i < list.length; i++) {
    if (list[i].type == wall || list[i].type == rock) {
      return true
    }
  }
  return false
}

// check letter, drain, house
function checkTile(p) {
  let list = getTile(p.x, p.y)
  for (let i = 0; i < list.length; i++) {
    let t = list[i]

    if (t.type == env) {
      t.remove()
      hasLetter = true
      msg = "Got the letter!"
    }

    if (t.type == drain) {
      state = "dead"
      msg = "Sank! Press J"
    }

    if (t.type == house) {
      if (hasLetter == true) {
        if (lvl == 0) {
          lvl = 1
          story = "Ma waited all week"
          state = "msg"
          setMap(blankMap)
        } else if (lvl == 1) {
          lvl = 2
          story = "Old friend smiled."
          state = "msg"
          setMap(blankMap)
        } else {
          state = "win"
          setMap(blankMap)
        }
      } else {
        msg = "Get letter first!"
      }
    }
  }
}

// water push
function pushBoat(p) {
  let nx = p.x
  let ny = p.y

  if (dir == 0) {
    nx = nx + 1
    msg = "Push RIGHT!"
  } else if (dir == 1) {
    ny = ny + 1
    msg = "Push DOWN!"
  } else if (dir == 2) {
    nx = nx - 1
    msg = "Push LEFT!"
  } else if (dir == 3) {
    ny = ny - 1
    msg = "Push UP!"
  }

  if (isBlocked(nx, ny) == false) {
    p.x = nx
    p.y = ny
  } else {
    msg = "Blocked by wall!"
  }
}

// boat move karne ka function
function move(dx, dy) {
  if (state != "play") {
    return
  }

  let p = getFirst(boat)
  if (!p) return

  let nx = p.x + dx
  let ny = p.y + dy

  if (isBlocked(nx, ny) == true) {
    msg = "Cant go there"
    drawHud()
    return
  }

  p.x = nx
  p.y = ny
  moves = moves + 1
  msg = ""

  checkTile(p)
  if (state != "play") {
    drawHud()
    return
  }

  // har 4 move pe current change
  if (moves >= 4) {
    moves = 0
    dir = dir + 1
    if (dir > 3) {
      dir = 0
    }

    if (ancOn == true) {
      ancOn = false
      msg = "Anchor stopped it"
    } else {
      pushBoat(p)
      checkTile(p)
    }
  }

  drawHud()
}

// controls
onInput("w", () => {
  move(0, -1)
})

onInput("s", () => {
  move(0, 1)
})

onInput("a", () => {
  move(-1, 0)
})

onInput("d", () => {
  move(1, 0)
})

onInput("i", () => {
  if (state == "title") {
    loadLvl(0)
    return
  }
  if (state == "msg") {
    loadLvl(lvl)
    return
  }
  if (state == "play") {
    if (anc > 0 && ancOn == false) {
      anc = anc - 1
      ancOn = true
      msg = "Anchor ready!"
    } else if (ancOn == true) {
      msg = "Already anchored"
    } else {
      msg = "No anchors left"
    }
    drawHud()
  }
})

onInput("j", () => {
  if (state == "win") {
    loadLvl(0)
    return
  }
  if (state == "play" || state == "dead") {
    loadLvl(lvl)
  }
})

// start me title screen
setMap(blankMap)
drawHud()
