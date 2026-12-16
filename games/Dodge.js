/*
@title: Dodge
@description: Dodge is a game where you dodge the pizza
@author: Leviathon
@tags: []
@addedOn: 2026-12-6
*/

const player = "p"
const wall = "w"
const background = "n"
const background2 = "b"

setLegend(
  [player, bitmap`
................
................
...00......00...
................
.......33.......
..0..........0..
...0........0...
....0000000.....
................
................
................
................
................
................
................
................`],
  [wall, bitmap`
................
................
................
................
.........66C....
........666C....
.......6636C....
......66366C....
.......6666C....
........636C....
.........66C....
................
................
................
................
................`],
  [background, bitmap`
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777
7777777777777777`],
  [background2, bitmap`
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
0000000000000000`],
)

setMap(map`
........
........
..p.....
........
........`)
setBackground(background);

var speed = 100;
var isGameOver = false;
var r = 0;
var score = 0;

onInput("w", () => {
  getFirst(player).y -= 1;
});

onInput("s", () => {
  getFirst(player).y += 1;
});

function genWall() {
  r = Math.floor(Math.random() * 4);
  addSprite(7, r, wall);
}

function gameLoop() {
  
  getAll(wall).forEach((w) => {
    if (w.x == 0) {
      w.remove();
      score++;
    } else {
      w.x -= 1;
    };
  });

  if (getAll(wall).length == 0) {
    genWall();
  }
  addText(`Score: ${score}`, {x: 9, y: 14,color: color`0`})
  
  const targetNumber = tilesWith(wall).length;
  const numberCovered = tilesWith(wall, player).length;
  if (numberCovered === targetNumber) {
    lost();
  } 
  if(score<10){
    speed -= (100-speed);
    if (!isGameOver) {
    setTimeout(gameLoop, speed);
  }
  }
    else if(score<20){
    speed = 85
    speed -= (85-speed);
    if (!isGameOver) {
    setTimeout(gameLoop, speed);
    }
    addText("easy", {x: 7, y: 1, color: color`2`})
  }
    else if(score<30){
    speed = 75
    speed -= (75-speed);
    if (!isGameOver) {
    setTimeout(gameLoop, speed);
    }
    addText("harder  ", {x: 7, y: 1, color: color`2`})
  }
  else{
    speed = 60
    speed -= (60-speed);
    if (!isGameOver) {
    setTimeout(gameLoop, speed);
    }
    addText("hardest", {x: 7, y: 1, color: color`2`})
  }
}
function lost() {
  isGameOver = true;
  // console.log("You lost");
  setMap(map`
........
........
........
........
........
........
........
........`);
  clearText();
  addText("You lose!", {x: 5, y: 7, color: color`3`})
  addText(`Score: ${score}`, {x: 5, y: 9, color: color`3`})
}
gameLoop()
