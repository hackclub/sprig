/*
@title: Find the Odd One Out
@description: A Game where you would have to find the odd box and go through it to get to the next level 
@author: Abhishek Goldar
@tags: [Check Yo Eyes, Spot the different]
@addedOn: 13/12/2026
*/

const player = "p"
const box = "b"
const tel = "t"
setLegend(
  [ player, bitmap`
................
................
................
................
......3333......
.....333333.....
.....333303.....
.....000000.....
.....020200.....
.....000000.....
.....000000.....
.....00..00.....
.....00..00.....
................
................
................` ], [ box, bitmap`
................
................
................
................
....9CCCCCC9....
....C9CC2C9C....
....CC9229CC....
....CCCC2CCC....
....CCC92CCC....
....CC9222CC....
....C9CCCC9C....
....9CCCCCC9....
................
................
................
................` ], [ tel, bitmap`
................
................
................
................
....9CCCCCC9....
....C9CC2C9C....
....CC9229CC....
....CCCC2CCC....
....CC292CCC....
....CC9222CC....
....C9CCCC9C....
....9CCCCCC9....
................
................
................
................` ]
)


setSolids([player, box])

let level = 0
const levels = [
  map`
.........
......b..
......t.b
p.....b.b
......b..
.........`,
  map `
........b
........b
........b
p.......b
........t
........b`,
  map  `
........b
..b.b.b.b
..bbb.b.b
p.t.bbb.b
..b.b.b.b
........b`,
  map  `
........t
..b.b.b.b
..b.bbb.b
p.bbb.b.b
..b.b.b.b
........b`,
  map  `
........b
..b.b.b.t
..b.b.b.b
..b.bbb.b
p.bbb.b.b
..b.b.b.b
..b.b.b.b
.........`,
  map  `
........b
b.b.b.b.b
..b.b.b.b
..b.bbt.b
p.bbb.b.b
..b.b.b.b
..b.b.b.b
.........`,
  map  `
....b...b.b
.bb.b.b.b.b
.bb.b.b.b.b
.bb.b.b.t.b
p.b.b.b.b.b
..b.b.b.b.b
..b...b.b.b
..bbbbb...b`,
  map  `
...b...b...
.b.b.b.b.b.
.b.b.b.b.b.
.b.b.b.b.b.
.b.b.b.b.b.
.b.b.b.b.b.
.b.b.b.b.t.
pb...b...bb`,
  map  `
........b...b...
..b.b.b.b.b.b.b.
..b.b.b.b.b.b.b.
..b.bbb.b.b.b.b.
p.bbb.b.b.b.b.b.
..b.b.b.b.b.b.b.
..b.b.b.b.b.b.b.
..........b...bt`,
  map  `
p.b...b...b...b...b
b.b.b.b.b.b.b.b.b.b
b.b.b.b.b.b.b.b.b.b
b...b...b...t...b.b`,
  map  `
........b...........
..b.b.b.b..b.bbb....
..b.b.b.b..b.b.bb...
..b.bbb.b..b.t..b...
p.bbb.b.b..b....b...
..b.b.b.b..bbbb.b...
..b.b.b.b...........
....................`,
  map  `
..bbbbbbbbbbb
..b.........b
..b.bbbbtbb.b
..b.b.....b.b
p.b.bbbbbbb.b
..b.........b
..bbbbbbbbb.b
.............`,
  map  `
.b...b......................
.b.b.b......................
.b.b.b......................
.b.b.b......................
.b.b.b..............b.......
.b.b.b......................
.b.b.b...............b.bbb..
.b.b.b.....b.bb..b...bbb.b..
.b.b.b.......bb.bb......bb..
.b.b.b..b.....bbb.......b...
.b.b.b..b...............b...
.b.b.b.......p..........b...
.b.b.b..................b...
.b.b.b..................b..t
.b.b.b..bb..............b...
.b.b.b...b..............bb..
.b.b.b....b.............bb..
.b.b.b....b............b....
.b.b.bbbbbb.................
...b........................`,
  map  `
...b...bt
.b.b.b.b.
.b.b.b.b.
.b.b.b.b.
pb.b.b.b.
.b.b.b.b.
.b.b.b.b.
.b...b...`
]
const currentLevel = levels[level];
setMap(levels[level])

setPushables({
  [ player ]: []
})

//player1 - movement 
onInput("w", () => {
  getFirst(player).y += -1
});

onInput("s", () => {
  getFirst(player).y += 1
});

onInput("a", () => {
  getFirst(player).x += -1
});

onInput("d", () => {
  getFirst(player).x += 1
});
// End - player1 movement

var tempototal = 100;
    var tempodescendo = setInterval(function(){
    tempototal--;
    clearText(); 
    addText(""+tempototal, { y: 1 , color: color`3` });
      if(tempototal <= 0){ 
        clearInterval(tempodescendo);
        clearTile(getFirst(player).x,getFirst(player).y);
        //clearText() here before 
        addText("Try Again!", { y: 1 , color: color`3` });
    }
    },1000);

afterInput(() => {
  const targetNumber = tilesWith(tel).length;
  const numberCovered = tilesWith(tel, player).length;

  if (numberCovered === targetNumber) {
    // increase the current level number
    level = level + 1;
    const currentLevel = levels[level];

    if (currentLevel !== undefined) {
      setMap(currentLevel);
    } else {
      addText("you win!", { y: 4, color: color`0` });
      clearInterval(tempodescendo);
    }
  }
});
