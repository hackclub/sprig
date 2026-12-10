/*
@title: Dungeon Escape
@author: AdithyaPowerhouse15
@description: Escape the Dungeon through a 2-level maze!
@tags: ['maze', 'adventure']
@addedOn: 2026-12-05
*/

const hero = "h"
const brick = "b"
const portal = "p"

let currentLevel = 0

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
    ................`]
)

const levels = [
  map`
    bbbbbbbbbbbbbbbb
    bh..b.......b..b
    b.b.b.bbbbb.b.bb
    b.b...b...b...pb
    b.bbbbb.b.bbbbbb
    b.......b......b
    bbbbbbbbbbbbbbbb
  `,
  map`
    bbbbbbbbbbbbbbbb
    bh.....b.......b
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

onInput("w", () => { getFirst(hero).y -= 1 })
onInput("s", () => { getFirst(hero).y += 1 })
onInput("a", () => { getFirst(hero).x -= 1 })
onInput("d", () => { getFirst(hero).x += 1 })

afterInput(() => {
  if (tilesWith(hero, portal).length > 0) {
    currentLevel++
    if (currentLevel < levels.length) {
      setMap(levels[currentLevel])
    } else {
      addText("You Win!", { y: 4, color: color`4` })
    }
  }
})
