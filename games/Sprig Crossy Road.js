/*
@title: Sprig Crossy Road
@description: Sprig Crossy Road is an endless arcade hopper where players dodge traffic, ride drifting river logs, and outrun speeding trains across a procedurally generated world. Choose from 4 animated characters, collect spinning coins, and push your high score as far as you can without getting caught by the eagle.
@author: Ethan_Dupe
@tags: ['arcade']
@addedOn: 2026-12-05
Keys:
- W or I to hop forward (and start / restart)
- S or K to hop backward
- A or J to hop left (and switch character on title)
- D or L to hop right (and switch character on title)
Objective:
- Hop as far forward as possible to beat your high score (BEST).
- Dodge cars, taxis, police cars, trucks, and trains on roads and railways.
- Ride moving logs and hop across lilypads to cross rivers without falling in.
- Collect spinning gold coins along the way.
- Keep moving—standing still too long will summon the eagle.
*/

// Crossy Road Port for Sprig
// Controls: W/A/S/D or I/J/K/L to hop, W/I to start/restart, A/D or J/L to select character on title

// ============================================================================
// 1. SPRIG PALETTE REFERENCE (Canonical hackclub/sprig palette.ts)
// ============================================================================
// 0: Black (#000000)      L: Dark Grey (#495057)  1: Light Grey (#91979C) 2: White (#F8F9FA)
// 3: Red (#EB2C47)        C: Brown (#8B412E)      7: Light Blue (#19B1F8) 5: Dark Blue (#1315E0)
// 6: Yellow (#FEE610)     F: Olive (#958C32)      4: Light Green (#2DE13E) D: Dark Green (#1D9410)
// 8: Pink (#F56DBB)       H: Purple (#AA3AC5)     9: Orange (#F57117)     .: Transparent

// ============================================================================
// 2. BITMAP DEFINITIONS (16x16 Voxel-Style Pixel Art)
// ============================================================================

const SPRITES = {
  // --- UI / HUD FRAMES ---
  hud_bar: bitmap`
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
LLLLLLLLLLLLLLLL`,

  ui_top: bitmap`
LLLLLLLLLLLLLLLL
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
0000000000000000`,

  ui_panel: bitmap`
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
0000000000000000`,

  // --- TERRAIN ---
  grass_a: bitmap`
4444444444444444
44D4444444444444
444444444D444444
4444444444444444
44444D4444444444
44444444444444D4
44D4444444444444
4444444444444444
44444444D4444444
444D444444444444
4444444444444444
444444444444D444
4D44444444444444
44444444D4444444
4444444444444444
DDDDDDDDDDDDDDDD`,

  grass_b: bitmap`
4444444444444444
44444D4444444444
4444444444444444
44D444444444D444
4444444444444444
44444444D4444444
4444D44444444444
44444444444444D4
4444444444444444
4D4444444D444444
4444444444444444
4444D44444444444
444444444444D444
44D4444444444444
4444444444444444
DDDDDDDDDDDDDDDD`,

  grass_flower: bitmap`
4444444444444444
4442244444448844
4426624444486684
4442244444448844
444D44444444D444
4444444444444444
4444444444444444
4444444224444444
4444442662444444
4444444224444444
4444444D44444444
4444444444444444
44D444444444D444
4444444444444444
4444444444444444
DDDDDDDDDDDDDDDD`,

  road: bitmap`
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
L111LLLLLL111LLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
0000000000000000`,

  water_a: bitmap`
7777777777777777
7777777777777777
7722277777777777
7777777777222777
7777777777777777
7777775557777777
7777777777777777
7227777777777777
7777777772222777
7777777777777777
7777555577777777
7777777777777722
7777777777777777
7777772227777777
7777777777777777
5555555555555555`,

  water_b: bitmap`
7777777777777777
7777777777777777
7777772227777777
7777777777777722
7777777777777777
7755557777777777
7777777777777777
7777227777777777
7777777777772222
7777777777777777
7777777755557777
7722777777777777
7777777777777777
7777777777222777
7777777777777777
5555555555555555`,

  rail: bitmap`
1L111L1111L111L1
1LC11LC111LC11LC
2222222222222222
LLLLLLLLLLLLLLLL
1LC11LC111LC11LC
L1C11LC11LLC11LC
1LC1LLC111LC1LLC
1LC11LC1L1LC11LC
1LC11LC111LC11LC
LLC11LC11LLC11LC
1LC1LLC111LC11LC
2222222222222222
LLLLLLLLLLLLLLLL
1LC11LC111LC11LC
L111L111L111L111
0000000000000000`,

  rail_warn_a: bitmap`
1L111333333111L1
1LC13332233311LC
2222332222332222
LLLL33333333LLLL
1LC110C1110C11LC
L1C11LC11LLC11LC
1LC1LLC111LC1LLC
1LC11LC1L1LC11LC
1LC11LC111LC11LC
LLC11LC11LLC11LC
1LC1LLC111LC11LC
2222222222222222
LLLLLLLLLLLLLLLL
1LC11LC111LC11LC
L111L111L111L111
0000000000000000`,

  rail_warn_b: bitmap`
1L111666666111L1
1LC16622226611LC
2222662332662222
LLLL66666666LLLL
1LC110C1110C11LC
L1C11LC11LLC11LC
1LC1LLC111LC1LLC
1LC11LC1L1LC11LC
1LC11LC111LC11LC
LLC11LC11LLC11LC
1LC1LLC111LC11LC
2222222222222222
LLLLLLLLLLLLLLLL
1LC11LC111LC11LC
L111L111L111L111
0000000000000000`,

  // --- OBSTACLES & PROPS ---
  tree: bitmap`
.....444444.....
...4444444444...
..444444444444..
..4444DDDD4444..
.4444DDDDDD4444.
.444DDDDDDDD444.
.44DDDDDDDDDD44.
..DDDDDDDDDDDD..
...DDDDDDDDDD...
.....DDCCDD.....
......CCCC......
......CCCC......
......CCCC......
.....LCCCCL.....
....LLLLLLLL....
................`,

  rock: bitmap`
................
................
......2222......
....22111122....
...211111111L...
..2111111111LL..
..111111111LLL..
.111111111LLLLL.
.11111111LLLLLL.
.L111111LLLLLLL.
..LLLLLLLLLLLL..
...LLLLLLLLLL...
....00000000....
................
................
................`,

  lilypad: bitmap`
................
....DDDDDDDD....
..DD44444444DD..
.D44444444444DD.
.D44444884444DD.
DD44448228444DDD
DD44444684444DDD
DD444444444444DD
DD444444444444DD
.DD4444444444DD.
.DDD44444444DDD.
..DDDDDDDDDDDD..
....DDDDDDDD....
................
................
................`,

  log_l: bitmap`
................
..CCCCCCCCCCCCCC
.CF9999999999999
.CF9C9C9999C999C
.CF9999999999999
.CF999C999999C99
.CCCCCCCCCCCCCCC
.CCCCCCCCCCCCCCC
.C00000000000000
..00000000000000
................
................
................
................
................
................`,

  log_m: bitmap`
................
CCCCCCCCCCCCCCCC
9999999999999999
99C9999C9999C999
9999999999999999
9999C9999C9999C9
CCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCC
0000000000000000
0000000000000000
................
................
................
................
................
................`,

  log_r: bitmap`
................
CCCCCCCCCCCCCC..
99999999999999C.
999C9999C99999C.
99999999999999C.
99999C9999C999C.
CCCCCCCCCCCCCCC.
CCCCCCCCCCCCCCC.
00000000000000C.
00000000000000..
................
................
................
................
................
................`,

  coin_a: bitmap`
................
................
.....666666.....
....66622666....
...6662666666...
...6662669666...
...6662669666...
...6662669666...
...6662669666...
...6666669666...
....66699666....
.....666666.....
......9999......
................
................
................`,

  coin_b: bitmap`
................
................
.......66.......
......6266......
......6266......
......6269......
......6269......
......6269......
......6269......
......6669......
......6699......
.......66.......
.......99.......
................
................
................`,

  // --- VEHICLES (RIGHT-FACING & LEFT-FACING) ---
  car_red_r: bitmap`
................
....3333333.....
...337777733....
..33777777733...
.33333333333366.
.93333333333366.
.33333333333333.
.33333333333333.
..000333333000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  car_red_l: bitmap`
................
.....3333333....
....337777733...
...33777777733..
.66333333333333.
.66333333333339.
.33333333333333.
.33333333333333.
..000333333000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  car_blue_r: bitmap`
................
....5555555.....
...557722755....
..55777227755...
.55555555555566.
.35555555555566.
.77777777777777.
.55555555555555.
..000555555000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  car_blue_l: bitmap`
................
.....5555555....
....557227755...
...55772277755..
.66555555555555.
.66555555555553.
.77777777777777.
.55555555555555.
..000555555000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  taxi_r: bitmap`
......0606......
....6666666.....
...667777766....
..66777777766...
.66666666666622.
.60606060606022.
.66666666666666.
.99999999999999.
..000999999000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  taxi_l: bitmap`
......6060......
.....6666666....
....667777766...
...66777777766..
.22666666666666.
.22060606060606.
.66666666666666.
.99999999999999.
..000999999000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  police_r: bitmap`
......3377......
....0000000.....
...007777700....
..22777777722...
.22222222222266.
.00002222200066.
.00000000000000.
.00000000000000.
..000000000000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  police_r_b: bitmap`
......7733......
....0000000.....
...007777700....
..22777777722...
.22222222222266.
.00002222200066.
.00000000000000.
.00000000000000.
..000000000000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  police_l: bitmap`
......7733......
.....0000000....
....007777700...
...22777777722..
.66222222222222.
.66000222220000.
.00000000000000.
.00000000000000.
..000000000000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  police_l_b: bitmap`
......3377......
.....0000000....
....007777700...
...22777777722..
.66222222222222.
.66000222220000.
.00000000000000.
.00000000000000.
..000000000000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  truck_cab_r: bitmap`
................
.DDDDDDDDD......
.DDDDDDDDD77....
.DDDDDDDDD777...
.DDDDDDDDDDDD66.
.DDDDDDDDDDDD66.
.44444444444444.
.11111111111111.
..000111111000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  truck_trailer_r: bitmap`
................
.22222222222222.
.2LLLLLLLLLLLL2.
.2L2222222222L2.
.2L2222222222L2.
.22222222222222.
.11111111111111.
.LLLLLLLLLLLLLL.
..000111111000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  truck_cab_l: bitmap`
................
......DDDDDDDDD.
....77DDDDDDDDD.
...777DDDDDDDDD.
.66DDDDDDDDDDDD.
.66DDDDDDDDDDDD.
.44444444444444.
.11111111111111.
..000111111000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  truck_trailer_l: bitmap`
................
.22222222222222.
.2LLLLLLLLLLLL2.
.2L2222222222L2.
.2L2222222222L2.
.22222222222222.
.11111111111111.
.LLLLLLLLLLLLLL.
..000111111000..
..0L0......0L0..
..000......000..
................
................
................
................
................`,

  train_engine: bitmap`
..333333333333..
.33333333333333.
.33777777777733.
.33777777777733.
.33333333333333.
6633333333333366
.99999999999999.
.11111111111111.
..000.0000.000..
..0L0.0LL0.0L0..
..000.0000.000..
................
................
................
................
................`,

  train_car: bitmap`
.55555555555555.
.55555555555555.
.55775577557755.
.55775577557755.
.55555555555555.
.22222222222222.
.55555555555555.
.11111111111111.
..000.0000.000..
..0L0.0LL0.0L0..
..000.0000.000..
................
................
................
................
................`,

  // --- PLAYER: CHICKEN ---
  chicken_idle: bitmap`
......333.......
.....33333......
.....22222......
....2022202.....
....2299922.....
.....22322......
....2222222.....
...222111222....
...222222222....
....2222222.....
.....22222......
.....9...9......
....999.999.....
....LLL.LLL.....
................
................`,

  chicken_hop: bitmap`
......333.......
.....33333......
.....22222......
....2022202.....
....2299922.....
.....22322......
....2222222.....
...222111222....
....2222222.....
.....9...9......
....99...99.....
................
................
.....LLLLL......
....LLLLLLL.....
................`,

  chicken_squash: bitmap`
................
................
................
......333.......
.....33333......
....2222222.....
...202222202....
...222999222....
..22222322222...
..22211111222...
...222222222....
....99...99.....
...999L.L999....
....LLLLLLL.....
................
................`,

  // --- PLAYER: DUCK ---
  duck_idle: bitmap`
................
.....DDDDD......
....DDDDDDD.....
....D0DDD0D.....
....DD999DD.....
.....22222......
....CCCCCCC.....
...CCCFFFCCC....
...CCCCCCCCC....
....CCCCCCC.....
.....CCCCC......
.....9...9......
....999.999.....
....LLL.LLL.....
................
................`,

  duck_hop: bitmap`
.....DDDDD......
....DDDDDDD.....
....D0DDD0D.....
....DD999DD.....
.....22222......
....CCCCCCC.....
...CCCFFFCCC....
....CCCCCCC.....
.....9...9......
....99...99.....
................
................
................
.....LLLLL......
....LLLLLLL.....
................`,

  duck_squash: bitmap`
................
................
................
.....DDDDD......
....DDDDDDD.....
...D0DDDDD0D....
...DDD999DDD....
....2222222.....
..CCCCCCCCCCC...
..CCCFFFFFCCC...
...CCCCCCCCC....
....99...99.....
...999L.L999....
....LLLLLLL.....
................
................`,

  // --- PLAYER: FROG ---
  frog_idle: bitmap`
................
................
....DD...DD.....
...D02D.D20D....
...D4444444D....
..D444DDD444D...
..D422222224D...
...D4444444D....
..DD.44444.DD...
..D..44444..D...
.DD..DD.DD..DD..
.D0D.DD.DD.D0D..
.....LL.LL......
................
................
................`,

  frog_hop: bitmap`
....DD...DD.....
...D02D.D20D....
...D4444444D....
..D444DDD444D...
..D422222224D...
...D4444444D....
....D44444D.....
...DD.....DD....
...D.......D....
................
................
................
.....LLLLL......
....LLLLLLL.....
................
................`,

  frog_squash: bitmap`
................
................
................
................
....DD...DD.....
...D02D.D20D....
..D444DDD444D...
..D422222224D...
.D44444444444D..
.DDD.44444.DDD..
.D0D.DD.DD.D0D..
..DD.LL.LL.DD...
.....LLLLL......
................
................
................`,

  // --- PLAYER: ROBOT ---
  robot_idle: bitmap`
.......3........
.......L........
....LLLLLLL.....
...L1111111L....
...L1772771L....
...L1111111L....
....LLLLLLL.....
...111111111....
..11LL111LL11...
..11LL111LL11...
...111111111....
....LL...LL.....
...LLL...LLL....
...000...000....
................
................`,

  robot_hop: bitmap`
.......3........
.......L........
....LLLLLLL.....
...L1111111L....
...L1772771L....
...L1111111L....
....LLLLLLL.....
...111111111....
..11LL111LL11...
....LL...LL.....
...LLL...LLL....
................
................
.....LLLLL......
....LLLLLLL.....
................`,

  robot_squash: bitmap`
................
................
.......3........
.......L........
....LLLLLLL.....
...L1111111L....
...L1772771L....
...L1111111L....
..11111111111...
..11LLLLLLL11...
...111111111....
...LLL...LLL....
...000...000....
................
................
................`,

  // --- EFFECTS ---
  splat: bitmap`
................
................
..3...3..3......
...3.3993.3.....
.3..396693..3...
..3396226933....
..3962332693....
.339633336933...
..3392222933....
...33999933.....
..3..3333..3....
.3....33....3...
................
................
................
................`,

  splash: bitmap`
................
................
....2......2....
..2...2..2...2..
....72222227....
..272277772272..
.27277777777272.
..277752257772..
...2225555222...
..722222222227..
....55555555....
................
................
................
................
................`,

  eagle: bitmap`
.L............L.
LLL..........LLL
LCLL........LLCL
.LCCLL....LLCCL.
..LCCCLLLLCCCL..
...LCCCCCCCCL...
....LC2222CL....
.....L2002L.....
......C66C......
.......99.......
................
................
................
................
................
................`
};

// ============================================================================
// 3. LEGEND, TILE KEYS & BACKGROUND
// ============================================================================

const TILES = {
  HUD_BAR: "_",
  UI_TOP: "^",
  UI_PANEL: "u",
  EAGLE: "!",
  SPLAT: "*",
  SPLASH: "~",
  PLAYER_IDLE: "P",
  PLAYER_HOP: "H",
  PLAYER_SQUASH: "S",
  COIN_A: "c",
  COIN_B: "C",
  TRAIN_ENG: "E",
  TRAIN_CAR: "X",
  CAR_RED_R: "1",
  CAR_RED_L: "2",
  CAR_BLUE_R: "3",
  CAR_BLUE_L: "4",
  TAXI_R: "5",
  TAXI_L: "6",
  POLICE_R: "7",
  POLICE_R_B: "B",
  POLICE_L: "8",
  POLICE_L_B: "Q",
  TRUCK_CAB_R: "9",
  TRUCK_TRL_R: "0",
  TRUCK_CAB_L: "q",
  TRUCK_TRL_L: "p",
  TREE: "T",
  ROCK: "R",
  LILYPAD: "L",
  LOG_L: "(",
  LOG_M: "=",
  LOG_R: ")",
  RAIL_WARN_A: "a",
  RAIL_WARN_B: "b",
  RAIL: "t",
  WATER_A: "w",
  WATER_B: "v",
  ROAD: "r",
  FLOWER: "f",
  GRASS_A: "g",
  GRASS_B: ","
};

const EMPTY_VIEW = map`
..........
..........
..........
..........
..........
..........
..........
..........`;

const CHARACTERS = [
  { name: "CHICKEN", idle: SPRITES.chicken_idle, hop: SPRITES.chicken_hop, squash: SPRITES.chicken_squash },
  { name: "DUCK", idle: SPRITES.duck_idle, hop: SPRITES.duck_hop, squash: SPRITES.duck_squash },
  { name: "FROG", idle: SPRITES.frog_idle, hop: SPRITES.frog_hop, squash: SPRITES.frog_squash },
  { name: "ROBOT", idle: SPRITES.robot_idle, hop: SPRITES.robot_hop, squash: SPRITES.robot_squash }
];

// Topmost sprites MUST appear FIRST in setLegend (index 0 renders ON TOP)
function applyLegend(charIdx) {
  const ch = CHARACTERS[charIdx];
  setLegend(
    [TILES.HUD_BAR, SPRITES.hud_bar],
    [TILES.UI_TOP, SPRITES.ui_top],
    [TILES.UI_PANEL, SPRITES.ui_panel],
    [TILES.EAGLE, SPRITES.eagle],
    [TILES.SPLAT, SPRITES.splat],
    [TILES.SPLASH, SPRITES.splash],
    [TILES.PLAYER_IDLE, ch.idle],
    [TILES.PLAYER_HOP, ch.hop],
    [TILES.PLAYER_SQUASH, ch.squash],
    [TILES.COIN_A, SPRITES.coin_a],
    [TILES.COIN_B, SPRITES.coin_b],
    [TILES.TRAIN_ENG, SPRITES.train_engine],
    [TILES.TRAIN_CAR, SPRITES.train_car],
    [TILES.CAR_RED_R, SPRITES.car_red_r],
    [TILES.CAR_RED_L, SPRITES.car_red_l],
    [TILES.CAR_BLUE_R, SPRITES.car_blue_r],
    [TILES.CAR_BLUE_L, SPRITES.car_blue_l],
    [TILES.TAXI_R, SPRITES.taxi_r],
    [TILES.TAXI_L, SPRITES.taxi_l],
    [TILES.POLICE_R, SPRITES.police_r],
    [TILES.POLICE_R_B, SPRITES.police_r_b],
    [TILES.POLICE_L, SPRITES.police_l],
    [TILES.POLICE_L_B, SPRITES.police_l_b],
    [TILES.TRUCK_CAB_R, SPRITES.truck_cab_r],
    [TILES.TRUCK_TRL_R, SPRITES.truck_trailer_r],
    [TILES.TRUCK_CAB_L, SPRITES.truck_cab_l],
    [TILES.TRUCK_TRL_L, SPRITES.truck_trailer_l],
    [TILES.TREE, SPRITES.tree],
    [TILES.ROCK, SPRITES.rock],
    [TILES.LILYPAD, SPRITES.lilypad],
    [TILES.LOG_L, SPRITES.log_l],
    [TILES.LOG_M, SPRITES.log_m],
    [TILES.LOG_R, SPRITES.log_r],
    [TILES.RAIL_WARN_A, SPRITES.rail_warn_a],
    [TILES.RAIL_WARN_B, SPRITES.rail_warn_b],
    [TILES.RAIL, SPRITES.rail],
    [TILES.WATER_A, SPRITES.water_a],
    [TILES.WATER_B, SPRITES.water_b],
    [TILES.ROAD, SPRITES.road],
    [TILES.FLOWER, SPRITES.grass_flower],
    [TILES.GRASS_A, SPRITES.grass_a],
    [TILES.GRASS_B, SPRITES.grass_b]
  );
  setBackground(TILES.GRASS_A);
}

// ============================================================================
// 4. AUDIO TUNES (Standard Sprig ms durations & empty rests)
// ============================================================================

const TUNE_HOP = tune`60: c5~50`;
const TUNE_COIN = tune`80: e5~70, 110: g5~100`;
const TUNE_TRAIN = tune`110: a5/90, 70:, 110: a5/90`;
const TUNE_SPLAT = tune`90: g3/80, 90: e3/80, 140: c3/130`;
const TUNE_SPLASH = tune`90: c4~80, 90: g3~80, 140: d3~130`;

// ============================================================================
// 5. GAME STATE & PROCEDURAL WORLD GENERATION
// ============================================================================

const VIEW_W = 10;
const VIEW_H = 8;
const ALL_OPEN_MASK = 1023; // 0x3FF (10 columns)
const IDLE_WARN_TICKS = 36;
const IDLE_EAGLE_TICKS = 54;
const DEAD_COOLDOWN_TICKS = 3;

let state = "TITLE"; // TITLE | PLAYING | DEAD
let selectedChar = 0;
let score = 0;
let bestScore = 0;
let coins = 0;
let deathReason = "";

let playerX = 4;
let playerWorldY = 0; // increases as player moves forward
let cameraWorldY = -1; // bottom playable row (sy = 7) in world coordinates
let hopAnimTicks = 0;
let idleTicks = 0;
let deadTicks = 0;
let globalTick = 0;

// Biome generator state
let genBiomeType = "ROAD";
let genBiomeLeft = 0;

// World lanes stored as a map from worldY -> lane object
let lanes = {};

// Per-cell sprite stack cache for diffed clearTile + addSprite rendering
let prevLayers = [];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getLaneOpenMask(lane) {
  if (!lane) return ALL_OPEN_MASK;
  if (lane.type === "GRASS") {
    let mask = 0;
    for (let x = 0; x < VIEW_W; x++) {
      if (lane.obs[x] === 0) mask |= (1 << x);
    }
    return mask;
  }
  if (lane.type === "RIVER" && lane.isLily) {
    let mask = 0;
    for (let x = 0; x < VIEW_W; x++) {
      if (lane.pads[x] === 1) mask |= (1 << x);
    }
    return mask;
  }
  return ALL_OPEN_MASK;
}

function collectMaskCols(mask) {
  const cols = [];
  for (let x = 0; x < VIEW_W; x++) {
    if (((mask >> x) & 1) === 1) cols.push(x);
  }
  return cols;
}

function propagateReachableMask(prevMask, openMask) {
  let reach = prevMask & openMask;
  if (reach === 0) return 0;
  let changed = true;
  while (changed) {
    const next = (reach | ((reach << 1) & ALL_OPEN_MASK) | (reach >> 1)) & openMask;
    changed = next !== reach;
    reach = next;
  }
  return reach;
}

function createGrassLane(wy, safeCenter, prevMask) {
  const obs = [];
  for (let x = 0; x < VIEW_W; x++) {
    if (safeCenter && x >= 3 && x <= 6) {
      obs.push(0);
    } else if (Math.random() < 0.24) {
      obs.push(Math.random() < 0.72 ? 1 : 2); // 1: tree, 2: rock
    } else {
      obs.push(0);
    }
  }

  // Guarantee passable overlap with previous lane (prevents soft-locks after lilypads/grass)
  const prevCols = collectMaskCols(prevMask);
  if (prevCols.length > 0 && prevCols.length < VIEW_W) {
    let overlapCount = 0;
    for (let i = 0; i < prevCols.length; i++) {
      if (obs[prevCols[i]] === 0) overlapCount++;
    }
    const targetOverlap = Math.min(2, prevCols.length);
    if (overlapCount < targetOverlap) {
      for (let attempt = 0; attempt < 8 && overlapCount < targetOverlap; attempt++) {
        const col = prevCols[randInt(0, prevCols.length - 1)];
        if (obs[col] !== 0) {
          obs[col] = 0;
          overlapCount++;
        }
      }
      for (let i = 0; i < prevCols.length && overlapCount < targetOverlap; i++) {
        if (obs[prevCols[i]] !== 0) {
          obs[prevCols[i]] = 0;
          overlapCount++;
        }
      }
    }
  }

  // Ensure at least 4 open columns overall
  let openCount = 0;
  for (let x = 0; x < VIEW_W; x++) {
    if (obs[x] === 0) openCount++;
  }
  for (let x = 3; x <= 6 && openCount < 4; x++) {
    if (obs[x] !== 0) {
      obs[x] = 0;
      openCount++;
    }
  }

  let coinX = -1;
  if (!safeCenter && Math.random() < 0.25) {
    const openInner = [];
    for (let x = 1; x <= VIEW_W - 2; x++) {
      if (obs[x] === 0) openInner.push(x);
    }
    if (openInner.length > 0) {
      coinX = openInner[randInt(0, openInner.length - 1)];
    }
  }

  return {
    type: "GRASS",
    wy: wy,
    obs: obs,
    coinX: coinX,
    flowerMask: randInt(0, ALL_OPEN_MASK)
  };
}

function createRoadLane(wy) {
  const dir = Math.random() < 0.5 ? 1 : -1;
  const speedTier = Math.min(3, Math.floor(wy / 18));
  const interval = Math.max(2, 5 - speedTier - randInt(0, 1));
  const isTruck = Math.random() < 0.28;
  const vehicles = [];

  if (isTruck) {
    const x1 = randInt(0, 4);
    vehicles.push({ x: x1, len: 2, kind: "TRUCK" });
    if (Math.random() < 0.45) {
      vehicles.push({ x: (x1 + 6) % 12, len: 2, kind: "TRUCK" });
    }
  } else {
    const kinds = ["RED", "BLUE", "TAXI", "POLICE"];
    const kind = kinds[randInt(0, kinds.length - 1)];
    const count = randInt(2, 3);
    const spacing = Math.floor(12 / count);
    const offset = randInt(0, 3);
    for (let i = 0; i < count; i++) {
      vehicles.push({ x: (offset + i * spacing) % 12, len: 1, kind: kind });
    }
  }

  return {
    type: "ROAD",
    wy: wy,
    dir: dir,
    interval: interval,
    tick: randInt(0, interval - 1),
    vehicles: vehicles,
    coinX: Math.random() < 0.2 ? randInt(1, VIEW_W - 2) : -1
  };
}

function createRiverLane(wy, prevMask) {
  const isLily = Math.random() < 0.30;
  if (isLily) {
    const pads = [];
    for (let x = 0; x < VIEW_W; x++) {
      pads.push(Math.random() < 0.38 ? 1 : 0);
    }

    // Guarantee at least 2 overlapping pads with previous lane's passable columns
    const prevCols = collectMaskCols(prevMask);
    if (prevCols.length > 0) {
      let overlap = 0;
      for (let i = 0; i < prevCols.length; i++) {
        if (pads[prevCols[i]] === 1) overlap++;
      }
      const needOverlap = Math.min(2, prevCols.length);
      for (let attempt = 0; attempt < 8 && overlap < needOverlap; attempt++) {
        const col = prevCols[randInt(0, prevCols.length - 1)];
        if (pads[col] === 0) {
          pads[col] = 1;
          overlap++;
        }
      }
      for (let i = 0; i < prevCols.length && overlap < needOverlap; i++) {
        if (pads[prevCols[i]] === 0) {
          pads[prevCols[i]] = 1;
          overlap++;
        }
      }
    }

    // Guarantee at least 3 lilypads total
    let padCount = 0;
    for (let x = 0; x < VIEW_W; x++) {
      if (pads[x] === 1) padCount++;
    }
    while (padCount < 3) {
      const col = randInt(1, VIEW_W - 2);
      if (pads[col] === 0) {
        pads[col] = 1;
        padCount++;
      }
    }

    // Only spawn lilypad coins on actual lilypad tiles (never over lethal water)
    let coinX = -1;
    if (Math.random() < 0.28) {
      const padCols = [];
      for (let x = 1; x <= VIEW_W - 2; x++) {
        if (pads[x] === 1) padCols.push(x);
      }
      if (padCols.length > 0) {
        coinX = padCols[randInt(0, padCols.length - 1)];
      }
    }

    return {
      type: "RIVER",
      wy: wy,
      isLily: true,
      pads: pads,
      coinX: coinX
    };
  }

  // Moving log river lane: guarantee >= 1 water tile gap between logs on the 12-tile ring
  const dir = Math.random() < 0.5 ? 1 : -1;
  const interval = randInt(4, 6);
  const logLen = randInt(2, 3);
  const x1 = randInt(0, 3);
  const minStep = logLen + 1;
  const maxExtra = 12 - 2 * logLen - 2;
  const x2 = (x1 + minStep + randInt(0, maxExtra)) % 12;

  return {
    type: "RIVER",
    wy: wy,
    isLily: false,
    dir: dir,
    interval: interval,
    tick: randInt(0, interval - 1),
    logs: [
      { x: x1, len: logLen },
      { x: x2, len: logLen }
    ],
    coinX: -1
  };
}

function createRailLane(wy) {
  return {
    type: "RAIL",
    wy: wy,
    dir: Math.random() < 0.5 ? 1 : -1,
    timer: randInt(10, 26),
    warning: 0,
    trainX: -10,
    trainActive: false,
    coinX: Math.random() < 0.2 ? randInt(1, VIEW_W - 2) : -1
  };
}

function pickNextBiome(wy, prevType) {
  if (wy === 3) {
    genBiomeType = "ROAD";
    genBiomeLeft = randInt(1, 2);
    return;
  }
  const r = Math.random();
  let nextType = "ROAD";
  if (r < 0.26) {
    nextType = "GRASS";
  } else if (r < 0.66) {
    nextType = "ROAD";
  } else if (r < 0.88) {
    nextType = "RIVER";
  } else {
    nextType = "RAIL";
  }

  // Encourage varied biome transitions
  if (nextType === prevType && Math.random() < 0.65) {
    nextType = prevType === "GRASS" ? "ROAD" : "GRASS";
  }

  genBiomeType = nextType;
  if (nextType === "GRASS") {
    genBiomeLeft = randInt(1, 2);
  } else if (nextType === "ROAD") {
    genBiomeLeft = randInt(1, 3);
  } else if (nextType === "RIVER") {
    genBiomeLeft = randInt(1, 2);
  } else {
    genBiomeLeft = wy >= 20 && Math.random() < 0.25 ? 2 : 1;
  }
}

function ensureLane(wy) {
  if (lanes[wy]) return lanes[wy];
  if (wy < 0) {
    const lane = createGrassLane(wy, true, ALL_OPEN_MASK);
    lane.reachableMask = getLaneOpenMask(lane);
    lanes[wy] = lane;
    return lane;
  }
  if (wy === 0) {
    const lane = createGrassLane(0, true, ALL_OPEN_MASK);
    lane.reachableMask = propagateReachableMask(1 << 4, getLaneOpenMask(lane));
    lanes[0] = lane;
    return lane;
  }

  const prevLane = ensureLane(wy - 1);
  const prevReach = (prevLane && prevLane.reachableMask) ? prevLane.reachableMask : ALL_OPEN_MASK;

  if (wy <= 2) {
    const lane = createGrassLane(wy, true, prevReach);
    lane.reachableMask = propagateReachableMask(prevReach, getLaneOpenMask(lane));
    lanes[wy] = lane;
    return lane;
  }

  if (genBiomeLeft <= 0) {
    pickNextBiome(wy, prevLane.type);
  }
  genBiomeLeft--;

  let lane;
  if (genBiomeType === "GRASS") {
    lane = createGrassLane(wy, false, prevReach);
  } else if (genBiomeType === "ROAD") {
    lane = createRoadLane(wy);
  } else if (genBiomeType === "RIVER") {
    lane = createRiverLane(wy, prevReach);
  } else {
    lane = createRailLane(wy);
  }

  if (lane.type === "GRASS" || (lane.type === "RIVER" && lane.isLily)) {
    lane.reachableMask = propagateReachableMask(prevReach, getLaneOpenMask(lane));
    if (lane.reachableMask === 0) {
      const fallbackCols = collectMaskCols(prevReach);
      const col = fallbackCols.length > 0 ? fallbackCols[0] : 4;
      if (lane.type === "GRASS") {
        lane.obs[col] = 0;
      } else {
        lane.pads[col] = 1;
      }
      lane.reachableMask = propagateReachableMask(prevReach, getLaneOpenMask(lane));
    }
  } else {
    lane.reachableMask = ALL_OPEN_MASK;
  }

  lanes[wy] = lane;
  return lane;
}

function pruneOldLanes() {
  const minKeepY = cameraWorldY - 4;
  const keys = Object.keys(lanes);
  for (let i = 0; i < keys.length; i++) {
    const ky = parseInt(keys[i], 10);
    if (ky < minKeepY) {
      delete lanes[keys[i]];
    }
  }
}

function resetGame() {
  lanes = {};
  score = 0;
  coins = 0;
  deathReason = "";
  playerX = 4;
  playerWorldY = 0;
  cameraWorldY = -1;
  hopAnimTicks = 0;
  idleTicks = 0;
  deadTicks = 0;
  genBiomeType = "ROAD";
  genBiomeLeft = 0;
  for (let wy = -1; wy < 12; wy++) {
    ensureLane(wy);
  }
  state = "PLAYING";
}

// ============================================================================
// 6. COLLISION & LANE UPDATE LOGIC
// ============================================================================

function isTileBlocked(wx, wy) {
  if (wx < 0 || wx >= VIEW_W) return true;
  if (wy < cameraWorldY) return true;
  const lane = ensureLane(wy);
  if (lane.type === "GRASS") {
    return lane.obs[wx] !== 0;
  }
  return false;
}

function triggerDeath(reason) {
  if (state !== "PLAYING") return;
  state = "DEAD";
  deathReason = reason;
  deadTicks = 0;
  if (score > bestScore) {
    bestScore = score;
  }
  if (reason === "SPLASH") {
    playTune(TUNE_SPLASH);
  } else {
    playTune(TUNE_SPLAT);
  }
  render();
}

function checkPlayerHazards() {
  if (state !== "PLAYING") return;
  const lane = ensureLane(playerWorldY);

  // Coin pickup
  if (lane.coinX === playerX) {
    lane.coinX = -1;
    coins++;
    playTune(TUNE_COIN);
  }

  if (lane.type === "ROAD") {
    for (let i = 0; i < lane.vehicles.length; i++) {
      const v = lane.vehicles[i];
      for (let k = 0; k < v.len; k++) {
        const vx = (v.x + k + 12) % 12;
        if (vx === playerX) {
          triggerDeath("SPLAT");
          return;
        }
      }
    }
  } else if (lane.type === "RAIL") {
    if (lane.trainActive) {
      for (let k = 0; k < 4; k++) {
        if (lane.trainX + k === playerX) {
          triggerDeath("TRAIN");
          return;
        }
      }
    }
  } else if (lane.type === "RIVER") {
    if (lane.isLily) {
      if (lane.pads[playerX] !== 1) {
        triggerDeath("SPLASH");
        return;
      }
    } else {
      let onLog = false;
      for (let i = 0; i < lane.logs.length; i++) {
        const lg = lane.logs[i];
        for (let k = 0; k < lg.len; k++) {
          const lx = (lg.x + k + 12) % 12;
          if (lx === playerX) {
            onLog = true;
            break;
          }
        }
      }
      if (!onLog) {
        triggerDeath("SPLASH");
        return;
      }
    }
  }
}

function stepWorld() {
  globalTick++;

  if (state === "TITLE") {
    render();
    return;
  }

  if (state === "DEAD") {
    deadTicks++;
    return;
  }

  if (state !== "PLAYING") {
    return;
  }

  if (hopAnimTicks > 0) {
    hopAnimTicks--;
  }

  idleTicks++;
  if (idleTicks >= IDLE_EAGLE_TICKS) {
    triggerDeath("EAGLE");
    return;
  }

  // Update visible + nearby lanes (sy = 1..7 covers cameraWorldY .. cameraWorldY + 6)
  for (let wy = cameraWorldY - 1; wy <= cameraWorldY + VIEW_H + 1; wy++) {
    const lane = ensureLane(wy);

    if (lane.type === "ROAD") {
      lane.tick++;
      if (lane.tick >= lane.interval) {
        lane.tick = 0;
        for (let i = 0; i < lane.vehicles.length; i++) {
          lane.vehicles[i].x = (lane.vehicles[i].x + lane.dir + 12) % 12;
        }
      }
    } else if (lane.type === "RIVER" && !lane.isLily) {
      lane.tick++;
      if (lane.tick >= lane.interval) {
        lane.tick = 0;
        for (let i = 0; i < lane.logs.length; i++) {
          lane.logs[i].x = (lane.logs[i].x + lane.dir + 12) % 12;
        }
        if (playerWorldY === wy) {
          playerX += lane.dir;
          if (playerX < 0 || playerX >= VIEW_W) {
            triggerDeath("SPLASH");
            return;
          }
        }
      }
    } else if (lane.type === "RAIL") {
      if (lane.trainActive) {
        lane.trainX += lane.dir * 2;
        if (lane.trainX > 14 || lane.trainX < -8) {
          lane.trainActive = false;
          lane.timer = randInt(16, 34);
        }
      } else if (lane.warning > 0) {
        lane.warning--;
        if (lane.warning === 0) {
          lane.trainActive = true;
          lane.trainX = lane.dir > 0 ? -4 : 10;
        }
      } else {
        lane.timer--;
        if (lane.timer <= 0) {
          lane.warning = 8;
          if (Math.abs(wy - playerWorldY) <= 5) {
            playTune(TUNE_TRAIN);
          }
        }
      }
    }
  }

  pruneOldLanes();
  checkPlayerHazards();
  if (state === "PLAYING") {
    render();
  }
}

// ============================================================================
// 7. MULTI-LAYER COMPOSITING RENDERER & HUD
// ============================================================================

function applyTileDiff(sx, sy, stack) {
  const idx = sy * VIEW_W + sx;
  if (prevLayers[idx] === stack) return;
  clearTile(sx, sy);
  for (let k = 0; k < stack.length; k++) {
    addSprite(sx, sy, stack.charAt(k));
  }
  prevLayers[idx] = stack;
}

function formatCompactNum(n) {
  if (n < 1000) return "" + n;
  if (n < 1000000) return Math.floor(n / 1000) + "k";
  if (n < 1000000000) return Math.floor(n / 1000000) + "M";
  return "999M+";
}

function addCenteredText(str, y, colKey) {
  const clamped = str.length > 20 ? str.slice(0, 20) : str;
  const x = Math.max(0, Math.floor((20 - clamped.length) / 2));
  addText(clamped, { x: x, y: y, color: colKey });
}

function composeGameplayTile(sx, sy) {
  // Top row (sy = 0) is dedicated dark HUD bar
  if (sy === 0) {
    return TILES.HUD_BAR;
  }

  const wy = cameraWorldY + (VIEW_H - 1 - sy);
  const lane = ensureLane(wy);
  let stack = "";

  // 1. Base terrain + lane props/vehicles
  if (lane.type === "GRASS") {
    if (((lane.flowerMask >> sx) & 1) === 1 && lane.obs[sx] === 0) {
      stack += TILES.FLOWER;
    } else {
      stack += (wy + sx) % 2 === 0 ? TILES.GRASS_A : TILES.GRASS_B;
    }
    if (lane.obs[sx] === 1) {
      stack += TILES.TREE;
    } else if (lane.obs[sx] === 2) {
      stack += TILES.ROCK;
    }
  } else if (lane.type === "ROAD") {
    stack += TILES.ROAD;
    for (let i = 0; i < lane.vehicles.length; i++) {
      const v = lane.vehicles[i];
      for (let k = 0; k < v.len; k++) {
        const vx = (v.x + k + 12) % 12;
        if (vx === sx) {
          if (v.kind === "TRUCK") {
            if (lane.dir > 0) {
              stack += k === 1 ? TILES.TRUCK_CAB_R : TILES.TRUCK_TRL_R;
            } else {
              stack += k === 0 ? TILES.TRUCK_CAB_L : TILES.TRUCK_TRL_L;
            }
          } else if (v.kind === "RED") {
            stack += lane.dir > 0 ? TILES.CAR_RED_R : TILES.CAR_RED_L;
          } else if (v.kind === "BLUE") {
            stack += lane.dir > 0 ? TILES.CAR_BLUE_R : TILES.CAR_BLUE_L;
          } else if (v.kind === "TAXI") {
            stack += lane.dir > 0 ? TILES.TAXI_R : TILES.TAXI_L;
          } else {
            if (lane.dir > 0) {
              stack += globalTick % 2 === 0 ? TILES.POLICE_R : TILES.POLICE_R_B;
            } else {
              stack += globalTick % 2 === 0 ? TILES.POLICE_L : TILES.POLICE_L_B;
            }
          }
        }
      }
    }
  } else if (lane.type === "RIVER") {
    stack += ((globalTick >> 2) + wy + sx) % 2 === 0 ? TILES.WATER_A : TILES.WATER_B;
    if (lane.isLily) {
      if (lane.pads[sx] === 1) stack += TILES.LILYPAD;
    } else {
      for (let i = 0; i < lane.logs.length; i++) {
        const lg = lane.logs[i];
        for (let k = 0; k < lg.len; k++) {
          const lx = (lg.x + k + 12) % 12;
          if (lx === sx) {
            if (k === 0) stack += TILES.LOG_L;
            else if (k === lg.len - 1) stack += TILES.LOG_R;
            else stack += TILES.LOG_M;
          }
        }
      }
    }
  } else if (lane.type === "RAIL") {
    if (lane.warning > 0 && (sx === 0 || sx === VIEW_W - 1)) {
      stack += globalTick % 2 === 0 ? TILES.RAIL_WARN_A : TILES.RAIL_WARN_B;
    } else {
      stack += TILES.RAIL;
    }
    if (lane.trainActive) {
      for (let k = 0; k < 4; k++) {
        if (lane.trainX + k === sx) {
          const isFront = (lane.dir > 0 && k === 3) || (lane.dir < 0 && k === 0);
          stack += isFront ? TILES.TRAIN_ENG : TILES.TRAIN_CAR;
        }
      }
    }
  }

  // 2. Coin layer
  if (lane.coinX === sx && (lane.type !== "GRASS" || lane.obs[sx] === 0)) {
    stack += (globalTick >> 1) % 2 === 0 ? TILES.COIN_A : TILES.COIN_B;
  }

  // 3. Player / Death FX layer
  if (wy === playerWorldY && sx === playerX) {
    if (state === "DEAD") {
      if (deathReason === "SPLASH") stack += TILES.SPLASH;
      else if (deathReason === "EAGLE") stack += TILES.EAGLE;
      else stack += TILES.SPLAT;
    } else if (hopAnimTicks === 2) {
      stack += TILES.PLAYER_HOP;
    } else if (hopAnimTicks === 1) {
      stack += TILES.PLAYER_SQUASH;
    } else {
      stack += TILES.PLAYER_IDLE;
    }
  }

  // 4. Framed Game Over panel overlay (sy = 1..4, sx = 1..8)
  if (state === "DEAD" && sx >= 1 && sx <= 8 && sy >= 1 && sy <= 4) {
    if (sy === 1) stack += TILES.UI_TOP;
    else if (sy === 4) stack += TILES.HUD_BAR;
    else stack += TILES.UI_PANEL;
  }

  return stack;
}

function render() {
  clearText();

  if (state === "TITLE") {
    renderTitle();
    return;
  }

  for (let sy = 0; sy < VIEW_H; sy++) {
    for (let sx = 0; sx < VIEW_W; sx++) {
      applyTileDiff(sx, sy, composeGameplayTile(sx, sy));
    }
  }

  // Top HUD bar (sy = 0 -> y = 0..1)
  let scoreStr = score >= 1000 ? "SC:" + score : "SCORE " + score;
  if (scoreStr.length > 9) {
    scoreStr = "SC:" + formatCompactNum(score);
  }
  let coinStr = "C:" + coins;
  if (coinStr.length > 8) {
    coinStr = "C:" + formatCompactNum(coins);
  }
  const coinX = Math.max(11, 19 - coinStr.length);
  addText(scoreStr, { x: 1, y: 0, color: color`2` });
  addText(coinStr, { x: coinX, y: 0, color: color`6` });

  if (state === "PLAYING" && idleTicks >= IDLE_WARN_TICKS) {
    if (globalTick % 2 === 0) {
      addText("!HURRY!", { x: 7, y: 1, color: color`3` });
    }
  } else if (bestScore > 0) {
    let bestStr = "BEST " + bestScore;
    if (bestStr.length > 18) {
      bestStr = "BEST " + formatCompactNum(bestScore);
    }
    addText(bestStr, { x: 1, y: 1, color: color`1` });
  }

  // Game Over framed card text (sy = 1..4 -> y = 2..9)
  if (state === "DEAD") {
    addText("GAME OVER", { x: 5, y: 3, color: color`3` });
    let reasonLabel = "SQUASHED!";
    if (deathReason === "SPLASH") reasonLabel = "SPLASH!";
    else if (deathReason === "TRAIN") reasonLabel = "TRAIN HIT!";
    else if (deathReason === "EAGLE") reasonLabel = "EAGLE!";
    addCenteredText(reasonLabel, 5, color`9`);

    let summary = "SCORE " + score + " BEST " + bestScore;
    if (summary.length > 16) {
      summary = "SC:" + score + " BST:" + bestScore;
    }
    if (summary.length > 16) {
      summary = "S:" + score + " B:" + bestScore;
    }
    if (summary.length > 16) {
      summary = "S:" + formatCompactNum(score) + " B:" + formatCompactNum(bestScore);
    }
    if (summary.length > 16) {
      summary = summary.slice(0, 16);
    }
    addCenteredText(summary, 6, color`2`);
    addText("W / I: RETRY", { x: 4, y: 8, color: color`4` });
  }
}

function renderTitle() {
  const carShift = Math.floor(globalTick / 3);
  const logShift = Math.floor(globalTick / 5);
  const coinTile = (globalTick >> 1) % 2 === 0 ? TILES.COIN_A : TILES.COIN_B;
  const policeTile = globalTick % 2 === 0 ? TILES.POLICE_R : TILES.POLICE_R_B;
  const demoPlayerTile = globalTick % 10 === 0 ? TILES.PLAYER_HOP : TILES.PLAYER_IDLE;

  for (let sy = 0; sy < VIEW_H; sy++) {
    for (let sx = 0; sx < VIEW_W; sx++) {
      let stack = TILES.GRASS_A;

      if (sy === 0) {
        stack = TILES.HUD_BAR;
      } else if (sy === 1) {
        stack = sx % 2 === 0 ? TILES.GRASS_A : TILES.GRASS_B;
        if (sx === 0 || sx === 9) stack += TILES.TREE;
        else if (sx === 1 || sx === 8) stack += TILES.ROCK;
        else if (sx === 2 || sx === 7) stack = TILES.FLOWER;
      } else if (sy === 2) {
        stack = TILES.ROAD;
        const c1 = (carShift + 1) % 12;
        const c2 = (carShift + 5) % 12;
        const c3 = (carShift + 9) % 12;
        if (sx === c1) stack += TILES.CAR_RED_R;
        else if (sx === c2) stack += TILES.TAXI_R;
        else if (sx === c3) stack += policeTile;
      } else if (sy === 3) {
        stack = ((globalTick >> 2) + sx) % 2 === 0 ? TILES.WATER_A : TILES.WATER_B;
        const l0 = (logShift + 3) % 12;
        const l1 = (logShift + 4) % 12;
        const l2 = (logShift + 5) % 12;
        const p1 = (logShift + 9) % 12;
        if (sx === l0) stack += TILES.LOG_L;
        else if (sx === l1) stack += TILES.LOG_M;
        else if (sx === l2) stack += TILES.LOG_R;
        else if (sx === p1) stack += TILES.LILYPAD;
      } else if (sy === 4) {
        stack = sx % 2 === 0 ? TILES.GRASS_B : TILES.GRASS_A;
        if (sx === 2 || sx === 6) stack = TILES.FLOWER;
        if (sx === 0 || sx === 8 || sx === 9) stack += TILES.TREE;
        else if (sx === 1) stack += TILES.ROCK;
        else if (sx === 7) stack += coinTile;
        else if (sx === 4) stack += demoPlayerTile;
      } else if (sy === 5) {
        stack = TILES.RAIL;
      } else if (sy === 6) {
        stack = TILES.UI_TOP;
      } else {
        stack = TILES.UI_PANEL;
      }

      applyTileDiff(sx, sy, stack);
    }
  }

  addText("CROSSY ROAD", { x: 4, y: 0, color: color`6` });
  const charLabel = "< " + CHARACTERS[selectedChar].name + " >";
  addCenteredText(charLabel, 12, color`2`);
  addText("A/D:CHAR  W/I:PLAY", { x: 1, y: 13, color: color`4` });
  if (bestScore > 0) {
    let bestStr = "BEST " + bestScore;
    if (bestStr.length > 18) {
      bestStr = "BEST " + formatCompactNum(bestScore);
    }
    addCenteredText(bestStr, 14, color`7`);
  } else {
    addText("HOP PAST TRAFFIC!", { x: 1, y: 14, color: color`1` });
  }
}

// ============================================================================
// 8. INPUT HANDLING
// ============================================================================

function handleMove(dx, dy) {
  if (state === "TITLE") {
    if (dx !== 0) {
      selectedChar = (selectedChar + dx + CHARACTERS.length) % CHARACTERS.length;
      applyLegend(selectedChar);
      playTune(TUNE_HOP);
      render();
    } else if (dy > 0) {
      resetGame();
      playTune(TUNE_HOP);
      render();
    }
    return;
  }

  if (state === "DEAD") {
    if (dy > 0 && deadTicks >= DEAD_COOLDOWN_TICKS) {
      resetGame();
      playTune(TUNE_HOP);
      render();
    }
    return;
  }

  const nx = playerX + dx;
  const ny = playerWorldY + dy;
  if (isTileBlocked(nx, ny)) {
    return;
  }

  playerX = nx;
  playerWorldY = ny;
  hopAnimTicks = 2;
  if (dy > 0) {
    idleTicks = 0;
  }

  if (playerWorldY > score) {
    score = playerWorldY;
  }
  if (playerWorldY - cameraWorldY > 2) {
    cameraWorldY = playerWorldY - 2;
  }

  checkPlayerHazards();
  if (state === "PLAYING") {
    playTune(TUNE_HOP);
    render();
  }
}

onInput("w", () => handleMove(0, 1));
onInput("i", () => handleMove(0, 1));
onInput("s", () => handleMove(0, -1));
onInput("k", () => handleMove(0, -1));
onInput("a", () => handleMove(-1, 0));
onInput("j", () => handleMove(-1, 0));
onInput("d", () => handleMove(1, 0));
onInput("l", () => handleMove(1, 0));

// ============================================================================
// 9. BOOTSTRAP
// ============================================================================

applyLegend(selectedChar);
setMap(EMPTY_VIEW);
prevLayers = new Array(VIEW_W * VIEW_H).fill("");
render();
setInterval(stepWorld, 150);
