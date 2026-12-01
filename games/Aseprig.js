/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Aseprig
@description: A Pixel Art Editor
@author: Ansh
@tags: ['Pixel Art', 'Interactive']
@addedOn: 2026-12-02
*/

const tracker = "T"

let lastPressTime = 0

let tiles = [
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
]

const colors = {
  "4" : {
    "8" : "3",
    "9" : "9",
    "10" : "6",
    "11" : "4",
  },
  "5" : {
    "8" : "3",
    "9" : "C",
    "10" : "F",
    "11" : "D",
  },
  "6" : {
    "8" : "7",
    "9" : "5",
    "10" : "8",
    "11" : "H",
  },
  "7" : {
    "8" : "0",
    "9" : "L",
    "10" : "1",
    "11" : "2",
  }
}

let CurrentColor = "3"


setLegend(
    [ "T", bitmap`
00HH000990002200
0..............0
8..............3
8..............3
0..............0
0..............0
0..............0
D..............C
D..............C
0..............0
0..............0
0..............0
4..............7
4..............7
0..............0
00FF000660005500` ],
    [ "0", bitmap`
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
0000000000000000` ],
    [ "1", bitmap`
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111` ],
    [ "2", bitmap`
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
2222222222222222` ],
    [ "3", bitmap`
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
  3333333333333333` ],
    [ "4", bitmap`
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444
4444444444444444` ],
    [ "5", bitmap`
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555
5555555555555555` ],
    [ "6", bitmap`
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666
  6666666666666666` ],
    [ "7", bitmap`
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
  7777777777777777` ],
    [ "8", bitmap`
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888
  8888888888888888` ],
    [ "9", bitmap`
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999
  9999999999999999` ],
    [ "C", bitmap`
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC` ],
    [ "D", bitmap`
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD
  DDDDDDDDDDDDDDDD` ],
    [ "F", bitmap`
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF
  FFFFFFFFFFFFFFFF` ],
    [ "L", bitmap`
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL
  LLLLLLLLLLLLLLLL` ],
    [ "H", bitmap`
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH
  HHHHHHHHHHHHHHHH` ],
)

setSolids([])

let level = 0
const levels = [
  map`
........0000
........0330
........0330
........0000
...T....3964
........3CFD
........758H
........0L12`
]

setMap(levels[level])

setPushables({
  [ tracker ]: []
})

onInput("w", () => {getFirst(tracker).y -= 1;})
onInput("a", () => {getFirst(tracker).x -= 1;})
onInput("s", () => {getFirst(tracker).y += 1;})
onInput("d", () => {getFirst(tracker).x += 1;})

onInput("k", () => {
  const t = getFirst(tracker);
  if (t) {
    if (t.x < 8){
      let x = t.x
      let y = t.y
      eraseTile(x, y);

    tiles[x][y] = CurrentColor;

    switch (CurrentColor){
    case "0":
      addSprite(x, y, "0");
    case "1":
      addSprite(x, y, "1");
    case "2":
      addSprite(x, y, "2");
    case "3":
      addSprite(x, y, "3");
    case "4":
      addSprite(x, y, "4");
    case "5":
      addSprite(x, y, "5");
    case "6":
      addSprite(x, y, "6");
    case "7":
      addSprite(x, y, "7");
    case "8":
      addSprite(x, y, "8");
    case "9":
      addSprite(x, y, "9");
    case "C":
      addSprite(x, y, "C");
    case "D":
      addSprite(x, y, "D");
    case "F":
      addSprite(x, y, "F");
    case "L":
      addSprite(x, y, "L");
    case "H":
      addSprite(x, y, "H");
    }} else {
      CurrentColor = colors[t.y][t.x];
      
      eraseTile(9, 1);
      eraseTile(9, 2);
      eraseTile(10, 1);
      eraseTile(10, 2);

    switch (CurrentColor){
    case "0":
      addSprite(9, 1, "0");
      addSprite(9, 2, "0");
     addSprite(10, 1, "0");
      addSprite(10, 2, "0");
    case "1":
      addSprite(9, 1, "1");
      addSprite(9, 2, "1");
     addSprite(10, 1, "1");
      addSprite(10, 2, "1");
    case "2":
      addSprite(9, 1, "2");
      addSprite(9, 2, "2");
     addSprite(10, 1, "2");
      addSprite(10, 2, "2");
    case "3":
      addSprite(9, 1, "3");
      addSprite(9, 2, "3");
     addSprite(10, 1, "3");
      addSprite(10, 2, "3");
    case "4":
      addSprite(9, 1, "4");
      addSprite(9, 2, "4");
     addSprite(10, 1, "4");
      addSprite(10, 2, "4");
    case "5":
      addSprite(9, 1, "5");
      addSprite(9, 2, "5");
     addSprite(10, 1, "5");
      addSprite(10, 2, "5");
    case "6":
      addSprite(9, 1, "6");
      addSprite(9, 2, "6");
     addSprite(10, 1, "6");
      addSprite(10, 2, "6");
    case "7":
      addSprite(9, 1, "7");
      addSprite(9, 2, "7");
     addSprite(10, 1, "7");
      addSprite(10, 2, "7");
    case "8":
      addSprite(9, 1, "8");
      addSprite(9, 2, "8");
     addSprite(10, 1, "8");
      addSprite(10, 2, "8");
    case "9":
      addSprite(9, 1, "9");
      addSprite(9, 2, "9");
     addSprite(10, 1, "9");
      addSprite(10, 2, "9");
    case "C":
      addSprite(9, 1, "C");
      addSprite(9, 2, "C");
     addSprite(10, 1, "C");
      addSprite(10, 2, "C");
    case "D":
      addSprite(9, 1, "D");
      addSprite(9, 2, "D");
     addSprite(10, 1, "D");
      addSprite(10, 2, "D");
    case "F":
      addSprite(9, 1, "F");
      addSprite(9, 2, "F");
     addSprite(10, 1, "F");
      addSprite(10, 2, "F");
    case "L":
      addSprite(9, 1, "L");
      addSprite(9, 2, "L");
     addSprite(10, 1, "L");
      addSprite(10, 2, "L");
    case "H":
      addSprite(9, 1, "H");
      addSprite(9, 2, "H");
     addSprite(10, 1, "H");
      addSprite(10, 2, "H");
    }
  }
}});

onInput("l", () => {
  const t = getFirst(tracker);
  if (t) {
    if (t.x < 8){
      let x = t.x
      let y = t.y
      eraseTile(x, y);
      tiles[x][y] = -1;
    }}});

onInput("j", () => {
    const now = Date.now()
    if (now - lastPressTime < 300){
      for (i = 0; i < 8; i++){
        for (j = 0; j < 8; j++){
          eraseTile(i, j)
        }}
      lastPressTime = 0;
      tiles = [
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
[-1, -1, -1, -1, -1, -1, -1, -1],
];
    }
    else {lastPressTime = now;}
});


onInput("i", () => {
  const t = getFirst(tracker);
  CurrentColor = tiles[min(max(t.x, 0), 7)][min(max(t.y, 0), 7)];
  eraseTile(9, 1);
  eraseTile(9, 2);
  eraseTile(10, 1);
  eraseTile(10, 2);

  switch (CurrentColor){
    case "0":
      addSprite(9, 1, "0");
      addSprite(9, 2, "0");
     addSprite(10, 1, "0");
      addSprite(10, 2, "0");
    case "1":
      addSprite(9, 1, "1");
      addSprite(9, 2, "1");
     addSprite(10, 1, "1");
      addSprite(10, 2, "1");
    case "2":
      addSprite(9, 1, "2");
      addSprite(9, 2, "2");
     addSprite(10, 1, "2");
      addSprite(10, 2, "2");
    case "3":
      addSprite(9, 1, "3");
      addSprite(9, 2, "3");
     addSprite(10, 1, "3");
      addSprite(10, 2, "3");
    case "4":
      addSprite(9, 1, "4");
      addSprite(9, 2, "4");
     addSprite(10, 1, "4");
      addSprite(10, 2, "4");
    case "5":
      addSprite(9, 1, "5");
      addSprite(9, 2, "5");
     addSprite(10, 1, "5");
      addSprite(10, 2, "5");
    case "6":
      addSprite(9, 1, "6");
      addSprite(9, 2, "6");
     addSprite(10, 1, "6");
      addSprite(10, 2, "6");
    case "7":
      addSprite(9, 1, "7");
      addSprite(9, 2, "7");
     addSprite(10, 1, "7");
      addSprite(10, 2, "7");
    case "8":
      addSprite(9, 1, "8");
      addSprite(9, 2, "8");
     addSprite(10, 1, "8");
      addSprite(10, 2, "8");
    case "9":
      addSprite(9, 1, "9");
      addSprite(9, 2, "9");
     addSprite(10, 1, "9");
      addSprite(10, 2, "9");
    case "C":
      addSprite(9, 1, "C");
      addSprite(9, 2, "C");
     addSprite(10, 1, "C");
      addSprite(10, 2, "C");
    case "D":
      addSprite(9, 1, "D");
      addSprite(9, 2, "D");
     addSprite(10, 1, "D");
      addSprite(10, 2, "D");
    case "F":
      addSprite(9, 1, "F");
      addSprite(9, 2, "F");
     addSprite(10, 1, "F");
      addSprite(10, 2, "F");
    case "L":
      addSprite(9, 1, "L");
      addSprite(9, 2, "L");
     addSprite(10, 1, "L");
      addSprite(10, 2, "L");
    case "H":
      addSprite(9, 1, "H");
      addSprite(9, 2, "H");
     addSprite(10, 1, "H");
      addSprite(10, 2, "H");
    }
  });

function eraseTile(x, y){
  for (const s of getTile(x, y)){
    if (s.type !== tracker){
      s.remove();
  }}}
