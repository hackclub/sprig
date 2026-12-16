/*
@title: Don't Touch Red
@author: aashviJ10
@description: Navigate the maze, avoid red tiles and reach the goal.
@tags: ['maze' , 'arcade']
@addedOn: 2026-12-10
*/
const player = "p";
const red = "r";
const goal = "g";
const safe = "s";
const coin = "c";
setLegend(
  [coin, bitmap`
   ................
   ................
   ......6666......
   .....666666.....
   ....66666666....
   ....66666666....
   ....66666666....
   .....666666.....
   ......6666......
   ................
   ................
   ................
   ................
   ................
   ................
   ................
   `],
  [player,bitmap `
   ................
   ................
   .....3333.......
   ....333333......
   ....333333......
   .....3333.......
   ......33........
   .....3333.......
   ....33..33......
   ....33..33......
   .....3333.......
   ......33........
   ................
   .....33.33......
   3333333333333333
   ................ `],
  [red, bitmap `
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   3333333333333333
   `],
  [goal, bitmap `
   4444444444444444
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4000000000000004
   4444444444444444`],
  [safe, bitmap`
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
   ................
   ................
   ................
   ................
   ................
   ................
   `], 
  );
const maps = [
  map`
psscr
rrcrs
ssscc
srrrc
ccssg `,
  map`
psrrc
srrrc
scccs
srrrc
ccssg`,
  map`
pscrc
rrcrs
csccs
rrrcs
scscg`,
];
let currentMap = 0;
let gameOver = false;
let score = 0;
setSolids([]);
function loadMap() {
  let nextMap = Math.floor(Math.random() * maps.length);
  while (nextMap === currentMap) {
    nextMap = Math.floor(Math.random() * maps.length);
  }
  currentMap = nextMap;
  gameOver = false;
  clearText();
  setMap(maps[currentMap]);
}
setMap(maps[currentMap]);
function finishGame(message, color) {
  if (gameOver) return;
  gameOver = true;
  addText(message, {
    y: 7 ,
    color:color
  });
  setTimeout(loadMap, 1500);
}
onInput("w",() => move(0, -1));
onInput("s",() => move(0, 1));
onInput("a",() => move(-1, 0));
onInput("d",() => move(1, 0));
function move(x,y) {
  if (gameOver) return;
  const p = getFirst(player);
  const nextX = p.x + x;
  const nextY = p.y + y;
  if (nextX < 0 || nextX >= width() || nextY < 0 || nextY >= height ()) return;
  const tile = getTile(nextX, nextY);
  if (tile.some(sprite => sprite.type === coin)) {
    const coinSprite = tile.find(sprite => sprite.type === coin);
    coinSprite.remove();
    score = score + 10
  }
  clearText();
  addText("Score:" + score,{
    x:1,
    y:1,
    color: color`6`
  });
  if (tile.some(sprite  => sprite.type === red)) {
    finishGame("Game Over!" ,color `3`);
    return;
  }
  p.x = nextX;
  p.y = nextY;
  if (tile.some(sprite  => sprite.type === goal)) {
    finishGame("YOU WIN!", color `3`);
  }
}

