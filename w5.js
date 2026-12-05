/* Workshop part 2: Genre starter kits + design lab */
(function(){
const OV=`function overlap(a,b)
 return a.x<b.x+b.w and b.x<a.x+a.w and a.y<b.y+b.h and b.y<a.y+a.h
end`;
const LEVEL=`level={
"................................",
"................................",
"................................",
"................................",
"................................",
"................................",
"...........................ooo..",
"..........................=====.",
"...........ooo..................",
"..........=====......ooo........",
"....................=====.......",
"....ooo.........................",
"...=====........................",
"................................",
"########....##########....######",
"########....##########....######"}
function load_level()
 for y=1,#level do
  for x=1,#level[y] do
   local ch=sub(level[y],x,x)
   local t=0
   if (ch=="#") t=33
   if (ch=="=") t=32
   if (ch=="o") t=3
   mset(x-1,y-1,t)
  end
 end
end
function solid(x,y) return fget(mget(x\\8,y\\8),0) end`;

const SHMUP=`${OV}
function _init()
 ship={x=60,y=110,w=8,h=8,inv=0}
 bullets={} enemies={} parts={} stars={}
 score=0 lives=3 wave_t=0 over=false
 for i=1,30 do add(stars,{x=rnd(128),y=rnd(128),s=rnd(1.5)+0.5}) end
end
function spawn_wave(n)
 for i=0,n-1 do add(enemies,{x=10+i*20,y=-8-i*4,w=8,h=8,dy=0.6,t=rnd()}) end
end
function boom(x,y)
 for i=1,12 do local a=rnd() add(parts,{x=x,y=y,dx=cos(a)*rnd(2),dy=sin(a)*rnd(2),l=15}) end
 sfx(3)
end
function _update()
 for s in all(stars) do s.y=(s.y+s.s)%128 end
 for p in all(parts) do p.x+=p.dx p.y+=p.dy p.l-=1 if (p.l<0) del(parts,p) end
 if over then
  if (btnp(5)) _init()
  return
 end
 if (btn(0)) ship.x-=2
 if (btn(1)) ship.x+=2
 ship.x=mid(0,ship.x,120)
 if (btnp(5)) add(bullets,{x=ship.x+3,y=ship.y-4,w=2,h=4}) sfx(0)
 for b in all(bullets) do b.y-=4 if (b.y<-8) del(bullets,b) end
 wave_t-=1
 if (wave_t<=0) spawn_wave(3+flr(rnd(3))) wave_t=90
 for e in all(enemies) do
  e.y+=e.dy e.x+=sin(t()+e.t)*0.6
  if (e.y>130) del(enemies,e)
  for b in all(bullets) do
   if overlap(b,e) then del(enemies,e) del(bullets,b) score+=10 boom(e.x+4,e.y+4) break end
  end
  if overlap(e,ship) and ship.inv==0 then
   lives-=1 ship.inv=60 del(enemies,e) boom(ship.x+4,ship.y+4)
   if (lives<=0) over=true
  end
 end
 if (ship.inv>0) ship.inv-=1
end
function _draw()
 cls()
 for s in all(stars) do pset(s.x,s.y,s.s>1.2 and 7 or 5) end
 for e in all(enemies) do spr(30,e.x,e.y) end
 for b in all(bullets) do rectfill(b.x,b.y,b.x+1,b.y+3,10) end
 for p in all(parts) do pset(p.x,p.y,p.l>8 and 10 or 8) end
 if (not over and ship.inv%4<2) spr(17,ship.x,ship.y)
 print("score "..score,2,2,7)
 for i=1,lives do spr(6,128-i*9,1) end
 if (over) print("game over - ❎ to retry",20,60,8)
end`;

WORLDS.push({name:"Genre starter kits",color:"#1d6b52",blurb:"Build the core of five game genres by combining everything you know.",missions:[
{id:"shmup",title:"Shoot 'em up",learned:["Waves of enemies come from a spawn timer + a spawn function","Bullets vs enemies is a loop inside a loop with overlap","Explosions, invincibility and a starfield make it feel like an arcade game"],
 cards:[
 {t:"blueprint",say:"A **shoot 'em up** (like Galaga or Gradius) is mostly **lists of things** bumping into each other:",parts:[
  {k:"Data",v:"`ship`, and lists: `bullets`, `enemies`, `parts` (explosions), `stars`. Plus `score` and `lives`."},
  {k:"Rules",v:"A timer spawns **waves**. Bullets fly up and die off-screen. Bullet hits enemy: both vanish, explosion, +10. Enemy hits ship: lose a life, blink for a bit."},
  {k:"Draw",v:"Starfield first, then enemies, bullets, explosions, ship, then the HUD on top."},
  {k:"State",v:"Playing or game over."}],uses:["many","touch","juice","hud"]},
 {t:"learn",say:"Start with the mood: a **scrolling starfield**. Fast stars are bright, slow ones are dim. That fakes depth (called **parallax**).",code:`function _init()
 stars={}
 for i=1,40 do add(stars,{x=rnd(128),y=rnd(128),s=rnd(1.5)+0.5}) end
end
function _update()
 for s in all(stars) do s.y=(s.y+s.s)%128 end
end
function _draw()
 cls()
 for s in all(stars) do pset(s.x,s.y,s.s>1.2 and 7 or 5) end
 spr(17,60,110)
end`},
 {t:"code",task:"Write `spawn_wave(n)`: add `n` enemies to `enemies`. Enemy number i (counting from **0**) goes at `x=10+i*20`, `y=-8`. Each enemy is `{x=..,y=..,w=8,h=8,dy=0.5}`.",start:`enemies={}
function spawn_wave(n)
 -- your code here
end`,check:a=>{if(a.g("type(spawn_wave)")!=="function")return"Keep spawn_wave.";const e=a.g("(function() enemies={} spawn_wave(5) return enemies end)()");const n=Object.keys(e||{}).length;if(n!==5)return`spawn_wave(5) made ${n} enemies, it should make 5.`;for(let i=1;i<=5;i++){const q=e[i];if(!q||q.x!==10+(i-1)*20)return`Enemy ${i} should be at x=${10+(i-1)*20}. Start counting i at 0: for i=0,n-1 do`;if(q.y!==-8)return"Enemies start just above the screen at y=-8.";if(q.w!==8||q.h!==8||q.dy!==0.5)return"Each enemy needs w=8, h=8 and dy=0.5 too."}if(a.g("(function() enemies={} spawn_wave(2) spawn_wave(2) return #enemies end)()")!==4)return"Calling it twice should ADD more enemies, not replace them.";return true},
  hints:["`for i=0,n-1 do` ... `end`","`add(enemies,{x=10+i*20,y=-8,w=8,h=8,dy=0.5})`"],answer:`enemies={}
function spawn_wave(n)
 for i=0,n-1 do
  add(enemies,{x=10+i*20,y=-8,w=8,h=8,dy=0.5})
 end
end`},
 {t:"code",task:"Write `check_hits()`: for every enemy and every bullet, if they `overlap`: delete both, add `10` to `score`, and call `boom(e.x,e.y)`. Use `break` after a hit so that bullet isn't checked again.",start:OV+`
parts={}
function boom(x,y) add(parts,{x=x,y=y}) end

function check_hits()
 -- your code here
end`,check:a=>{if(a.g("type(check_hits)")!=="function")return"Keep check_hits.";const r=a.g("(function() enemies={{x=50,y=50,w=8,h=8}} bullets={{x=52,y=52,w=2,h=4}} score=0 parts={} check_hits() return {#enemies,#bullets,score,#parts} end)()");if(!r)return"check_hits crashed.";if(r[1]!==0)return"A bullet on top of an enemy should delete the enemy: del(enemies,e)";if(r[2]!==0)return"The bullet should be deleted too: del(bullets,b)";if(r[3]!==10)return"A hit is worth 10 points: score+=10";if(r[4]<1)return"Call boom(e.x,e.y) for the explosion.";const m=a.g("(function() enemies={{x=50,y=50,w=8,h=8}} bullets={{x=10,y=100,w=2,h=4}} score=0 check_hits() return {#enemies,#bullets,score} end)()");if(m[1]!==1||m[2]!==1||m[3]!==0)return"A bullet far away from the enemy shouldn't hit it.";const two=a.g("(function() enemies={{x=50,y=50,w=8,h=8},{x=52,y=50,w=8,h=8}} bullets={{x=52,y=52,w=2,h=4}} score=0 check_hits() return #enemies end)()");if(two!==1)return"One bullet destroyed two enemies! Add break after a hit.";return true},
  hints:["Loop in a loop: `for e in all(enemies) do for b in all(bullets) do` ... `end end`","Inside: `if overlap(b,e) then del(enemies,e) del(bullets,b) score+=10 boom(e.x,e.y) break end`"],answer:OV+`
parts={}
function boom(x,y) add(parts,{x=x,y=y}) end

function check_hits()
 for e in all(enemies) do
  for b in all(bullets) do
   if overlap(b,e) then
    del(enemies,e)
    del(bullets,b)
    score+=10
    boom(e.x,e.y)
    break
   end
  end
 end
end`},
 {t:"learn",say:"**The whole game.** Arrows to move, ❎ to shoot. Look for each blueprint part in the code: lists, the wave timer, the hit loop, invincibility, the HUD.",code:SHMUP},
 {t:"uses",say:"Remix ideas, each one combining things you know:",items:[
  {name:"Enemy bullets",text:"Enemies aim at you with atan2 (World 1-3 math + bullets list).",code:`function _init() s={x=60,y=110} eb={} t0=0 end
function _update()
 if (btn(0)) s.x-=2
 if (btn(1)) s.x+=2
 t0+=1
 if t0%30==0 then local a=atan2(s.x-60,s.y-20) add(eb,{x=64,y=24,dx=cos(a)*1.5,dy=sin(a)*1.5}) end
 for b in all(eb) do b.x+=b.dx b.y+=b.dy if (b.y>130) del(eb,b) end
end
function _draw() cls() spr(30,60,16) spr(17,s.x,s.y) for b in all(eb) do circfill(b.x,b.y,1,8) end end`},
  {name:"Power-up",text:"A falling item that gives triple shot for a while (a timer).",code:`function _init() s={x=60,y=110} bl={} pw=0 pu={x=60,y=0} end
function _update()
 if (btn(0)) s.x-=2
 if (btn(1)) s.x+=2
 if pu then pu.y+=0.7 if (abs(pu.x-s.x)<8 and abs(pu.y-s.y)<8) pw=300 pu=nil end
 if btnp(5) then
  add(bl,{x=s.x+3,y=s.y,dx=0})
  if (pw>0) add(bl,{x=s.x+3,y=s.y,dx=-1}) add(bl,{x=s.x+3,y=s.y,dx=1})
 end
 for b in all(bl) do b.y-=4 b.x+=b.dx if (b.y<0) del(bl,b) end
 if (pw>0) pw-=1
end
function _draw()
 cls()
 if (pu) spr(9,pu.x,pu.y)
 spr(17,s.x,s.y)
 for b in all(bl) do rectfill(b.x,b.y,b.x+1,b.y+3,pw>0 and 11 or 10) end
end`}]},
 {t:"pico",steps:["Build the shmup in PICO-8 with your own ship and enemy sprites.","Make 3 sounds: shoot, explode, hurt."],extra:"Add a boss after wave 5 with its own health bar (HUD mission!)."}
 ]},
{id:"platformer",title:"Platformer",learned:["Design levels as strings, then turn them into map tiles","Ground checks look at the tiles under your feet","Coins on the map are collected with mget and mset"],
 cards:[
 {t:"blueprint",say:"A **platformer** (like Mario or Celeste) combines gravity, jumping and tile collision:",parts:[
  {k:"Data",v:"A level made of tiles, built from **strings** so you can see it in your code. The player: `x,y,dx,dy`."},
  {k:"Rules",v:"Gravity pulls down. Solid tiles stop you: check feet, head and sides. Jump only when standing on something. Touch a coin tile: collect it."},
  {k:"Draw",v:"The map, the player, coins counter, and a camera that follows."},
  {k:"Input",v:"Left/right to run, 🅾️ to jump."}],uses:["jump","map","walls","camera"]},
 {t:"learn",say:"Here's a neat trick: **draw the level as text**. Each letter becomes a tile: `#` grass, `=` stone, `o` coin. Easy to read and change!",code:LEVEL+`

load_level()
function _draw()
 cls(12)
 map(0,0,0,0,16,16)
end`,after:"Try changing a row of the level and run it again. That's level design!"},
 {t:"code",task:"Write `on_ground()`: return `true` if the tile under **either foot** is solid. The feet are at `p.x+1` and `p.x+6`, one pixel below the sprite: `p.y+8`.",start:LEVEL+`
load_level()
p={x=20,y=104}

function on_ground()
 -- your code here
end`,check:a=>{if(a.g("type(on_ground)")!=="function")return"Keep on_ground.";for(const [x,y,w,d] of [[20,104,true,"standing on the grass"],[20,60,false,"jumping in the air"],[72,104,false,"over the gap"],[60,104,true,"with one foot on the edge of the gap"],[90,104,true,"with the other foot on the edge"],[84,64,true,"standing on the floating stone"]]){const r=a.g(`(function() p.x=${x} p.y=${y} return on_ground() end)()`);if(!!r!==w)return`When the player is ${d} (x=${x}, y=${y}), on_ground should be ${w}. Check both feet with or.`}return true},
  hints:["`solid(p.x+1,p.y+8)` checks the left foot.","`return solid(p.x+1,p.y+8) or solid(p.x+6,p.y+8)`"],answer:LEVEL+`
load_level()
p={x=20,y=104}

function on_ground()
 return solid(p.x+1,p.y+8) or solid(p.x+6,p.y+8)
end`},
 {t:"code",task:"Write `collect()`: find the tile at the player's **middle** (`p.x+4`, `p.y+4`, divided by 8). If it's a coin (sprite `3`), replace it with `0` using `mset` and add 1 to `coins`.",start:LEVEL+`
load_level()
p={x=32,y=88} coins=0

function collect()
 -- your code here
end`,check:a=>{if(a.g("type(collect)")!=="function")return"Keep collect.";const r=a.g("(function() load_level() coins=0 p.x=32 p.y=88 collect() return {coins,mget(4,11)} end)()");if(r[1]!==1)return"The player's middle is on a coin, so coins should become 1.";if(r[2]!==0)return"The coin tile should be removed with mset(tx,ty,0).";const again=a.g("(function() collect() return coins end)()");if(again!==1)return"Collecting the same spot again shouldn't give another coin.";const air=a.g("(function() coins=0 p.x=100 p.y=20 collect() return coins end)()");if(air!==0)return"In empty air there's no coin to collect.";return true},
  hints:["`local tx,ty=(p.x+4)\\8,(p.y+4)\\8`","`if mget(tx,ty)==3 then mset(tx,ty,0) coins+=1 end`"],answer:LEVEL+`
load_level()
p={x=32,y=88} coins=0

function collect()
 local tx=flr((p.x+4)/8)
 local ty=flr((p.y+4)/8)
 if mget(tx,ty)==3 then
  mset(tx,ty,0)
  coins+=1
 end
end`},
 {t:"learn",say:"**The whole platformer.** Arrows to run, 🅾️ (Z) to jump. Notice we move x and y separately, and check the tiles before each move, just like in the Walls mission.",code:LEVEL+`

function on_ground() return solid(p.x+1,p.y+8) or solid(p.x+6,p.y+8) end
function _init()
 load_level()
 p={x=16,y=96,dx=0,dy=0,left=false} coins=0
end
function _update()
 -- run
 p.dx=0
 if (btn(0)) p.dx=-1.5 p.left=true
 if (btn(1)) p.dx=1.5 p.left=false
 if (not solid(p.x+p.dx,p.y+1) and not solid(p.x+p.dx+7,p.y+1) and not solid(p.x+p.dx,p.y+7) and not solid(p.x+p.dx+7,p.y+7)) p.x+=p.dx
 p.x=mid(0,p.x,248)
 -- jump and gravity
 if (btnp(4) and on_ground()) p.dy=-4.2 sfx(0)
 p.dy=min(p.dy+0.3,4)
 if p.dy>0 then
  for i=1,ceil(p.dy) do
   if on_ground() then p.dy=0 break end
   p.y+=1
  end
 else
  if (solid(p.x+1,p.y+p.dy) or solid(p.x+6,p.y+p.dy)) p.dy=0 else p.y+=p.dy
 end
 -- coins
 local tx,ty=(p.x+4)\\8,(p.y+4)\\8
 if (mget(tx,ty)==3) mset(tx,ty,0) coins+=1 sfx(1)
 -- fell in a pit
 if (p.y>130) _init()
end
function _draw()
 cls(12)
 camera(mid(0,p.x-60,128),0)
 map(0,0,0,0,32,16)
 spr(on_ground() and (p.dx!=0 and 1+flr(t()*8)%2 or 1) or 18,p.x,p.y,1,1,p.left)
 camera()
 spr(3,2,2) print("x"..coins,12,4,7)
end`},
 {t:"uses",items:[
  {name:"Spikes",text:"Give spike tiles a different flag. Touch one: back to the start.",code:`function _init() x=10 y=100 end
function _update()
 if (btn(1)) x+=1
 if (btn(0)) x-=1
 if (x>56 and x<70) x=10 sfx(2)
end
function _draw() cls(12) rectfill(0,108,127,127,3) for i=0,1 do spr(20,60+i*6,100) end spr(1,x,y) print("don't touch the fire!",20,20,1) end`},
  {name:"Checkpoints",text:"Save a respawn point when you touch a flag.",code:`function _init() x=10 cx=10 end
function _update()
 if (btn(1)) x+=1.5
 if (btn(0)) x-=1.5
 if (x>60) cx=60
 if (x>110) x=cx sfx(2)
end
function _draw() cls(12) rectfill(0,108,127,127,3) spr(9,60,100) rectfill(110,100,127,108,8) spr(1,x,100) print("checkpoint: "..cx,4,4,1) end`}]},
 {t:"pico",steps:["Copy LEVEL, load_level and the platformer into PICO-8.","Make a second level string and load it when you reach the right edge."],extra:"Add a slime that walks back and forth on a platform and turns around at edges (check the tile below its next step!)."}
 ]},
{id:"battle",title:"Turn-based battle",learned:["A battle is a state machine: choose, hero acts, enemy acts, win or lose","Actions change numbers; messages explain what happened","A short delay between turns makes it readable"],
 cards:[
 {t:"blueprint",say:"A **turn-based battle** (like Pokémon or Final Fantasy) is a state machine with a menu:",parts:[
  {k:"Data",v:"`hero` and `foe` records: `hp`, `max`, `atk`. A menu: `{\"attack\",\"heal\"}`. A message `msg`."},
  {k:"Rules",v:"On your turn, pick an action. Then the foe attacks. Check for a win or loss after every action."},
  {k:"State",v:"`\"choose\"` → `\"foe\"` → back to `\"choose\"`… until `\"win\"` or `\"lose\"`. A timer pauses between turns."},
  {k:"Draw",v:"Both fighters, HP bars, the menu with a cursor, and the message box."}],uses:["fsm","records","elseif","dialogue","hud"]},
 {t:"code",task:"Write `do_action(choice)`:\n- `\"attack\"`: take `hero.atk` from `foe.hp` (not below 0), set `msg`\n- `\"heal\"`: add `5` to `hero.hp` (not above `hero.max`), set `msg`\n- Then: if `foe.hp` is 0, `state=\"win\"`, otherwise `state=\"foe\"`",start:`hero={hp=20,max=20,atk=4}
foe={hp=10,max=10,atk=3}
state="choose" msg=""

function do_action(choice)
 -- your code here
end`,check:a=>{if(a.g("type(do_action)")!=="function")return"Keep do_action.";const r=a.g("(function() hero={hp=20,max=20,atk=4} foe={hp=10,max=10,atk=3} state='choose' msg='' do_action('attack') return {foe.hp,state,msg} end)()");if(r[1]!==6)return`Attack should take 4 from the foe (10 → 6), got ${r[1]}.`;if(r[2]!=="foe")return"After your action, it's the foe's turn: state=\"foe\"";if(!r[3])return"Set msg so the player knows what happened, like \"you hit for 4!\"";const h=a.g("(function() hero={hp=12,max=20,atk=4} foe={hp=10,max=10,atk=3} do_action('heal') return hero.hp end)()");if(h!==17)return`Heal should add 5 (12 → 17), got ${h}.`;const c=a.g("(function() hero={hp=18,max=20,atk=4} foe={hp=10,max=10,atk=3} do_action('heal') return hero.hp end)()");if(c!==20)return"Healing shouldn't go above hero.max. Use min().";const w=a.g("(function() hero={hp=20,max=20,atk=4} foe={hp=3,max=10,atk=3} do_action('attack') return {foe.hp,state} end)()");if(w[1]!==0)return"foe.hp shouldn't go below 0. Use max(0, ...).";if(w[2]!=="win")return"When foe.hp reaches 0, state should be \"win\".";return true},
  hints:["`if choice==\"attack\" then foe.hp=max(0,foe.hp-hero.atk) msg=\"you hit!\"`","`elseif choice==\"heal\" then hero.hp=min(hero.max,hero.hp+5) msg=\"you heal.\" end`","Then: `if foe.hp==0 then state=\"win\" else state=\"foe\" end`"],answer:`hero={hp=20,max=20,atk=4}
foe={hp=10,max=10,atk=3}
state="choose" msg=""

function do_action(choice)
 if choice=="attack" then
  foe.hp=max(0,foe.hp-hero.atk)
  msg="you hit for "..hero.atk.."!"
 elseif choice=="heal" then
  hero.hp=min(hero.max,hero.hp+5)
  msg="you feel better."
 end
 if foe.hp==0 then
  state="win"
 else
  state="foe"
 end
end`,alts:[{label:"Short-hand",code:`hero={hp=20,max=20,atk=4}
foe={hp=10,max=10,atk=3}
state="choose" msg=""

function do_action(choice)
 if (choice=="attack") foe.hp=max(0,foe.hp-hero.atk) msg="you hit!"
 if (choice=="heal") hero.hp=min(hero.max,hero.hp+5) msg="you heal."
 state=foe.hp==0 and "win" or "foe"
end`}]},
 {t:"learn",say:"**The full battle.** Up/down to choose, ❎ to act. A `wait` timer gives each message time to be read. When it's over, ❎ starts a new fight.",code:`function _init()
 hero={hp=20,max=20,atk=4}
 foe={hp=16,max=16,atk=3,name="slime"}
 menu={"attack","heal"} sel=1
 state="choose" msg="a wild slime appears!" wait=0
end
function do_action(c)
 if c=="attack" then
  local d=hero.atk+flr(rnd(3)) foe.hp=max(0,foe.hp-d) msg="you hit for "..d.."!" sfx(2) shake=4
 else hero.hp=min(hero.max,hero.hp+5) msg="you heal 5 hp." sfx(4) end
 state=foe.hp==0 and "win" or "foe" wait=40
end
function foe_attack()
 local d=foe.atk+flr(rnd(3)) hero.hp=max(0,hero.hp-d) msg="slime hits you for "..d.."!" sfx(3)
 state=hero.hp==0 and "lose" or "choose" wait=30
end
function _update()
 if (wait>0) wait-=1 return
 if state=="choose" then
  if (btnp(2) or btnp(3)) sel=3-sel
  if (btnp(5)) do_action(menu[sel])
 elseif state=="foe" then foe_attack()
 elseif state=="win" then msg="you won! ❎ to fight again" if (btnp(5)) _init()
 elseif state=="lose" then msg="you fainted... ❎ to retry" if (btnp(5)) _init() end
end
function bar(x,y,v,m,c) rect(x,y,x+41,y+4,7) rectfill(x+1,y+1,x+1+40*v/m,y+3,c) end
function _draw()
 cls(1)
 local sx=(state=="foe" and wait>20) and rnd(3)-1 or 0
 if (foe.hp>0) sspr(112,0,8,8,76+sx,20,32,32)
 bar(76,56,foe.hp,foe.max,8)
 sspr(8,0,8,8,16,52,24,24)
 bar(10,80,hero.hp,hero.max,11) print(hero.hp.."/"..hero.max,54,80,7)
 rectfill(0,92,127,127,0) rect(0,92,127,127,7)
 print(msg,4,96,7)
 if state=="choose" and wait==0 then
  for i=1,2 do print((i==sel and "> " or "  ")..menu[i],8,104+i*8,i==sel and 10 or 6) end
 end
end`},
 {t:"uses",say:"Ways to grow it:",items:[
  {name:"Items in battle",text:"Add \"item\" to the menu and open your inventory (Menus & UI world) during your turn.",code:`menu={"attack","heal","item","run"} sel=1
function _update()
 if (btnp(2)) sel=(sel-2)%#menu+1
 if (btnp(3)) sel=sel%#menu+1
end
function _draw() cls(1) for i=1,#menu do print((i==sel and "> " or "  ")..menu[i],10,40+i*10,i==sel and 10 or 6) end end`},
  {name:"Speed decides who goes first",text:"Give both fighters a speed stat and sort them into a turn order.",code:`order={{name="pip",spd=5},{name="slime",spd=2},{name="bat",spd=7}}
for i=1,#order do for j=i+1,#order do if order[j].spd>order[i].spd then order[i],order[j]=order[j],order[i] end end end
cls(1) for i=1,#order do print(i..". "..order[i].name.." (speed "..order[i].spd..")",10,30+i*10,7) end`}]},
 {t:"pico",steps:["Build the battle in PICO-8 with your own monster sprite (draw it big with sspr)."],extra:"Make the foe sometimes heal itself when its hp is low (that's simple AI!)."}
 ]},
{id:"puzzle",title:"Block-pushing puzzle",learned:["Grid games keep positions in tiles, not pixels","Pushing = check the next tile, then the one after it","An undo button is a list of saved positions (a stack)"],
 cards:[
 {t:"blueprint",say:"A **block-pushing puzzle** (like Sokoban) is all about rules on a grid:",parts:[
  {k:"Data",v:"Walls from the level string. `crates`: a list of `{x,y}` (in tiles). Targets. The player's tile. A `history` list for undo."},
  {k:"Rules",v:"Moving into a crate pushes it, but only if the space behind it is free (no wall, no other crate). You win when every target has a crate."},
  {k:"Draw",v:"Floor, walls, targets, crates (a different color when on a target), player."},
  {k:"Input",v:"Arrows move one tile per press (btnp). 🅾️ undoes."}],uses:["walls","lists","records","return"]},
 {t:"code",task:"Write `crate_at(x,y)`: return the crate in `crates` at tile x,y, or `nil` if there isn't one.",start:`crates={{x=3,y=2},{x=5,y=5}}

function crate_at(x,y)
 -- your code here
end`,check:a=>{if(a.g("type(crate_at)")!=="function")return"Keep crate_at.";if(a.g("crate_at(3,2)==crates[1]")!==true)return"crate_at(3,2) should return the first crate (the table itself).";if(a.g("crate_at(5,5)==crates[2]")!==true)return"crate_at(5,5) should return the second crate.";if(a.g("crate_at(4,4)")!==undefined)return"crate_at(4,4) should return nil: there's no crate there.";if(a.g("crate_at(3,5)")!==undefined)return"crate_at(3,5) should be nil. Both x AND y must match.";return true},
  hints:["`for c in all(crates) do` ... `end`","`if c.x==x and c.y==y then return c end`. If the loop finishes, nothing matched (nil)."],answer:`crates={{x=3,y=2},{x=5,y=5}}

function crate_at(x,y)
 for c in all(crates) do
  if c.x==x and c.y==y then
   return c
  end
 end
end`},
 {t:"code",task:"Write `try_move(dx,dy)`. The player is at `px,py`. Let `nx,ny` be the next tile.\n- If it's a wall: do nothing\n- If there's a crate there: the tile **after** it (`nx+dx,ny+dy`) must be free (not a wall, no crate). If free, move the crate there and move the player. If not, do nothing\n- Otherwise: just move the player",start:`walls={}
function wall(x,y) return walls[x..","..y] end
for x=0,7 do walls[x..",0"]=true walls[x..",7"]=true walls["0,"..x]=true walls["7,"..x]=true end
crates={{x=3,y=2},{x=4,y=2}}
px,py=2,2

function crate_at(x,y)
 for c in all(crates) do if c.x==x and c.y==y then return c end end
end

function try_move(dx,dy)
 local nx,ny=px+dx,py+dy
 -- your code here
end`,check:a=>{if(a.g("type(try_move)")!=="function")return"Keep try_move.";const run=s=>a.g(`(function() crates={{x=3,y=2},{x=4,y=2}} ${s} return {px,py,crates[1].x,crates[1].y,crates[2].x,crates[2].y} end)()`);
   let r=run("px,py=2,3 try_move(1,0)");if(r[1]!==3||r[2]!==3)return"Moving into an empty tile should move the player.";
   r=run("px,py=1,3 try_move(-1,0)");if(r[1]!==1)return"Moving into a wall shouldn't move the player.";
   r=a.g("(function() crates={{x=3,y=3},{x=6,y=6}} px,py=2,3 try_move(1,0) return {px,crates[1].x} end)()");if(r[2]!==4)return"Walking into a crate with free space behind it should push the crate one tile.";if(r[1]!==3)return"After pushing, the player should move into the crate's old spot.";
   r=run("px,py=2,2 try_move(1,0)");if(r[1]!==2||r[3]!==3||r[5]!==4)return"Two crates in a row can't be pushed. Nothing should move.";
   r=a.g("(function() crates={{x=6,y=3}} px,py=5,3 try_move(1,0) return {px,crates[1].x} end)()");if(r[1]!==5||r[2]!==6)return"A crate against a wall can't be pushed, and the player shouldn't move.";return true},
  hints:["`if (wall(nx,ny)) return`","`local c=crate_at(nx,ny)` then `if c then if wall(nx+dx,ny+dy) or crate_at(nx+dx,ny+dy) then return end c.x+=dx c.y+=dy end`","Last: `px,py=nx,ny`"],answer:`walls={}
function wall(x,y) return walls[x..","..y] end
for x=0,7 do walls[x..",0"]=true walls[x..",7"]=true walls["0,"..x]=true walls["7,"..x]=true end
crates={{x=3,y=2},{x=4,y=2}}
px,py=2,2

function crate_at(x,y)
 for c in all(crates) do if c.x==x and c.y==y then return c end end
end

function try_move(dx,dy)
 local nx,ny=px+dx,py+dy
 if (wall(nx,ny)) return
 local c=crate_at(nx,ny)
 if c then
  if (wall(nx+dx,ny+dy) or crate_at(nx+dx,ny+dy)) return
  c.x+=dx c.y+=dy
 end
 px,py=nx,ny
end`,win:"Notice the **guards**: each `return` stops early when a move isn't allowed. Puzzle rules are mostly a list of \"if this is blocked, stop\"."},
 {t:"learn",say:"**The full puzzle.** Push the crates onto the pink pads. 🅾️ (Z) undoes a move. ❎ restarts. Undo works by saving a copy of every position **before** each move, in a list (a **stack**).",code:`map_s={
"########",
"#......#",
"#.c.t..#",
"#..##..#",
"#.c..t.#",
"#......#",
"########"}
function setup()
 crates={} targets={} hist={}
 for y=1,#map_s do for x=1,#map_s[y] do
  local ch=sub(map_s[y],x,x)
  if (ch=="c") add(crates,{x=x-1,y=y-1})
  if (ch=="t") add(targets,{x=x-1,y=y-1})
 end end
 px,py=1,1 won=false
end
function wall(x,y) return sub(map_s[y+1] or "#",x+1,x+1)=="#" end
function crate_at(x,y) for c in all(crates) do if c.x==x and c.y==y then return c end end end
function snapshot()
 local s={px=px,py=py,c={}}
 for c in all(crates) do add(s.c,{x=c.x,y=c.y}) end
 add(hist,s)
end
function try_move(dx,dy)
 local nx,ny=px+dx,py+dy
 if (wall(nx,ny)) return
 local c=crate_at(nx,ny)
 if (c and (wall(nx+dx,ny+dy) or crate_at(nx+dx,ny+dy))) return
 snapshot()
 if (c) c.x+=dx c.y+=dy sfx(5)
 px,py=nx,ny
end
function is_won()
 for t in all(targets) do if not crate_at(t.x,t.y) then return false end end
 return true
end
function _init() setup() end
function _update()
 if won then
  if (btnp(5)) setup()
  return
 end
 if (btnp(0)) try_move(-1,0)
 if (btnp(1)) try_move(1,0)
 if (btnp(2)) try_move(0,-1)
 if (btnp(3)) try_move(0,1)
 if btnp(4) and #hist>0 then
  local s=deli(hist) px,py=s.px,s.py crates=s.c
 end
 if (btnp(5)) setup()
 if (is_won()) won=true sfx(4)
end
function _draw()
 cls(1)
 local ox,oy=32,30
 for y=0,6 do for x=0,7 do
  if (wall(x,y)) spr(32,ox+x*8,oy+y*8) else rectfill(ox+x*8,oy+y*8,ox+x*8+7,oy+y*8+7,5)
 end end
 for t in all(targets) do spr(28,ox+t.x*8,oy+t.y*8) end
 for c in all(crates) do
  local on=false for t in all(targets) do if (t.x==c.x and t.y==c.y) on=true end
  if (on) pal(4,11)
  spr(27,ox+c.x*8,oy+c.y*8) pal()
 end
 spr(1,ox+px*8,oy+py*8)
 print("moves: "..#hist,4,4,7)
 if (won) print("solved! ❎ for again",26,100,11) else print("🅾️ undo  ❎ restart",28,100,6)
end`},
 {t:"code",task:"Write `is_won()`: return `true` only if **every** target has a crate on it (use `crate_at`).",start:`crates={{x=2,y=2},{x=5,y=3}}
targets={{x=2,y=2},{x=5,y=4}}
function crate_at(x,y)
 for c in all(crates) do if c.x==x and c.y==y then return c end end
end

function is_won()
 -- your code here
end`,check:a=>{if(a.g("type(is_won)")!=="function")return"Keep is_won.";if(a.g("is_won()")!==false)return"Only one target is covered, so is_won() should be false.";if(a.g("(function() crates[2].y=4 return is_won() end)()")!==true)return"Both targets are covered now, so is_won() should be true.";if(a.g("(function() crates={{x=2,y=2},{x=2,y=2}} return is_won() end)()")!==false)return"Check EVERY target. Two crates on the same target doesn't win.";return true},
  hints:["Look for a reason to say no: `for t in all(targets) do if not crate_at(t.x,t.y) then return false end end`","If the loop finishes without saying no: `return true`"],answer:`crates={{x=2,y=2},{x=5,y=3}}
targets={{x=2,y=2},{x=5,y=4}}
function crate_at(x,y)
 for c in all(crates) do if c.x==x and c.y==y then return c end end
end

function is_won()
 for t in all(targets) do
  if not crate_at(t.x,t.y) then
   return false
  end
 end
 return true
end`,win:"\"Every\" checks look for one reason to say **no**. \"Any\" checks look for one reason to say **yes**. You'll use both patterns forever."},
 {t:"pico",steps:["Build the puzzle in PICO-8. Design 3 levels as strings and switch to the next when solved."],extra:"Add ice tiles: a pushed crate keeps sliding until it hits something."}
 ]},
{id:"adventure",title:"Top-down adventure",learned:["A sword is a hitbox placed in front of you, based on which way you face","Big games are many small systems sharing the same data","Reuse your kits: walls, dialogue, hearts, enemies"],
 cards:[
 {t:"blueprint",say:"A **top-down adventure** (like Zelda) uses almost everything at once:",parts:[
  {k:"Data",v:"Map with walls, the player with a `dir` (which way you face), a list of enemies, hearts, items."},
  {k:"Rules",v:"Walk with wall collision. ❎ swings a sword: a hitbox appears **in front of you** for a few frames. Enemies hit by it take damage and get knocked back."},
  {k:"Draw",v:"Map, enemies, player, sword, then the HUD."},
  {k:"State",v:"Playing, talking (dialogue kit), or game over."}],uses:["walls","touch","fsm","hud","dialogue"]},
 {t:"code",task:"Write `sword_box()`: return a hitbox `{x,y,w,h}` that's **8×8** and right **next to** the player in the direction they face. `p.dir` is `0` left, `1` right, `2` up, `3` down. (Right of the player is `x=p.x+8`.)",start:`p={x=40,y=40,dir=1}

function sword_box()
 -- your code here
end`,check:a=>{if(a.g("type(sword_box)")!=="function")return"Keep sword_box.";const want={0:[32,40],1:[48,40],2:[40,32],3:[40,48]};const nm=["left","right","up","down"];for(let d=0;d<4;d++){const r=a.g(`(function() p={x=40,y=40,dir=${d}} return sword_box() end)()`);if(!r||typeof r!=="object")return"sword_box should return a table like {x=..,y=..,w=8,h=8}.";if(r.w!==8||r.h!==8)return"The box should be 8 wide (w=8) and 8 tall (h=8).";if(r.x!==want[d][0]||r.y!==want[d][1])return`Facing ${nm[d]}, the box should be at ${want[d][0]},${want[d][1]} but it's at ${r.x},${r.y}.`}return true},
  hints:["Start with `local x,y=p.x,p.y`, then change one of them based on p.dir.","`if (p.dir==0) x-=8` … and so on. Then `return {x=x,y=y,w=8,h=8}`"],answer:`p={x=40,y=40,dir=1}

function sword_box()
 local x,y=p.x,p.y
 if (p.dir==0) x-=8
 if (p.dir==1) x+=8
 if (p.dir==2) y-=8
 if (p.dir==3) y+=8
 return {x=x,y=y,w=8,h=8}
end`,alts:[{label:"Lookup table",code:`p={x=40,y=40,dir=1}
dirs={[0]={-1,0},{1,0},{0,-1},{0,1}}

function sword_box()
 local d=dirs[p.dir]
 return {x=p.x+d[1]*8,y=p.y+d[2]*8,w=8,h=8}
end`,note:"A table of directions replaces four ifs. Handy for movement too."}]},
 {t:"learn",say:"**A mini adventure**, made from your kits: walls, sword hitbox, enemy knockback, hearts, a key and a locked door. Arrows to move, ❎ to swing. Get the key from the right-hand room!",code:`${OV}
function solid(x,y) return fget(mget(x\\8,y\\8),0) end
function free(x,y) return not (solid(x,y) or solid(x+7,y) or solid(x,y+7) or solid(x+7,y+7)) end
function _init()
 p={x=16,y=16,w=8,h=8,dir=3,hp=3,inv=0,swing=0} has_key=false msg=""
 foes={} for s in all({{40,80},{90,40},{170,60},{200,100}}) do add(foes,{x=s[1],y=s[2],w=8,h=8,hp=2,kx=0,ky=0,t=rnd()}) end
end
function sword_box()
 local d=({[0]={-1,0},{1,0},{0,-1},{0,1}})[p.dir]
 return {x=p.x+d[1]*8,y=p.y+d[2]*8,w=8,h=8}
end
function _update()
 if p.hp<=0 then
  if (btnp(5)) _init()
  return
 end
 local dx,dy=0,0
 if (btn(0)) dx=-1 p.dir=0
 if (btn(1)) dx=1 p.dir=1
 if (btn(2)) dy=-1 p.dir=2
 if (btn(3)) dy=1 p.dir=3
 if (free(p.x+dx,p.y)) p.x+=dx
 if (free(p.x,p.y+dy)) p.y+=dy
 if (btnp(5) and p.swing==0) p.swing=8 sfx(0)
 if (p.swing>0) p.swing-=1
 local tx,ty=(p.x+4)\\8,(p.y+4)\\8
 if (mget(tx,ty)==10) mset(tx,ty,0) has_key=true msg="got the key!" sfx(1)
 for i=-1,1 do for j=-1,1 do
  if (mget(tx+i,ty+j)==11 and has_key) mset(tx+i,ty+j,0) msg="door opened!" sfx(4)
 end end
 for f in all(foes) do
  local a=atan2(p.x-f.x,p.y-f.y)
  local mx,my=cos(a)*0.3+f.kx,sin(a)*0.3+f.ky
  if (free(f.x+mx,f.y)) f.x+=mx
  if (free(f.x,f.y+my)) f.y+=my
  f.kx*=0.8 f.ky*=0.8
  if p.swing>4 and overlap(sword_box(),f) and abs(f.kx)<0.5 then
   f.hp-=1 f.kx=cos(a)*-3 f.ky=sin(a)*-3 sfx(2)
   if (f.hp<=0) del(foes,f)
  end
  if overlap(p,f) and p.inv==0 then p.hp-=1 p.inv=45 sfx(3) end
 end
 if (p.inv>0) p.inv-=1
end
function _draw()
 cls()
 camera(mid(0,p.x-60,128),0)
 map(0,0,0,0,32,16)
 for f in all(foes) do spr(14+flr(t()*3+f.t)%2,f.x,f.y) end
 if (p.inv%4<2) spr(1,p.x,p.y,1,1,p.dir==0)
 if p.swing>0 then local b=sword_box() spr(21,b.x,b.y,1,1,p.dir==0,p.dir==3) end
 camera()
 for i=1,3 do
  if (i>p.hp) pal(8,5)
  spr(6,2+(i-1)*9,2)
  pal()
 end
 if (has_key) spr(10,118,2)
 print(msg,30,4,10)
 if (p.hp<=0) rectfill(20,54,107,72,0) print("game over - ❎",36,60,8)
end`},
 {t:"pico",steps:["Make your own map in PICO-8 and drop in this adventure code.","Add the dialogue kit and an NPC who tells you where the key is."],extra:"Add the inventory window: the key and potions you find go in your bag."}
 ]},
{id:"design",title:"Design your own game",learned:["Every genre is a mix of the same systems","Plan with the blueprint: data, rules, draw, input, state","Build in order: move, collide, goal, fail, juice, menus"],
 done:"You've got the whole toolbox now. Time to make something that's yours!",
 cards:[
 {t:"learn",say:"Here's the big secret: **every genre is a mix of the same systems.** Here's what each one usually needs:",text:"- **Platformer**: gravity, tile collision, jump, camera, coins, enemies that patrol\n- **Shoot 'em up**: lists of bullets and enemies, spawn waves, overlap, particles, score\n- **Top-down adventure**: walls, rooms or camera, sword hitbox, NPC dialogue, keys and doors, inventory, hearts\n- **RPG**: dialogue, cutscenes, inventory, shop, turn-based battles (state machine), save data\n- **Puzzle**: grid movement, rules with guards, win check, undo stack, level strings\n- **Racing / sports**: velocity and friction, two players, timers, AI that steers toward a target\n- **Rhythm**: music, timers, btnp timing windows, score and combo counter\n- **Farming / life sim**: tile map you change with mset, time of day (timer), inventory, shop, saving"},
 {t:"predict",say:"Let's practise thinking like a designer.",code:`-- idea: a door that only opens
-- if you're carrying the key`,q:"Which pieces do you need?",opts:["A has_key flag, an overlap or tile check at the door, and mset to remove the door","A coroutine and a camera","A particle system"],a:0,why:"Data (`has_key`), a rule (touching the door **and** having the key) and a change to the map (`mset`). Small systems are just a few pieces.",run:false},
 {t:"predict",code:`-- idea: enemies drop coins
-- sometimes when they die`,q:"What's the simplest way?",opts:["When an enemy is deleted, if rnd(1)<0.3 then add a coin to the coins list at its x,y","Draw a coin on the map in the editor","Make a new coroutine for every coin"],a:0,why:"Chance (`rnd`) + lists (`add`) + positions you already have. Combining small pieces you know is how every feature is built.",run:false},
 {t:"blueprint",say:"Try it with a new idea. Here's a blueprint for a **fishing game**, made only of things you've learned:",parts:[
  {k:"Data",v:"A `fish` list (type, x, y, speed). A rod: `{cast=false,depth=0}`. A `catch` list for your bag. Money."},
  {k:"Rules",v:"❎ casts; hold to sink the hook (btn); fish swim back and forth (velocity); if the hook overlaps a fish, a timing challenge starts (state machine); win it and add the fish to your bag."},
  {k:"Draw",v:"Water with a wave effect (sin), fish sprites, the line (line()), a tension bar (HUD)."},
  {k:"State",v:"`walking` → `casting` → `reeling` → `caught`/`escaped` → back to `walking`."}],uses:["velocity","fsm","inventory","hud","touch"]},
 {t:"learn",say:"**The build order** that saves you from giving up halfway:",text:"1. **Make it move.** Get the player on screen and moving. It should feel good with just a box.\n2. **Make it collide.** Walls, floors, touching things.\n3. **Make a goal.** Something to collect, reach or beat.\n4. **Make it possible to lose.** Lives, a timer, enemies.\n5. **Juice.** Sounds, shake, particles, animation.\n6. **Menus last.** Title screen, game over, saving.\n\nPlay it after every step. If it's not fun as boxes, sprites won't fix it. Keep your first game **tiny**: one screen, one idea, finished. Finished small games teach more than huge unfinished ones."},
 {t:"learn",say:"Keep big projects tidy with **code tabs** (the numbered tabs in PICO-8's code editor):",text:"- **Tab 0**: `_init`, `_update`, `_draw`, and the game state switch\n- **Tab 1**: player\n- **Tab 2**: enemies and other objects\n- **Tab 3**: map, collision and camera\n- **Tab 4**: kits: dialogue, inventory, particles\n- **Tab 5**: helpers: overlap, rndb, print_c, pad\n\nThis guide's kits are all reusable: copy a tab from one game to the next."},
 {t:"pico",say:"Your final mission!",steps:["Pick one genre from the list. Write its blueprint on paper: data, rules, draw, input, state.","Follow the build order. Play it after every step.","Add a title screen and a game over screen.","Save it as a cartridge: `save mygame.p8.png`","Share it on the Lexaloffle BBS, or with a friend. Watch them play without helping!"],extra:"Join a game jam (like the PICO-8 jams on itch.io). A deadline is the best teacher."}
 ]}
]});
})();
