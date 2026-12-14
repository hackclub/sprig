/*
@title: Sobokan Game Plus
@description: its the tutorial with all new sprites, custom sound, and MANY MORE LEVELS, some of which are extremely hard!!!
@author: Eh39492
@tags: ['game']
@addedOn: 2026-12-01
*/
//Check the tutorial in the bottom right; the run button is in the top right.
//Make sure to remix this tutorial if you want to save your progress!

//AI policy: Games submitted to the gallery must be primarily created by the person submitting them. Substantially AI-generated games may not be approved.*/
//Define the sprites in our game
const player = "p";
const box = "b";
const goal = "g";
const wall = "w";
const lava = "l";
const myTune = tune`
92.3076923076923,
92.3076923076923: F4~92.3076923076923 + G4~92.3076923076923,
2769.230769230769`;

// assign bitmap art to each sprite
setLegend(
  [player, bitmap`
....3333333333..
...3.3.3..3.3.3.
..3...3....3...3
..3............3
..3.3.3.3.3.3..3
..3..3.3.3.3...3
..3............3
..3.3........3.3
3..3....3...3...
.33......333....
3.......3.......
................
................
................
................
................`],
  [box, bitmap`
...D.........D..
....DD.3.3.DD...
................
...99999999999..
...94...8...79..
...944..8..779..
...9.44.8.77.9..
...9..44877..9..
...98888888889..
...9...7844..9..
...9..778.44.9..
...9.77.8..449..
...977..8...49..
...99999999999..
................
................`],
  [goal, bitmap`
................
................
................
...444444444....
...44....444....
...4......44....
...4.......4....
...4.......4....
...4.......4....
...44......4....
...44......4....
...444....44....
...444444444....
................
................
................`],
  [wall, bitmap`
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
  [lava, bitmap`
................
................
................
................
................
3333...333333333
3333333333333333
3333333333333333
3333333333333333
3333333333333333
..33333333333...
................
................
................
................
................`]
);

// create game levels
let level = 0; // this tracks the level we are on
const levels = [
  map`
..p.
.b.g
llll`,
  map`
p..
.b.
l.g`,
  map`
p.wg
.bw.
....
....`,
  map`
p...
...b
ll.b
llbg`,
  map`
...
.p.
...`,
  map`
p.w.
.b.g
....
l.bg`,
  map`
p.wg
bww.
.b..
....`,
  map`
p..w
.wb.
.bg.
w...`,
  map`
pwg.
.w..
.b..
....`,
  map`
p...
wbbb
bwbg`,
  map`
w..w.p
w.....
w..w.w
w.w.wb
.....w
w..b.g`,
  map`
bw.p
ww.w
w..w
w.ww
.b..
....
ww.w
....
....
w.ww
..ww
..gw`,
  map`
ww.....w....w......w....w....w..............w....w.
.w.w..bw.....w..........w...........w..............
p..w...............w.........w..............w......
wwwlllllllllwwlllllwllllwllllwllllllw............wg`,
  map`
pwwwwwwwwwww
..wwwwwbwwbw
...wwwwbwwbw
..b.wwwbwwbw
....wbwwwwwb
...lwwbwwwbw
..wwwwwbwbww
.wwwwwwwbwww
.wbwwbwwwwwb
.wbbwbwwbwwb
.wbwbbwbwbww
gwbwwbwwbwwb`,
  map`
b.........b
.b.......b.
..b..w..b..
...b...b...
....bgb....
..w.gbg.w..
....bgb....
...b...b...
..b..w..b..
.b.......b.
b....p....b`,
  map`
..........ww......
................b.
..wwwwwwwwwwwwwwwp
....wwwwwwwwww.gwb
................ww
wwwwwwwwwwwww...ww`,
  map`
p
b
g`,
  map`
www.......wwwwwww.....wwwww......w.gg
www.w.w.w....w...w.www...w.....l.w.gg
www.ww.w.www.w.w.w.w.....w.l.w...w...
....www......w.w.www.....w...w...w...
....w...wwwww..w.ww...............w.w
..w..w..w.....ww.ww....w............w
.w.w..w.w.wwwwww.ww....w..wwww.......
w...w.w.w..ww.w..w.....w.............
......w..w..w..w.w.....w.............
......ww.ww.w.w..w.........w...w.....
.w.w..w..w..w..w.w..w................
.w.w.ww.ww..w.w..w..w..www...www.....
.....ww..w.ww..w.w..ww.....l......w..
.....www.w.ww.w..w..ww.l.............
.w.w.w...w..ww...w..ww.....w..w.w....
.w.w.w..www.ww..ww...w.............ll
.....w...ww.ww..w....wwwww..l......ll
.....ww.ww..ww..w....wwwwwwwwwwwwwwww
.w.w.w...w.www..w...wwwwww...........
..w..w...w..ww..w...w................
w....w..w..w.w..w..w.................
w.www..w..w..w.bw..w............www..
w.w...w..w..w...w...wwww...wwwwwww...
w.w....w..w.ww..w................w...
w.wwww..w..www..w...............ww...
w.....w..w..w...w....w..w.....www....
wwwww..w..w.ww..wwwww.ww.wwwwww......
w....w..w.w.w....................ww..
..ww.ww.w.w.wllw...w......wwww...ww..
.wbw.ww.w.w.w..ww..w.....wllllw..ww..
.www.ww.w.w.w..ww..w....wlllllw..ww..
...w.ww.w.w.w..w.w.wlllwllllllw..ww..
ww.w.ww.w.w.w..w..ww...wllllllw..ww..
w..w.ww.w.w.w..w..ww...wllllllw..ww..
..w..ww.w...w..w...w....wlllllw..ww..
.ww.www.w.ww...w...w.....wwllw.......
.ww.www.w.w....w...w......www....ww..
pww.....w.w......................ww..`,
];

// set the map displayed to the current level
const currentLevel = levels[level];
setMap(currentLevel);

setSolids([player, box, wall]); // other sprites cannot go inside of these sprites

// allow certain sprites to push certain other sprites
setPushables({
  [player]: [box],
  [box]: [box]
});

// inputs for player movement control
onInput("w", () => {
  getFirst(player).y -= 1;
  playTune(myTune);
});

onInput("a", () => {
  getFirst(player).x -= 1;
  playTune(myTune);
});

onInput("s", () => {
  getFirst(player).y += 1; // positive y is downwards
  playTune(myTune);
});

onInput("d", () => {
  getFirst(player).x += 1;
  playTune(myTune);
});

// input to reset level
onInput("j", () => {
  const currentLevel = levels[level]; // get the original map of the level

  // make sure the level exists before we load it
  if (currentLevel !== undefined) {
    clearText("");
    setMap(currentLevel);
  }
});

// these get run after every input
afterInput(() => {
  // Reset to the starting level if player touches lava
if (tilesWith(player, lava).length > 0) {
  level = 0;
  setMap(levels[level]);
  return;
}
  // count the number of tiles with goals
  const targetNumber = tilesWith(goal).length;

  // count the number of tiles with goals and boxes
  const numberCovered = tilesWith(goal, box).length;

  // if the number of goals is the same as the number of goals covered
  // all goals are covered and we can go to the next level
  if (numberCovered === targetNumber) {
    // increase the current level number
    level = level + 1;
 
    
    const currentLevel = levels[level];

    // make sure the level exists and if so set the map
    // otherwise, we have finished the last level, there is no level
    // after the last level
    if (currentLevel !== undefined) {
      setMap(currentLevel);
    } else {
      addText("you win!", { y: 4, color: color`0` });
    }
  }
});