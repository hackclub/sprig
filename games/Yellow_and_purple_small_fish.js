/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Yellow_and_purple_small_fish
@description: "baby watch it burn send death to isolation", try to get all the yellow and purple xiao fish~~~
@author: Thia.Z
@tags: ['maze game', 'collect']
@addedOn: 2026-12-24
*/

const player = "p"
const fish = "f"
const wall = "w"

setLegend(
  [ player, bitmap`
................
................
.......000......
.......0.0......
......0..0......
......0...0.0...
....0663.30.0...
....0.6...660...
....0.66666.....
......66666.....
.....HHHHHH.....
.....HHHHH......
......HHH.......
......H.H.......
.....00.00......
................` ],
   [ wall, bitmap`
000000......0...
..00000000000000
000000000000000.
00.300000000300.
...330000003...0
...0330000300..0
.0.00300030000.0
.00003303300.00.
.000003330000000
.0000.3300000000
.000003330000.0.
.00033003000000.
.00330003300.00.
.00.0000.3300.00
0000000000000000
000.....0......0` ],
  [ fish, bitmap`
................
................
................
................
.....0000.....00
..000666000..000
.0066666HH000HH0
00660666HHH0HHH0
06666666HH000HH0
00666666H00.0HH0
.000666600..00H0
...000000....000
................
................
................
................`]
  
)

setSolids([wall, player])

let level = 0
let score = 0
const levels = [
  map`
fw..w.
..w.w.
w.w...
w.w.w.
w.w.w.
w...wp`,
  map`
.wwwwwwwwwwww
.w..........w
.w.wwwwwwww.w
.w.w......w.w
p..w.wwww.w.w
.www.w..w.w.w
.w...w.fw.w.w
.w.www.ww.w.w
.w.w......w.w
.w.wwwwwwww.w
.w..........w
.wwwwwwwwwwww`, 
  map `
..w....
.fw..w.
.www.w.
.w.p.w.
.w.w.w.
.w.w.wf
.....w.`,
  map`
.f.w.f.wf
.w.w.w.w.
.w.w.w.w.
.w.w.w.w.
.w.w.w.w.
.w.w.w.w.
pw.f.w.f.`,
  map`
f........p
.w..wwwwww
.w.....w..
.w...w.w.f
.w.www.w.w
.w..fw.w.w
.www.w.w..
.....w....`,
  map`
.pw.....w
.w..w..w.
...w..w..
..w..w...
.w..w..w.
w..w..w..
..w..w..w
....w.fw.`,
  map`
.wwwwwwwwwwwwwwwww.
.w.....w...w.....w.
.w.www.w.w.w.w.w.w.
.w.w...w.w...w.w.w.
.w.w.www.w.w.w.w.w.
.w.w...w.w.w.w.www.
.w.www.w.w.w.w.w.w.
.w...w...w.w..ww.w.
p..w.wwwww.....w..f
.w.w.w...wwwww.w.w.
.w.w...w.w.w...w.w.
.w.w.w.w.w.w.w.w.w.
.w.w.w.w.w.w.w.w.w.
.w.www.w.w.w.w...w.
.w.w.w.www.www.w.w.
.w...w.....w...w.w.
.wwwwwwwwwwwwwwwww.`,
  map`
......
pfffff
......`,
  map`
...................
.fffffff..f....f...
.f..f......f.fffff.
.f.fffff.fff.f.f.f.
.f.f...f..f..fffff.
.f.fffff.fpf.f.f.f.
.f.f...ff.f.ffffff.
.f.fffff..f....f...
.f...f....f....f...
.f.f.f.f..f....f...
f.f..f..f.f....f...
....ff.............`
]
//tilesWith(fish).length

setMap(levels[level])

setPushables({
  [ player ]: []
})

onInput("s", () => {
  getFirst(player).y += 1
})

onInput("w", () => {
  getFirst(player).y += -1
})

onInput("a", () => {
  getFirst(player).x -= 1
})

onInput("d", () => {
  getFirst(player).x += 1
})

//tilesWith(player, goal).length > 0
afterInput(() => {
  const p = getFirst(player)
  const allFish = getAll(fish)
  for (const f of allFish){
    if(f.x===p.x && f.y===p.y){
      f.remove()
    }
  }
  if(tilesWith(fish).length===0){
    level+=1
      if (level < levels.length) {
      setMap(levels[level]) 
      } else {
      addText("You win!", { y: 4})
    }
  }
})
