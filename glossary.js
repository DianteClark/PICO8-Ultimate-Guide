/* Glossary + cheat sheet. n name, c category, s signature, d description, e example (runs in "Try it"), m mission that teaches it */
window.GLOSSARY=[
/* ---- Drawing ---- */
{n:"cls",c:"Drawing",s:"cls([col])",d:"Clears the whole screen to one colour (black if you leave it out). Usually the first line of `_draw`.",e:`cls(1)
print("the screen is dark blue",16,60,7)`,m:"colors"},
{n:"pset / pget",c:"Drawing",s:"pset(x,y,[col])  pget(x,y)",d:"`pset` colours one pixel. `pget` tells you the colour of a pixel already on screen.",e:`cls()
for i=1,200 do pset(rnd(128),rnd(128),rnd({6,7,12})) end
print("colour at 0,0: "..pget(0,0),20,60,7)`,m:"where"},
{n:"line",c:"Drawing",s:"line(x0,y0,x1,y1,[col])",d:"Draws a straight line between two points.",e:`cls()
for i=0,127,8 do line(0,i,i,127,12) end`,m:"shapes"},
{n:"rect / rectfill",c:"Drawing",s:"rect(x0,y0,x1,y1,[col])  rectfill(...)",d:"A rectangle outline, or a filled one. You give two **corners**, not a width and height.",e:`cls()
rect(10,10,60,40,8)
rectfill(70,10,117,40,12)`,m:"shapes"},
{n:"circ / circfill",c:"Drawing",s:"circ(x,y,r,[col])  circfill(...)",d:"A circle outline or a filled circle. x,y is the centre, r is the radius.",e:`cls(1)
circfill(64,64,20,10)
circ(64,64,30,9)`,m:"shapes"},
{n:"oval / ovalfill",c:"Drawing",s:"oval(x0,y0,x1,y1,[col])",d:"An oval that fits inside the box between the two corners.",e:`cls()
ovalfill(20,40,108,88,11)`,m:"shapes"},
{n:"rrect / rrectfill",c:"Drawing",s:"rrect(x,y,w,h,r,[col])",d:"A rectangle with rounded corners, given by position, width, height and corner radius. Great for dialogue boxes and buttons.",e:`cls(1)
rrectfill(14,40,100,40,8,7)
print("hello!",50,58,0)`,m:"hud"},
{n:"color",c:"Drawing",s:"color(col)",d:"Sets the default pen colour for drawing commands that leave the colour out.",e:`cls()
color(14)
circ(64,64,20)
print("pink pen",48,100)`,m:"colors"},
{n:"camera",c:"Drawing",s:"camera([x,y])",d:"Shifts everything you draw afterwards by -x,-y. Use it to scroll a level; call `camera()` to reset before drawing the HUD.",e:`function _draw()
 cls()
 camera(t()*20%64,0)
 map(0,0,0,0,32,16)
 camera()
 print("hud stays put",4,4,7)
end`,m:"camera"},
{n:"clip",c:"Drawing",s:"clip([x,y,w,h])",d:"Only lets drawing happen inside a box. `clip()` turns it off. Good for windows and split screens.",e:`cls()
clip(32,32,64,64)
for i=0,127,4 do line(0,i,127,127-i,i%16) end
clip()`,m:"hud"},
{n:"fillp",c:"Drawing",s:"fillp([pattern])",d:"Draws shapes with a 4 × 4 pattern instead of a solid colour. Add `.1` to make the pattern's gaps see-through.",e:`cls(1)
fillp(0b0101101001011010)
circfill(64,64,30,0x8c)
fillp()`,m:"fillpatterns"},
{n:"pal",c:"Drawing",s:"pal([c0,c1,[p]])",d:"Swaps one colour for another. `pal(c0,c1)` affects what you draw next; `pal(c0,c1,1)` changes the whole screen at the end of the frame. `pal()` resets.",e:`function _draw()
 cls()
 pal(12,8)
 spr(1,40,60)
 pal()
 spr(1,80,60)
end`,m:"pal"},
{n:"palt",c:"Drawing",s:"palt([col,t])",d:"Chooses which colours are see-through in sprites. Colour 0 (black) is see-through by default.",e:`function _draw()
 cls(12)
 palt(0,false)
 spr(1,40,60)
 palt()
 spr(1,80,60)
end`,m:"pal"},
{n:"tline",c:"Drawing",s:"tline(x0,y0,x1,y1,mx,my,[mdx,mdy])",d:"Draws a line of pixels taken from the map, for floors in 3D, rotation and warping effects.",e:`function _draw()
 cls()
 for y=0,127 do
  tline(0,y,127,y,t()+y/64,y/64,1/64,0)
 end
end`,m:"tline"},
/* ---- Text ---- */
{n:"print",c:"Text",s:"print(str,[x,y,[col]])",d:"Writes text. Without x,y it prints under the last line, like a terminal. The short-hand `?` works too.",e:`cls()
print("hello",10,10,8)
print("world",10,20,12)
?"short-hand print"`,m:"hello"},
{n:"..",c:"Text",s:"a..b",d:"Joins two strings (or a string and a number) into one.",e:`score=42
cls()
print("score: "..score,40,60,7)`,m:"types"},
{n:"#",c:"Text",s:"#thing",d:"The length of a string or the number of items in a list.",e:`cls()
print(#"pico-8")
print(#{"a","b","c"})`,m:"lists"},
{n:"sub",c:"Text",s:"sub(str,from,[to])",d:"Cuts a piece out of a string. Characters are counted from 1. Used for typewriter text.",e:`function _draw()
 cls()
 local s="it's dangerous to go alone"
 print(sub(s,1,t()*15),4,60,7)
end`,m:"dialogue"},
{n:"split",c:"Text",s:"split(str,[sep])",d:"Breaks a string into a list. Number-looking pieces become numbers. Saves tokens when storing lots of data.",e:`nums=split("4,8,15,16,23,42")
cls()
print(nums[6]+1)`,m:"tokens"},
{n:"tostr / tonum",c:"Text",s:"tostr(v)  tonum(str)",d:"Turns a value into text, or text into a number.",e:`cls()
print(tonum("12")+1)
print(tostr(true).."!")`,m:"types"},
{n:"chr / ord",c:"Text",s:"chr(n)  ord(str,[i])",d:"Turns a character code into a character and back.",e:`cls()
print(ord("a"))
print(chr(104)..chr(105))`,m:"textcodes"},
{n:"P8SCII codes",c:"Text",s:"\\^w  \\^t  \\f8",d:"Special codes inside a string change how print looks: `\\^w` wide, `\\^t` tall, `\\f` + colour changes colour.",m:"textcodes"},
/* ---- Sprites & map ---- */
{n:"spr",c:"Sprites & map",s:"spr(n,x,y,[w,h],[flip_x],[flip_y])",d:"Draws sprite n. w,h draw a bigger block of sprites; the flips mirror it.",e:`cls(12)
spr(1,20,60)
spr(1,40,60,1,1,true)
spr(16,70,52,1,2)`,m:"spr"},
{n:"sspr",c:"Sprites & map",s:"sspr(sx,sy,sw,sh,dx,dy,[dw,dh])",d:"Draws any rectangle of the sprite sheet, stretched to any size. Zoom effects and big bosses.",e:`function _draw()
 cls()
 local s=16+sin(t()/2)*12
 sspr(8,0,8,8,64-s,64-s,s*2,s*2)
end`,m:"bigsprites"},
{n:"sget / sset",c:"Sprites & map",s:"sget(x,y)  sset(x,y,[col])",d:"Read or change one pixel of the sprite sheet itself.",e:`for i=0,7 do sset(8+i,i,8) end
cls()
spr(1,60,60)`,m:"memory"},
{n:"map",c:"Sprites & map",s:"map(cx,cy,sx,sy,cw,ch,[layers])",d:"Draws part of the map: from tile cx,cy, at screen sx,sy, cw tiles wide and ch tall.",e:`cls()
map(0,0,0,0,16,16)`,m:"map"},
{n:"mget / mset",c:"Sprites & map",s:"mget(x,y)  mset(x,y,n)",d:"Read which tile is at map cell x,y, or change it. Cells are 8 pixels, so divide pixels by 8.",e:`mset(3,3,3)
cls()
map(0,0,0,0,16,16)
print("tile at 0,0: "..mget(0,0),4,120,7)`,m:"walls"},
{n:"fget / fset",c:"Sprites & map",s:"fget(n,[f])  fset(n,[f],v)",d:"Sprite flags: 8 on/off switches per sprite. Flag 0 usually means solid.",e:`cls()
print("brick solid? "..tostr(fget(7,0)))
print("coin solid? "..tostr(fget(3,0)))`,m:"walls"},
/* ---- Input ---- */
{n:"btn",c:"Input",s:"btn([b],[player])",d:"True while a button is **held**. 0 ⬅️ 1 ➡️ 2 ⬆️ 3 ⬇️ 4 🅾️ 5 ❎.",e:`x=60
function _update()
 if (btn(0)) x-=2
 if (btn(1)) x+=2
end
function _draw() cls() spr(1,x,60) end`,m:"buttons"},
{n:"btnp",c:"Input",s:"btnp([b],[player])",d:"True only on the frame a button is **pressed** (and repeats if held). Use for jumping, menus and shooting single shots.",e:`n=0
function _update() if (btnp(5)) n+=1 end
function _draw() cls() print("❎ pressed "..n.." times",20,60,7) end`,m:"buttons"},
{n:"mouse",c:"Input",s:"poke(0x5f2d,1)  stat(32) stat(33) stat(34)",d:"Turn the mouse on, then read x, y and buttons with stat.",e:`poke(0x5f2d,1)
function _draw()
 cls()
 circfill(stat(32),stat(33),3,stat(34)>0 and 8 or 7)
end`,m:"devkit"},
/* ---- Sound ---- */
{n:"sfx",c:"Sound",s:"sfx(n,[channel],[offset],[length])",d:"Plays sound effect n. `sfx(-1)` stops sounds.",e:`function _update() if (btnp(5)) sfx(1) end
function _draw() cls() print("❎ for a coin sound",24,60,7) end`,m:"sfxeditor"},
{n:"music",c:"Sound",s:"music(n,[fade_ms],[channel_mask])",d:"Starts the song at pattern n. `music(-1)` stops. The mask reserves channels so sound effects don't cut the music.",e:`music(0)
function _draw() cls() print("music playing",36,60,7) end`,m:"songs"},
/* ---- Math ---- */
{n:"rnd",c:"Math",s:"rnd([x])  rnd(table)",d:"A random number from 0 up to (not including) x. Give it a list to pick a random item.",e:`cls()
print(rnd(10))
print(flr(rnd(6))+1)
print(rnd({"red","green","blue"}))`,m:"math"},
{n:"srand",c:"Math",s:"srand(seed)",d:"Sets the random seed: the same seed gives the same random numbers every time. Used for procedural levels.",e:`srand(7)
cls()
print(rnd(100))
srand(7)
print(rnd(100))`,m:"procgen"},
{n:"flr / ceil",c:"Math",s:"flr(x)  ceil(x)",d:"Round down or up to a whole number.",e:`cls()
print(flr(3.7))
print(ceil(3.2))`,m:"math"},
{n:"abs / sgn",c:"Math",s:"abs(x)  sgn(x)",d:"`abs` removes the minus sign. `sgn` gives -1 or 1 depending on direction.",e:`cls()
print(abs(-5))
print(sgn(-12))`,m:"math"},
{n:"min / max / mid",c:"Math",s:"min(a,b)  max(a,b)  mid(a,b,c)",d:"Smallest, biggest, and the middle one. `mid(0,x,120)` keeps x on screen.",e:`cls()
print(mid(0,150,120))
print(max(3,9))`,m:"math"},
{n:"sqrt",c:"Math",s:"sqrt(x)",d:"Square root. With dx,dy it gives distance: `sqrt(dx*dx+dy*dy)`.",e:`cls()
print(sqrt(3*3+4*4))`,m:"ai"},
{n:"sin / cos",c:"Math",s:"sin(t)  cos(t)",d:"Waves! In PICO-8 one full turn is 1 (not 360). sin is upside down compared to maths class, so it matches the screen.",e:`function _draw()
 cls()
 for i=0,127 do pset(i,64+sin(i/64+t())*30,12) end
end`,m:"velocity"},
{n:"atan2",c:"Math",s:"atan2(dx,dy)",d:"The angle (0 to 1) pointing along dx,dy. Aim enemies and bullets at the player.",e:`function _draw()
 cls()
 local a=atan2(cos(t()/4)*40,sin(t()/4)*40)
 line(64,64,64+cos(a)*30,64+sin(a)*30,8)
end`,m:"ai"},
{n:"\\ and %",c:"Math",s:"a\\b  a%b",d:"`\\` divides and drops the remainder. `%` gives only the remainder. Pixels to tiles: `x\\8`. Wrap around: `i%4`.",e:`cls()
print(17\\5)
print(17%5)`,m:"math"},
{n:"+= and friends",c:"Math",s:"x+=1  x-=1  x*=2  x/=2  s..=\"!\"",d:"Short-hand for `x=x+1` and so on.",e:`x=5
x+=3
x*=2
cls()
print(x)`,m:"vars"},
{n:"band / bor / shl",c:"Math",s:"band(a,b)  bor(a,b)  shl(a,n)",d:"Bit operations: pack several on/off switches into one number. Also written `&`, `|`, `<<`.",e:`flags=0
flags=bor(flags,4)
cls()
print(band(flags,4)>0)`,m:"memory"},
/* ---- Tables ---- */
{n:"table { }",c:"Tables",s:"t={}  t={1,2,3}  t={x=10,y=20}",d:"PICO-8's only data structure. A **list** keeps things in order; a **record** names its parts.",e:`hero={x=60,y=60,hp=3}
cls()
print("hp "..hero.hp)`,m:"records"},
{n:"add / del / deli",c:"Tables",s:"add(t,v)  del(t,v)  deli(t,[i])",d:"Add to the end of a list, remove a value, or remove by position.",e:`l={}
add(l,"apple") add(l,"pear") add(l,"fig")
del(l,"pear")
cls()
print(#l.." items")`,m:"lists"},
{n:"all / foreach",c:"Tables",s:"for v in all(t) do ... end",d:"Loop over every item in a list. Safe to `del` while looping.",e:`l={8,9,10,11,12}
cls()
for c in all(l) do circfill(rnd(128),rnd(128),6,c) end`,m:"many"},
{n:"pairs",c:"Tables",s:"for k,v in pairs(t) do ... end",d:"Loop over every key and value, including named ones.",e:`stats={hp=10,atk=3,def=2}
cls()
for k,v in pairs(stats) do print(k..": "..v) end`,m:"records"},
{n:"count",c:"Tables",s:"count(t,[v])",d:"How many items (or how many equal to v).",e:`cls()
print(count({1,2,2,3,2},2))`,m:"lists"},
/* ---- Code & Lua ---- */
{n:"variable",c:"Code & Lua",s:"name=value",d:"A named box holding a value. `local` makes it only exist inside its function or block.",e:`score=0
score+=10
cls()
print(score)`,m:"vars"},
{n:"if / elseif / else",c:"Code & Lua",s:"if cond then ... elseif ... else ... end",d:"Runs code only when something is true. The one-line `if (cond) action` needs brackets.",e:`hp=2
cls()
if hp>5 then print("fine") elseif hp>0 then print("hurt!") else print("ko") end`,m:"if"},
{n:"and / or / not",c:"Code & Lua",s:"a and b   a or b   not a",d:"Combine true/false. `c and x or y` picks x or y in one line.",e:`hp=3
cls()
print(hp>0 and "alive" or "dead")`,m:"andor"},
{n:"for",c:"Code & Lua",s:"for i=a,b,[step] do ... end",d:"Repeat with a counter.",e:`cls()
for i=0,15 do rectfill(i*8,0,i*8+7,127,i) end`,m:"for"},
{n:"while / repeat",c:"Code & Lua",s:"while cond do ... end   repeat ... until cond",d:"Repeat while something is true (or until it becomes true).",e:`n=1
while n<100 do n*=2 end
cls()
print(n)`,m:"while"},
{n:"function",c:"Code & Lua",s:"function name(args) ... end",d:"Your own command. Give it inputs; `return` sends an answer back.",e:`function double(n) return n*2 end
cls()
print(double(21))`,m:"recipes"},
{n:"local",c:"Code & Lua",s:"local name=value",d:"A variable that only exists inside its function or block. Keeps code tidy and fast.",e:`x=1
function f() local x=99 return x end
cls()
print(f().." "..x)`,m:"scope"},
{n:"nil",c:"Code & Lua",s:"nil",d:"Means nothing is there. Using a nil variable in maths is the most common error.",e:`cls()
print(nothing_here)`,m:"types"},
{n:"coroutine",c:"Code & Lua",s:"cocreate(f)  coresume(c)  yield()  costatus(c)",d:"A function that can pause with `yield()` and continue next frame. Perfect for cutscenes and scripted events.",e:`c=cocreate(function()
 for i=1,3 do msg="step "..i yield() for j=1,30 do yield() end end
 msg="done!"
end)
function _update() if (costatus(c)!="dead") coresume(c) end
function _draw() cls() print(msg or "",50,60,7) end`,m:"coroutines"},
{n:"metatable / class",c:"Code & Lua",s:"setmetatable(t,{__index=cls})",d:"Lets many objects share functions, like classes in other languages.",e:`enemy={}
enemy.__index=enemy
function enemy.new(x) return setmetatable({x=x},enemy) end
function enemy:speak() return "i'm at "..self.x end
cls()
print(enemy.new(40):speak())`,m:"classes"},
{n:"comment",c:"Code & Lua",s:"-- comment   --[[ long ]]",d:"Notes for humans. PICO-8 ignores them, and they don't cost tokens.",e:`-- this line does nothing
cls()
print("comments are free")`,m:"hello"},
/* ---- Game loop ---- */
{n:"_init",c:"Game loop",s:"function _init() ... end",d:"Runs once when the game starts. Set up variables here.",e:`function _init() msg="ready!" end
function _draw() cls() print(msg,52,60,7) end`,m:"loop"},
{n:"_update / _update60",c:"Game loop",s:"function _update() ... end",d:"Runs 30 times a second (or 60 with `_update60`). Move things and check buttons here.",e:`x=0
function _update60() x=(x+1)%128 end
function _draw() cls() spr(17,x,60) end`,m:"loop"},
{n:"_draw",c:"Game loop",s:"function _draw() ... end",d:"Runs after every update. Only draw here; don't change the game.",e:`function _draw()
 cls()
 circfill(64,64,10+sin(t())*5,8)
end`,m:"loop"},
{n:"t() / time()",c:"Game loop",s:"t()",d:"Seconds since the game started. Handy for animation.",e:`function _draw()
 cls()
 print(flr(t()).." seconds",44,60,7)
end`,m:"anim"},
{n:"stat",c:"Game loop",s:"stat(n)",d:"Asks PICO-8 for information: `stat(1)` CPU used, `stat(7)` frame rate, `stat(32)` mouse x, and more.",e:`function _draw()
 cls()
 print("cpu "..flr(stat(1)*100).."%",40,60,7)
end`,m:"performance"},
{n:"menuitem",c:"Game loop",s:"menuitem(i,label,func)",d:"Adds your own option to the pause menu (Enter / P).",e:`menuitem(1,"restart",function() n=0 end)
n=0
function _update() n+=1 end
function _draw() cls() print(n,60,60,7) end`,m:"devkit"},
{n:"cartdata / dget / dset",c:"Game loop",s:"cartdata(id)  dset(i,v)  dget(i)",d:"Saves up to 64 numbers that survive turning PICO-8 off. High scores and save files.",e:`cartdata("glossary_demo")
dset(0,dget(0)+1)
cls()
print("run "..dget(0).." times")`,m:"save"},
{n:"load",c:"Game loop",s:"load(filename,[breadcrumb],[param])",d:"Starts another cartridge. Big games split into several carts.",m:"multicart"},
/* ---- Memory ---- */
{n:"peek / poke",c:"Memory",s:"peek(addr)  poke(addr,v)",d:"Read or write one byte of PICO-8's memory. Short-hand: `@addr`.",e:`cls(8)
poke(0x6000,0x77)
print(peek(0x6000))`,m:"memory"},
{n:"peek2 / poke2 / peek4 / poke4",c:"Memory",s:"peek2(addr)  poke4(addr,v)",d:"Read or write 2 or 4 bytes at once.",e:`poke2(0x4300,1234)
cls()
print(peek2(0x4300))`,m:"memory"},
{n:"memcpy / memset",c:"Memory",s:"memcpy(dest,src,len)  memset(dest,val,len)",d:"Copy a block of memory, or fill it with one value. Very fast screen effects.",e:`cls()
memset(0x6000,0x88,64*32)
memcpy(0x6000+64*64,0x6000,64*16)`,m:"memory"},
{n:"memory map",c:"Memory",s:"0x0000 sprites  0x2000 map  0x3100 music  0x3200 sfx  0x4300 free  0x5f00 draw state  0x6000 screen",d:"Where everything lives. The screen is 128 rows of 64 bytes, two pixels per byte.",m:"memory"},
{n:"token",c:"Memory",s:"8192 tokens",d:"PICO-8's code size limit. Each name, number, operator and bracket pair is a token. Comments and `local` are free-ish.",m:"tokens"},
/* ---- Game-dev ideas ---- */
{n:"velocity",c:"Game-dev ideas",s:"x+=dx  y+=dy",d:"Speed stored in variables. Change the speed (acceleration, gravity) instead of the position, and movement feels smooth.",e:`x,dx=0,0
function _update() dx+=0.05 x+=dx if (x>128) x,dx=0,0 end
function _draw() cls() spr(17,x,60) end`,m:"velocity"},
{n:"gravity",c:"Game-dev ideas",s:"dy+=0.3",d:"Add a little to the vertical speed every frame so things fall faster and faster.",e:`y,dy=0,0
function _update() dy+=0.3 y+=dy if (y>110) y,dy=110,-dy*0.7 end
function _draw() cls() circfill(64,y+4,4,8) end`,m:"jump"},
{n:"hitbox / AABB",c:"Game-dev ideas",s:"a.x<b.x+b.w and b.x<a.x+a.w and ...",d:"Two boxes overlap when they overlap on x **and** on y. The standard collision test.",m:"touch"},
{n:"state machine",c:"Game-dev ideas",s:"state=\"title\"",d:"A variable saying what the game (or an enemy) is doing now, with different code for each state.",m:"fsm"},
{n:"game state",c:"Game-dev ideas",s:"title → play → over",d:"Screens of a game: title, playing, paused, game over. One state variable decides which update and draw code runs.",m:"states"},
{n:"particles",c:"Game-dev ideas",s:"add(parts,{x,y,dx,dy,life})",d:"Lots of tiny dots with their own speed and life. Explosions, dust, sparkles.",e:`parts={}
function _update()
 add(parts,{x=64,y=64,dx=rnd(2)-1,dy=rnd(2)-1,l=40})
 for p in all(parts) do p.x+=p.dx p.y+=p.dy p.l-=1 if (p.l<0) del(parts,p) end
end
function _draw() cls() for p in all(parts) do pset(p.x,p.y,p.l>20 and 10 or 9) end end`,m:"juice"},
{n:"screen shake",c:"Game-dev ideas",s:"camera(rnd(s)-s/2,rnd(s)-s/2)",d:"Shift the camera randomly for a few frames when something big happens.",m:"juice"},
{n:"juice",c:"Game-dev ideas",s:"",d:"Extra feedback that makes actions feel good: shake, particles, flashes, sounds, squash and stretch.",m:"juice"},
{n:"tile flags",c:"Game-dev ideas",s:"fget(mget(x\\8,y\\8),0)",d:"Mark tiles as solid (or deadly, or climbable) with sprite flags, then ask the map.",m:"walls"},
{n:"dead zone",c:"Game-dev ideas",s:"if (p.x>cam+80) cam=p.x-80",d:"A box where the player can move without the camera following. Feels calmer than a locked camera.",m:"camera2"},
{n:"lerp",c:"Game-dev ideas",s:"a+(b-a)*t",d:"The point t of the way from a to b. Smooth cameras: `cam+=(target-cam)*0.1`.",m:"easing"},
{n:"easing",c:"Game-dev ideas",s:"1-(1-t)^2",d:"Curves that make motion speed up or slow down naturally instead of moving at one speed.",m:"easing"},
{n:"tween",c:"Game-dev ideas",s:"start, duration, ease",d:"Moving a value from A to B over a set time, worked out each frame from the start time.",m:"easing"},
{n:"coyote time",c:"Game-dev ideas",s:"coyote=6",d:"A few frames after running off a ledge where jumping still works. Players never notice it, but they'd notice it missing.",m:"gamefeel"},
{n:"input buffer",c:"Game-dev ideas",s:"if (btnp(4)) buffer=6",d:"Remember a button press for a few frames, so a jump pressed just before landing still happens.",m:"gamefeel"},
{n:"hit-stop",c:"Game-dev ideas",s:"stop=3",d:"Freeze the game for 2-4 frames when a big hit lands. Makes hits feel heavy.",m:"gamefeel"},
{n:"knockback",c:"Game-dev ideas",s:"e.dx=4*dir",d:"Push something away from what hit it.",m:"gamefeel"},
{n:"seed",c:"Game-dev ideas",s:"srand(seed)",d:"A number that decides all the random choices. Same seed, same level.",m:"procgen"},
{n:"procedural generation",c:"Game-dev ideas",s:"",d:"Code that builds levels, caves or items instead of you drawing them. Roguelikes use it for endless replay.",m:"procgen"},
{n:"random walk",c:"Game-dev ideas",s:"x+=rnd dir",d:"Stumble around randomly, carving floor as you go. Makes natural-looking caves.",m:"procgen"},
{n:"tunneling",c:"Game-dev ideas",s:"move 1 pixel at a time",d:"When something fast skips straight through a thin wall. Fix it by moving in small steps.",m:"collision2"},
{n:"one-way platform",c:"Game-dev ideas",s:"dy>0 and old_bottom<=top",d:"A platform you can jump up through and land on top of.",m:"collision2"},
{n:"seek / flee / arrive",c:"Game-dev ideas",s:"atan2(dx,dy)",d:"Steering behaviours: move toward, away, or toward and stop exactly.",m:"ai"},
{n:"line of sight",c:"Game-dev ideas",s:"",d:"Check the pixels between enemy and player; if a wall is in the way, the enemy can't see you.",m:"ai"},
{n:"pathfinding",c:"Game-dev ideas",s:"breadth-first search",d:"Finding a route through a maze. Flood out from the start one step at a time until you reach the goal.",m:"pathfind"},
{n:"typewriter text",c:"Game-dev ideas",s:"sub(line,1,shown)",d:"Reveal dialogue one letter at a time by showing more of the string each frame.",m:"dialogue"},
{n:"cutscene",c:"Game-dev ideas",s:"coroutine script",d:"A scripted sequence where the game takes control. Coroutines let you write it as steps in order.",m:"cutscene"},
{n:"inventory",c:"Game-dev ideas",s:"bag={}",d:"A list of items, a cursor, and a pop-up window drawn over everything else.",m:"inventory"},
{n:"HUD",c:"Game-dev ideas",s:"camera() then draw",d:"Hearts, score and timers drawn on top, unaffected by the camera.",m:"hud"},
{n:"wave",c:"Game-dev ideas",s:"waves={{n=3,hp=1},...}",d:"A group of enemies that comes at once. Data tables let you design many waves quickly.",m:"shmup"},
{n:"turn-based",c:"Game-dev ideas",s:"act() then enemies act",d:"Nothing moves until the player does something. Roguelikes and RPG battles.",m:"roguelike"},
{n:"checkpoint",c:"Game-dev ideas",s:"cps[nxt]",d:"Places that must be passed in order. Laps in racing, respawn points in platformers.",m:"racing"},
{n:"startup / active / recovery",c:"Game-dev ideas",s:"f.t 1-2 / 3-6 / 7-12",d:"The three phases of an attack in fighting games. Only the active frames can hit.",m:"fighting"},
{n:"mode 7",c:"Game-dev ideas",s:"tline per row",d:"A fake 3D floor made by drawing each row of the screen from the map at a different scale.",m:"tline"},
{n:"multicart",c:"Game-dev ideas",s:"load(\"level2.p8\")",d:"Split a big game into several cartridges that load each other.",m:"multicart"}
];
