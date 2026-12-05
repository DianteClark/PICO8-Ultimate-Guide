/* Game-dev depth + more genres */
(function(){
const OV=`function overlap(a,b)
 return a.x<b.x+b.w and b.x<a.x+a.w and a.y<b.y+b.h and b.y<a.y+a.h
end`;

WORLDS.push({section:"Game-dev craft",sectionBlurb:"The techniques that separate a working game from a great one: worlds that build themselves, collisions that never glitch, enemies that seem smart, cameras that feel right, smooth motion and game feel. Then six more genre kits.",
name:"Game-dev craft",color:"#742f29",blurb:"Procedural generation, advanced collision, enemy behaviour, cameras, easing and game feel.",missions:[
{id:"procgen",title:"Worlds that build themselves",learned:["Random walks carve natural caves","Rooms and corridors make dungeons","srand(seed) makes the same random world every time"],
 cards:[
 {t:"blueprint",say:"**Procedural generation** means code builds the level. Roguelikes, Minecraft and Spelunky all do it.",parts:[
  {k:"Data",v:"A grid: `grid[y][x]` is 1 for wall, 0 for floor. A **seed** number."},
  {k:"Rules",v:"An algorithm carves floors: a random walk, rooms and corridors, or noise. Then add the start, the exit and items in open spots."},
  {k:"Draw",v:"Loop over the grid and draw a tile for each cell (or copy it into the map with mset)."}],uses:["grid","math","lists"]},
 {t:"learn",say:"The **drunkard's walk**: start in the middle and stumble around randomly, digging floor wherever you step. It makes natural-looking caves. Press ❎ for a new cave.",code:`function make_cave(steps)
 grid={}
 for y=0,15 do grid[y]={} for x=0,15 do grid[y][x]=1 end end
 local x,y=8,8
 for i=1,steps do
  grid[y][x]=0
  local d=flr(rnd(4))
  if (d==0) x+=1
  if (d==1) x-=1
  if (d==2) y+=1
  if (d==3) y-=1
  x=mid(1,x,14) y=mid(1,y,14)
 end
end
function _init() make_cave(220) end
function _update() if (btnp(5)) make_cave(220) end
function _draw()
 cls()
 for y=0,15 do for x=0,15 do
  spr(grid[y][x]==1 and 7 or 8,x*8,y*8)
 end end
end`},
 {t:"code",task:"Write `carve(steps)`: starting at **8,8**, do `steps` random steps (left/right/up/down). At each step set `grid[y][x]=0`. Keep x and y between **1 and 14** so the outer edge stays wall.",start:`grid={}
for y=0,15 do grid[y]={} for x=0,15 do grid[y][x]=1 end end

function carve(steps)
 local x,y=8,8
 -- your code here
end`,check:a=>{if(a.g("type(carve)")!=="function")return"Keep carve.";a.g("srand(3)");a.g("carve(300)");let floor=0,edge=0;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const v=a.g(`grid[${y}][${x}]`);if(v===0){floor++;if(x===0||y===0||x===15||y===15)edge++}}if(a.g("grid[8][8]")!==0)return"The start (8,8) should be floor.";if(floor<25)return`Only ${floor} floor cells after 300 steps. Each step should set grid[y][x]=0 and move one cell.`;if(edge)return"The walk dug into the outer edge. Keep x and y between 1 and 14 with mid.";return true},
  hints:["Inside a `for i=1,steps do` loop: set the floor, pick a direction with `flr(rnd(4))`, move, then clamp.","`x=mid(1,x,14) y=mid(1,y,14)`"],answer:`grid={}
for y=0,15 do grid[y]={} for x=0,15 do grid[y][x]=1 end end

function carve(steps)
 local x,y=8,8
 for i=1,steps do
  grid[y][x]=0
  local d=flr(rnd(4))
  if (d==0) x+=1
  if (d==1) x-=1
  if (d==2) y+=1
  if (d==3) y-=1
  x=mid(1,x,14)
  y=mid(1,y,14)
 end
end`,alts:[{label:"Direction table",code:`grid={}
for y=0,15 do grid[y]={} for x=0,15 do grid[y][x]=1 end end
dirs={{1,0},{-1,0},{0,1},{0,-1}}
function carve(steps)
 local x,y=8,8
 for i=1,steps do
  grid[y][x]=0
  local d=rnd(dirs)
  x=mid(1,x+d[1],14)
  y=mid(1,y+d[2],14)
 end
end`,note:"rnd(table) picks a random direction in one line."}]},
 {t:"uses",say:"More generators:",items:[
  {name:"Rooms + corridors",text:"Place random rooms, then join each to the previous one with an L-shaped corridor. Classic dungeon.",code:`function gen()
 grid={} for y=0,15 do grid[y]={} for x=0,15 do grid[y][x]=1 end end
 local px,py
 for r=1,5 do
  local w,h=3+flr(rnd(3)),3+flr(rnd(3))
  local x,y=1+flr(rnd(14-w)),1+flr(rnd(14-h))
  for j=y,y+h-1 do for i=x,x+w-1 do grid[j][i]=0 end end
  local cx,cy=x+w\\2,y+h\\2
  if px then
   for i=min(px,cx),max(px,cx) do grid[py][i]=0 end
   for j=min(py,cy),max(py,cy) do grid[j][cx]=0 end
  end
  px,py=cx,cy
 end
end
function _init() gen() end
function _update() if (btnp(5)) gen() end
function _draw() cls() for y=0,15 do for x=0,15 do spr(grid[y][x]==1 and 32 or 0,x*8,y*8) end end end`},
  {name:"Hills from noise",text:"Add a few sine waves of different sizes for rolling terrain. Change seed for a new world.",code:`function _init() seed=1 end
function _update() if (btnp(5)) seed+=1 end
function h(x)
 srand(seed) local a,b,c=rnd(1),rnd(1),rnd(1)
 return 80+sin(x/120+a)*14+sin(x/45+b)*7+sin(x/17+c)*3
end
function _draw()
 cls(12)
 for x=0,127 do local y=h(x+t()*20) line(x,y,x,127,3) pset(x,y,11) end
 print("seed "..seed.." (❎ new)",4,4,1)
end`},
  {name:"Same seed, same world",text:"srand(seed) before generating means a seed number IS a whole level. Share seeds with friends!",code:`function star_field(seed)
 srand(seed)
 for i=1,40 do pset(rnd(128),rnd(128),rnd({6,7,12})) end
end
cls(1) star_field(42)
print("seed 42 is always this sky",14,120,7)`}]},
 {t:"pico",steps:["Make a cave generator in PICO-8 and copy the grid into the map with mset, so you can walk around it with your collision code."],extra:"Make sure every cave is fully connected: flood fill from the start and count the floor you reach."}
 ]},
{id:"collision2",title:"Collision deep dive",learned:["Move one pixel at a time so fast things can't skip through walls","One-way platforms: only land when falling from above","Separate the x move from the y move"],
 cards:[
 {t:"learn",say:"If something moves 10 pixels in one frame and a wall is 6 pixels thick, it can **tunnel** right through. The fix: move **one pixel at a time** and stop as soon as the next step would hit something.",code:`function solid(x,y) return x>=100 end
function move_x(o,dx)
 local s=sgn(dx)
 for i=1,abs(dx) do
  if (solid(o.x+s+(s>0 and o.w-1 or 0),o.y)) return
  o.x+=s
 end
end
function _init() o={x=10,y=60,w=8} end
function _update() move_x(o,12) end
function _draw()
 cls() rectfill(100,0,127,127,5) spr(1,o.x,o.y)
 print("moving 12 px per frame,",10,20,7) print("still stops at the wall",10,28,7)
end`},
 {t:"code",task:"Write `move_x(o,dx)`: move `o` across by `dx` **one pixel at a time**. Before each step, check the edge it's moving into: if `solid(...)` is true, stop. `o.w` is the width (the right edge is `o.x+o.w-1`).",start:`function solid(x,y) return x>=100 or x<20 end

function move_x(o,dx)
 -- your code here
end`,check:a=>{if(a.g("type(move_x)")!=="function")return"Keep move_x.";const r=a.g("(function() local o={x=80,y=0,w=8} move_x(o,30) return o.x end)()");if(r===110)return"It moved straight through the wall at x=100! Step one pixel at a time and check before each step.";if(r!==92)return`Starting at 80 and moving 30 right, o.x should stop at 92 (right edge 99, just before the wall). Got ${r}.`;const l=a.g("(function() local o={x=30,y=0,w=8} move_x(o,-25) return o.x end)()");if(l!==20)return`Moving left from 30 by 25, it should stop at x=20. Got ${l}.`;const f=a.g("(function() local o={x=40,y=0,w=8} move_x(o,5) return o.x end)()");if(f!==45)return"With nothing in the way, it should move the full distance.";return true},
  hints:["`local s=sgn(dx)` gives the direction (1 or -1).","`for i=1,abs(dx) do` check `solid(o.x+s+(s>0 and o.w-1 or 0),o.y)`, return if true, else `o.x+=s`"],answer:`function solid(x,y) return x>=100 or x<20 end

function move_x(o,dx)
 local s=sgn(dx)
 for i=1,abs(dx) do
  local edge=o.x+s
  if (s>0) edge+=o.w-1
  if (solid(edge,o.y)) return
  o.x+=s
 end
end`},
 {t:"code",task:"**One-way platforms** (you can jump up through them and land on top). Write `lands(old_bottom,new_bottom,top,dy)`: return `true` only if the player is **falling** (`dy>0`), their feet were **at or above** the platform top last frame, and are **at or below** it now.",start:`function lands(old_bottom,new_bottom,top,dy)
 -- your code here
end`,check:a=>{if(a.g("type(lands)")!=="function")return"Keep lands.";const T=[["98,102,100,4",true,"falling onto it from above"],["102,98,100,-4",false,"jumping up through it"],["104,108,100,4",false,"already below it and falling"],["90,95,100,5",false,"falling but not reached it yet"],["100,103,100,3",true,"feet exactly on top last frame"]];for(const [args,w,d] of T){if(!!a.g(`lands(${args})`)!==w)return`It's wrong when ${d}: should be ${w}.`}return true},
  answer:`function lands(old_bottom,new_bottom,top,dy)
 return dy>0 and old_bottom<=top and new_bottom>=top
end`},
 {t:"uses",items:[
  {name:"One-way platform demo",text:"Jump up through the platform, land on top. ⬇️ drops through.",code:`function _init() p={x=60,y=110,dy=0} top=80 end
function _update()
 if (btn(0)) p.x-=1.5
 if (btn(1)) p.x+=1.5
 local old=p.y+8
 if (btnp(4) and (p.y>=112 or p.y+8==top)) p.dy=-5
 p.dy+=0.3 p.y+=p.dy
 local new=p.y+8
 if (not btn(3) and p.dy>0 and old<=top and new>=top and p.x>36 and p.x<84) p.y=top-8 p.dy=0
 if (p.y>112) p.y=112 p.dy=0
end
function _draw() cls(12) rectfill(40,top,88,top+2,4) rectfill(0,120,127,127,3) spr(1,p.x,p.y) print("🅾️ jump  ⬇️ drop through",16,4,1) end`},
  {name:"Push out",text:"If two things overlap anyway, push the moving one out along the smallest overlap.",code:`function _init() a={x=40,y=50,w=16,h=16} b={x=60,y=56,w=20,h=20} end
function _update()
 if (btn(0)) a.x-=1
 if (btn(1)) a.x+=1
 if (btn(2)) a.y-=1
 if (btn(3)) a.y+=1
 local ox=min(a.x+a.w,b.x+b.w)-max(a.x,b.x)
 local oy=min(a.y+a.h,b.y+b.h)-max(a.y,b.y)
 if ox>0 and oy>0 then
  if ox<oy then a.x+=(a.x<b.x) and -ox or ox else a.y+=(a.y<b.y) and -oy or oy end
 end
end
function _draw() cls() rectfill(b.x,b.y,b.x+b.w-1,b.y+b.h-1,5) rectfill(a.x,a.y,a.x+a.w-1,a.y+a.h-1,12) print("push into the grey box",20,4,7) end`}]},
 {t:"pico",steps:["Change your platformer's movement to move one pixel at a time on each axis."],extra:"Add slopes: when walking into a solid pixel, check whether the pixel one higher is free, and step up."}
 ]},
{id:"ai",title:"Enemy behaviour",learned:["Seek, flee and arrive: steering toward or away from a target","Patrol between waypoints","Line of sight decides when to chase"],
 cards:[
 {t:"learn",say:"Enemies don't need to be clever, they need to be **readable**: the player should see what they'll do. Simple behaviours mixed with a state machine go a long way. Move with the arrows:",code:`function _init()
 p={x=20,y=60}
 seeker={x=100,y=20,c=8}  fleer={x=64,y=64,c=12}  wander={x=100,y=100,c=11,a=0}
end
function _update()
 if (btn(0)) p.x-=1.5
 if (btn(1)) p.x+=1.5
 if (btn(2)) p.y-=1.5
 if (btn(3)) p.y+=1.5
 local a=atan2(p.x-seeker.x,p.y-seeker.y) seeker.x+=cos(a)*0.7 seeker.y+=sin(a)*0.7
 a=atan2(fleer.x-p.x,fleer.y-p.y) fleer.x=mid(0,fleer.x+cos(a),120) fleer.y=mid(0,fleer.y+sin(a),120)
 if (rnd(1)<0.05) wander.a=rnd()
 wander.x=mid(0,wander.x+cos(wander.a)*0.5,120) wander.y=mid(0,wander.y+sin(wander.a)*0.5,120)
end
function _draw()
 cls(1)
 for e in all({seeker,fleer,wander}) do circfill(e.x+4,e.y+4,4,e.c) end
 spr(1,p.x,p.y)
 print("red seeks, blue flees, green wanders",2,120,6)
end`},
 {t:"code",task:"Write `arrive(e,tx,ty)`: move `e` toward the target at speed `e.spd`. If it's **closer than** `e.spd`, snap exactly onto the target instead (so it doesn't jitter back and forth).",start:`function arrive(e,tx,ty)
 local dx,dy=tx-e.x,ty-e.y
 local d=sqrt(dx*dx+dy*dy)
 -- your code here
end`,check:a=>{if(a.g("type(arrive)")!=="function")return"Keep arrive.";const r=a.g("(function() local e={x=0,y=0,spd=2} arrive(e,30,40) return {e.x,e.y} end)()");if(Math.abs(r[1]-1.2)>0.05||Math.abs(r[2]-1.6)>0.05)return`Moving from 0,0 toward 30,40 at speed 2 should go to about 1.2,1.6 (that's 2 pixels along the line). Got ${(+r[1]).toFixed(2)},${(+r[2]).toFixed(2)}. Divide dx and dy by d, then multiply by spd.`;const s=a.g("(function() local e={x=10,y=10,spd=3} arrive(e,11,11) return {e.x,e.y} end)()");if(s[1]!==11||s[2]!==11)return"When it's closer than spd, it should land exactly on the target.";return true},
  hints:["`if d<e.spd then e.x,e.y=tx,ty return end`","Otherwise: `e.x+=dx/d*e.spd e.y+=dy/d*e.spd`"],answer:`function arrive(e,tx,ty)
 local dx,dy=tx-e.x,ty-e.y
 local d=sqrt(dx*dx+dy*dy)
 if d<e.spd then
  e.x,e.y=tx,ty
  return
 end
 e.x+=dx/d*e.spd
 e.y+=dy/d*e.spd
end`,alts:[{label:"With atan2",code:`function arrive(e,tx,ty)
 local dx,dy=tx-e.x,ty-e.y
 local d=sqrt(dx*dx+dy*dy)
 if (d<e.spd) e.x,e.y=tx,ty return
 local a=atan2(dx,dy)
 e.x+=cos(a)*e.spd
 e.y+=sin(a)*e.spd
end`}]},
 {t:"uses",items:[
  {name:"Waypoint patrol",text:"A guard walks between points in a list, then loops.",code:`function arrive(e,tx,ty)
 local dx,dy=tx-e.x,ty-e.y
 local d=sqrt(dx*dx+dy*dy)
 if (d<e.spd) e.x,e.y=tx,ty return true
 e.x+=dx/d*e.spd e.y+=dy/d*e.spd
end
function _init() pts={{20,20},{100,20},{100,100},{20,100}} g={x=20,y=20,spd=1,i=1} end
function _update() local p=pts[g.i] if (arrive(g,p[1],p[2])) g.i=g.i%#pts+1 end
function _draw() cls(1) for p in all(pts) do circ(p[1]+4,p[2]+4,2,5) end spr(25,g.x,g.y) end`},
  {name:"Line of sight",text:"Walk along the line from enemy to player; if a wall pixel is in the way, it can't see you. Hide behind the wall!",code:`function sees(ax,ay,bx,by)
 local n=max(abs(bx-ax),abs(by-ay))
 for i=0,n,2 do if (pget(ax+(bx-ax)*i/n,ay+(by-ay)*i/n)==5) return false end
 return true
end
function _init() p={x=20,y=100} end
function _update()
 if (btn(0)) p.x-=1
 if (btn(1)) p.x+=1
 if (btn(2)) p.y-=1
 if (btn(3)) p.y+=1
end
function _draw()
 cls(1) rectfill(50,40,70,90,5)
 local s=sees(100,20,p.x+4,p.y+4)
 line(100,20,p.x+4,p.y+4,s and 8 or 1)
 spr(5,96,16) spr(1,p.x,p.y)
 print(s and "seen!" or "hidden",4,4,s and 8 or 11)
end`}]},
 {t:"pico",steps:["Give each enemy type in your game one clear behaviour: seek, flee, patrol or wander."],extra:"Combine with a state machine: patrol until the player is in sight, then chase, then give up after 3 seconds."}
 ]},
{id:"camera2",title:"Camera craft",learned:["A dead zone lets the player move a little before the camera follows","Look-ahead shows more of where you're going","Smooth the camera with a lerp; clamp it to the level"],
 cards:[
 {t:"learn",say:"A camera glued to the player feels jittery. Pros use a **dead zone**: a box in the middle of the screen where the player can move freely. The camera only moves when they push against its edge.",code:`function _init() p={x=60,y=60} cam=0 end
function _update()
 if (btn(0)) p.x-=1.5
 if (btn(1)) p.x+=1.5
 p.x=mid(0,p.x,248)
 if (p.x<cam+40) cam=p.x-40
 if (p.x>cam+80) cam=p.x-80
 cam=mid(0,cam,128)
end
function _draw()
 cls() camera(cam,0) map(0,0,0,0,32,16) spr(1,p.x,p.y)
 camera() rect(40,0,88,127,5) print("dead zone",48,4,5)
end`},
 {t:"code",task:"Write `update_cam()`: if the player's x is less than `cam+40`, set `cam` so the player sits at that edge (`p.x-40`); if it's more than `cam+80`, set `cam=p.x-80`. Then clamp `cam` between `0` and `128`.",start:`p={x=60} cam=0
function update_cam()
 -- your code here
end`,check:a=>{if(a.g("type(update_cam)")!=="function")return"Keep update_cam.";const run=(px,c)=>a.g(`(function() p.x=${px} cam=${c} update_cam() return cam end)()`);if(run(60,0)!==0)return"With the player inside the dead zone, the camera shouldn't move.";if(run(110,0)!==30)return"Player at 110 with cam 0 is past the right edge (80), so cam should become 30.";if(run(70,50)!==30)return"Player at 70 with cam 50 is left of the zone (90), so cam should become 30.";if(run(10,20)!==0)return"cam should never go below 0.";if(run(250,100)!==128)return"cam should never go above 128.";return true},
  hints:["`if (p.x<cam+40) cam=p.x-40`","`if (p.x>cam+80) cam=p.x-80` then `cam=mid(0,cam,128)`"],answer:`p={x=60} cam=0
function update_cam()
 if (p.x<cam+40) cam=p.x-40
 if (p.x>cam+80) cam=p.x-80
 cam=mid(0,cam,128)
end`},
 {t:"uses",items:[
  {name:"Look-ahead",text:"Shift the camera toward where you're facing, smoothly. You see more of what's coming.",code:`function _init() p={x=60,y=60,f=1} cam=0 end
function _update()
 if (btn(0)) p.x-=1.5 p.f=-1
 if (btn(1)) p.x+=1.5 p.f=1
 p.x=mid(0,p.x,248)
 local target=mid(0,p.x-60+p.f*24,128)
 cam+=(target-cam)*0.08
end
function _draw() cls() camera(cam,0) map(0,0,0,0,32,16) spr(1,p.x,p.y,1,1,p.f<0) camera() end`},
  {name:"Trauma shake",text:"Shake strength = trauma squared, so small hits barely shake and big ones really shake.",code:`function _init() trauma=0 end
function _update()
 if (btnp(4)) trauma=min(1,trauma+0.3)
 if (btnp(5)) trauma=1
 trauma=max(0,trauma-0.02)
end
function _draw()
 local s=trauma*trauma*8
 camera(rnd(s*2)-s,rnd(s*2)-s)
 cls() map(0,0,0,0,16,16) spr(1,60,60)
 camera() print("🅾️ small hit  ❎ big hit",20,4,7)
end`}]},
 {t:"pico",steps:["Replace your game's camera with a dead-zone camera.","Add look-ahead on top of it."],extra:"Lock the camera to whole rooms in some areas (boss arenas) and free-scroll elsewhere."}
 ]},
{id:"easing",title:"Smooth motion: lerp and easing",learned:["lerp(a,b,t) finds the point t of the way from a to b","Easing curves make motion speed up and slow down naturally","A tween moves something over a set time"],
 cards:[
 {t:"learn",say:"`lerp(a,b,t)` = start at a, go t of the way to b. t=0 is a, t=1 is b, t=0.5 is halfway. Feed t through an **easing curve** and motion stops looking robotic:",code:`function lerp(a,b,t) return a+(b-a)*t end
function ease_out(t) return 1-(1-t)^2 end
function ease_in_out(t) return t<0.5 and 2*t*t or 1-(-2*t+2)^2/2 end
function bounce(t) local n,d=7.5625,2.75 if t<1/d then return n*t*t elseif t<2/d then t-=1.5/d return n*t*t+0.75 elseif t<2.5/d then t-=2.25/d return n*t*t+0.9375 end t-=2.625/d return n*t*t+0.984375 end
function _draw()
 cls(1)
 local t=min(1,(t()%2.5)/1.5)
 circfill(lerp(10,118,t),20,4,8) print("linear",4,28,6)
 circfill(lerp(10,118,ease_out(t)),50,4,11) print("ease out",4,58,6)
 circfill(lerp(10,118,ease_in_out(t)),80,4,12) print("ease in-out",4,88,6)
 circfill(lerp(10,118,bounce(t)),110,4,10) print("bounce",4,118,6)
end`},
 {t:"code",task:"Write `lerp(a,b,t)` and `ease_out(t)`, where `ease_out(t)=1-(1-t)^2` (fast at first, gentle at the end).",start:`function lerp(a,b,t)
 -- your code here
end

function ease_out(t)
 -- your code here
end`,check:a=>{if(a.g("lerp(10,20,0.5)")!==15)return"lerp(10,20,0.5) should be 15.";if(a.g("lerp(10,20,0)")!==10||a.g("lerp(10,20,1)")!==20)return"lerp(a,b,0) should be a, lerp(a,b,1) should be b.";if(a.g("lerp(100,0,0.25)")!==75)return"lerp(100,0,0.25) should be 75: it works going down too.";if(Math.abs(a.g("ease_out(0.5)")-0.75)>0.001)return"ease_out(0.5) should be 0.75.";if(a.g("ease_out(0)")!==0||a.g("ease_out(1)")!==1)return"ease_out(0) should be 0 and ease_out(1) should be 1.";return true},
  answer:`function lerp(a,b,t)
 return a+(b-a)*t
end

function ease_out(t)
 return 1-(1-t)^2
end`},
 {t:"uses",items:[
  {name:"Menu slide-in",text:"A tween: record the start time, then work out t each frame.",code:`function lerp(a,b,t) return a+(b-a)*t end
function ease_out(t) return 1-(1-t)^3 end
function _init() t0=t() end
function _update() if (btnp(5)) t0=t() end
function _draw()
 cls(1)
 for i=0,2 do
  local k=mid(0,(t()-t0-i*0.15)/0.5,1)
  local x=lerp(-60,34,ease_out(k))
  rectfill(x,40+i*16,x+60,50+i*16,2) print(({"play","options","quit"})[i+1],x+4,43+i*16,7)
 end
 print("❎ replay",48,110,6)
end`},
  {name:"Bouncy pickup",text:"Scale a sprite with an elastic curve when it appears.",code:`function elastic(t) return t==0 and 0 or t==1 and 1 or 2^(-10*t)*sin(-(t*10-0.75)/3)+1 end
function _init() t0=t() end
function _update() if (btnp(5)) t0=t() end
function _draw()
 cls(1)
 local s=elastic(mid(0,(t()-t0)/0.8,1))*32
 sspr(72,0,8,8,64-s/2,64-s/2,s,s)
 print("❎ again",48,110,6)
end`}]},
 {t:"pico",steps:["Add lerp and one easing function to your helpers tab.","Use them to slide your title screen in."],extra:"Make a tween system: a list of {obj,field,from,to,start,dur,ease} that updates itself."}
 ]},
{id:"gamefeel",title:"Game feel",learned:["Input buffering remembers a press for a few frames","Coyote time forgives late jumps","Juice: hit-stop, knockback, flashes and sound variation"],
 cards:[
 {t:"learn",say:"**Game feel** is why one game feels great and another feels stiff, with the same rules. Players can't see these tricks, but they feel them:",text:"- **Input buffer**: press jump just *before* landing and it still jumps when you land\n- **Coyote time**: run off a ledge and you can still jump for a few frames\n- **Variable jump**: tap = small hop, hold = big jump\n- **Acceleration**: speed up and slow down instead of instant start/stop\n- **Hit-stop**: freeze 2-4 frames when a big hit lands\n- **Knockback**: push things away from the hit\n- **Flash**: draw the hit thing white for a frame or two\n- **Sound variation**: play slightly different sounds so repeats aren't annoying\n- **Particles and shake**: sell every impact"},
 {t:"code",task:"Add an **input buffer**. When 🅾️ is pressed, set `buffer=6`. Every frame, take 1 off `buffer` (not below 0). Jump when `buffer>0` **and** `on_ground()`, then set `buffer=0`.\n\nThe test presses jump a few frames **before** landing: with the buffer, the jump still happens.",start:`function on_ground() return p.y>=100 end
function _init() p={y=60,dy=0} buffer=0 end
function _update()
 -- buffer jump presses here

 if btnp(4) and on_ground() then
  p.dy=-4
 end
 p.dy+=0.3 p.y+=p.dy
 if (p.y>=100) p.y=100 p.dy=0
end
function _draw() cls(12) rectfill(0,108,127,127,3) spr(1,60,p.y) end`,check:a=>{let f=0;while(a.g("p.y")<93&&f<100){a.sim(1);f++}if(a.e.err)return a.e.err.say;a.sim(1,16);let jumped=false;for(let i=0;i<12;i++){a.sim(1);if(a.g("p.dy")<-1)jumped=true}if(!jumped)return"Pressing 🅾️ a few frames before landing didn't jump. Set buffer=6 on btnp(4), and jump when buffer>0 and on_ground().";const b=a.rerun(a.src);b.sim(80);b.sim(1,16);b.sim(1);if(!(b.g("p.dy")<0))return"A normal jump while standing on the ground should still work.";const c=a.rerun(a.src);c.sim(80);c.sim(1,16);c.sim(40);const y=c.g("p.y");c.sim(20);if(c.g("p.dy")<-1)return"It jumped twice from one press! Set buffer=0 when you jump.";return true},
  hints:["At the top of _update: `if (btnp(4)) buffer=6` then `buffer=max(0,buffer-1)`","Change the jump check to `if buffer>0 and on_ground() then p.dy=-4 buffer=0 end`"],answer:`function on_ground() return p.y>=100 end
function _init() p={y=60,dy=0} buffer=0 end
function _update()
 if (btnp(4)) buffer=6
 buffer=max(0,buffer-1)
 if buffer>0 and on_ground() then
  p.dy=-4
  buffer=0
 end
 p.dy+=0.3 p.y+=p.dy
 if (p.y>=100) p.y=100 p.dy=0
end
function _draw() cls(12) rectfill(0,108,127,127,3) spr(1,60,p.y) end`},
 {t:"uses",items:[
  {name:"Knockback + flash",text:"Hit the slime: it flashes white, freezes for a moment, and flies back.",code:`function _init() s={x=70,y=60,dx=0,flash=0} stop=0 end
function _update()
 if (stop>0) stop-=1 return
 if btnp(5) and s.flash==0 then s.flash=6 s.dx=4 stop=3 sfx(2) end
 s.x+=s.dx s.dx*=0.8 if (s.flash>0) s.flash-=1
 if (abs(s.dx)<0.1) s.x+=(70-s.x)*0.05
end
function _draw()
 cls(1) spr(1,50,60)
 if (s.flash>0) for c=1,15 do pal(c,7) end
 spr(14,s.x,s.y) pal()
 print("❎ hit",54,100,6)
end`},
  {name:"Acceleration",text:"Compare instant movement (top) with acceleration and friction (bottom).",code:`function _init() a=60 b=60 bv=0 end
function _update()
 local d=(btn(1) and 1 or 0)-(btn(0) and 1 or 0)
 a+=d*2
 bv+=d*0.3 bv*=0.85 b+=bv
end
function _draw() cls(1) spr(1,a,40) spr(1,b,80) print("instant",4,30,6) print("accelerate",4,70,6) end`}]},
 {t:"pico",steps:["Add an input buffer and coyote time to your platformer.","Ask someone to play the old version and the new one. Which feels better?"],extra:"Play your favourite game and list five game-feel tricks it uses."}
 ]}
]});

/* ---------------- more genre kits ---------------- */
WORLDS.push({name:"Genre kits 2",color:"#00876b",blurb:"Racing, rhythm, roguelike, farming, fighting and tower defense starter kits.",missions:[
{id:"racing",title:"Racing",learned:["A car has an angle, speed, acceleration and friction","Checkpoints in order count laps (no shortcuts!)","Off-road tiles slow you down"],
 cards:[
 {t:"blueprint",say:"A **top-down racer** combines steering physics with a checkpoint system:",parts:[
  {k:"Data",v:"Car: `x,y,a` (angle), `spd`. A list of **checkpoints** in order, `next` checkpoint, `lap`, a timer."},
  {k:"Rules",v:"Turn changes the angle; accelerate pushes speed; friction slows it. Touching the **next** checkpoint advances `next`; passing the last one finishes a lap."},
  {k:"Draw",v:"Track, checkpoints, the car (rotated with a direction line or sprite), lap and time HUD."}],uses:["velocity","touch","lists"]},
 {t:"code",task:"Write `check_lap(car)`: if the car is within **8 pixels** (both x and y) of checkpoint number `nxt`, add 1 to `nxt`. If `nxt` goes past the last checkpoint, set it back to `1` and add 1 to `lap`.",start:`cps={{100,20},{100,100},{20,100},{20,20}}
nxt=1 lap=0

function check_lap(car)
 local c=cps[nxt]
 -- your code here
end`,check:a=>{if(a.g("type(check_lap)")!=="function")return"Keep check_lap.";const r=a.g("(function() nxt=1 lap=0 check_lap({x=99,y=22}) return nxt end)()");if(r!==2)return"The car is at checkpoint 1, so nxt should become 2.";if(a.g("(function() nxt=1 lap=0 check_lap({x=20,y=100}) return nxt end)()")!==1)return"Checkpoint 3 doesn't count when you need checkpoint 1. Only check cps[nxt].";const l=a.g("(function() nxt=4 lap=0 check_lap({x=21,y=19}) return {nxt,lap} end)()");if(l[1]!==1||l[2]!==1)return"Passing the last checkpoint should set nxt back to 1 and add a lap.";return true},
  hints:["`if abs(car.x-c[1])<8 and abs(car.y-c[2])<8 then nxt+=1 end`","`if nxt>#cps then nxt=1 lap+=1 end`"],answer:`cps={{100,20},{100,100},{20,100},{20,20}}
nxt=1 lap=0

function check_lap(car)
 local c=cps[nxt]
 if abs(car.x-c[1])<8 and abs(car.y-c[2])<8 then
  nxt+=1
  if nxt>#cps then
   nxt=1
   lap+=1
  end
 end
end`},
 {t:"learn",say:"**The racer.** ⬅️➡️ steer, 🅾️ (Z) accelerate. Grass slows you down. Drive through the flashing checkpoint!",code:`function on_track(x,y) local dx,dy=abs(x-64),abs(y-64) return max(dx,dy)>28 and max(dx,dy)<58 end
function _init()
 car={x=96,y=110,a=0,spd=0}
 cps={{110,64},{64,18},{18,64},{64,110}} nxt=1 lap=0 t0=t() best=nil
end
function _update()
 if (btn(0)) car.a+=0.02*min(1,car.spd)
 if (btn(1)) car.a-=0.02*min(1,car.spd)
 if (btn(4)) car.spd+=0.08
 car.spd*=on_track(car.x,car.y) and 0.97 or 0.9
 car.x+=cos(car.a)*car.spd car.y+=sin(car.a)*car.spd
 car.x=mid(2,car.x,125) car.y=mid(2,car.y,125)
 local c=cps[nxt]
 if abs(car.x-c[1])<10 and abs(car.y-c[2])<10 then
  nxt+=1 sfx(5)
  if nxt>#cps then nxt=1 lap+=1 local lt=t()-t0 best=best and min(best,lt) or lt t0=t() sfx(4) end
 end
end
function _draw()
 cls(3)
 rectfill(6,6,121,121,5) rectfill(36,36,91,91,3)
 for i,c in pairs(cps) do if (i==nxt and t()%0.4<0.2) circ(c[1],c[2],8,10) end
 line(car.x,car.y,car.x+cos(car.a)*6,car.y+sin(car.a)*6,7) circfill(car.x,car.y,2,8)
 print("lap "..lap,4,0,7) print("time "..flr((t()-t0)*10)/10,50,0,7)
 if (best) print("best "..flr(best*10)/10,92,0,10)
end`},
 {t:"pico",steps:["Build the racer in PICO-8 and draw the track in the map editor instead of with rectangles.","Use fget on the tile under the car to decide grass or road."],extra:"Add a ghost car that replays your best lap (record x,y every frame in a list)."}
 ]},
{id:"rhythm",title:"Rhythm",learned:["Notes are a list of times; draw them by how far they are from now","Judge a press by how close it was: perfect, good or miss","Combos reward streaks"],
 cards:[
 {t:"blueprint",say:"A **rhythm game** is all about time:",parts:[
  {k:"Data",v:"A **chart**: a list of `{time, lane}`. The current song time. Score and combo."},
  {k:"Rules",v:"When a button is pressed, find the closest note in that lane. The time difference decides: **perfect**, **good** or **miss**. Notes that pass the line unplayed are misses."},
  {k:"Draw",v:"Each note's y = hit line − (note time − now) × speed. A hit line. Feedback text and combo."}],uses:["lists","andor","sound"]},
 {t:"code",task:"Write `judge(dt)` where `dt` is how many seconds early (negative) or late (positive) a press was:\n- `\"perfect\"` if it's within **0.05**\n- `\"good\"` if within **0.12**\n- otherwise `\"miss\"`",start:`function judge(dt)
 -- your code here
end`,check:a=>{for(const [dt,w] of [[0,"perfect"],[0.04,"perfect"],[-0.04,"perfect"],[0.08,"good"],[-0.1,"good"],[0.2,"miss"],[-0.3,"miss"]]){if(a.g(`judge(${dt})`)!==w)return`judge(${dt}) should be "${w}". Early presses are negative, so use abs(dt).`}return true},
  answer:`function judge(dt)
 local e=abs(dt)
 if (e<=0.05) return "perfect"
 if (e<=0.12) return "good"
 return "miss"
end`},
 {t:"learn",say:"**Play it!** Press ⬅️ ⬇️ ➡️ (or 🅾️ ❎ for the right lanes) as notes hit the line.",code:`function judge(dt)
 local e=abs(dt)
 if (e<=0.06) return "perfect"
 if (e<=0.13) return "good"
 return "miss"
end
function _init()
 chart={} for i=0,40 do add(chart,{t=1.5+i*0.4,lane=flr(rnd(4))}) end
 t0=t() score=0 combo=0 msg="" mt=0
 keys={0,3,4,5} lanex={28,52,76,100}
end
function _update()
 local now=t()-t0
 for l=1,4 do
  if btnp(keys[l]) then
   local best=nil
   for n in all(chart) do if n.lane==l-1 and (not best or abs(n.t-now)<abs(best.t-now)) then best=n end end
   local j=best and judge(now-best.t) or "miss"
   if j!="miss" then del(chart,best) combo+=1 score+=j=="perfect" and 100 or 50 sfx(5) else combo=0 end
   msg=j mt=20
  end
 end
 for n in all(chart) do if (n.t<now-0.15) del(chart,n) combo=0 msg="miss" mt=20 end
 if (mt>0) mt-=1
end
function _draw()
 cls(1)
 local now=t()-t0
 for l=1,4 do line(lanex[l],0,lanex[l],127,2) end
 rectfill(16,100,112,103,13)
 for n in all(chart) do
  local y=100-(n.t-now)*120
  if (y>-8) circfill(lanex[n.lane+1],y,5,({8,11,12,10})[n.lane+1])
 end
 print("⬅️  ⬇️  🅾️  ❎",22,110,6)
 print("score "..score,2,2,7) print("combo "..combo,80,2,10)
 if (mt>0) print(msg,52,80,msg=="perfect" and 10 or msg=="good" and 11 or 8)
end`},
 {t:"pico",steps:["Make a song in PICO-8's music editor, then write a chart whose note times match its beats.","Tip: at speed 16, one note of a sound lasts 16/120 = 0.133 seconds."],extra:"Let players adjust a timing offset in a settings menu, like real rhythm games."}
 ]},
{id:"roguelike",title:"Roguelike",learned:["Turn-based: enemies only move after the player does","Bump to attack: moving into an enemy hits it","Procedural floors + permadeath = every run is different"],
 cards:[
 {t:"blueprint",say:"A **roguelike** (like Rogue, Brogue, or Shiren) is a turn-based dungeon crawl:",parts:[
  {k:"Data",v:"A grid map (from a generator), the player `{x,y,hp}`, a list of monsters, the floor number."},
  {k:"Rules",v:"Nothing moves until the player acts. Moving into a monster attacks it. Then every monster takes **its** turn: step toward the player, or attack if next to them. Stairs make a new floor. Die and you start over."},
  {k:"Draw",v:"The grid, monsters, player, and a message log."}],uses:["procgen","states","ai"]},
 {t:"code",task:"Write `enemy_turn(e)`. If the enemy is **next to** the player (distance 1 in x **or** y, not diagonal), take 1 from `p.hp`. Otherwise, step **one tile** toward the player along whichever axis is farther away (x if they're tied).",start:`p={x=5,y=5,hp=5}

function enemy_turn(e)
 local dx,dy=p.x-e.x,p.y-e.y
 -- your code here
end`,check:a=>{if(a.g("type(enemy_turn)")!=="function")return"Keep enemy_turn.";const run=(ex,ey)=>a.g(`(function() p={x=5,y=5,hp=5} local e={x=${ex},y=${ey}} enemy_turn(e) return {e.x,e.y,p.hp} end)()`);let r=run(5,6);if(r[3]!==4||r[1]!==5||r[2]!==6)return"An enemy right below the player should attack (p.hp 5 → 4) and stay put.";r=run(9,5);if(r[1]!==8||r[2]!==5||r[3]!==5)return"An enemy 4 to the right should step left one tile (x 9 → 8).";r=run(4,1);if(r[1]!==4||r[2]!==2)return"From 4,1 the player is 4 down and 1 right, so step along y (the farther axis): y 1 → 2.";r=run(6,6);if(r[3]!==5)return"Diagonal neighbours (like 6,6) shouldn't attack; only straight up/down/left/right.";return true},
  hints:["Adjacent means `abs(dx)+abs(dy)==1`.","`if abs(dx)>=abs(dy) then e.x+=sgn(dx) else e.y+=sgn(dy) end`"],answer:`p={x=5,y=5,hp=5}

function enemy_turn(e)
 local dx,dy=p.x-e.x,p.y-e.y
 if abs(dx)+abs(dy)==1 then
  p.hp-=1
 elseif abs(dx)>=abs(dy) then
  e.x+=sgn(dx)
 else
  e.y+=sgn(dy)
 end
end`},
 {t:"learn",say:"**A tiny roguelike.** Arrows move (one turn each). Bump slimes to attack. Reach the stairs (the key) for a new floor.",code:`function gen()
 grid={} for y=0,15 do grid[y]={} for x=0,15 do grid[y][x]=1 end end
 local x,y=8,8
 for i=1,260 do
  grid[y][x]=0
  local d=flr(rnd(4))
  if (d==0) x+=1
  if (d==1) x-=1
  if (d==2) y+=1
  if (d==3) y-=1
  x=mid(1,x,14) y=mid(1,y,13)
 end
 p.x,p.y=8,8 sx,sy=x,y
 mons={} for i=1,2+floor do local mx,my repeat mx,my=1+flr(rnd(14)),1+flr(rnd(13)) until grid[my][mx]==0 and (abs(mx-8)+abs(my-8)>4) add(mons,{x=mx,y=my,hp=2}) end
end
function mon_at(x,y)
 for m in all(mons) do
  if (m.x==x and m.y==y) return m
 end
end
function _init() floor=1 p={hp=5} msg="find the key!" gen() end
function act(dx,dy)
 local nx,ny=p.x+dx,p.y+dy
 local m=mon_at(nx,ny)
 if m then m.hp-=1 msg="you hit the slime" sfx(2) if (m.hp<=0) del(mons,m) msg="slime defeated!"
 elseif grid[ny][nx]==0 then p.x,p.y=nx,ny end
 if (p.x==sx and p.y==sy) floor+=1 msg="floor "..floor.."!" sfx(4) gen() return
 for e in all(mons) do
  local ex,ey=p.x-e.x,p.y-e.y
  if abs(ex)+abs(ey)==1 then p.hp-=1 msg="ouch!"
  else local tx,ty=e.x,e.y if abs(ex)>=abs(ey) then tx+=sgn(ex) else ty+=sgn(ey) end if (grid[ty][tx]==0 and not mon_at(tx,ty)) e.x,e.y=tx,ty end
 end
end
function _update()
 if p.hp<=0 then
  if (btnp(5)) _init()
  return
 end
 if (btnp(0)) act(-1,0)
 if (btnp(1)) act(1,0)
 if (btnp(2)) act(0,-1)
 if (btnp(3)) act(0,1)
end
function _draw()
 cls()
 for y=0,14 do for x=0,15 do if (grid[y][x]==1) spr(32,x*8,y*8) end end
 spr(10,sx*8,sy*8)
 for m in all(mons) do spr(14,m.x*8,m.y*8) end
 spr(1,p.x*8,p.y*8)
 rectfill(0,120,127,127,0) for i=1,p.hp do spr(6,i*8-8,119) end
 print(p.hp>0 and msg or "you died. ❎ to retry",44,121,7)
end`},
 {t:"pico",steps:["Build the roguelike in PICO-8 with the cave generator, and copy the grid into the map.","Add potions that heal when you step on them."],extra:"Add field of view: only draw tiles within 4 steps of the player, and remember tiles you've seen."}
 ]},
{id:"farming",title:"Farming / life sim",learned:["Plots are records with a stage and watered flag","A day timer grows everything at once","Sell crops for gold, buy more seeds: a gameplay loop"],
 cards:[
 {t:"blueprint",say:"A **farming game** (like Stardew Valley) is a loop: plant, water, wait, harvest, sell, buy more seeds.",parts:[
  {k:"Data",v:"A list of plots: `{x,y,stage,watered}` (stage 0 = soil, 1 = seed, 2 = sprout, 3 = crop). Gold, seeds, the day."},
  {k:"Rules",v:"Actions on the plot in front of you: plant (needs a seed), water, harvest when ripe. At the end of each day, every **watered** plot grows one stage, then dries out."},
  {k:"Draw",v:"Field, plots by stage, player, and a HUD with day, gold and seeds."},
  {k:"State",v:"Save gold, day and plots with cartdata so the farm survives quitting."}],uses:["records","many","save"]},
 {t:"code",task:"Write `new_day()`: for every plot in `plots`, if it's **watered** and its `stage` is 1 or 2 (planted but not ripe), add 1 to `stage`. Then set `watered=false` on **every** plot. Also add 1 to `day`.",start:`day=1
plots={{stage=1,watered=true},{stage=2,watered=false},{stage=0,watered=true},{stage=3,watered=true}}

function new_day()
 -- your code here
end`,check:a=>{if(a.g("type(new_day)")!=="function")return"Keep new_day.";const r=a.g("(function() day=1 plots={{stage=1,watered=true},{stage=2,watered=false},{stage=0,watered=true},{stage=3,watered=true},{stage=2,watered=true}} new_day() local s={} for p in all(plots) do add(s,p.stage) end return {s,plots[1].watered,plots[5].watered,day} end)()");const s=r[1];if(s[1]!==2)return"A watered seed (stage 1) should grow to stage 2.";if(s[2]!==2)return"A plot that wasn't watered shouldn't grow.";if(s[3]!==0)return"Empty soil (stage 0) shouldn't grow, even if watered.";if(s[4]!==3)return"A ripe crop (stage 3) shouldn't grow any further.";if(s[5]!==3)return"A watered sprout (stage 2) should become a crop (3).";if(r[2]!==false||r[3]!==false)return"After the day, every plot should be dry again (watered=false).";if(r[4]!==2)return"Add 1 to day.";return true},
  hints:["`for p in all(plots) do` ... `end`","`if p.watered and p.stage>=1 and p.stage<3 then p.stage+=1 end` then `p.watered=false`"],answer:`day=1
plots={{stage=1,watered=true},{stage=2,watered=false},{stage=0,watered=true},{stage=3,watered=true}}

function new_day()
 for p in all(plots) do
  if p.watered and p.stage>=1 and p.stage<3 then
   p.stage+=1
  end
  p.watered=false
 end
 day+=1
end`},
 {t:"learn",say:"**A tiny farm.** Arrows move, ❎ does the right thing for the plot in front of you (plant, water or harvest). 🅾️ sleeps until the next day. Sell crops at the chest.",code:`function _init()
 p={x=1,y=1,f=1} gold=0 seeds=4 day=1 msg=""
 plots={} for y=3,5 do for x=3,10 do add(plots,{x=x,y=y,stage=0,watered=false}) end end
end
function plot_at(x,y)
 for q in all(plots) do
  if (q.x==x and q.y==y) return q
 end
end
function new_day()
 for q in all(plots) do
  if (q.watered and q.stage>=1 and q.stage<3) q.stage+=1
  q.watered=false
 end
 day+=1 msg="good morning! day "..day
end
function _update()
 local dx,dy=0,0
 if (btnp(0)) dx=-1
 if (btnp(1)) dx=1
 if (btnp(2)) dy=-1
 if (btnp(3)) dy=1
 p.x=mid(0,p.x+dx,15) p.y=mid(0,p.y+dy,13)
 if btnp(5) then
  local q=plot_at(p.x,p.y)
  if p.x==14 and p.y==1 then gold+=crops or 0 msg="sold!" crops=0
  elseif q and q.stage==0 and seeds>0 then q.stage=1 seeds-=1 msg="planted"
  elseif q and q.stage==3 then q.stage=0 crops=(crops or 0)+5 msg="harvested! sell at the chest" sfx(1)
  elseif q and q.stage>0 then q.watered=true msg="watered" sfx(7)
  elseif p.x==13 and p.y==1 and gold>=3 then gold-=3 seeds+=1 msg="bought a seed" end
 end
 if (btnp(4)) new_day()
end
function _draw()
 cls(3)
 for q in all(plots) do
  rectfill(q.x*8,q.y*8,q.x*8+7,q.y*8+7,q.watered and 4 or 15)
  if (q.stage==1) pset(q.x*8+3,q.y*8+4,4) pset(q.x*8+4,q.y*8+4,4)
  if (q.stage==2) line(q.x*8+4,q.y*8+2,q.x*8+4,q.y*8+6,11)
  if (q.stage==3) circfill(q.x*8+4,q.y*8+3,2,8) line(q.x*8+4,q.y*8+5,q.x*8+4,q.y*8+7,11)
 end
 spr(26,14*8,8) print("sell",108,18,7) spr(22,13*8,8) print("seed 3g",96,0,7)
 spr(1,p.x*8,p.y*8)
 rectfill(0,112,127,127,0) print("day "..day.."  gold "..gold.."  seeds "..seeds,2,114,7) print(msg,2,121,10)
end`},
 {t:"pico",steps:["Build the farm in PICO-8 using mset to change soil tiles instead of rectangles.","Save gold, day and the plots with cartdata (one slot per plot stage)."],extra:"Add seasons: some crops only grow in some seasons, and the palette changes."}
 ]},
{id:"fighting",title:"Fighting game",learned:["Attacks have startup, active and recovery frames","A hitbox only exists during the active frames, in front of the attacker","Hit-stun stops the defender from acting for a moment"],
 cards:[
 {t:"blueprint",say:"A **fighting game** (like Street Fighter) is two state machines bumping hitboxes:",parts:[
  {k:"Data",v:"Two fighters: `x`, `face` (1 or -1), `hp`, `state`, `t` (frames in this state)."},
  {k:"Rules",v:"An attack has **startup** frames (winding up), **active** frames (the hitbox exists) and **recovery** (you're open to a counter). If the active hitbox overlaps the other fighter, they take damage and go into **hurt** state for a few frames. Blocking takes less damage."},
  {k:"Draw",v:"Fighters, a flash on hit, health bars at the top."},
  {k:"State",v:"`idle`, `walk`, `attack`, `hurt`, `block` for each fighter."}],uses:["fsm","touch","juice"]},
 {t:"code",task:"Write `attack_box(f)`: return the punch hitbox `{x,y,w,h}` **only** while the attack is active (`f.state==\"attack\"` and `f.t` between **3 and 6**), otherwise return `nil`. The box is `12` wide and `4` tall at `y=f.y+2`. If `f.face==1` it starts at `f.x+8`; if `f.face==-1` it starts at `f.x-12`.",start:`function attack_box(f)
 -- your code here
end`,check:a=>{if(a.g("type(attack_box)")!=="function")return"Keep attack_box.";const box=(s,t,face)=>a.g(`attack_box({x=50,y=60,face=${face},state="${s}",t=${t}})`);if(box("attack",1,1)!==undefined)return"During startup (t=1), there should be no hitbox yet: return nil.";const r=box("attack",4,1);if(!r||r.x!==58||r.y!==62||r.w!==12||r.h!==4)return"At t=4 facing right, the box should be {x=58,y=62,w=12,h=4}.";const l=box("attack",3,-1);if(!l||l.x!==38)return"Facing left (face=-1), the box should start at x=38 (f.x-12).";if(box("attack",8,1)!==undefined)return"During recovery (t=8) there's no hitbox.";if(box("idle",4,1)!==undefined)return"Only attacks have hitboxes.";return true},
  hints:["`if f.state!=\"attack\" or f.t<3 or f.t>6 then return nil end`","`return {x=f.face==1 and f.x+8 or f.x-12,y=f.y+2,w=12,h=4}`"],answer:`function attack_box(f)
 if (f.state!="attack" or f.t<3 or f.t>6) return nil
 local x=f.x+8
 if (f.face==-1) x=f.x-12
 return {x=x,y=f.y+2,w=12,h=4}
end`},
 {t:"learn",say:"**Fight!** ⬅️➡️ move, ❎ punch, 🅾️ block. The red fighter is a simple AI. Watch the startup → active → recovery timing.",code:`${OV}
function attack_box(f)
 if (f.state!="attack" or f.t<3 or f.t>6) return nil
 return {x=f.face==1 and f.x+8 or f.x-12,y=f.y+2,w=12,h=4}
end
function newf(x,face,col) return {x=x,y=88,w=8,h=8,face=face,hp=20,state="idle",t=0,col=col,hit=false} end
function _init() a=newf(30,1,12) b=newf(90,-1,8) end
function setst(f,s) f.state=s f.t=0 f.hit=false end
function control(f,left,right,punch,block)
 f.t+=1
 if f.state=="hurt" then
  if (f.t>10) setst(f,"idle")
  return
 end
 if f.state=="attack" then
  if (f.t>12) setst(f,"idle")
  return
 end
 f.state=block and "block" or "idle"
 if (not block and left) f.x-=1
 if (not block and right) f.x+=1
 if (punch and not block) setst(f,"attack")
end
function resolve(att,def)
 local box=attack_box(att)
 if box and not att.hit and overlap(box,def) then
  att.hit=true def.hp-=def.state=="block" and 1 or 3
  if (def.state!="block") setst(def,"hurt") def.x+=att.face*6 sfx(2) shake=4
 end
end
function _update()
 if a.hp<=0 or b.hp<=0 then
  if (btnp(5)) _init()
  return
 end
 control(a,btn(0),btn(1),btnp(5),btn(4))
 local d=a.x-b.x
 control(b,d<-14,d>14,abs(d)<=16 and rnd(1)<0.08,a.state=="attack" and rnd(1)<0.4)
 a.face=a.x<b.x and 1 or -1 b.face=-a.face
 resolve(a,b) resolve(b,a)
 a.x=mid(0,a.x,120) b.x=mid(0,b.x,120)
end
function _draw()
 cls(1) if (shake and shake>0) camera(rnd(shake)-shake/2,0) shake*=0.7
 rectfill(0,96,127,127,4)
 for f in all({a,b}) do
  if (f.state=="hurt" and f.t<3) for c=1,15 do pal(c,7) end
  pal(12,f.col) spr(f.state=="attack" and 18 or 1,f.x,f.y,1,1,f.face<0) pal()
  local bx=attack_box(f) if (bx) rectfill(bx.x,bx.y,bx.x+bx.w-1,bx.y+bx.h-1,f.col)
  if (f.state=="block") rect(f.x-1,f.y-1,f.x+8,f.y+8,7)
 end
 camera()
 rectfill(4,4,4+a.hp*2.5,8,12) rectfill(123-b.hp*2.5,4,123,8,8)
 if (a.hp<=0 or b.hp<=0) print((a.hp>0 and "you win!" or "you lose")..". ❎ again",30,40,7)
end`},
 {t:"pico",steps:["Build the fighter in PICO-8 and make it 2-player: use btn(b,1) for the second fighter."],extra:"Add a special move: ⬇️ then ➡️ then ❎ within 15 frames (keep a list of recent inputs)."}
 ]},
{id:"towerdef",title:"Tower defense",learned:["Enemies follow a path of waypoints","Towers pick the nearest enemy in range","Waves, money and upgrades make the strategy"],
 cards:[
 {t:"blueprint",say:"A **tower defense** game mixes pathing, targeting and an economy:",parts:[
  {k:"Data",v:"A **path** (list of waypoints). Lists of enemies, towers and bullets. Money, lives, wave number."},
  {k:"Rules",v:"Enemies walk the path; reaching the end costs a life. Each tower, when its cooldown is ready, picks the **nearest enemy in range** and fires. Kills give money; money buys towers."},
  {k:"Draw",v:"Path, towers with range circles, enemies with health bars, bullets, HUD."},
  {k:"Input",v:"A cursor to place towers (arrows + ❎)."}],uses:["ai","many","shmup"]},
 {t:"code",task:"Write `pick_target(tw)`: return the **nearest** enemy in `enemies` whose distance from the tower is **less than** `tw.range`, or `nil` if none is in range.",start:`enemies={}
function dist(a,b) return sqrt((a.x-b.x)^2+(a.y-b.y)^2) end

function pick_target(tw)
 -- your code here
end`,check:a=>{if(a.g("type(pick_target)")!=="function")return"Keep pick_target.";const r=a.g("(function() enemies={{x=50,y=0,id=1},{x=20,y=0,id=2},{x=35,y=0,id=3}} local t=pick_target({x=0,y=0,range=40}) return t and t.id end)()");if(r!==2)return"Of the enemies at x=20, 35 and 50, the nearest in range 40 is the one at x=20.";const n=a.g("(function() enemies={{x=50,y=0},{x=0,y=60}} return pick_target({x=0,y=0,range=40}) end)()");if(n!==undefined)return"If no enemy is closer than the range, return nil.";const e=a.g("(function() enemies={} return pick_target({x=0,y=0,range=40}) end)()");if(e!==undefined)return"With no enemies at all, return nil.";return true},
  hints:["Keep `best` and `bd` (best distance, start at tw.range).","`for e in all(enemies) do local d=dist(tw,e) if d<bd then best,bd=e,d end end return best`"],answer:`enemies={}
function dist(a,b) return sqrt((a.x-b.x)^2+(a.y-b.y)^2) end

function pick_target(tw)
 local best,bd=nil,tw.range
 for e in all(enemies) do
  local d=dist(tw,e)
  if d<bd then
   best,bd=e,d
  end
 end
 return best
end`},
 {t:"learn",say:"**Defend!** Arrows move the cursor, ❎ places a tower (10 gold). Slimes follow the path; don't let them reach the end.",code:`path={{0,20},{100,20},{100,60},{24,60},{24,100},{128,100}}
function dist(a,b) return sqrt((a.x-b.x)^2+(a.y-b.y)^2) end
function pick_target(tw)
 local best,bd=nil,tw.range
 for e in all(enemies) do
  local d=dist(tw,e)
  if (d<bd) best,bd=e,d
 end
 return best
end
function _init() enemies={} towers={} shots={} gold=30 lives=10 wave=0 spawn=0 left=0 cx,cy=56,40 end
function _update()
 if lives<=0 then
  if (btnp(5)) _init()
  return
 end
 if (btnp(0)) cx-=8
 if (btnp(1)) cx+=8
 if (btnp(2)) cy-=8
 if (btnp(3)) cy+=8
 cx=mid(0,cx,120) cy=mid(8,cy,112)
 if (btnp(5) and gold>=10) add(towers,{x=cx+4,y=cy+4,range=28,cd=0}) gold-=10 sfx(5)
 if #enemies==0 and left==0 then wave+=1 left=4+wave*2 end
 spawn-=1 if (left>0 and spawn<=0) add(enemies,{x=0,y=20,i=2,hp=2+wave,max=2+wave,spd=0.4+wave*0.05}) left-=1 spawn=24
 for e in all(enemies) do
  local p=path[e.i] local dx,dy=p[1]-e.x,p[2]-e.y local d=sqrt(dx*dx+dy*dy)
  if d<e.spd then
   e.x,e.y=p[1],p[2] e.i+=1
   if (e.i>#path) del(enemies,e) lives-=1 sfx(2)
  else
   e.x+=dx/d*e.spd e.y+=dy/d*e.spd
  end
 end
 for tw in all(towers) do
  tw.cd-=1
  if tw.cd<=0 then
   local t=pick_target(tw)
   if (t) add(shots,{x=tw.x,y=tw.y,t=t}) tw.cd=20
  end
 end
 for s in all(shots) do
  local dx,dy=s.t.x-s.x,s.t.y-s.y local d=sqrt(dx*dx+dy*dy)
  if d<3 then
   s.t.hp-=1 del(shots,s)
   if (s.t.hp<=0 and del(enemies,s.t)) gold+=3 sfx(1)
  else
   s.x+=dx/d*3 s.y+=dy/d*3
  end
 end
end
function _draw()
 cls(3)
 for i=1,#path-1 do local a,b=path[i],path[i+1] rectfill(min(a[1],b[1])-3,min(a[2],b[2])-3,max(a[1],b[1])+3,max(a[2],b[2])+3,15) end
 for tw in all(towers) do circ(tw.x,tw.y,tw.range,5) circfill(tw.x,tw.y,3,13) pset(tw.x,tw.y,7) end
 for e in all(enemies) do spr(14,e.x-4,e.y-6) line(e.x-4,e.y-8,e.x-4+8*e.hp/e.max,e.y-8,8) end
 for s in all(shots) do pset(s.x,s.y,10) end
 rect(cx,cy,cx+7,cy+7,7)
 rectfill(0,0,127,6,0) print("wave "..wave.." gold "..gold.." lives "..lives,2,1,7)
 if (lives<=0) print("defeated! ❎ to retry",24,60,8)
end`},
 {t:"pico",steps:["Build the tower defense in PICO-8 with the path drawn in the map editor.","Add a second tower type: slower, but hits everything in range."],extra:"Add tower upgrades: ❎ on an existing tower spends gold to increase its range."}
 ]}
]});
})();
