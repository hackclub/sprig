/*
@title: SUPERPOSITION
@author: adityarai0133-rajput
@description: Flip gravity and shift your mass at the same time in this 9-level quantum puzzle-platformer.
@tags: ['puzzle', 'platformer', 'music']
@addedOn: 2026-12-27
*/
let p = "p", b = "b", w = "w", e = "e", l = "l", s = "s", g = "g";
let big = false, grav = 1, lvl = 0;

setLegend(
  [p, bitmap`
    ................
    ................
    .....000000.....
    ....00000000....
    ....00110110....
    ....00110110....
    ....00000000....
    .....000000.....
    ................
    ................
    ................
    ................
    ................
    ................
    ................
    ................`],
  [b, bitmap`
    .88888888888888.
    8888888888888888
    8881118888111888
    8881118888111888
    8881118888111888
    8888888888888888
    8888888888888888
    8883333333333888
    8888888888888888
    8888888888888888
    .88888888888888.
    ................
    ................
    ................
    ................
    ................`],
  [w, bitmap`
    4444444444444444
    4555555555555554
    4544444444444454
    4545555555555454
    4545555555555454
    4545555555555454
    4545555555555454
    4545555555555454
    4545555555555454
    4545555555555454
    4545555555555454
    4545555555555454
    4545555555555454
    4544444444444454
    4555555555555554
    4444444444444444`],
  [e, bitmap`
    ................
    ..222222222222..
    .22222222222222.
    .22333333333322.
    .22332222223322.
    .22332233223322.
    .22332233223322.
    .22332222223322.
    .22333333333322.
    .22222222222222.
    ..222222222222..
    ................
    ................
    ................
    ................
    ................`],
  [l, bitmap`
    ................
    ................
    ................
    ................
    ................
    ................
    ................
    ................
    ..33..33..33..33
    .333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333`],
  [s, bitmap`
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
    ....66666666....
    ...6666666666...
    ..666666666666..
    .44444444444444.`],
  [g, bitmap`
    5555555555555555
    5..5..5..5..5..5
    5..5..5..5..5..5
    5555555555555555
    5..5..5..5..5..5
    5..5..5..5..5..5
    5555555555555555
    5..5..5..5..5..5
    5..5..5..5..5..5
    5555555555555555
    5..5..5..5..5..5
    5..5..5..5..5..5
    5555555555555555
    5..5..5..5..5..5
    5..5..5..5..5..5
    5555555555555555`]
);

let bgm = tune`
  180: c4-1, e4-1, g4-1, b4-1, a4-1, g4-1, e4-1, d4-1,
  180: c4-1, e4-1, g4-1, c5-1, b4-1, g4-1, e4-1, g4-1
`;

let flipSfx = tune`400: c5-1, g5-1`;
let jumpSfx = tune`300: e4-1, a4-1`;
let winSfx = tune`300: c5-1, e5-1, g5-1, c6-2`;
let dieSfx = tune`300: g3-1, c3-2`;

let maps = [
  map`
    wwwwwwwwwwww
    w..........w
    w..........w
    w.....w....w
    w.p...w..e.w
    wwwwwwwwwwww`,
  map`
    wwwwwwwwwwww
    w..........w
    w.....wwwwww
    w..........w
    w.p..lll.e.w
    wwwwwwwwwwww`,
  map`
    wwwwwwwwwwww
    w....w.....w
    w....w.....w
    w....w.....w
    w.p......e.w
    wwwwwwwwwwww`,
  map`
    wwwwwwwwwwww
    w.......g..w
    w.......g..w
    w.......g..w
    w.p.s...ge.w
    wwwwwwwwwwww`,
  map`
    wwwwwwwwwwww
    w...llll...w
    w..........w
    w...wwww...w
    w.p......e.w
    wwwwwwwwwwww`,
  map`
    wwwwwwwwwwww
    w.......s..w
    w......ww..w
    w......g...w
    w.p.ll.g.e.w
    wwwwwwwwwwww`,
  map`
    wwwwwwwwwwww
    w..w.ll.w..w
    w..w....w..w
    w..........w
    w.p..ll..e.w
    wwwwwwwwwwww`,
  map`
    wwwwwwwwwwww
    w.s.....g..w
    w...ww..g..w
    w...ll..g..w
    w.p.....ge.w
    wwwwwwwwwwww`,
  map`
    wwwwwwwwwwww
    w..w..ll.g.w
    w..w.....g.w
    w.....w..g.w
    w.p.l.wsge.w
    wwwwwwwwwwww`
];

setSolids([p, b, w, g]);

function me() {
  return getFirst(p) || getFirst(b);
}

function load(n) {
  if (n >= maps.length) {
    clearText();
    addText("YOU WIN! GG!", { x: 4, y: 2, color: [0, 255, 130] });
    lvl = 0;
  }
  big = false;
  grav = 1;
  setMap(maps[lvl]);
  clearText();
  addText("LVL " + (lvl + 1) + "/9", { x: 1, y: 0, color: [255, 255, 255] });
}

function fall() {
  let m = me();
  if (!m) return;
  while (true) {
    let ny = m.y + grav;
    let t = getTile(m.x, ny);
    if (t.some(x => x.type == w || x.type == g)) break;
    m.y = ny;
    if (getTile(m.x, m.y).some(x => x.type == l)) {
      playTune(dieSfx);
      load(lvl);
      return;
    }
  }
}

onInput("a", () => {
  me().x -= 1;
  fall();
});

onInput("d", () => {
  me().x += 1;
  fall();
});

onInput("w", () => {
  let m = me();
  if (grav == 1 && getTile(m.x, m.y + 1).some(x => x.type == w || x.type == g)) {
    playTune(jumpSfx);
    m.y -= 2;
    fall();
  }
});

onInput("s", () => {
  let m = me();
  if (grav == -1 && getTile(m.x, m.y - 1).some(x => x.type == w || x.type == g)) {
    playTune(jumpSfx);
    m.y += 2;
    fall();
  }
});

onInput("i", () => {
  let m = me();
  let x = m.x, y = m.y;
  m.remove();
  grav *= -1;
  big = !big;
  addSprite(x, y, big ? b : p);
  playTune(flipSfx);
  fall();
});

onInput("j", () => {
  load(lvl);
});

afterInput(() => {
  let m = me();
  if (!m) return;
  let here = getTile(m.x, m.y);

  if (here.some(x => x.type == l)) {
    playTune(dieSfx);
    load(lvl);
    return;
  }

  if (here.some(x => x.type == s) && big) {
    playTune(winSfx);
    getAll(g).forEach(gate => gate.remove());
    getAll(s).forEach(sw => sw.remove());
  }

  if (here.some(x => x.type == e)) {
    playTune(winSfx);
    lvl++;
    load(lvl);
  }
});

playTune(bgm, Infinity);
load(0);
