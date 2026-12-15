/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Tiny_Quest
@description: A 1-bit 2D adventure game across 12 rooms. Gather keys, gear up with a sword and boots, defeat the boss, and recover the crown.
@author: Jayden Kim
@tags: ['adventure', '1-bit', 'quest']
@addedOn: 2026-12-15
*/

const player = "p"
const wall = "w"
const tree = "t"
const water = "u"
const door = "d"
const key = "k"
const sword = "s"
const boots = "r"
const heart = "h"
const enemy = "e"
const boss = "b"
const crown = "c"
const bar = "z"


setLegend(
  [ player, bitmap`
    .......000......
    ......00000.....
    ......02020.....
    ......00000.....
    ......00000.....
    .......000......
    ....000000000...
    ...00000000000..
    ..0000000000000.
    ..000.00000.000.
    ..000.00000.000.
    ..00..00000..00.
    .....0000000....
    .....0000000....
    ....0000.0000...
    ....000...000...` ],
  [ wall, bitmap`
    0000000000000000
    0222222002222220
    0222222002222220
    0222222002222220
    0000000000000000
    2220022222200222
    2220022222200222
    2220022222200222
    0000000000000000
    0222222002222220
    0222222002222220
    0222222002222220
    0000000000000000
    2220022222200222
    2220022222200222
    0000000000000000` ],
  [ tree, bitmap`
    ......0000......
    ....00222200....
    ...0222222220...
    ..022222222220..
    .02222222222220.
    .02222022022220.
    .02222222222220.
    .02222222222220.
    ..022222222220..
    ...0022222200...
    .....000000.....
    ......0220......
    ......0220......
    ......0220......
    .....002200.....
    ....00000000....` ],
  [ water, bitmap`
    0000000000000000
    0220000220000220
    2002222002222002
    0000000000000000
    0000000000000000
    0002200002200000
    0220022220022220
    0000000000000000
    0000000000000000
    0220000220000220
    2002222002222002
    0000000000000000
    0000000000000000
    0002200002200000
    0220022220022220
    0000000000000000` ],
  [ door, bitmap`
    ....00000000....
    ...0222222220...
    ..022000000220..
    ..020220022020..
    ..020220022020..
    ..020220022020..
    ..020220022020..
    ..020220020020..
    ..020220020020..
    ..020220022020..
    ..020220022020..
    ..020220022020..
    ..020220022020..
    ..020220022020..
    ..020220022020..
    .00000000000000.` ],
  [ key, bitmap`
    ................
    ................
    ................
    ................
    ...0000.........
    ..022220........
    .02200220000000.
    .022002222222220
    .022002222222220
    .022002200020220
    ..022220..020220
    ...0000...000000
    ................
    ................
    ................
    ................` ],
  [ sword, bitmap`
    ................
    ...........0000.
    ..........02220.
    .........02220..
    ........02220...
    .......02220....
    ...00.02220.....
    ..02202220......
    ...022220.......
    ....02220.......
    ...0220220......
    ..0220..020.....
    .0220....00.....
    .000............
    ................
    ................` ],
  [ boots, bitmap`
    ................
    ................
    ...0000..0000...
    ...0220..0220...
    ...0220..0220...
    ...0220..0220...
    ...0220..0220...
    ..00220..02200..
    .022220..022220.
    .022220..022220.
    .000000..000000.
    ................
    ................
    ................
    ................
    ................` ],
  [ heart, bitmap`
    ................
    ................
    ...000....000...
    ..02220..02220..
    .02222200222220.
    .02222222222220.
    .02222222222220.
    .02222222222220.
    ..022222222220..
    ...0222222220...
    ....02222220....
    .....022220.....
    ......0220......
    .......00.......
    ................
    ................` ],
  [ enemy, bitmap`
    ................
    ................
    .....000000.....
    ....02222220....
    ...0222222220...
    ...0202222020...
    ...0202222020...
    ...0222222220...
    ..022222222220..
    ..022222222220..
    ..020022220020..
    ..020.0220.020..
    ...0...00...0...
    ................
    ................
    ................` ],
  [ boss, bitmap`
    ................
    ..00........00..
    ..020.0000.020..
    ...0202222020...
    ...0222222220...
    ..020022220020..
    ..022222222220..
    .02020000002020.
    .02020200202020.
    .02022222222020.
    .00.02222220.00.
    ....02200220....
    ....02200220....
    ...0000..0000...
    ................
    ................` ],
  [ crown, bitmap`
    ................
    ................
    ................
    .......00.......
    ..00..0220..00..
    .0220.0220.0220.
    .02220222202220.
    .02222200222220.
    .02222200222220.
    .02222222222220.
    .00000000000000.
    .02222222222220.
    .00000000000000.
    ................
    ................
    ................` ],
  [ bar, bitmap`
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000
    0000000000000000` ]
)

const stepSfx = tune`
500,
500: B5-500,
15000`
const hitSfx = tune`
500,
500: F4/500,
15000`
const winSfx = tune`
500,
500: C5/500,
500: E5/500,
500: G5/500,
500: E5/500,
500: C5/500,
500: C5/500 + E5/500,
500: F5/500,
500: G5/500,
500,
500: E5/500,
500: C5/500,
500: D5/500,
500: C5/500,
500: C5/500 + E5/500 + G5/500,
500: C5/500 + E5/500 + G5/500,
8000`

const world = [
  [
    map`
      zzzzzzzzzz
      tttttttttt
      t.p......t
      t..tttt...
      t..tttt...
      t..t.kt..t
      t........t
      tttt..tttt`,
    map`
      zzzzzzzzzz
      tttttttttt
      t..huu.k.t
      ....uu....
      ....uu....
      t...uu...t
      t...uu...t
      tt..tttttt`,
    map`
      zzzzzzzzzz
      tttttttttt
      t..u.ku..t
      .....e...t
      .........t
      t..u..u..t
      t..u..u..t
      tttt..tttt`,
    map`
      zzzzzzzzzz
      wwwwwwwwww
      w.h....h.w
      wwwwdwwwww
      w.e....e.w
      w........w
      w........w
      wwww..wwww`
  ],
  [
    map`
      zzzzzzzzzz
      wwww..wwww
      w........w
      w.........
      wwwwdwwwww
      w........w
      w.s......w
      wwwwww.www`,
    map`
      zzzzzzzzzz
      tt..tttttt
      t........w
      .....e...w
      t..e......
      t......h.w
      t........w
      wwww..wwww`,
    map`
      zzzzzzzzzz
      tttt..tttt
      w...uu.e.w
      w...uu...w
      ........d.
      w...uu...w
      w...uu.k.w
      wwwwwwwwww`,
    map`
      zzzzzzzzzz
      wwww..wwww
      w........w
      w..e..e..w
      .........w
      w..u..u..w
      wwwwdwwwww
      wwww.wwwww`
  ],
  [
    map`
      zzzzzzzzzz
      tttttt.ttt
      t..e.....t
      t..tttt..t
      t..t......
      t..t.rt..t
      t.....e..t
      tttttttttt`,
    map`
      zzzzzzzzzz
      wwww..wwww
      t.h..u...t
      t....u....
      .....u....
      .....u.e.t
      t........t
      tttttttttt`,
    map`
      zzzzzzzzzz
      wwwwwwwwww
      w..uuuu..w
      ..u.kh.u.w
      ..u....u.w
      w.u.e..u.w
      w..uuuu..w
      wwwwwwwwww`,
    map`
      zzzzzzzzzz
      wwww.wwwww
      w........w
      w.w....w.w
      w...b....w
      w.w....w.w
      w....c...w
      wwwwwwwwww`
  ]
]



const roomData = []
for (let r = 0; r < world.length; r++) {
  let rowList = []
  for (let c = 0; c < world[r].length; c++) {
    let lines = world[r][c].trim().split("\n")
    let grid = []
    for (let y = 0; y < lines.length; y++) {
      grid.push(lines[y].trim().split(""))
    }
    rowList.push(grid)
  }
  roomData.push(rowList)
}

let rx = 0
let ry = 0
let px = 2
let py = 2
let prevX = 2
let prevY = 2

let hp = 3
let bossHp = 3
let keys = 0
let hasSword = false
let hasBoots = false
let gameOver = false
let secretTaps = 0
let secretFound = false

function updateSolids() {
  if (hasBoots) {
    setSolids([ player, wall, tree, bar ])
  } else {
    setSolids([ player, wall, tree, water, bar ])
  }
}


function drawHUD() {
  clearText()
  let swd = hasSword ? "Y" : "N"
  let bts = hasBoots ? "Y" : "N"
  addText(`HP:${hp} K:${keys} S:${swd} B:${bts}`, { x: 2, y: 0, color: color`2` })
}


function loadRoom(newRx, newRy, spawnX, spawnY) {
  rx = newRx
  ry = newRy
  px = spawnX
  py = spawnY
  prevX = spawnX
  prevY = spawnY

  let rows = []
  for (let y = 0; y < roomData[ry][rx].length; y++) {
    rows.push(roomData[ry][rx][y].join(""))
  }
  setMap(rows.join("\n"))

  let oldBoy = getFirst(player)
  if (oldBoy) oldBoy.remove()
  addSprite(px, py, player)

  updateSolids()
  drawHUD()
}


function clearTileMemory(x, y) {
  roomData[ry][rx][y][x] = "."
}


loadRoom(0, 0, 2, 2)

function move(dx, dy) {
  if (gameOver) return
  let boy = getFirst(player)
  if (rx == 0 && ry == 0 && boy.x == 1 && boy.y == 6 && dy == 1 && !secretFound) {
    secretTaps += 1
    if (secretTaps >= 3) {
      secretFound = true
      hp = 9
      playTune(winSfx)
      drawHUD()
      addText("SECRET! +6 HP", { x: 3, y: 2, color: color`0` })
    }
  }
  boy.x += dx
  boy.y += dy
}


function tryEnemyStep(sprite, symbol, dx, dy, boy) {
  let nx = sprite.x + dx
  let ny = sprite.y + dy
  if (nx < 1 || nx > 8 || ny < 2 || ny > 6) return false

  if (nx == boy.x && ny == boy.y) {
    if (!hasSword) {
      hp -= 1
      playTune(hitSfx)
      drawHUD()
      if (hp <= 0) {
        gameOver = true
        addText("DEFEATED!", { x: 5, y: 4, color: color`0` })
      }
    }
    return true
  }
  

  if (getTile(nx, ny).length == 0) {
    roomData[ry][rx][sprite.y][sprite.x] = "."
    sprite.x = nx
    sprite.y = ny
    roomData[ry][rx][sprite.y][sprite.x] = symbol
    return true
  }

  return false
}



function moveEnemies(boy) {
  if (gameOver) return
  let dirs = [ [1, 0], [-1, 0], [0, 1], [0, -1] ]


  
  let enemies = getAll(enemy)
  for (let i = 0; i < enemies.length; i++) {
    let e = enemies[i]
    let dist = Math.abs(boy.x - e.x) + Math.abs(boy.y - e.y)
    let moved = false
    if (dist <= 4) {
      let dx = boy.x > e.x ? 1 : (boy.x < e.x ? -1 : 0)
      let dy = boy.y > e.y ? 1 : (boy.y < e.y ? -1 : 0)
      if (Math.abs(boy.x - e.x) >= Math.abs(boy.y - e.y) && dx != 0) {
        moved = tryEnemyStep(e, enemy, dx, 0, boy)
      } else if (dy != 0) {
        moved = tryEnemyStep(e, enemy, 0, dy, boy)
      }
    }
    if (!moved) {
      let pick = dirs[Math.floor(Math.random() * 4)]
      tryEnemyStep(e, enemy, pick[0], pick[1], boy)
    }
  }

  
  let bosses = getAll(boss)
  for (let i = 0; i < bosses.length; i++) {
    let b = bosses[i]
    let dx = boy.x > b.x ? 1 : (boy.x < b.x ? -1 : 0)
    let dy = boy.y > b.y ? 1 : (boy.y < b.y ? -1 : 0)
    let moved = false
    if (Math.abs(boy.x - b.x) >= Math.abs(boy.y - b.y)) {
      if (dx != 0) moved = tryEnemyStep(b, boss, dx, 0, boy)
      if (!moved && dy != 0) moved = tryEnemyStep(b, boss, 0, dy, boy)
    } else {
      if (dy != 0) moved = tryEnemyStep(b, boss, 0, dy, boy)
      if (!moved && dx != 0) moved = tryEnemyStep(b, boss, dx, 0, boy)
    }
  }
}




onInput("w", () => { move(0, -1) })
onInput("a", () => { move(-1, 0) })
onInput("s", () => { move(0, 1) })
onInput("d", () => { move(1, 0) })




afterInput(() => {
  if (gameOver) return
  let boy = getFirst(player)
  if (!boy) return

  let here = getTile(boy.x, boy.y)

  let hitDoor = here.find(t => t.type == door)
  if (hitDoor) {
    if (keys > 0) {
      keys -= 1
      hitDoor.remove()
      clearTileMemory(boy.x, boy.y)
      playTune(stepSfx)
      drawHUD()
    } else {
      boy.x = prevX
      boy.y = prevY
      playTune(hitSfx)
      return
    }
  }


  
  let hitEnemy = here.find(t => t.type == enemy)
  if (hitEnemy) {
    if (hasSword) {
      hitEnemy.remove()
      clearTileMemory(boy.x, boy.y)
      playTune(stepSfx)
    } else {
      boy.x = prevX
      boy.y = prevY
      hp -= 1
      playTune(hitSfx)
      drawHUD()
      if (hp <= 0) {
        gameOver = true
        addText("DEFEATED!", { x: 5, y: 4, color: color`0` })
      }
      return
    }
  }


  
  let hitBoss = here.find(t => t.type == boss)
  if (hitBoss) {
    if (hasSword) {
      bossHp -= 1
      if (bossHp <= 0) {
        hitBoss.remove()
        clearTileMemory(boy.x, boy.y)
        playTune(winSfx)
      } else {
        boy.x = prevX
        boy.y = prevY
        playTune(hitSfx)
        return
      }
    } else {
      boy.x = prevX
      boy.y = prevY
      hp -= 1
      playTune(hitSfx)
      drawHUD()
      if (hp <= 0) {
        gameOver = true
        addText("DEFEATED!", { x: 5, y: 4, color: color`0` })
      }
      return
    }
  }



  
  let hitKey = here.find(t => t.type == key)
  if (hitKey) {
    keys += 1
    hitKey.remove()
    clearTileMemory(boy.x, boy.y)
    playTune(stepSfx)
    drawHUD()
  }


  
  let hitSword = here.find(t => t.type == sword)
  if (hitSword) {
    hasSword = true
    hitSword.remove()
    clearTileMemory(boy.x, boy.y)
    playTune(winSfx)
    drawHUD()
  }

  
  let hitBoots = here.find(t => t.type == boots)
  if (hitBoots) {
    hasBoots = true
    hitBoots.remove()
    clearTileMemory(boy.x, boy.y)
    updateSolids()
    playTune(winSfx)
    drawHUD()
  }
  

  let hitHeart = here.find(t => t.type == heart)
  if (hitHeart) {
    hp = Math.min(9, hp + 1)
    hitHeart.remove()
    clearTileMemory(boy.x, boy.y)
    playTune(stepSfx)
    drawHUD()
  }

  
  let hitCrown = here.find(t => t.type == crown)
  if (hitCrown) {
    hitCrown.remove()
    gameOver = true
    playTune(winSfx)
    addText("QUEST COMPLETE!", { x: 2, y: 4, color: color`0` })
    return
  }

  
  prevX = boy.x
  prevY = boy.y

  
  if (boy.x == 9 && rx < world[0].length - 1) {
    loadRoom(rx + 1, ry, 1, boy.y)
    return
  } else if (boy.x == 0 && rx > 0) {
    loadRoom(rx - 1, ry, 8, boy.y)
    return
  } else if (boy.y == 7 && ry < world.length - 1) {
    loadRoom(rx, ry + 1, boy.x, 2)
    return
  } else if (boy.y == 1 && ry > 0) {
    loadRoom(rx, ry - 1, boy.x, 6)
    return
  }

  moveEnemies(boy)
})









