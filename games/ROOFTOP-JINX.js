/* @title: ROOFTOP JINX
@author: adityarai0133-rajput
@description: Hop roofs, grab batteries, pop gates, and dodge guards in 8 levels.
@tags: ['puzzle', 'stealth', 'music']
@addedOn: 2026-12-29 */

const wall="#",
guy="@",door="g",cop="c",floor=".",
bat="b",
  exit="!",spike="^"

function reset(){done?loadLevel(0):loadLevel(stage)}
const music=tune`155: e4-1, ., g4-1, a4-1, b4-1, ., a4-1, g4-1, 155: d4-1, ., f#4-1, a4-1, g4-1, ., e4-1, .`;
let stage=0,power=0,done=false
  ,steps=0,msg=""

setLegend(
  [door,bitmap`
    8888888888888888
    8999899989998998
    8999899989998998
    8999899989998998
    8999899989998998
    8999899989998998
    8888888888888888
    8999899989998998
    8999899989998998
    8999899989998998
    8999899989998998
    8999899989998998
    8999899989998998
    8999899989998998
    8999899989998998
    8888888888888888 `],
[floor,bitmap`
    ................
    ................
    ......0.........
    ................
    ................
    ..........0.....
    ................
    ................
    ...0............
    ................
    ................
    ................
    ........0.......
    ................
    ................`],
  [wall,bitmap`
    1111111111111111
    1222222222222221
    1211111111111121
    1212222222222121
    1212222222222121
    1212222222222121
    1212222222222121
    1212222222222121
    1212222222222121
    1212222222222121
    1212222222222121
    1212222222222121
    1212222222222121
    1211111111111121
    1222222222222221
    1111111111111111`],
    [bat,bitmap`
    ................
    .....77777......
    ....7777777.....
    ....7000007.....
    ....7777777.....
    ....7777777.....
    ....7777777.....
    .....77777......
    ................
    ................
    ................
    ................
    ................
    ................
    ................`],
  [guy,bitmap`
    .....444444.....
    ....4555554.....
    ....4505054.....
    ....4555554.....
    .....444444.....
    ...666666666....
    ..66.666666.66..
    ..6..666666..6..
    .....66..66.....
    .....66..66.....
    .....33..33.....
    ....333..333....
    ................
    ................
    ................
    ................`],
  [exit,bitmap`
    ...2222222222...
    ..2bbbbbbbbbb2..
    ..2b22222222b2..
    ..2b2bbbbbb2b2..
    ..2b2b....b2b2..
    ..2b2bbbbbb2b2..
    ..2b22222222b2..
    ..2bbbbbbbbbb2..
    ...2222222222...
    .......22.......
    .......22.......
    .......22.......
    .....222222.....
    ................
    ................
    ................`],
[spike,bitmap`
    ................
    .......c........
    ......cc........
    .....ccc........
    ....ccccc.......
    .......cc.......
    ......cc........
    .....cc.........
    ....cc..........
    ...cc...........
    ................
    ................
    ................
    ................
    ................`],
  [cop,bitmap`
    .....aaaaaa.....
    ....a222222a....
    ....a2a22a2a....
    ....a222222a....
    .....aaaaaa.....
    ...222222222....
    ..22.222222.22..
    ..2..222222..2..
    .....22..22.....
    .....22..22.....
    .....11..11.....
    ....111..111....
    ................
    ................
    ................
    ................`]
)

const batterySound=tune`520: a5-1, d6-1`, clearSound=tune`380: c5-1, e5-1, g5-1, c6-2`
const hitSound=tune`210: e3-1, b2-2`
const doorSound =tune`340: c4-1, g4-1`

const maps=[
  map`
    ############
    #@..c..^..b#
    #.####.###.#
    #..b...g..c#
    #..g..^...!#
    ############`,
  map`
    ############
    #@...#....!#
    #.##.#.##.##
    #..b.g..#..#
    #....#.....#
    ############`,
  map`
    ############
    #@..c..^..b#
    #.###.##.###
    #..b..g..c!#
    #..g..^....#
    ############`,
  map`
    ############
    #@..c..#...#
    #.###..#.#.#
    #...b..g..!#
    #......#...#
    ############`,
  map`
    ############
    #@.^.b..c..#
    #.#.###.##.#
    #.#..g..^.b#
    #...#..g..c#
    ######...!.#`,
  map`
    ############
    #@...#..b..#
    #.#.#.####.#
    #.#.g....c.#
    #.#...#..!.#
    ############`,
  map`
    ############
    #@..^..b...#
    #.###.####.#
    #...c..g..^#
    #......#..!#
    ############`,
  map`
    ############
    #@.b.#..c..#
    #.##.#.###.#
    #..g...^..b#
    #....#..g.!#
    ############`
]

function hit(){playTune(hitSound);reset()}
setSolids([wall,door])

function hud(){
  clearText()
  if(done){addText("JINX DONE!",{x:3,y:2});addText("J = PLAY AGAIN",{x:2,y:4});return}
  let top="L"+(stage+1)+"/8 BAT:"+power
  if(msg!=="")top+=" "+msg
  addText(top,{x:0,y:0})
}

function playerNow(){return getFirst(guy)}

function blocked(x,y){
  if(x<0||x>=12||y<0||y>=6)return true
  for(const t of getTile(x,y))if(t.type===wall||t.type===door)return true
  return false
}

function openDoor(){
  if(done)return
  if(power<=0){msg="NO BAT";hud();return}
  const p=playerNow();if(!p)return
  let opened=false
  for(const d of getAll(door))if(Math.abs(d.x-p.x)+Math.abs(d.y-p.y)===1){d.remove();opened=true}
  msg=opened?(power--,playTune(doorSound),"OPEN"):"NO GATE"
  hud()
}

function loadLevel(n){
  if(n>=maps.length){done=true;playTune(clearSound);hud();return}
  stage=n;power=0;steps=0;msg="";done=false
  setMap(maps[stage]);hud()
}

function guardsMove(){
  const enemies=getAll(cop),p=playerNow()
  if(!p)return
  for(let i=0;i<enemies.length;i++){
    const e=enemies[i],dir=(steps+i)%2===0?1:-1
    let nx=e.x+dir
    if(blocked(nx,e.y))nx=e.x-dir
    if(!blocked(nx,e.y))e.x=nx
    if(e.x===p.x&&e.y===p.y){hit();return}
  }
}

onInput("j",reset)
onInput("i",openDoor)
onInput("d",()=>move(1,0))
onInput("a",()=>move(-1,0))
onInput("s",()=>move(0,1))
onInput("w",()=>move(0,-1))

function checkTile(x,y){
  const tiles=getTile(x,y)
  for(const t of tiles)if(t.type===bat){t.remove();power++;playTune(batterySound);msg="+1BAT";hud()}
  for(const t of tiles)if(t.type===spike){hit();return false}
  for(const t of tiles)if(t.type===exit){
    if(power>0){playTune(clearSound);loadLevel(stage+1)}
    else{msg="NEED BAT";hud()}
    return false
  }
  return true
}

afterInput(()=>{
  if(done)return
  const p=playerNow();if(!p)return
  for(const e of getAll(cop))if(e.x===p.x&&e.y===p.y){hit();return}
})

function move(dx,dy){
  if(done)return
  const p=playerNow();if(!p)return
  const nx=p.x+dx,ny=p.y+dy
  if(blocked(nx,ny))return
  p.x=nx;p.y=ny;steps++
  if(!checkTile(nx,ny))return
  guardsMove()
}

loadLevel(0)
playTune(music,Infinity)
