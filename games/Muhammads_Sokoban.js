/*
@title: Muhammad's Sokoban
@description: A simple sokoban game with a few twists...
@author: Muhammad Ouedraogo, aka Muhammad523
@tags: ['strategy', 'puzzle']
@addedOn: 2026-12-10
*/


/* The twists are the following:
  - Boxes can push other boxes, 
  - There are 2 different types of boxes, both of wich need to be placed in their own target spots
  - There are traps that will send the user back to the first level if stepped on
  - Portals allow players and boxes to teleport

*/

const player = "p",
  box = "b",
  dot = "d",
  vbox = "t",
  vdot = "v",
  wall = "w",
  background = 's',
  b2 = 'l',
  portal1 = "h",
  portal2 = "q",
  fire = "f"
// letters
const y = "y",
  u = "u",
  c = "c",
  a = "a",
  n = "n",
  d = "k",
  o = "o",
  i = "i",
  t = "z",
  e = "!",
  letterE = "e" // T is already used for the vbox, and d is alreay used for the dot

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
5757575757575757`],
  [vbox, bitmap `
0000000000000000
0888888888888880
0888888888888880
0880000000000880
088080HHHH080880
0880080HH0880880
0880H08008800880
0880HH08880H0880
0880HH0880HH0880
0880H088080H0880
08800880H0800880
0880880HHH080880
0880000000000880
0888888888888880
0888888888888880
0000000000000000`],
  [vdot, bitmap `
................
................
................
................
................
................
......HHHH......
......HHHH......
......HHHH......
......HHHH......
................
................
................
................
................
................`],
  [background, bitmap `
1212121212121212
2121212121212121
1212121212121212
2121212121212121
1212121212121212
2121212121212121
1212121212121212
2121212121212121
1212121212121212
2121212121212121
1212121212121212
2121212121212121
1212121212121212
2121212121212121
1212121212121212
2121212121212121`],
  [y, bitmap`
................
................
................
...00.....00....
...000...000....
....000.000.....
.....00000......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
................
................`],
  [c, bitmap`
................
................
..0000000000....
..0000000000....
..00............
..00............
..00............
..00............
..00............
..00............
..00............
..00............
..00............
..0000000000....
..0000000000....
................`],
  [a, bitmap`
................
................
..000000000000..
..000000000000..
..000000000000..
..000......000..
..000......000..
..000......000..
..000000000000..
..000......000..
..000......000..
..000......000..
..000......000..
..000......000..
..000......000..
................`],
  [n, bitmap`
................
................
................
..0000.....00...
..0000.....00...
..000.0....00...
..000.0....00...
..000..0...00...
..000..0...00...
..000...0..00...
..000...0..00...
..000....0.00...
..000....0.00...
..000.....000...
................
................`],
  [o, bitmap`
................
................
.00000000000000.
.00000000000000.
.00..........00.
.00..........00.
.00..........00.
.00..........00.
.00..........00.
.00..........00.
.00..........00.
.00..........00.
.00..........00.
.00000000000000.
.00000000000000.
................`],
  [i, bitmap`
................
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
................`],
  [d, bitmap`
................
..0000000000....
..00........0...
..00........0...
..00.........0..
..00..........0.
..00..........0.
..00...........0
..00...........0
..00..........0.
..00.........0..
..00........0...
..00........0...
..00......00....
..000000000.....
................`],
  [t, bitmap`
................
.0000000000000..
.0000000000000..
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
................`],
  [u, bitmap `
................
.000........000.
.000........000.
.000........000.
.000........000.
.000........000.
.000........000.
.000........000.
.000........000.
.000........000.
.000........000.
.000........000.
.00000000000000.
.00000000000000.
.00000000000000.
................`],
  [e, bitmap `
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
......000.......
................
......000.......
......000.......
................`],
  [letterE, bitmap `
................
...0000000000...
...0000000000...
...00...........
...00...........
...00...........
...00...........
...0000000000...
...0000000000...
...00...........
...00...........
...00...........
...00...........
...0000000000...
...0000000000...
................`],
  [portal1, bitmap `
1111111111111111
1111111111111111
1111155555511111
1115555555555111
1115555553555111
1155555553355511
1155555553335511
1155333333333511
1155333333333511
1155555553335511
1155555553355511
1115555553555111
1115555555555111
1111155555511111
1111111111111111
1111111111111111`],
  [portal2, bitmap `
1111111111111111
1111111111111111
1111133333311111
1113333333333111
1113333335333111
1133333335533311
1133333335553311
1133555555555311
1133555555555311
1133333335553311
1133333335533311
1113333335333111
1113333333333111
1111133333311111
1111111111111111
1111111111111111`],
  [fire, bitmap `
.......636......
......63336...36
.6....63336.....
..3..6333336....
....63333336....
....633333336...
...6333333336...
...63333333336..
..633333333336..
.63333333333336.
.63333333333336.
0000000000000000
0000000000000000
0000000000000000
0000000000000000
0000000000000000`]


)


function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


/*
Writing the function teleport() was harder than expected, it all seemed ok until i found a nasty bug with the vboxes
This whole thing should be in a 'Real Engineering' video and put in the "The insane engineering of [...]" playlist

The bug was that vboxes would end up vertically aligned with the portal they entered from, and that pissed me off. The reason was that
setting .x and then .y moves an object in two separate steps. If something that was given to setSolids was on the corner tile in between, the first
step (the one that sets x) got cancelled, but the second one (the one that sets y) happened succesfully so i needed
a way to move a sprite in a single step, and that's what this warp function does

i too cant believe i managed to fix this. But if it works, it works, and i'm not gonna mess up with this teleport thing again.
*/


function warp(sprite, x, y) {
  if (x < 0 || y < 0 || x >= width() || y >= height()) return // exit is off the map
  if (getTile(x, y).some(s => [player, box, vbox, wall].includes(s.type))) return // exit is blocked: wait in the portal

  const type = sprite.type
  sprite.remove()
  addSprite(x, y, type)
}
async function teleport() { // need to use async otherwise sleep() wont work
  const trapCovered = tilesWith(player, fire)
  const portal1Covered = tilesWith(player, portal1);
  const portal2Covered = tilesWith(player, portal2);

  const bportal1Covered = tilesWith(box, portal1) // I want to teleport the boxes too
  const bportal2Covered = tilesWith(box, portal2)

  const vportal1Covered = tilesWith(vbox, portal1) // and also vboxes
  const vportal2Covered = tilesWith(vbox, portal2)

  if (trapCovered.length >= 1) { // If you step over fire..
    setMap(map`
you...
kiek!.
......
......`) // map with "you died!" text
    await sleep(4000) // Let the user see they died
    level = 1 // You die and start again. From level 1. (yes thats mean)
    setMap(levels[level])
    return // don't teleport anything on the freshly loaded map
  }

  // messy teleport logic
  if (portal1Covered.length >= 1) {
    const bp = getFirst(portal2);
    const pl = getFirst(player);

    // go to portal2
    warp(pl, bp.x + 1, bp.y); // +1 because i dont want the plaer to exit while overlapping the portal
  }
  if (portal2Covered.length >= 1) {
    const bp = getFirst(portal1);
    const pl = getFirst(player);

    // go to portal1
    warp(pl, bp.x + 1, bp.y);
  }
  if (bportal1Covered.length >= 1) {
    const bp = getFirst(portal2)
    const bb = bportal1Covered[0].find(s => s.type === box)

    warp(bb, bp.x + 2, bp.y) // If we were to use + 1, and the player tried teleporting after having teleported a box, they wouldnt be able to do so because the box is already there and bot are solid
  }
  if (bportal2Covered.length >= 1) {
    const bp = getFirst(portal1)
    const bb = bportal2Covered[0].find(s => s.type === box)

    warp(bb, bp.x + 2, bp.y)
  }
  if (vportal1Covered.length >= 1) {
    const bp = getFirst(portal2)
    const bb = vportal1Covered[0].find(s => s.type === vbox)

    warp(bb, bp.x + 2, bp.y)
  }
  if (vportal2Covered.length >= 1) {
    const bp = getFirst(portal1)
    const bb = vportal2Covered[0].find(s => s.type === vbox)

    warp(bb, bp.x + 2, bp.y)
  }
}


function winScreen() {
  setMap(map`
......
......
pbdtvw
......`)
  addText("You win!", { y: 4, color: color`0` })
  addText("Made by Muhammad523", {
    y: 12,
    color: color`0`
  })
  playback.end()
}

//setBackground(background)
setSolids([player, box, wall, vbox])
setPushables({
  [player]: [box, vbox],
  [box]: [box, vbox],
  [vbox]: [box, vbox]
})

// number of boxes in each level
const levelBoxes = [0, 2, 3, 6, 4, 2, 3, 5, 3, 3, 6, 3, 3, 1, 1, 1, 4, 1, 4] // On level 0, there are no boxes and you move on by pressing 'j'
const levelVboxes = [0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0]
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
..............`, // 0 (these comments are here so i dont go insane)
  map`
wwwww....
w...vwwww
w...t..dw
wp..b...w
w...b..dw
wwwwwwwww`, // 1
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
wwwwwwwwww`, // 2
  map`
.wwwwww.....
www...w.you.
wdpb..w.can.
www.bdw.ko..
wdwwb.w.iz!.
w.w...wwwww.
w...d.wv..wf
w.....wwssww
wb..bb....dw
w.......t..w
w...d......w
wwwwwwwwwwww`, // 3
  map `
v.......wwww
wwwwwws.wddw
w.....tw...w
w.p....w...w
w...b..w...w
w........b.w
w.b....w...w
w......w.b.w
wwwwwwwwd.dw
............`, // 4
  map`
.................
.wwwwwwwwwwwwwsw.
.w.............w.
.w...wwwwwwww.ww.
.w...p.t...d...w.
.w...wwwwwwwwwww.
.w.....b...v...s.
.w...www.wwwwwsw.
.w....t....d...w.
.w...wwwwwwwww.w.
.w......b...v..w.
.w...wwwwwwwwwww.
.w.............w.
.wwwwwwwwwwwwwww.`, // 5, now one of the hardest
  map`
wwwwwwwwwwwww
w....w......w
w.bb.w...dd.w
w..p......vdw
w.bt.w......w
w....w......w
wwwwwwwwwwwww`, // 6
  map`
wwwwwwwwwww
wp........w
w.bwwwwwb.w
w..wdddw..w
w.bwddvwb.w
w.b.....t.w
w.........w
wwwwwwwwwww`, // 7
  map`
wwwwwwwwwwwww
wp...w......w
w....wb.dtd.w
w.b...b.....w
w....w..v...w
wd...w......w
wwwwwwwwwwwww`, // 8
  map `
.............
wwwwwwwssswww
w.....t.....w
w....wwp....w
w...wwdw....w
w..ww.......w
w.ww.....ww.w
w.w..b..d.w.w
w.s...b...w.w
w.wd....b.wvw
wwwwwwwwwwwww`, // 9
  map `
................
................
.t..............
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
v...............`, // 10
  map `
lwwwwwwwwww
wdv.....t.w
wdd.b.....w
wb.b...p..w
w.........w
wwwwwwwwwws`, // 11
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
wwwwwwwwwwwwwwww`, // 12
  map `
wwwwwwwwwww
wvd.......w
w.........w
w....q....w
w.........w
wfffffffffw
w.........w
w.h..tpb..w
w.........w
wwwwwwwwwww`, // 13, first portals appear here, along with traps
  map `
wwwwwwwwwwwwwwww
w........w.....w
w..h.....q.....w
w...f.f..w.....w
w........w.....w
w..f.....w.....w
w........w.....w
w.p...b..w.....w
w....fff.wfffdfw
wwwwwwwwwwwwwwww`, // 14
  map `
w....q..f.w
w.pt.w.fdfw
w....w.f.fw
w....w.b..w
wh..vw....w
fffffffffff`, // 15
  map `
wwwwwwwwwwwwwwww
w....w...wwwwwww
wpb..s........ww
w...fw...fff..ww
wwwswwdddwwwswww
ww...wwwww..b..w
w.b.b...w......w
w.....ffwt.....w
wwwwwwwww......w
wd.....w.......w
w......w.......w
w..q...w.......w
w......h..vffffw
wwwwwwwwwwwwwwww`, // 16
  map `
wwwwwwwwwww
w.........w
wswwwwwww.w
w.......w.w
wwwwwsffw.w
w.....wwwsw
wswwwww..pw
w..w..wwwww
w..q..h.bdw
wwwwwwwwwww`, // 17 (this one only has one box because its supposed to be a maze)
  map `
wwwwwwwwwwwwww
h...........dw
w....pf......w
s...wwwwww...s
s...w....w...s
wb..q....w..bw
wb..w.dd.w..bw
w..fw....wf.dw
wwwwwffffwwwww` // 18
]

setMap(levels[level])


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
onInput("k", () => {
  setMap(levels[level])
})

// Go to the previous level
onInput("l", () => {
  clearText()
  if (level > 0) {
    level -= 1
    setMap(levels[level])
  }
})
onInput("i", () => { // go to the last level (press twice if on level 0)
  clearText()
  level = levels.length - 1
  setMap(levels[level])
})
// skip a level: this is a cheat (but is also used to move past the welcome screen)
onInput("j", () => {
  clearText()
  if (level < levels.length - 1) {
    level += 1
    setMap(levels[level])
  } else {
    winScreen()
  }
})


afterInput(async () => {
  const boxInPlace = tilesWith(box, dot)
  const vboxInPlace = tilesWith(vbox, vdot)
  await teleport()
  if (getAll(vbox).length > 0) { // If there are purple boxes in the current level...
    if (boxInPlace.length == levelBoxes[level] && vboxInPlace.length == levelVboxes[level]) { // and all the boxes have been moved to their targets...
      if (level < levels.length - 1) { // go to the next level, if there's one
        level += 1
        setMap(levels[level])
      } else { // If there isn't, you win!
        winScreen()
      }
    }
  } else { // If, instead, there aren't any vboxes in the level to begin with...
    if (boxInPlace.length == levelBoxes[level] && vboxInPlace.length == levelVboxes[level]) { // and all the normal boxes have been moved to their targets...
      if (level < levels.length - 1) { // go to the next level, if there's one
        level += 1
        setMap(levels[level])
      } else { // If there isn't, you win!
        winScreen()
      }
    }
  }
})
