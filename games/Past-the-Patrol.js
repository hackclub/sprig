/*
@title: Past the Patrol
@author: Nivedh Govil
@description: You are a thief, and 4 guards are chasing you. Reach the door to escape them.
@tags: ['music', 'game' , 'stealth' , 'action' , 'chase' ]
@addedOn: 2026-12-10
*/
const player = "p";
const guard1 = "f";
const guard2 = "g";
const guard3 = "h";
const guard4 = "k";

const door = "d";
const startbackground = "b"
const background = "c"

let currentlevel = 0; 
let music = null 

onInput("w", () => {
   if (currentlevel !== 1) return
   const p = getFirst(player)
   if (p) p.y -= 1 
});

onInput("a", () => {
   if (currentlevel !== 1) return
   const p = getFirst(player)
   if (p) p.x -= 1  
});

onInput("d", () => {
 if (currentlevel !== 1) return
  const p =getFirst(player)
  if (p) p.x += 1  
});

onInput("s", () => {
   if (currentlevel !== 1) return 
   const p =getFirst(player) 
   if (p) p.y += 1  
});





const levels = [
  map`
..........
..........
..........
..........
..........
..........
..........
..........`, 
  map`
..p.
.f..
..g.
...k
h...
.d..` , 
  map`
.` 
  ]

setLegend(
  [player, bitmap`
2222222222222222
2222222022222222
2222220202222222
2222022022022222
2222000000022222
2222222022222222
2222220202222222
2222220202222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222`],
  [guard1, bitmap`
2222222222222222
2222222222222222
2222222252222222
2222222525222222
2222222252222222
2222222252222222
2222222252222222
2222222525222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222`],
  [ door, bitmap `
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
222CCCCCCCCC2222
222CCCCCCCCC2222`],
  [startbackground, bitmap `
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
  [background,bitmap `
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
2222222222222222`],
    [guard2,bitmap`
2222222222222222
2222222222222222
2222222252222222
2222222525222222
2222222252222222
2222222252222222
2222222252222222
2222222525222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222`],
  [guard3, bitmap`
2222222222222222
2222222222222222
2222222252222222
2222222525222222
2222222252222222
2222222252222222
2222222252222222
2222222525222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222`],
  [guard4, bitmap`
2222222222222222
2222222222222222
2222222252222222
2222222525222222
2222222252222222
2222222252222222
2222222252222222
2222222525222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222
2222222222222222`],
);

const backgroundMusic = tune`
227.27272727272728,
227.27272727272728: C4~227.27272727272728 + B4^227.27272727272728,
227.27272727272728: D5^227.27272727272728 + G4~227.27272727272728 + E5~227.27272727272728,
227.27272727272728: G5~227.27272727272728 + F4~227.27272727272728 + D4^227.27272727272728,
227.27272727272728: F4~227.27272727272728 + D4^227.27272727272728,
227.27272727272728: A4~227.27272727272728 + A5^227.27272727272728 + G5~227.27272727272728,
227.27272727272728: D5~227.27272727272728 + E5~227.27272727272728 + E4~227.27272727272728,
227.27272727272728,
227.27272727272728: B4~227.27272727272728 + F5^227.27272727272728,
227.27272727272728: E4~227.27272727272728 + A5^227.27272727272728,
227.27272727272728: E5~227.27272727272728 + E4~227.27272727272728 + G4~227.27272727272728,
227.27272727272728: B4~227.27272727272728,
227.27272727272728: D4^227.27272727272728 + G5~227.27272727272728,
227.27272727272728: F5~227.27272727272728 + G4~227.27272727272728 + F4~227.27272727272728,
227.27272727272728: D5~227.27272727272728,
227.27272727272728: G4~227.27272727272728,
227.27272727272728: F4^227.27272727272728 + B4~227.27272727272728,
227.27272727272728: A4~227.27272727272728 + F5^227.27272727272728,
227.27272727272728: E5~227.27272727272728 + F4~227.27272727272728,
227.27272727272728: B4~227.27272727272728 + C5~227.27272727272728,
227.27272727272728: D4~227.27272727272728 + C5~227.27272727272728,
227.27272727272728: F4^227.27272727272728 + A5^227.27272727272728,
227.27272727272728: A4~227.27272727272728 + E5~227.27272727272728 + D4~227.27272727272728,
227.27272727272728: G5~227.27272727272728 + E4~227.27272727272728,
227.27272727272728: D5~227.27272727272728 + C5~227.27272727272728,
227.27272727272728: B4^227.27272727272728,
227.27272727272728: A4~227.27272727272728 + F5^227.27272727272728,
227.27272727272728: F5~227.27272727272728 + E4~227.27272727272728,
227.27272727272728: A4~227.27272727272728 + F5^227.27272727272728 + B4~227.27272727272728 + E4~227.27272727272728,
227.27272727272728: G5~227.27272727272728,
227.27272727272728: E4~227.27272727272728 + B4~227.27272727272728 + D4~227.27272727272728,
227.27272727272728: D4~227.27272727272728`;


onInput("i", () => {
  clearText()
  if (music) music.end()                      
  music = playTune(backgroundMusic, Infinity) 
  currentlevel = 1
  resetGuards()                               
  setMap(levels[1])
  setBackground(background)                   
})




function movetostart() {
     setMap(levels[0])
     setBackground(startbackground) 

addText("Welcome to", { 
  x: 4,
  y: 4,
  color: color`9`

})

addText("Past The Patrol!", { 
  x: 2,
  y: 6,
  color: color`9`

})

    addText("To start, press i", { 
  x: 2,
  y: 9,
  color: color`2`

})

   addText("For help, press j", { 
  x: 2,
  y: 12,
  color: color`2`

})
   }
 
movetostart()

onInput("j", () => {
  clearText()
  if (music) music.end()          
  music = null                    
  setMap(levels[0])
  setBackground(startbackground)  
  currentlevel = 0
  
  addText("Dodge the guards", { 
  x: 2,
  y: 2,
  color: color`2`})
  
  addText("to reach the door", { 
  x: 2,
  y: 4,
  color: color`2`})

  addText("w: move up", { 
  x: 2,
  y: 6,
  color: color`2`})
  addText("s: move down", { 
  x: 2,
  y: 8,
  color: color`2`})
  
  addText("a: move left", { 
  x: 2,
  y: 10,
  color: color`2`})
  
  addText("d: move right", { 
  x: 2,
  y: 12,
  color: color`2`})

  addText("Press i to start", { 
  x: 2,
  y: 14,
  color: color`2`})
  
})


let dir = 1          
let steps = 2      
let firstStretch = true  

let dir2 = 1          
let steps2 = 1     
let firstStretch2 = true  

function resetGuards() {                    
  dir = 1; steps = 2; firstStretch = true   
  dir2 = 1; steps2 = 1; firstStretch2 = true 
  dir3 = 1; steps3 = 3                      
  dir4 = -1; steps4 = 3                     
}                                

setInterval(() => {
  if (currentlevel !== 1) return  

  const f = getFirst(guard1)      
  if (!f) return                  

  f.x += dir                      
  steps -= 1                      

  if (steps === 0) {              
    if (firstStretch) {
      firstStretch = false        
      dir = -1                    
      steps = 3                   
    } else {
      dir = -dir                  
      steps = 3                   
    }
  }
}, 500)                          

setInterval(() => {
  if (currentlevel !== 1) return  

  const g = getFirst(guard2)      
  if (!g) return                  

  g.x += dir2                     
  steps2 -= 1                      

  if (steps2 === 0) {              
    if (firstStretch2) {
      firstStretch2 = false        
      dir2 = -1                    
      steps2 = 3                   
    } else {
      dir2 = -dir2                  
      steps2 = 3                   
    }
  }
}, 450)                          


let dir3 = 1    
let steps3 = 3  



setInterval(() => {                 
  if (currentlevel !== 1) return    

  const h = getFirst(guard3)        
  if (!h) return                    

  h.x += dir3                       
  steps3 -= 1                       

  if (steps3 === 0) {               
    dir3 = -dir3                    
    steps3 = 3                      
  }
}, 450)                            

let dir4 = -1   
let steps4 = 3  

setInterval(() => {                 
  if (currentlevel !== 1) return    

  const k = getFirst(guard4)        
  if (!k) return                    

  k.x += dir4                       
  steps4 -= 1                       

  if (steps4 === 0) {               
    dir4 = -dir4                    
    steps4 = 3                      
  }
}, 300)                             

setInterval(() => { 
if (currentlevel !== 1) return 

const guardcaught =
tilesWith(player,guard1).length > 0 || tilesWith(player,guard2).length > 0 || tilesWith(player,guard3).length > 0 ||
tilesWith(player,guard4).length > 0 



if (guardcaught){
setMap(levels[2])
setBackground(startbackground) 
currentlevel = 2
addText("You Lose!", { 
  x: 6,
  y: 4,
  color: color`9`
  })

  addText("To start again,", { 
  x: 3,
  y: 8,
  color: color`9`
  })

  addText("press i", { 
  x: 6,
  y: 10,
  color: color`9`
  })
  
}
}, 100)

afterInput(() => {
  if (currentlevel !== 1) return                 
  if (tilesWith(player, door).length > 0) {      
    setMap(levels[2])
    setBackground(startbackground)               
    addText("You win!", { x: 6, y: 4, color: color`4` })
    addText("If you want to ", { x: 4, y: 6, color: color`4` })
    addText("play again ", { x: 4, y: 8, color: color`4` })    
    addText("Press i ", { x: 6, y: 12, color: color`4` })
    currentlevel = 2                            
  }
})
