/* Worlds 1-3 */
(function(){
const COORD=`<svg viewBox="0 0 360 250" width="360" role="img" aria-label="The screen: 0,0 is the top-left corner, x grows to the right, y grows downward, 127,127 is the bottom-right">
<rect x="70" y="30" width="200" height="200" rx="6" fill="#000"/><g fill="#1d2b53"><rect x="70" y="30" width="200" height="200" rx="6" fill="none" stroke="#1d2b53" stroke-width="4"/></g>
<circle cx="74" cy="34" r="6" fill="#ff004d"/><circle cx="266" cy="226" r="6" fill="#29adff"/><circle cx="170" cy="130" r="6" fill="#fff1e8"/>
<text x="80" y="54" fill="#fff1e8" font-family="JetBrains Mono" font-size="14">0,0</text><text x="190" y="214" fill="#fff1e8" font-family="JetBrains Mono" font-size="14">127,127</text><text x="180" y="125" fill="#fff1e8" font-family="JetBrains Mono" font-size="14">64,64</text>
<path d="M70 16H270" stroke="#00b543" stroke-width="4" marker-end="url(#a)"/><text x="132" y="12" fill="#008751" font-family="Nunito" font-weight="800" font-size="15">x gets bigger →</text>
<path d="M50 30V230" stroke="#e0a300" stroke-width="4" marker-end="url(#b)"/><text x="6" y="140" fill="#c27c00" font-family="Nunito" font-weight="800" font-size="15" transform="rotate(-90 26 135)">y gets bigger ↓</text>
<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#00b543"/></marker><marker id="b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e0a300"/></marker></defs></svg>`;
const BOX=`<svg viewBox="0 0 420 150" width="420" role="img" aria-label="Three labelled boxes: score holds 0, name holds pip, alive holds true">
<g font-family="Nunito" font-weight="800"><g transform="translate(10,20)"><path d="M0 30h110v90H0z" fill="#ffa300"/><path d="M0 30l20-20h110l-20 20z" fill="#ffcc66"/><path d="M110 30l20-20v90l-20 20z" fill="#c27c00"/><rect x="18" y="0" width="74" height="24" rx="6" fill="#1d2b53"/><text x="55" y="17" fill="#fff" text-anchor="middle" font-size="15">score</text><text x="55" y="88" fill="#1d2b53" text-anchor="middle" font-size="30" font-family="JetBrains Mono">0</text></g>
<g transform="translate(150,20)"><path d="M0 30h110v90H0z" fill="#29adff"/><path d="M0 30l20-20h110l-20 20z" fill="#8fd3ff"/><path d="M110 30l20-20v90l-20 20z" fill="#065ab5"/><rect x="18" y="0" width="74" height="24" rx="6" fill="#1d2b53"/><text x="55" y="17" fill="#fff" text-anchor="middle" font-size="15">name</text><text x="55" y="86" fill="#1d2b53" text-anchor="middle" font-size="22" font-family="JetBrains Mono">"pip"</text></g>
<g transform="translate(290,20)"><path d="M0 30h110v90H0z" fill="#00e436"/><path d="M0 30l20-20h110l-20 20z" fill="#8ff0a4"/><path d="M110 30l20-20v90l-20 20z" fill="#008751"/><rect x="18" y="0" width="74" height="24" rx="6" fill="#1d2b53"/><text x="55" y="17" fill="#fff" text-anchor="middle" font-size="15">alive</text><text x="55" y="86" fill="#1d2b53" text-anchor="middle" font-size="22" font-family="JetBrains Mono">true</text></g></g></svg>`;

WORLDS.push({name:"Hello, PICO-8!",color:"#065ab5",blurb:"Make the screen talk, put dots where you want them, paint with colors and shapes.",missions:[
{id:"hello",title:"Say hello",learned:["Run code and see it on the screen","Use print to show words","Pick where words go and what color they are","Write comments with --"],
 done:"Your first program! Every game ever made started with a line like that.",
 cards:[
 {t:"learn",say:"Hi! I'm **Pip**. I'll be your guide.\n\nA computer does **exactly** what you tell it, one line at a time. Let's make it say something. Press **Run ▶**.",code:`print("hello world!")`},
 {t:"learn",say:"`print` can do more. Give it a spot and a color:\n\n`print(words, x, y, color)`\n\nTry changing the numbers and press Run again. What moves? What changes color?",code:`print("hi!",50,60,8)`},
 {t:"predict",say:"Guess first, then check!",code:`print("wow",0,0,11)`,q:"Where does the word show up?",opts:["Top-left corner, in green","Right in the middle, in red","Bottom-right corner, in white"],a:0,why:"`0,0` is the **top-left** corner, and color `11` is green."},
 {t:"code",task:"Print **your name** in **yellow** (color `10`) anywhere on the screen.",start:`-- type your code below\n`,
  check:a=>{if(!a.called("print"))return"I don't see a print yet. Start with `print(`";if(!a.called("print",p=>p[0]&&String(p[0]).trim().length>0))return"Put your name inside the quotes.";if(!a.called("print",p=>p[3]===10))return"Close! Now make it yellow. The color is the 4th thing in the brackets.";return true},
  hints:["Yellow is color number `10`.","print needs: words in quotes, x, y, color. Like `print(\"sam\",40,60,10)`"],
  answer:`print("pip",40,60,10)`,alts:[{label:"Short-hand",code:`?"pip",40,60,10`,note:"In PICO-8, `?` at the start of a line means `print`. Handy for quick tests."}],win:"PICO-8 does what you say!"},
 {t:"learn",say:"Anything after `--` is a **comment**. PICO-8 skips it. Comments are notes for you, so future-you remembers what the code does.",code:`-- this line is ignored
print("comments are notes!",10,60,12) -- so is this part`},
 {t:"pico",steps:["Open PICO-8. You'll see a black screen with a blinking cursor. That's **command mode**.","Press **ESC** to open the code editor.","Type `print(\"hello world!\")`","Press **Ctrl+R** to run it. (Cmd+R on a Mac.)","Press **ESC** to get back. Type `save hello` and press Enter to save."],extra:"Print three lines in three different colors."}
 ]},
{id:"where",title:"Where things go",learned:["The screen is 128 × 128 dots (pixels)","x counts across, y counts **down**","Put a single pixel anywhere with pset"],
 cards:[
 {t:"learn",say:"The screen is a grid of **128 × 128** little squares called **pixels**.\n\nEvery pixel has an address: **x** (across) and **y** (down). The top-left corner is `0,0`.",pic:COORD,text:"The trick that confuses everyone at first: **y gets bigger as you go DOWN.** We count from 0, so the last pixel is 127, not 128."},
 {t:"learn",say:"`pset(x, y, color)` lights up one pixel. Here's a dot in each corner and one in the middle.",code:`pset(0,0,8)      -- top-left, red
pset(127,0,11)   -- top-right, green
pset(0,127,12)   -- bottom-left, blue
pset(127,127,10) -- bottom-right, yellow
pset(64,64,7)    -- middle, white`},
 {t:"predict",code:`pset(127,0,8)`,q:"Where does the red dot appear?",opts:["Top-right","Bottom-left","Bottom-right"],a:0,why:"x=127 is all the way **right**, and y=0 is the very **top**."},
 {t:"predict",code:`y=10
y=y+20`,q:"y went from 10 to 30. Which way did the dot move?",opts:["Up","Down","Right"],a:1,why:"Bigger y means further **down** the screen."},
 {t:"code",task:"Put a **white** dot (color `7`) in the **middle** of the screen.",start:``,
  check:a=>{if(!a.called("pset"))return"Use `pset(x, y, color)`.";if(!a.called("pset",p=>p[2]===7))return"Make it white: color `7`.";if(!a.called("pset",p=>Math.abs(p[0]-64)<=1&&Math.abs(p[1]-64)<=1))return"The middle of a 128-wide screen is 64. Try x=64 and y=64.";return true},
  hints:["Half of 128 is 64.","`pset(64,64,7)`"],answer:`pset(64,64,7)`},
 {t:"code",task:"Draw a dot in **all four corners**. Any colors you like (but not black, color 0, or you won't see them!).",
  check:a=>{const c=[[0,0],[127,0],[0,127],[127,127]];const miss=c.filter(([x,y])=>![[x,y],[x?x-1:1,y],[x,y?y-1:1]].some(([u,v])=>a.pget(u,v)>0));
   if(miss.length===4)return"No corners yet. The corners are 0,0 and 127,0 and 0,127 and 127,127.";if(miss.length)return`${miss.length} corner${miss.length>1?"s are":" is"} still missing: ${miss.map(p=>p.join(",")).join(" and ")}.`;return true},
  hints:["Four corners, four psets.","Top-right is `127,0`. Bottom-left is `0,127`."],answer:`pset(0,0,8)
pset(127,0,11)
pset(0,127,12)
pset(127,127,10)`},
 {t:"pico",steps:["In PICO-8, press ESC for the editor and type the four-corner code.","Run it with Ctrl+R. Look closely: the dots are tiny!","Change one dot to `pset(64,10,9)`. Where did it go?"],extra:"Make a little smiley face out of single pixels."}
 ]},
{id:"colors",title:"Paint with colors",learned:["PICO-8 has 16 colors, numbered 0 to 15","cls(color) fills the whole screen","Mix background and text colors so words are easy to read"],
 cards:[
 {t:"learn",say:"PICO-8 has **16 colors**. Each one has a number. Code always uses the number, never the name.",palette:true,text:"The ones you'll use most: **0** black, **1** dark blue, **7** white, **8** red, **10** yellow, **11** green, **12** blue."},
 {t:"learn",say:"`cls(color)` means **clear screen**. It paints the whole screen one color. Leave the number out and you get black.",code:`cls(12)
print("blue sky!",44,60,7)`},
 {t:"predict",code:`cls(8)
print("hot!",56,60,10)`,q:"What do you see?",opts:["Yellow words on red","Red words on yellow","White words on black"],a:0,why:"`cls(8)` paints everything red, then `print` writes in color 10, yellow."},
 {t:"code",task:"Make a night scene: a **dark blue** background (color `1`) with the word `night` in **white** (color `7`).",
  check:a=>{if(!a.called("cls",p=>p[0]===1))return"Start with `cls(1)` to paint the background dark blue.";if(!a.called("print",p=>/night/i.test(p[0])&&p[3]===7))return"Now print the word night in white (color 7).";
   const ci=a.calls().findIndex(c=>c.f==="cls"),pi=a.calls().findIndex(c=>c.f==="print");if(pi<ci)return"Order matters! If you print first and then cls, the cls paints over your words. Put cls first.";return true},
  hints:["Two lines: one cls, one print.","Order matters: clear first, then write."],answer:`cls(1)
print("night",50,60,7)`},
 {t:"fix",task:"Pip wanted **green** words on black, but sees nothing. Find the bug!",start:`print("can you see me?",30,60,11)
cls()`,
  check:a=>{const c=a.calls();const ci=c.findIndex(x=>x.f==="cls"),pi=c.findIndex(x=>x.f==="print");if(pi<0)return"Keep the print line!";if(ci>pi)return"The screen is still being cleared **after** the words are written.";if(!a.called("print",p=>p[3]===11))return"Keep the words green (11).";return true},
  hints:["Code runs top to bottom. What happens last?"],answer:`cls()
print("can you see me?",30,60,11)`,win:"Things drawn later go **on top**. That's true for everything in PICO-8."},
 {t:"pico",steps:["Type `cls(14)` and run it. Pink!","Try every number from 0 to 15 and find your favorite."],extra:"Print your name 3 times in 3 colors on a colored background."}
 ]},
{id:"shapes",title:"Shapes and drawing",learned:["Draw lines, rectangles, circles and ovals","Filled vs outline shapes","Things drawn later appear on top"],
 cards:[
 {t:"learn",say:"PICO-8 has paintbrushes for shapes. Each one needs **where** and **what color**. Read the comments, then run it.",code:`cls()
line(10,10,60,30,8)        -- line from (10,10) to (60,30)
rect(10,40,50,70,11)       -- box outline: two corners
rectfill(60,40,100,70,12)  -- filled box
circ(30,100,15,10)         -- circle: middle x,y and size
circfill(90,100,15,9)      -- filled circle`},
 {t:"learn",say:"**Rectangles use two corners**, not a width. Circles use the **middle** and a **radius** (how far from the middle to the edge).",compare:[{label:"Outline",code:`rect(x1,y1,x2,y2,c)
circ(x,y,r,c)`,note:"Just the edge."},{label:"Filled",code:`rectfill(x1,y1,x2,y2,c)
circfill(x,y,r,c)`,note:"Add **fill** to the name to color it in."}]},
 {t:"predict",code:`cls()
circfill(64,64,30,12)
circfill(64,64,10,8)`,q:"What does this draw?",opts:["A red dot inside a big blue circle","A blue dot inside a big red circle","Just a big blue circle"],a:0,why:"The red circle is drawn **second**, so it sits on top of the blue one."},
 {t:"code",task:"Draw a **sun**: a **yellow** (`10`) **filled** circle in the **top-right** area of the screen, at least **8** pixels big (radius 8 or more).",start:`cls(12) -- sky\n`,
  check:a=>{const s=a.calls("circfill").filter(c=>c.a[3]===10);if(!s.length)return a.called("circ",p=>p[3]===10)?"That's an outline. Use `circfill` to fill it in.":"Draw a yellow (10) filled circle with `circfill`.";
   if(!s.some(c=>c.a[0]>=64&&c.a[1]<=63))return"Move it to the top-right: x should be more than 64 and y less than 64.";if(!s.some(c=>c.a[2]>=8))return"Make it bigger: the third number (radius) should be 8 or more.";return true},
  hints:["`circfill(x, y, radius, color)`","Top-right means big x, small y. Try x=100, y=25."],answer:`cls(12) -- sky
circfill(100,25,12,10)`},
 {t:"fix",task:"This should draw green grass along the bottom, but it crashes. Read the error, then fix it.",start:`cls(12)
rectfill(0,100,127,127,3`,
  check:a=>a.called("rectfill",p=>p[4]===3&&p[1]>=90)?true:"Keep the same grass: rectfill from 0,100 to 127,127 in color 3.",hints:["Count the brackets. Every `(` needs a `)`."],answer:`cls(12)
rectfill(0,100,127,127,3)`},
 {t:"code",task:"Draw a **house**: a **brown** box (`rectfill`, color `4`) for the walls and a **red** roof (color `8`) made of `line`s or a shape on top.",start:`cls(12)
rectfill(0,100,127,127,3) -- grass
`,
  check:a=>{const w=a.calls("rectfill").filter(c=>c.a[4]===4);if(!w.length)return"Add the walls: `rectfill` with color 4 (brown).";const wall=w[0].a,top=Math.min(wall[1],wall[3]);
   const roof=a.calls().filter(c=>["line","rectfill","circfill","rect","ovalfill","oval","circ"].includes(c.f)&&c.a[c.a.length-1]===8);if(!roof.length)return"Now the roof: draw something red (color 8) on top.";
   const hi=roof.some(c=>{const ys=c.f.startsWith("circ")?[c.a[1]]:[c.a[1],c.a[3]];return Math.min(...ys)<top});return hi?true:"The roof should be **above** the walls. Remember: smaller y = higher up."},
  hints:["Walls: `rectfill(40,70,88,100,4)`","A triangle roof is two lines: `line(36,70,64,45,8)` and `line(64,45,92,70,8)`"],
  answer:`cls(12)
rectfill(0,100,127,127,3) -- grass
rectfill(40,70,88,100,4)  -- walls
line(36,70,64,45,8)       -- roof left
line(64,45,92,70,8)       -- roof right
rectfill(58,84,70,100,5)  -- door`,win:"Home sweet home!"},
 {t:"uses",say:"Shapes are everywhere in real games, even ones with fancy art:",items:[
  {name:"Health bar",text:"A dark box behind, a colored box on top whose width depends on health.",code:`cls()
hp=7 max_hp=10
rect(10,10,61,16,7)
rectfill(11,11,11+hp*5,15,8)
print("hp",64,11,7)`},
  {name:"Laser beam",text:"A thick laser is just two lines side by side.",code:`cls()
line(10,64,120,64,8)
line(10,65,120,65,14)
circfill(10,64,4,7)`},
  {name:"Shockwave",text:"Rings (circle outlines) of different sizes look like an explosion wave.",code:`cls()
circ(64,64,10,10)
circ(64,64,20,9)
circ(64,64,30,8)`},
  {name:"Menu button",text:"A box outline + text makes a button. A filled box behind it makes it look selected.",code:`cls(1)
rectfill(34,50,94,62,12)
print("start game",44,54,7)
rect(34,70,94,82,6)
print("options",50,74,6)`}]},
 {t:"pico",steps:["Draw the house in PICO-8.","Add a sun, a tree (brown rectfill + green circfill) and a cloud (white circfills that overlap)."],extra:"Try `oval(10,10,60,30,7)`: it draws an oval that fits in that box."}
 ]}
]});

WORLDS.push({name:"Boxes with names",color:"#008751",blurb:"Variables: give things names, change them, do math and pick random numbers.",missions:[
{id:"vars",title:"Variables are boxes",learned:["A variable is a named box that holds a value","`=` means put this into the box","The long way `x=x+1` and the short way `x+=1`"],
 cards:[
 {t:"learn",say:"A **variable** is a box with a name on it. You put something in, and later you look inside.",pic:BOX,text:"`score=0` means: get a box, write **score** on it, put **0** inside.\n\nThe `=` sign means **put into the box**. It doesn't mean \"equals\" like in math class."},
 {t:"learn",say:"Here the ball's position lives in the box `x`. Change `x=30` to `x=90` and run it again.",code:`x=30
cls()
circfill(x,64,8,8)`,after:"One name, used anywhere. That's why games use variables for everything: positions, score, lives, speed."},
 {t:"predict",code:`x=5
x=x+3
print(x)`,q:"What gets printed?",opts:["8","5","x+3"],a:0,why:"Read `x=x+3` as: take what's in x (5), add 3, put the answer (8) back into x."},
 {t:"code",task:"Make a variable called `size` that holds `20`. Then draw a blue (`12`) filled circle in the middle using `size` as the radius.",
  check:a=>{if(a.g("size")===undefined||a.g("size")===null)return"Make the box first: `size=20`";if(a.g("size")!==20)return"size should hold 20.";if(!a.has(/circfill\s*\([^)]*size/))return"Use the word `size` inside circfill instead of typing 20 again.";if(!a.called("circfill",p=>p[2]===20&&p[3]===12))return"Blue is color 12.";return true},
  hints:["Line 1: `size=20`","Line 2: `circfill(64,64,size,12)`"],answer:`size=20
circfill(64,64,size,12)`},
 {t:"learn",say:"Changing a box is so common that there's a **short-hand** for it. These do the same thing:",compare:[{label:"Long-hand",code:`x=x+1
lives=lives-1
speed=speed*2`},{label:"Short-hand",code:`x+=1
lives-=1
speed*=2`,note:"Read `x+=1` as \"add 1 to x\". Same result, less typing."}]},
 {t:"code",task:"`score` starts at `0`. Add `10` to it **twice**: once the **long** way, once the **short** way. Then print score.",start:`score=0
`,
  check:a=>{if(!a.has(/score\s*=\s*score\s*\+/))return"Use the long way once: `score=score+10`";if(!a.has(/score\s*\+=/))return"Use the short way once: `score+=10`";if(a.g("score")!==20)return`score ended up as ${a.g("score")}, but it should be 20.`;if(!a.called("print"))return"Don't forget to print it!";return true},
  hints:["Long: `score=score+10`","Short: `score+=10`"],answer:`score=0
score=score+10
score+=10
print(score)`},
 {t:"pico",steps:["Type the size circle code in PICO-8.","Change size to 40, then 5. Run each time."],extra:"Make two variables, x and y, and draw a circle at x,y. Change them to move it around."}
 ]},
{id:"types",title:"Words, numbers, true/false",learned:["Numbers, text (strings) and true/false (booleans)","Join text with `..`","nil means an empty box, and why that causes errors"],
 cards:[
 {t:"learn",say:"Boxes can hold different **kinds** of things:",text:"- **numbers**: `5`, `-3`, `0.5`\n- **text** (called a **string**): `\"hello\"` (always in quotes)\n- **true or false** (called a **boolean**): `alive=true`\n- **nil**: an empty box, nothing inside",code:`name="pip"
age=9
happy=true
print(name)
print(age)
print(happy)`},
 {t:"learn",say:"Two dots `..` **glue** text together. You can glue numbers onto text too.",code:`name="pip"
score=40
print("hi "..name.."!")
print("score: "..score)`},
 {t:"predict",code:`lives=3
print("lives: "..lives)`,q:"What appears on screen?",opts:["lives: 3","lives: lives","3"],a:0,why:"The text in quotes stays as it is; `lives` (no quotes) gets swapped for what's in the box."},
 {t:"code",task:"Make a box `name` with your name in it. Then print `hello ` glued to your name (like `hello sam`).",
  check:a=>{const n=a.g("name");if(typeof n!=="string"||!n.trim())return"Make the name box first: `name=\"sam\"` (with quotes).";if(!a.has(/\.\./))return"Glue the words together with `..`";if(!a.called("print",p=>String(p[0]).toLowerCase()===("hello "+n).toLowerCase()))return`Print exactly "hello " then the name. Don't forget the space after hello!`;return true},
  hints:["`\"hello \"..name` — notice the space inside the quotes."],answer:`name="sam"
print("hello "..name)`},
 {t:"learn",err:1,say:"If you use a box you never filled, it holds **nil** (nothing). Doing math with nothing crashes the game. Run this and read the message.",code:`score=0
print(scroe+1)`,after:"**nil errors are the #1 bug.** Usually it's a typo (scroe vs score) or a box you forgot to fill first."},
 {t:"fix",task:"Find and fix the typo so this prints `1`.",start:`score=0
score=scroe+1
print(score)`,check:a=>a.g("score")===1?true:"score should end up as 1. Look very carefully at each spelling.",answer:`score=0
score=score+1
print(score)`,alts:[{label:"Short-hand",code:`score=0
score+=1
print(score)`}]},
 {t:"pico",steps:["Make a box with your name and print a greeting.","On purpose, misspell a variable and run it. Read PICO-8's error message. It names the line!"],extra:"Print `name..\" has \"..lives..\" lives\"`"}
 ]},
{id:"math",title:"Math and random numbers",learned:["+ - * / and the remainder %","flr rounds down, rnd gives random numbers","mid keeps a number inside limits"],
 cards:[
 {t:"learn",say:"Math works like a calculator:",text:"- `+` add, `-` subtract, `*` times, `/` divide\n- `%` **remainder** after dividing: `7%3` is `1`\n- `flr(x)` rounds **down**: `flr(4.9)` is `4`",code:`print(5+2)
print(5*2)
print(7/2)
print(7%2)
print(flr(7/2))`},
 {t:"predict",code:`print(10%3)`,q:"What's printed?",opts:["1","3","3.333"],a:0,why:"10 ÷ 3 is 3 with **1 left over**. `%` gives you the leftover."},
 {t:"learn",say:"`rnd(n)` picks a **random** number from 0 up to (but not including) n. It has decimals, so wrap it in `flr` for whole numbers.\n\nRun this a few times!",code:`cls()
print(rnd(10))
print(flr(rnd(10)))
c=flr(rnd(16))
circfill(64,80,20,c)`},
 {t:"code",task:"Make a dice roll: put a random **whole** number from **1 to 6** into a box called `roll`, then print it.",
  check:a=>{const seen=new Set();for(let i=1;i<=80;i++){const b=a.rerun("srand("+i+")\n"+a.src);if(!b.ok)return b.err.say;const v=b.g("roll");if(typeof v!=="number")return"Put the number in a box called roll.";if(v!==Math.floor(v))return"roll has decimals. Use flr to round it down.";if(v<1||v>6)return`roll came out as ${v}. It must always be 1 to 6.`;seen.add(v)}
   if(!seen.has(1)||!seen.has(6))return"It never rolls a "+(!seen.has(1)?"1":"6")+". Check your numbers.";return true},
  hints:["`rnd(6)` gives 0 up to 5.999...","`flr(rnd(6))` gives 0 to 5. What do you add to get 1 to 6?"],answer:`roll=flr(rnd(6))+1
print(roll)`,alts:[{label:"Also works",code:`roll=flr(rnd(6)+1)
print(roll)`,note:"Adding 1 before or after flr gives the same result here."},{label:"PICO-8 extra",code:`roll=rnd({1,2,3,4,5,6})
print(roll)`,note:"Give `rnd` a list and it picks one item from it."}]},
 {t:"learn",say:"`mid(low, x, high)` keeps x between two limits. It's how games stop the player walking off the screen.",code:`x=200
x=mid(0,x,120)
print(x)  -- 120: too big, so it's stopped at 120`},
 {t:"code",task:"`x` starts at `200`. Use `mid` so x stays between `0` and `120`.",start:`x=200
`,check:a=>{if(!a.has(/mid\s*\(/))return"Use the mid function.";if(a.g("x")!==120)return`x is ${a.g("x")}; it should be 120.`;const b=a.rerun(a.src.replace(/x\s*=\s*200/,"x=-50"));if(b.g("x")!==0)return"It works for 200, but if x was -50 it should become 0. Check the order: mid(0,x,120).";return true},
  hints:["`x=mid(0,x,120)`"],answer:`x=200
x=mid(0,x,120)`,alts:[{skip:1,label:"Long-hand (no mid)",code:`x=200
if x<0 then x=0 end
if x>120 then x=120 end`,note:"Same result with two ifs (next world!). mid does it in one line."}]},
 {t:"uses",say:"Random numbers make games surprising:",items:[
  {name:"Random spawn",text:"Enemies appear at a random spot across the top.",code:`cls()
for i=1,8 do
 x=flr(rnd(120))
 spr(5,x,10)
end`},
  {name:"Lucky drop",text:"`rnd(1)<0.25` is true about 25% of the time: a 1-in-4 chance.",code:`cls()
if rnd(1)<0.25 then
 print("rare loot!",40,60,10)
else
 print("just a rock.",40,60,6)
end`},
  {name:"Twinkling stars",text:"Random spots, random colors.",code:`cls(1)
for i=1,60 do
 pset(rnd(128),rnd(128),rnd({6,7,12}))
end`}]},
 {t:"pico",steps:["In PICO-8, make the dice roll and run it lots of times (Ctrl+R).","Print `7%2` and `8%2`. Odd numbers have a remainder of 1!"],extra:"Draw a circle at a random x and y with a random color every time you run it."}
 ]}
]});

WORLDS.push({name:"Making choices",color:"#7e2553",blurb:"if, else, and, or: teach your code to decide things.",missions:[
{id:"if",title:"If this, then that",learned:["if asks a yes/no question","`==` asks \"are these the same?\"","The one-line if short-hand"],
 cards:[
 {t:"learn",say:"An `if` asks a **yes or no** question. If the answer is yes, the code inside runs. If not, it's skipped.",code:`score=12
cls()
if score>=10 then
 print("you win!",44,60,11)
end`,after:"Change `score=12` to `score=3` and run it. Nothing happens, because the answer was **no**."},
 {t:"learn",say:"Questions use these signs:",text:"- `==` same? (two equals!)\n- `!=` different?\n- `<` `>` less / more\n- `<=` `>=` less-or-same / more-or-same\n\n**One `=` puts something in a box. Two `==` asks a question.**"},
 {t:"predict",code:`lives=0
if lives>0 then
 print("still alive")
else
 print("game over")
end`,q:"What gets printed?",opts:["game over","still alive","both"],a:0,why:"0 is **not** more than 0, so the `else` part runs."},
 {t:"code",task:"`lives=0` is at the top. Write an `if` that sets `game_over` to `true` when lives **is** 0.",start:`lives=0

-- your if goes here
`,check:a=>{if(a.g("game_over")!==true)return a.has(/if/)?"game_over isn't true yet. Inside the if, write `game_over=true`.":"Start with `if lives==0 then`";const b=a.rerun(a.src.replace(/lives\s*=\s*0(?!\d)/,"lives=3"));if(b.g("game_over")===true)return"When lives is 3, game_over should NOT become true. Check your question.";return true},
  hints:["`if lives==0 then` ... `end`","Inside: `game_over=true`"],answer:`lives=0
if lives==0 then
 game_over=true
end`,alts:[{label:"Short-hand (one-line if)",code:`lives=0
if (lives==0) game_over=true`,note:"PICO-8 only: put the question in **round brackets** and you can skip `then` and `end`."},{label:"Shortest",code:`lives=0
game_over=lives==0`,note:"`lives==0` is already true or false, so you can store it directly."}]},
 {t:"learn",say:"The **one-line if** is a PICO-8 shortcut. Brackets around the question, and everything after it on that line is the \"then\" part.",compare:[{label:"Long-hand",code:`if x>127 then
 x=0
end`},{label:"Short-hand",code:`if (x>127) x=0`,note:"Brackets required! Great for tiny checks. Use the long way for anything bigger."}],text:"**Watch out:** the short-hand takes **everything** to the end of the line. So don't put it on the same line as a loop's `end`:\n\n`for e in all(list) do if (e.dead) del(list,e) count+=1 end` puts `count+=1` and the loop's `end` **inside** the if. Give the one-line if its own line."},
 {t:"fix",task:"This should print `ten!` but crashes. Fix it.",start:`score=10
if score=10 then
 print("ten!")
end`,check:a=>a.called("print",p=>p[0]==="ten!")?true:"It should print ten!",hints:["One `=` puts into a box. Questions need two: `==`"],answer:`score=10
if score==10 then
 print("ten!")
end`},
 {t:"pico",steps:["Type the score example in PICO-8 and run it.","Change the score and run it again."],extra:"Print `even` if a number is even, using `%` from World 2."}
 ]},
{id:"elseif",title:"Lots of choices",learned:["else runs when the answer is no","elseif checks more questions in order","Only the first true one runs"],
 cards:[
 {t:"learn",say:"`elseif` adds more questions. PICO-8 checks from the **top** and runs only the **first** one that's true.",code:`score=55
cls()
if score>=100 then
 print("gold!",54,60,10)
elseif score>=50 then
 print("silver!",50,60,6)
elseif score>=10 then
 print("bronze!",50,60,4)
else
 print("keep trying",42,60,7)
end`},
 {t:"predict",code:`hp=2
if hp<5 then
 print("hurt")
elseif hp<3 then
 print("danger!")
end`,q:"hp is 2. What's printed?",opts:["hurt","danger!","hurt and danger!"],a:0,why:"2 is less than 5, so the **first** one wins and the rest are skipped, even though 2<3 is also true. Order matters!"},
 {t:"code",task:"Set the color box `c` from health `hp`:\n- `8` (red) if hp is less than 3\n- `10` (yellow) if hp is less than 7\n- `11` (green) otherwise",start:`hp=5
`,check:a=>{for(const [h,want] of [[1,8],[2,8],[3,10],[5,10],[6,10],[7,11],[9,11]]){const b=a.rerun(a.src.replace(/hp\s*=\s*\d+/,"hp="+h));if(!b.ok)return b.err.say;if(b.g("c")!==want)return`When hp is ${h}, c should be ${want} but it's ${b.g("c")}.`}return true},
  hints:["Check the smallest number first: `if hp<3 then c=8`","Then `elseif hp<7 then c=10`, then `else c=11`"],answer:`hp=5
if hp<3 then
 c=8
elseif hp<7 then
 c=10
else
 c=11
end`,alts:[{label:"Short-hand",code:`hp=5
c = hp<3 and 8 or hp<7 and 10 or 11`,note:"The `and`/`or` trick (next mission) can squeeze choices into one line."}]},
 {t:"uses",say:"Choices power game rules:",items:[
  {name:"Health color",text:"The bar changes color as you get hurt.",code:`cls()
for hp=1,9 do
 if hp<3 then c=8 elseif hp<7 then c=10 else c=11 end
 rectfill(10,hp*12,10+hp*10,hp*12+8,c)
end`},
  {name:"Rank screen",text:"Different messages for different scores.",code:`score=72
cls(1)
if score>=90 then r="legend"
elseif score>=60 then r="hero"
else r="rookie" end
print("rank: "..r,40,60,7)`}]},
 {t:"pico",steps:["Write the medal code in PICO-8.","Try scores 5, 20, 60 and 150."],extra:"Add a platinum medal for 200+. Where does it need to go in the list?"}
 ]},
{id:"andor",title:"And, or, not",learned:["and: both must be true","or: at least one true","not flips true and false","`a and x or y` picks between two values"],
 cards:[
 {t:"learn",say:"Combine questions:",text:"- `and`: **both** must be true\n- `or`: **either** one is enough\n- `not`: flips it (true becomes false)",code:`x=50
has_key=true
cls()
if x>0 and x<128 then print("on screen") end
if has_key or x==99 then print("door opens") end
if not has_key then print("locked") end`},
 {t:"predict",code:`x=50
ok = x>0 and x<40`,q:"What's in `ok`?",opts:["false","true","50"],a:0,why:"50>0 is true, but 50<40 is false. `and` needs **both**."},
 {t:"code",task:"Set `on_screen` to `true` only when `x` is from `0` to `127` (both included). Otherwise it should be `false`.",start:`x=50
`,check:a=>{for(const [v,w] of [[50,true],[0,true],[127,true],[-5,false],[128,false],[300,false]]){const b=a.rerun(a.src.replace(/x\s*=\s*-?\d+/,"x="+v));if(!b.ok)return b.err.say;if(b.g("on_screen")!==w)return`When x is ${v}, on_screen should be ${w}.`}return true},
  hints:["You need two questions joined with `and`.","`x>=0 and x<=127`"],answer:`x=50
on_screen = x>=0 and x<=127`,alts:[{label:"Long-hand",code:`x=50
if x>=0 and x<=127 then
 on_screen=true
else
 on_screen=false
end`}]},
 {t:"learn",say:"A neat trick: `question and A or B` gives **A** if the answer is yes, **B** if it's no. Perfect for picking colors or words.",code:`alive=false
col = alive and 11 or 8
cls()
print(alive and "alive!" or "ouch!",50,60,col)`},
 {t:"code",task:"Use the trick: `msg` should be `\"winner\"` if `score` is 10 or more, otherwise `\"keep going\"`.",start:`score=12
`,check:a=>{for(const [v,w] of [[12,"winner"],[10,"winner"],[3,"keep going"]]){const b=a.rerun(a.src.replace(/score\s*=\s*\d+/,"score="+v));if(!b.ok)return b.err.say;if(b.g("msg")!==w)return`When score is ${v}, msg should be "${w}".`}return true},
  hints:["`msg = score>=10 and \"winner\" or \"keep going\"`"],answer:`score=12
msg = score>=10 and "winner" or "keep going"`,alts:[{label:"Long-hand",code:`score=12
if score>=10 then
 msg="winner"
else
 msg="keep going"
end`}]},
 {t:"uses",items:[
  {name:"Locked door",text:"Open only if you have the key AND you're standing at the door.",code:`has_key=true
near_door=true
cls()
if has_key and near_door then
 spr(11,60,60) print("open!",56,72,11)
else
 spr(11,60,60) print("locked",54,72,8)
end`},
  {name:"Game over",text:"End the game if you run out of lives OR time.",code:`lives=2 time_left=0
cls()
if lives==0 or time_left==0 then
 print("game over",46,60,8)
end`},
  {name:"Blinking",text:"`not` flips a switch on and off.",code:`function _update()
 if (flr(t()*30)%15==0) show=not show
end
function _draw()
 cls()
 if (show) print("press ❎",48,60,7)
end`}]},
 {t:"pico",steps:["Type the locked door example. Change has_key to false and run it."],extra:"Make a password check: `if pw==\"pico\" and tries<3 then`"}
 ]}
]});
})();
