
/*
@title: Dungeon Escape
@author: AdithyaPowerhouse15
@description: Find keys, activate levers and escape 5 dungeon levels!
@tags: ['maze', 'adventure', 'puzzle']
@addedOn: 2026-12-14
*/

const hero = "h"
const brick = "b"
const portal = "p"
const key = "k"
const gate = "g"
const lever = "l"

let currentLevel = 0
let hasKey = false
let gameWon = false
let message = ""

setLegend(
  [hero, bitmap`
    ................
    .....000000.....
    ....03333330....
    ....03033030....
    ....03333330....
    .....000000.....
    ....03333330....
    ...0333333330...
    ...03.3333.30...
    ......3333......
    .....03..30.....
    .....00..00.....
    ................
    ................
    ................
    ................`],

  [brick, bitmap`
    1111111111111111
    1222222112222221
    1222222112222221
    1111111111111111
    1111222222111122
    1111222222111122
    1111111111111111
    1222222112222221
    1222222112222221
    1111111111111111
    1111222222111122
    1111222222111122
    1111111111111111
    1222222112222221
    1222222112222221
    1111111111111111`],

  [portal, bitmap`
    ................
    ....44444444....
    ...44......44...
    ..44..4444..44..
    ..44.44..44.44..
    ..44.44..44.44..
    ..44..4444..44..
    ...44......44...
    ....44444444....
    ................
    ................
    ................
    ................
    ................
    ................
    ................`],

  [key, bitmap`
    ................
    ......3333......
    ....33333333....
    ....333..333....
    ....333..333....
    ......3333......
    .......33.......
    .......33.......
    .......33.......
    .......333333...
    .......333333...
    ................
    ................
    ................
    ................
    ................`],

  [gate, bitmap`
    1111111111111111
    1111111111111111
    11..11..11..11..
    11..11..11..11..
    1111111111111111
    1111111111111111
    11..11..11..11..
    11..11..11..11..
    1111111111111111
    1111111111111111
    11..11..11..11..
    11..11..11..11..
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111`],

  [lever, bitmap`
    ................
    ......3333......
    ......3333......
    .......33.......
    .......33.......
    .......33.......
    .......33.......
    .......33.......
    .......33.......
    .......33.......
    ...3333333333...
    ...3333333333...
    ................
    ................
    ................
    ................`]
)

// Five dungeon levels

const levels = [

  // LEVEL 1 - The Beginning
  map`
    bbbbbbbbbbbbbbbb
    bh..b.......b..b
    b.b.b.bbbbb.b.bb
    b.b...b...b...pb
    b.bbbbb.b.bbbbbb
    b.k.....b......b
    bbbbbbbbbbbbbbbb
  `,

  // LEVEL 2 - The Lost Passage
  map`
    bbbbbbbbbbbbbbbb
    bhk....b.......b
    bbbbbb.b.bbbbb.b
    b......b.....b.b
    b.bbbbbbbbbb.b.b
    b.b..........p.b
    b...bbbbbbbbbbbb
    bbbbbbbbbbbbbbbb
  `,

  // LEVEL 3 - The Lever
  map`
    bbbbbbbbbbbbbbbb
    bh..l..b.......b
    b.b.b..b.bbbbb.b
    b.b....b.....b.b
    b.bbbbbbbbbb.b.b
    b.k.........g.pb
    bbbbbbbbbbbbbbbb
  `,

  // LEVEL 4 - The Long Maze
  map`
    bbbbbbbbbbbbbbbb
    bh....b........b
    b.bbb.b.bbbbb..b
    b...b...b......b
    b.b.b.bbb.b.bb.b
    b...k.........pb
    bbbbbbbbbbbbbbbb
  `,

  // LEVEL 5 - The Final Dungeon
  map`
    bbbbbbbbbbbbbbbb
    bh....b........b
    b.b..b.bbbbb...b
    b.b..l.....b...b
    b.bbbbb...b.b..b
    b....k....g...pb
    bbbbbbbbbbbbbbbb
  `
]

setSolids([hero, brick, gate])

setMap(levels[currentLevel])

// Player movement

onInput("w", () => {
  if (!gameWon) getFirst(hero).y -= 1
})

onInput("s", () => {
  if (!gameWon) getFirst(hero).y += 1
})

onInput("a", () => {
  if (!gameWon) getFirst(hero).x -= 1
})

onInput("d", () => {
  if (!gameWon) getFirst(hero).x += 1
})

// Main game logic

afterInput(() => {

  if (gameWon) return

  message = ""

  // Collect the key

  if (tilesWith(hero, key).length > 0) {
    getFirst(key).remove()
    hasKey = true
    message = "KEY COLLECTED!"
  }

  // Activate the lever

  if (tilesWith(hero, lever).length > 0) {
    getFirst(lever).remove()

    if (getFirst(gate)) {
      getFirst(gate).remove()
    }

    message = "GATE OPENED!"
  }

  // Enter the portal

  if (tilesWith(hero, portal).length > 0) {

    if (hasKey) {

      currentLevel++

      if (currentLevel < levels.length) {

        hasKey = false
        setMap(levels[currentLevel])

        message = "LEVEL " + (currentLevel + 1)

      } else {

        clearText()

        addText("YOU WIN!", {
          y: 4,
          color: color`4`
        })

        addText("YOU ESCAPED!", {
          y: 6,
          color: color`6`
        })

        addText("5 LEVELS COMPLETED!", {
          y: 8,
          color: color`3`
        })

        gameWon = true
        return
      }

    } else {

      message = "FIND THE KEY!"

    }
  }

  // Display game information

  clearText()

  addText("LEVEL: " + (currentLevel + 1) + "/5", {
    x: 1,
    y: 1,
    color: color`4`
  })

  addText("KEY: " + (hasKey ? "YES" : "NO"), {
    x: 1,
    y: 3,
    color: color`6`
  })

  if (message != "") {
    addText(message, {
      x: 1,
      y: 12,
      color: color`3`
    })
  }

})
