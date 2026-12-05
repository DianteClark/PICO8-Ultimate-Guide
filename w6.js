/* Studio worlds: Pixel art, Level design, Sound lab, Music */
(function(){
const RAMPS=[[8,2],[12,1],[11,3],[9,4],[10,9],[7,6],[6,5],[14,2],[15,4],[13,1],[4,2],[3,1],[9,2],[12,13],[10,4]];
const solidT=(H,t)=>!!(H.cart().flags[t]&1);
const scr=(H,sx,sy,f)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)f(x,y,H.mget(sx+x,sy+y))};
const mset=(H,x,y,t)=>{H.cart().map[y*128+x]=t};
const ROOM_PREVIEW=`function solid(x,y) return fget(mget(64+x\\8,y\\8),0) end
function free(x,y) return not (solid(x,y) or solid(x+7,y) or solid(x,y+7) or solid(x+7,y+7)) end
function _init() p={x=60,y=60} got=0 end
function _update()
 local dx,dy=0,0
 if (btn(0)) dx=-1
 if (btn(1)) dx=1
 if (btn(2)) dy=-1
 if (btn(3)) dy=1
 if (free(p.x+dx,p.y)) p.x+=dx
 if (free(p.x,p.y+dy)) p.y+=dy
 local tx,ty=64+(p.x+4)\\8,(p.y+4)\\8
 if (mget(tx,ty)==3) mset(tx,ty,0) got+=1 sfx(1)
end
function _draw()
 cls()
 map(64,0,0,0,16,16)
 spr(1,p.x,p.y)
 print("coins: "..got,2,2,10)
end`;
const PLAT_PREVIEW=`function solid(x,y) return fget(mget(80+x\\8,y\\8),0) end
function ground() return solid(p.x+1,p.y+8) or solid(p.x+6,p.y+8) end
function _init() p={x=4,y=40,dy=0} got=0 end
function _update()
 local dx=0
 if (btn(0)) dx=-1.5
 if (btn(1)) dx=1.5
 if (not (solid(p.x+dx,p.y) or solid(p.x+dx+7,p.y) or solid(p.x+dx,p.y+7) or solid(p.x+dx+7,p.y+7))) p.x+=dx
 p.x=mid(0,p.x,120)
 if (btnp(4) and ground()) p.dy=-4 sfx(0)
 p.dy=min(p.dy+0.3,4)
 if p.dy>0 then
  for i=1,ceil(p.dy) do
   if ground() then p.dy=0 break end
   p.y+=1
  end
 else
  if (solid(p.x+1,p.y+p.dy) or solid(p.x+6,p.y+p.dy)) p.dy=0 else p.y+=p.dy
 end
 local tx,ty=80+(p.x+4)\\8,(p.y+4)\\8
 if (mget(tx,ty)==3) mset(tx,ty,0) got+=1 sfx(1)
 if (p.y>130) _init()
end
function _draw()
 cls(12)
 map(80,0,0,0,16,16)
 spr(ground() and 1 or 18,p.x,p.y)
 print("coins: "..got,2,2,7)
end`;

WORLDS.push({section:"PICO-8 Studio",sectionBlurb:"Half of a PICO-8 game isn't code: it's the art, the levels, the sound and the music. These worlds teach the built-in editors and the craft behind them. Everything you make is saved in your work cartridge, and the code on these pages runs with it.",
name:"Pixel art",color:"#be1250",blurb:"The sprite editor, outlines, shading, animation frames, tiles and big sprites.",missions:[
{id:"spriteeditor",title:"The sprite editor",learned:["Draw, fill, erase and pick colors","Sprites are numbered; the sheet holds 256 of them","Flip, rotate and undo","Your art appears in code with spr()"],
 cards:[
 {t:"learn",say:"This is a copy of PICO-8's **sprite editor**. Tools on the right, colors at the top, the whole **sprite sheet** at the bottom. Tap any sprite on the sheet to edit it.",text:"- **Pen**: draw one pixel at a time (drag to draw lines)\n- **Fill**: flood a whole area with one color\n- **Erase**: paint color 0, which is see-through in your game\n- **Pick**: tap a pixel to grab its color\n\nIn real PICO-8 the sprite editor is the 2nd tab. Same tools, plus keyboard shortcuts: **Q/W** for the previous/next sprite, **H/V** to flip, **R** to rotate."},
 {t:"studio",tool:"sprite",opts:{sprite:48,color:8},say:"Let's draw! You're on **sprite 48**, an empty slot in your own work cartridge.",task:"Draw anything you like in **sprite 48**: a face, a mushroom, a gem. Use at least **3 colors** and fill at least **12 pixels**.",
  check:H=>{const f=H.filled(48),c=H.colors(48);if(f<12)return`Sprite 48 has ${f} pixels drawn. Fill at least 12.`;if(c<3)return`You used ${c} color${c===1?"":"s"}. Use at least 3.`;return true},
  hints:["Pick a color at the top, then drag on the big grid.","Fill is great for big areas: draw an outline, then fill inside."],
  example:H=>H.set(48,["00888800","08878880","88888878","87888888","00f77f00","00f77600","00f77600","00000000"]),exampleNote:"This puts a mushroom into sprite 48.",
  preview:`function _draw()\n cls(12)\n rectfill(0,90,127,127,3)\n spr(48,60,82)\n spr(48,20,82,1,1,true)\n print("my sprite!",44,40,7)\nend`,win:"Run the code under the editor: your sprite is in a game!"},
 {t:"learn",say:"Your art and your code share the **same sprite sheet**. Edit sprite 48 above, then press Run again. The game updates with your new drawing.",code:`function _draw()
 cls(1)
 for i=0,7 do
  spr(48,8+i*14,60+sin(t()+i/8)*6)
 end
end`,cart:"work"},
 {t:"pico",steps:["Open PICO-8 and press **Alt+Right** (or click the 2nd tab) to open the sprite editor.","Draw in sprite 1. Then in the code editor: `cls() spr(1,60,60)` and run it.","Try the zoom slider and the shortcut keys H, V and R."],extra:"Draw 4 different items (a key, a heart, a gem, a potion) in sprites 1 to 4."}
 ]},
{id:"pixelart",title:"Outlines and shading",learned:["A dark outline makes sprites readable on any background","Shade with a darker color of the same hue (a ramp)","Fewer, bolder pixels read better at 8×8"],
 cards:[
 {t:"learn",say:"At 8×8 pixels every pixel counts. Three tricks pros use:",text:"1. **Outline**: a dark edge (black `0`, dark blue `1`, or dark purple `2`) makes a sprite pop against any background.\n2. **Shading**: pick a light direction (say top-left). Use a darker color of the same hue on the opposite side. PICO-8's palette has natural **ramps**: red `8` → dark red `2`, blue `12` → dark blue `1`, green `11` → dark green `3`, yellow `10` → orange `9` → brown `4`.\n3. **Readability**: big shapes first, details last. Squint at it: can you still tell what it is?",code:`cls(12)
rectfill(64,0,127,127,4)
spr(14,20,40) spr(14,84,40)   -- slime: no outline
pal(3,1)
spr(14,20,70) spr(14,84,70)   -- same slime, darker edge
pal()
print("which reads better?",26,100,7)`},
 {t:"studio",tool:"sprite",opts:{sprite:49,color:1},say:"Outline time!",task:"Draw a character or creature in **sprite 49** with a **dark outline**: almost every pixel on the edge of your shape should be a dark color (`0`, `1` or `2`), and the inside should use at least **2 colors**.",
  check:H=>{const e=H.edge(49),i=H.inner(49);if(H.filled(49)<14)return"Draw a bigger shape first: fill at least 14 pixels.";const dark=e.filter(c=>c===1||c===2||c===5).length;if(dark/e.length<0.7)return`Only ${dark} of the ${e.length} edge pixels are dark. Trace around your shape with color 1 or 2.`;if(new Set(i.filter(c=>c!==1&&c!==2)).size<2)return"The inside needs at least 2 colors that aren't the outline color.";return true},
  hints:["Draw the outline in color 1 (dark blue) first, then fill the inside.","Pixels on the edge are the ones next to empty (black) space or the border of the sprite."],
  example:H=>H.set(49,["00111100","01cccc10","1c7cc7c1","1c1cc1c1","1cccccc1","1cc11cc1","01cccc10","00111100"]),
  preview:`function _draw()\n cls(4)\n rectfill(0,0,63,127,12)\n spr(49,28,60) spr(49,92,60)\n print("light or dark, it reads!",16,90,7)\nend`},
 {t:"studio",tool:"sprite",opts:{sprite:50,color:8},say:"Now shading.",task:"Draw an object in **sprite 50** using at least one **color ramp pair**: a color and its darker partner, like red `8` + dark red `2`, blue `12` + dark blue `1`, green `11` + dark green `3`, or orange `9` + brown `4`.",
  check:H=>{const cs=new Set(H.pixels(50).filter(c=>c));if(cs.size<2)return"Use at least two colors.";if(!RAMPS.some(([a,b])=>cs.has(a)&&cs.has(b)))return"I don't see a color with its darker partner. Try red 8 with dark red 2 for the shadow side.";if(H.filled(50)<12)return"Make it a bit bigger (12+ pixels).";return true},
  hints:["Decide where the light comes from. The opposite side gets the darker color.","Red 8 + dark red 2 makes a great apple."],
  example:H=>H.set(50,["000b3000","00043000","08888800","87888820","88888820","88888220","08882200","00222000"]),exampleNote:"This puts a shaded apple in sprite 50.",
  preview:`function _draw()\n cls(1)\n sspr(16,24,8,8,40,30,48,48)\n print("shaded!",50,90,7)\nend`},
 {t:"pico",steps:["Open one of your sprites in PICO-8 and give it an outline in color 1.","Shade it: light from the top-left, darker color on the bottom-right."],extra:"Make a 'shiny' version with pal(): swap the main color for another ramp."}
 ]},
{id:"animframes",title:"Animation frames",learned:["Animation frames are neighbouring sprites with small changes","Change only what needs to move","Test frames in code with flr(t()*speed)%frames"],
 cards:[
 {t:"learn",say:"Animation frames sit **side by side** on the sheet so code can step through them: `spr(51+frame,x,y)`. The trick: change **only a few pixels** between frames. Squash, bob, blink.",code:`function _draw()
 cls(1)
 spr(14+flr(t()*3)%2,30,60)   -- the slime squishes: 2 frames
 spr(1+flr(t()*6)%2,80,60)    -- the hero walks: 2 frames
end`},
 {t:"studio",tool:"sprite",opts:{sprite:51,color:11},say:"Make a 2-frame animation.",task:"Draw frame 1 in **sprite 51** and frame 2 in **sprite 52** (tap sprite 52 on the sheet to switch). They should be the **same thing**, with a **small change**: between 2 and 30 pixels different.",
  check:H=>{const a=H.pixels(51),b=H.pixels(52);if(H.filled(51)<8||H.filled(52)<8)return"Draw something in both sprite 51 and sprite 52 (8+ pixels each).";const d=a.filter((v,i)=>v!==b[i]).length;if(d<2)return"The two frames are the same. Change a few pixels in frame 2 (sprite 52).";if(d>30)return`${d} pixels are different. That's two different pictures! Keep most of it the same and change a little.`;return true},
  hints:["Draw frame 1, then copy it by hand into sprite 52 and move a few pixels.","Ideas: a blob that squishes down, an eye that blinks, a flame that flickers."],
  example:H=>{H.set(51,["00000000","00000000","00bbbb00","0bbbbbb0","bb1bb1bb","bbbbbbbb","bbbbbbbb","0bbbbbb0"]);H.set(52,["00000000","00000000","00000000","0bbbbbb0","bb1bb1bb","bbbbbbbb","bbbbbbbb","bbbbbbbb"])},
  preview:`function _draw()\n cls(1)\n local f=flr(t()*4)%2\n sspr(24+f*8,24,8,8,32,32,64,64)\n spr(51+f,60,104)\nend`},
 {t:"pico",steps:["In PICO-8, draw a 4-frame walk cycle in 4 sprites next to each other.","Animate it: `spr(1+flr(t()*8)%4,60,60)`"],extra:"Draw an explosion that plays once: 4 frames, then disappears."}
 ]},
{id:"tiles",title:"Tiles that fit together",learned:["Tiles repeat, so their edges must line up (seamless)","Set flag 0 on tiles that should be solid","Variation tiles stop big areas looking flat"],
 cards:[
 {t:"learn",say:"Map tiles repeat side by side. If the left edge doesn't match the right edge, you see ugly seams. This floor tile repeats perfectly:",code:`cls(12)
for i=0,15 do spr(33,i*8,112) spr(32,i*8,120) end
for i=0,15 do spr(7,i*8,40) end
print("grass, stone and brick repeat",8,20,7)`,after:"Pro tip: make 2 or 3 versions of a tile (one with a flower, one with a crack) and mix them in, so big areas don't look like wallpaper."},
 {t:"studio",tool:"sprite",opts:{sprite:53,color:4},say:"Make a ground tile.",task:"Draw a ground tile in **sprite 53** that repeats **sideways** without seams: each row's leftmost pixel should match its rightmost pixel (at least 7 of the 8 rows). Use 2+ colors. Then switch on **flag 0** (the first round button) so it's solid.",
  check:H=>{const p=H.pixels(53);let m=0;for(let y=0;y<8;y++)if(p[y*8]===p[y*8+7])m++;if(H.filled(53)<40)return"A ground tile should be mostly filled (40+ pixels).";if(H.colors(53)<2)return"Use at least 2 colors (like grass on top of dirt).";if(m<7)return`Only ${m} rows match on the left and right edges. Make the leftmost and rightmost pixel of each row the same color.`;if(!(H.cart().flags[53]&1))return"Now switch on flag 0 (the first round button under the colors) so the tile is solid.";return true},
  hints:["Start with stripes that go all the way across. They always tile.","Then add details in the middle, away from the edges."],
  example:H=>{H.set(53,["33333333","3b3333b3","44444444","44494444","44444494","49444444","44444444","44444944"]);H.cart().flags[53]|=1},
  preview:`cls(12)\nfor i=0,15 do\n spr(53,i*8,104)\n spr(53,i*8,112)\n spr(53,i*8,120)\nend\nprint("flag 0: "..tostr(fget(53,0)),4,4,7)`},
 {t:"pico",steps:["Draw a wall tile and a floor tile in PICO-8. Check they repeat by painting a big area in the map editor.","Turn on flag 0 for the wall."],extra:"Make a second floor tile with a small detail and scatter it among the plain ones."}
 ]},
{id:"bigsprites",title:"Big sprites",learned:["Bosses and big things span several sprites: spr(n,x,y,2,2)","sspr stretches any part of the sheet to any size","Draw big art across neighbouring slots"],
 cards:[
 {t:"learn",say:"`spr(n,x,y,2,2)` draws a **2×2 block** of sprites: n, n+1, and the two sprites underneath (n+16, n+17). `sspr` stretches pixels to any size.",code:`cls(1)
spr(1,10,60)            -- normal
spr(1,30,52,1,1)
sspr(8,0,8,8,50,44,24,24)  -- sprite 1 stretched 3x
sspr(8,0,8,8,84,28,40,40)  -- 5x!`},
 {t:"studio",tool:"sprite",opts:{sprite:56,color:9},say:"Make something big.",task:"Switch the editor to **Size 2×2** (button in the tools) on **sprite 56**, and draw one big picture across all four parts (sprites 56, 57, 72 and 73). Every quarter needs at least 6 pixels.",
  check:H=>{for(const n of [56,57,72,73])if(H.filled(n)<6)return`Sprite ${n} (one quarter of your big picture) only has ${H.filled(n)} pixels. Spread your drawing across all four quarters.`;return true},
  hints:["Press the Size button so it says 2×2. The grid becomes 16×16.","Draw a big face, sun or boss across the whole grid."],
  example:H=>{const g=H.cart().gfx;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);g[(24+y)*128+64+x]=d<7.5?(d>6.3?2:((x-7.5)*(x-7.5)+(y-5)*(y-5)<3?0:(y>9&&y<12&&Math.abs(x-7.5)<4?0:9))):0}},exampleNote:"This draws a big orange creature across sprites 56, 57, 72 and 73.",
  preview:`function _draw()\n cls(1)\n spr(56,56,56,2,2)\n sspr(64,24,16,16,8,8,32,32)\n print("2x2 and stretched",30,110,7)\nend`},
 {t:"pico",steps:["In PICO-8's sprite editor, use the middle slider to switch to a 2×2 or 4×4 drawing area.","Draw a boss, then show it with `spr(n,x,y,2,2)`."],extra:"Make the boss breathe by stretching it slightly with sspr: height 16+sin(t())*2."}
 ]}
]});

WORLDS.push({name:"Level design",color:"#2f7d1e",blurb:"The map editor, and how to build levels that teach and surprise.",missions:[
{id:"mapeditor",title:"The map editor",learned:["Paint tiles, fill areas, erase and pick","The map is 128×64 tiles: 8×4 screens","Walls need flag 0 so code can bump into them"],
 cards:[
 {t:"learn",say:"The **map editor** paints with your sprites. One screen is **16×16 tiles**. The arrows move between screens. Your map has room for 8 screens across and 4 down.",text:"In real PICO-8 it's the 3rd tab. Hold **Space** and drag to move around, use the mouse wheel to zoom, and **right-click** a tile to pick it up.\n\nRemember: the **bottom half** of the map (rows 32-63) shares memory with sprites 128-255."},
 {t:"studio",tool:"map",opts:{x:64,y:0,tile:7},say:"Build a room on **screen 4** (the editor starts there).",task:"Build a room on this screen: **walls all around the edge** (any tile with flag 0, like the brick, sprite 7) and at least **3 coins** (sprite 3) inside. Then run the code to walk around it!",
  check:H=>{let wall=0,coins=0;scr(H,64,0,(x,y,t)=>{if(x===0||y===0||x===15||y===15){if(solidT(H,t))wall++}else if(t===3)coins++});if(wall<50)return`${wall} of the 60 edge tiles are walls. Go all the way around (Fill helps!).`;if(coins<3)return`I count ${coins} coins inside. Pick sprite 3 from the tile list and place 3 or more.`;return true},
  hints:["Pick the brick (sprite 7), then paint along the top, bottom and both sides.","Pick sprite 3 (the coin) for the coins."],
  example:H=>{scr(H,64,0,(x,y)=>mset(H,64+x,y,(x===0||y===0||x===15||y===15)?7:0));[[3,3],[12,4],[6,11],[10,10]].forEach(([x,y])=>mset(H,64+x,y,3));for(let x=5;x<11;x++)mset(H,64+x,7,7)},
  preview:ROOM_PREVIEW},
 {t:"pico",steps:["Open PICO-8's map editor. Paint a room with your wall sprite.","Draw it in code: `map(0,0,0,0,16,16)`"],extra:"Build three rooms side by side and use the camera code from World 10 to walk between them."}
 ]},
{id:"leveldesign",title:"Designing a level",learned:["Teach without words: let the player discover each idea safely","One new idea at a time, then combine them","Use coins to guide the eye; hide secrets for explorers"],
 cards:[
 {t:"learn",say:"Good levels **teach** the player without a single word. The famous first screen of Super Mario Bros. teaches jumping, enemies and power-ups in a few seconds. The rules designers use:",text:"1. **Safe start**: nothing dangerous on the first screen. Let them move around.\n2. **One idea at a time**: introduce a gap where falling is safe *before* a gap over spikes.\n3. **Then combine**: gap + enemy. Gap + moving platform.\n4. **Guide with rewards**: a trail of coins says \"jump here\".\n5. **Rhythm**: hard part, then a breather, then harder.\n6. **Secrets**: a coin behind a wall or above the screen rewards the curious.\n7. **Play it yourself, then watch someone else play it.** Where do they get stuck? That's what to fix."},
 {t:"predict",code:`-- your level's first screen has:
-- a spike pit right where you start`,q:"What's wrong with that?",opts:["The player dies before learning anything","Nothing, it's exciting","Spikes should always be blue"],a:0,why:"The first moments should be **safe**. Let players learn the controls before you test them.",run:false},
 {t:"predict",code:`-- you want the player to discover
-- they can jump on platforms`,q:"What's the best way to show them?",opts:["Put coins on a low platform they can see","Write \"press z to jump\" on the screen","Hide the platform"],a:0,why:"A visible reward on a low platform makes players **want** to jump. They learn by doing.",run:false},
 {t:"studio",tool:"map",opts:{x:80,y:0,tile:33},say:"Build a platformer level on **screen 5**. Then play it with the code below (🅾️/Z to jump).",task:"Build a level on this screen:\n- **Ground** along the bottom row (row 15) with **at least one gap** to jump over\n- At least **4 platform tiles** floating in the middle (rows 6 to 12)\n- At least **3 coins** (sprite 3)\nUse solid tiles (grass 33, stone 32 or brick 7).",
  check:H=>{let floor=0,plat=0,coins=0;scr(H,80,0,(x,y,t)=>{if(y===15&&solidT(H,t))floor++;if(y>=6&&y<=12&&solidT(H,t))plat++;if(t===3)coins++});if(floor<8)return`Only ${floor} ground tiles along the bottom row. Give the player somewhere to stand.`;if(floor>15)return"The ground has no gap! Leave at least one empty space to jump over.";if(plat<4)return`I see ${plat} platform tiles in rows 6-12. Add at least 4.`;if(coins<3)return`${coins} coins so far. Add at least 3, maybe on the platforms.`;return true},
  hints:["Paint the whole bottom row with grass (33), then erase one or two tiles for a gap.","Coins on the platforms make players want to jump up there."],
  example:H=>{scr(H,80,0,(x,y)=>mset(H,80+x,y,0));for(let x=0;x<16;x++)if(x<6||x>8)mset(H,80+x,15,33),mset(H,80+x,14,0);for(let x=4;x<8;x++)mset(H,80+x,11,32);for(let x=10;x<14;x++)mset(H,80+x,8,32);[[5,10],[6,10],[11,7],[12,7]].forEach(([x,y])=>mset(H,80+x,y,3))},
  preview:PLAT_PREVIEW},
 {t:"pico",steps:["Design a 3-screen platformer level in PICO-8 that teaches one idea per screen.","Give it to someone and watch without helping. Write down where they got stuck."],extra:"Hide one secret: a coin that's only reachable from above the screen."}
 ]}
]});

WORLDS.push({name:"Sound lab",color:"#0b4f8a",blurb:"The SFX editor, instruments and effects, and recipes for classic game sounds.",missions:[
{id:"sfxeditor",title:"The SFX editor",learned:["A sound effect is 32 notes: pitch, instrument, volume and effect","Speed sets how long each note lasts","Play a sound from code with sfx(n)"],
 cards:[
 {t:"learn",say:"PICO-8 has **64 sound effects** (0 to 63). Each one is a row of **32 notes**. Every note has:",text:"- **Pitch**: how high or low\n- **Instrument** (0-7): the sound's texture. 0 triangle (soft), 1 tilted saw, 2 saw (buzzy), 3 square (classic chiptune), 4 pulse (thin), 5 organ, 6 noise (drums, explosions), 7 phaser\n- **Volume** (0-7): 0 means silent\n- **Effect** (0-7): slide, vibrato, drop, fade in, fade out, two arpeggios\n\n**Speed** sets how long every note lasts. Lower is faster: 1-6 for sound effects, 12-20 for music."},
 {t:"studio",tool:"sfx",opts:{sfx:16,inst:3},say:"This is the SFX editor. **Draw mode** works like painting: drag in the black area for pitch, the strip at the bottom for volume. Press ▶ to hear it.",task:"Make **any** sound in **SFX 16**: at least **3 notes** with volume above 0. Then press ▶ Play, or run the code underneath.",
  check:H=>{const n=H.notes(16);if(n.length<3)return`SFX 16 has ${n.length} note${n.length===1?"":"s"} you can hear. Draw at least 3.`;return true},
  example:H=>{H.cart().sfx[16]={spd:6,ls:0,le:0,notes:[[24,3,5,0],[28,3,5,0],[31,3,5,0],[36,3,5,5]].concat(Array.from({length:28},()=>[0,0,0,0]))}},
  preview:`function _update()\n if (btnp(5)) sfx(16)\nend\nfunction _draw()\n cls(1)\n print("press ❎ to play sfx 16",18,60,7)\nend`},
 {t:"learn",say:"Playing sounds from code:",text:"- `sfx(16)`: play sound 16 on a free channel\n- `sfx(16,2)`: play it on channel 2 (there are 4 channels: 0-3)\n- `sfx(-1)`: stop all sound effects\n- `stat(46)`: which sound is playing on channel 0 (-1 if none)\n\n**Play sounds on events** (jump pressed, coin collected), never every frame. Calling `sfx()` every frame restarts it 30 times a second and makes a buzz."},
 {t:"pico",steps:["Open PICO-8's SFX editor (4th tab). Draw a few notes in sound 0 and press Space to hear it.","Switch between pitch mode and tracker mode with the button at the top-left."],extra:"In PICO-8, hold Shift and click an instrument to set it for every note at once."}
 ]},
{id:"sfxrecipes",title:"Sound recipes",learned:["Jump: a short rising run of notes","Coin: two high notes going up","Explosion: noise falling and fading out","Effects like slide and drop add life"],
 cards:[
 {t:"learn",say:"Classic game sounds follow simple shapes. Listen to the built-in examples: press each button.",code:`function _update()
 if (btnp(0)) sfx(0)  -- jump
 if (btnp(1)) sfx(1)  -- coin
 if (btnp(2)) sfx(2)  -- hurt
 if (btnp(3)) sfx(3)  -- explosion
 if (btnp(4)) sfx(6)  -- laser
 if (btnp(5)) sfx(4)  -- power-up
end
function _draw()
 cls(1)
 print("⬅️ jump    ➡️ coin",20,40,7)
 print("⬆️ hurt    ⬇️ boom",20,52,7)
 print("🅾️ laser   ❎ power-up",20,64,7)
end`},
 {t:"studio",tool:"sfx",opts:{sfx:17,inst:3},say:"Recipe 1: **jump**.",task:"Make a jump sound in **SFX 17**: at least **3 notes**, each one **higher** than the one before, and a fast **speed** (10 or less).",
  check:H=>{const n=H.notes(17),s=H.sfx(17);if(n.length<3)return"Draw at least 3 notes.";for(let i=1;i<n.length;i++)if(n[i].p<n[i-1].p)return"Each note should be higher than the one before. Jumps go UP!";if(n[n.length-1].p-n[0].p<5)return"Make the climb bigger: the last note should be a fair bit higher than the first.";if(s.spd>10)return`The speed is ${s.spd}. Make it 10 or less so the jump is snappy.`;return true},
  hints:["Draw a staircase going up from left to right.","Set Speed to about 4."],
  example:H=>{H.cart().sfx[17]={spd:4,ls:0,le:0,notes:[[24,3,5,0],[28,3,5,0],[31,3,5,0],[36,3,4,5]].concat(Array.from({length:28},()=>[0,0,0,0]))}},
  preview:`function _update() if (btnp(5)) sfx(17) end\nfunction _draw() cls(12) print("❎ to jump",44,60,1) end`},
 {t:"studio",tool:"sfx",opts:{sfx:18,inst:4},say:"Recipe 2: **coin**.",task:"Make a coin sound in **SFX 18**: at least **2 notes**, all of them **high** (the top half of the graph), with the **last note higher** than the first. Fast speed (10 or less).",
  check:H=>{const n=H.notes(18),s=H.sfx(18);if(n.length<2)return"Draw at least 2 notes.";if(n.some(q=>q.p<30))return"Coins sound bright. Keep every note in the top half (higher pitch).";if(n[n.length-1].p<=n[0].p)return"The last note should be higher than the first: a happy 'ding-DING'.";if(s.spd>10)return"Speed it up: 10 or less.";return true},
  hints:["Two high notes: the second one a little higher.","Try the pulse instrument (4)."],
  example:H=>{H.cart().sfx[18]={spd:5,ls:0,le:0,notes:[[47,4,5,0],[52,4,5,0],[52,4,3,5]].concat(Array.from({length:29},()=>[0,0,0,0]))}}},
 {t:"studio",tool:"sfx",opts:{sfx:19,inst:6},say:"Recipe 3: **explosion**.",task:"Make an explosion in **SFX 19**: use the **noise** instrument (6) for at least **2 notes**, and make it **fall** in pitch **or** fade out (effect 5).",
  check:H=>{const n=H.notes(19);const noise=n.filter(q=>q.inst===6);if(noise.length<2)return"Use instrument 6 (noise) for at least 2 notes. Pick it before drawing.";const fall=n.length>1&&n[n.length-1].p<n[0].p;const fade=n.some(q=>q.fx===5||q.fx===3);if(!fall&&!fade)return"Make it fall (each note lower) or pick effect 5 (fade out) before drawing.";return true},
  hints:["Choose instrument 6 first, then draw notes going down.","Slow speed (10-14) makes a bigger boom."],
  example:H=>{H.cart().sfx[19]={spd:10,ls:0,le:0,notes:[[24,6,7,5],[20,6,6,5],[16,6,5,5],[12,6,3,5]].concat(Array.from({length:28},()=>[0,0,0,0]))}},
  preview:`function _init() s=0 end\nfunction _update() if (btnp(5)) sfx(19) s=8 end\nfunction _draw()\n cls(1)\n if (s>0) camera(rnd(s)-s/2,rnd(s)-s/2) s*=0.8\n spr(31,60,60)\n camera()\n print("❎ boom",50,90,7)\nend`},
 {t:"pico",steps:["Make a jump, a coin and an explosion in PICO-8's SFX editor (sounds 0, 1 and 2).","Hook them up in a game with sfx(0), sfx(1), sfx(2)."],extra:"Make a laser: one high note, then a low note with effect 1 (slide)."}
 ]},
{id:"tracker",title:"Tracker mode",learned:["Tracker mode types notes like a piano keyboard","Octaves move the whole keyboard up and down","Instruments and effects change the feel of the same melody"],
 cards:[
 {t:"learn",say:"**Tracker mode** shows notes as text and lets you **type** them with your keyboard like a piano:",text:"- Bottom row **Z X C V B N M** = the notes C D E F G A B\n- **S D G H J** = the black keys (sharps) in between\n- **Q W E R T Y U** = the next octave up\n- Each row shows: note, instrument, volume, effect\n\nIn real PICO-8 the same keys work. Use the octave buttons to move the whole keyboard up or down."},
 {t:"studio",tool:"sfx",opts:{sfx:20,inst:5,mode:"tracker"},say:"Click inside the tracker, then play your keyboard!",task:"Type a short melody in **SFX 20**: at least **6 notes** using at least **3 different** pitches. Then press ▶ Play.",
  check:H=>{const n=H.notes(20);if(n.length<6)return`SFX 20 has ${n.length} notes. Type at least 6 (click the tracker first so it hears your keys).`;if(new Set(n.map(q=>q.p)).size<3)return"Use at least 3 different notes so it's a tune.";return true},
  hints:["Click in the tracker box first.","Try Z C B C Z . . : a little tune."],
  example:H=>{H.cart().sfx[20]={spd:12,ls:0,le:0,notes:"24 28 31 28 24 0 29 33 36 33 29 0".split(" ").map(p=>+p?[+p,5,5,0]:[0,0,0,0]).concat(Array.from({length:20},()=>[0,0,0,0]))}}},
 {t:"learn",say:"The same notes with different effects sound completely different. Listen:",code:`-- we build sounds from code by poking sfx memory!
function note(n,i,p,inst,vol,fx)
 local a=0x3200+68*n+i*2
 local w=p+inst*64+vol*512+fx*4096
 poke(a,w&255,w>>8)
end
for fx=0,7 do
 for i=0,3 do note(40+fx,i,30+i*4,3,5,fx) end
 poke(0x3200+68*(40+fx)+65,10)
end
names={"none","slide","vibrato","drop","fade in","fade out","arp fast","arp slow"}
sel=0
function _update()
 if (btnp(2)) sel=(sel-1)%8
 if (btnp(3)) sel=(sel+1)%8
 if (btnp(5)) sfx(40+sel)
end
function _draw()
 cls(1)
 for i=0,7 do print((i==sel and "> " or "  ")..i.." "..names[i+1],30,20+i*10,i==sel and 10 or 6) end
 print("⬆️⬇️ choose, ❎ play",24,110,7)
end`},
 {t:"pico",steps:["In PICO-8's SFX editor, switch to tracker mode and type a tune with the keyboard.","Try the same tune with instrument 5 (organ) and then 1 (tilted saw)."],extra:"Make a fast arpeggio: 4 notes of a chord with effect 6."}
 ]}
]});

WORLDS.push({name:"Music",color:"#5a2a82",blurb:"Patterns, channels, drums, bass and melody: write songs for your games.",missions:[
{id:"patterns",title:"Patterns and channels",learned:["A song is a list of patterns","Each pattern plays up to 4 sound effects at once","Loop start, loop back and stop control the flow"],
 cards:[
 {t:"learn",say:"PICO-8 **music** is built from your sound effects. A **pattern** plays up to **4 sfx at the same time** (one per channel). Patterns play one after another, like pages of a song.",text:"Your work cartridge has a short demo in **pattern 0**: melody (sfx 8), bass (sfx 9) and drums (sfx 10). Press ▶ Play in the editor below to hear it."},
 {t:"studio",tool:"music",opts:{pattern:8},say:"This is the **music editor**.",task:"In **pattern 8**, put the melody (**sfx 8**) on one channel and the bass (**sfx 9**) on another. Then press ▶ Play from here.",
  check:H=>{const m=H.music(8);if(!m.ch.includes(8))return"Turn on a channel and set its SFX to 8 (the melody).";if(!m.ch.includes(9))return"Turn on another channel and set it to 9 (the bass).";return true},
  hints:["Tick Channel 0, then use + / − to set its SFX number to 8.","Tick Channel 1 and set it to 9."],
  example:H=>{H.cart().music[8]={f:0,ch:[8,9,-1,-1]}}},
 {t:"learn",say:"How patterns flow:",text:"- Normally, when a pattern ends, the **next** one plays.\n- **Loop start** marks the beginning of a loop.\n- **Loop back** at the end of a pattern jumps back to the last **loop start**.\n- **Stop** ends the music after that pattern.\n\nA typical song: pattern 0 = intro (no loop flags), patterns 1-4 = the main part with loop start on 1 and loop back on 4."},
 {t:"pico",steps:["Open the music editor in PICO-8 (5th tab). Pick a pattern and set its 4 channels to some of your sounds.","Press Space to play."],extra:"Make two patterns and set loop start on the first and loop back on the second."}
 ]},
{id:"compose",title:"Writing a song",learned:["Drums: noise hats and dropping kicks","Bass: low notes on the beat","Melody on top, and leave room for sound effects"],
 cards:[
 {t:"learn",say:"Most songs have three layers:",text:"- **Drums** keep time. A **kick** is a low note with effect 3 (drop). A **hi-hat** is a quiet, high **noise** note (instrument 6) with fade out.\n- **Bass** plays low notes (octave 0-1) on the beats. Tilted saw (1) or triangle (0) work well.\n- **Melody** is the tune you hum, in octave 2-3.\n\nAll three should use the **same speed** so they stay in time. Leave one channel free for your game's sound effects."},
 {t:"studio",tool:"sfx",opts:{sfx:21,inst:6},say:"Let's make a drum loop.",task:"Make a drum beat in **SFX 21**: at least **4** drum hits, where a drum hit is a **noise** note (instrument 6) **or** a note with the **drop** effect (3). Use speed **14** so it matches the demo songs.",
  check:H=>{const n=H.notes(21),s=H.sfx(21);const d=n.filter(q=>q.inst===6||q.fx===3);if(d.length<4)return`I hear ${d.length} drum hits. Add at least 4 (noise instrument 6, or effect 3 drop).`;if(s.spd!==14)return`Set the speed to 14 (it's ${s.spd}) so it lines up with sfx 8 and 9.`;return true},
  hints:["Kick: pick instrument 0 and effect 3, draw a low note. Hi-hat: instrument 6, effect 5, a quiet high note.","Space them out: a hit every 4 notes."],
  example:H=>{const n=Array.from({length:32},()=>[0,0,0,0]);for(let i=0;i<32;i+=8){n[i]=[24,0,6,3];n[i+4]=[60,6,2,5]}H.cart().sfx[21]={spd:14,ls:0,le:0,notes:n}}},
 {t:"studio",tool:"music",opts:{pattern:9},say:"Now put the band together.",task:"Make **pattern 9** play **3 channels** at once, including your drums (**sfx 21**) plus the melody (8) and bass (9). Then turn on **Loop start** and **Loop back** so it repeats forever.",
  check:H=>{const m=H.music(9);const on=m.ch.filter(c=>c>=0);if(on.length<3)return`Pattern 9 has ${on.length} channel${on.length===1?"":"s"} on. Turn on 3.`;if(!m.ch.includes(21))return"One of the channels should be your drums: sfx 21.";if(!(m.f&1)||!(m.f&2))return"Turn on both Loop start and Loop back so the pattern repeats.";return true},
  example:H=>{H.cart().music[9]={f:3,ch:[8,9,21,-1]}}},
 {t:"pico",steps:["Write drums, bass and melody in three sounds in PICO-8, all at the same speed.","Put them in one pattern and loop it."],extra:"Write a second pattern where the melody changes but the drums and bass stay the same."}
 ]},
{id:"songs",title:"Music in your game",learned:["music(n) starts a song; music(-1) stops it","Fade in and out with the second number","Reserve channels so sound effects don't cut the music"],
 cards:[
 {t:"learn",say:"Controlling music from code:",text:"- `music(0)`: play from pattern 0\n- `music(0,1000)`: fade in over 1000 milliseconds\n- `music(-1)`: stop; `music(-1,500)`: fade out\n- `music(0,0,3)`: **reserve** channels 0 and 1 for music (3 = binary `0011`), so `sfx()` uses channels 2 and 3 and never cuts your song\n- `stat(54)`: which pattern is playing\n\nPlay different songs for the title, the level and the boss. A sudden change of music tells players something important is happening.",code:`function _init() music(0) end
function _update()
 if (btnp(5)) sfx(1)      -- sound effects play on top
 if (btnp(4)) music(-1)   -- stop
end
function _draw()
 cls(1)
 print("pattern: "..stat(54),40,50,7)
 print("❎ coin  🅾️ stop music",22,70,6)
end`},
 {t:"code",task:"Start the music (**pattern 0**) in `_init`. When ❎ is pressed, **stop** it with `music(-1)`.",start:`function _init()
 -- start the music
end
function _update()
 -- stop it when ❎ is pressed
end
function _draw()
 cls(1)
 print("❎ to stop the music",26,60,7)
end`,check:a=>{if(!a.called("music",p=>p[0]===0))return"Call music(0) in _init.";a.e.calls.length=0;a.sim(3);if(a.called("music",p=>p[0]===0))return"music(0) is being called again and again. Only call it once, in _init.";a.sim(1,32);if(!a.called("music",p=>p[0]===-1))return"When ❎ is pressed, call music(-1).";return true},
  hints:["In _init: `music(0)`","In _update: `if (btnp(5)) music(-1)`"],answer:`function _init()
 music(0)
end
function _update()
 if (btnp(5)) music(-1)
end
function _draw()
 cls(1)
 print("❎ to stop the music",26,60,7)
end`},
 {t:"pico",steps:["Add music to one of your games: `music(0)` in _init.","Reserve 2 channels with `music(0,0,3)` and check your sound effects still play."],extra:"Make the music change to a faster song when time is running out."}
 ]}
]});
})();
