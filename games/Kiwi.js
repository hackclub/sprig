/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: Kiwi
@description: Be a good kiwi and shoot UFOs away (click I to shoot and be under UFOs)
@author: PhasedGapple
@tags: ['shooter']
@addedOn: 2026-12-13
*/
function repeat() {
  const player = "p"
  let deadsession = false;
setLegend(
  [ player, bitmap`
................
................
................
................
................
.......4444.....
......44..44....
......4....4....
......4....4....
.....44....4....
....44.....4....
....4......4....
....44....44....
.....44...4.....
.....444444.....
................` ],
  [ "u", bitmap`
................
................
................
................
................
......5555......
.....511115.....
.....511115.....
.....511115.....
.....511115.....
.....511115.....
.....511115.....
....55555555....
....51111115....
...5555555555...
................`],
  [ "d", bitmap`
................
.0.0............
.0.0..0..0.0....
..0..0.0.0.0....
..0...0...00....
................
................
.3...3..........
.3...3..3..3.3..
.3.3.3.3.3.33.3.
..3.3...3..3..3.
................
4444444444444444
5555555555555555
DDDDDDDDDDDDDDDD
7777777777777777`],
  [ "1", bitmap``],
  [ "2", bitmap``],
  [ "3", bitmap``]
)

setSolids([])

const firstRow = [".", ".", ".", ".", ".", "."];
let a1solve1 = 0;
let a1solved1 = true;
let a1solve2 = 0;
let a1solved2 = true;
for (let i = 0; i < 2; i++) {
  let random;
  do {
    random = Math.floor(Math.random() * 6);
  } while (firstRow[random] === "u");
  if (a1solved1)
    {
      a1solve1 = random
      a1solved1 = false;
    }
    else if (a1solved2)
    {
      a1solve2 = random
      a1solved2 = false;
    }
  firstRow[random] = "u";
}
const a2Row = [".", ".", ".", ".", ".", "."];

let a2solve1 = 0;
let a2solved1 = true;
let a2solve2 = 0;
let a2solved2 = true;
for (let i = 0; i < 2; i++) {
  let random;
  do {
    random = Math.floor(Math.random() * 6);
  } while (a2Row[random] === "u");
  if (a2solved1)
    {
      a2solve1 = random
      a2solved1 = false;
    }
    else if (a2solved2)
    {
      a2solve2 = random
      a2solved2 = false;
    }
  a2Row[random] = "u";
}
let a3Row = [".", ".", ".", ".", ".", "."];
let a3solve1 = 0;
let a3solved1 = true;
let a3solve2 = 0;
let a3solved2 = true;
for (let i = 0; i < 2; i++) {
  let random;
  do {
    random = Math.floor(Math.random() * 6);
  } while (a3Row[random] === "u");

  if (a3solved1)
    {
      a3solve1 = random
      a3solved1 = false;
    }
    else if (a3solved2)
    {
      a3solve2 = random
      a3solved2 = false;
    }
  
  a3Row[random] = "u";
}
let a4Row = [".", ".", ".", ".", ".", "."];
let a4solve1 = 0;
let a4solved1 = true;
let a4solve2 = 0;
let a4solved2 = true;
for (let i = 0; i < 2; i++) {
  let random;
  do {
    random = Math.floor(Math.random() * 6);
  } while (a4Row[random] === "u");
  if (a4solved1)
    {
      a4solve1 = random
      a4solved1 = false;
    }
    else if (a4solved2)
    {
      a4solve2 = random
      a4solved2 = false;
    }
  a4Row[random] = "u";
}
let a5Row = [".", ".", ".", ".", ".", "."];
let a5solve1 = 0;
let a5solved1 = true;
let a5solve2 = 0;
let a5solved2 = true;
for (let i = 0; i < 2; i++) {
  let random;
  do {
    random = Math.floor(Math.random() * 6);
  } while (a5Row[random] === "u");
  if (a5solved1)
    {
      a5solve1 = random
      a5solved1 = false;
    }
    else if (a5solved2)
    {
      a5solve2 = random
      a5solved2 = false;
    }
  a5Row[random] = "u";
}


let level = 0
const levels = [
  map`
${firstRow.join("")}
......
p.....`,
  map`
${a2Row.join("")}
......
p.....`,
  map`
${a3Row.join("")}
......
p.....`,
  map`
${a4Row.join("")}
......
p.....`,
  map`
${a5Row.join("")}
......
p.....`,
  map`d`
]

setMap(levels[level])

setPushables({
  [ player ]: []
})

onInput("a", () => {
  if (deadsession)
    return;
  getFirst(player).x += -1
})

onInput("d", () => {
  if (deadsession)
    return;
  getFirst(player).x += 1
})

onInput("i", () => {
  if (deadsession)
    return;
  
  if (level === 0)
  {
    let uselevel = false
    let newlevel = levels[0]
    
    if (!a1solved1)
    {
      if (getFirst(player).x === a1solve1)
      {
        firstRow[getFirst(player).x] = ".";
        a1solved1 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
${firstRow.join("")}
......
p.....`);
    }
    if (!a1solved2)
    {
      if (getFirst(player).x === a1solve2)
      {
        firstRow[getFirst(player).x] = ".";
        a1solved2 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
  ${firstRow.join("")}
  ......
  p.....`);
      }

    if (a1solved1 && a1solved2)
    {
      level = 1
      setMap(levels[1])
    }
  }
  else if (level === 1)
  {
    let uselevel = false
    let newlevel = levels[1]
    
    if (!a2solved1)
    {
      if (getFirst(player).x === a2solve1)
      {
        a2Row[getFirst(player).x] = ".";
        a2solved1 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
${a2Row.join("")}
......
p.....`);
    }
    if (!a2solved2)
    {
      if (getFirst(player).x === a2solve2)
      {
        a2Row[getFirst(player).x] = ".";
        a2solved2 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
  ${a2Row.join("")}
  ......
  p.....`);
      }

    if (a2solved1 && a2solved2)
    {
      level = 2
      setMap(levels[2])
    }
  }
  else if (level === 2)
  {
    let uselevel = false
    let newlevel = levels[2]
    
    if (!a3solved1)
    {
      if (getFirst(player).x === a3solve1)
      {
        a3Row[getFirst(player).x] = ".";
        a3solved1 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
${a3Row.join("")}
......
p.....`);
    }
    if (!a3solved2)
    {
      if (getFirst(player).x === a3solve2)
      {
        a3Row[getFirst(player).x] = ".";
        a3solved2 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
  ${a3Row.join("")}
  ......
  p.....`);
      }

    if (a3solved1 && a3solved2)
    {
      level = 3
      setMap(levels[3])
    }
  }
  else if (level === 3)
  {
    let uselevel = false
    let newlevel = levels[1]
    
    if (!a4solved1)
    {
      if (getFirst(player).x === a4solve1)
      {
        a4Row[getFirst(player).x] = ".";
        a4solved1 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
${a4Row.join("")}
......
p.....`);
    }
    if (!a4solved2)
    {
      if (getFirst(player).x === a4solve2)
      {
        a4Row[getFirst(player).x] = ".";
        a4solved2 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
  ${a4Row.join("")}
  ......
  p.....`);
      }

    if (a4solved1 && a4solved2)
    {
      level = 4
      setMap(levels[4])
    }
  }
  else if (level === 4)
  {
    let uselevel = false
    let newlevel = levels[1]
    
    if (!a5solved1)
    {
      if (getFirst(player).x === a5solve1)
      {
        a5Row[getFirst(player).x] = ".";
        a5solved1 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
${a5Row.join("")}
......
p.....`);
    }
    if (!a5solved2)
    {
      if (getFirst(player).x === a5solve2)
      {
        a5Row[getFirst(player).x] = ".";
        a5solved2 = true
        uselevel = true
      }

      if (uselevel)
        setMap(map`
  ${a5Row.join("")}
  ......
  p.....`);
      }

    if (a5solved1 && a5solved2)
    {
      level = 5
    }
  }
  if (level === 5)
  {
    deadsession = true;
    repeat();
  }
})

afterInput(() => {
  
})
}

repeat()
