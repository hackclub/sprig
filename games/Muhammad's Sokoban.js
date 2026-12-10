/*
@title: Muhammad's Sokoban
@description: A simple sokoban game
@author: Muhammad Ouedraogo, aka Muhammad523
@tags: ['strategy', 'puzzle']
@addedOn: 2025-12-10 yyy-mm-dd
*/

const player = "p",
  box = "b",
  dot = "d",
  wall = "w",
  background = 's',
  b2 = 'l'
const sound_track = tune `
250: E5~250,
250: G5~250,
250: A5^250,
250: G5^250,
250: E5~250,
250: D5~250,
250: C5~250,
250: D5-250,
250: E5-250,
250: G5/250,
250: E5/250,
250: D5^250,
250: C5^250,
250: C5~250,
250: E5~250,
250: G5^250,
250: A5^250,
250: B5^250,
250: A5-250,
250: G5-250,
250: E5~250,
250: D5/250,
250: E5/250,
250: G5-250,
250: E5-250,
250: D5~250,
250: C5~250,
250: C5~250,
1000`
const playback = playTune(sound_track, Infinity)



setLegend(
  [player, bitmap`
......00000.....
......00000.....
.......0........
......777.......
.....7.7.7......
....7..7..7.....
....7..7..7.....
....6..7..6.....
.......7........
......000.......
......0.0.......
......0.0.......
......0.0.......
......0.0.......
......0.0.......
......0.0.......`],
  [box, bitmap`
0000000000000000
0666666666666660
0666666666666660
0660000000000660
0660609999060660
0660060990660660
0660906006600660
0660990666090660
0660990660990660
0660906606090660
0660066090600660
0660660999060660
0660000000000660
0666666666666660
0666666666666660
0000000000000000`],
  [dot, bitmap`
................
................
................
................
................
................
......1111......
......1111......
......1111......
......1111......
................
................
................
................
................
................`],
  [wall, bitmap`
0000000000000000
0333333303333333
0333333303333333
0333333303333333
0000000000000000
3333033333330333
3333033333330333
3333033333330333
0000000000000000
0333333303333333
0333333303333333
0333333303333333
0000000000000000
3333033333330333
3333033333330333
3333033333330333`],
  [background, bitmap `
9393939393939393
3939393939393939
9393939393939393
3939393939393939
9393939393939393
3939393939393939
9393939393939393
3939393939393939
9393939393939393
3939393939393939
9393939393939393
3939393939393939
9393939393939393
3939393939393939
9393939393939393
3939393939393939`],
[b2, bitmap `
7.75757575757575
.757575757575757
7575757575757575
5757575757575757
7575757575757575
5757575757575757
7575757575757575
5757575757575757
7575757575757575
5757575757575757
7575757575757575
5757575757575757
7575757575757575
5757575757575757
7575757575757575
5757575757575757`]
)


//setBackground(background)
setSolids([player, box, wall])

// number of boxes in each level
const levelBoxes = [0, 3, 3, 6, 4, 4, 4, 6, 3, 3, 6, 4, 3] // On level 0, there are no boxes and you move on to the next by pressing 'j'

let level = 0

if (level == 0) {
  addText("Welcome!", { y: 4, color: color`0` })
  addText("Use WASD to move,", { y: 6, color: color`0` })
  addText("K to reset a level", { y: 7, color: color`0` })
  addText("Press j to contiue..", { y: 10, color: color`0` })
}
const levels = [
  map `
..............
..............
..............
..............
..............
..............
..............
..............
..............
..............
..............`,
  map`
wwwww....
w...dwwww
w...b..dw
wp..b...w
w...b..dw
wwwwwwwww`,
  map`
.www......
wwdw......
w..wwwwwww
w....p..dw
w.bw..d..w
w........w
w.wwww.b.w
w.......bw
w........w
wwwwwwwwww`,
  map`
.wwwwww.....
www...w.....
wdpb..w.....
www.bdw.....
wdwwb.w.....
w.w...w.....
w...d.w.....
w.....wwwwww
wb..bb....dw
w..........w
w...d......w
wwwwwwwwwwww`,
  map `
.........www
wwwwwww.wddw
w......w...w
w.p....w...w
w...b..w...w
w........b.w
w.b....w...w
w......w.b.w
wwwwwwwwd.dw
........wwww`,
  map`
wwwwwwwwwwwww
w...........w
w.wwwwwwwwwww
w.p.b...d...w
w.wwwwwwwwwww
w...b...d...w
w.wwwwwwwwwww
w..b....d...w
w.wwwwwwwwwww
w....b...d..w
w.wwwwwwwwwww
w...........w
wwwwwwwwwwwww`,
  map`
wwwwwwwwwwwww
w....w......w
w.bb.w...dd.w
w..p......ddw
w.bb.w......w
w....w......w
wwwwwwwwwwwww`,
  map`
wwwwwwwwwww
wp........w
w.bwwwwwb.w
w..wdddw..w
w.bwdddwb.w
w.b.....b.w
w.........w
wwwwwwwwwww`,
  map`
wwwwwwwwwwwww
wp...w......w
w....wb.d.d.w
w.b...b.....w
w....w..d.d.w
w....w......w
wwwwwwwwwwwww`,
  map `
....wp...
...wdw...
..w......
.w.....w.
w..b..d.w
w...b...w
wd....b.w`,
  map `
................
................
................
.wwwwwwwww.w....
.w.......wbw....
.w.....bw..wwwww
...........d..dw
.w...b......dd.w
.w...w.....d..dw
.w..w..b.......w
.wpw.......wwwww
.ww......b......
.w....b.........
................`,
  map `
lwwwwwwwwww
wddb......w
wdd.b.....w
wb.b...p..w
w.........w
wwwwwwwwwws`,
  map `
wwwwwwwwwwwwwwww
w..............w
wp.w..w.b...b..w
w..w..w..w.....w
w.bw..w.w..wwwww
w..w.w.........w
w....w...w.w...w
w....w...w.w...w
w.w.....ww.w...w
w..w.w........dw
w..w.w...w.w.ddw
w....w...w.....w
w........w.....w
wwwwwwwwwwwwwwww`,
]

setMap(levels[level])

setPushables({
  [player]: [box],
  [box]: [box]
})

// Let the player move around
onInput("s", () => {
  getFirst(player).y += 1
})

onInput("w", () => {
  getFirst(player).y -= 1
})

onInput("a", () => {
  getFirst(player).x -= 1
})

onInput("d", () => {
  getFirst(player).x += 1
})
// reset a level
onInput("k", () => { // reset level
  setMap(levels[level])
})
// skip a level: this is a cheat (but is also used to move past the welcome screen)
onInput("j", () => {
  clearText()
  if (level < levels.length - 1) {
    level += 1
    setMap(levels[level])
  } else {
    setMap(map`
....
pbdw
....`)
    addText("You win!", { y: 4, color: color`0` })
    addText("Made by Muhammad523", {
      y: 12,
      color: color`0`
    })
    playback.end()
  }
})

afterInput(() => {
  const boxInPlace = tilesWith(box, dot)

  if (boxInPlace.length == levelBoxes[level]) {
    level += 1

    if (level < levels.length) {
      setMap(levels[level])
    } else {
      setMap(map`
....
pbdw
....`)
      addText("You win!", { y: 4, color: color`0` })
      addText("Made by Muhammad523", {
        y: 12,
        color: color`0`
      })
      playback.end()
    }
  }
})
