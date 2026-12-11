/*


/*@title: Treasure Hunter
@description:
@author:
@tags: ['tag1', 'tag2']
@addedOn: 2025-00-00
*/

const wall = "w"

const bg = "b"

const melody = tune`
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4^545.4545454545455 + F4^545.4545454545455 + G4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: E4~545.4545454545455 + G4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4^545.4545454545455 + G4^545.4545454545455 + D4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4~545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4^545.4545454545455,
545.4545454545455: F4^545.4545454545455 + D4~545.4545454545455,
545.4545454545455: C4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: E4~545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4^545.4545454545455 + F4^545.4545454545455 + G4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4~545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: E4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4~545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: E4^545.4545454545455 + C4^545.4545454545455 + F4^545.4545454545455,
545.4545454545455: D4~545.4545454545455,
545.4545454545455: C4~545.4545454545455`

const playback = playTune(melody, Infinity)

const player = "p"

const rock = "r"

const end = "e"

const switc = "s"

const l_door = "l"

const u_door = "u"

const s_chest = "c"

const coin = "$"

const g_chest = "g"

const d_chest = "@"

const lsdoor = "d"

const usdoor = "f"

const lfdoor = "a"

const ufdoor = "t"

const swtic = "q"

const stwic = "#"

const fakewall = "!"

const enemy = "*"

const ominous = tune`
500: C4~500,
500: D4~500,
500: E4^500,
500: D4~500,
500: C4~500,
500: D4~500,
500: C4^500,
500: D4^500,
500: C4~500,
500: D4~500,
500: C4^500,
500: D4^500,
500: E4~500,
500: F4~500,
500: G4-500,
500: F4~500,
500: D4~500 + E4^500,
500: D4^500,
500: C4^500,
500: C4~500,
500: D4~500,
500: C4^500,
500: D4^500,
500: C4~500,
500: D4~500,
500: C4^500,
500: D4^500,
500: E4~500,
500: F4~500,
500: G4~500,
500: A4/500,
500: G4~500`

const fakechest = "Y"

const fakechestopen = "y"

const gameover = "G"

playTune(melody)

setLegend(
  [bg, bitmap`
1111211111211111
2222222222222222
1121111211111121
2222222222222222
1111121111121111
2222222222222222
1121111121111211
2222222222222222
2111121111121112
2222222222222222
1112111121111211
2222222222222222
1121112111211121
2222222222222222
1111211121112111
2222222222222222`],
  [gameover, bitmap`
................
................
................
.LL.LLLL.LLLL...
L...L.L.L.L.....
L...LLL.L.LLL...
L..LL.L...L.....
.LL.L.L...LLL...
................
..LL.L.L.LL.LLL.
.L..LL.L....L.L.
.L..LL.L.LL.LL..
.L..LL.L....L.L.
..LL..L..LL.L.L.
................
................`],
  [fakechest, bitmap`
................
................
................
................
................
................
......CCCC......
.....CCCCCC.....
....77711777....
....CC1F61CC....
....CC16F1CC....
....CCC11CCC....
....CCCCCCCC....
................
................
................`],
  [fakechestopen, bitmap`
................
................
.......11.......
.....771177.....
....7C1F61C7....
...7CC16F1CC7...
...CCC2112CCC...
...C23233232C...
...C33333333C...
...C23233232C...
...CCC2332CCC...
...CCCCCCCCCC...
................
................
................
................`],
  [enemy, bitmap`
................
................
................
................
......000.......
.....00000......
.....00000......
......000.......
.......0C..111..
.....333C301....
.....0.C........
.....CC3........
.....C0.0.......
......0.0.......
.....CC.CC......
................`],
  [player, bitmap`
................
................
................
................
......000.......
.....00000......
.....00000......
......000.......
.......0C.......
.....999C9......
.....0.C.0......
.....CC9........
.....CL.L.......
......L.L.......
.....CC.CC......
................`],
  [wall, bitmap`
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL`],
  [rock, bitmap`
................
................
.......11111....
.....1111111....
....1111111111..
...11111111111..
..1111111111111.
111111111111111.
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111`],
  [end, bitmap`
......555.......
.....55555......
....5577555.....
...557HH75H5....
...557H77HH5....
...5H7H77755....
...HH7777755....
...55777H755....
...55777HH55....
...5HH7777H5....
...5H5555755....
...5HHHH5555....
...111111111....
................
................
................`],
  [switc, bitmap`
................
................
................
................
................
................
................
................
................
................
......C.........
......C.........
......1.........
.....111........
...1111111......
................`],
  [l_door, bitmap`
000LL00LL00LL000
0000L00LL00L0000
0000LL0LL0L00000
00000LLLLLL00000
0000000LL0000000
0000060LL0600000
0000606LL6060000
0000060LL0600000
0000000LL0000000
0000000LL0000000
0000000LL0000000
0000000LL0000000
0000000LL0000000
0000000LL0000000
0000000LL0000000
0000000LL0000000`],
  [u_door, bitmap`
LL0L........L00L
0LLL........L0LL
0LLL........LLL0
0LLL........LL00
000L........L000
000L........L000
060L........L060
606L........L606
06LL........L060
000L........L000
000L........L000
000L........L000
000L........L000
000L........L000
000L........L000
000L........L000`],
  [s_chest, bitmap`
................
................
................
................
................
................
.....CCCCCC.....
...CCCCCCCCCC...
..CCCCCCCCCCCC..
..CCCCC11CCCCC..
..111111111111..
..CCCC16F1CCCC..
..CCCC1F61CCCC..
..CCCCC11CCCCC..
..CCCCCCCCCCCC..
..CCCCCCCCCCCC..`],
  [coin, bitmap`
................
................
................
................
................
.......666......
......66F66.....
......66F66.....
......66F66.....
......66F66.....
.......666......
................
................
................
................
................`],
  [g_chest, bitmap`
................
................
................
................
................
................
................
.....CCCCCC.....
....CCCCCCCC....
...CCCCCCCCCC...
..CCCCC11CCCCC..
..666661166666..
..CCCC16F1CCCC..
..CCCC1F61CCCC..
..CCCCC11CCCCC..
..CCCCCCCCCCCC..`],
  [d_chest, bitmap`
................
................
................
................
................
................
................
................
....CCCCCCCC....
...CCCCCCCCCC...
..CCCCC11CCCCC..
..777711117777..
..CCCC16F1CCCC..
..CCCC1F61CCCC..
..CCCCC11CCCCC..
..CCCCCCCCCCCC..`],
  [lsdoor, bitmap`
CCC1CCC11CCC1CCC
CCC11CC11CC11CCC
CCCC11111111CCCC
CCCCC111111CCCCC
CCCCCCC11CCCCCCC
CCCCCCC11CCCCCCC
CCCCCCC11CCCCCCC
CCCCCFC11C6CCCCC
CCCC6C6116CFCCCC
CCCCC6C11C6CCCCC
CCCCCCC11CCCCCCC
CCCCCCC11CCCCCCC
CCCCCCC11CCCCCCC
CCCCCCC11CCCCCCC
CCCCCCC11CCCCCCC
CCCCCCC11CCCCCCC`],
  [usdoor, bitmap`
11CC1......1CC11
C1CC1......1CC1C
C11C1......1111C
CC111......111CC
CCC11......11CCC
CCCC1......1CCCC
CCCC1......1CCCC
CCFC1......1C6CC
C6C61......16CFC
CC6C1......1C6CC
CCCC1......1CCCC
CCCC1......1CCCC
CCCC1......1CCCC
CCCC1......1CCCC
CCCC1......1CCCC
CCCC1......1CCCC`],
  [lfdoor, bitmap`
LLL1111LL111LLLL
11LL111LL11LL111
111LL11LL1LL1111
1111LLLLLLL11111
1111111LL1111111
1111111LL1111111
1111111LL1111111
1111161LL1611111
1111F16LL6161111
1111161LL1F11111
1111111LL1111111
1111111LL1111111
1111111LL1111111
1111111LL1111111
1111111LL1111111
1111111LL1111111`],
  [ufdoor, bitmap`
L111L......L111L
LLL1L......L1LLL
11LLL......LLL11
111LL......LL111
1111L......L1111
1161L......L1611
1F16L......L6161
1161L......L1F11
1111L......L1111
1111L......L1111
1111L......L1111
1111L......L1111
1111L......L1111
1111L......L1111
1111L......L1111
1111L......L1111`],
  [swtic, bitmap`
................
................
................
................
.......C........
.......C........
.......1........
.......1........
.......1........
......LLL.......
.....LLLLL......
................
................
................
................
................`],
  [stwic, bitmap`
................
................
................
................
................
.......C........
.......C........
.......L........
.......L........
.......L........
......111.......
.....11111......
................
................
................
................`],
  [fakewall, bitmap`
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLL0`])

setSolids([wall, player, l_door, rock, lfdoor, lsdoor])

let level = 0
const levels = [
  map`
wwwwwwwwww
ww.@cgwwww
www..r..$w
wwwwpwwrww
wwewww..ww
ww...r..ww
w..r.wwwww
wwwwwwwwww`, map`
wwwwwwwww
w.rp..r..
wewrw.w.w
w.r.w.w.w
w.ww..wgw
..r..wwww
wwwwwwwww`, map`
wwwwwwwpwwwwwwwwwwwwww
w.w..ww.ww....rrw.s..w
w.r..r..r.......r..www
w..w...ww....r..www.ww
w.ww............ww...w
w..@w......w.......wrw
w..ww...ww..wwr..ww..w
www.......w..w..ww...w
wg.............w.....w
w...r..w....wwrww.wlww
w......w...w....www.ew
ww..........w....wwwww
w.r...wwwwwww....cw..w
wwwwwwwwwwwwwwwwwwwwww`, map`
wwwwwwp.wwwwwwwwww
wwqwwww..wwwwww.#w
w...r....r....w.ww
wrwwww.c.w......ww
w....wwwwwr......w
ww..............ww
wgwr.......wwwwwww
ws..w......ww@...w
w..www......ww...w
ww..www......wwaww
www.wwww......l..w
w.w...wwwrww..wwdw
w.www......r...wew
wwwwwwwww.w.wwwwww`, map`
wwwwwwwwwwwwwwwwww
wwwwwwww!$r$$wwwww
wsw..a..!rw.ew.w.w
w.wwww....wlww.w$w
w....wwwr....w..$w
www..w.wdwww.w.w$w
p.w..wrw.w.w.w.w..
wrwwr..r...w.w.w.w
w.....rwwwww.....w
w.wqwwwwwwwwwwww.w
wwwwwwwwwwwwwwwwww`, map`
wwwwwwwwwww
ww@w......w
ww!w......w
.!pwe.....w
.wwww.....w
..gw......w
.wwwwww!www
.w.......gw
wwwwwwwwwww`
]

coins = 0

setMap(levels[level])

setBackground(bg)

setPushables({
  [player]: [rock]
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
onInput("l", () => {
  setMap(levels[level])
})
onInput("i", () => {
  if (tilesWith(player, switc).length > 0) {
    getFirst(l_door).type = u_door
  }
})
onInput("i", () => {
  if (tilesWith(player, swtic).length > 0) {
    getFirst(lsdoor).type = usdoor
  }
})
onInput("i", () => {
  if (tilesWith(player, stwic).length > 0) {
    getFirst(lfdoor).type = ufdoor
  }
})



onInput("k", () => {
  if (tilesWith(player, coin).length > 0) {
    coins += 1
    playerx = getFirst(player).x
    playery = getFirst(player).y
    clearTile(playerx, playery)
    addSprite(playerx, playery, player)
    addText(("+1 coin : " + coins.toString()), {
      x: 0,
      y: 0,
      color: color`6`
    })
    setTimeout(() => {
      s
      clearText()
    }, 2000);
  }
  if (tilesWith(player, d_chest).length > 0) {
    getFirst(d_chest).type = coin
  }

})
afterInput(() => {
  if (tilesWith(player, end).length > 0) {
    level += 1
    setMap(levels[level])
    playback.end()
    const playback = playTune(ominous, Infinity)
  }
})
onInput("k", () => {
  if (tilesWith(player, g_chest).length > 0) {
    getFirst(g_chest).type = coin
  }
})