/*
@title: getting_started
@description: "Getting Started" is a tutorial game that guides players through basic game mechanics.
@author: leo, edits
@tags: ['tutorial']
@addedOn: 2022-07-26

Check the tutorial in the bottom right, the run button is in the top right.
Make sure to remix this tutorial if you want to save your progress!

AI policy: Games submitted to the gallery must be primarily created by the person submitting them. Substantially AI-generated games may not be approved.
*/

// define the sprites in our game
const player = "p";
const taco = 't';
const grass = 'g';
const air = 'a';

// assign bitmap art to each sprite
setLegend(
  [ player, bitmap`
................
................
................
................
................
................
................
..66666.........
..60606.........
..66666...CCC...
..60006..C...C..
..66666.CCCCCCC.
.FFFFFFC9C9C9C9C
.FFFFFFFC9C9C9C.
.FFFFFFF.C9C9C..
.FFFFFFF..CCC...`],
  [ taco, bitmap`
................
................
................
................
................
................
................
......F43C......
.....666C69.....
....66F66F66....
....66666666....
................
................
................
................
................`],
  [ grass, bitmap`
DDDDDDDDDDDDDDDD
DDDDDDDDDD4DDDDD
DDDDDDDDD44DDDDD
44444444444444D4
D444444444444444
444444444D444444
44444D4444444444
44D44444444444D4
44444444444444D4
44444444D4444444
4444D4444444D444
D444444CFCCCCCCC
CCCCCCCFFCFFFCCC
CCCCFFFFFFCCFFFF
CCFFFCCCCFFCCCCF
CFFCCCCCCCFFFFFC`],
  [ air, bitmap`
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
7777777777777777`]
);


// create the game map
const level = map`
........
........
........
........
........
........
...p....
gggggggg`;

setMap(level);
setBackground(air);

setSolids([ player, box, wall ]); // other sprites cannot go inside of these sprites

// allow certain sprites to push certain other sprites
setPushables({
  [player]: []
});



onInput("d", () => {
  getFirst(player).x += 1;
});


onInput("a", () => {
  getFirst(player).x += -1;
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


setPushables({
    [player]: [ box ],
    [box]: [ box ]
});


// these get run after every input
afterInput(() => {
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
      addText("you win!", { y: 4, color: color`3` });
    }
  }
});