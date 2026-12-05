/* Worlds 4-8 */
(function(){
const GAME=(upd,draw,init)=>`function _init()
${init||" x=64 y=64"}
end

function _update()
${upd}
end

function _draw()
${draw||" cls()\n spr(1,x,y)"}
end`;
// helper: watch a value over frames while holding buttons
const hold=(a,frames,mask,expr)=>{const v=[];for(let i=0;i<frames;i++){a.sim(1,mask);if(a.e.err)return null;v.push(a.g(expr))}return v};

WORLDS.push({name:"Loops",color:"#be1250",blurb:"Make the computer repeat things: rows, grids, countdowns.",missions:[
{id:"for",title:"Do it again!",learned:["for loops count for you","Use the counter i in your math","Count in steps, or backwards"],
 cards:[
 {t:"learn",say:"A **loop** repeats code so you don't have to type it 100 times.\n\n`for i=1,5 do` means: count i from 1 to 5, and run the inside each time.",code:`cls()
for i=1,5 do
 print("hello number "..i)
end`},
 {t:"learn",say:"The magic: **i changes every time**, so you can use it in your math to put things in different places.",code:`cls()
for i=0,9 do
 circfill(8+i*12,64,5,8+i%8)
end`,after:"When i is 0 the circle is at x=8. When i is 1, x=20. When i is 2, x=32… one line, ten circles."},
 {t:"predict",code:`for i=1,3 do
 print("hi")
end`,q:"How many times is `hi` printed?",opts:["3","1","4"],a:0,why:"i counts 1, 2, 3. That's three times around the loop."},
 {t:"code",task:"Use a `for` loop to draw **10 circles in a row** (any color, any size).",start:`cls()
`,check:a=>{if(!a.has(/\bfor\b/))return"Use a for loop, not 10 separate lines!";const n=a.count("circfill")+a.count("circ");if(n<10)return`I counted ${n} circles. Make the loop go 10 times: for i=1,10 do`;const xs=new Set(a.calls().filter(c=>c.f.startsWith("circ")).map(c=>c.a[0]+","+c.a[1]));if(xs.size<10)return"They're all drawn in the same spot! Use i in the x position, like `circfill(i*12,64,5,8)`";return true},
  hints:["`for i=1,10 do` ... `end`","Inside: `circfill(i*12,64,5,8)`"],answer:`cls()
for i=1,10 do
 circfill(i*12,64,5,8)
end`},
 {t:"learn",say:"Add a third number to count in **steps**. Use a minus step to count **backwards**.",code:`cls()
for x=0,120,8 do        -- 0, 8, 16, 24 ...
 line(x,0,x,127,1)
end
for i=5,1,-1 do         -- 5, 4, 3, 2, 1
 print(i,60,20+i*10,10)
end`},
 {t:"code",task:"Draw **vertical lines** at x = 0, 16, 32, 48 ... up to 112, using **one** for loop that counts by **16**.",start:`cls()
`,check:a=>{if(!a.has(/for[^\n]*,\s*16\s*do/))return"Count by 16: put `,16` at the end of the for line, like `for x=0,112,16 do`";const xs=new Set(a.calls("line").filter(c=>c.a[0]===c.a[2]).map(c=>c.a[0]));for(let x=0;x<=112;x+=16)if(!xs.has(x))return`There's no vertical line at x=${x}. A vertical line has the same x at both ends: line(x,0,x,127,color)`;return true},
  hints:["`for x=0,112,16 do`","Inside: `line(x,0,x,127,6)`"],answer:`cls()
for x=0,112,16 do
 line(x,0,x,127,6)
end`},
 {t:"uses",items:[
  {name:"Hearts for lives",text:"Draw one heart per life. Change lives and run it.",code:`lives=3
cls()
for i=1,lives do
 spr(6,i*10,4)
end`},
  {name:"Rainbow",text:"One stripe per color, 16 colors.",code:`cls()
for c=0,15 do
 rectfill(0,c*8,127,c*8+7,c)
end`},
  {name:"Countdown",text:"A timer that counts down from 3 using a backwards loop and the game clock.",code:`function _draw()
 cls()
 local n=3-flr(t())
 if n>0 then print(n,62,60,10) else print("go!",58,60,11) end
end`}]},
 {t:"pico",steps:["Type the rainbow code in PICO-8.","Change `c*8` to `c*4`. What happens?"],extra:"Draw a staircase: a loop where each step is a rectfill further right AND further down."}
 ]},
{id:"grid",title:"Loops inside loops",learned:["Put a loop inside a loop to make grids","The outer loop picks the row, the inner loop walks along it"],
 cards:[
 {t:"learn",say:"A loop inside a loop makes a **grid**. The outer loop picks the **row**, the inner loop walks **across**.",code:`cls()
for row=0,7 do
 for col=0,7 do
  if (row+col)%2==0 then
   rectfill(col*16,row*16,col*16+15,row*16+15,7)
  end
 end
end`},
 {t:"predict",code:`for y=1,2 do
 for x=1,3 do
  print("*")
 end
end`,q:"How many stars get printed?",opts:["6","5","3"],a:0,why:"2 rows × 3 across = 6. The inner loop runs fully for **each** turn of the outer loop."},
 {t:"code",task:"Fill the screen with a grid of dots: one `pset` every **8** pixels **across and down** (x and y both go 0, 8, 16 … 120). That's 16 × 16 = 256 dots.",start:`cls()
`,check:a=>{const pts=new Set(a.calls("pset").filter(c=>c.a[0]%8===0&&c.a[1]%8===0).map(c=>c.a[0]+","+c.a[1]));if(!a.has(/for[\s\S]*for/))return"Use two loops, one inside the other.";if(pts.size<256)return`I found ${pts.size} dots on the grid. There should be 256: x from 0 to 120 by 8, and y from 0 to 120 by 8.`;if(!a.called("pset",p=>p[2]>0))return"Your dots are black (color 0), so you can't see them. Give pset a color.";return true},
  hints:["`for y=0,120,8 do` with `for x=0,120,8 do` inside it.","Inside both: `pset(x,y,7)`"],answer:`cls()
for y=0,120,8 do
 for x=0,120,8 do
  pset(x,y,7)
 end
end`},
 {t:"uses",items:[
  {name:"Tiled floor",text:"Cover the screen with a sprite. (Later, the map does this for you.)",code:`cls()
for y=0,15 do
 for x=0,15 do
  spr(8,x*8,y*8)
 end
end`},
  {name:"Inventory slots",text:"A 4 × 2 grid of boxes, like a backpack screen.",code:`cls(1)
for row=0,1 do
 for col=0,3 do
  rect(16+col*24,40+row*24,36+col*24,60+row*24,6)
 end
end
spr(3,22,46) spr(10,46,46)`}]},
 {t:"pico",steps:["Type the checkerboard code in PICO-8.","Change the 16s to 8s for a smaller board."],extra:"Make every square a random color with `rnd(16)`."}
 ]},
{id:"while",title:"While, repeat and break",learned:["while repeats as long as something is true","repeat … until checks at the end","break escapes from a loop","Watch out for loops that never end"],
 cards:[
 {t:"learn",say:"`for` is for counting. `while` keeps going **as long as** something is true, when you don't know how many times it'll take.",code:`x=1
while x<100 do
 x*=2
end
print(x)`},
 {t:"predict",code:`x=1
while x<20 do
 x*=2
end
print(x)`,q:"What's printed?",opts:["32","16","20"],a:0,why:"1, 2, 4, 8, 16 (still less than 20, keep going), 32 (stop!)."},
 {t:"code",task:"Start with `n=1`. Use a `while` loop to keep **doubling** n until it's **bigger than 100**.",start:`n=1
`,check:a=>{if(!a.has(/\b(while|repeat)\b/))return"Use a while loop.";if(a.g("n")!==128)return`n ended at ${a.g("n")}. It should stop at the first number over 100 (that's 128).`;return true},
  hints:["`while n<=100 do` ... `end`","Inside: `n*=2`"],answer:`n=1
while n<=100 do
 n*=2
end`,alts:[{label:"With repeat … until",code:`n=1
repeat
 n*=2
until n>100`,note:"repeat runs first and checks at the end, so it always runs at least once."}]},
 {t:"learn",err:1,say:"Careful! If the question is **always** true, the loop never ends and the game freezes. Run this to see what PICO-8 Quest says:",code:`x=1
while x>0 do
 x+=1
end`,after:"In real PICO-8 the game just freezes (press ESC to escape). Also, never wait for a button with a while loop. The game loop in World 6 handles that."},
 {t:"learn",say:"`break` jumps out of a loop early. Here we look for the first number whose square is over 50:",code:`for i=1,100 do
 if i*i>50 then
  print("found it: "..i)
  break
 end
end`},
 {t:"pico",steps:["Type the doubling loop in PICO-8 and print n.","Try the forever loop on purpose, then press ESC to escape."],extra:"Use a while loop to find how many times you can halve 1000 before it's less than 1."}
 ]}
]});

WORLDS.push({name:"Your own commands",color:"#125359",blurb:"Functions: write a recipe once, use it anywhere.",missions:[
{id:"recipes",title:"Make a recipe",learned:["function … end saves a recipe","Call it by name with brackets","Parameters fill in the details"],
 cards:[
 {t:"learn",say:"A **function** is a recipe with a name. Write the steps once, then **call** it whenever you want.",code:`function draw_tree(x,y)
 rectfill(x-1,y,x+1,y+10,4)  -- trunk
 circfill(x,y,6,3)           -- leaves
end

cls(12)
draw_tree(30,80)
draw_tree(64,70)
draw_tree(100,85)`,after:"`x` and `y` are **parameters**: boxes that get filled in each time you call it. The first call fills x with 30, the next with 64…"},
 {t:"predict",code:`function hi()
 print("hi!",50,60,7)
end`,q:"What appears on screen when you run this?",opts:["Nothing!","hi!","An error"],a:0,why:"Writing a function only **saves** the recipe. Nothing happens until you call it with `hi()`."},
 {t:"code",task:"Write a function `face(x,y)` that draws a **yellow** (`10`) filled circle at x,y. Then **call it 3 times** at 3 different spots.",start:`cls()
`,check:a=>{if(!a.has(/function\s+face\s*\(/))return"Start with `function face(x,y)`";const c=a.calls("circfill").filter(p=>p.a[3]===10);const spots=new Set(c.map(p=>p.a[0]+","+p.a[1]));if(!c.length)return"Inside face, draw `circfill(x,y,8,10)`, then call face() below the function.";if(spots.size<3)return`I see ${spots.size} face${spots.size===1?"":"s"}. Call face 3 times with different numbers.`;return true},
  hints:["function face(x,y)\n circfill(x,y,8,10)\nend","Then: `face(30,60)` `face(64,60)` `face(98,60)`"],answer:`cls()
function face(x,y)
 circfill(x,y,8,10)
 pset(x-3,y-2,0) pset(x+3,y-2,0)
end
face(30,60)
face(64,60)
face(98,60)`},
 {t:"learn",say:"Why bother? Compare:",compare:[{label:"Without a function",code:`circfill(30,60,8,10)
pset(27,58,0) pset(33,58,0)
circfill(64,60,8,10)
pset(61,58,0) pset(67,58,0)
circfill(98,60,8,10)
pset(95,58,0) pset(101,58,0)`,note:"Want bigger eyes? Fix it in 6 places."},{label:"With a function",code:`function face(x,y)
 circfill(x,y,8,10)
 pset(x-3,y-2,0) pset(x+3,y-2,0)
end
face(30,60) face(64,60) face(98,60)`,note:"Fix it once, and every face changes."}]},
 {t:"pico",steps:["Type the draw_tree example in PICO-8.","Add a 4th tree. Then make the trees taller by changing one number in the function."],extra:"Write `draw_house(x,y)` and build a street of houses."}
 ]},
{id:"return",title:"Get an answer back",learned:["return hands a value back","Use a function's answer in math or ifs","Default values with or"],
 cards:[
 {t:"learn",say:"Some recipes give you something **back**. `return` hands back the answer, then stops the function.",code:`function area(w,h)
 return w*h
end

print(area(8,5))
big=area(10,10)
print(big)`},
 {t:"code",task:"Write a function `double(n)` that **returns** n times 2.",check:a=>{if(a.g("type(double)")!=="function")return"Make a function called double.";if(a.g("double(21)")!==42)return`double(21) gave ${a.g("double(21)")}. It should give 42. Did you use return?`;if(a.g("double(-3)")!==-6)return"It should work for any number: double(-3) should be -6.";return true},
  hints:["function double(n)\n return n*2\nend"],answer:`function double(n)
 return n*2
end`,alts:[{label:"Short-hand",code:`double=function(n) return n*2 end`,note:"A function is a value too, so you can store it in a box."}]},
 {t:"code",task:"Write `rndb(low,high)`: it returns a random **whole** number from low to high (both included). Games use this all the time!",check:a=>{if(a.g("type(rndb)")!=="function")return"Make a function called rndb.";const seen=new Set();for(let i=0;i<300;i++){const v=a.g("rndb(3,5)");if(typeof v!=="number")return"rndb should return a number.";if(v!==Math.floor(v))return"It returned "+v+". Use flr to make whole numbers.";if(v<3||v>5)return`rndb(3,5) gave ${v}. It must stay from 3 to 5.`;seen.add(v)}if(seen.size<3)return"It never gives "+[3,4,5].filter(x=>!seen.has(x)).join(" or ")+". How many numbers are there from low to high? (high-low+1)";return true},
  hints:["There are `high-low+1` possible numbers.","`return flr(rnd(high-low+1))+low`"],answer:`function rndb(low,high)
 return flr(rnd(high-low+1))+low
end`},
 {t:"learn",say:"Two bonus tricks: return **two** things at once, and give a parameter a **default** with `or`.",code:`function center()
 return 64,64
end
x,y=center()

function say(msg,col)
 col=col or 7     -- white unless told otherwise
 print(msg,col)
end
say("hello")
say("danger!",8)`},
 {t:"uses",say:"Helpers almost every PICO-8 game has:",items:[
  {name:"Center text",text:"Each letter is 4 pixels wide, so half the text is `#s*2` pixels.",code:`function print_c(s,y,c)
 print(s,64-#s*2,y,c)
end
cls()
print_c("game over",50,8)
print_c("press x",60,7)`},
  {name:"Distance",text:"How far apart are two things? (Pythagoras!)",code:`function dist(x1,y1,x2,y2)
 return sqrt((x2-x1)^2+(y2-y1)^2)
end
cls()
print(dist(0,0,30,40))`},
  {name:"Chance",text:"`chance(25)` is true 25% of the time.",code:`function chance(pct)
 return rnd(100)<pct
end
cls()
for i=1,10 do
 print(chance(25) and "hit!" or "miss")
end`}]},
 {t:"pico",steps:["Add rndb to a cart in PICO-8 and print `rndb(1,6)` a few times."],extra:"Write `clamp(x,lo,hi)` that does what mid does, using two ifs."}
 ]},
{id:"scope",title:"Local and global",learned:["Normal variables are global: seen everywhere","local variables live only inside their block","Use local for temporary scratch values"],
 cards:[
 {t:"learn",say:"Normal boxes are **global**: every part of your code can see them.\n\nPut `local` in front, and the box only exists **inside** the function (or loop, or if) where you made it.",code:`function make_noise()
 local volume=5
 print("inside: "..volume)
end
make_noise()
print("outside: "..tostr(volume))`},
 {t:"predict",code:`function f()
 local a=5
end
f()
print(a)`,q:"What's printed?",opts:["[nil]","5","an error"],a:0,why:"`a` was local to `f`, so outside it doesn't exist. PICO-8 prints empty boxes as **[nil]**."},
 {t:"fix",task:"`tick()` should add 1 to `count` each time. After 3 ticks it should print 3, but it prints 0. Fix it!",start:`count=0
function tick()
 local count=0
 count+=1
end
tick() tick() tick()
print(count)`,check:a=>a.g("count")===3?true:`count is ${a.g("count")}. The local line makes a brand-new count inside tick every time. What if you remove it?`,hints:["The `local count=0` line makes a different, temporary box."],answer:`count=0
function tick()
 count+=1
end
tick() tick() tick()
print(count)`,win:"Global for things the whole game needs (score, player). Local for scratch work inside one function."},
 {t:"pico",steps:["Type the make_noise example and run it in PICO-8."],extra:"Rule of thumb: if you only need it for a moment, make it local."}
 ]}
]});

WORLDS.push({name:"Game loop & buttons",color:"#1d2b53",blurb:"Make things move by themselves, and move them with the controller.",missions:[
{id:"loop",title:"The heartbeat",learned:["_init runs once at the start","_update and _draw run 30 times a second","Clear the screen each frame with cls"],
 cards:[
 {t:"learn",say:"A game is a **flipbook**. PICO-8 calls three special functions:",text:"- `_init()` runs **once**, at the start. Set things up here.\n- `_update()` runs **30 times a second**. Move things and read buttons here.\n- `_draw()` runs right after each update. Clear the screen and draw here.",code:GAME(" x+=1\n if (x>127) x=0",` cls()
 circfill(x,64,6,8)`," x=0")},
 {t:"learn",say:"Why `cls()`? Delete the `cls()` line and run it. Every old picture stays on the screen, so you get a smear!",code:GAME(" x+=1\n if (x>127) x=0",` cls()
 circfill(x,64,6,8)`," x=0")},
 {t:"predict",code:GAME(" n+=1"," cls()\n print(n)"," n=0"),q:"Which function runs only once?",opts:["_init","_update","_draw"],a:0,why:"_init sets things up once. Then _update and _draw take turns, 30 times a second, forever."},
 {t:"code",task:"Make the ball move **right 2 pixels every frame**, and when it goes past **127**, put it back at **0**.",start:GAME(" -- move the ball here",` cls()
 circfill(x,64,6,11)`," x=0"),
  check:a=>{if(a.g("type(_update)")!=="function")return"Keep the _update function!";const v=hold(a,90,0,"x");if(!v)return a.e.err.say;if(v[1]-v[0]!==2)return`The ball moved ${v[1]-v[0]} pixels in one frame. It should move 2: x+=2`;if(Math.max(...v)>130)return"The ball goes off the screen and never comes back. Add: if (x>127) x=0";if(!v.some((q,i)=>i&&q<v[i-1]))return"It never wraps around. Add: if (x>127) x=0";return true},
  hints:["In _update: `x+=2`","Then: `if (x>127) x=0`"],answer:GAME(" x+=2\n if (x>127) x=0",` cls()
 circfill(x,64,6,11)`," x=0"),alts:[{label:"Short-hand with %",code:GAME(" x=(x+2)%128",` cls()
 circfill(x,64,6,11)`," x=0"),note:"`%128` wraps any number back into 0–127 by itself."}]},
 {t:"learn",say:"`t()` tells you how many **seconds** the game has been running. Great for blinking and timers.",code:`function _draw()
 cls()
 print("time: "..flr(t()),40,40,7)
 if (t()%1<0.5) print("press ❎ to start",30,70,10)
end`},
 {t:"pico",steps:["In PICO-8, type the moving ball program.","Change `x+=1` to `x+=3`. Faster!","Try `_update60` instead of `_update`: the game runs at 60 frames a second."],extra:"Make the ball bounce back and forth instead of wrapping (hint: a speed variable that flips between 2 and -2)."}
 ]},
{id:"buttons",title:"Press start!",learned:["btn(b) is true while a button is held","btnp(b) is true only when it's first pressed","Buttons 0-5: left, right, up, down, O, X","mid keeps the player on screen"],
 cards:[
 {t:"learn",say:"Six buttons, numbered:",text:"- `0` ⬅️ left, `1` ➡️ right, `2` ⬆️ up, `3` ⬇️ down\n- `4` 🅾️ (keyboard **Z**), `5` ❎ (keyboard **X**)\n\n`btn(1)` asks \"is right being held?\"\n\nRun this, then move with the **arrow keys** (or the on-screen pad on a phone).",code:GAME(` if (btn(0)) x-=1
 if (btn(1)) x+=1
 if (btn(2)) y-=1
 if (btn(3)) y+=1`)},
 {t:"code",task:"Move the hero with **all four** arrows, **2** pixels per frame.",start:GAME(" -- your button code here"),
  check:a=>{const dirs=[[1,"x",-1,"left"],[2,"x",1,"right"],[4,"y",-1,"up"],[8,"y",1,"down"]];for(const [m,k,s,name] of dirs){const b=a.rerun(a.src);const k0=b.g(k);b.sim(5,m);if(b.e.err)return b.e.err.say;const moved=b.g(k)-k0;if(Math.sign(moved)!==s)return`Holding ${name} doesn't move the hero ${name}.`;if(Math.abs(moved)<8)return`Holding ${name} only moves ${Math.abs(moved)} pixels in 5 frames. Use 2 per frame (like x-=2).`}return true},
  hints:["Left: `if (btn(0)) x-=2`","Up is `btn(2)` and makes y **smaller**: `y-=2`"],answer:GAME(` if (btn(0)) x-=2
 if (btn(1)) x+=2
 if (btn(2)) y-=2
 if (btn(3)) y+=2`),alts:[{label:"Long-hand",code:GAME(` if btn(0) then
  x=x-2
 end
 if btn(1) then
  x=x+2
 end
 if btn(2) then
  y=y-2
 end
 if btn(3) then
  y=y+2
 end`)}]},
 {t:"predict",code:`if (btn(5)) jumps+=1`,q:"You hold ❎ for half a second (15 frames). How many jumps get counted?",opts:["15","1","0"],a:0,why:"`btn` is true **every frame** it's held. For one-time actions like jumping or shooting, use `btnp`."},
 {t:"code",task:"Count jumps the right way: add 1 to `jumps` only when ❎ (button `5`) is **first pressed**, not while held.",start:GAME(" -- count jumps here"," cls()\n print(\"jumps: \"..jumps,40,60,7)"," jumps=0"),
  check:a=>{a.sim(10,32);if(a.e.err)return a.e.err.say;if(a.g("jumps")===10)return"Holding the button counted every frame. Use btnp instead of btn.";if(a.g("jumps")!==1)return`Holding ❎ for 10 frames gave ${a.g("jumps")} jumps; it should be exactly 1.`;a.sim(2,0);a.sim(1,32);if(a.g("jumps")!==2)return"A second, separate press should count again.";return true},
  hints:["`if (btnp(5)) jumps+=1`"],answer:GAME(" if (btnp(5)) jumps+=1"," cls()\n print(\"jumps: \"..jumps,40,60,7)"," jumps=0")},
 {t:"code",task:"The hero can walk off the screen! Use `mid` so `x` always stays from `0` to `120`.",start:GAME(` if (btn(0)) x-=2
 if (btn(1)) x+=2
 -- keep x on screen here`),
  check:a=>{const l=hold(a,100,1,"x");if(!l)return a.e.err.say;if(l[99]!==0)return`Walking left, x ended at ${l[99]}. It should stop at 0.`;const b=a.rerun(a.src);const r=hold(b,100,2,"x");if(r[99]!==120)return`Walking right, x ended at ${r[99]}. It should stop at 120 (so the whole 8-pixel sprite stays on screen).`;return true},
  hints:["After moving: `x=mid(0,x,120)`"],answer:GAME(` if (btn(0)) x-=2
 if (btn(1)) x+=2
 x=mid(0,x,120)`),alts:[{label:"Long-hand",code:GAME(` if (btn(0)) x-=2
 if (btn(1)) x+=2
 if (x<0) x=0
 if (x>120) x=120`)}]},
 {t:"uses",items:[
  {name:"Menu cursor",text:"btnp moves one step per tap, perfect for menus. Use up/down and ❎.",code:`function _init()
 opts={"start","options","quit"} sel=1
end
function _update()
 if (btnp(2)) sel-=1
 if (btnp(3)) sel+=1
 sel=mid(1,sel,#opts)
end
function _draw()
 cls(1)
 for i=1,#opts do
  print((i==sel and "> " or "  ")..opts[i],44,40+i*10,i==sel and 10 or 6)
 end
end`},
  {name:"Two players",text:"Add a second number for player 2 (keys S F E D on a keyboard).",code:`function _init() a=30 b=90 end
function _update()
 if (btn(2,0)) a-=1
 if (btn(3,0)) a+=1
 if (btn(2,1)) b-=1
 if (btn(3,1)) b+=1
end
function _draw()
 cls()
 rectfill(4,a,7,a+16,12)
 rectfill(120,b,123,b+16,8)
end`},
  {name:"Hold to charge",text:"Hold ❎ to charge up, let go to fire. btn while held, then check when it's released.",code:`function _init() power=0 msg="" end
function _update()
 if btn(5) then power=min(power+1,30)
 elseif power>0 then msg="boom! power "..power power=0 end
end
function _draw()
 cls()
 rectfill(10,60,10+power*3,66,9)
 print(msg,10,80,7)
end`}]},
 {t:"pico",steps:["Type the 4-arrow movement in PICO-8, with `spr(1,x,y)` in _draw. (Draw something in sprite 1 first!)","Add `x=mid(0,x,120)` and `y=mid(0,y,120)`."],extra:"Make the hero move faster while 🅾️ (Z) is held."}
 ]}
]});

WORLDS.push({name:"Sprites & animation",color:"#ab5236",blurb:"Draw your art, flip it, animate it, recolor it.",missions:[
{id:"spr",title:"Draw your sprites",learned:["spr(n,x,y) draws sprite n","Sprites are 8×8 and color 0 is see-through","Flip sprites to face left or right"],
 cards:[
 {t:"learn",say:"**Sprites** are little 8×8 pictures, numbered 0 to 255. In real PICO-8 you draw them yourself in the **sprite editor**.\n\nHere, I've drawn a starter set for you:",sheet:true},
 {t:"learn",say:"`spr(number, x, y)` draws a sprite with its **top-left corner** at x,y. Black (color 0) is see-through, so sprites sit nicely on backgrounds.",code:`cls(12)
spr(1,40,60)   -- hero
spr(3,60,60)   -- coin
spr(5,80,60)   -- ghost
spr(16,20,52)  -- tree`},
 {t:"code",task:"Draw the **coin** (sprite `3`) at `60,60` and the **ghost** (sprite `5`) at `20,20`.",start:`cls()
`,check:a=>{if(!a.called("spr",p=>p[0]===3))return"Draw sprite 3 (the coin) with spr.";if(!a.called("spr",p=>p[0]===3&&p[1]===60&&p[2]===60))return"Put the coin at x=60, y=60.";if(!a.called("spr",p=>p[0]===5&&p[1]===20&&p[2]===20))return"Now the ghost: sprite 5 at 20,20.";return true},
  answer:`cls()
spr(3,60,60)
spr(5,20,20)`},
 {t:"learn",say:"Two more numbers make a sprite bigger (more sprites at once). Two **true/false** values flip it:\n\n`spr(n, x, y, w, h, flip_x, flip_y)`",code:`cls(12)
spr(1,30,60)                -- normal
spr(1,50,60,1,1,true)       -- facing the other way
spr(1,70,60,1,1,false,true) -- upside down`},
 {t:"code",task:"Make the hero **face the way it walks**: when you press **left**, draw it flipped. When you press **right**, draw it normal.",start:GAME(` if btn(0) then
  x-=1
  -- remember we face left
 end
 if btn(1) then
  x+=1
  -- remember we face right
 end`,` cls()
 spr(1,x,y) -- flip it here`," x=64 y=64 left=false"),
  check:a=>{a.sim(3,1);const last=()=>{const c=a.calls("spr").filter(c=>c.a[0]===1||c.a[0]===2);return c[c.length-1]};let s=last();if(!s)return"Draw the hero with spr(1,...)";if(!s.a[5])return"After pressing left, the hero should be flipped: `spr(1,x,y,1,1,left)` with left=true.";a.sim(3,2);s=last();if(s.a[5])return"After pressing right, the hero should face right again (not flipped).";a.sim(5,0);s=last();if(s.a[5])return"When you let go, keep facing the last way you walked.";return true},
  hints:["Inside the left part: `left=true`. Inside the right part: `left=false`.","In _draw: `spr(1,x,y,1,1,left)`"],answer:GAME(` if btn(0) then
  x-=1
  left=true
 end
 if btn(1) then
  x+=1
  left=false
 end`,` cls()
 spr(1,x,y,1,1,left)`," x=64 y=64 left=false"),alts:[{label:"Short-hand",code:GAME(` if (btn(0)) x-=1 left=true
 if (btn(1)) x+=1 left=false`,` cls()
 spr(1,x,y,1,1,left)`," x=64 y=64 left=false"),note:"A one-line if runs **everything** to the end of the line."}]},
 {t:"pico",steps:["Open the **sprite editor** (the 2nd tab, or Alt+Right).","Click sprite 1 and draw a character with the mouse. Pick colors at the right.","Back in the code editor: `cls() spr(1,60,60)` and run it!"],extra:"Draw a 4-frame walk cycle in sprites 1 to 4."}
 ]},
{id:"anim",title:"Make it move",learned:["Animation = showing different sprites over time","flr(t()*speed)%frames picks the frame","A tick counter gives more control"],
 cards:[
 {t:"learn",say:"Animation is a flipbook: show sprite 3, then 4, then 3, then 4… fast enough and the coin **spins**.",code:`function _draw()
 cls()
 f=flr(t()*4)%2   -- 0,1,0,1... four times a second
 spr(3+f,60,60)
end`,after:"`t()*4` counts up 4 per second. `flr` makes it whole. `%2` keeps it 0 or 1. So `3+f` is sprite 3 or 4."},
 {t:"predict",code:`f=flr(t()*2)%3`,q:"As time goes on, what values does f take?",opts:["0, 1, 2, 0, 1, 2 …","1, 2, 3, 1, 2, 3 …","0, 2, 4, 6 …"],a:0,why:"`%3` gives the remainder after dividing by 3, which is always 0, 1 or 2, then starts over.",run:false},
 {t:"code",task:"Animate the **slime**: switch between sprite `14` and sprite `15` every **10 frames**.",start:`function _init()
 tick=0
end
function _update()
 tick+=1
end
function _draw()
 cls()
 -- draw the slime at 60,60
end`,check:a=>{const seq=[];for(let i=0;i<60;i++){a.e.calls.length=0;a.sim(1,0);if(a.e.err)return a.e.err.say;const s=a.calls("spr").filter(c=>c.a[0]===14||c.a[0]===15);if(s.length)seq.push(s[0].a[0])}
   if(!seq.length)return"Draw the slime with spr(14,60,60) inside _draw.";if(!seq.includes(14)||!seq.includes(15))return"It never changes sprite. Use the tick to switch between 14 and 15.";let ch=0;for(let i=1;i<seq.length;i++)if(seq[i]!==seq[i-1])ch++;if(ch>9)return"It's switching too fast. It should change every 10 frames.";if(ch<4)return"It's switching too slowly. It should change every 10 frames.";return true},
  hints:["`flr(tick/10)` goes up by 1 every 10 frames.","`spr(14+flr(tick/10)%2,60,60)`"],answer:`function _init()
 tick=0
end
function _update()
 tick+=1
end
function _draw()
 cls()
 spr(14+flr(tick/10)%2,60,60)
end`,alts:[{label:"Using t()",code:`function _draw()
 cls()
 spr(14+flr(t()*3)%2,60,60)
end`,note:"30 frames = 1 second, so every 10 frames is 3 times a second."}]},
 {t:"learn",say:"Put it all together: walk animation **only while moving**, standing still otherwise, facing the right way. Use the arrow keys!",code:`function _init()
 x=60 y=60 left=false tick=0
end
function _update()
 moving=false
 if (btn(0)) x-=1 left=true moving=true
 if (btn(1)) x+=1 left=false moving=true
 if moving then tick+=1 else tick=0 end
end
function _draw()
 cls(12)
 rectfill(0,68,127,127,3)
 spr(1+flr(tick/4)%2,x,y,1,1,left)
end`},
 {t:"uses",items:[
  {name:"Bobbing pickup",text:"`sin` gives a smooth wave from -1 to 1. Multiply to make it bigger.",code:`function _draw()
 cls(1)
 spr(10,60,60+sin(t())*3)
end`},
  {name:"Hit flash",text:"Swap every color to white for a few frames when hurt.",code:`function _init() flash=0 end
function _update()
 if (btnp(5)) flash=6
 if (flash>0) flash-=1
end
function _draw()
 cls(1)
 if (flash>0) for c=1,15 do pal(c,7) end
 spr(5,60,60)
 pal()
 print("press ❎",48,90,6)
end`},
  {name:"Blinking star",text:"Only draw it on some frames.",code:`function _draw()
 cls(1)
 if (flr(t()*6)%2==0) spr(9,60,60)
end`}]},
 {t:"pico",steps:["In PICO-8's sprite editor, draw a 2-frame animation in sprites 1 and 2.","Use `spr(1+flr(t()*4)%2,60,60)` to animate it."],extra:"Make an explosion: 4 sprites that play once, then disappear."}
 ]},
{id:"pal",title:"Swap the colors",learned:["pal(a,b) draws color a as color b","pal() puts everything back","One sprite can become a whole team of colors"],
 cards:[
 {t:"learn",say:"`pal(a,b)` means \"whenever you'd draw color a, draw color b instead\". One sprite, lots of looks!",code:`cls(1)
spr(1,30,60)    -- normal: red hat (8)
pal(8,11)       -- red becomes green
spr(1,50,60)
pal(8,12)       -- red becomes blue
spr(1,70,60)
pal()           -- reset everything
spr(1,90,60)`},
 {t:"code",task:"Draw the hero normally at `40,60`. Then swap **red (8) → blue (12)** and draw a second hero at `80,60`. Then reset with `pal()`.",start:`cls()
`,check:a=>{const s=a.calls("spr").filter(c=>c.a[0]===1);if(s.length<2)return"Draw the hero (sprite 1) twice.";const h1=a.pget(42,60),h2=a.pget(82,60);if(!a.called("spr",p=>p[0]===1&&p[1]===40&&p[2]===60)||!a.called("spr",p=>p[0]===1&&p[1]===80&&p[2]===60))return"Put the heroes at 40,60 and 80,60.";if(h1!==8)return"The first hero's hat should still be red. Do the pal swap AFTER drawing it.";if(h2!==12)return"The second hero's hat should be blue. Use pal(8,12) before drawing it.";if(!a.has(/pal\s*\(\s*\)/))return"Finish with pal() to reset the colors.";return true},
  hints:["Order: spr, then pal(8,12), then spr, then pal()"],answer:`cls()
spr(1,40,60)
pal(8,12)
spr(1,80,60)
pal()`},
 {t:"pico",steps:["Draw an enemy in PICO-8, then use pal to make a red version and a green version."],extra:"Make a hero whose color changes with the power-up they picked up."}
 ]}
]});

WORLDS.push({name:"Tables",color:"#742f29",blurb:"Lists and records: keep a whole player, or 50 enemies, in one box.",missions:[
{id:"lists",title:"Lists",learned:["A list holds things in numbered slots, starting at 1","#list tells you how many","add and del put things in and take them out","for v in all(list) visits every item"],
 cards:[
 {t:"learn",say:"A **table** is a box full of boxes. The simplest kind is a **list**: numbered slots, starting at **1**.",code:`items={"sword","cloak","boots"}
print(items[1])    -- sword
print(items[3])    -- boots
print(#items)      -- 3: # means "how many?"`},
 {t:"predict",code:`t={10,20,30}
print(t[2])`,q:"What's printed?",opts:["20","10","2"],a:0,why:"Slot 2 holds 20. Lists start at 1 in Lua, not 0!"},
 {t:"learn",say:"`add` puts something on the end. `del` finds a thing and removes it.",code:`bag={}
add(bag,"apple")
add(bag,"map")
add(bag,"key")
del(bag,"map")
print(#bag)     -- 2
print(bag[2])   -- key (it moved down to fill the gap)`},
 {t:"code",task:"Start with an empty `bag={}`. **Add** `\"apple\"` and `\"map\"`, then **delete** `\"apple\"`. The bag should end up with just `\"map\"`.",start:`bag={}
`,check:a=>{if(!a.has(/add\s*\(/))return"Use add(bag, ...) to put things in.";if(!a.has(/del\s*\(/))return"Use del(bag, ...) to take the apple out.";const n=a.g("#bag");if(n!==1)return`The bag has ${n} things in it. It should have 1.`;if(a.g("bag[1]")!=="map")return`The bag holds "${a.g("bag[1]")}", but it should hold "map".`;return true},
  answer:`bag={}
add(bag,"apple")
add(bag,"map")
del(bag,"apple")`},
 {t:"learn",say:"`for v in all(list)` visits **every** item, one by one. It's the loop you'll use most in games.",code:`pets={"cat","dog","frog"}
for p in all(pets) do
 print("i love my "..p)
end`},
 {t:"code",task:"Print **every** pet in `pets` using a loop (not 4 separate prints!).",start:`pets={"cat","dog","frog","snail"}
`,check:a=>{if(!a.has(/\b(for|foreach)\b/))return"Use a loop.";for(const p of ["cat","dog","frog","snail"])if(!a.called("print",x=>String(x[0]).includes(p)))return`${p} wasn't printed.`;return true},
  hints:["`for p in all(pets) do print(p) end`"],answer:`pets={"cat","dog","frog","snail"}
for p in all(pets) do
 print(p)
end`,alts:[{label:"Counting loop",code:`pets={"cat","dog","frog","snail"}
for i=1,#pets do
 print(pets[i])
end`,note:"Same thing using the slot numbers."},{label:"foreach",code:`pets={"cat","dog","frog","snail"}
foreach(pets,print)`,note:"foreach calls a function for every item. Shortest!"}]},
 {t:"pico",steps:["Make an inventory list in PICO-8 and print it with a loop."],extra:"Use `rnd(list)` to pick a random item from it."}
 ]},
{id:"records",title:"Records",learned:["Tables can have named slots: player.x","Keep related things together","Tables are shared, not copied"],
 cards:[
 {t:"learn",say:"Tables can also have **named** slots. Perfect for keeping everything about one thing together.",code:`player={x=60,y=60,hp=3,name="pip"}
player.x+=10
cls()
spr(1,player.x,player.y)
print(player.name.." hp:"..player.hp,4,4,7)`},
 {t:"learn",say:"Compare:",compare:[{label:"Loose variables",code:`player_x=60
player_y=60
player_hp=3
enemy_x=20
enemy_y=40
enemy_hp=5`,note:"Gets messy fast."},{label:"Records",code:`player={x=60,y=60,hp=3}
enemy={x=20,y=40,hp=5}`,note:"Tidy, and every thing has the same shape."}]},
 {t:"code",task:"Make a table `coin` with `x=40`, `y=50` and `value=5`. Then draw sprite `3` at `coin.x, coin.y`.",start:`cls()
`,check:a=>{if(a.g("type(coin)")!=="table")return"Make coin a table: coin={...}";for(const [k,v] of [["x",40],["y",50],["value",5]])if(a.g("coin."+k)!==v)return`coin.${k} should be ${v}.`;if(!a.called("spr",p=>p[0]===3&&p[1]===40&&p[2]===50))return"Draw sprite 3 at coin.x, coin.y";if(!a.has(/coin\.x/))return"Use coin.x and coin.y in spr, not typed numbers.";return true},
  answer:`cls()
coin={x=40,y=50,value=5}
spr(3,coin.x,coin.y)`,alts:[{label:"Long-hand",code:`cls()
coin={}
coin.x=40
coin.y=50
coin.value=5
spr(3,coin.x,coin.y)`}]},
 {t:"predict",code:`a={x=1}
b=a
b.x=9
print(a.x)`,q:"What's printed?",opts:["9","1","an error"],a:0,why:"`b=a` doesn't copy the table: both names point to the **same** table. Change it through b, and a sees it too."},
 {t:"pico",steps:["In PICO-8, make a player table with x and y and move it with the arrow keys using player.x and player.y."],extra:"Add player.speed and use it in your movement."}
 ]},
{id:"many",title:"Lots of things",learned:["A list of records holds many enemies, coins or bullets","Make, update and draw them with loops","Delete things when they're done or off screen"],
 cards:[
 {t:"learn",say:"Here's the big one: a **list of records**. Each ghost is a record, all the ghosts live in one list. This is how games handle lots of things.",code:`function _init()
 ghosts={}
 for i=1,6 do
  add(ghosts,{x=rnd(120),y=rnd(120),dx=rnd(2)-1})
 end
end
function _update()
 for g in all(ghosts) do
  g.x+=g.dx
  if (g.x<0 or g.x>120) g.dx=-g.dx
 end
end
function _draw()
 cls(1)
 for g in all(ghosts) do spr(5,g.x,g.y) end
end`},
 {t:"code",task:"Make **5 coins** at random spots: use a loop to `add` 5 tables (each with `x` and `y`) to `coins`. Then draw every coin with sprite `3`.",start:`cls()
coins={}
`,check:a=>{const n=a.g("#coins");if(n!==5)return`coins has ${n} things in it; it should have 5.`;for(let i=1;i<=5;i++){if(typeof a.g(`coins[${i}].x`)!=="number"||typeof a.g(`coins[${i}].y`)!=="number")return`Coin ${i} needs an x and a y.`}if(a.count("spr",p=>p[0]===3)<5)return"Now draw them: loop through coins and spr(3,c.x,c.y).";if(!a.has(/\bfor\b/))return"Use loops!";return true},
  hints:["`for i=1,5 do add(coins,{x=rnd(120),y=rnd(120)}) end`","`for c in all(coins) do spr(3,c.x,c.y) end`"],answer:`cls()
coins={}
for i=1,5 do
 add(coins,{x=rnd(120),y=rnd(120)})
end
for c in all(coins) do
 spr(3,c.x,c.y)
end`},
 {t:"fix",task:"Raindrops fall forever, and the list grows and grows. **Delete** each drop when it falls below the screen (`y>128`). After a while, `rain` should be empty.",start:`function _init()
 rain={}
 for i=1,10 do
  add(rain,{x=rnd(128),y=rnd(64),dy=1+rnd(2)})
 end
end
function _update()
 for d in all(rain) do
  d.y+=d.dy
  -- delete d when it's below the screen
 end
end
function _draw()
 cls()
 for d in all(rain) do pset(d.x,d.y,12) end
end`,check:a=>{a.sim(200,0);if(a.e.err)return a.e.err.say;const n=a.g("#rain");return n===0?true:`After 200 frames there are still ${n} drops in the list. Use del(rain,d) when d.y>128.`},
  hints:["`if (d.y>128) del(rain,d)`"],answer:`function _init()
 rain={}
 for i=1,10 do
  add(rain,{x=rnd(128),y=rnd(64),dy=1+rnd(2)})
 end
end
function _update()
 for d in all(rain) do
  d.y+=d.dy
  if (d.y>128) del(rain,d)
 end
end
function _draw()
 cls()
 for d in all(rain) do pset(d.x,d.y,12) end
end`,win:"**Always delete things you're done with.** Otherwise the game slows down more and more."},
 {t:"uses",say:"The same pattern (list + make + update + draw) runs almost everything:",items:[
  {name:"Shooting",text:"Press ❎ to fire. Bullets fly up and get deleted off screen.",code:`function _init() p={x=60,y=110} bullets={} end
function _update()
 if (btn(0)) p.x-=2
 if (btn(1)) p.x+=2
 if (btnp(5)) add(bullets,{x=p.x+3,y=p.y})
 for b in all(bullets) do
  b.y-=4
  if (b.y<-8) del(bullets,b)
 end
end
function _draw()
 cls()
 spr(17,p.x,p.y)
 for b in all(bullets) do rectfill(b.x,b.y,b.x+1,b.y+3,10) end
end`},
  {name:"Fireworks",text:"Particles: tiny dots that fly out, fall and fade. Press ❎.",code:`function _init() parts={} end
function burst(x,y)
 for i=1,30 do
  local a=rnd()
  add(parts,{x=x,y=y,dx=cos(a)*rnd(2),dy=sin(a)*rnd(2),life=20+rnd(20)})
 end
end
function _update()
 if (btnp(5)) burst(rnd(100)+14,rnd(60)+20)
 for p in all(parts) do
  p.x+=p.dx p.y+=p.dy p.dy+=0.05 p.life-=1
  if (p.life<0) del(parts,p)
 end
end
function _draw()
 cls(1)
 for p in all(parts) do pset(p.x,p.y,p.life>15 and 10 or 8) end
 print("press ❎",48,4,6)
end`},
  {name:"Snow",text:"Endless snow: new flakes keep being added, old ones deleted.",code:`function _init() snow={} end
function _update()
 add(snow,{x=rnd(128),y=0,dy=0.5+rnd(1)})
 for s in all(snow) do
  s.y+=s.dy s.x+=sin(t()+s.dy)*0.3
  if (s.y>128) del(snow,s)
 end
end
function _draw()
 cls(1)
 for s in all(snow) do pset(s.x,s.y,7) end
 print(#snow.." flakes",4,4,6)
end`}]},
 {t:"pico",steps:["Type the ghosts example into PICO-8.","Change the number of ghosts to 20."],extra:"Add a coin list, and delete a coin when the hero touches it (you'll learn touching in the next world!)."}
 ]}
]});
})();
