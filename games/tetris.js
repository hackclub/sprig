const chars = "0123456789abcdef"
let legend = []
for (let i = 0; i < 16; i++) {
  let rows = []
  for (let y = 0; y < 16; y++) {
    let line = ""
    for (let x = 0; x < 16; x++) {
      let q = (y >= 8 ? 2 : 0) + (x >= 8 ? 1 : 0)
      if ((i >> q) & 1) {
        let bx = x % 8, by = y % 8
        line += (bx === 0 || bx === 7 || by === 0 || by === 7) ? "5" : "4"
      } else {
        line += "."
      }
    }
    rows.push(line)
  }
  legend.push([chars[i], bitmap([rows.join("\n")])])
}
legend.push(["w", bitmap`
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222`])
setLegend(...legend)

const shapes = [
  [[0,0], [1,0], [0,1], [1,1]],
  [[0,0], [-1,0], [1,0], [2,0]],
  [[0,0], [-1,0], [1,0], [0,1]],
  [[0,0], [-1,0], [0,1], [1,1]],
  [[0,0], [1,0], [0,1], [-1,1]],
  [[0,0], [-1,0], [1,0], [-1,1]],
  [[0,0], [-1,0], [1,0], [1,1]]
]

const W = 12, H = 14
let grid = []
for (let y = 0; y < H; y++) {
  let row = []
  for (let x = 0; x < W; x++) row.push(0)
  grid.push(row)
}

let px = 5, py = 0
let piece = shapes[0]
let over = false

function valid(nx, ny, sh) {
  for (let i = 0; i < sh.length; i++) {
    let x = nx + sh[i][0]
    let y = ny + sh[i][1]
    if (x < 0 || x >= W || y < 0 || y >= H) return false
    if (grid[y][x] !== 0) return false
  }
  return true
}

function render() {
  let temp = []
  for (let y = 0; y < H; y++) temp.push(grid[y].slice())
  if (!over) {
    for (let i = 0; i < piece.length; i++) {
      let bx = px + piece[i][0], by = py + piece[i][1]
      if (by >= 0 && by < H && bx >= 0 && bx < W) temp[by][bx] = 1
    }
  }
  let rows = []
  for (let ty = 0; ty < H / 2; ty++) {
    let row = ["w", "w"]
    for (let tx = 0; tx < W / 2; tx++) {
      let mask = temp[ty * 2][tx * 2]
               | (temp[ty * 2][tx * 2 + 1] << 1)
               | (temp[ty * 2 + 1][tx * 2] << 2)
               | (temp[ty * 2 + 1][tx * 2 + 1] << 3)
      row.push(mask === 0 ? "." : chars[mask])
    }
    row.push("w", "w")
    rows.push(row.join(""))
  }
  rows.push("wwwwwwwwww")
  setMap(map([rows.join("\n")]))
  if (over) addText("GAME OVER", { x: 1, y: 3, color: color`3` })
}

function spawn() {
  px = 5
  py = 0
  piece = shapes[Math.floor(Math.random() * shapes.length)]
  if (!valid(px, py, piece)) over = true
  render()
}

function step() {
  if (over) return
  if (valid(px, py + 1, piece)) {
    py++
    render()
  } else {
    for (let i = 0; i < piece.length; i++) {
      grid[py + piece[i][1]][px + piece[i][0]] = 1
    }
    let next = []
    for (let y = 0; y < H; y++) {
      if (grid[y].indexOf(0) !== -1) next.push(grid[y])
    }
    while (next.length < H) {
      let empty = []
      for (let x = 0; x < W; x++) empty.push(0)
      next.unshift(empty)
    }
    grid = next
    spawn()
  }
}

function moveLeft() {
  if (!over && valid(px - 1, py, piece)) { px--; render() }
}

function moveRight() {
  if (!over && valid(px + 1, py, piece)) { px++; render() }
}

function rotate() {
  if (over) return
  let rot = piece.map(p => [-p[1], p[0]])
  if (valid(px, py, rot)) { piece = rot; render() }
}

onInput("a", moveLeft)
onInput("j", moveLeft)
onInput("d", moveRight)
onInput("l", moveRight)
onInput("s", step)
onInput("k", step)
onInput("w", rotate)
onInput("i", rotate)

spawn()

setInterval(() => {
  step()
}, 500)