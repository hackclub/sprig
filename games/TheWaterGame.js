/*
@title: The pipe game
@author: Programmi5
@description: build a pipe before the time runs out!
@tags: ['music', 'puzzle']
@addedOn: 2026-12-10
*/
const markierung = bitmap `
6666666666666666
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6..............6
6666666666666666`
const m_aufgenommen = bitmap `
8888888888888888
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8..............8
8888888888888888`

const verloren_melodie = tune`
150: G4~150,
150: F4~150,
150: E4~150,
150: D4~150,
150: C4~150,
150: undefined~150,
150: undefined~150,
3750`






const gewonnen_melodie = tune`
150: C4~150,
150: E4~150,
150: G4~150,
150: C5~150,
150: E5~150,
150: G5~150 + E5~150,
150: C5~150 + G4~150,
3750`



const wand = bitmap`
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
LLLLLLLLLLLLLLLL`
const rohrH = bitmap`
................
................
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
1111111111111111
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
................
................`
const rohrV = bitmap`
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..
..LL11111111LL..`
const rohrlu = bitmap`
................
................
LLLLLLLLLLLLLL..
LLLLLLLLLLLLLL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
LLLL11111111LL..
LLLL11111111LL..
..LL11111111LL..
..LL11111111LL..`
const rohrru = bitmap`
................
................
..LLLLLLLLLLLLLL
..LLLLLLLLLLLLLL
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL11111111LLLL
..LL11111111LLLL
..LL11111111LL..
..LL11111111LL..`
const rohrro = bitmap`
..LL11111111LL..
..LL11111111LL..
..LL11111111LLLL
..LL11111111LLLL
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LL111111111111
..LLLLLLLLLLLLLL
..LLLLLLLLLLLLLL
................
................`
const rohrlo = bitmap`
..LL11111111LL..
..LL11111111LL..
LLLL11111111LL..
LLLL11111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
111111111111LL..
LLLLLLLLLLLLLL..
LLLLLLLLLLLLLL..
................
................`
const fortschritt = bitmap `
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
3333333333333333`


const rohrHf = bitmap`
................
................
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
DDDDDDDDDDDDDDDD
DD44DDDDDDDD44DD
D44DDDDDDDDDDDDD
DDDDDDDDDDDDDDDD
DDDDDDD44444DDDD
DDDDDDDDDDDDDDDD
DD44DDDDDDDDDDDD
DDDDDDDDDDDDDD4D
LLLLLLLLLLLLLLLL
LLLLLLLLLLLLLLLL
................
................`
const rohrVf = bitmap`
..LLDDDDDDDDLL..
..LLD4DDDD4DLL..
..LLD4DDDD4DLL..
..LLD4DDDDDDLL..
..LLD44DDDDDLL..
..LLDD4DDDDDLL..
..LLDDDDDDDDLL..
..LLDDDD4DDDLL..
..LLDDD44DDDLL..
..LLDDD4DDDDLL..
..LLDDD4DDDDLL..
..LLDDDDDDDDLL..
..LLDDDDDDDDLL..
..LLDDDDDD4DLL..
..LLD4DDDD4DLL..
..LLDDDDDDDDLL..`
const rohrruf = bitmap`
................
................
..LLLLLLLLLLLLLL
..LLLLLLLLLLLLLL
..LLDDDDDDDDDDDD
..LLDD44DD444DDD
..LLD44DDDDDDDDD
..LLDDDDDDDDDDDD
..LLDDDDDDD4444D
..LLDDDDDDDDDDDD
..LLDDD4DDD4DDDD
..LLDDDDDD44DDDD
..LLD4DDDD4DLLLL
..LLD44DDD4DLLLL
..LLDD4DDDDDLL..
..LLDDDDDDDDLL..`
const rohrrof = bitmap`
..LLDDDDDDDDLL..
..LLDDDDDDDDLL..
..LLDDD4DDDDLLLL
..LLDD44DDDDLLLL
..LLDD4DDDDDDDDD
..LLDDDDDDDDDDDD
..LLDDDDDDD4444D
..LLDDDDDDDDDDDD
..LLDD44DDDDDDDD
..LLDDDDDDDDDDDD
..LLDDDDDDDD44DD
..LLDDDDDDDDDDDD
..LLLLLLLLLLLLLL
..LLLLLLLLLLLLLL
................
................`
const rohrluf = bitmap`
................
................
LLLLLLLLLLLLLL..
LLLLLLLLLLLLLL..
DDDDDDDDDDDDLL..
DD44DDDDDDDDLL..
D44DDDDDDDDDLL..
DDDDDDDDDDDDLL..
DDDDDDD4444DLL..
DDDDDDDDDDDDLL..
DD44DDDDDDD4LL..
DDDDDDDDDD44LL..
LLLLDDD4DD44LL..
LLLLDDD4D44DLL..
..LLDDDDD4DDLL..
..LLDDDDDDDDLL..`
const rohrlof = bitmap`
..LLDDDDDDDDLL..
..LLDD4DDDDDLL..
LLLLDD4DDDDDLL..
LLLLDD4DD4DDLL..
DDDDDD4DD4DDLL..
DDDDDDDDDDDDLL..
DDDDDDDDDDDDLL..
D44DDDDDDDDDLL..
DDDDDDDD4DDDLL..
D444DDDD4DDDLL..
DDD44DDDDDDDLL..
DDDDDDDDDDDDLL..
LLLLLLLLLLLLLL..
LLLLLLLLLLLLLL..
................
................`
const gliber = bitmap`
DDDDDDDDDDDDDDDD
DDD4DDDDDDDDDDDD
DD44DDDDD4DDDDDD
DD44DDDDD44DDDDD
DDD4DDDDDD44DDDD
DDDDDDDDDD44DDDD
DDDDDDDDDD4DDDDD
DDDDDDD4DDD4DDDD
DDDDDDD4DDD4DDDD
DDDDDDDDDDDDDDDD
DD4DDDDDDDDDDDDD
DD44DDD4DDDDDDDD
DDDDDDD4DDDDD4DD
DDDDDD4DDDDDD4DD
DDDDDDDDDD4DDDDD
DDDDDDDDDDDDDDDD`

const alle_gegenstaende = {
  w: wand,
  h: rohrH,
  v: rohrV,
  l: rohrlu,
  r: rohrru,
  g: rohrro,
  k: rohrlo,
  H: rohrHf,
  V: rohrVf,
  L: rohrluf,
  R: rohrruf,
  K: rohrlof,
  G: rohrrof,
  j: gliber
};


const anschluesse = {
  H: [[1, 0], [-1, 0]],
  V: [[0, 1], [0, -1]],
  L: [[0, 1], [-1, 0]],
  R: [[0, 1], [1, 0]],
  G: [[1, 0], [0, -1]],
  K: [[-1, 0], [0, -1]],
  j: [[-1,0],[1,0],[0,-1],[0,1]]
};
const anschluesse_ziele = {
  h: [[1, 0], [-1, 0]],
  v: [[0, 1], [0, -1]],
  l: [[0, 1], [-1, 0]],
  r: [[0, 1], [1, 0]],
  g: [[1, 0], [0, -1]],
  k: [[-1, 0], [0, -1]]
};

const  rohref= ["H", "V", "L", "R", "K", "G","H", "V","H", "V"] //gleich rohre, aber grosbuchstaben 
const rohre=["h","v","l","r","k","g","h","v","h","v"]  //gerade rohre gibt es mit 3 facher wahrscheinlichkeit
setLegend(
  ["f", fortschritt],
  ["w", wand],
  ["m", markierung],
  ["a", m_aufgenommen],
  ["h", rohrH],
  ["v", rohrV],
  ["l", rohrlu],
  ["r", rohrru],
  ["k", rohrlo],
  ["g", rohrro],
  ["H", rohrHf],
  ["V", rohrVf],
  ["L", rohrluf],
  ["R", rohrruf],
  ["K", rohrlof],
  ["G", rohrrof],
  ["j",gliber]
)

class abzweigungen{
  unten = [] //Form: [[x,y],[x,y]]
  oben = []
  rechts_links = []
  
  hinzufuegen(vektor, momentan){
    if (vektor[1]<0){
      this.oben.push([momentan[0]+vektor[0],momentan[1]+vektor[1]])
    }
    if (vektor[1]>0){
      this.unten.push([momentan[0]+vektor[0],momentan[1]+vektor[1]])
    }
    if (vektor[0]>0 || vektor[0]<0 ){
      this.rechts_links.push([momentan[0]+vektor[0],momentan[1]+vektor[1]])
    }
    
  }
  length (){
    return this.unten.length + this.oben.length + this.rechts_links.length
  }
}
gliber_teile=new abzweigungen()











const level_start_stop =[[[0,3],[19,11]],[[0,3],[19,11]],[[0,3],[19,11]],[[0,10],[19,3]]]
let level = 0
const levels = [
map`
ffffffffffffffffffff
wwwwwwwwwwwwwwwwwwww
w..................w
h.hhhh.............w
w.....v............w
w.....v............w
w.....v............w
w.....v............w
w.....v.....rhhhhl.w
w...........v....v.w
w.....v.....v....v.w
w.....gh...hk....g.h
w..................w
w..................w
w..................w
wwwwwwwwwwwwwwwwwwww`, 
map`
ffffffffffffffffffff
wwwwwwwwwwwwwwwwwwww
w..................w
h..hhhhhhhhh.......w
w..................w
w...........wwwwww.w
w..........w.......w
w..........w.....www
w..........w..ww...w
w.....w....w.......w
w.....w....w....ww.w
w.....w............h
w.....www..........w
w.....w............w
w.....w............w
wwwwwwwwwwwwwwwwwwww`,
map`
ffffffffffffffffffff
wwwwwwwwwwwwwwwwwwww
w..................w
h..................w
w....v...v...v..v..w
w....v...v...v..v..w
w....v...v...v..v..w
w....v...v...v..v..w
w....v...v...v..v..w
w....v...v...v..v..w
w....v...v...v..v..w
w....v...v...v..v..h
w..................w
w..................w
w.hhhhhhhhhhhhhhhh.w
wwwwwwwwwwwwwwwwwwww`,
map`
ffffffffffffffffffff
wwwwwwwwwwwwwwwwwwww
w..................h
w..................w
w..................w
w..................w
w..................w
w..................w
w..................w
w..................w
w..................w
w..................w
w..................w
h..................w
w..................w
wwwwwwwwwwwwwwwwwwww`
]
let zeit_x = 20
let zeit_skip = 0
const tick_speed = 50
let x_pos =0
let y_pos =0
let aufgenommen =0
let bewegen_erlaubt=1
const level_zeit=[120,180,180,180]
let zeit = level_zeit[level]*1000 //sekunden

function next_level(){
  if (level==level_zeit.length-1){
    palyTune( tune`
250: C4~250,
250: E4~250,
250: G4~250,
250: C5~250,
250: G4~250,
250: C5~250,
250: E5~250,
250: G5~250,
250: C5~250 + E5~250,
250: D5~250,
250: E5~250,
250: F5~250,
250: G5~250,
250: A4~250 + F5~250,
250: G5~250,
250: F5~250,
250: E5~250,
250: D5~250,
250: C5~250 + G4~250,
1050`)
  }else{
    level+=1
    setMap(levels[level])
    bewegen_erlaubt=1
    spawn_block()
    zeit=level_zeit[level]*1000
    zeit_x=20
    zeit_skip = 0
    setTimeout(time_down, tick_speed)
  }
}

function spawn_block (){
  let random = Math.floor(Math.random() * rohre.length)
  addSprite(1, 14, rohre[random])
  x_pos = 1
  y_pos = 14
  aufgenommen=1
  addSprite(1, 14, "a")
}

function time_down (){
  zeit-=tick_speed
  //console.log(zeit/level_zeit[level] *20 /1000)
  //console.log(zeit_x)
  if (zeit_x > zeit/level_zeit[level] *20 /1000 && zeit_x>0 && zeit_skip==0) {
    clearTile(zeit_x, 0)
    zeit_x--
    setTimeout(time_down,tick_speed)
  } else {
    if (zeit<=0  || zeit_skip==1){
      clearTile(zeit_x, 0)
      zeit_x--
      
      // Figur löschen
      clearTile(x_pos, y_pos)
      bewegen_erlaubt = 0
      gliber_teile.oben=[]
      gliber_teile.rechts_links=[]
      gliber_teile.unten = [[level_start_stop[level][0][0],level_start_stop[level][0][1]]]
      //console.log("gliber")
      gliber_animation()
    } else {
      setTimeout(time_down,tick_speed)
    }
  }
}

function bewegen(x_next,y_next){
  if (bewegen_erlaubt && x_next<19 && x_next>0 && y_next<15 && y_next > 1){
    if (aufgenommen==1){
      if (getTile(x_next,y_next).length==0){
        let figuren_hier = getTile(x_pos, y_pos)
        clearTile(x_pos, y_pos)
        for (let i = 0; i < figuren_hier.length; i++) {
           addSprite(x_next, y_next, figuren_hier[i].type)
        }
        x_pos = x_next
        y_pos = y_next
        
      } else {
        let x_vec = x_next-x_pos
        let y_vec = y_next-y_pos
        if (x_vec!=0){
          x_vec += 1*Math.sign(x_vec)
        }
        if (y_vec!=0){
          y_vec += 1*Math.sign(y_vec)
        }
        bewegen(x_pos+x_vec,y_pos+y_vec) //rekusiv um sprünge zu ermöglichen (schleife würde auch gehen, aber rekusiv ist hier eleganter)
      }
    }else {
        let figuren_hier = getTile(x_pos, y_pos);
        for (let i = 0; i < figuren_hier.length; i++) {
          if (figuren_hier[i].type == "m") {
            figuren_hier[i].remove()
            break
          }
        }
        x_pos = x_next
        y_pos = y_next
        addSprite(x_pos, y_pos, "m")
    }
  }
}

function gliber_hinzufuegen(xy_pos){ 
  const x = xy_pos[0]
  const y = xy_pos[1]
  if (getTile(x,y).length ==1){ 
    if (getTile(x,y)[0].type in anschluesse){
      let bewegungs_moeglichkeiten= anschluesse[getTile(x,y)[0].type] 
      //console.log(bewegungs_moeglichkeiten)
      for (let o=0;o<bewegungs_moeglichkeiten.length;o++){
        const richtung = bewegungs_moeglichkeiten[o]
        if (x+richtung[0]>-1 && x+richtung[0]<20 && y+richtung[1]>-1 && y+richtung[1]<16){
          if (getTile(x+richtung[0],y+richtung[1]).length==0){
            gliber_teile.hinzufuegen (richtung,xy_pos)
          }else{
            if (getTile(x,y)[0].type!="j"){ //so kann wasser nicht zurück in die rohre
              if (getTile(x+richtung[0],y+richtung[1])[0].type in anschluesse_ziele){
                const anschluesse_ziel = anschluesse_ziele[getTile(x+richtung[0],y+richtung[1])[0].type]
                for (let j=0;j<anschluesse_ziel.length;j++){
                  if (richtung[0]==anschluesse_ziel[j][0]*-1 && richtung[1]==anschluesse_ziel[j][1]*-1) {
                    gliber_teile.hinzufuegen (richtung,xy_pos)
                  }else{
                    //nichts
                  }
                }
              } else {
                //console.log(getTile(x+richtung[0],y+richtung[1])[0].type)
                if (getTile(x,y)[0].type in alle_gegenstaende){
                  //nichts
                } else {
                  throw new Error("Hier ist ein Fehler aufgetreten! : auf einem benachbartem feld ist eine figur, aber keine aus dem dict!")
                }
              }
            } else {
              //nichts
            }
          }
        }
      }
    } else {
      //console.log(getTile(x,y)[0].type)
      throw new Error("Hier ist ein Fehler aufgetreten! : an dem Feld ist nur eine figur, aber keine aus dem dict!")
    }
  } else { // wenn was kapput gegangen ist
    throw new Error("Hier ist ein Fehler aufgetreten! : an dem feld ist mehr als 1 figur!")
  } 
}


function place_gliber(x,y){ 
  if( x ==level_start_stop[level][1][0] && y ==level_start_stop[level][1][1] ){
    const temp = getTile(x,y)[0]
    const ersatz = rohref[rohre.indexOf(temp.type)]
    temp.remove()
    addSprite(x,y, ersatz)
    return 2 //ende
  }
  
  if (getTile(x,y).length==1){
    if (!(getTile(x,y)[0].type in anschluesse)){
        const temp = getTile(x,y)[0]
        const ersatz = rohref[rohre.indexOf(temp.type)]
        temp.remove()
        addSprite(x,y, ersatz)
        return 1
      } else {
        return 0
      }
  } 
  if (getTile(x,y).length==0){
    addSprite(x,y, "j")
    return 1
  }
  throw new Error("Hier ist ein Fehler aufgetreten! : an dem feld ist mehr als 1 figur!")
}

function gliber_animation(){
  let fertig = 0
  for (let i = gliber_teile.unten.length-1;i>-1;i--){ 
    const temp =place_gliber(gliber_teile.unten[i][0],gliber_teile.unten[i][1])
    if (temp==1){ 
      gliber_hinzufuegen(gliber_teile.unten[i]) 
      gliber_teile.unten.splice(i, 1)
      fertig = 1
      break
    }
    if (temp==2){
      fertig=2
      break
    }
    gliber_teile.unten.splice(i, 1)
  }
  if (fertig==0){
    for (let i = gliber_teile.rechts_links.length-1;i>-1;i--){
      const temp = place_gliber(gliber_teile.rechts_links[i][0],gliber_teile.rechts_links[i][1])
      if (temp==1){
        gliber_hinzufuegen(gliber_teile.rechts_links[i])
        gliber_teile.rechts_links.splice(i, 1)
        fertig = 1
        break
      }
      if (temp==2){
        fertig=2
        break
      }
      gliber_teile.rechts_links.splice(i, 1)
    }
    if (fertig==0){
      for (let  i = gliber_teile.oben.length-1;i>-1;i--){
        const temp=place_gliber(gliber_teile.oben[i][0],gliber_teile.oben[i][1])
        if (temp==1 ){
          gliber_hinzufuegen(gliber_teile.oben[i])
          gliber_teile.oben.splice(i, 1)
          fertig = 1
          break
        }
        if (temp==2){
          fertig=2
          break
        }
        gliber_teile.oben.splice(i, 1)
      }
    }
  }
  

  //console.log(gliber_teile) 
  if (fertig==2){ //geschaft-> next level
    //console.log("geschaft!")
    playTune(gewonnen_melodie)
    setTimeout(next_level, 2000)
  } else {
  
    if (gliber_teile.length()!=0){
      setTimeout(gliber_animation, 50)
    } else{ //verloren
      //console.log("verloren!")
      addText("You lost!", {x: 6, y: 7, color: color`0`})
      playTune(verloren_melodie)

    }
  }
}


onInput("s", () => {
  bewegen(x_pos,y_pos+1)
})

onInput("w", () => {
  bewegen(x_pos,y_pos-1)
})

onInput("a", () => {
  bewegen(x_pos-1,y_pos)
})

onInput("d", () => {
  bewegen(x_pos+1,y_pos)
})

onInput("i", () => {
  if (getTile(1,14).length !=0 && bewegen_erlaubt==1){
     return 0
  }

  let figuren_hier = getTile(x_pos, y_pos);
  for (let i = 0; i < figuren_hier.length; i++) {
    if (figuren_hier[i].type == "m"||figuren_hier[i].type == "a") {
      figuren_hier[i].remove()
      break
    }
  }

  spawn_block()
})

onInput("k",() => {
   zeit_skip=1
})




setMap(levels[level])
spawn_block()
setTimeout(time_down, tick_speed)

