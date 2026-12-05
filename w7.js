/* Wizard world: advanced PICO-8 */
(function(){
// carts used by the multi-cart mission (load("name") looks them up here)
window.P8CARTS=Object.assign(window.P8CARTS||{},{
 menu:`function _update()
 if (btnp(5)) load("level2","back to menu","hard")
end
function _draw()
 cls(1)
 print("main menu",46,40,7)
 print("press ❎ to load level 2",18,60,6)
 print("(passes the word \\"hard\\")",16,70,5)
end`,
 level2:`mode=stat(6)
function _update()
 if (btnp(4)) load("menu")
end
function _draw()
 cls(3)
 print("level 2",50,40,7)
 print("mode from last cart: "..mode,14,56,10)
 print("press 🅾️ to go back",26,80,6)
end`});

const DARK="dark={[0]=0,0,1,1,2,1,5,6,2,4,9,3,1,1,2,5}";
WORLDS.push({section:"Wizard school",sectionBlurb:"The advanced toolbox: the tricks experienced PICO-8 developers use. Memory, palette magic, fill patterns, textured lines, special text codes, mouse and keyboard, multiple cartridges, speed, and the deeper corners of Lua.",
name:"PICO-8 wizardry",color:"#291814",blurb:"Memory, palettes, patterns, tline, text codes, devkit input, multi-cart games and performance.",missions:[
{id:"memory",title:"Memory: peek and poke",learned:["Everything in PICO-8 lives at a memory address","peek reads a byte, poke writes one; @addr is short for peek(addr)","memcpy and memset move or fill whole blocks fast"],
 cards:[
 {t:"learn",say:"PICO-8 is a pretend computer with **64k of memory**. Sprites, map, sound, and even the screen are just numbers at **addresses**:",text:"| Address | What's there |\n|---|---|\n| `0x0000` | sprite sheet (2 pixels per byte) |\n| `0x1000` | sprites 128-255 **or** map rows 32-63 (shared!) |\n| `0x2000` | map (one byte per tile) |\n| `0x3000` | sprite flags |\n| `0x3100` | music patterns |\n| `0x3200` | sound effects (68 bytes each) |\n| `0x4300` | free space for you |\n| `0x5e00` | cartdata saves |\n| `0x5f00` | draw state (palettes, camera...) |\n| `0x6000` | **the screen** (64 bytes per row) |\n| `0x8000` | 32k of extra free space |\n\nNumbers like `0x6000` are **hexadecimal** (counting in 16s). Each byte of screen memory holds **two pixels**: the low 4 bits are the left pixel, the high 4 bits the right one."},
 {t:"learn",say:"Drawing without draw functions! `poke(0x6000+...)` writes straight to the screen.",code:`cls()
-- each screen row is 64 bytes. 0x88 = two red pixels
for y=40,80 do
 for x=16,47 do
  poke(0x6000+y*64+x,0x88)
 end
end
poke(0x6000+100*64+32,0x7c)   -- a blue pixel then a white one
print("first byte of the screen: "..@0x6000,4,4,7)`,after:"`@0x6000` is PICO-8's short-hand for `peek(0x6000)`. `%addr` reads 2 bytes (`peek2`) and `$addr` reads 4 (`peek4`)."},
 {t:"code",task:"Write `fill_row(y,c)` that fills screen row `y` with color `c` using **one** `memset`. (A row is 64 bytes, and each byte is two pixels, so the byte value is `c*16+c`.)",start:`function fill_row(y,c)
 -- one memset here
end

cls()
for y=0,127,4 do fill_row(y,8+y\\16%8) end`,check:a=>{if(a.g("type(fill_row)")!=="function")return"Keep fill_row.";if(!a.has(/memset\s*\(/))return"Use memset(address, value, length).";a.g("cls()");a.g("fill_row(10,12)");for(const x of [0,1,63,64,127]){if(a.pget(x,10)!==12)return`Pixel ${x},10 should be color 12 after fill_row(10,12). Start at 0x6000+y*64, length 64.`}if(a.pget(5,11)!==0||a.pget(5,9)!==0)return"Only row y should change. Check the start address: 0x6000+y*64.";return true},
  hints:["The row starts at `0x6000+y*64`.","`memset(0x6000+y*64,c*16+c,64)`"],answer:`function fill_row(y,c)
 memset(0x6000+y*64,c*16+c,64)
end

cls()
for y=0,127,4 do fill_row(y,8+y\\16%8) end`,alts:[{label:"With a bit shift",code:`function fill_row(y,c)
 memset(0x6000+y*64,c|c<<4,64)
end

cls()
for y=0,127,4 do fill_row(y,8+y\\16%8) end`,note:"`c<<4` moves c into the high 4 bits. Same as c*16."}]},
 {t:"uses",say:"Where memory tricks shine:",items:[
  {name:"Freeze-frame",text:"Copy the screen into spare memory, then paste it back: pause screens over a frozen game, or screen transitions.",code:`function _init() paused=false end
function _update()
 if btnp(5) then
  paused=not paused
  if (paused) memcpy(0x8000,0x6000,0x2000)
 end
end
function _draw()
 if paused then
  memcpy(0x6000,0x8000,0x2000)
  rectfill(30,56,97,70,0) print("paused",52,61,7)
  return
 end
 cls(1) for i=0,20 do circfill(64+cos(t()/4+i/21)*40,64+sin(t()/4+i/21)*40,4,8+i%8) end
 print("❎ pause",48,4,6)
end`},
  {name:"Edit sprites live",text:"sset changes the sprite sheet while the game runs: paint, damage, or procedural art.",code:`function _update()
 for i=1,4 do sset(8+rnd(8),rnd(8),8+rnd(8)) end
end
function _draw() cls() sspr(8,0,8,8,32,32,64,64) end`},
  {name:"Sound from code",text:"Sound effects are memory too. This builds a random sound each time.",code:`function newsound()
 for i=0,7 do
  local p=flr(rnd(40))+12
  local w=p+3*64+5*512+(rnd(1)<0.3 and 1 or 0)*4096
  poke(0x3200+68*30+i*2,w&255,w>>8)
 end
 poke(0x3200+68*30+65,4)
end
function _update() if (btnp(5)) newsound() sfx(30) end
function _draw() cls(1) print("❎ random sound",36,60,7) end`}]},
 {t:"pico",steps:["In PICO-8, type `?@0x6000` in command mode after running a game: that's the first screen byte.","Try `memcpy(0x6000,0x0000,0x1000)` in a cart: it copies the sprite sheet onto the screen!"],extra:"Use `poke(0x5f2c,3)` for a fun mirrored-screen mode (it's a real PICO-8 secret)."}
 ]},
{id:"palettes",title:"Palette magic",learned:["pal(c,new) changes what gets drawn; pal(c,new,1) changes the whole screen","16 secret colors (128-143) via the screen palette","Fade tables make transitions, night-time and lighting"],
 cards:[
 {t:"learn",say:"There are **two** palettes:",text:"- The **draw palette** `pal(a,b)` swaps colors as things are drawn. Change it, draw, change it back.\n- The **screen palette** `pal(a,b,1)` swaps colors on the **whole screen** at the end of the frame, even things drawn earlier.\n\nThe screen palette can show **16 secret colors**: `pal(1,129,1)` makes slot 1 display secret color 129 (a deeper blue). You still get 16 colors at once, but you choose which 16.",code:`function _draw()
 cls()
 for c=0,15 do rectfill(c%8*16,c\\8*32,c%8*16+15,c\\8*32+31,c) end
 for c=0,15 do rectfill(c%8*16,64+c\\8*32,c%8*16+15,64+c\\8*32+31,c) print(128+c,c%8*16+2,66+c\\8*32,7) end
 pal()
 if (btn(5)) for c=0,15 do pal(c,128+c,1) end
 print("hold ❎ for the secret palette",8,124,7)
end`},
 {t:"learn",say:"A **fade table** lists, for each color, a darker color. Apply it 1, 2, 3 times for darker and darker. That's how games fade to black, show night, or dim a room.",code:DARK+`
function fade(steps)
 for c=0,15 do
  local d=c
  for i=1,steps do d=dark[d] end
  pal(c,d,1)
 end
end
function _draw()
 cls(12) map(0,0,0,0,16,16) spr(1,60,60)
 fade(flr(t()*2)%5)
end`},
 {t:"code",task:"Write `fade(steps)`: for every color `c` from 0 to 15, look up the darker color in `dark` **steps** times, then set it on the **screen palette** with `pal(c,d,1)`.",start:DARK+`
function fade(steps)
 -- your code here
end`,check:a=>{if(a.g("type(fade)")!=="function")return"Keep fade.";a.g("fade(1)");if(a.e.spal[8]!==2||a.e.spal[12]!==1||a.e.spal[7]!==6)return"After fade(1), color 8 should show as 2, 12 as 1, and 7 as 6. Use pal(c,dark[c],1).";a.g("pal()");a.g("fade(2)");if(a.e.spal[7]!==5||a.e.spal[10]!==4)return"fade(2) should look up the table twice: 7 → 6 → 5. Use a loop that repeats d=dark[d].";a.g("pal()");a.g("fade(0)");if(a.e.spal[8]!==8)return"fade(0) should change nothing.";return true},
  hints:["`for c=0,15 do local d=c for i=1,steps do d=dark[d] end pal(c,d,1) end`"],answer:DARK+`
function fade(steps)
 for c=0,15 do
  local d=c
  for i=1,steps do d=dark[d] end
  pal(c,d,1)
 end
end`},
 {t:"uses",items:[
  {name:"Day and night",text:"Slowly swap to blue-ish secret colors as time passes.",code:`night={[0]=0,129,130,131,132,133,134,13,136,137,138,139,140,141,142,134}
function _draw()
 cls(12) map(0,0,0,0,16,16) spr(1,60,60)
 if t()%6>3 then for c=0,15 do pal(c,night[c],1) end else pal() end
 print(t()%6>3 and "night" or "day",4,4,7)
end`},
  {name:"Torch light",text:"Darken everything, then redraw a circle around the player normally using clip-like masking with fillp.",code:`function _draw()
 cls() map(0,0,0,0,16,16)
 local px,py=64+cos(t()/5)*30,64+sin(t()/5)*30
 fillp(0b0101101001011010.1) circfill(px,py,60,0) circfill(px,py,90,0) fillp()
 for r=60,128,2 do circ(px,py,r,0) end
 spr(1,px-4,py-4)
end`}]},
 {t:"pico",steps:["In PICO-8, add `pal(1,129,1)` to a game's _draw. Does it look moodier?","Make a fade-to-black when the player dies."],extra:"Pick a whole secret-color palette for one game. Constraint breeds style!"}
 ]},
{id:"fillpatterns",title:"Fill patterns",learned:["fillp takes a 16-bit pattern: one bit per pixel of a 4×4 tile","Two colors at once with a two-digit hex color like 0x1c","Add .1 to make the set bits see-through"],
 cards:[
 {t:"learn",say:"`fillp(pattern)` paints with a 4×4 repeating pattern. Read the binary number in rows of 4: **1** uses the second color, **0** the first.",code:`cls()
fillp(0b0101101001011010)   -- checkerboard
rectfill(4,4,60,60,0x1c)     -- colors 1 and 12
fillp(0b1111000011110000)   -- stripes
rectfill(68,4,124,60,0x89)
fillp(0b0101101001011010.1) -- .1: the 1-bits are see-through
circfill(64,94,30,0x08)
fillp()                      -- back to solid
print("checker   stripes   dither",8,120,7)`,after:"Patterns are perfect for shadows, glass, water, retro dithering and fades. Your toolset's `fill_patterns` cart builds pattern numbers for you."},
 {t:"code",task:"Draw a **checkerboard** rectangle from `0,0` to `63,63` in colors **1** and **12**: use `fillp(0b0101101001011010)` and the two-color value `0x1c`. Turn patterns off afterwards with `fillp()`.",start:`cls()
`,check:a=>{const p=(x,y)=>a.pget(x,y);if(p(0,0)===p(1,0))return"Neighbouring pixels should alternate colors. Use fillp(0b0101101001011010) before rectfill.";const cs=new Set([p(0,0),p(1,0),p(0,1),p(1,1)]);if(!(cs.has(1)&&cs.has(12)))return"The two colors should be 1 and 12: rectfill(0,0,63,63,0x1c).";if(p(40,40)===0)return"Fill the whole square from 0,0 to 63,63.";if(!a.has(/fillp\s*\(\s*\)/))return"Finish with fillp() so later drawing is solid again.";return true},
  answer:`cls()
fillp(0b0101101001011010)
rectfill(0,0,63,63,0x1c)
fillp()`,alts:[{label:"Hex pattern",code:`cls()
fillp(0x5a5a)
rectfill(0,0,63,63,0x1c)
fillp()`,note:"0b0101101001011010 is the same number as 0x5a5a."}]},
 {t:"pico",steps:["Load the toolset's fill_patterns cart in PICO-8 and design a pattern.","Use it for a shadow under your player: `fillp(0b0101101001011010.1) ovalfill(x,y+7,x+7,y+9,0) fillp()`"],extra:"Animate a pattern by shifting its bits each frame (rotl!) for a shimmering water effect."}
 ]},
{id:"tline",title:"tline and mode 7",learned:["tline draws a line of pixels taken from the map","Stretch, scroll and rotate textures","Draw a 3D-looking floor one row at a time (mode 7)"],
 cards:[
 {t:"learn",say:"`tline(x0,y0,x1,y1, mx,my, mdx,mdy)` draws a line, but each pixel's color comes from the **map**, starting at map position mx,my (in tiles) and moving mdx,mdy per pixel. Default step is 1/8 = one pixel of a tile.",code:`cls()
for y=0,127 do
 tline(0,y,127,y, t()/2,y/16, 1/16,0)   -- the map, stretched 2x and scrolling
end`},
 {t:"code",task:"Draw the top-left of the map **stretched 2×**: for every screen row `y` from 0 to 127, call `tline(0,y,127,y, 0,y/16, 1/16,0)`.",start:`cls()
`,check:a=>{if(a.count("tline")<128)return`I count ${a.count("tline")} tlines. Use a for loop from 0 to 127.`;const E=a.e;for(const [x,y] of [[3,3],[20,9],[70,40],[100,100]]){const mx=x/16,my=y/16,t=E.mg(Math.floor(mx),Math.floor(my));const want=t?E.sheet[(Math.floor(t/16)*8+Math.floor((my%1)*8))*128+(t%16)*8+Math.floor((mx%1)*8)]:0;if(a.pget(x,y)!==want&&!(want===0))return`The pixel at ${x},${y} isn't what the stretched map should show. Check mx=0, my=y/16 and mdx=1/16.`}return true},
  hints:["`for y=0,127 do tline(0,y,127,y,0,y/16,1/16,0) end`"],answer:`cls()
for y=0,127 do
 tline(0,y,127,y,0,y/16,1/16,0)
end`},
 {t:"learn",say:"**Mode 7** (from old SNES racers): for each screen row below the horizon, work out how far away that row is, then tline a row of the map, scaled by distance. Arrows to drive!",code:`function _init() cx,cy,a=16,8,0 end
function _update()
 if (btn(0)) a+=0.01
 if (btn(1)) a-=0.01
 local sp=btn(2) and 0.1 or 0
 cx+=cos(a)*sp cy+=sin(a)*sp
end
function _draw()
 cls(12)
 local ca,sa=cos(a),sin(a)
 for y=64,127 do
  local d=64/(y-60)            -- distance of this row
  local lx,ly=cx+(ca*d-sa*d),cy+(sa*d+ca*d)   -- left end of the row
  local rx,ry=cx+(ca*d+sa*d),cy+(sa*d-ca*d)   -- right end
  tline(0,y,127,y,lx,ly,(rx-lx)/128,(ry-ly)/128)
 end
 rectfill(0,0,127,63,12) print("⬆️ drive  ⬅️➡️ turn",28,4,7)
end`},
 {t:"uses",items:[
  {name:"Rotating sprite",text:"A classic helper: rotate any map tile by any angle, using tline row by row.",code:`mset(127,63,5)   -- put the ghost sprite in a corner of the map
function rspr(mx,my,x,y,a)
 local ca,sa=cos(a),sin(a)
 for iy=-6,6 do
  local dx,dy=-sa*iy-ca*6,ca*iy-sa*6
  tline(x-6,y+iy,x+6,y+iy,mx+0.5+dx/8,my+0.5+dy/8,ca/8,sa/8)
 end
end
function _draw() cls(1) rspr(127,63,64,64,t()/3) end`},
  {name:"Wobbly water",text:"Offset each row's map position with sin for a heat-haze or underwater wobble.",code:`function _draw()
 cls()
 for y=0,127 do
  tline(0,y,127,y,sin(t()+y/32)*0.3,y/8)
 end
end`}]},
 {t:"pico",steps:["Try the stretched-map loop in PICO-8 with your own map.","Build the mode 7 demo and change 64/(y-60) to see how the perspective changes."],extra:"Draw a track on the map and make a tiny kart racer with mode 7."}
 ]},
{id:"textcodes",title:"Text codes (P8SCII)",learned:["\\f changes color, \\# sets a background, \\^w and \\^t make text wide and tall","print returns where the text ended: use it to center anything","Special characters and glyphs are part of PICO-8's font"],
 cards:[
 {t:"learn",say:"Inside a string, a backslash starts a **control code**. PICO-8 calls its character set **P8SCII**.",code:`cls()
print("\\f8red \\fbgreen \\fcblue",4,10)
print("\\#1\\f7 text on a box ",4,24)
print("\\^wwide!",4,40,10)
print("\\^ttall!",4,54,11)
print("\\^w\\^tbig!",4,76,14)
print("buttons: ⬅️➡️⬆️⬇️🅾️❎ ♥ ★",4,110,7)`,after:"- `\\f` + a hex digit: text color\n- `\\#` + a hex digit: background color\n- `\\^w` / `\\^t`: wide / tall (turn off with `\\^-w`)\n- `\\n`: new line\n\nThe real PICO-8 has many more (cursor moves, custom fonts, little animations). Check the manual's P8SCII section when you're ready."},
 {t:"code",task:"Print the title `\"my game\"` **wide** (`\\^w`) in yellow (`10`), **centered** across the screen on row 40. Tip: `w=print(s,0,-20)` prints off-screen and tells you where it ended, so the text is `w` pixels wide.",start:`cls()
`,check:a=>{const pc=a.calls("print").filter(c=>String(c.a[0]).includes("\u0006w")&&/my game/.test(c.a[0])&&c.a[2]>=30&&c.a[2]<=50);if(!pc.length)return"Print \"\\^wmy game\" on row 40 (make sure \\^w is inside the quotes).";let l=999,r=-1;for(let y=38;y<52;y++)for(let x=0;x<128;x++)if(a.pget(x,y)===10){l=Math.min(l,x);r=Math.max(r,x)}if(r<0)return"I can't see yellow text around row 40. Use color 10.";const mid=(l+r)/2;if(Math.abs(mid-64)>3)return`The title isn't centered: it runs from x=${l} to x=${r}. Print it at 64-w/2.`;return true},
  hints:["`local w=print(\"\\^wmy game\",0,-20)` gives the width.","Then: `print(\"\\^wmy game\",64-w/2,40,10)`"],answer:`cls()
local s="\\^wmy game"
local w=print(s,0,-20)
print(s,64-w/2,40,10)`},
 {t:"pico",steps:["In PICO-8, print a two-color title using \\f codes.","Use the print-offscreen trick to center your game over text."],extra:"Look up `\\^p` (pinball font) and `\\^i` (inverted) in the manual."}
 ]},
{id:"devkit",title:"Mouse and keyboard",learned:["poke(0x5f2d,1) turns on mouse and keyboard (\"devkit mode\")","stat(32), stat(33), stat(34) give mouse x, y and buttons","stat(30) and stat(31) read typed keys"],
 cards:[
 {t:"learn",say:"PICO-8 games are made for 6 buttons, but you can switch on the **mouse and keyboard** for tools and special games. Move your mouse over the screen and click!",code:`poke(0x5f2d,1)
function _update()
 mx,my,mb=stat(32),stat(33),stat(34)
 if (mb==1) circfill(mx,my,2,8+t()*8%8)
end
function _draw()
 rectfill(0,0,127,8,1)
 print("mouse: "..mx..","..my.." button "..mb,2,2,7)
 pset(mx,my,7)
end
cls()`},
 {t:"code",task:"Turn on the mouse with `poke(0x5f2d,1)`, then every frame draw a filled circle (radius 3, any color) at the mouse position `stat(32), stat(33)`.",start:`function _draw()
 cls()
 -- circle at the mouse here
end`,check:a=>{if(!(a.e.mem[0x5f2d]&1))return"Start with poke(0x5f2d,1) to switch the mouse on.";a.e.mouse.x=30;a.e.mouse.y=40;a.e.calls.length=0;a.sim(1);if(!a.called("circfill",p=>p[0]===30&&p[1]===40))return"Draw circfill(stat(32),stat(33),3,c) in _draw.";a.e.mouse.x=90;a.e.mouse.y=20;a.e.calls.length=0;a.sim(1);if(!a.called("circfill",p=>p[0]===90&&p[1]===20))return"The circle should follow the mouse every frame.";return true},
  answer:`poke(0x5f2d,1)
function _draw()
 cls()
 circfill(stat(32),stat(33),3,8)
end`},
 {t:"learn",say:"Typing! `stat(30)` is true when a key was pressed, and `stat(31)` gives you the character. Click the screen, then type.",code:`poke(0x5f2d,1)
name=""
function _update()
 while stat(30) do
  local k=stat(31)
  if k=="\\b" then name=sub(name,1,#name-1)
  elseif k!="\\r" and #name<12 then name..=k end
 end
end
function _draw()
 cls(1)
 print("enter your name:",30,50,7)
 print(name..(t()%1<0.5 and "_" or ""),30,62,10)
end`},
 {t:"pico",steps:["Make a tiny paint program in PICO-8 with the mouse.","Remember: games on the BBS should still work with just a controller."],extra:"Make a level editor for your own game that uses the mouse, and saves the level with mset."}
 ]},
{id:"multicart",title:"Multi-cart games",learned:["load(\"cart\") swaps to another cartridge","Pass a message with load(name,breadcrumb,param) and read it with stat(6)","Share progress between carts with cartdata"],
 cards:[
 {t:"learn",say:"A cart is limited to 32k, but a game can be **several carts**. `load(\"level2\")` swaps to another cart. The third value is a message for the next cart, which reads it with `stat(6)`. Try it: ❎ goes to level 2, 🅾️ comes back.",code:window.P8CARTS.menu,after:"Here the carts `menu` and `level2` live inside this page. In real PICO-8 they're files: `load(\"level2.p8\")`. A **breadcrumb** (the 2nd value) adds a \"back to menu\" option to the pause menu.\n\nCarts can also **read data from other carts** with `reload(dest,src,len,\"other.p8\")`, which is how big games keep extra levels or art in data carts."},
 {t:"code",task:"From this hub cart, `load` the cart **\"level2\"** with the message **\"hard\"** as soon as it starts. (Level 2 stores `stat(6)` in a variable called `mode`.)",start:`-- hub cart
`,check:a=>{if(a.g("mode")!=="hard")return a.has(/load\s*\(/)?"Level 2 didn't receive \"hard\". It's the 3rd value: load(\"level2\",\"\",\"hard\")":"Use load(\"level2\",\"\",\"hard\").";return true},
  hints:["`load(\"level2\",\"back to hub\",\"hard\")`"],answer:`-- hub cart
load("level2","back to hub","hard")`},
 {t:"pico",steps:["Make two carts in PICO-8, menu.p8 and game.p8, and load one from the other.","Use cartdata with the same name in both, so they share save data."],extra:"Read the PICO-8 manual's section on reload() from other carts and make a data-only cart full of levels."}
 ]},
{id:"performance",title:"Speed and limits",learned:["stat(1) shows CPU use: keep it under 1","Big loops of pset are slow; rectfill, map and memcpy are fast","Do less work: skip off-screen things, cache results, update less often"],
 cards:[
 {t:"learn",say:"PICO-8 gives each frame a fixed amount of **CPU**. `stat(1)` tells you how much you used: 0.5 = half, 1 = all of it (the game slows down). Watch the CPU meter under the screen as you press ❎.",code:`n=100
function _update()
 if (btnp(5)) n+=500
 if (btnp(4)) n=100
end
function _draw()
 cls()
 for i=1,n do pset(rnd(128),rnd(128),7) end
 print(n.." dots  cpu "..flr(stat(1)*100).."%",4,4,8)
 print("❎ more  🅾️ reset",4,120,6)
end`},
 {t:"learn",say:"The usual suspects, and the fixes:",text:"- **Pixel-by-pixel loops** (`pset` over the screen): use `rectfill`, `map`, `memset` or `memcpy` instead\n- **Too many objects**: delete what's off screen or finished; cap particle counts\n- **The same math every frame**: compute it once in `_init` and keep it in a table (a *lookup table*)\n- **Checking everything against everything**: only check things near each other\n- **Doing slow stuff every frame**: some things (AI, pathfinding) can update every 4th frame\n- **Locals are faster** than globals inside hot loops\n\nAnd the other limits: **8192 tokens**, **65535 characters**, and **15360 bytes** compressed. Type `info` in PICO-8's command mode to see yours."},
 {t:"code",task:"This draws a striped background one pixel at a time and uses most of the CPU. Make it draw **the same picture** using `rectfill` (one per stripe) so `stat(1)` stays under **0.1**.",start:`function _draw()
 for y=0,127 do
  for x=0,127 do
   pset(x,y,1+y\\16)
  end
 end
end`,check:a=>{a.sim(2);if(a.e.err)return a.e.err.say;for(const [x,y] of [[0,0],[127,15],[60,16],[5,127],[100,70]])if(a.pget(x,y)!==1+Math.floor(y/16))return`The picture changed: pixel ${x},${y} should be color ${1+Math.floor(y/16)}. Each stripe is 16 rows tall.`;const c=a.e.cost/300000;if(c>=0.1)return`Still using about ${Math.round(c*100)}% CPU. Replace the inner pixel loop with one rectfill per stripe.`;return true},
  hints:["There are 8 stripes, each 16 pixels tall.","`for i=0,7 do rectfill(0,i*16,127,i*16+15,1+i) end`"],answer:`function _draw()
 for i=0,7 do
  rectfill(0,i*16,127,i*16+15,1+i)
 end
end`},
 {t:"pico",steps:["Add `print(stat(1),0,0,7)` to one of your games and play the busiest part.","If it goes over 0.8, find the biggest loop and make it smaller."],extra:"Try ctrl+P in real PICO-8 while a game runs: it shows a CPU and memory meter."}
 ]},
{id:"luapro",title:"Lua power tools",learned:["Closures: functions that remember variables","Varargs (...) take any number of values","Metatables add custom behavior: __index, __add, __call","pairs vs ipairs, and string methods like s:sub()"],
 cards:[
 {t:"learn",say:"A **closure** is a function made inside another function. It **remembers** the variables around it, even after the outer function has finished.",code:`function make_counter()
 local n=0
 return function()
  n+=1
  return n
 end
end
a=make_counter()
b=make_counter()
print(a()) print(a()) print(a())   -- 1 2 3
print(b())                          -- 1: b has its own n`},
 {t:"code",task:"Write `make_timer(frames)`: it returns a **function** that, each time it's called, counts down by 1 and returns **true** once it has been called `frames` times (and false before that).",start:`function make_timer(frames)
 -- return a function here
end`,check:a=>{if(a.g("type(make_timer)")!=="function")return"Keep make_timer.";const r=a.g("(function() local t=make_timer(3) return {t(),t(),t(),t()} end)()");if(!r||typeof r!=="object")return"make_timer should return a function.";if(r[1]!==false||r[2]!==false||r[3]!==true)return`Calling a 3-frame timer gave ${[r[1],r[2],r[3]].join(", ")}; it should be false, false, true.`;const s=a.g("(function() local a,b=make_timer(2),make_timer(2) a() return {a(),b()} end)()");if(s[1]!==true||s[2]!==false)return"Two timers shared the same count. Make the counter a local inside make_timer.";return true},
  hints:["`local left=frames` then `return function() left-=1 return left<=0 end`"],answer:`function make_timer(frames)
 local left=frames
 return function()
  left-=1
  return left<=0
 end
end`},
 {t:"learn",say:"**Varargs**: `...` means \"any number of values\". `{...}` collects them into a table.",code:`function total(...)
 local s=0
 for v in all({...}) do s+=v end
 return s
end
print(total(1,2,3))      -- 6
print(total(5,5,5,5,5))  -- 25`},
 {t:"learn",say:"**Metatables** let tables do custom things. Here, `__add` teaches `+` how to add two vectors, and `__index` gives them shared methods.",code:`vec={}
vec.__index=vec
function v2(x,y) return setmetatable({x=x,y=y},vec) end
vec.__add=function(a,b) return v2(a.x+b.x,a.y+b.y) end
vec.__mul=function(a,k) return v2(a.x*k,a.y*k) end
function vec:len() return sqrt(self.x^2+self.y^2) end
pos=v2(10,20)
vel=v2(3,4)
pos=pos+vel*2
print(pos.x..","..pos.y)      -- 16,28
print(vel:len())              -- 5`},
 {t:"learn",say:"A few more Lua details worth knowing:",text:"- `pairs(t)` visits **every** key (in any order). `ipairs(t)` visits 1,2,3… and stops at the first gap.\n- Strings have methods: `s:sub(1,3)`, `s:len()`, `(\"%d\"):format(5)` (standard Lua: some work in PICO-8, PICO-8's own `sub`, `split`, `ord`, `chr` are usually better).\n- `#t` only counts a list up to its first `nil` gap.\n- `goto` exists: `goto continue` … `::continue::` (handy to skip to the next loop step).\n- Multiple assignment swaps values: `a,b=b,a`.\n- `select(\"#\",...)` counts varargs, including nils."},
 {t:"pico",steps:["Use a closure-based timer in one of your games (for cooldowns or spawn waves).","Make a vector class with __add and use it for positions and velocities."],extra:"Read the Lua 5.2 reference manual's sections on closures and metatables. PICO-8 Lua is based on it."}
 ]}
]});
})();
