/*
First time? Check out the tutorial game:
https://sprig.hackclub.com/gallery/getting_started

@title: BlackJackpot
@description: BlackJackpot, an arcade style game inspired by Balatro but with blackjack. Hit or stand to reach increasingly more difficult score targets. Whats the highest score you can reach?
@author: sourcream1012
@tags: ['Card Game', 'Arcade']
@addedOn: 2026-12-09
*/

//region configs and utility

let opsec = true
let inMenu = true
const upgrades = []
const keys = ["w", "a", "s", "d", "i", "j", "k", "l"];

//sprites

// menu sprites
const borderRight = ["~", bitmap`
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404
.............404`]
const borderLeft = ["|", bitmap`
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............
404.............`]
const black = ["0", bitmap`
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
0000000000000000`]
const white = ["_", bitmap`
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
2222222222222222`]
const darkGreen = ["G", bitmap`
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
DDDDDDDDDDDDDDDD`]
const playButtonL = ["P", bitmap`
0000000000000000
6666666666666FF0
LLLLLLLLLLLLL6F0
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLLL60
LLLLLLLLLLLLL6F0
6666666666666FF0
0000000000000000`]
const playButtonR = ["-", bitmap`
0000000000000000
0FF6666666666666
0F6LLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
06LLLLLLLLLLLLLL
0F6LLLLLLLLLLLLL
0FF6666666666666
0000000000000000`]
const playButtonM = ["<", bitmap`
0000000000000000
6666666666666666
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
6666666666666666
0000000000000000`]

// card sprites
const blankCard = ["b",bitmap`
..000000000000..
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..0222222222220.
..000000000000..
................`]

const backCard = ["B",bitmap`
..000000000000..
.0666666666660..
.0655555555560..
.0656565656560..
.0655656565560..
.0656565656560..
.0655656565560..
.0656565656560..
.0655656565560..
.0656565656560..
.0655656565560..
.0656565656560..
.0655555555560..
.0666666666660..
..000000000000..
................`]

const ranks = [
  ["a",bitmap`
................
................
....0...........
...0.0..........
...000..........
...0.0..........
...0.0..........
................
................
................
................
................
................
................
................
................`],

  ["2",bitmap`
................
................
....00..........
......0.........
.....0..........
....000.........
................
................
................
................
................
................
................
................
................
................`],

  ["3",bitmap`
................
................
....000.........
......0.........
.....00.........
....000.........
................
................
................
................
................
................
................
................
................
................`],

  ["4",bitmap`
................
................
....0.0.........
....0.0.........
....000.........
......0.........
................
................
................
................
................
................
................
................
................
................`],

  ["5",bitmap`
................
................
....000.........
....0...........
.....00.........
....000.........
................
................
................
................
................
................
................
................
................
................`],

  ["6",bitmap`
................
................
.....00.........
....00..........
....0.0.........
....000.........
................
................
................
................
................
................
................
................
................
................`],

  ["7",bitmap`
................
................
....000.........
......0.........
.....0..........
.....0..........
................
................
................
................
................
................
................
................
................
................`],

  ["8",bitmap`
................
................
....000.........
....0.0.........
....000.........
....0.0.........
....000.........
................
................
................
................
................
................
................
................
................`],

  ["9",bitmap`
................
................
....000.........
....0.0.........
....000.........
......0.........
................
................
................
................
................
................
................
................
................
................`],

  ten = ["1",bitmap`
................
................
....0.000.......
....0.0.0.......
....0.000.......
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
................`],

  jack = ["j",bitmap`
................
................
....000.........
.....0..........
....00..........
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
................`],

  queen = ["q",bitmap`
................
................
.....00.........
....0..0........
....0.00........
.....000........
................
................
................
................
................
................
................
................
................
................`],

  king = ["k",bitmap`
................
................
.....0.0........
....00.0........
....000.........
....00.0........
................
................
................
................
................
................
................
................
................
................`]
]

const suits = [
  spades = ["s",bitmap`
................
................
................
................
................
................
................
........0.......
.......000......
......00000.....
.....0000000....
.....00.0.00....
.......000......
................
................
................`],
  
  hearts = ["h",bitmap`
................
................
................
................
................
................
................
......3.3.......
.....33333......
.....33333......
......333.......
.......3........
................
................
................
................`],

  clubs = ["c",bitmap`
................
................
................
................
................
................
................
................
.......0........
......000.......
.......0........
.....00000......
......000.......
................
................
................`],

  diamonds = ["d",bitmap`
................
................
................
................
................
................
................
................
.......3........
......333.......
.....33333......
......333.......
.......3........
................
................
................`]
]

setSolids([])

const menuMap = [
  map`
|.......~
|.......~
|.......~
|.b.B.B.~
|.......~
|.......~
-<<<<<<<P`
]

const playMap = [
  map`
..........
..........
...GGGG...
...GGGG...
...GGGG...
..........
..........
..........`
]

const upgradeMenu = [
  map``
]

const lostScreen = [
  map``
]

setLegend(
  borderLeft,
  borderRight,
  black,
  white,
  playButtonL,
  playButtonR,
  playButtonM,
  ...ranks,
  ...suits,
  blankCard,
  backCard,
  darkGreen
)

setPushables({})

// game state

const GameState = Object.freeze({
  MENU : "menu",
  PLAYING : "playing",
  HAND_RESULT : "hand_result",
  //UPGRADE : "upgrade",
  GAME_OVER : "game_over"
})

let currentState = GameState.MENU

function changeState(newState) {
  currentState = newState;

  clearText();

  switch (currentState) {
    case GameState.MENU:
      mainMenu();
      break;

    case GameState.PLAYING:
      renderGameplay();
      break;

    case GameState.HAND_RESULT:
      renderHandResult();
      break;
/*
    case GameState.UPGRADE:
      renderUpgrades();
      break;
*/
    case GameState.GAME_OVER:
      renderGameOver();
      break;
  }
}

// Deck class

class Deck {
    #deck;

  constructor() {
    this.#deck = [];

    const suits = ["Hearts", "Diamonds", "Clubs", "Spades"];
    const values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

    for (let suit of suits) {
      for (let value of values) {
        this.#deck.push({ suit, value });
      }
    }
  }

  shuffleDeck() {
    const deck = [...this.#deck];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    this.#deck = deck;
    return deck;
  }

  drawCard() {
    return this.#deck.pop();
  }

  putCardInDeck(card) {
    this.#deck.push(card);
    return this.#deck;
  }

  getDeck() {
    return this.#deck;
  }

  setDeck(newDeck) {
    this.#deck = newDeck;
  }
}

// game state variables

let round = 1
let score = 0
let target = 40
let handsLeft = 3
let multiplier = 1
let handValue = 0
let deck = new Deck()
let hand = []

// utility functions

function calculateHandValue() {
  let total = 0;
  let aceCount = 0;

  for (const card of hand) {
    const val = card.value.toUpperCase();

    if (val === 'A' || val === 'ACE') {
      aceCount += 1;
      total += 11;
    } else if (['K', 'Q', 'J', 'KING', 'QUEEN', 'JACK'].includes(val)) {
      total += 10;
    } else {
      total += parseInt(val, 10);
    }
  }

  while (total > 21 && aceCount > 0) {
    total -= 10;
    aceCount -= 1;
  }

  return total;
}

function calculateScoreForHand(multiplier, handScore) {
  return multiplier * handScore;
}

function calculatePoints(handValue) {
  if (handValue > 21) return 0;

  return Math.round(handValue * multiplier * 10) / 10;
}

// rendering functions 

function mainMenu() {
  clearText();
  setMap(menuMap[0])
  // sets the background back to dark green with the sprite key G
  setBackground("G");
  addText("Black", {x : 7, y : 0, color : color`6`});
  addText("Jackpot", {x: 6, y: 1, color : color`2`});
  addText("Any Button to play", {y : 14, color : color`3`});

  addSprite(2,3,"a");
  addSprite(2,3,"s");
}

function renderCard(suit, value, x, y) {
  let suitKey = suit.toLowerCase().substring(0, 1);
  let valKey = value.toLowerCase().substring(0, 1);
  addSprite(x, y, "b");
  addSprite(x, y, suitKey);
  addSprite(x, y, valKey);
}

function renderHUD() {
  const handValue = calculateHandValue(hand);

  addText(`ROUND ${round}`, {
    x: 1, y: 1, color: color`2`
  });

  addText(`HANDS ${handsLeft}`, {
    x: 12, y: 1, color: color`2`
  });

  addText(`${score}/${target}`, {
    x: 1, y: 2, color: color`2`
  });

  addText(`MULT x${multiplier}`, {
    x: 10, y: 2, color: color`6`
  });

  addText(`HAND: ${handValue}`, {
    y: 11,
    color: handValue > 21 ? color`3` : color`2`
  });

  addText(`POINTS: ${calculatePoints(handValue).toFixed(1)}`, {
    y: 12,
    color: color`6`
  });
}

function renderControls() {
  addText("W: HIT", {
    x: 2, y: 14, color: color`2`
  });

  addText("I: STAND", {
    x: 11, y: 14, color: color`2`
  });
}

function renderHandInfo() {
  const value = calculateHandValue(hand);

  addText(`HAND: ${value}`, {
    y: 11,
    color: value > 21 ? color`3` : color`2`
  });

  addText(`POINTS: ${calculatePoints(value).toFixed(1)}`, {
    y: 12,
    color: color`6`
  });
}

function renderHand() {
  let cardPos = getAll("G");
  let cardNum = 0;

  for(let y = cardPos[0].y; y <= cardPos[cardPos.length - 1].y; y++) {
    for(let x = cardPos[0].x; x <= cardPos[cardPos.length - 1].x; x++) {
      let card = hand[cardNum];
      if(card) {
        renderCard(card.suit, card.value, x, y);
        cardNum++;
      }
    }
  }
}

function deleteHandRender() {
  let cardPos = getAll("G");

  for(let y = cardPos[0].y; y <= cardPos[cardPos.length - 1].y; y++) {
    for(let x = cardPos[0].x; x <= cardPos[cardPos.length - 1].x; x++) {
      clearTile(x, y);
    }
  }
}

function renderGameplay() {
  clearText();
  setMap(playMap[0]);

  renderHUD();
  renderControls();
  renderHandInfo();
  renderHand();
}

function renderHandResult() {
  clearText();
  setMap(playMap[0]);

  renderHUD();
  renderHand();

  const value = calculateHandValue(hand);
  const points = calculatePoints(value);

  if (value > 21) {
    addText("BUST!", {
      y: 9, color: color`3`
    });
  } else if (value === 21) {
    addText("BLACKJACK!", {
      y: 9, color: color`6`
    });
  } else {
    addText("STAND", {
      y: 9, color: color`2`
    });
  }

  addText(`+${points.toFixed(1)} POINTS`, {
    y: 12, color: color`6`
  });

  addText("I: CONTINUE", {
    y: 14, color: color`6`
  });
}

function renderGameOver() {
  clearText();
  setMap(playMap[0]);

  addText("GAME OVER!", {
    y: 2, color: color`3`
  });

  addText("ROUND REACHED", {
    y: 5, color: color`2`
  });

  addText(`${round}`, {
    y: 7, color: color`6`
  });

  addText(`FINAL MULT: ${multiplier.toFixed(1)}`, {
    y: 9, color: color`2`
  });

  addText(`${score}/${target}`, {
    y: 10, color: color`2`
  });

  addText("ANY BUTTON", {
    y: 13, color: color`6`
  });

  addText("TO RETURN", {
    y: 14, color: color`6`
  });
}

// Game Logic

function nextRound() {
  const excess = Math.max(0, score - target);
  const bonus = excess / target;

  multiplier += 0.1 + bonus;
  multiplier = Math.round(multiplier * 10) / 10;

  round++;
  target = Math.ceil(target * 1.3);

  startRound();
}

function finishHand() {
  handValue = calculateHandValue(hand);

  score = Math.round((score + calculatePoints(handValue)) * 10) / 10;

  handsLeft--;

  changeState(GameState.HAND_RESULT);
}

function hit() {
  hand.push(deck.drawCard());

  handValue = calculateHandValue(hand);

  if (handValue >= 21) {
    finishHand();
  }
}

function stand() {
  finishHand();
}

function clearHand() {
  while (hand.length > 0) {
    deck.putCardInDeck(hand.pop());
  }

  handValue = 0;
}

function nextHand() {
  clearHand();

  if (handsLeft > 0) {
    //changeState(GameState.UPGRADE);
    startHand();
    return;
  }

  if (score >= target) {
    nextRound();
  } else {
    changeState(GameState.GAME_OVER);
  }
}

function startHand() {
  clearHand();

  deck.shuffleDeck();

  for (let i = 0; i < 2; i++) {
    hand.push(deck.drawCard());
  }

  handValue = calculateHandValue(hand);

  changeState(GameState.PLAYING);

  if (handValue >= 21) {
    finishHand();
  }
}

function startRound() {
  score = 0;
  handsLeft = 3;

  startHand();
}

function startGame() {
  round = 1;
  target = 35;
  multiplier = 1;

  hand = [];
  deck = new Deck();

  startRound();
}

// upgrade functions (will add upgrades later)

/*
function selectPreviousUpgrade() {}

function selectNextUpgrade() {}

function confirmUpgrade() {}

*/

// Key handling for game state

function handleInput(key) {
  switch (currentState) {
    case GameState.MENU:
      startGame();
      break;

    case GameState.PLAYING:
      if (key === "w") hit();
      if (key === "i") stand();
      break;

    case GameState.HAND_RESULT:
      if (key === "i") nextHand();
      break;

    case GameState.UPGRADE:
      if (key === "a") selectPreviousUpgrade();
      if (key === "d") selectNextUpgrade();
      if (key === "i") confirmUpgrade();
      break;

    case GameState.GAME_OVER:
      changeState(GameState.MENU);
      break;
  }
}

for (const key of keys) {
  onInput(key, () => handleInput(key));
}

afterInput(() => {
  if( currentState === GameState.PLAYING ) {
    renderGameplay();
  }
})

// initialization

function main() {
  mainMenu();
}

main()
