/* Boss levels: one per world, each with a review challenge that mixes older topics, then a boss with no hints. */
(function(){
const L=(a,s)=>a.g(`(function() ${s} end)()`);
const press=(a,m)=>{a.sim(1,m);a.sim(1,0)};
const BOSS={};

/* ---------- World 1: Hello ---------- */
BOSS.hello={title:"Boss: Night sky",learned:["You can plan a whole picture from a list of goals"],cards:[
{t:"boss",say:"**Boss level!** No hints, no steps. Just goals. Tick them all off to win.",goal:"Draw a **night scene**.",
 start:`-- draw your night scene here
`,checks:[
 ["Dark blue sky: `cls(1)`",a=>a.called("cls",p=>p[0]===1)||"Start with cls(1)."],
 ["A moon: a filled circle, radius 6 or more, in the top half",a=>a.called("circfill",p=>p[1]<64&&p[2]>=6)||"Use circfill(x,y,r,c) with y less than 64 and r at least 6."],
 ["At least 3 stars made with `pset`",a=>a.count("pset")>=3||`I count ${a.count("pset")} pset${a.count("pset")===1?"":"s"}.`],
 ["Green ground right along the bottom",a=>([3,11].includes(a.pget(2,126))&&[3,11].includes(a.pget(125,126)))||"Cover the bottom edge of the screen in green (3 or 11) with rectfill."],
 ["The word **goodnight** on screen",a=>a.called("print",p=>/goodnight/i.test(String(p[0])))||"print(\"goodnight\",x,y,c)"]],
 answer:`cls(1)
circfill(100,20,10,7)
pset(10,10,7)
pset(40,25,7)
pset(70,8,7)
rectfill(0,110,127,127,3)
print("goodnight",46,60,7)`}]};

/* ---------- World 2: Variables ---------- */
BOSS.vars={title:"Boss: Shop math",learned:["Variables make code that still works when the numbers change","\\ and % split a number into how many fit and what's left"],cards:[
{t:"code",tag:"Review",say:"**Review:** shapes from World 1, variables from World 2.",task:"This draws a circle, but with typed-in numbers. Change the `circfill` line so it uses the variables. Then changing `x` (or any of them) changes the circle.",
 start:`x=40
y=50
r=10
col=8
circfill(40,50,10,8)`,check:a=>{const t=(re,v,i,w)=>{const b=a.rerun(a.src.replace(re,v));return b.ok&&b.called("circfill",p=>p[i]===w)};
  if(!t(/^x\s*=\s*\d+/m,"x=90",0,90))return"When x changes to 90 the circle should move. Use x inside circfill.";
  if(!t(/^y\s*=\s*\d+/m,"y=20",1,20))return"Use y inside circfill too.";
  if(!t(/^r\s*=\s*\d+/m,"r=5",2,5))return"Use r for the size.";
  if(!t(/^col\s*=\s*\d+/m,"col=12",3,12))return"Use col for the color.";return true},
 hints:["circfill(x, y, r, col)"],answer:`x=40
y=50
r=10
col=8
circfill(x,y,r,col)`},
{t:"boss",say:"**Boss level!** You've got 50 gold. Potions cost 12.",goal:"Work out how many potions you can buy (`can_buy`) and how much gold is left (`left`). Use **whole numbers**, and work them out **from** `gold` and `price`.",
 start:`gold=50
price=12
can_buy=0
left=0
print("you can buy "..can_buy)
print("gold left: "..left)`,checks:[
 ["`can_buy` is 4 and `left` is 2",a=>(a.g("can_buy")===4&&a.g("left")===2)||`can_buy is ${a.g("can_buy")} and left is ${a.g("left")}.`],
 ["Still right when gold and price change",a=>{const b=a.rerun(a.src.replace(/gold\s*=\s*\d+/,"gold=100").replace(/price\s*=\s*\d+/,"price=30"));return (b.ok&&b.g("can_buy")===3&&b.g("left")===10)||"With gold=100 and price=30, can_buy should be 3 and left 10. Calculate them; don't type the answers."}],
 ["Both are printed",a=>(a.called("print",p=>/4/.test(String(p[0])))&&a.called("print",p=>/2/.test(String(p[0]))))||"Print both answers."]],
 answer:`gold=50
price=12
can_buy=gold\\price
left=gold%price
print("you can buy "..can_buy)
print("gold left: "..left)`,alts:[{label:"With flr",code:`gold=50
price=12
can_buy=flr(gold/price)
left=gold-can_buy*price
print("you can buy "..can_buy)
print("gold left: "..left)`}]}]};

/* ---------- World 3: Choices ---------- */
const guard=(a,k,l,g)=>{const b=a.rerun(a.src.replace(/has_key\s*=\s*\w+/,"has_key="+k).replace(/level\s*=\s*\d+/,"level="+l).replace(/gold\s*=\s*\d+/,"gold="+g));return b.ok?b.g("msg"):"(error: "+b.err.say+")"};
BOSS["if"]={title:"Boss: The door guard",learned:["and / or / elseif combine into real rules"],cards:[
{t:"code",tag:"Review",say:"**Review:** math from World 2, choices from World 3. A health bar that changes color.",task:"Set `col` to **11** (green) when `pct` is more than 50, **10** (yellow) when it's more than 25, otherwise **8** (red).",
 start:`hp=8
max_hp=10
pct=hp/max_hp*100
col=7
-- choose col here

rectfill(10,10,10+pct,14,col)`,check:a=>{for(const [h,w] of [[8,11],[6,11],[5,10],[3,10],[2,8],[0,8]]){const b=a.rerun(a.src.replace(/^hp\s*=\s*\d+/m,"hp="+h));if(!b.ok)return b.err.say;if(b.g("col")!==w)return`With hp=${h} (pct ${h*10}), col should be ${w}, not ${b.g("col")}.`}return true},
 hints:["if pct>50 then ... elseif pct>25 then ... else ... end"],answer:`hp=8
max_hp=10
pct=hp/max_hp*100
col=7
if pct>50 then
 col=11
elseif pct>25 then
 col=10
else
 col=8
end
rectfill(10,10,10+pct,14,col)`},
{t:"boss",say:"**Boss level!** A guard decides who gets through the castle door.",goal:"Set `msg`:\n- `\"come in\"` if you have the key **and** your level is 3 or more\n- otherwise `\"bribe accepted\"` if you have 100 gold or more\n- otherwise `\"go away\"`",
 start:`has_key=true
level=5
gold=0
msg=""
-- decide what the guard says

print(msg)`,checks:[
 ["Key + level 3 or more: come in",a=>(guard(a,"true",5,0)==="come in"&&guard(a,"true",3,0)==="come in")||"With the key at level 3 or 5, msg should be \"come in\"."],
 ["A key at level 2 isn't enough",a=>guard(a,"true",2,0)==="go away"||"Key at level 2 with no gold should be \"go away\"."],
 ["100 gold or more works as a bribe",a=>(guard(a,"false",1,100)==="bribe accepted"&&guard(a,"true",1,150)==="bribe accepted")||"With 100+ gold (and no way in with the key), msg should be \"bribe accepted\"."],
 ["Everyone else: go away",a=>guard(a,"false",9,99)==="go away"||"No key and 99 gold: \"go away\"."]],
 answer:`has_key=true
level=5
gold=0
msg=""
if has_key and level>=3 then
 msg="come in"
elseif gold>=100 then
 msg="bribe accepted"
else
 msg="go away"
end
print(msg)`}]};

/* ---------- World 4: Loops ---------- */
BOSS["for"]={title:"Boss: Checkerboard",learned:["Loops inside loops draw whole grids","(x+y)%2 alternates like a checkerboard"],cards:[
{t:"code",tag:"Review",say:"**Review:** shapes, % and loops together.",task:"Fill the screen with 4-pixel-tall stripes: stripe 0 is red (8), stripe 1 orange (9), stripe 2 red, and so on, all the way down. Use a loop.",
 start:`cls()
`,check:a=>{if(!a.has(/\bfor\b/))return"Use a for loop.";const p=(x,y)=>a.pget(x,y);if(p(10,0)!==8||p(10,3)!==8)return"The top stripe (y 0 to 3) should be red (8).";if(p(10,5)!==9)return"The second stripe (y 4 to 7) should be orange (9).";if(p(10,8)!==8)return"Then red again.";if(p(100,126)!==9)return"The stripes should reach the bottom of the screen.";return true},
 hints:["for i=0,31 do ... end makes 32 stripes","color: 8+i%2"],answer:`cls()
for i=0,31 do
 rectfill(0,i*4,127,i*4+3,8+i%2)
end`},
{t:"boss",say:"**Boss level!**",goal:"Draw a **16 × 16 checkerboard** filling the screen. Each square is 8 pixels. The top-left square is white (7), and squares alternate white and black (0) across **and** down.",
 start:`cls()
`,checks:[
 ["Uses a loop inside a loop",a=>a.has(/for[\s\S]*for/)||"Put one for loop inside another."],
 ["Top-left square is white",a=>(a.pget(0,0)===7&&a.pget(7,7)===7)||"The square from 0,0 to 7,7 should be white (7)."],
 ["Squares alternate across and down",a=>(a.pget(8,0)===0&&a.pget(0,8)===0&&a.pget(8,8)===7)||"The square to the right and the one below should be black; diagonal is white again."],
 ["It covers the whole screen",a=>(a.pget(127,127)===7&&a.pget(120,0)===0)||"Keep going until the board fills all 128 × 128 pixels."]],
 answer:`cls()
for y=0,15 do
 for x=0,15 do
  local c=0
  if ((x+y)%2==0) c=7
  rectfill(x*8,y*8,x*8+7,y*8+7,c)
 end
end`,alts:[{label:"Short-hand",code:`cls()
for y=0,15 do
 for x=0,15 do
  rectfill(x*8,y*8,x*8+7,y*8+7,(x+y)%2==0 and 7 or 0)
 end
end`}]}]};

/* ---------- World 5: Functions ---------- */
BOSS.recipes={title:"Boss: Build a toolbox",learned:["You can build your own toolbox of helper functions"],cards:[
{t:"code",tag:"Review",say:"**Review:** choices inside a function.",task:"Write `clamp(v,lo,hi)`: return `v`, but never below `lo` or above `hi`. Use `if`, not `mid`.",
 start:`function clamp(v,lo,hi)
 -- your code here
end`,check:a=>{if(a.has(/\bmid\s*\(/))return"Do it yourself with if this time, without mid.";for(const [v,w] of [[5,5],[-3,0],[15,10],[10,10],[0,0]]){if(a.g(`clamp(${v},0,10)`)!==w)return`clamp(${v},0,10) should be ${w}, not ${a.g(`clamp(${v},0,10)`)}.`}return true},
 answer:`function clamp(v,lo,hi)
 if (v<lo) return lo
 if (v>hi) return hi
 return v
end`,alts:[{label:"With min and max",code:`function clamp(v,lo,hi)
 return max(lo,min(v,hi))
end`}]},
{t:"boss",say:"**Boss level!** Every game needs a toolbox. Build three tools.",goal:"- `dist(x1,y1,x2,y2)` returns the distance between two points\n- `sign_of(n)` returns -1, 0 or 1\n- `draw_box(x,y,w,h,c)` draws an outline exactly `w` wide and `h` tall",
 start:`function dist(x1,y1,x2,y2)
end

function sign_of(n)
end

function draw_box(x,y,w,h,c)
end`,checks:[
 ["`dist` measures distance",a=>(a.g("dist(0,0,3,4)")===5&&Math.abs(a.g("dist(10,10,13,6)")-5)<0.01)||`dist(0,0,3,4) should be 5. Got ${a.g("dist(0,0,3,4)")}.`],
 ["`sign_of` gives -1, 0 or 1",a=>{for(const [n,w] of [[-7,-1],[0,0],[3,1],[0.5,1]])if(a.g(`sign_of(${n})`)!==w)return`sign_of(${n}) should be ${w}.`;return true}],
 ["`draw_box` draws an outline the right size",a=>{a.g("cls()");a.g("draw_box(10,20,8,4,9)");const p=(x,y)=>a.pget(x,y);if(p(10,20)!==9||p(17,23)!==9)return"draw_box(10,20,8,4,9) should colour the corners 10,20 and 17,23.";if(p(18,20)!==0||p(10,24)!==0)return"It's too big: an 8-wide box covers x 10 to 17, not 18.";if(p(13,21)!==0)return"It should be an outline, not filled.";return true}]],
 answer:`function dist(x1,y1,x2,y2)
 local dx,dy=x2-x1,y2-y1
 return sqrt(dx*dx+dy*dy)
end

function sign_of(n)
 if (n>0) return 1
 if (n<0) return -1
 return 0
end

function draw_box(x,y,w,h,c)
 rect(x,y,x+w-1,y+h-1,c)
end`}]};

/* ---------- World 6: Game loop ---------- */
BOSS.buttons={title:"Boss: Dodge!",learned:["Input, movement, falling objects and score in one loop"],cards:[
{t:"code",tag:"Review",say:"**Review:** choices + buttons.",task:"The ship moves right 1 pixel a frame. Make it move **3** a frame while ❎ is **held**.",
 start:`function _init() x=0 end
function _update()
 x+=1
end
function _draw() cls() spr(17,x,60) end`,check:a=>{a.sim(10,0);if(a.e.err)return a.e.err.say;if(a.g("x")!==10)return"Without ❎ it should still move 1 a frame.";const b=a.rerun(a.src);b.sim(10,32);if(b.g("x")!==30)return`Holding ❎ for 10 frames x should reach 30. It's ${b.g("x")}.`;return true},
 hints:["if btn(5) then ... else ... end"],answer:`function _init() x=0 end
function _update()
 if btn(5) then
  x+=3
 else
  x+=1
 end
end
function _draw() cls() spr(17,x,60) end`,alts:[{label:"Short-hand",code:`function _init() x=0 end
function _update()
 x+=btn(5) and 3 or 1
end
function _draw() cls() spr(17,x,60) end`}]},
{t:"boss",say:"**Boss level!** Your first complete mini-game.",goal:"Fill in `_update`:\n- ⬅️➡️ move the player 2 pixels; keep `px` between 0 and 120\n- the rock falls 2 pixels a frame\n- when the rock goes past 128: back to the top (`ry=0`) at a random `rx`, and `score` goes up 1",
 start:`function _init()
 px=60
 rx=60 ry=0
 score=0
end

function _update()
 -- your code here
end

function _draw()
 cls(1)
 spr(1,px,112)
 spr(31,rx,ry)
 print("score "..score,2,2,7)
end`,checks:[
 ["➡️ moves right 2 pixels",a=>{a.sim(1,2);return a.g("px")===62||`After one frame of ➡️, px is ${a.g("px")}, not 62.`}],
 ["⬅️ moves left 2 pixels",a=>{a.sim(1,1);return a.g("px")===58||`After one frame of ⬅️, px is ${a.g("px")}, not 58.`}],
 ["The player can't leave the screen",a=>{a.sim(80,2);if(a.g("px")!==120)return"Holding ➡️, px should stop at 120.";const b=a.rerun(a.src);b.sim(80,1);return b.g("px")===0||"Holding ⬅️, px should stop at 0."}],
 ["The rock falls 2 pixels a frame",a=>{a.sim(3);return a.g("ry")===6||`After 3 frames ry should be 6. It's ${a.g("ry")}.`}],
 ["The rock comes back and the score goes up",a=>{a.sim(70);const rx=a.g("rx");return (a.g("score")>=1&&a.g("ry")<128&&rx>=0&&rx<=120)||"After 70 frames the rock should have gone back to the top (somewhere from x 0 to 120) and score should be 1."}]],
 answer:`function _init()
 px=60
 rx=60 ry=0
 score=0
end

function _update()
 if (btn(0)) px-=2
 if (btn(1)) px+=2
 px=mid(0,px,120)
 ry+=2
 if ry>128 then
  ry=0
  rx=rnd(120)
  score+=1
 end
end

function _draw()
 cls(1)
 spr(1,px,112)
 spr(31,rx,ry)
 print("score "..score,2,2,7)
end`}]};

/* ---------- World 7: Sprites ---------- */
const heroSpr=a=>{const c=a.calls("spr").filter(c=>c.a[0]===1||c.a[0]===2);return c[c.length-1]};
const frame=(a,m)=>{a.e.calls.length=0;a.sim(1,m);return heroSpr(a)};
BOSS.spr={title:"Boss: Walk cycle",learned:["Animation, movement and flipping work together"],cards:[
{t:"code",tag:"Review",say:"**Review:** loops + sprites.",task:"Draw **8 coins** (sprite 3) in a row at `y=60`, at x = 0, 8, 16 … 56. Use a loop.",
 start:`cls()
`,check:a=>{if(!a.has(/\bfor\b/))return"Use a loop.";const xs=new Set(a.calls("spr").filter(c=>c.a[0]===3&&c.a[2]===60).map(c=>c.a[1]));for(let x=0;x<=56;x+=8)if(!xs.has(x))return`No coin at x=${x}, y=60.`;return true},
 answer:`cls()
for i=0,7 do
 spr(3,i*8,60)
end`,alts:[{label:"Counting by 8",code:`cls()
for x=0,56,8 do
 spr(3,x,60)
end`}]},
{t:"boss",say:"**Boss level!** Bring the hero to life.",goal:"- ⬅️➡️ move `x` by 1 and set `left` (true when facing left)\n- standing still: draw sprite **1**\n- walking: switch between sprites **1** and **2** every 4 frames (count with `f`)\n- flip the sprite when facing left",
 start:`function _init()
 x=60 f=0 left=false
end

function _update()
 -- your code here
end

function _draw()
 cls()
 spr(1,x,60)
end`,checks:[
 ["Arrows move the hero",a=>{a.sim(5,2);if(a.g("x")!==65)return"Holding ➡️ for 5 frames, x should be 65.";const b=a.rerun(a.src);b.sim(5,1);return b.g("x")===55||"Holding ⬅️ for 5 frames, x should be 55."}],
 ["Walking switches between sprites 1 and 2",a=>{const seen=[];for(let i=0;i<16;i++){const s=frame(a,2);if(!s)return"Draw the hero with spr.";seen.push(s.a[0])}if(!seen.includes(1)||!seen.includes(2))return"While walking, the hero should use both sprite 1 and sprite 2.";let ch=0;for(let i=1;i<16;i++)if(seen[i]!==seen[i-1])ch++;return ch<=5||"The frames change too fast. Switch every 4 frames, not every frame."}],
 ["Standing still shows sprite 1",a=>{a.sim(10,2);a.sim(3,0);const s=frame(a,0);return (s&&s.a[0]===1)||"After you let go, the hero should be sprite 1."}],
 ["Facing left flips the sprite",a=>{a.sim(3,1);const s=frame(a,1);if(!s||s.a[5]!==true)return"After walking left, draw with flip: spr(s,x,60,1,1,left).";a.sim(3,2);const r=frame(a,2);return (r&&!r.a[5])||"Walking right again shouldn't be flipped."}]],
 answer:`function _init()
 x=60 f=0 left=false
end

function _update()
 local moving=false
 if (btn(0)) x-=1 left=true moving=true
 if (btn(1)) x+=1 left=false moving=true
 if moving then
  f+=1
 else
  f=0
 end
end

function _draw()
 cls()
 local s=1
 if (f>0) s=1+flr(f/4)%2
 spr(s,x,60,1,1,left)
end`}]};

/* ---------- World 8: Tables ---------- */
BOSS.lists={title:"Boss: Bag of coins",learned:["Lists of records + loops + del = the heart of most games"],cards:[
{t:"code",tag:"Review",say:"**Review:** functions + loops + lists.",task:"Write `total(list)` (adds up every number) and `biggest(list)` (returns the largest one).",
 start:`function total(list)
end

function biggest(list)
end`,check:a=>{if(a.g("total({1,2,3})")!==6)return"total({1,2,3}) should be 6.";if(a.g("total({})")!==0)return"total({}) should be 0.";if(a.g("biggest({4,9,2})")!==9)return"biggest({4,9,2}) should be 9.";if(a.g("biggest({-5,-2,-8})")!==-2)return"biggest({-5,-2,-8}) should be -2. Start with the first item, not 0.";return true},
 hints:["Start a running total at 0, then `for v in all(list) do`","For biggest, start with `local b=list[1]`"],answer:`function total(list)
 local t=0
 for v in all(list) do t+=v end
 return t
end

function biggest(list)
 local b=list[1]
 for v in all(list) do
  if (v>b) b=v
 end
 return b
end`},
{t:"boss",say:"**Boss level!** Build a coin system you could drop into any game.",goal:"- `spawn_coin()` adds a coin `{x=…,y=…}` at a random spot from 0 to 120\n- `collect(px,py)` removes **every** coin within 8 pixels (in x **and** y) of `px,py`, and returns how many it removed",
 start:`coins={}

function spawn_coin()
end

function collect(px,py)
end`,checks:[
 ["`spawn_coin` adds one coin",a=>L(a,"coins={} spawn_coin() spawn_coin() return #coins")===2||"Calling spawn_coin twice should leave 2 coins in the list."],
 ["Each coin has an x and y on screen",a=>L(a,"coins={} for i=1,20 do spawn_coin() end for c in all(coins) do if not (c.x and c.y and c.x>=0 and c.x<=120 and c.y>=0 and c.y<=120) then return false end end return true")===true||"Each coin needs x and y between 0 and 120."],
 ["`collect` removes nearby coins and counts them",a=>{const r=L(a,"coins={{x=10,y=10},{x=14,y=12},{x=80,y=80}} local n=collect(12,11) return {n,#coins,coins[1] and coins[1].x}");return (r&&r[1]===2&&r[2]===1&&r[3]===80)||"With coins at 10,10 / 14,12 / 80,80, collect(12,11) should remove the first two and return 2."}],
 ["Nothing nearby: nothing removed",a=>{const r=L(a,"coins={{x=10,y=10},{x=80,y=80}} local n=collect(50,50) return {n,#coins}");return (r&&r[1]===0&&r[2]===2)||"collect(50,50) should return 0 and leave both coins."}]],
 answer:`coins={}

function spawn_coin()
 add(coins,{x=rnd(120),y=rnd(120)})
end

function collect(px,py)
 local n=0
 for c in all(coins) do
  if abs(c.x-px)<8 and abs(c.y-py)<8 then
   del(coins,c)
   n+=1
  end
 end
 return n
end`}]};

/* ---------- World 9: Physics ---------- */
BOSS.velocity={title:"Boss: Bouncing ball",learned:["Gravity, bounce and energy loss make things feel physical"],cards:[
{t:"code",tag:"Review",say:"**Review:** lists + velocity.",task:"Write `update_bullets()`: move each bullet by its `dx,dy`, and delete any that leave the screen (x or y below 0 or above 127).",
 start:`bullets={}
function update_bullets()
end`,check:a=>{const r=L(a,"bullets={{x=10,y=10,dx=2,dy=0},{x=126,y=50,dx=3,dy=0},{x=50,y=1,dx=0,dy=-4}} update_bullets() return {#bullets,bullets[1] and bullets[1].x}");if(!r)return"Something went wrong.";if(r[1]!==1)return`After one update there should be 1 bullet left (the other two flew off the screen). There are ${r[1]}.`;if(r[2]!==12)return"The bullet at x=10 with dx=2 should now be at 12.";return true},
 answer:`bullets={}
function update_bullets()
 for b in all(bullets) do
  b.x+=b.dx
  b.y+=b.dy
  if b.x<0 or b.x>127 or b.y<0 or b.y>127 then
   del(bullets,b)
  end
 end
end`},
{t:"boss",say:"**Boss level!**",goal:"Make the ball bounce:\n- gravity: `dy` grows by 0.2 every frame, then move by `dx,dy`\n- floor at y=120: put it back on 120 and send it up with **80%** of its speed\n- walls at x=0 and x=120: turn around (`dx=-dx`) and put it back inside",
 start:`function _init()
 b={x=20,y=20,dx=1.5,dy=0}
end

function _update()
 -- your code here
end

function _draw()
 cls(1)
 circfill(b.x+4,b.y+4,4,8)
end`,checks:[
 ["Gravity pulls it down",a=>{a.sim(1);const d1=a.g("b.dy");a.sim(1);const d2=a.g("b.dy");return (Math.abs(d1-0.2)<0.01&&Math.abs(d2-0.4)<0.01&&a.g("b.y")>20)||`dy should be 0.2 then 0.4 after two frames. Got ${d1} and ${d2}.`}],
 ["It bounces off the floor and loses some speed",a=>{L(a,"b.y=119 b.dy=5 b.dx=0");a.sim(1);const dy=a.g("b.dy"),y=a.g("b.y");return (y<=120&&dy<-3.5&&dy>-5.2)||`Falling at speed 5 into the floor, it should end on y=120 going up about 80% as fast (dy around -4.2). Got y=${y}, dy=${dy}.`}],
 ["It bounces off the walls",a=>{L(a,"b.x=119 b.dx=2 b.y=50 b.dy=0");a.sim(1);if(!(a.g("b.dx")<0))return"Hitting the right wall, dx should turn negative.";L(a,"b.x=1 b.dx=-2");a.sim(1);return a.g("b.dx")>0||"Hitting the left wall, dx should turn positive."}],
 ["It stays inside the screen",a=>{for(let i=0;i<400;i++){a.sim(1);const x=a.g("b.x"),y=a.g("b.y");if(x<0||x>120||y>120)return`At frame ${i+1} the ball got out (x=${x.toFixed(1)}, y=${y.toFixed(1)}). Put it back inside when it bounces.`}return true}]],
 answer:`function _init()
 b={x=20,y=20,dx=1.5,dy=0}
end

function _update()
 b.dy+=0.2
 b.x+=b.dx
 b.y+=b.dy
 if b.y>120 then
  b.y=120
  b.dy=-b.dy*0.8
 end
 if b.x<0 or b.x>120 then
  b.dx=-b.dx
  b.x=mid(0,b.x,120)
 end
end

function _draw()
 cls(1)
 circfill(b.x+4,b.y+4,4,8)
end`}]};

/* ---------- World 10: Maps ---------- */
const COUNT_SOLID="local n=0 for y=0,15 do for x=0,15 do if fget(mget(x,y),0) then n=n+1 end end end return n";
const COUNT_COINS="local n=0 for y=0,15 do for x=0,31 do if mget(x,y)==3 then n=n+1 end end end return n";
BOSS.map={title:"Boss: Dig mode",learned:["mget, fget and mset turn the map into something you can change"],cards:[
{t:"code",tag:"Review",say:"**Review:** loops inside loops + the map.",task:"Write `count_walls()`: count the solid tiles (flag 0) on the first screen of the map, x 0-15 and y 0-15, and return the number.",
 start:`function count_walls()
end`,check:a=>{const w=L(a,COUNT_SOLID),r=a.g("count_walls()");return r===w||`There are ${w} solid tiles, but count_walls() returned ${r}.`},
 hints:["for y=0,15 do for x=0,15 do ... end end","if fget(mget(x,y),0) then n+=1 end"],answer:`function count_walls()
 local n=0
 for y=0,15 do
  for x=0,15 do
   if (fget(mget(x,y),0)) n+=1
  end
 end
 return n
end`},
{t:"boss",say:"**Boss level!** Make the map diggable, like Terraria or Spelunky.",goal:"- `tile_at(px,py)`: the map tile under **pixel** px,py\n- `is_solid(px,py)`: true if that tile has flag 0\n- `dig(px,py)`: if solid, clear it (`mset` to 0) and return true; otherwise return false\n- `count_coins()`: how many coin tiles (3) are on the whole map (32 × 16)",
 start:`function tile_at(px,py)
end

function is_solid(px,py)
end

function dig(px,py)
end

function count_coins()
end`,checks:[
 ["`tile_at` works in pixels",a=>{for(const [px,py] of [[4,4],[17,9],[130,60]]){if(a.g(`tile_at(${px},${py})`)!==a.g(`mget(${Math.floor(px/8)},${Math.floor(py/8)})`))return`tile_at(${px},${py}) should be the tile at ${Math.floor(px/8)},${Math.floor(py/8)}. Divide pixels by 8.`}return true}],
 ["`is_solid` reads flag 0",a=>{if(a.g("is_solid(4,4)")!==true)return"The corner wall at pixel 4,4 is solid, so is_solid(4,4) should be true.";for(let y=1;y<15;y++)for(let x=1;x<15;x++)if(a.g(`mget(${x},${y})`)===0)return a.g(`is_solid(${x*8+3},${y*8+3})`)===false||"An empty tile should not be solid.";return true}],
 ["`dig` clears solid tiles only",a=>{if(a.g("dig(4,4)")!==true)return"dig(4,4) hits a wall, so it should return true.";if(a.g("mget(0,0)")!==0)return"After dig(4,4), tile 0,0 should be empty (0).";return a.g("dig(4,4)")===false||"Digging the same (now empty) spot again should return false."}],
 ["`count_coins` counts the whole map",a=>{const w=L(a,COUNT_COINS),r=a.g("count_coins()");return r===w||`The map has ${w} coins, but count_coins() returned ${r}. Check all 32 columns.`}]],
 answer:`function tile_at(px,py)
 return mget(px\\8,py\\8)
end

function is_solid(px,py)
 return fget(tile_at(px,py),0)
end

function dig(px,py)
 if is_solid(px,py) then
  mset(px\\8,py\\8,0)
  return true
 end
 return false
end

function count_coins()
 local n=0
 for y=0,15 do
  for x=0,31 do
   if (mget(x,y)==3) n+=1
  end
 end
 return n
end`}]};

/* ---------- World 11: Real game ---------- */
BOSS.states={title:"Boss: The full loop",learned:["Title, play and game-over states make a complete game"],cards:[
{t:"code",tag:"Review",say:"**Review:** buttons + states.",task:"Make 🅾️ switch `state` between `\"play\"` and `\"pause\"`. `x` should only move during play.",
 start:`function _init() state="play" x=0 end
function _update()
 x+=1
end
function _draw()
 cls() spr(1,x,60)
 if (state=="pause") print("paused",50,40,7)
end`,check:a=>{a.sim(5);if(a.g("x")!==5)return"During play x should move 1 a frame.";press(a,16);if(a.g("state")!=="pause")return"🅾️ should switch to \"pause\".";const x=a.g("x");a.sim(5);if(a.g("x")!==x)return"While paused, x shouldn't move.";press(a,16);if(a.g("state")!=="play")return"🅾️ again should switch back to \"play\".";a.sim(3);return a.g("x")>x||"After unpausing x should move again."},
 answer:`function _init() state="play" x=0 end
function _update()
 if btnp(4) then
  if state=="play" then
   state="pause"
  else
   state="play"
  end
 end
 if (state=="play") x+=1
end
function _draw()
 cls() spr(1,x,60)
 if (state=="pause") print("paused",50,40,7)
end`},
{t:"boss",say:"**Boss level!** A whole game, start to finish: tap ❎ as fast as you can in 10 seconds.",goal:"- **title**: ❎ starts: `score=0`, `timer=300`, `state=\"play\"`\n- **play**: each ❎ press adds 1 to `score`; `timer` goes down 1 each frame; at 0 → `state=\"over\"` and update `best`\n- **over**: ❎ goes back to `\"title\"`",
 start:`function _init()
 state="title"
 best=0
end

function _update()
 -- your code here
end

function _draw()
 cls()
 if state=="title" then
  print("press ❎",48,60,7)
 elseif state=="play" then
  print("score "..score.."  time "..timer,20,60,7)
 else
  print("game over! best "..best,30,60,8)
 end
end`,checks:[
 ["❎ on the title starts the game",a=>{a.sim(2);press(a,32);return (a.g("state")==="play"&&a.g("score")===0&&a.g("timer")>=290)||"Pressing ❎ on the title should set state=\"play\", score=0, timer=300."}],
 ["❎ during play scores points",a=>{a.sim(2);press(a,32);press(a,32);press(a,32);press(a,32);return a.g("score")===3||`After starting and pressing ❎ 3 more times, score should be 3. It's ${a.g("score")}. (The press that starts shouldn't count.)`}],
 ["The timer runs out into game over",a=>{a.sim(2);press(a,32);a.sim(305);return a.g("state")==="over"||"After 300 frames of play, state should be \"over\"."}],
 ["`best` keeps the high score",a=>{a.sim(2);press(a,32);for(let i=0;i<3;i++)press(a,32);a.sim(305);if(a.g("best")!==3)return"Scoring 3 should make best 3.";press(a,32);press(a,32);press(a,32);a.sim(305);return a.g("best")===3||"A worse score (1) shouldn't replace best."}],
 ["❎ on game over goes back to the title",a=>{a.sim(2);press(a,32);a.sim(305);press(a,32);return a.g("state")==="title"||"❎ on the game over screen should go back to \"title\"."}]],
 answer:`function _init()
 state="title"
 best=0
end

function _update()
 if state=="title" then
  if btnp(5) then
   score=0 timer=300 state="play"
  end
 elseif state=="play" then
  if (btnp(5)) score+=1
  timer-=1
  if timer<=0 then
   state="over"
   best=max(best,score)
  end
 elseif state=="over" then
  if (btnp(5)) state="title"
 end
end

function _draw()
 cls()
 if state=="title" then
  print("press ❎",48,60,7)
 elseif state=="play" then
  print("score "..score.."  time "..timer,20,60,7)
 else
  print("game over! best "..best,30,60,8)
 end
end`}]};

/* ---------- World 12: Pro ---------- */
const G=(s,px)=>`local g=${s} update_guard(g,${px}) return {g.x,g.state,g.dir}`;
BOSS.coroutines={title:"Boss: The smart guard",learned:["A state machine makes enemies that seem to think"],cards:[
{t:"code",tag:"Review",say:"**Review:** functions + loops + coroutines.",task:"Write `make_counter(n)`: return a **coroutine** that yields 1, then 2, … up to `n`.",
 start:`function make_counter(n)
end`,check:a=>{const r=L(a,"local c=make_counter(3) local r={} for i=1,3 do local ok,v=coresume(c) add(r,v) end coresume(c) add(r,costatus(c)) return r");if(!r)return"make_counter should return cocreate(function() ... end).";if(r[1]!==1||r[2]!==2||r[3]!==3)return"Resuming 3 times should give 1, 2, 3.";return r[4]==="dead"||"After yielding n, the coroutine should finish."},
 answer:`function make_counter(n)
 return cocreate(function()
  for i=1,n do
   yield(i)
  end
 end)
end`},
{t:"boss",say:"**Boss level!** Write the brain of a guard.",goal:"Fill in `update_guard(g,px)` (px is the player's x):\n- **patrol**: move by `g.dir`; turn around at x 20 and 100; if the player is closer than 30 → `\"chase\"`\n- **chase**: move 1.5 toward the player; if they're more than 50 away → `\"return\"`\n- **return**: move 1 toward `g.home`; when within 1 of it, snap to home and `\"patrol\"`",
 start:`function update_guard(g,px)
 if g.state=="patrol" then

 elseif g.state=="chase" then

 elseif g.state=="return" then

 end
end`,checks:[
 ["Patrol walks and turns at the ends",a=>{let r=L(a,G('{x=50,dir=1,state="patrol",home=60}',200));if(!r||r[1]!==51||r[2]!=="patrol")return"Patrolling at x=50 with dir 1 (player far away) should move to 51.";r=L(a,G('{x=100,dir=1,state="patrol",home=60}',200));if(r[3]!==-1)return"At x=100 it should turn around (dir=-1).";r=L(a,G('{x=20,dir=-1,state="patrol",home=60}',200));return r[3]===1||"At x=20 it should turn around (dir=1)."}],
 ["Spotting the player starts a chase",a=>{if(L(a,G('{x=50,dir=1,state="patrol",home=60}',70))[2]!=="chase")return"The player 20 pixels away should start a chase.";return L(a,G('{x=50,dir=1,state="patrol",home=60}',90))[2]==="patrol"||"The player 40 pixels away is too far to notice."}],
 ["Chase moves toward the player",a=>{let r=L(a,G('{x=50,dir=1,state="chase",home=60}',80));if(Math.abs(r[1]-51.5)>0.01)return`Chasing a player at 80 from 50 should move to 51.5. Got ${r[1]}.`;r=L(a,G('{x=50,dir=1,state="chase",home=60}',10));return Math.abs(r[1]-48.5)<0.01||"Chasing a player to the left should move left 1.5."}],
 ["Losing the player makes it return",a=>L(a,G('{x=50,dir=1,state="chase",home=60}',120))[2]==="return"||"A player 70 away should make it give up: \"return\"."],
 ["Return goes home, then patrols",a=>{let r=L(a,G('{x=55,dir=1,state="return",home=60}',200));if(r[1]!==56||r[2]!=="return")return"Returning from 55 to home 60 should move to 56.";r=L(a,G('{x=59.5,dir=1,state="return",home=60}',200));return (r[1]===60&&r[2]==="patrol")||"Within 1 of home it should snap to 60 and patrol."}]],
 answer:`function update_guard(g,px)
 if g.state=="patrol" then
  g.x+=g.dir
  if (g.x>=100) g.dir=-1
  if (g.x<=20) g.dir=1
  if (abs(px-g.x)<30) g.state="chase"
 elseif g.state=="chase" then
  g.x+=sgn(px-g.x)*1.5
  if (abs(px-g.x)>50) g.state="return"
 elseif g.state=="return" then
  if abs(g.home-g.x)<=1 then
   g.x=g.home
   g.state="patrol"
  else
   g.x+=sgn(g.home-g.x)
  end
 end
end`}]};

/* ---------- World 13: Story ---------- */
BOSS.dialogue={title:"Boss: Branching story",learned:["A table of nodes makes a whole conversation tree"],cards:[
{t:"code",tag:"Review",say:"**Review:** strings + lists + loops. Every dialogue box needs this.",task:"Write `wrap(s,n)`: split `s` into lines of at most `n` characters, breaking only at spaces. Return a table of lines.",
 start:`function wrap(s,n)
end`,check:a=>{const r=a.g('wrap("the quick brown fox jumps",10)');if(!r)return"Return a table of lines.";if(r[1]!=="the quick"||r[2]!=="brown fox"||r[3]!=="jumps"||a.g('#wrap("the quick brown fox jumps",10)')!==3)return`wrap("the quick brown fox jumps",10) should give "the quick", "brown fox", "jumps". Got ${JSON.stringify(Object.values(r))}.`;if(a.g('#wrap("hi there",20)')!==1)return"A short sentence should stay on one line.";return true},
 hints:["split(s,\" \") gives a list of words.","Keep a `cur` line. If adding the next word would make it longer than n, add cur to the list and start a new line."],answer:`function wrap(s,n)
 local lines,cur={},""
 for w in all(split(s," ")) do
  if cur=="" then
   cur=w
  elseif #cur+1+#w<=n then
   cur..=" "..w
  else
   add(lines,cur)
   cur=w
  end
 end
 if (cur!="") add(lines,cur)
 return lines
end`},
{t:"boss",say:"**Boss level!** A dragon, two choices, three endings.",goal:"- `start_talk()`: `node=\"start\"`, `talking=true`\n- `choose(i)`: go to the node named in choice `i` (its second part). If the new node has **no choices**, `talking=false`. A choice number that doesn't exist does nothing.",
 start:`tree={
 start={text="a dragon blocks the road.",choices={{"fight","fight"},{"talk","talk"}}},
 fight={text="you lose. it's a dragon.",choices={}},
 talk={text="it wants a riddle.",choices={{"tell one","riddle"},{"run","start"}}},
 riddle={text="it laughs and lets you pass!",choices={}}
}

function start_talk()
end

function choose(i)
end`,checks:[
 ["`start_talk` begins at the start",a=>{const r=L(a,"start_talk() return {node,talking}");return (r&&r[1]==="start"&&r[2]===true)||"start_talk() should set node=\"start\" and talking=true."}],
 ["`choose` follows a choice",a=>{const r=L(a,"start_talk() choose(2) return {node,talking}");return (r[1]==="talk"&&r[2]===true)||"Choosing 2 (talk) should move to the \"talk\" node."}],
 ["Choices can loop back",a=>L(a,"start_talk() choose(2) choose(2) return node")==="start"||"From talk, choice 2 (run) goes back to \"start\"."],
 ["Endings stop the talk",a=>{const r=L(a,"start_talk() choose(2) choose(1) return {node,talking}");if(r[1]!=="riddle"||r[2]!==false)return"The riddle node has no choices, so talking should become false.";return L(a,"start_talk() choose(1) return talking")===false||"Fighting is an ending too."}],
 ["A bad choice number does nothing",a=>L(a,"start_talk() choose(5) return node")==="start"||"choose(5) doesn't exist on the start node, so nothing should change."]],
 answer:`tree={
 start={text="a dragon blocks the road.",choices={{"fight","fight"},{"talk","talk"}}},
 fight={text="you lose. it's a dragon.",choices={}},
 talk={text="it wants a riddle.",choices={{"tell one","riddle"},{"run","start"}}},
 riddle={text="it laughs and lets you pass!",choices={}}
}

function start_talk()
 node="start"
 talking=true
end

function choose(i)
 local c=tree[node].choices[i]
 if (not c) return
 node=c[2]
 if (#tree[node].choices==0) talking=false
end`}]};

/* ---------- World 14: Menus ---------- */
BOSS.inventory={title:"Boss: Shop with confirm",learned:["Menus are state machines: browse, confirm, back"],cards:[
{t:"code",tag:"Review",say:"**Review:** records + lists + choices. Stacking items like Minecraft.",task:"Write `stack_add(name)`: if an item with that name is in `bag`, add 1 to its `count`. Otherwise add `{name=name,count=1}`, but only if `bag` has fewer than 8 slots. Return `true` if it worked, `false` if the bag was full.",
 start:`bag={}
function stack_add(name)
end`,check:a=>{let r=L(a,'bag={} local a=stack_add("apple") local b=stack_add("apple") return {a,b,#bag,bag[1].count}');if(!r||r[1]!==true||r[2]!==true||r[3]!==1||r[4]!==2)return"Adding apple twice should make one slot with count 2 (and return true both times).";r=L(a,'bag={} for i=1,8 do stack_add("item"..i) end local x=stack_add("extra") return {x,#bag}');if(r[1]!==false||r[2]!==8)return"With 8 different items the bag is full: a new item should return false.";r=L(a,'bag={} for i=1,8 do stack_add("item"..i) end local x=stack_add("item3") return {x,bag[3].count}');return (r[1]===true&&r[2]===2)||"Even in a full bag, adding an item you already have should stack (count 2)."},
 answer:`bag={}
function stack_add(name)
 for it in all(bag) do
  if it.name==name then
   it.count+=1
   return true
  end
 end
 if (#bag>=8) return false
 add(bag,{name=name,count=1})
 return true
end`},
{t:"boss",say:"**Boss level!** A shop that asks before you spend.",goal:"- **browse**: ⬆️⬇️ move `sel` (wrapping around the list); ❎ opens `state=\"confirm\"`\n- **confirm**: ❎ buys if you can afford it (pay, and add the item's **name** to `bag`), then back to `\"browse\"`. 🅾️ cancels back to `\"browse\"`.",
 start:`function _init()
 items={{name="potion",price=5},{name="sword",price=20},{name="shield",price=12}}
 sel=1 gold=25 bag={} state="browse"
end

function _update()
 -- your code here
end

function _draw()
 cls(1)
 for i,it in pairs(items) do
  print((i==sel and "> " or "  ")..it.name.." "..it.price.."g",20,20+i*10,7)
 end
 print("gold "..gold,20,80,10)
 if (state=="confirm") rectfill(10,90,118,110,0) print("buy "..items[sel].name.."? ❎ yes 🅾️ no",12,97,7)
end`,checks:[
 ["⬇️ and ⬆️ move the selection",a=>{press(a,8);if(a.g("sel")!==2)return"⬇️ should move sel from 1 to 2.";press(a,4);return a.g("sel")===1||"⬆️ should move it back to 1."}],
 ["The selection wraps around",a=>{press(a,4);if(a.g("sel")!==3)return"⬆️ on the first item should wrap to the last (3).";press(a,8);return a.g("sel")===1||"⬇️ on the last item should wrap to the first."}],
 ["❎ asks first, 🅾️ cancels",a=>{press(a,32);if(a.g("state")!=="confirm")return"❎ should open state=\"confirm\".";if(a.g("gold")!==25)return"Don't buy yet! Only after confirming.";press(a,16);return (a.g("state")==="browse"&&a.g("gold")===25&&a.g("#bag")===0)||"🅾️ should cancel back to \"browse\" without buying."}],
 ["Confirming buys the item",a=>{press(a,32);press(a,32);return (a.g("gold")===20&&a.g("bag[1]")==="potion"&&a.g("state")==="browse")||"❎ then ❎ on the potion should cost 5 gold, put \"potion\" in bag, and go back to browse."}],
 ["You can't buy what you can't afford",a=>{press(a,8);press(a,32);press(a,32);if(a.g("gold")!==5)return"Buying the sword (20) with 25 gold should leave 5.";press(a,32);press(a,32);return (a.g("gold")===5&&a.g("#bag")===1&&a.g("state")==="browse")||"With 5 gold, a second sword shouldn't be bought, but you should still go back to browse."}]],
 answer:`function _init()
 items={{name="potion",price=5},{name="sword",price=20},{name="shield",price=12}}
 sel=1 gold=25 bag={} state="browse"
end

function _update()
 if state=="browse" then
  if (btnp(2)) sel-=1
  if (btnp(3)) sel+=1
  if (sel<1) sel=#items
  if (sel>#items) sel=1
  if (btnp(5)) state="confirm"
 elseif state=="confirm" then
  if btnp(5) then
   local it=items[sel]
   if gold>=it.price then
    gold-=it.price
    add(bag,it.name)
   end
   state="browse"
  elseif btnp(4) then
   state="browse"
  end
 end
end

function _draw()
 cls(1)
 for i,it in pairs(items) do
  print((i==sel and "> " or "  ")..it.name.." "..it.price.."g",20,20+i*10,7)
 end
 print("gold "..gold,20,80,10)
 if (state=="confirm") rectfill(10,90,118,110,0) print("buy "..items[sel].name.."? ❎ yes 🅾️ no",12,97,7)
end`}]};

/* ---------- World 15: Genres ---------- */
BOSS.shmup={title:"Boss: Coin rush",learned:["Small helper functions + a list + a win condition = a game"],cards:[
{t:"code",tag:"Review",say:"**Review:** timers + lists + movement. Every shmup spawns enemies like this.",task:"Every **30 frames**, add an enemy `{x=rnd(120),y=-8}`. Move every enemy down 1 each frame, and delete any that go below y=128.",
 start:`function _init() enemies={} timer=0 end
function _update()
 -- your code here
end
function _draw() cls() for e in all(enemies) do spr(30,e.x,e.y) end end`,check:a=>{a.sim(95);if(a.e.err)return a.e.err.say;const n=a.g("#enemies");if(n<3||n>4)return`After 95 frames there should be 3 enemies (one every 30 frames). There are ${n}.`;a.sim(305);const m=a.g("#enemies");if(m>6)return`There are ${m} enemies after 400 frames. Delete the ones that leave the bottom.`;if(L(a,"for e in all(enemies) do if e.y>129 then return false end end return true")!==true)return"Delete enemies once y is past 128.";if(m<3)return"Enemies should keep coming.";return true},
 answer:`function _init() enemies={} timer=0 end
function _update()
 timer+=1
 if timer>=30 then
  timer=0
  add(enemies,{x=rnd(120),y=-8})
 end
 for e in all(enemies) do
  e.y+=1
  if (e.y>128) del(enemies,e)
 end
end
function _draw() cls() for e in all(enemies) do spr(30,e.x,e.y) end end`},
{t:"boss",say:"**Boss level!** Grab every coin to win.",goal:"- `touch(a,b)`: true if two 8 × 8 things overlap (closer than 8 in x **and** y)\n- `collect_all()`: every coin touching `p` is removed and `score` goes up 1. When no coins are left, `won=true`.",
 start:`function _init()
 p={x=60,y=60}
 coins={{x=10,y=10},{x=100,y=20},{x=30,y=100}}
 score=0 won=false
end

function touch(a,b)
end

function collect_all()
end

function _update()
 if (btn(0)) p.x-=2
 if (btn(1)) p.x+=2
 if (btn(2)) p.y-=2
 if (btn(3)) p.y+=2
 collect_all()
end

function _draw()
 cls(3)
 for c in all(coins) do spr(3,c.x,c.y) end
 spr(1,p.x,p.y)
 print(won and "you win!" or "score "..score,2,2,7)
end`,checks:[
 ["`touch` spots overlaps",a=>{for(const [s,w] of [["{x=0,y=0},{x=7,y=7}",true],["{x=0,y=0},{x=8,y=0}",false],["{x=10,y=10},{x=4,y=12}",true],["{x=0,y=0},{x=3,y=20}",false]])if(!!a.g(`touch(${s})`)!==w)return`touch(${s}) should be ${w}.`;return true}],
 ["Touching a coin collects it",a=>{const r=L(a,"p.x=12 p.y=8 collect_all() return {#coins,score}");return (r&&r[1]===2&&r[2]===1)||"Standing on the first coin, collect_all() should remove it and make score 1."}],
 ["Coins far away stay",a=>L(a,"p.x=60 p.y=60 collect_all() return #coins")===3||"Nothing is near 60,60, so all 3 coins should stay."],
 ["Collecting the last coin wins",a=>{if(L(a,"collect_all() return won")!==false)return"won should stay false while coins are left.";return L(a,"coins={{x=60,y=60}} p.x=60 p.y=60 collect_all() return won")===true||"When the last coin is collected, set won=true."}]],
 answer:`function _init()
 p={x=60,y=60}
 coins={{x=10,y=10},{x=100,y=20},{x=30,y=100}}
 score=0 won=false
end

function touch(a,b)
 return abs(a.x-b.x)<8 and abs(a.y-b.y)<8
end

function collect_all()
 for c in all(coins) do
  if touch(p,c) then
   del(coins,c)
   score+=1
  end
 end
 if (#coins==0) won=true
end

function _update()
 if (btn(0)) p.x-=2
 if (btn(1)) p.x+=2
 if (btn(2)) p.y-=2
 if (btn(3)) p.y+=2
 collect_all()
end

function _draw()
 cls(3)
 for c in all(coins) do spr(3,c.x,c.y) end
 spr(1,p.x,p.y)
 print(won and "you win!" or "score "..score,2,2,7)
end`}]};

/* ---------- Studio bosses ---------- */
const dark=c=>c===1||c===2;
const solidT=(H,t)=>!!(H.cart().flags[t]&1);
BOSS.spriteeditor={title:"Boss: Hero sprite sheet",learned:["Outline, colors and animation frames make a character"],cards:[
{t:"studio",tool:"sprite",opts:{sprite:60,color:1},say:"**Boss level!** No hints. Design a character with a 2-frame walk.",task:"Draw a character in **sprite 60** and a second walking frame in **sprite 61**. Each one needs:\n- at least **20** pixels and **3** colors\n- a dark outline (dark blue `1` or purple `2` on at least 70% of the edge)\n\nThe two frames should be the **same character** (at least half the pixels match) but **not identical**.",
 check:H=>{for(const n of [60,61]){if(H.filled(n)<20)return`Sprite ${n} needs at least 20 pixels.`;if(H.colors(n)<3)return`Sprite ${n} needs at least 3 colors.`;const e=H.edge(n);if(e.filter(dark).length<e.length*0.7)return`Sprite ${n}'s outline isn't dark enough. Use colour 1 or 2 around the edge.`}const a=H.pixels(60),b=H.pixels(61);const same=a.filter((c,i)=>c===b[i]).length;if(same===64)return"The two frames are identical. Move the legs or arms in sprite 61.";if(same<32)return"The frames look like different characters. Copy frame 1 and change only a few pixels.";return true},
 example:H=>{H.set(60,["01111110","1cccccc1","1cfccfc1","1cccccc1","1c8888c1","01111110","01100110","01100110"]);H.set(61,["01111110","1cccccc1","1cfccfc1","1cccccc1","1c8888c1","01111110","00111100","01100110"])},
 preview:`function _draw()
 cls(13)
 spr(60+flr(t()*4)%2,60,60)
 print("your walk cycle",34,80,7)
end`,previewRo:true}]};
BOSS.mapeditor={title:"Boss: Build a full level",learned:["A good screen has a floor, platforms at different heights, rewards and a goal"],cards:[
{t:"studio",tool:"map",opts:{x:96,y:0,tile:32},say:"**Boss level!** No hints. Design a whole screen.",task:"On the map screen starting at **x=96**, build a level with:\n- a floor: at least **12** solid tiles along the bottom row\n- at least **6** solid platform tiles in rows 5-12, on at least **2** different heights\n- at least **5** coins (tile 3)\n- a key (tile 10) **and** a door (tile 11)",
 check:H=>{let floor=0,coins=0,key=0,door=0;const rows=new Set();let plat=0;for(let y=0;y<16;y++)for(let x=96;x<112;x++){const t=H.mget(x,y);if(y===15&&solidT(H,t))floor++;if(y>=5&&y<=12&&solidT(H,t)){plat++;rows.add(y)}if(t===3)coins++;if(t===10)key++;if(t===11)door++}
  if(floor<12)return`The bottom row has ${floor} solid tiles. Make it at least 12.`;if(plat<6)return`I count ${plat} platform tiles in rows 5-12. Add at least 6.`;if(rows.size<2)return"Put platforms at 2 or more different heights.";if(coins<5)return`${coins} coins. Add at least 5.`;if(!key)return"Add a key (tile 10).";if(!door)return"Add a door (tile 11).";return true},
 example:H=>{const m=H.cart().map;const s=(x,y,t)=>m[y*128+x]=t;for(let x=96;x<112;x++)s(x,15,33);for(let x=99;x<103;x++)s(x,11,32);for(let x=105;x<109;x++)s(x,7,32);[[100,10],[101,10],[106,6],[107,6],[110,14]].forEach(([x,y])=>s(x,y,3));s(108,6,10);s(97,14,11)},
 preview:`function _draw()
 cls(12)
 map(96,0,0,0,16,16)
end`,previewRo:true}]};
BOSS.sfxeditor={title:"Boss: Victory jingle",learned:["Rising pitch + more than one instrument + a fade = a happy ending"],cards:[
{t:"studio",tool:"sfx",opts:{sfx:22,inst:0},say:"**Boss level!** No hints. Write the sound that plays when you win.",task:"Make **SFX 22** a victory jingle:\n- at least **6** notes\n- the **last** note at least 5 steps **higher** than the first\n- at least **2** different instruments\n- the last note fades out (effect **5**)\n- speed between **6** and **16**",
 check:H=>{const n=H.notes(22),s=H.sfx(22);if(n.length<6)return`SFX 22 has ${n.length} notes. Use at least 6.`;if(n[n.length-1].p<n[0].p+5)return"The last note should be at least 5 steps higher than the first: victory goes up!";if(new Set(n.map(q=>q.inst)).size<2)return"Use at least 2 different instruments.";if(n[n.length-1].fx!==5)return"Give the last note the fade out effect (5).";if(s.spd<6||s.spd>16)return`Speed is ${s.spd}. Make it between 6 and 16.`;return true},
 example:H=>{const n=Array.from({length:32},()=>[0,0,0,0]);[[24,0],[28,0],[31,0],[36,5],[40,5],[43,5]].forEach(([p,i],k)=>n[k*2]=[p,i,5,0]);n[10][3]=5;H.cart().sfx[22]={spd:10,ls:0,le:0,notes:n}},
 preview:`function _update()
 if (btnp(5)) sfx(22)
end
function _draw()
 cls(1)
 print("❎ to play your jingle",22,60,7)
end`,previewRo:true}]};
BOSS.patterns={title:"Boss: A two-part song",learned:["Patterns + loop flags make a song with sections"],cards:[
{t:"studio",tool:"music",opts:{pattern:10},say:"**Boss level!** No hints. Write a song in two parts.",task:"Use **patterns 10 and 11**:\n- each one plays at least **3** channels\n- pattern 10 has **Loop start**, pattern 11 has **Loop back**\n- pattern 11 is **different** from pattern 10 in at least one channel",
 check:H=>{const a=H.music(10),b=H.music(11);const on=m=>m.ch.filter(c=>c>=0).length;if(on(a)<3)return"Pattern 10 needs at least 3 channels on.";if(on(b)<3)return"Pattern 11 needs at least 3 channels on.";if(!(a.f&1))return"Turn on Loop start for pattern 10.";if(!(b.f&2))return"Turn on Loop back for pattern 11.";if(a.ch.join()===b.ch.join())return"Pattern 11 plays exactly the same sounds. Change at least one channel.";return true},
 example:H=>{H.cart().music[10]={f:1,ch:[8,9,10,-1]};H.cart().music[11]={f:2,ch:[5,9,10,-1]}}}]};

/* ---------- Wizard ---------- */
BOSS.memory={title:"Boss: Screen sorcery",learned:["Memory tricks change the whole screen at once"],cards:[
{t:"code",tag:"Review",say:"**Review:** loops + % + memory.",task:"Fill each screen row `y` with colour `y%16`, using `memset` (one call per row). Remember: one byte holds 2 pixels, so colour c is the byte `c*17`.",
 start:`cls()
`,check:a=>{if(!a.has(/memset\s*\(/))return"Use memset.";for(const [x,y] of [[5,1],[100,15],[3,16],[127,127],[64,40]])if(a.pget(x,y)!==y%16)return`Row ${y} should be colour ${y%16}.`;return true},
 hints:["Row y starts at 0x6000+y*64 and is 64 bytes long."],answer:`cls()
for y=0,127 do
 memset(0x6000+y*64,y%16*17,64)
end`},
{t:"boss",say:"**Boss level!** Three spells, all straight into memory.",goal:"- `invert()`: every screen colour c becomes 15-c (a whole byte b becomes 255-b)\n- `scroll_up(n)`: move the picture up `n` rows with `memcpy`\n- `store(v)` saves a number in user memory at `0x4300` with `poke2`; `fetch()` reads it back with `peek2`",
 start:`function invert()
end

function scroll_up(n)
end

function store(v)
end

function fetch()
end`,checks:[
 ["`invert` flips every colour",a=>{a.g("cls(7)");a.g("pset(5,5,8)");a.g("invert()");return (a.pget(0,0)===8&&a.pget(5,5)===7&&a.pget(127,127)===8)||"After cls(7) and invert(), white (7) should become 8 and the red pixel (8) should become 7."}],
 ["`scroll_up` moves the picture up",a=>{a.g("cls()");a.g("rectfill(0,20,127,29,9)");a.g("scroll_up(10)");return (a.pget(5,10)===9&&a.pget(5,19)===9&&a.pget(5,20)===0&&a.pget(5,9)===0)||"An orange band at rows 20-29 should be at rows 10-19 after scroll_up(10)."}],
 ["`store` and `fetch` remember a number",a=>{a.g("store(1234)");if(a.g("fetch()")!==1234)return"store(1234) then fetch() should give 1234.";if(a.g("peek2(0x4300)")!==1234)return"Store it at 0x4300.";a.g("store(30000)");return a.g("fetch()")===30000||"It should work for 30000 too."}]],
 answer:`function invert()
 for a=0x6000,0x7fff do
  poke(a,255-peek(a))
 end
end

function scroll_up(n)
 memcpy(0x6000,0x6000+n*64,(128-n)*64)
end

function store(v)
 poke2(0x4300,v)
end

function fetch()
 return peek2(0x4300)
end`}]};

/* ---------- Game-dev craft ---------- */
BOSS.procgen={title:"Boss: Juicy controller",learned:["Acceleration + coyote time is what makes a platformer feel good"],cards:[
{t:"code",tag:"Review",say:"**Review:** functions + choices. The most useful little helper in game feel.",task:"Write `approach(v,target,step)`: move `v` toward `target` by `step`, but never past it.",
 start:`function approach(v,target,step)
end`,check:a=>{for(const [v,t,s,w] of [[0,10,3,3],[9,10,3,10],[10,0,4,6],[1,0,4,0],[5,5,1,5]])if(a.g(`approach(${v},${t},${s})`)!==w)return`approach(${v},${t},${s}) should be ${w}.`;return true},
 answer:`function approach(v,target,step)
 if v<target then
  return min(v+step,target)
 end
 return max(v-step,target)
end`},
{t:"boss",say:"**Boss level!** Make the hero feel great to control.",goal:"Fill in the top of `_update`:\n1. `p.dx` approaches **2** (➡️), **-2** (⬅️) or **0** (nothing) by **0.5** a frame\n2. `coyote` is 6 while on the ground (`p.y>=100`); in the air it counts down to 0\n3. 🅾️ jumps (`p.dy=-4`, `coyote=0`) if `coyote>0`",
 start:`function approach(v,t,s) if v<t then return min(v+s,t) end return max(v-s,t) end

function _init()
 p={x=60,y=100,dx=0,dy=0}
 coyote=0
end

function _update()
 -- your code here

 p.x+=p.dx
 p.dy+=0.3
 p.y+=p.dy
 if (p.y>=100) p.y=100 p.dy=0
end

function _draw() cls(12) rectfill(0,108,127,127,3) spr(1,p.x,p.y) end`,checks:[
 ["➡️ speeds up smoothly to 2",a=>{a.sim(1,2);if(a.g("p.dx")!==0.5)return`After 1 frame of ➡️, dx should be 0.5. It's ${a.g("p.dx")}.`;a.sim(5,2);return a.g("p.dx")===2||"After a few frames it should top out at 2."}],
 ["Letting go slows down smoothly",a=>{a.sim(6,2);a.sim(1,0);if(a.g("p.dx")!==1.5)return"One frame after letting go, dx should drop from 2 to 1.5.";a.sim(5,0);return a.g("p.dx")===0||"Then it should come to a stop at 0."}],
 ["⬅️ goes the other way",a=>{a.sim(6,1);return a.g("p.dx")===-2||"Holding ⬅️ dx should reach -2."}],
 ["You can jump from the ground",a=>{a.sim(2);a.sim(1,16);return a.g("p.dy")<0||"🅾️ on the ground should jump."}],
 ["Coyote time: a late jump still works",a=>{a.sim(2);L(a,"p.y=70 p.dy=0 coyote=6");a.sim(3);a.sim(1,16);if(!(a.g("p.dy")<0))return"3 frames after leaving the ground, 🅾️ should still jump.";const b=a.rerun(a.src);b.sim(2);L(b,"p.y=20 p.dy=0 coyote=6");b.sim(7);b.sim(1,16);return b.g("p.dy")>0||"7 frames after leaving the ground it's too late: no jump."}]],
 answer:`function approach(v,t,s) if v<t then return min(v+s,t) end return max(v-s,t) end

function _init()
 p={x=60,y=100,dx=0,dy=0}
 coyote=0
end

function _update()
 local want=0
 if (btn(0)) want=-2
 if (btn(1)) want=2
 p.dx=approach(p.dx,want,0.5)
 if p.y>=100 then
  coyote=6
 else
  coyote=max(0,coyote-1)
 end
 if btnp(4) and coyote>0 then
  p.dy=-4
  coyote=0
 end

 p.x+=p.dx
 p.dy+=0.3
 p.y+=p.dy
 if (p.y>=100) p.y=100 p.dy=0
end

function _draw() cls(12) rectfill(0,108,127,127,3) spr(1,p.x,p.y) end`}]};

/* ---------- Genre kits 2 ---------- */
BOSS.racing={title:"Boss: Wave manager",learned:["Data-driven waves let you design a whole game in one table"],cards:[
{t:"code",tag:"Review",say:"**Review:** lists + loops. Top-down games draw far things first so near things overlap them.",task:"Write `sort_by_y(list)`: sort the list **in place** so smaller `y` comes first.",
 start:`function sort_by_y(list)
end`,check:a=>{const r=L(a,"local l={{y=50},{y=10},{y=30},{y=10},{y=-4}} sort_by_y(l) local o={} for e in all(l) do add(o,e.y) end return o");if(!r)return"Something went wrong.";const ys=[1,2,3,4,5].map(i=>r[i]);return ys.join()==="-4,10,10,30,50"||`Sorted it should be -4,10,10,30,50. Got ${ys.join()}.`},
 hints:["Insertion sort: for each item from the 2nd, swap it back while the one before has a bigger y."],answer:`function sort_by_y(list)
 for i=2,#list do
  local j=i
  while j>1 and list[j-1].y>list[j].y do
   list[j],list[j-1]=list[j-1],list[j]
   j-=1
  end
 end
end`},
{t:"boss",say:"**Boss level!** Run a whole game's waves from one table.",goal:"- `start_wave(i)`: set `wave=i` and fill `enemies` (a **new** list) with `waves[i].n` enemies `{x=rnd(120),y=0,hp=waves[i].hp}`\n- `update_waves()`: when `enemies` is empty, start the next wave; after the last wave, `won=true`",
 start:`waves={{n=3,hp=1},{n=5,hp=2},{n=2,hp=6}}

function start_wave(i)
end

function update_waves()
end`,checks:[
 ["`start_wave(1)` makes 3 enemies with 1 hp",a=>{const r=L(a,"start_wave(1) return {wave,#enemies,enemies[1] and enemies[1].hp}");return (r&&r[1]===1&&r[2]===3&&r[3]===1)||"start_wave(1) should set wave=1 and make 3 enemies with hp 1."}],
 ["Each wave replaces the old enemies",a=>L(a,"start_wave(1) start_wave(2) return #enemies")===5||"start_wave(2) should give exactly 5 enemies, not 3+5."],
 ["Clearing a wave starts the next",a=>{const r=L(a,"start_wave(1) enemies={} update_waves() return {wave,#enemies,enemies[1] and enemies[1].hp}");return (r[1]===2&&r[2]===5&&r[3]===2)||"With wave 1 cleared, update_waves() should start wave 2."}],
 ["Enemies still alive: no new wave",a=>{const r=L(a,"start_wave(1) update_waves() return {wave,#enemies}");return (r[1]===1&&r[2]===3)||"While enemies are alive, update_waves() should do nothing."}],
 ["Clearing the last wave wins",a=>L(a,"won=false start_wave(3) enemies={} update_waves() return won")===true||"After the last wave is cleared, won should be true."]],
 answer:`waves={{n=3,hp=1},{n=5,hp=2},{n=2,hp=6}}

function start_wave(i)
 wave=i
 enemies={}
 for k=1,waves[i].n do
  add(enemies,{x=rnd(120),y=0,hp=waves[i].hp})
 end
end

function update_waves()
 if (#enemies>0) return
 if wave<#waves then
  start_wave(wave+1)
 else
  won=true
 end
end`}]};

/* attach each boss after the last mission of the world containing its key mission */
for(const [key,b] of Object.entries(BOSS)){
 const w=WORLDS.find(w=>w.missions.some(m=>m.id===key));if(!w){console.error("boss anchor missing: "+key);continue}
 w.missions.push(Object.assign({id:"boss-"+key,boss:true,done:"Boss defeated! You beat it with no step-by-step help."},b));
}
})();
