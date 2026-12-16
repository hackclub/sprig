/*
@title: Dungeon Run
@description: this is a dungeon puzzle game where you have to collect all diamonds to go to next level
@author: Rehan
@tags: ['puzzle', 'maze']
@addedOn: 2026-12-02
*/
const player = "p"
const wall = "w"
const gem = "g"
const key = "k"
const door = "d"
const lava = "l"

setLegend(
  [ player, bitmap`
................
....000000......
...0......0.....
..0........0....
..0...0..0.0....
..0...0..0.0....
..01......10....
...01111110.....
....000000......
....011110......
....0....0......
....0....0......
...20....0......
....0..010......
....0..010......
....000000......` ],
  [ wall, bitmap `
999CF0CF990FFF99
CCFFF0C99C0C99FC
CFC9C0F9CF0C9CFC
0000000000000000
C9CCC990CFC9CCCC
C9C99CC0CCFFFF99
9CFFCCC0C9C9CFCC
0000000000000000
CCFF0CFF9CCCFFFC
CFFC0CCCF99FCCCC
CCCC0CCCFCF999C9
0000000000000000
F9CFFCC99F90CFCC
F99FCC9CCCC0CFF9
CC9CFCFCCFC0C9FC
0000000000000000` ],
  [ gem, bitmap`
................
................
................
....77777777....
...7227227227...
..722722227227..
..777777777777..
..722722227227..
...7227227227...
....72722727....
.....722227.....
......7227......
.......77.......
................
................
................` ],
    [ key, bitmap`
................
................
................
..CCCC..........
.96F66C.........
.C6CC66.........
C6C22C6CCCCCCC9C
CFC22C6F6F666F6C
96C22CF666FFF66C
966CC66666F6666C
.C66F6C99CC66C6C
..CCCC....C99CFC
.............C6C
..............C.
................
................` ],
  [ door, bitmap`
LLFFFFFFFFFFFFLL
LCCCCCCCCCCCCCCL
FCFFFFFFFFFFFFCF
FCFCCCCCCCCCCFCF
FCFCCCCCCCCCCFCF
FCFCCCCCCCCCCFCF
FCFCCCCL0CCCCFCF
FCFCCC0L00CCCFCF
FCFCCCC0LCCCCFCF
FCFCCCCL0CCCCFCF
FCFCCCC00CCCCFCF
FCFCCCCCCCCCCFCF
FCFCCCCCCCCCCFCF
FCFCCCCCCCCCCFCF
LCFCCCCCCCCCCFCL
LLFFFFFFFFFFFFLL` ],
    [ lava, bitmap`
3999333399999996
3333FCC9CCCF9FC9
9F6C66CF66336699
963F3699C6366339
66CFF3C3F633CF39
F3CCC336C633CCC9
F96CFCC9CF63633C
F3CCF6FCFCC6669C
666969C3C336F66C
6366666CF3C3F63F
633CC6CC9FFCFF9F
99FC336F396C3F3C
93CF6F96FFF6CCC9
9CCCF66FFF666CC9
F39C39CCC3333C93
96999FFFFFF99399` ]

  )

setSolids([player, wall, door])
let level = 0
let waiting = false
let timeLeft = 45

const stories = [
  "VAULT 1: Get loot!",
  "VAULT 2: Maze ahead",
  "VAULT 3: Find key!",
  "VAULT 4: Avoid lava",
  "FINAL: Escape fast!"
]

function startLevel(idx) {
  setMap(levels[idx])
  timeLeft = 45
  clearText()
  addText(stories[idx], { x: 0, y: 0, color: color`3` })
  addText("Time: " + timeLeft, { x: 0, y: 1, color: color`8` })
}

const levels = [
  map`
wwwwwwww
wp.w...w
w..wgw.w
w..www.w
w......w
wwwwwwww`,
  map`
wwwwwwwwwwwwwwwwww
w.........wlw..g.w
w.p.wwwww.www.ww.w
w...w..w...g...w.w
www.w.wwwwwwwwww.w
wg..w.w........w.w
www.w.w.wwwwgwww.w
w.wwwww....www...w
w....g...........w
wwwwwwwwwwwwwwwwww`,
  map`
wwwwwwwwwwwwwwww
wp....g..w.gg..w
w...wwww.wwwww.w
w..............w
www..wwwwwwwwwww
w....w.....ddggw
w....w..w..ddggw
ww.www.ww..wwwww
w....w..w....wgw
w.k.....wwwwww.w
w....w.........w
wwwwwwwwwwwwwwww`,
  map`
wwwwwwwwwwwwwwwwwwww
w...g....p..w..wgggw
w..wwwwwwwwww..dgggw
ww.w.....wklw..wwwww
w..w.w.w.w..wg.....w
w..w.wlw.ww.ww.www.w
w..wg..w.lw....www.w
w..www.w.wwwwwww...w
wg.....w.....g.....w
wwwwwwwwwwwwwwwwwwww`,
  map`
wwwwwwwwwwwwwwwwwwww
w......g...........w
wp..wwwwwwww.wll.w.w
ww.wl....gw..www.wgw
w..w..wwlww.wl...w.w
w..w..w...l.lw.g.wlw
w..w......l..w.wlwlw
w.....wwwgl.gw.w.wlw
w..lwwwkwww.ww.lwwww
w..w.l.......w.wgggw
w..wwwwwlww.w..wgggw
w.g.........w..dgggw
wwwwwwwwwwwwwwwwwwww`
  
]

startLevel(level)

setPushables({
  [ player ]: []
})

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
afterInput(() => {
  const p = getFirst(player)
  const hitGem = getTile(p.x, p.y).find(t => t.type === gem)

  if (hitGem) {
    hitGem.remove()
    playTune(tune`
100: C5-100,
100: C4^100,
100: D4-100,
100,
100: E4-100,
100: E4^100,
100,
100: G4-100,
100: G4^100,
100,
100: A4-100,
100: A4^100 + B4-100,
100: B4^100,
1900`)
  }
  if (getAll(gem).length === 0 && !waiting) {
    waiting = true
    level += 1
    if (level < levels.length) {
      addText("LEVEL CLEAR!", { x: 4, y: 4, color: color`3` })
      setTimeout(() => {
        clearText()
        startLevel(level)
        waiting = false
      }, 1000)
    } else {
      addText("YOU WIN!", { x: 6, y: 4, color: color`3` })
    }
  }
   const hitKey = getTile(p.x, p.y).find(t => t.type === key)
  if (hitKey) {
    hitKey.remove()
    getAll(door).forEach(d => d.remove())
    playTune(tune`240: 440-1, 554.37-1, 659.25-2`)
  }

  const hitLava = getTile(p.x, p.y).find(t => t.type === lava)
  if (hitLava) {
    playTune(tune`240: 220-1, 164.81-2`)
    startLevel(level)
  }
})
setInterval(() => {
  if (!waiting && level < levels.length) {
    timeLeft -= 1
    clearText()
    addText(stories[level], { x: 0, y: 0, color: color`3` })
    addText("Time: " + timeLeft, { x: 0, y: 1, color: color`8` })

    if (timeLeft <= 0) {
      playTune(tune`240: 220-1, 164.81-2`)
      startLevel(level)
    }
  }
}, 1000)


