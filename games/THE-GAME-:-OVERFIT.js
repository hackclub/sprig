// OVERFIT for Sprig
// W/S walk, A/D turn, J flashlight, I jam it for 5 seconds
// Get five drives, then go back to the elevator.
// It learns which way you turn at junctions. Turn the other way.

const SW = 160, SH = 128, N = 15;
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1]; // east, south, west, north
const TURN = ["AHEAD", "RIGHT", "BACK", "LEFT"];

const rand = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rand(a.length)];

// ---------- Screen: 80 tiles that get redrawn like one 160x128 picture ----------
const KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&()*+,-/:;<=>?@".split("").slice(0, 80);
const px = new Array(SW * SH).fill("0");

function present() {
  const legend = [];
  for (let t = 0; t < 80; t++) {
    const left = (t % 10) * 16, top = Math.floor(t / 10) * 16;
    const rows = [];
    for (let r = 0; r < 16; r++) {
      const at = (top + r) * SW + left;
      rows.push(px.slice(at, at + 16).join(""));
    }
    legend.push([KEYS[t], rows.join("\n")]);
  }
  setLegend(...legend);
}

// ---------- Art ----------
// Walls are 16x16. Digits are brightness, r w c are lights that glow in the dark.
const BLOCK = [
  "2222222222222222",
  "2777777727777777",
  "2766666727666667",
  "2766666727666667",
  "2222222222222222",
  "7777277777772777",
  "6667276666672766",
  "6667276664672766",
  "2222222222222222",
  "2777777727777777",
  "2766466727666667",
  "2766666727666667",
  "1111111111111111",
  "4444444444444444",
  "3333333333333333",
  "3333333333333333"];
const RACK = [
  "1111111111111111",
  "1500000000000051",
  "1577777777777751",
  "15r5511111555w51",
  "1500000000000051",
  "1566666666666651",
  "15w5511111555551",
  "1500000000000051",
  "1500000000000051",
  "1577777777777751",
  "15w5511111555r51",
  "1500000000000051",
  "1566666666666651",
  "15r5511111555551",
  "1500000000000051",
  "1111111111111111"];
const SHUT = [
  "2222222222222222",
  "22220rrrrrr02222",
  "2222000000002222",
  "2000000000000002",
  "2077777007777702",
  "2078666006866702",
  "2078666006866702",
  "2078666006866702",
  "2078666006866702",
  "2078666006866702",
  "2078666006866702",
  "2078666006866702",
  "2078666006866702",
  "2078666006866702",
  "2077777007777702",
  "2000000000000002"];
const OPEN = SHUT.map((r, i) => i < 4 ? r.replace(/r/g, "c") : "20wwwwwwwwwwww02");
const WALLS = [null, BLOCK, RACK, SHUT, OPEN];

// The technician. Arms too long, head too low.
const MAN = [
  "....000000....",
  "...00000000...",
  "...02222110...",
  "...22222211...",
  "...20022001...",
  "...20222021...",
  "...20022001...",
  "...22222211...",
  "...22200211...",
  "...21200211...",
  "....120011....",
  "......11......",
  "..111311311L..",
  ".1111311311LL.",
  ".111113311LLL.",
  ".111112211LLL.",
  ".11111221LLLL.",
  ".111111111LLL.",
  ".11.111C3L.LL.",
  ".11.11133L.LL.",
  ".22.1111CL.11.",
  ".22.1111CL.11.",
  ".22.000000.11.",
  ".22.00L00L.11.",
  ".22.00.00..11.",
  "2121L0.0L.1212",
  "2.21L0.0L.12.2",
  "2.2.00.00..2.2",
  "2...L0.0L....2",
  "....00.00.....",
  "....00.00.....",
  "...000.000...."];
const DISK = [
  ".777777.",
  ".722227.",
  ".777777.",
  ".755557.",
  ".777777.",
  "..5555..",
  "11111111",
  "LLLLLLLL"];

const STONE = "0L12", METAL = "0L1", RUST = "0C3";
const DIM = { "2": "1", "1": "L", "L": "0", "3": "C", "C": "0", "7": "5", "5": "0", "0": "0" };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

// ---------- Sounds ----------
const STEP = tune`
60: C2~60,
1860`;
const NEAR = tune`
90: C2^90 + C#2^90,
90,
90: C2^90,
2610`;
const GRAB = tune`
70: C5-70,
70: G4-70,
70: C4-70,
70: C3-70,
1960`;
const SPOT = tune`
90: C3/90 + C#3/90,
90: F3/90 + F#3/90,
90: B3/90 + C4/90,
90: F#4/90 + G4/90,
2520`;
const DEAD = tune`
120: C2/120 + C#2/120 + F#5/120 + G5/120,
120: C2/120 + C#2/120 + F5/120 + F#5/120,
120: C2/120 + C#2/120 + G5/120 + G#5/120,
120: C2/120 + C#2/120 + F#5/120,
120: C2/120 + C#2/120,
3240`;
const JAMMED = tune`
50: C6-50,
50: F4-50,
50: A5-50,
50: D4-50,
1400`;

// ---------- The brain: counts what you did after your last two turns ----------
let brain = {}, turns = 0, attempts = 0; // kept when you die, gone when you press Run

const memoryKeys = (last) => ["any", "one" + last[1], "two" + last[0] + last[1]];

function predict(last, open) {
  const keys = memoryKeys(last), weight = [0.35, 1, 2.2];
  const score = [1.1, 0.8, 0.12, 0.8]; // what it assumes before it knows you
  let best = -1;
  for (let t = 0; t < 4; t++) {
    for (let k = 0; k < 3; k++) {
      if (brain[keys[k]]) {
        score[t] += weight[k] * brain[keys[k]][t];
      }
    }
    if (open[t] && (best < 0 || score[t] > score[best])) {
      best = t;
    }
  }
  return best;
}

function learn(last, turn) {
  memoryKeys(last).forEach((key) => {
    const old = brain[key] || [0, 0, 0, 0];
    brain[key] = old.map((v, t) => v * 0.88 + (t === turn ? 1 : 0));
  });
  turns++;
}

// ---------- The hall ----------
let walls = [];
const wallAt = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? 1 : walls[y * N + x];

function buildHall() {
  walls = new Array(N * N).fill(1);
  const trail = [[1, 1]];
  walls[N + 1] = 0;
  while (trail.length) {
    const [x, y] = trail[trail.length - 1];
    const ways = [0, 1, 2, 3].filter((d) => {
      const nx = x + DX[d] * 2, ny = y + DY[d] * 2;
      return nx > 0 && ny > 0 && nx < N && ny < N && walls[ny * N + nx];
    });
    if (!ways.length) {
      trail.pop();
    } else {
      const d = pick(ways);
      walls[(y + DY[d]) * N + x + DX[d]] = 0;
      walls[(y + DY[d] * 2) * N + x + DX[d] * 2] = 0;
      trail.push([x + DX[d] * 2, y + DY[d] * 2]);
    }
  }
  for (let y = 1; y < N; y += 2) { // no dead ends, plus some loops
    for (let x = 1; x < N; x += 2) {
      const shut = [0, 1, 2, 3].filter((d) => wallAt(x + DX[d], y + DY[d]));
      const can = shut.filter((d) => x + DX[d] * 2 > 0 && y + DY[d] * 2 > 0 && x + DX[d] * 2 < N && y + DY[d] * 2 < N);
      if (can.length && (shut.length > 2 || Math.random() < 0.2)) {
        const d = pick(can);
        walls[(y + DY[d]) * N + x + DX[d]] = 0;
      }
    }
  }
  walls = walls.map((w, i) => w ? ((i * 7 + Math.floor(i / N) * 3) % 5 < 3 ? 2 : 1) : 0);
}

function distances(x, y) {
  const far = new Array(N * N).fill(-1), queue = [y * N + x];
  far[queue[0]] = 0;
  for (let i = 0; i < queue.length; i++) {
    [1, N, -1, -N].forEach((o) => {
      const c = queue[i] + o;
      if (!walls[c] && far[c] < 0) {
        far[c] = far[queue[i]] + 1;
        queue.push(c);
      }
    });
  }
  return far;
}

// ---------- Game state ----------
let mode = "title", me, it, drives, got, jams, lit, guesses, last, node, heading, camera, quiet;
let note = "", noteTicks = 0, verdict = "", verdictTicks = 0, busy = false, tick = 0, lastStep = 0;
let view = { x: 1.5, y: 1.5, a: 0 };

const say = (text) => { note = text; noteTicks = 28; };
const score = () => (guesses.reduce((a, b) => a + b, 0) + 1.5) / (guesses.length + 3);
const openTurns = (x, y, dir) => [0, 1, 2, 3].map((t) => !wallAt(x + DX[(dir + t) % 4], y + DY[(dir + t) % 4]));
const isChoice = (o) => (o[0] + o[1] + o[3]) > 1;

function newGame() {
  attempts++;
  buildHall();
  const row = 1 + 2 * rand((N - 1) / 2);
  walls[row * N] = 3; // the elevator
  const dir = [0, 1, 3].find((d) => !wallAt(1 + DX[d], row + DY[d]));
  me = { x: 1, y: row, dir: dir };
  view = { x: 1.5, y: row + 0.5, a: dir * Math.PI / 2 };
  const far = distances(1, row);
  const last5 = far.indexOf(Math.max(...far));
  it = { x: last5 % N, y: Math.floor(last5 / N), on: false, hunting: false, stun: 0, wait: 0, goal: null, lost: 0, dir: 0 };
  drives = [];
  let tries = 0;
  while (drives.length < 5) {
    const x = 1 + 2 * rand((N - 1) / 2), y = 1 + 2 * rand((N - 1) / 2);
    tries++;
    if (far[y * N + x] > 4 && drives.every((d) => Math.abs(d.x - x) + Math.abs(d.y - y) > (tries > 200 ? 0 : 4))) {
      drives.push({ x: x, y: y });
    }
  }
  got = 0; jams = 3; lit = true; guesses = []; last = [0, 0]; node = [1, row]; heading = dir; camera = 170; quiet = 0;
  verdictTicks = 0; busy = false; mode = "play";
  say(attempts === 1 ? "FIVE DRIVES. GO HOME" : "YOU CAME BACK");
}

// ---------- Drawing ----------
function draw() {
  const cos = Math.cos(view.a), sin = Math.sin(view.a), plane = 0.7, scale = SW / 2 / plane, mid = SH / 2;
  const torch = lit ? (tick % 37 === 0 ? 0.5 : 1.25) : 0.3;
  const depth = [];
  const liftX = 1.5, liftY = mode === "title" ? -9 : liftRow() + 0.5;
  for (let x = 0; x < SW; x++) {
    const side = (2 * x / SW - 1) * plane, rx = cos - sin * side || 1e-6, ry = sin + cos * side || 1e-6;
    let cx = Math.floor(view.x), cy = Math.floor(view.y), hit = 0, flat = false;
    const sx = rx < 0 ? -1 : 1, sy = ry < 0 ? -1 : 1, ax = Math.abs(1 / rx), ay = Math.abs(1 / ry);
    let tx = (rx < 0 ? view.x - cx : cx + 1 - view.x) * ax, ty = (ry < 0 ? view.y - cy : cy + 1 - view.y) * ay;
    while (!hit) {
      if (tx < ty) { tx += ax; cx += sx; flat = false; } else { ty += ay; cy += sy; flat = true; }
      hit = wallAt(cx, cy);
    }
    const z = Math.max(0.1, flat ? ty - ay : tx - ax), wx = view.x + rx * z, wy = view.y + ry * z;
    depth.push(z);
    let u = flat ? wx - Math.floor(wx) : wy - Math.floor(wy);
    if (flat ? ry > 0 : rx < 0) { u = 1 - u; }
    const art = WALLS[hit], col = Math.min(15, Math.floor(u * 16));
    const h = scale / z, top = mid - h / 2, bottom = mid + h / 2;
    const redAt = Math.hypot(wx - liftX, wy - liftY);
    const lampX = x - SW / 2;
    for (let y = 0; y < SH; y++) {
      const lampY = y - mid - 4, spread = lampX * lampX + lampY * lampY;
      const beam = spread < 1500 ? 1 : spread < 3000 ? 0.62 : spread < 5200 ? 0.34 : 0.14;
      const grain = BAYER[(y & 3) * 4 + (x & 3)];
      let ramp = STONE, bright = 0;
      const red = redAt < 1.2 + grain * 1.8;
      if (y >= top && y < bottom) {
        const row = Math.min(15, Math.floor((y - top) / h * 16)), c = art[row][col];
        if (c === "w") { px[y * SW + x] = "2"; continue; }
        if (c === "r") { px[y * SW + x] = "3"; continue; }
        if (c === "c") { px[y * SW + x] = "7"; continue; }
        ramp = red || (hit === 1 && row > 12) ? RUST : hit === 2 ? METAL : STONE;
        bright = (+c / 8) * (torch * beam / (1 + z * z * 0.14) + (red ? 0.3 : 0.05)) * (flat ? 0.8 : 1) * (red ? 0.7 : 1);
      } else {
        const down = y > mid, d = scale / 2 / Math.max(0.5, Math.abs(y + 0.5 - mid));
        const fx = view.x + rx * d, fy = view.y + ry * d;
        const seam = Math.abs(fx * 2 - Math.round(fx * 2)) < 0.05 || Math.abs(fy * 2 - Math.round(fy * 2)) < 0.05;
        const near = Math.hypot(fx - liftX, fy - liftY) < 1.2 + grain * 1.8;
        ramp = near ? RUST : METAL;
        bright = (seam ? 0.15 : down ? 0.62 : 0.38) * (torch * beam / (1 + d * d * 0.14) + (near ? 0.3 : 0.04)) * (near ? 0.75 : 1);
      }
      px[y * SW + x] = ramp[Math.min(ramp.length - 1, Math.floor(bright * (ramp.length - 1) + grain * 0.95))];
    }
  }
  const things = drives.map((d) => ({ x: d.x + 0.5, y: d.y + 0.5, art: DISK, h: 0.36, w: 0.36, glow: true }));
  if (it.on) {
    things.push({ x: it.x + 0.5, y: it.y + 0.5, art: MAN, h: 0.94, w: 0.42, glow: false });
  }
  things.forEach((t) => {
    const ex = t.x - view.x, ey = t.y - view.y;
    t.z = ex * cos + ey * sin;
    t.s = ey * cos - ex * sin;
  });
  things.sort((a, b) => b.z - a.z);
  things.forEach((t) => {
    if (t.z < 0.2) { return; }
    const size = scale / t.z, w = t.w * size, h = t.h * size, left = SW / 2 + t.s * size - w / 2, top = mid + size / 2 - h;
    const shine = torch / (1 + t.z * t.z * 0.1);
    for (let x = Math.max(0, Math.ceil(left)); x < Math.min(SW, left + w); x++) {
      if (depth[x] < t.z) { continue; }
      const col = Math.min(t.art[0].length - 1, Math.floor((x - left) / w * t.art[0].length));
      for (let y = Math.max(0, Math.ceil(top)); y < Math.min(SH, top + h); y++) {
        let c = t.art[Math.min(t.art.length - 1, Math.floor((y - top) / h * t.art.length))][col];
        if (c === ".") { continue; }
        const level = shine * 2 + BAYER[(y & 3) * 4 + (x & 3)];
        if (!t.glow && level < 2) { c = DIM[c]; }
        if (!t.glow && level < 1) { c = DIM[c]; }
        px[y * SW + x] = c;
      }
    }
  });
}

const liftRow = () => Math.max(0, walls.findIndex((w) => w > 2)) / N | 0;

// The last thing you see
function drawFace(open) {
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      const dx = x - 80, dy = y - 62, grain = BAYER[(y & 3) * 4 + (x & 3)];
      const oval = (cx, cy, w, h) => ((dx - cx) / w) * ((dx - cx) / w) + ((dy - cy) / h) * ((dy - cy) / h) < 1;
      let c = "0";
      if (oval(0, 4, 50, 72)) { c = dx + dy * 0.2 + grain * 30 > 28 ? "L" : dx + grain * 26 > 14 ? "1" : "2"; }
      if (dy < -44 + (dx & 3)) { c = "0"; }
      if (oval(-20, -12, 17, 20) || oval(20, -14, 15, 19)) { c = grain > 0.5 ? "C" : "L"; }
      if (oval(-20, -10, 13, 16) || oval(20, -12, 12, 16)) { c = "0"; }
      if (oval(-18, -8, 2.5, 2.5) || oval(18, -10, 2.5, 2.5)) { c = "2"; }
      if (oval(0, 38, 21, open + 4)) { c = "C"; }
      if (oval(0, 38, 17, open)) {
        c = "0";
        if (!oval(0, 46, 17, open) && (dx + 40) % 6 > 1) { c = "2"; }
        if (!oval(0, 32, 17, open) && (dx + 42) % 6 > 1) { c = "1"; }
      }
      px[y * SW + x] = c;
    }
  }
}

const center = (text, y, c) => addText(text, { x: Math.floor((20 - text.length) / 2), y: y, color: c });

function hud() {
  clearText();
  if (mode === "title") {
    center("OVERFIT", 2, color`2`);
    center("LOUD. FLICKERS.", 4, color`3`);
    center("WS WALK  AD TURN", 11, color`2`);
    center("J LIGHT  I JAM", 12, color`2`);
    center("PRESS I", 14, color`3`);
  } else if (mode === "play") {
    addText("DRIVES " + got + "/5", { x: 0, y: 0, color: color`7` });
    addText("JAM " + jams, { x: 15, y: 0, color: color`2` });
    if (noteTicks > 0) { center(note, 11, color`2`); }
    if (verdictTicks > 0) {
      addText(verdict, { x: 0, y: 15, color: verdict === "IT KNEW" ? color`3` : color`7` });
    } else {
      const o = openTurns(me.x, me.y, heading);
      if (me.x & me.y & 1 && isChoice(o)) {
        addText("IT EXPECTS " + TURN[predict(last, o)], { x: 0, y: 15, color: color`2` });
      }
    }
    addText(compass(), { x: 18, y: 15, color: color`7` });
  } else if (mode === "end") {
    const percent = Math.round(score() * 100);
    center(ending[0], 3, ending[0] === "YOU GOT OUT" ? color`7` : color`3`);
    center(ending[1], 5, color`2`);
    center(ending[2], 6, color`2`);
    center(guesses.length ? "IT HAD YOU " + percent + "%" : "IT NEVER SAW A TURN", 9, color`2`);
    center("I TO GO AGAIN", 13, color`3`);
  }
}

function compass() { // points at the nearest drive, then at the elevator
  let goal = { x: 0, y: liftRow() };
  if (drives.length) {
    goal = drives.slice().sort((a, b) => Math.abs(a.x - me.x) + Math.abs(a.y - me.y) - Math.abs(b.x - me.x) - Math.abs(b.y - me.y))[0];
  }
  const a = Math.atan2(goal.y - me.y, goal.x - me.x) - me.dir * Math.PI / 2;
  return ["^", ">", "v", "<"][((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4];
}

function show() {
  if (mode === "play" || mode === "title") { draw(); }
  if (mode === "end") { px.fill("0"); }
  present();
  hud();
}

// ---------- You ----------
function glide(x, y, a) { // two in-between pictures, so steps are not jumps
  const from = view;
  busy = true;
  const frame = (part) => {
    if (mode !== "play") { return; }
    view = { x: from.x + (x - from.x) * part, y: from.y + (y - from.y) * part, a: from.a + (a - from.a) * part };
    show();
  };
  frame(0.4);
  setTimeout(() => frame(0.75), 60);
  setTimeout(() => {
    if (mode === "play") {
      frame(1);
      view.a = me.dir * Math.PI / 2;
    }
    busy = false;
  }, 125);
}

function turnBody(by) {
  if (mode !== "play" || busy) { return; }
  me.dir = (me.dir + by + 4) % 4;
  glide(view.x, view.y, view.a + by * Math.PI / 2);
}

function walk(way) {
  if (mode !== "play" || busy) { return; }
  const dir = (me.dir + way) % 4, x = me.x + DX[dir], y = me.y + DY[dir];
  if (wallAt(x, y) === 4) { finish(score() < 0.55 ? "out" : "same"); return; }
  if (wallAt(x, y)) {
    if (wallAt(x, y) === 3) { say("NEEDS FIVE DRIVES"); hud(); }
    return;
  }
  if (me.x & me.y & 1) { leaveNode(dir); }
  me.x = x;
  me.y = y;
  quiet = 0;
  playTune(STEP);
  if (it.on && it.x === x && it.y === y && it.stun <= 0) { finish("dead"); return; }
  const found = drives.findIndex((d) => d.x === x && d.y === y);
  if (found >= 0) { grab(found); }
  glide(x + 0.5, y + 0.5, view.a);
}

function leaveNode(dir) { // this is where it scores its guess and learns
  const turn = (dir - heading + 4) % 4, open = openTurns(me.x, me.y, heading);
  if (isChoice(open)) {
    const right = predict(last, open) === turn;
    guesses.push(right ? 1 : 0);
    guesses = guesses.slice(-24);
    learn(last, turn);
    verdict = right ? "IT KNEW" : "IT MISSED";
    verdictTicks = 7;
    if (it.on) {
      if (right) { it.wait -= 3; } else { it.wait += 9; }
    }
  }
  last = [last[1], turn];
  heading = dir;
  node = [me.x, me.y];
}

const PULLED = ["PUT THAT BACK", "I NEED THOSE", "PLEASE", "OK", "THEN STAY WITH ME"];
function grab(i) {
  drives.splice(i, 1);
  say(PULLED[got]);
  got++;
  if (got === 2) { jams++; }
  if (got === 5) { walls = walls.map((w) => w === 3 ? 4 : w); }
  it.on = true;
  camera = Math.min(camera, 60);
  playTune(GRAB);
}

// ---------- It ----------
function canSee() {
  if (it.x !== me.x && it.y !== me.y) { return false; }
  const gap = Math.abs(it.x - me.x) + Math.abs(it.y - me.y), sx = Math.sign(me.x - it.x), sy = Math.sign(me.y - it.y);
  if (gap > (lit ? 8 : 2)) { return false; }
  for (let i = 1; i < gap; i++) {
    if (wallAt(it.x + sx * i, it.y + sy * i)) { return false; }
  }
  return true;
}

function cutOff() { // play your habits forward, meet you at the first spot it can reach in time
  const far = distances(it.x, it.y);
  let x = node[0], y = node[1], dir = heading, past = last.slice();
  for (let i = 1; i < 6 + got; i++) {
    const o = openTurns(x, y, dir);
    const turn = isChoice(o) ? predict(past, o) : Math.max(0, [0, 1, 3, 2].find((t) => o[t]));
    dir = (dir + turn) % 4;
    x += DX[dir] * 2;
    y += DY[dir] * 2;
    past = [past[1], turn];
    if (far[y * N + x] * 6 <= i * 2 * 4) { return [x, y]; }
  }
  return [x, y];
}

function itMoves() {
  if (!it.goal || (it.x === it.goal[0] && it.y === it.goal[1])) {
    it.goal = [1 + 2 * rand((N - 1) / 2), 1 + 2 * rand((N - 1) / 2)];
  }
  const far = distances(it.goal[0], it.goal[1]);
  const way = [0, 1, 2, 3].filter((d) => !wallAt(it.x + DX[d], it.y + DY[d]))
    .sort((a, b) => far[(it.y + DY[a]) * N + it.x + DX[a]] - far[(it.y + DY[b]) * N + it.x + DX[b]])[0];
  it.x += DX[way];
  it.y += DY[way];
  const gap = Math.abs(it.x - me.x) + Math.abs(it.y - me.y);
  if (gap < 5) { playTune(NEAR); }
  if (gap === 0) { finish("dead"); return true; }
  return gap < 9;
}

function everyTick() { // ten times a second
  tick++;
  if (mode !== "play") { return; }
  noteTicks--;
  verdictTicks--;
  quiet++;
  let redraw = noteTicks === 0 || verdictTicks === 0 || tick % 37 < 2;
  if (quiet === 90) { say("WHY DID YOU STOP"); redraw = true; }
  if (!it.on && tick % 10 === 0 && --camera < 145) { it.on = true; say("SOMEONE IS HERE"); redraw = true; }
  if (it.on) {
    if (it.stun > 0) {
      it.stun--;
    } else {
      if (canSee()) {
        if (!it.hunting) { playTune(SPOT); it.wait = 5; }
        it.hunting = true;
        it.lost = 0;
        it.goal = [me.x, me.y];
      } else if (it.hunting) {
        it.lost++;
        if (it.lost < 10) { it.goal = [me.x, me.y]; } else { it.hunting = false; it.goal = cutOff(); }
      }
      camera--;
      if (camera < 0 && !it.hunting) { // the cameras catch you now and then
        camera = 150 - got * 15;
        it.goal = cutOff();
        if (turns > 9 && Math.random() < 0.5) {
          say(pick([turns + " TURNS SO FAR", "WRONG WAY", "KEEP WALKING"]));
        }
      }
      it.wait--;
      if (it.wait <= 0) {
        it.wait = it.hunting ? 4 - (got > 3 ? 1 : 0) : 7 - Math.floor(got / 2);
        if (itMoves()) { redraw = true; }
      }
    }
  }
  if (redraw && mode === "play" && !busy) { show(); }
}

// ---------- Endings ----------
let ending = ["", "", ""];
function finish(how) {
  mode = "scare";
  if (how === "dead") {
    ending = ["IT GOT YOU", got + " OF 5 DRIVES", "IT KEEPS YOUR TURNS"];
    clearText();
    playTune(DEAD);
    drawFace(9);
    present();
    setTimeout(() => { drawFace(20); present(); }, 130);
    setTimeout(() => { drawFace(30); present(); }, 280);
    setTimeout(endScreen, 1100);
  } else {
    ending = how === "out" ? ["YOU GOT OUT", "IT HAD NO IDEA", "WHERE YOU WERE"] : ["SAME HALL", "IT KNEW YOU TOO WELL", "STAY UNDER 55%"];
    endScreen();
  }
}
function endScreen() {
  mode = "end";
  show();
}

// ---------- Buttons ----------
onInput("w", () => walk(0));
onInput("s", () => walk(2));
onInput("a", () => turnBody(-1));
onInput("d", () => turnBody(1));
onInput("j", () => {
  if (mode === "play") {
    lit = !lit;
    if (!busy) { show(); }
  }
});
onInput("i", () => {
  if (mode === "title" || mode === "end") {
    newGame();
    show();
  } else if (mode === "play" && jams > 0 && it.stun <= 0) {
    jams--;
    it.stun = 50;
    it.hunting = false;
    it.goal = null;
    playTune(JAMMED);
    if (!busy) { show(); }
  }
});

// ---------- Start ----------
walls = new Array(N * N).fill(2);
for (let x = 1; x < N - 1; x++) {
  walls[7 * N + x] = 0;
}
[[4, 6], [4, 8], [9, 6], [9, 8]].forEach((c) => { walls[c[1] * N + c[0]] = 0; });
me = { x: 1, y: 7, dir: 0 };
view = { x: 1.6, y: 7.5, a: 0 };
it = { x: 4, y: 7, on: true };
drives = [];
lit = true;
guesses = [];
present();
setMap(KEYS.map((k, i) => k + (i % 10 === 9 ? "\n" : "")).join(""));
show();
setInterval(everyTick, 100);