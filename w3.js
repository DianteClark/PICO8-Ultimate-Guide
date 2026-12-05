/* Worlds 9-12 */
(function(){
const BOXES=`<svg viewBox="0 0 440 170" width="440" role="img" aria-label="Two boxes do not touch when one is fully left, right, above or below the other">
<g font-family="Nunito" font-weight="800" font-size="13">
<g transform="translate(10,20)"><rect width="190" height="130" rx="10" fill="#e8fff0" stroke="#00b543" stroke-width="2"/><rect x="40" y="35" width="60" height="50" fill="#29adff" opacity=".8"/><rect x="80" y="60" width="60" height="45" fill="#ff004d" opacity=".75"/><text x="95" y="124" text-anchor="middle" fill="#008751">overlapping: touching!</text></g>
<g transform="translate(230,20)"><rect width="200" height="130" rx="10" fill="#fff0f3" stroke="#ff004d" stroke-width="2"/><rect x="20" y="35" width="55" height="50" fill="#29adff" opacity=".8"/><rect x="120" y="45" width="55" height="45" fill="#ff004d" opacity=".75"/><path d="M78 60h38" stroke="#1d2b53" stroke-width="3" stroke-dasharray="4 4"/><text x="100" y="124" text-anchor="middle" fill="#be1250">a gap: not touching</text></g></g></svg>`;

WORLDS.push({name:"Physics & collisions",color:"#5f574f",blurb:"Speed, gravity, jumping, and knowing when two things touch.",missions:[
{id:"velocity",title:"Speed and gravity",learned:["Store speed in dx and dy","Gravity adds a little to dy every frame","Bounce by flipping the speed","Friction slows things down"],
 cards:[
 {t:"learn",say:"Instead of moving things by hand, give them a **speed**. `dx` is how far to move sideways each frame, `dy` up/down. (The **d** means **change**.)",code:`function _init()
 x=20 y=20 dx=1.5 dy=1
end
function _update()
 x+=dx y+=dy
 if (x<0 or x>124) dx=-dx   -- bounce off the sides
 if (y<0 or y>124) dy=-dy   -- bounce off top and bottom
end
function _draw()
 cls(1)
 circfill(x,y,3,10)
end`},
 {t:"predict",code:`dy=-3
-- every frame:
dy+=1
y+=dy`,q:"What does the ball do?",opts:["Goes up, slows down, then falls","Goes up forever","Falls straight down"],a:0,why:"dy goes -3, -2, -1, 0, 1, 2… Negative means up, so it rises, stops, then falls faster and faster. That's **gravity**!",run:false},
 {t:"code",task:"Add **gravity**: every frame, add `0.3` to `dy`, then move `y` by `dy`. When the ball goes below the floor (`y>120`), put it back at `120` and **bounce**: `dy=-dy*0.8`.",start:`function _init()
 y=10 dy=0
end
function _update()
 -- gravity, move, bounce here
end
function _draw()
 cls(12)
 rectfill(0,124,127,127,3)
 circfill(64,y,4,8)
end`,check:a=>{const d0=a.g("dy");a.sim(1);if(a.e.err)return a.e.err.say;const d1=a.g("dy");if(Math.abs(d1-d0-0.3)>0.001)return`dy changed by ${(d1-d0).toFixed(2)} in one frame. Add 0.3 each frame: dy+=0.3`;let maxy=0,up=false;for(let i=0;i<300;i++){a.sim(1);if(a.e.err)return a.e.err.say;maxy=Math.max(maxy,a.g("y"));if(a.g("dy")<-0.5)up=true}if(maxy>125)return"The ball falls through the floor. If y>120, set y=120.";if(!up)return"The ball doesn't bounce back up. Flip the speed: dy=-dy*0.8";return true},
  hints:["Two lines first: `dy+=0.3` then `y+=dy`","Then: `if y>120 then y=120 dy=-dy*0.8 end`"],answer:`function _init()
 y=10 dy=0
end
function _update()
 dy+=0.3
 y+=dy
 if y>120 then
  y=120
  dy=-dy*0.8
 end
end
function _draw()
 cls(12)
 rectfill(0,124,127,127,3)
 circfill(64,y,4,8)
end`},
 {t:"learn",say:"**Friction** makes things slide to a stop. Multiply speed by a number a bit less than 1 every frame. Try changing `0.9` to `0.98` (ice!) or `0.6` (mud).",code:`function _init() x=10 dx=0 end
function _update()
 if (btn(0)) dx-=0.4
 if (btn(1)) dx+=0.4
 dx*=0.9                -- friction
 x+=dx
 x=mid(0,x,120)
end
function _draw()
 cls(1)
 spr(1,x,60)
 print("dx: "..dx,4,4,6)
end`},
 {t:"pico",steps:["Make the bouncing ball in PICO-8.","Try gravity 0.1 (moon) and 0.8 (heavy planet)."],extra:"Add sideways speed too, and bounce off the walls."}
 ]},
{id:"jump",title:"Jumping",learned:["A jump is a negative dy","Only jump when standing on the ground","Gravity brings you back down"],
 cards:[
 {t:"learn",say:"A jump is just **gravity plus one push upward**. Press 🅾️ (Z) to jump. Notice you can only jump from the ground.",code:`function _init()
 p={x=60,y=100,dy=0,ground=true}
end
function _update()
 if (btn(0)) p.x-=1.5
 if (btn(1)) p.x+=1.5
 if btnp(4) and p.ground then
  p.dy=-4.5
 end
 p.dy+=0.3
 p.y+=p.dy
 p.ground=false
 if p.y>=100 then
  p.y=100 p.dy=0 p.ground=true
 end
end
function _draw()
 cls(12)
 rectfill(0,108,127,127,3)
 spr(p.ground and 1 or 18,p.x,p.y)
end`},
 {t:"code",task:"Gravity and the floor work. Add the **jump**: when 🅾️ (button `4`) is pressed **and** `p.ground` is true, set `p.dy` to `-4`.",start:`function _init()
 p={x=60,y=100,dy=0,ground=true}
end
function _update()
 -- jump here

 p.dy+=0.3
 p.y+=p.dy
 p.ground=false
 if p.y>=100 then
  p.y=100 p.dy=0 p.ground=true
 end
end
function _draw()
 cls(12)
 rectfill(0,108,127,127,3)
 spr(1,p.x,p.y)
end`,check:a=>{a.sim(5);const y0=a.g("p.y");a.sim(1,16);a.sim(4);if(a.e.err)return a.e.err.say;if(!(a.g("p.y")<y0-5))return"Pressing 🅾️ doesn't jump. Use btnp(4) and set p.dy=-4.";
   const b=a.rerun(a.src);b.sim(5);b.sim(1,16);b.sim(3);const before=b.g("p.dy");b.sim(1,16);if(b.g("p.dy")<before)return"You can jump again in mid-air! Only jump when p.ground is true.";return true},
  hints:["`if btnp(4) and p.ground then p.dy=-4 end`"],answer:`function _init()
 p={x=60,y=100,dy=0,ground=true}
end
function _update()
 if btnp(4) and p.ground then
  p.dy=-4
 end
 p.dy+=0.3
 p.y+=p.dy
 p.ground=false
 if p.y>=100 then
  p.y=100 p.dy=0 p.ground=true
 end
end
function _draw()
 cls(12)
 rectfill(0,108,127,127,3)
 spr(1,p.x,p.y)
end`,alts:[{label:"Short-hand",code:`function _init()
 p={x=60,y=100,dy=0,ground=true}
end
function _update()
 if (btnp(4) and p.ground) p.dy=-4
 p.dy+=0.3
 p.y+=p.dy
 p.ground=false
 if (p.y>=100) p.y=100 p.dy=0 p.ground=true
end
function _draw()
 cls(12)
 rectfill(0,108,127,127,3)
 spr(1,p.x,p.y)
end`}]},
 {t:"uses",say:"Tricks that make jumping feel great:",items:[
  {name:"Short hops",text:"Let go early and you jump lower. Tap vs hold 🅾️.",code:`function _init() y=100 dy=0 g=true end
function _update()
 if (btnp(4) and g) dy=-5
 if (not btn(4) and dy<0) dy*=0.6   -- let go: cut the jump
 dy+=0.3 y+=dy g=false
 if (y>=100) y=100 dy=0 g=true
end
function _draw() cls(12) rectfill(0,108,127,127,3) spr(1,60,y) end`},
  {name:"Coyote time",text:"You can still jump for a few frames after running off a ledge. Players love it (even if they don't know it's there).",code:`function _init() y=60 dy=0 x=20 coyote=0 end
function _update()
 if (btn(1)) x+=1
 local on=x<64 and y>=60
 if on then coyote=6 else coyote-=1 end
 if (btnp(4) and coyote>0) dy=-4 coyote=0
 dy+=0.3 y+=dy
 if (on and y>60) y=60 dy=0
 if (y>130) x=20 y=60 dy=0
end
function _draw()
 cls(12) rectfill(0,68,70,127,3)
 spr(1,x,y)
 print("walk right, jump late!",20,100,7)
end`}]},
 {t:"pico",steps:["Build the jumping code in PICO-8 with your own hero sprite.","Change -4.5 and 0.3 until the jump feels good to you."],extra:"Add a double jump: allow ONE extra jump in the air."}
 ]},
{id:"touch",title:"Did they touch?",learned:["Two boxes touch unless one is fully left, right, above or below","An overlap function returns true or false","Use it for coins, enemies and bullets"],
 cards:[
 {t:"learn",say:"Most games check collisions with **boxes**. Two boxes are **not** touching if one is completely to the left, right, above or below the other. Otherwise they touch!",pic:BOXES,code:`function overlap(a,b)
 return a.x<b.x+b.w and b.x<a.x+a.w
    and a.y<b.y+b.h and b.y<a.y+a.h
end
function _init()
 p={x=20,y=60,w=8,h=8}
 c={x=80,y=60,w=8,h=8}
end
function _update()
 if (btn(0)) p.x-=1
 if (btn(1)) p.x+=1
 if (btn(2)) p.y-=1
 if (btn(3)) p.y+=1
end
function _draw()
 cls(overlap(p,c) and 3 or 1)
 spr(1,p.x,p.y) spr(3,c.x,c.y)
 print(overlap(p,c) and "touching!" or "move to the coin",30,4,7)
end`},
 {t:"predict",code:`a={x=0,y=0,w=8,h=8}
b={x=10,y=0,w=8,h=8}`,q:"Box a covers x from 0 to 8. Box b starts at x=10. Do they touch?",opts:["No, there's a gap","Yes","Only at the corner"],a:0,why:"a ends at 8 and b starts at 10. There's a 2-pixel gap between them.",run:false},
 {t:"code",task:"Write `overlap(a,b)`: return `true` if boxes a and b touch, `false` if not. Each box has `x`, `y`, `w` (width) and `h` (height).",start:`function overlap(a,b)
 -- your code here
end`,check:a=>{if(a.g("type(overlap)")!=="function")return"Keep the function called overlap.";const T=[["{x=0,y=0,w=8,h=8},{x=4,y=4,w=8,h=8}",true,"two boxes overlapping"],["{x=0,y=0,w=8,h=8},{x=20,y=0,w=8,h=8}",false,"a box far to the right"],["{x=0,y=0,w=8,h=8},{x=8,y=0,w=8,h=8}",false,"boxes side by side with no overlap"],["{x=0,y=0,w=8,h=8},{x=0,y=20,w=8,h=8}",false,"a box far below"],["{x=30,y=30,w=8,h=8},{x=0,y=0,w=8,h=8}",false,"a box up and to the left"],["{x=0,y=0,w=50,h=50},{x=10,y=10,w=4,h=4}",true,"a small box inside a big one"]];
   for(const [args,want,desc] of T){const r=a.g(`overlap(${args})`);if(!!r!==want)return`It's wrong for ${desc}: should be ${want}.`}return true},
  hints:["Touching means all four are true: a.x<b.x+b.w, b.x<a.x+a.w, a.y<b.y+b.h, b.y<a.y+a.h","Join them with `and` and return the result."],answer:`function overlap(a,b)
 return a.x<b.x+b.w and b.x<a.x+a.w
    and a.y<b.y+b.h and b.y<a.y+a.h
end`,alts:[{label:"Long-hand (the 'not touching' way)",code:`function overlap(a,b)
 if (a.x>=b.x+b.w) return false -- a is right of b
 if (b.x>=a.x+a.w) return false -- a is left of b
 if (a.y>=b.y+b.h) return false -- a is below b
 if (b.y>=a.y+a.h) return false -- a is above b
 return true
end`,note:"Check the four ways they can miss. If none of them happen, they touch."}]},
 {t:"code",task:"Collect coins! In `_update`, for each coin: if the hero **overlaps** it, **delete** the coin and add `1` to `score`.",start:`function overlap(a,b)
 return a.x<b.x+b.w and b.x<a.x+a.w
    and a.y<b.y+b.h and b.y<a.y+a.h
end
function _init()
 p={x=60,y=60,w=8,h=8}
 score=0
 coins={{x=60,y=60,w=8,h=8},{x=10,y=100,w=8,h=8},{x=100,y=20,w=8,h=8}}
end
function _update()
 if (btn(0)) p.x-=1
 if (btn(1)) p.x+=1
 if (btn(2)) p.y-=1
 if (btn(3)) p.y+=1
 for c in all(coins) do
  -- check the coin here
 end
end
function _draw()
 cls(1)
 for c in all(coins) do spr(3,c.x,c.y) end
 spr(1,p.x,p.y)
 print("score: "..score,4,4,7)
end`,check:a=>{a.sim(1);if(a.e.err)return a.e.err.say;if(a.g("score")!==1)return`The hero starts on top of a coin, so score should be 1 after one frame. It's ${a.g("score")}.`;if(a.g("#coins")!==2)return"The coin you touched should be deleted: del(coins,c)";a.sim(5);if(a.g("score")!==1)return"Score keeps going up! Make sure you delete the coin when you collect it.";return true},
  hints:["`if overlap(p,c) then` ... `end`","Inside: `del(coins,c)` and `score+=1`"],answer:`function overlap(a,b)
 return a.x<b.x+b.w and b.x<a.x+a.w
    and a.y<b.y+b.h and b.y<a.y+a.h
end
function _init()
 p={x=60,y=60,w=8,h=8}
 score=0
 coins={{x=60,y=60,w=8,h=8},{x=10,y=100,w=8,h=8},{x=100,y=20,w=8,h=8}}
end
function _update()
 if (btn(0)) p.x-=1
 if (btn(1)) p.x+=1
 if (btn(2)) p.y-=1
 if (btn(3)) p.y+=1
 for c in all(coins) do
  if overlap(p,c) then
   del(coins,c)
   score+=1
   sfx(1)
  end
 end
end
function _draw()
 cls(1)
 for c in all(coins) do spr(3,c.x,c.y) end
 spr(1,p.x,p.y)
 print("score: "..score,4,4,7)
end`},
 {t:"uses",items:[
  {name:"Invincibility",text:"After a hit, blink and ignore hits for 60 frames, so one touch doesn't take every heart.",code:`function overlap(a,b) return a.x<b.x+b.w and b.x<a.x+a.w and a.y<b.y+b.h and b.y<a.y+a.h end
function _init() p={x=10,y=60,w=8,h=8,hp=3,inv=0} g={x=60,y=60,w=8,h=8} end
function _update()
 if (btn(0)) p.x-=1
 if (btn(1)) p.x+=1
 if overlap(p,g) and p.inv==0 then p.hp-=1 p.inv=60 end
 if (p.inv>0) p.inv-=1
end
function _draw()
 cls(1)
 spr(5,g.x,g.y)
 if (p.inv%4<2) spr(1,p.x,p.y)
 for i=1,p.hp do spr(6,i*9,4) end
end`},
  {name:"Circles",text:"Round things: compare the distance between centres with the two radiuses added up.",code:`function hit(a,b)
 local dx,dy=a.x-b.x,a.y-b.y
 return dx*dx+dy*dy<(a.r+b.r)^2
end
function _init() a={x=30,y=64,r=8} b={x=90,y=64,r=12} end
function _update()
 if (btn(1)) a.x+=1
 if (btn(0)) a.x-=1
end
function _draw()
 cls() circfill(b.x,b.y,b.r,hit(a,b) and 8 or 5) circfill(a.x,a.y,a.r,12)
end`}]},
 {t:"pico",steps:["Copy the overlap function into a PICO-8 cart. You'll use it in almost every game!","Make a hero and three coins that disappear when touched."],extra:"Add a ghost that takes a life when touched."}
 ]}
]});

WORLDS.push({name:"Maps & cameras",color:"#2f6b3a",blurb:"Build worlds out of tiles, bump into walls, and scroll the screen.",missions:[
{id:"map",title:"The tile map",learned:["map() draws a whole level of tiles","Tiles are 8 pixels: divide pixels by 8 to find the tile","mget reads a tile, mset changes one","Sprite flags tag tiles as walls"],
 cards:[
 {t:"learn",say:"The **map** is a big grid. Each square holds a sprite number. In real PICO-8 you paint it in the **map editor**. Here's a starter map I made: one line draws it all!",code:`cls()
map(0,0,0,0,16,16)`,after:"`map(map_x, map_y, screen_x, screen_y, width, height)`. The map counts in **tiles**, the screen in **pixels**. 16 tiles × 8 pixels = one full screen."},
 {t:"learn",say:"To find the tile under a pixel, **divide by 8** and round down. `mget(tx,ty)` tells you which sprite is in that tile.",code:`cls()
map(0,0,0,0,16,16)
px,py=60,20
tx,ty=flr(px/8),flr(py/8)
pset(px,py,8)
print("tile "..tx..","..ty.." is sprite "..mget(tx,ty),4,120,7)`},
 {t:"predict",code:`tx=flr(20/8)`,q:"A pixel at x=20 is in which tile column?",opts:["2","20","3"],a:0,why:"20 ÷ 8 = 2.5, rounded down is **2**. (Tiles 0 and 1 cover pixels 0 to 15.)",run:false},
 {t:"learn",say:"Every sprite has **8 flags**, little on/off switches (the dots under each sprite in the sprite editor). We use **flag 0** to mean **wall**. In my map, the brick wall, door and tree have flag 0 on.",code:`cls()
print("brick wall flag 0: "..tostr(fget(7,0)))
print("grass flag 0: "..tostr(fget(8,0)))
print("coin flag 2: "..tostr(fget(3,2)))`},
 {t:"code",task:"Write `solid(x,y)`: given a **pixel** position, return `true` if the map tile there has **flag 0** on.",start:`function solid(x,y)
 -- your code here
end`,check:a=>{if(a.g("type(solid)")!=="function")return"Keep the function called solid.";for(const [x,y,w] of [[4,4,true],[20,20,false],[100,4,true],[12,12,false],[124,60,true],[28,20,true],[40,100,false]]){const r=a.g(`solid(${x},${y})`);if(!!r!==w)return`solid(${x},${y}) should be ${w}. Remember to divide the pixels by 8 (and flr them) to get the tile.`}return true},
  hints:["The tile is `flr(x/8), flr(y/8)`","`return fget(mget(flr(x/8),flr(y/8)),0)`"],answer:`function solid(x,y)
 local tx=flr(x/8)
 local ty=flr(y/8)
 return fget(mget(tx,ty),0)
end`,alts:[{label:"Short-hand",code:`function solid(x,y)
 return fget(mget(x\\8,y\\8),0)
end`,note:"`\\` divides and drops the decimal in one go (a PICO-8 extra)."}]},
 {t:"learn",say:"`mset` changes a tile while the game runs. Walk over coins to pick them up!",code:`function _init() x,y=8,8 score=0 end
function _update()
 if (btnp(0)) x-=8
 if (btnp(1)) x+=8
 if (btnp(2)) y-=8
 if (btnp(3)) y+=8
 local tx,ty=x\\8,y\\8
 if mget(tx,ty)==3 then
  mset(tx,ty,0) score+=1 sfx(1)
 end
end
function _draw()
 cls()
 map(0,0,0,0,16,16)
 spr(1,x,y)
 print("coins: "..score,4,120,10)
end`},
 {t:"pico",steps:["Open the **map editor** (3rd tab) and paint a room with your sprites.","Open the sprite editor and switch on **flag 0** (the first dot under the sprite) for your wall sprite.","Draw it in code: `cls() map(0,0,0,0,16,16)`"],extra:"Remember: the bottom half of the map shares memory with sprites 128-255."}
 ]},
{id:"walls",title:"Bumping into walls",learned:["Check the 4 corners of where you're about to go","Move x and y separately so you can slide along walls"],
 cards:[
 {t:"learn",say:"To stop at walls, check where you're **about to go** before moving. A sprite has 4 corners, so check all 4. Walk around with the arrows!",code:`function solid(x,y) return fget(mget(x\\8,y\\8),0) end
function can_move(x,y,w,h)
 return not (solid(x,y) or solid(x+w,y)
  or solid(x,y+h) or solid(x+w,y+h))
end
function _init() p={x=12,y=12} end
function _update()
 local dx,dy=0,0
 if (btn(0)) dx=-1
 if (btn(1)) dx=1
 if (btn(2)) dy=-1
 if (btn(3)) dy=1
 if (can_move(p.x+dx,p.y,7,7)) p.x+=dx
 if (can_move(p.x,p.y+dy,7,7)) p.y+=dy
end
function _draw()
 cls()
 map(0,0,0,0,16,16)
 spr(1,p.x,p.y)
end`,after:"Checking **x and y separately** lets you slide along a wall instead of getting stuck."},
 {t:"code",task:"Finish `can_move(x,y,w,h)`: return `false` if **any** of the 4 corners is solid, otherwise `true`. The corners are `x,y` and `x+w,y` and `x,y+h` and `x+w,y+h`.",start:`function solid(x,y)
 return fget(mget(x\\8,y\\8),0)
end

function can_move(x,y,w,h)
 -- check the 4 corners here
 return true
end`,check:a=>{const T=[[8,8,true,"an open space"],[4,8,false,"touching the left wall"],[20,12,false,"touching a tree with its bottom-right corner"],[12,1,false,"touching the top wall"],[40,40,true,"another open space"],[114,30,false,"touching the middle wall on the right side"]];for(const [x,y,w,d] of T){const r=a.g(`can_move(${x},${y},7,7)`);if(!!r!==w)return`can_move(${x},${y},7,7) should be ${w} (${d}).`}return true},
  hints:["`if (solid(x,y)) return false` and the same for the other 3 corners","Corners: `x,y` `x+w,y` `x,y+h` `x+w,y+h`"],answer:`function solid(x,y)
 return fget(mget(x\\8,y\\8),0)
end

function can_move(x,y,w,h)
 if (solid(x,y)) return false
 if (solid(x+w,y)) return false
 if (solid(x,y+h)) return false
 if (solid(x+w,y+h)) return false
 return true
end`,alts:[{label:"Short-hand",code:`function solid(x,y)
 return fget(mget(x\\8,y\\8),0)
end

function can_move(x,y,w,h)
 return not (solid(x,y) or solid(x+w,y)
  or solid(x,y+h) or solid(x+w,y+h))
end`}]},
 {t:"uses",items:[
  {name:"Tile-by-tile",text:"Puzzle and RPG style: move one whole tile per tap.",code:`function _init() tx,ty=1,1 end
function _update()
 local nx,ny=tx,ty
 if (btnp(0)) nx-=1
 if (btnp(1)) nx+=1
 if (btnp(2)) ny-=1
 if (btnp(3)) ny+=1
 if (not fget(mget(nx,ny),0)) tx,ty=nx,ny
end
function _draw() cls() map(0,0,0,0,16,16) spr(1,tx*8,ty*8) end`},
  {name:"Key and door",text:"Pick up the key, then the door opens (we swap the door tile for an empty one). The key is on the right screen in the real map, so here we put one close by.",code:`function _init() tx,ty=1,4 key=false mset(3,4,10) end
function _update()
 local nx,ny=tx,ty
 if (btnp(0)) nx-=1
 if (btnp(1)) nx+=1
 if (btnp(2)) ny-=1
 if (btnp(3)) ny+=1
 local t=mget(nx,ny)
 if (t==11 and key) mset(nx,ny,0) sfx(4)
 if (not fget(mget(nx,ny),0)) tx,ty=nx,ny
 if (mget(tx,ty)==10) key=true mset(tx,ty,0) sfx(1)
end
function _draw()
 cls() map(0,0,0,0,16,16) spr(1,tx*8,ty*8)
 print(key and "got key! go right →" or "get the key",4,121,10)
end`}]},
 {t:"pico",steps:["Copy solid and can_move into your PICO-8 game with your map.","Walk around and make sure you can't go through walls."],extra:"Make water tiles (another flag) that slow you down."}
 ]},
{id:"camera",title:"Scrolling camera",learned:["camera(x,y) slides the whole world","Center on the player with p.x-60","Use mid so the camera stops at the map edges","Reset with camera() before drawing the score"],
 cards:[
 {t:"learn",say:"My map is **two screens wide** (256 pixels). `camera(x,y)` slides the view across the world. Walk right and watch it scroll!",code:`function _init() p={x=20,y=60} end
function _update()
 if (btn(0)) p.x-=1.5
 if (btn(1)) p.x+=1.5
 if (btn(2)) p.y-=1.5
 if (btn(3)) p.y+=1.5
end
function _draw()
 cls()
 camera(mid(0,p.x-60,128),0)
 map(0,0,0,0,32,16)
 spr(1,p.x,p.y)
 camera()
 print("x: "..flr(p.x),4,4,7)
end`,after:"After `camera(100,0)`, drawing at x=100 shows up at the screen's left edge. `camera()` with nothing puts it back, so the score stays still."},
 {t:"code",task:"Make the camera **follow the hero**: center it with `p.x-60`, but use `mid` so it never goes below `0` or above `128` (the right edge of the map).",start:`function _init() p={x=20,y=60} end
function _update()
 if (btn(0)) p.x-=2
 if (btn(1)) p.x+=2
 p.x=mid(0,p.x,248)
end
function _draw()
 cls()
 -- set the camera here
 map(0,0,0,0,32,16)
 spr(1,p.x,p.y)
 camera()
end`,check:a=>{const cam=()=>{const c=a.calls("camera").filter(c=>c.a[0]!==0||c.a[1]!==0);return c.length?c[c.length-1].a[0]:0};
   a.e.calls.length=0;a.sim(1);if(a.e.err)return a.e.err.say;if(cam()!==0)return"At the start (hero at x=20) the camera should be at 0, not "+cam()+". Use mid(0,p.x-60,128).";
   a.e.calls.length=0;a.sim(40,2);const x=a.g("p.x");const c1=cam();if(Math.abs(c1-(x-60))>2)return`The hero is at x=${x} but the camera is at ${c1}. It should be about ${x-60}: camera(p.x-60,0)`;
   a.sim(100,2);a.e.calls.length=0;a.sim(1,2);if(cam()>128)return"The camera goes past the end of the map. Keep it at 128 or less with mid.";if(cam()<120)return"At the far right the camera should stop at 128.";return true},
  hints:["`camera(mid(0,p.x-60,128),0)`"],answer:`function _init() p={x=20,y=60} end
function _update()
 if (btn(0)) p.x-=2
 if (btn(1)) p.x+=2
 p.x=mid(0,p.x,248)
end
function _draw()
 cls()
 camera(mid(0,p.x-60,128),0)
 map(0,0,0,0,32,16)
 spr(1,p.x,p.y)
 camera()
end`,alts:[{label:"Long-hand",code:`function _init() p={x=20,y=60} end
function _update()
 if (btn(0)) p.x-=2
 if (btn(1)) p.x+=2
 p.x=mid(0,p.x,248)
end
function _draw()
 cls()
 local cx=p.x-60
 if (cx<0) cx=0
 if (cx>128) cx=128
 camera(cx,0)
 map(0,0,0,0,32,16)
 spr(1,p.x,p.y)
 camera()
end`}]},
 {t:"uses",items:[
  {name:"Smooth camera",text:"Move the camera only part of the way each frame. It glides after you.",code:`function _init() p={x=20,y=60} cx=0 end
function _update()
 if (btn(0)) p.x-=2
 if (btn(1)) p.x+=2
 local target=mid(0,p.x-60,128)
 cx+=(target-cx)*0.1
end
function _draw()
 cls() camera(cx,0) map(0,0,0,0,32,16) spr(1,p.x,p.y) camera()
end`},
  {name:"Room by room",text:"Snap the camera to whole screens, like old adventure games.",code:`function _init() p={x=20,y=60} end
function _update()
 if (btn(0)) p.x-=2
 if (btn(1)) p.x+=2
end
function _draw()
 cls() camera(flr(p.x/128)*128,0) map(0,0,0,0,32,16) spr(1,p.x,p.y) camera()
 print("room "..flr(p.x/128)+1,4,4,7)
end`}]},
 {t:"pico",steps:["Paint a map two screens wide in PICO-8's map editor.","Add the camera follow line to your _draw."],extra:"Make the camera follow up and down too, for a tall map."}
 ]}
]});

WORLDS.push({name:"Make a real game",color:"#c1003c",blurb:"Title screens, game over, juice, sound and saved high scores.",missions:[
{id:"states",title:"Title, play, game over",learned:["A state variable remembers which screen you're on","_update and _draw do different things per state","Start the game from a function you can call again"],
 cards:[
 {t:"learn",say:"Real games have screens: **title**, **playing**, **game over**. A `state` variable remembers which one you're on.",code:`function _init() state="title" end
function _update()
 if state=="title" then
  if (btnp(5)) state="play" t0=t()
 elseif state=="play" then
  if (t()-t0>3) state="over"
 elseif state=="over" then
  if (btnp(5)) state="title"
 end
end
function _draw()
 cls(1)
 if state=="title" then print("my game\\n\\npress ❎",48,50,7)
 elseif state=="play" then print("playing... "..flr(3-(t()-t0)),40,60,11)
 else print("game over\\n\\npress ❎",46,50,8) end
end`},
 {t:"code",task:"The game loses a life every second. Add the **game over** state: when `lives` reaches `0`, set `state` to `\"over\"`. In the over state, pressing ❎ should call `start_game()` again.",start:`function _init() state="title" end
function start_game()
 lives=3 timer=0 state="play"
end
function _update()
 if state=="title" then
  if (btnp(5)) start_game()
 elseif state=="play" then
  timer+=1
  if (timer%30==0) lives-=1 -- ouch!
  -- go to "over" when lives is 0

 -- add the "over" state here

 end
end
function _draw()
 cls(1)
 if state=="title" then print("press ❎ to start",30,60,7)
 elseif state=="play" then print("lives: "..lives,48,60,11)
 elseif state=="over" then print("game over! ❎ again",28,60,8) end
end`,check:a=>{a.sim(1,32);if(a.e.err)return a.e.err.say;if(a.g("state")!=="play")return"Pressing ❎ on the title should start the game (that part's done already, keep it!).";a.sim(100,0);if(a.e.err)return a.e.err.say;if(a.g("state")!=="over")return`After 3 seconds lives is ${a.g("lives")} but state is "${a.g("state")}". Add: if (lives<=0) state="over"`;a.sim(1,0);a.sim(1,32);if(a.g("state")!=="play")return"In the over state, ❎ should call start_game().";if(a.g("lives")!==3)return"start_game should reset lives to 3.";return true},
  hints:["In play: `if (lives<=0) state=\"over\"`","Then add: `elseif state==\"over\" then if (btnp(5)) start_game()`"],answer:`function _init() state="title" end
function start_game()
 lives=3 timer=0 state="play"
end
function _update()
 if state=="title" then
  if (btnp(5)) start_game()
 elseif state=="play" then
  timer+=1
  if (timer%30==0) lives-=1 -- ouch!
  if (lives<=0) state="over"
 elseif state=="over" then
  if (btnp(5)) start_game()
 end
end
function _draw()
 cls(1)
 if state=="title" then print("press ❎ to start",30,60,7)
 elseif state=="play" then print("lives: "..lives,48,60,11)
 elseif state=="over" then print("game over! ❎ again",28,60,8) end
end`},
 {t:"learn",say:"Pro version: functions are values, so you can **swap** `_update` and `_draw` for each state. No long if-chain needed.",compare:[{label:"State variable",code:`function _update()
 if state=="title" then
  update_title()
 elseif state=="play" then
  update_game()
 end
end`,note:"Easy to read. Great to start with."},{label:"Swap the functions",code:`function show_title()
 _update=update_title
 _draw=draw_title
end
function start_game()
 _update=update_game
 _draw=draw_game
end`,note:"Each state is its own pair of functions. Put each on its own code tab!"}]},
 {t:"pico",steps:["Add a title screen and game over screen to a game you've made.","Put each state's code on its own **code tab** (the numbered tabs at the top of the code editor)."],extra:"Add a pause state that freezes the game when you press 🅾️."}
 ]},
{id:"juice",title:"Juice it up",learned:["Screen shake: move the camera randomly, then calm down","Hit pause: skip a few updates","Little effects make games feel amazing"],
 cards:[
 {t:"learn",say:"**Juice** is the stuff that makes a game feel good: shakes, flashes, sparks. Press ❎ to feel the difference.",code:`function _init() shake=0 parts={} end
function _update()
 if btnp(5) then
  shake=8 sfx(3)
  for i=1,25 do local a=rnd() add(parts,{x=64,y=64,dx=cos(a)*rnd(3),dy=sin(a)*rnd(3),l=15+rnd(10)}) end
 end
 for p in all(parts) do p.x+=p.dx p.y+=p.dy p.l-=1 if (p.l<0) del(parts,p) end
end
function _draw()
 cls(1)
 if shake>0 then camera(rnd(shake)-shake/2,rnd(shake)-shake/2) shake*=0.8 if (shake<0.5) shake=0 end
 rectfill(0,90,127,127,3)
 spr(20,60,60)
 for p in all(parts) do pset(p.x,p.y,p.l>10 and 10 or 8) end
 camera()
 print("press ❎",48,4,7)
end`},
 {t:"code",task:"Add **screen shake**: when ❎ is pressed, set `shake=6`. In `_draw`, if `shake>0`: move the camera by a random amount (`rnd(shake)-shake/2` for x and y), then make shake smaller (`shake*=0.8`, and set it to 0 when it's below 0.5).",start:`function _init() shake=0 end
function _update()
 -- start the shake here
end
function _draw()
 cls(1)
 -- shake the camera here
 rectfill(0,90,127,127,3)
 spr(1,60,82)
 camera()
end`,check:a=>{const off=()=>a.calls("camera").some(c=>c.a[0]!==0||c.a[1]!==0);a.e.calls.length=0;a.sim(5);if(a.e.err)return a.e.err.say;if(off())return"The screen shakes before ❎ is pressed. Only shake when shake>0.";a.e.calls.length=0;a.sim(1,32);a.sim(3);if(!off())return"Pressing ❎ doesn't shake the camera. Set shake=6 with btnp(5), then use camera(rnd(shake)-shake/2, rnd(shake)-shake/2) in _draw.";a.sim(60);a.e.calls.length=0;a.sim(3);if(off())return"The shake never stops. Shrink it each frame: shake*=0.8, and if (shake<0.5) shake=0";return true},
  hints:["`if (btnp(5)) shake=6`","In _draw: `if shake>0 then camera(rnd(shake)-shake/2,rnd(shake)-shake/2) shake*=0.8 if (shake<0.5) shake=0 end`"],answer:`function _init() shake=0 end
function _update()
 if (btnp(5)) shake=6
end
function _draw()
 cls(1)
 if shake>0 then
  camera(rnd(shake)-shake/2,rnd(shake)-shake/2)
  shake*=0.8
  if (shake<0.5) shake=0
 end
 rectfill(0,90,127,127,3)
 spr(1,60,82)
 camera()
end`},
 {t:"uses",items:[
  {name:"Hit pause",text:"Freeze for 4 frames when something big hits. It makes hits feel heavy.",code:`function _init() x=0 freeze=0 end
function _update()
 if (freeze>0) freeze-=1 return
 x=(x+2)%128
 if (btnp(5)) freeze=6 sfx(2)
end
function _draw() cls() circfill(x,64,6,freeze>0 and 7 or 8) print("press ❎",48,4,6) end`},
  {name:"Squash & stretch",text:"Stretch the sprite when it jumps, squash it when it lands, using sspr.",code:`function _init() y=100 dy=0 s=1 end
function _update()
 if (btnp(4) and y>=100) dy=-5 s=1.4
 dy+=0.3 y+=dy
 if y>=100 then
  if (dy>2) s=0.6
  y=100 dy=0
 end
 s+=(1-s)*0.2
end
function _draw()
 cls(12) rectfill(0,108,127,127,3)
 local w,h=16/s,16*s
 sspr(8,0,8,8,64-w/2,108-h,w,h)
 print("press 🅾️ (z)",40,4,1)
end`}]},
 {t:"pico",steps:["Add screen shake to your game when the player gets hurt.","Add a particle burst when a coin is collected."],extra:"Make the screen flash white for 2 frames on a big hit: `cls(7)`."}
 ]},
{id:"save",title:"Sound and saving",learned:["sfx(n) plays a sound you made in the SFX editor","music(n) plays a song, music(-1) stops it","cartdata, dget and dset save numbers forever"],
 cards:[
 {t:"learn",say:"`sfx(n)` plays sound number n. In real PICO-8 you **make** the sounds in the SFX editor. Here I've got a few stand-in beeps. Press the arrows and buttons!",code:`function _update()
 if (btnp(0)) sfx(0)  -- jump
 if (btnp(1)) sfx(1)  -- coin
 if (btnp(2)) sfx(2)  -- hurt
 if (btnp(3)) sfx(3)  -- boom
 if (btnp(5)) sfx(4)  -- power-up
end
function _draw()
 cls(1)
 print("⬅️ jump  ➡️ coin  ⬆️ hurt",8,50,7)
 print("⬇️ boom  ❎ power-up",8,62,7)
end`},
 {t:"learn",say:"Making sounds in PICO-8's SFX editor:",text:"- **Pitch mode**: draw notes with the mouse. Fastest for effects.\n- **Tracker mode**: type notes like a piano (Z X C V B N M = C D E F G A B).\n- **Speed (SPD)**: lower = faster.\n- Effects: **1** slide (lasers), **3** drop (kicks, falling), **5** fade out (explosions).\n\nRecipes: a **coin** is two high notes going up. A **jump** is 3-4 notes rising fast. An **explosion** uses the noise instrument (6) with fade out.\n\nMusic: `music(0)` plays your song from pattern 0, `music(-1)` stops it."},
 {t:"learn",say:"`cartdata(\"some_name\")` gives your game **64 save slots** that stay on the computer, even after quitting. `dget(i)` reads slot i, `dset(i,value)` writes it.",code:`cartdata("pip_demo")
visits=dget(0)+1
dset(0,visits)
print("you've run this "..visits.." times!",10,60,10)`,after:"Run it a few times. The number keeps going up, because it's saved!"},
 {t:"code",task:"Save a high score! After the lines given, if `score` is bigger than `best`, set `best` to score and **save** it in slot `0` with `dset`.",start:`cartdata("my_quest_game")
best=dget(0)
score=50
-- save a new best here

print("best: "..best)`,check:a=>{const id="t"+Math.floor(Math.random()*1e9);const src=a.src.replace(/cartdata\(\s*"[^"]*"\s*\)/,`cartdata("${id}")`);if(src===a.src)return"Keep the cartdata line.";const b=a.rerun(src);if(!b.ok)return b.err.say;const saved=b.e.cvals&&b.e.cvals[0];const clean=()=>{try{localStorage.removeItem("p8q_"+id)}catch(e){}};
   if(saved!==50){clean();return"The new best (50) wasn't saved. Use dset(0,best)."}if(b.g("best")!==50){clean();return"best should become 50 too."}const c=b.rerun(src.replace(/score\s*=\s*50/,"score=10"));const s2=c.e.cvals&&c.e.cvals[0];clean();if(s2!==50)return"A lower score (10) replaced the saved best! Only save when score>best.";return true},
  hints:["`if score>best then` ... `end`","Inside: `best=score` and `dset(0,best)`"],answer:`cartdata("my_quest_game")
best=dget(0)
score=50
if score>best then
 best=score
 dset(0,best)
end
print("best: "..best)`},
 {t:"pico",steps:["In PICO-8, open the SFX editor (4th tab) and make a coin sound in sound 0.","Call `sfx(0)` when the player collects a coin.","Add `cartdata` and save the high score of your game."],extra:"Make a short song in the music editor and play it on the title screen with `music(0)`."}
 ]}
]});

WORLDS.push({name:"Pro techniques",color:"#3a2c5c",blurb:"Cutscenes, smart enemies, classes, pathfinding and squeezing more into the cart.",missions:[
{id:"coroutines",title:"Cutscenes with coroutines",learned:["A coroutine can pause with yield() and carry on next frame","Write timed sequences as a simple list of steps","cocreate, coresume and costatus"],
 cards:[
 {t:"learn",say:"Normally a function finishes inside one frame. A **coroutine** can **pause** with `yield()` and carry on next frame. So a cutscene reads like a script!",code:`function _init()
 x=10 msg=""
 scene=cocreate(cutscene)
end
function cutscene()
 msg="let's go!"
 for i=1,60 do x+=1 yield() end   -- walk for 60 frames
 msg="..."
 for i=1,30 do yield() end        -- wait 1 second
 msg="hello there!"
end
function _update()
 if (costatus(scene)!="dead") coresume(scene)
end
function _draw()
 cls(12) rectfill(0,72,127,127,3)
 spr(1,x,64)
 print(msg,x-8,54,1)
end`},
 {t:"code",task:"Make a countdown with a coroutine. In `intro()`: set `msg` to `\"3\"`, `wait(30)`, then `\"2\"`, wait, `\"1\"`, wait, then `\"go!\"`.",start:`function wait(n)
 for i=1,n do yield() end
end
function intro()
 -- your countdown here
end
function _init()
 msg=""
 c=cocreate(intro)
end
function _update()
 if (costatus(c)!="dead") coresume(c)
end
function _draw()
 cls(1)
 print(msg,60,60,10)
end`,check:a=>{const seq=[];for(let i=0;i<130;i++){a.sim(1);if(a.e.err)return a.e.err.say;seq.push(a.g("msg"))}const at=f=>seq[f];if(at(5)!=="3")return`Near the start msg should be "3" (it's "${at(5)}").`;if(at(40)!=="2")return`After about 1 second msg should be "2" (it's "${at(40)}"). Did you wait(30) between them?`;if(at(70)!=="1")return`After 2 seconds msg should be "1" (it's "${at(70)}").`;if(at(110)!=="go!")return`After 3 seconds msg should be "go!" (it's "${at(110)}").`;return true},
  hints:["`msg=\"3\" wait(30)`","Repeat for \"2\" and \"1\", then `msg=\"go!\"`"],answer:`function wait(n)
 for i=1,n do yield() end
end
function intro()
 msg="3" wait(30)
 msg="2" wait(30)
 msg="1" wait(30)
 msg="go!"
end
function _init()
 msg=""
 c=cocreate(intro)
end
function _update()
 if (costatus(c)!="dead") coresume(c)
end
function _draw()
 cls(1)
 print(msg,60,60,10)
end`,alts:[{label:"With a loop",code:`function wait(n)
 for i=1,n do yield() end
end
function intro()
 for n=3,1,-1 do
  msg=tostr(n) wait(30)
 end
 msg="go!"
end
function _init()
 msg=""
 c=cocreate(intro)
end
function _update()
 if (costatus(c)!="dead") coresume(c)
end
function _draw()
 cls(1)
 print(msg,60,60,10)
end`}]},
 {t:"uses",items:[
  {name:"Typewriter text",text:"Dialog that appears one letter at a time, using a coroutine.",code:`function say(s)
 for i=1,#s do line_txt=sub(s,1,i) yield() yield() end
 for i=1,40 do yield() end
end
function talk()
 say("welcome, traveler.")
 say("the cave is dark...")
 say("take this lamp!")
end
function _init() line_txt="" c=cocreate(talk) end
function _update() if (costatus(c)!="dead") coresume(c) end
function _draw() cls() rect(4,90,123,123,7) print(line_txt,8,96,7) spr(1,60,60) end`},
  {name:"Boss pattern",text:"A boss that moves in a scripted pattern, forever.",code:`function boss_ai()
 while true do
  for i=1,40 do bx+=1 yield() end
  for i=1,20 do by+=1 yield() end
  for i=1,40 do bx-=1 yield() end
  for i=1,20 do by-=1 yield() end
 end
end
function _init() bx,by=30,30 c=cocreate(boss_ai) end
function _update() coresume(c) end
function _draw() cls(2) spr(20,bx,by,1,1) end`}]},
 {t:"pico",steps:["Add a short cutscene to the start of your game with a coroutine."],extra:"If a coroutine crashes, it's silent. Use `local ok,err=coresume(c) if (not ok) stop(err)` to see the error."}
 ]},
{id:"fsm",title:"Smart enemies (state machines)",learned:["A state machine: one state at a time, with rules to switch","Each state has its own behavior","Timers move things between states"],
 cards:[
 {t:"learn",say:"A **state machine** gives a character moods. The slime **patrols**, **chases** you when you get close, and **gives up** when you get away. Walk near it!",code:`function _init()
 p={x=10,y=60}
 s={x=90,y=60,state="patrol",dir=1}
end
function _update()
 if (btn(0)) p.x-=1
 if (btn(1)) p.x+=1
 local d=abs(p.x-s.x)
 if s.state=="patrol" then
  s.x+=s.dir*0.5
  if (s.x<70 or s.x>110) s.dir=-s.dir
  if (d<30) s.state="chase"
 elseif s.state=="chase" then
  s.x+=sgn(p.x-s.x)*0.8
  if (d>50) s.state="patrol"
 end
end
function _draw()
 cls(1)
 spr(1,p.x,p.y)
 spr(14,s.x,s.y)
 print(s.state,s.x-4,s.y-8,s.state=="chase" and 8 or 6)
end`},
 {t:"code",task:"Make a **traffic light** state machine. `light` starts as `\"green\"`. Count frames with `timer`:\n- green → yellow after **60** frames\n- yellow → red after **20** frames\n- red → green after **60** frames\n\nReset `timer` to 0 every time the light changes.",start:`function _init()
 light="green" timer=0
end
function _update()
 timer+=1
 -- your state machine here
end
function _draw()
 cls()
 local c={green=11,yellow=10,red=8}
 circfill(64,64,20,c[light] or 5)
 print(light,56,94,7)
end`,check:a=>{const seq=[];for(let i=0;i<300;i++){a.sim(1);if(a.e.err)return a.e.err.say;seq.push(a.g("light"))}const ch=[];for(let i=1;i<seq.length;i++)if(seq[i]!==seq[i-1])ch.push([i,seq[i]]);
   if(!ch.length)return"The light never changes. When light is green and timer>=60, set light=\"yellow\" and timer=0.";const exp=[["yellow",60],["red",80],["green",140],["yellow",200]];for(let k=0;k<exp.length;k++){const [col,f]=exp[k];const c=ch[k];if(!c)return`It should change to ${col} next.`;if(c[1]!==col)return`After ${seq[c[0]-1]} it should go to ${col}, not ${c[1]}.`;if(Math.abs(c[0]-f)>2)return`The change to ${col} happens at frame ${c[0]}, but should be around frame ${f}. Check your timer numbers (and reset timer to 0).`}return true},
  hints:["`if light==\"green\" and timer>=60 then light=\"yellow\" timer=0`","Use elseif for yellow (20) and red (60)."],answer:`function _init()
 light="green" timer=0
end
function _update()
 timer+=1
 if light=="green" and timer>=60 then
  light="yellow" timer=0
 elseif light=="yellow" and timer>=20 then
  light="red" timer=0
 elseif light=="red" and timer>=60 then
  light="green" timer=0
 end
end
function _draw()
 cls()
 local c={green=11,yellow=10,red=8}
 circfill(64,64,20,c[light] or 5)
 print(light,56,94,7)
end`,alts:[{label:"Data-driven (pro)",code:`function _init()
 light="green" timer=0
 rules={green={"yellow",60},yellow={"red",20},red={"green",60}}
end
function _update()
 timer+=1
 local r=rules[light]
 if (timer>=r[2]) light=r[1] timer=0
end
function _draw()
 cls()
 local c={green=11,yellow=10,red=8}
 circfill(64,64,20,c[light] or 5)
 print(light,56,94,7)
end`,note:"Put the rules in a table, and the code never needs to change when you add states."}]},
 {t:"pico",steps:["Give an enemy in your game two states: patrol and chase."],extra:"Add a third state: \"stunned\" for 60 frames after you jump on it."}
 ]},
{id:"classes",title:"Classes and objects",learned:["Metatables let many objects share functions","obj:method() passes the object in as self","Make new enemies with one function call"],
 cards:[
 {t:"learn",say:"When you have lots of similar things, give them **shared** functions. This is Lua's version of a **class**. `e:update()` means \"run update, with e as `self`\".",code:`enemy={}
enemy.__index=enemy

function enemy.new(x,y)
 return setmetatable({x=x,y=y,dx=1},enemy)
end
function enemy:update()
 self.x+=self.dx
 if (self.x<0 or self.x>120) self.dx=-self.dx
end
function enemy:draw()
 spr(5,self.x,self.y)
end

function _init()
 list={enemy.new(10,30),enemy.new(60,60),enemy.new(100,90)}
end
function _update() for e in all(list) do e:update() end end
function _draw() cls(1) for e in all(list) do e:draw() end end`},
 {t:"learn",say:"The colon `:` is just short-hand:",compare:[{label:"Long-hand",code:`function enemy.hit(self,dmg)
 self.hp-=dmg
end
enemy.hit(e,1)`},{label:"Short-hand",code:`function enemy:hit(dmg)
 self.hp-=dmg
end
e:hit(1)`,note:"`:` adds `self` for you, both when you write the function and when you call it."}]},
 {t:"code",task:"Finish the class: `enemy.new(x,y)` returns a new enemy with `x`, `y` and `hp=3` that uses the `enemy` metatable. Then write `enemy:hit()` that takes 1 from `self.hp`.",start:`enemy={}
enemy.__index=enemy

function enemy.new(x,y)
 -- return a new enemy here
end

-- write enemy:hit() here
`,check:a=>{if(a.g("type(enemy.new)")!=="function")return"Keep enemy.new.";if(a.g("type(enemy.new(5,6))")!=="table")return"enemy.new should return a table: return setmetatable({x=x,y=y,hp=3},enemy)";if(a.g("enemy.new(5,6).x")!==5||a.g("enemy.new(5,6).y")!==6)return"The new enemy should have x and y from the parameters.";if(a.g("enemy.new(5,6).hp")!==3)return"New enemies should start with hp=3.";if(a.g("type(enemy.hit)")!=="function")return"Write function enemy:hit()";const hp=a.g("(function() local e=enemy.new(1,2) e:hit() e:hit() return e.hp end)()");if(hp!==1)return`After two hits hp should be 1, but it's ${hp}. Use self.hp-=1`;const other=a.g("(function() local a,b=enemy.new(1,2),enemy.new(3,4) a:hit() return b.hp end)()");if(other!==3)return"Hitting one enemy changed another! Make a NEW table inside new().";return true},
  hints:["`return setmetatable({x=x,y=y,hp=3},enemy)`","function enemy:hit()\n self.hp-=1\nend"],answer:`enemy={}
enemy.__index=enemy

function enemy.new(x,y)
 return setmetatable({x=x,y=y,hp=3},enemy)
end

function enemy:hit()
 self.hp-=1
end`},
 {t:"uses",items:[
  {name:"Different enemy types",text:"A slime and a ghost share the same draw, but move differently.",code:`thing={} thing.__index=thing
function thing.new(x,y,s,mover) return setmetatable({x=x,y=y,s=s,move=mover},thing) end
function thing:draw() spr(self.s,self.x,self.y) end
function hop(e) e.y=60+abs(sin(t()+e.x/50))*-20 end
function float(e) e.x=(e.x+0.5)%128 end
function _init() list={thing.new(20,60,14,hop),thing.new(70,30,5,float),thing.new(100,60,14,hop)} end
function _update() for e in all(list) do e:move() end end
function _draw() cls(1) rectfill(0,68,127,127,3) for e in all(list) do e:draw() end end`}]},
 {t:"pico",steps:["Turn the enemies in your game into a class with new, update and draw."],extra:"Make a `bullet` class too."}
 ]},
{id:"tokens",title:"Short-hand and tokens",learned:["PICO-8 counts code in tokens (8192 max)","Short-hand saves tokens","Functions save the most by not repeating code"],
 cards:[
 {t:"learn",say:"PICO-8 limits how much code fits in a cart: **8192 tokens**. A token is roughly one word or symbol. Comments, spaces, commas, `end` and `local` are free! You can see the count in the bottom-right of the code editor.",compare:[{label:"Long-hand",code:`score=score+1
lives=lives-1
x=x+speed
if lives==0 then
 over=true
end
print("hi")`},{label:"Short-hand",code:`score+=1
lives-=1
x+=speed
if (lives==0) over=true
print"hi"`,note:"Same result, fewer tokens."}]},
 {t:"learn",say:"More token savers:",text:"- `x,y=10,20` instead of two lines\n- `#t` instead of `count(t)`\n- `foreach(t,f)` instead of a whole for loop\n- `split\"1,2,3,4\"` instead of `{1,2,3,4}` for long lists\n- `a and b or c` instead of an if/else\n- **The big one:** if two chunks of code look almost the same, make one function."},
 {t:"code",task:"Make this code **shorter** (fewer tokens) while doing exactly the same thing. Use the short-hand tricks!",
  start:`score=0 lives=3 x=10 speed=2
score=score+10
lives=lives-1
x=x+speed
if lives==2 then
 msg="careful!"
else
 msg="ok"
end
if x>11 then
 fast=true
end`,check:a=>{const orig=`score=0 lives=3 x=10 speed=2
score=score+10
lives=lives-1
x=x+speed
if lives==2 then
 msg="careful!"
else
 msg="ok"
end
if x>11 then
 fast=true
end`;const want={score:10,lives:2,x:12,msg:"careful!",fast:true};for(const k in want)if(a.g(k)!==want[k])return`${k} should end up as ${JSON.stringify(want[k])}. Make sure the code still does the same thing.`;const t0=P8.tokens(orig),t1=P8.tokens(a.src);if(t1>t0-8)return`Your code is ${t1} tokens (the original was ${t0}). Get it to ${t0-8} or less.`;return true},
  hints:["`score+=10` saves tokens. So does `lives-=1` and `x+=speed`.","`msg=lives==2 and \"careful!\" or \"ok\"` replaces the whole if/else.","`if (x>11) fast=true`"],answer:`score=0 lives=3 x=10 speed=2
score+=10
lives-=1
x+=speed
msg=lives==2 and "careful!" or "ok"
if (x>11) fast=true`},
 {t:"pico",steps:["In PICO-8, look at the token count in the bottom-right of the code editor.","Shrink one of your games with short-hand and watch the number drop."],extra:"Type `info` in command mode to see your cart's token, character and size counts."}
 ]},
{id:"pathfind",title:"Pathfinding",learned:["A flow field spreads distances out from the player","Enemies step toward smaller numbers to find you","The same idea powers A* and tower-defense paths"],
 cards:[
 {t:"learn",say:"How do enemies find their way around walls? One trick: start at the player, and spread out like water, writing how many steps away each open tile is. Enemies just step to a neighbor with a **smaller** number. Move around and watch the ghost hunt you!",code:`function open(x,y) return x>=0 and x<16 and y>=0 and y<16 and not fget(mget(x,y),0) end
function flow(px,py)
 dist={} local q={{px,py}} dist[px+py*16]=0
 while #q>0 do
  local c=deli(q,1)
  for d in all({{1,0},{-1,0},{0,1},{0,-1}}) do
   local nx,ny=c[1]+d[1],c[2]+d[2]
   if open(nx,ny) and dist[nx+ny*16]==nil then
    dist[nx+ny*16]=dist[c[1]+c[2]*16]+1 add(q,{nx,ny})
   end
  end
 end
end
function _init() px,py=1,1 gx,gy=13,13 tick=0 flow(px,py) end
function _update()
 local nx,ny=px,py
 if (btnp(0)) nx-=1
 if (btnp(1)) nx+=1
 if (btnp(2)) ny-=1
 if (btnp(3)) ny+=1
 if (open(nx,ny)) px,py=nx,ny flow(px,py)
 tick+=1
 if tick%12==0 then
  local best=dist[gx+gy*16] or 99
  for d in all({{1,0},{-1,0},{0,1},{0,-1}}) do
   local v=dist[gx+d[1]+(gy+d[2])*16]
   if (v and v<best) best=v bx,by=gx+d[1],gy+d[2]
  end
  if (bx) gx,gy=bx,by bx=nil
 end
end
function _draw()
 cls() map(0,0,0,0,16,16)
 spr(1,px*8,py*8) spr(5,gx*8,gy*8)
end`},
 {t:"code",task:"Every pathfinder needs this helper. Write `neighbors(x,y)`: return a **list** of the open tiles next to tile x,y (left, right, up and down). Each item is a table `{nx,ny}`. A tile is open if it's not a wall (`fget(mget(nx,ny),0)` is false).",start:`function neighbors(x,y)
 local list={}
 -- check left, right, up, down here
 return list
end`,check:a=>{if(a.g("type(neighbors)")!=="function")return"Keep the neighbors function.";const T=[[2,1,3,"tile 2,1 (top wall above it)"],[1,1,2,"the top-left corner tile 1,1"],[5,8,4,"tile 5,8 in the open"],[3,3,3,"tile 3,3 next to a tree"]];for(const [x,y,n,d] of T){const r=a.g(`#neighbors(${x},${y})`);if(r!==n)return`For ${d}, I expected ${n} open neighbors but got ${r}.`}const v=a.g("neighbors(1,1)");const pts=Object.values(v||{}).map(p=>p&&p[1]+","+p[2]).sort().join(" ");if(pts!=="1,2 2,1")return"neighbors(1,1) should return {{2,1},{1,2}}. Each item is a table {x,y}.";return true},
  hints:["Loop over the 4 directions: `for d in all({{-1,0},{1,0},{0,-1},{0,1}}) do`","Inside: `local nx,ny=x+d[1],y+d[2]` then `if not fget(mget(nx,ny),0) then add(list,{nx,ny}) end`"],answer:`function neighbors(x,y)
 local list={}
 for d in all({{-1,0},{1,0},{0,-1},{0,1}}) do
  local nx,ny=x+d[1],y+d[2]
  if not fget(mget(nx,ny),0) then
   add(list,{nx,ny})
  end
 end
 return list
end`,alts:[{label:"Long-hand",code:`function neighbors(x,y)
 local list={}
 if (not fget(mget(x-1,y),0)) add(list,{x-1,y})
 if (not fget(mget(x+1,y),0)) add(list,{x+1,y})
 if (not fget(mget(x,y-1),0)) add(list,{x,y-1})
 if (not fget(mget(x,y+1),0)) add(list,{x,y+1})
 return list
end`}]},
 {t:"learn",say:"Where to go next:",text:"- **A\\*** is a smarter search that heads toward one goal first. Fanzine #4 in your files builds it step by step.\n- **Flow fields** (like above) are great when lots of enemies chase one player.\n- Recompute only when the player moves to a new tile, not every frame. It saves CPU.\n\n`stat(1)` tells you how much CPU your frame used (1 means 100%, too much!)."},
 {t:"pico",steps:["Copy the flow-field demo into PICO-8 with your own map.","Add a second ghost. They both use the same dist table!"],extra:"Make the ghost slower on water tiles."}
 ]}
]});
})();
