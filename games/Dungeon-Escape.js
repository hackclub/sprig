
/*
@title: Dungeon Escape
@author: AdithyaPowerhouse15
@description: Escape the Dungeon through a 2-level maze!
@tags: ['maze', 'adventure']
@addedOn: 2026-12-11
*/

const hero = "h"
const brick = "b"
const portal = "p"
const key = "k"

let currentLevel = 0
let hasKey = false
let gameWon = false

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
    ................`]
)

const levels = [
  map`
    bbbbbbbbbbbbbbbb
    bh..b.......b..b
    b.b.b.bbbbb.b.bb
    b.b...b...b...pb
    b.bbbbb.b.bbbbbb
    b.k.....b......b
    bbbbbbbbbbbbbbbb
  `,
  map`
    bbbbbbbbbbbbbbbb
    bhk....b.......b
    bbbbbb.b.bbbbb.b
    b......b.....b.b
    b.bbbbbbbbbb.b.b
    b.b..........p.b
    b...bbbbbbbbbbbb
    bbbbbbbbbbbbbbbb
  `
]

setSolids([hero, brick])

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

// Check for keys and portals

afterInput(() => {

  if (gameWon) return

  // Collect the key

  if (tilesWith(hero, key).length > 0) {
    getFirst(key).remove()
    hasKey = true

    clearText()
    addText("KEY COLLECTED!", {
      y: 5,
      color: color`6`
    })
  }

  // Enter the portal

  if (tilesWith(hero, portal).length > 0) {

    if (hasKey) {

      currentLevel++

      if (currentLevel < levels.length) {

        hasKey = false
        setMap(levels[currentLevel])

        clearText()
        addText("LEVEL 2!", {
          y: 5,
          color: color`4`
        })

      } else {

        gameWon = true
        clearText()

        addText("YOU WIN!", {
          y: 4,
          color: color`4`
        })

        addText("You escaped!", {
          y: 6,
          color: color`6`
        })
      }

    } else {

      clearText()

      addText("FIND THE KEY!", {
        y: 5,
        color: color`3`
      })

    }
  }

})
