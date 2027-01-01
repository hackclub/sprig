/*
@title: Don't be tagged
@author: kabirkkk777
@description: Jus dodge two people who try to chase you
@tags: ['survival', 'dodge', 'arcade']
@addedOn: 2027-01-01
*/
const player = "p"
const enemy = "e"

setLegend(
  [player, bitmap`
................
................
................
.....000........
.....222........
.....222........
.....C7C........
.....C7C........
.....777........
.....7.7........
.....7.7........
................
................
................
................
................`],
  [enemy, bitmap`
................
................
.....000........
.....222........
.....222........
.....939........
.....939........
.....333........
.....C.C........
.....C.C........
................
................
................
................
................
................`]
)
addText("DONT GET TAGGED", {
  x: 2,
  y: 1,
  color: color`3`
})
setMap(map`
p.......
........
........
........
........
........
.......e
......e.`)

let gameOver = false
let seconds = 0
const scoreTimer = setInterval(() => {
  if (gameOver) return
  seconds += 1
}, 1000)



onInput("w", () => {
if (gameOver) return 
  const p = getFirst(player)
  if (p.y > 0) {
    p.y -= 1
  }
})

onInput("s", () => {
if (gameOver) return
  const p = getFirst(player)
  if (p.y < 7) {
    p.y += 1
  }
})

onInput("a", () => {
 if (gameOver) return 
  const p = getFirst(player)
  if (p.x > 0) {
    p.x -= 1
  }
})

onInput("d", () => {

  const p = getFirst(player)
  if (p.x < 7) {
    p.x += 1
  }
})
 const p = getFirst(player)
                 
let enemyTurn = 0
 

const enemyTimer = setInterval(() => {
  if (gameOver) return

  const p = getFirst(player)
  const enemies = getAll(enemy)

  enemies.forEach((e, i) => {
    const other = enemies[1 - i]

    const dx = p.x - e.x
    const dy = p.y - e.y

    let nx = e.x
    let ny = e.y

    if (Math.abs(dx) >= Math.abs(dy)) {
      nx += Math.sign(dx)
    } else {
      ny += Math.sign(dy)
    }

    if (nx === other.x && ny === other.y) {
      nx = e.x
      ny = e.y

      if (dx !== 0) nx += Math.sign(dx)
      else ny += Math.sign(dy)
    }

    if (
      !(nx === other.x && ny === other.y) &&
      nx >= 0 && nx < 8 &&
      ny >= 0 && ny < 8
    ) {
      e.x = nx
      e.y = ny
    }
  })

  if (enemies.some(e => e.x === p.x && e.y === p.y)) {
    gameOver = true
    clearInterval(enemyTimer)
clearInterval(scoreTimer)
   
    
    addText("YOU GOT TAGGED!", {
      x: 2,
      y: 6,
      color: color`3`
    })
addText("Survived: " + seconds + " sec", {
  x: 2,
  y: 7,
  color: color`3`
})
  }

}, 500)


setInterval(() => {
  const p = getFirst(player)
  const enemies = getAll(enemy)

  enemies.forEach((e, i) => {
    const other = enemies[1 - i]

    const dx = p.x - e.x
    const dy = p.y - e.y

    let nx = e.x
    let ny = e.y

    if (Math.abs(dx) >= Math.abs(dy)) {
      nx += Math.sign(dx)
    } else {
      ny += Math.sign(dy)
    }

    // Don't move onto the other enemy
    if (nx === other.x && ny === other.y) {
      nx = e.x
      ny = e.y

      if (dx !== 0) nx += Math.sign(dx)
      else ny += Math.sign(dy)
    }

    if (
      !(nx === other.x && ny === other.y) &&
      nx >= 0 && nx < 8 &&
      ny >= 0 && ny < 8
    ) {
      e.x = nx
      e.y = ny
    }
  })
}, 500)
