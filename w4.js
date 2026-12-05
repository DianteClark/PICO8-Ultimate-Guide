/* Workshop part 1: Story & dialogue, Menus & UI */
(function(){
const KIT=`-- dialogue kit
function say(lines)
 talk={lines=lines,page=1,shown=0}
end
function update_talk()
 local line=talk.lines[talk.page]
 if talk.shown<#line then
  talk.shown+=0.5
  if (btnp(5)) talk.shown=#line
 elseif btnp(5) then
  talk.page+=1 talk.shown=0
  if (talk.page>#talk.lines) talk=nil
 end
end
function draw_talk()
 if (not talk) return
 rectfill(4,90,123,123,0)
 rect(4,90,123,123,7)
 print(sub(talk.lines[talk.page],1,talk.shown),8,96,7)
 if (talk.shown>=#talk.lines[talk.page] and t()%1<0.5) print("❎",114,116,10)
end`;
const MOVE=` if (btn(0)) p.x-=1
 if (btn(1)) p.x+=1
 if (btn(2)) p.y-=1
 if (btn(3)) p.y+=1`;
const ITEMS=`items={
 potion={name="potion",spr=22,desc="heals 2 hearts",heal=2},
 apple={name="apple",spr=24,desc="heals 1 heart",heal=1},
 sword={name="sword",spr=21,desc="a sharp blade"},
 key={name="old key",spr=10,desc="opens a door"},
 shield={name="shield",spr=23,desc="blocks one hit"},
}`;
const press=(every)=>i=>i%every===0?32:0;

WORLDS.push({section:"Game Systems Workshop",sectionBlurb:"Now put it all together. Each build-along takes the pieces you've learned and combines them into a system real games use: dialogue, cutscenes, inventories, shops, and whole genre starter kits.",
name:"Story & dialogue",color:"#0b5a6e",blurb:"Dialogue boxes, talking to characters, and cutscenes.",missions:[
{id:"dialogue",title:"Dialogue boxes",learned:["A dialogue box is data (a list of lines) + a box drawn last + ❎ to go on","Typewriter text with sub()","Freeze the game while someone is talking"],
 done:"You built a dialogue system. Almost every RPG, adventure and story game has one.",
 cards:[
 {t:"blueprint",say:"Every game system is made of the same few parts. Let's plan a **dialogue box** before writing any code:",parts:[
  {k:"Data",v:"A **list** of lines to say, which **page** we're on, and how many **letters** are showing."},
  {k:"Rules",v:"Letters appear one at a time. ❎ finishes the line, then goes to the next page. After the last page, close the box."},
  {k:"Draw",v:"A box drawn **last**, so it's on top of everything. The text inside. A blinking ❎ when you can go on."},
  {k:"State",v:"While someone's talking, the rest of the game **freezes**."}],uses:["lists","types","buttons","states"],
  text:"Thinking in these parts is the secret of game dev. Once you can split a feature into **data, rules, draw, input and state**, you can build almost anything."},
 {t:"learn",say:"Step 1: the box. A filled rectangle, then an outline on top, then the words. Drawn after everything else, so it covers the game.",code:`cls(12)
rectfill(0,80,127,127,3)   -- the game world
spr(25,60,72)
rectfill(4,90,123,123,0)   -- box
rect(4,90,123,123,7)       -- border
print("hello, traveler!",8,96,7)`},
 {t:"code",task:"Write `draw_box(x,y,w,h)`: a **black** (`0`) filled box from x,y that's w wide and h tall, with a **white** (`7`) border. Fill first, then the border on top.",start:`function draw_box(x,y,w,h)
 -- fill, then border
end

cls(12)
draw_box(10,80,107,40)
print("it works!",16,86,7)`,check:a=>{if(a.g("type(draw_box)")!=="function")return"Keep the function called draw_box.";a.e.calls.length=0;a.g("draw_box(10,20,50,30)");const c=a.calls();const ok2=(v,w)=>Math.abs(v-w)<=1;
   const fi=c.findIndex(x=>x.f==="rectfill"&&x.a[0]===10&&x.a[1]===20&&ok2(x.a[2],60)&&ok2(x.a[3],50)&&x.a[4]===0);const bi=c.findIndex(x=>x.f==="rect"&&x.a[0]===10&&x.a[1]===20&&ok2(x.a[2],60)&&ok2(x.a[3],50)&&x.a[4]===7);
   if(fi<0)return"draw_box(10,20,50,30) should draw rectfill(10,20,60,50,0). The second corner is x+w, y+h.";if(bi<0)return"Now the border: rect with the same corners in color 7.";if(bi<fi)return"Draw the fill first, then the border, or the fill covers the border.";return true},
  hints:["The far corner is `x+w,y+h`.","`rectfill(x,y,x+w,y+h,0)` then `rect(x,y,x+w,y+h,7)`"],answer:`function draw_box(x,y,w,h)
 rectfill(x,y,x+w,y+h,0)
 rect(x,y,x+w,y+h,7)
end

cls(12)
draw_box(10,80,107,40)
print("it works!",16,86,7)`},
 {t:"learn",say:"Step 2: **pages**. The lines live in a list. `page` says which one to show. ❎ goes to the next. Press ❎ to read it all.",code:`function _init()
 lines={"hello, traveler!","the cave is north.","take care!"}
 page=1 talking=true
end
function _update()
 if talking and btnp(5) then
  page+=1
  if (page>#lines) talking=false
 end
end
function _draw()
 cls(1)
 spr(25,60,60)
 if talking then
  rectfill(4,90,123,123,0) rect(4,90,123,123,7)
  print(lines[page],8,96,7)
  print("❎",114,116,10)
 end
end`},
 {t:"code",task:"Build it yourself: in `_update`, when `talking` is true and ❎ is **pressed**, go to the next page. After the last page, set `talking` to `false`.",start:`function _init()
 lines={"hello, traveler!","the cave is north.","take care!"}
 page=1 talking=true
end
function _update()
 -- next page on ❎, close after the last one
end
function _draw()
 cls(1)
 spr(25,60,60)
 if talking then
  rectfill(4,90,123,123,0) rect(4,90,123,123,7)
  print(lines[page],8,96,7)
  print("❎",114,116,10)
 end
end`,check:a=>{a.sim(3);if(a.e.err)return a.e.err.say;if(a.g("page")!==1)return"It should start on page 1 without pressing anything.";a.sim(1,32);if(a.g("page")!==2)return"Pressing ❎ should go to page 2: if talking and btnp(5) then page+=1";a.sim(1);a.sim(1,32);a.sim(1);a.sim(1,32);if(a.e.err)return a.e.err.say;if(a.g("talking")!==false)return"After the last page, set talking=false (when page>#lines).";const b=a.rerun(a.src);b.sim(8,32);if(b.g("page")!==2)return"Holding ❎ skipped several pages. Use btnp, not btn.";return true},
  hints:["`if talking and btnp(5) then` ... `end`","Inside: `page+=1` and `if (page>#lines) talking=false`"],answer:`function _init()
 lines={"hello, traveler!","the cave is north.","take care!"}
 page=1 talking=true
end
function _update()
 if talking and btnp(5) then
  page+=1
  if (page>#lines) talking=false
 end
end
function _draw()
 cls(1)
 spr(25,60,60)
 if talking then
  rectfill(4,90,123,123,0) rect(4,90,123,123,7)
  print(lines[page],8,96,7)
  print("❎",114,116,10)
 end
end`},
 {t:"learn",say:"Step 3: **typewriter text**. `talk.shown` counts how many letters to show, and `sub` cuts the line to that length. Pro touch: ❎ while it's typing shows the whole line at once.",code:KIT+`

function _init()
 say({"welcome to pico village!","the old well is haunted...","or so they say."})
end
function _update()
 if (talk) update_talk()
end
function _draw()
 cls(1)
 spr(25,60,60)
 draw_talk()
end`,after:"`say(lines)` starts a conversation from anywhere in your game. That's a reusable **kit**."},
 {t:"code",task:"Finish `update_talk()`:\n- If `talk.shown` is less than the line's length, add `0.5` to it (letters appear)\n- …and if ❎ is pressed while typing, show the whole line (`talk.shown=#line`)\n- Otherwise (line finished), ❎ goes to the next page with `shown` back at 0, and after the last page `talk=nil`",start:`function say(lines)
 talk={lines=lines,page=1,shown=0}
end
function update_talk()
 local line=talk.lines[talk.page]
 -- your code here
end
function draw_talk()
 if (not talk) return
 rectfill(4,90,123,123,0)
 rect(4,90,123,123,7)
 print(sub(talk.lines[talk.page],1,talk.shown),8,96,7)
end
function _init() say({"hi there!","nice day."}) end
function _update() if (talk) update_talk() end
function _draw() cls(1) spr(25,60,60) draw_talk() end`,check:a=>{a.sim(4);if(a.e.err)return a.e.err.say;if(a.g("talk.shown")!==2)return`After 4 frames, shown should be 2 (0.5 per frame). It's ${a.g("talk.shown")}.`;a.sim(40);const s=a.g("talk.shown");if(s<9||s>9.5)return`shown should stop at the line length (9 letters), but it's ${s}.`;a.sim(1,32);if(a.g("talk.page")!==2||a.g("talk.shown")!==0)return"When the line is finished, ❎ should go to page 2 and set shown back to 0.";a.sim(2);a.sim(1,32);if(a.g("talk.page")!==2)return"Pressing ❎ while typing should NOT change page. It should show the whole line.";if(a.g("talk.shown")<9)return"Pressing ❎ while typing should show the whole line: talk.shown=#line";a.sim(1);a.sim(1,32);if(a.g("talk")!==undefined)return"After the last page, set talk=nil to close it.";return true},
  hints:["`if talk.shown<#line then talk.shown+=0.5 if (btnp(5)) talk.shown=#line`","`elseif btnp(5) then talk.page+=1 talk.shown=0 if (talk.page>#talk.lines) talk=nil end`"],answer:`function say(lines)
 talk={lines=lines,page=1,shown=0}
end
function update_talk()
 local line=talk.lines[talk.page]
 if talk.shown<#line then
  talk.shown+=0.5
  if (btnp(5)) talk.shown=#line
 elseif btnp(5) then
  talk.page+=1 talk.shown=0
  if (talk.page>#talk.lines) talk=nil
 end
end
function draw_talk()
 if (not talk) return
 rectfill(4,90,123,123,0)
 rect(4,90,123,123,7)
 print(sub(talk.lines[talk.page],1,talk.shown),8,96,7)
end
function _init() say({"hi there!","nice day."}) end
function _update() if (talk) update_talk() end
function _draw() cls(1) spr(25,60,60) draw_talk() end`},
 {t:"learn",say:"Step 4: **freeze the world**. While `talk` exists, update the talk and `return` early, so the player can't walk away mid-sentence. The game is still **drawn** behind the box. Walk to the wizard and press ❎.",code:KIT+`

function _init() p={x=20,y=60} end
function _update()
 if talk then update_talk() return end   -- frozen while talking
${MOVE}
 if (abs(p.x-60)<12 and abs(p.y-60)<12 and btnp(5)) say({"you found me!","now try walking. you can't!","...until i stop talking."})
end
function _draw()
 cls(3)
 spr(25,60,60)
 spr(1,p.x,p.y)
 draw_talk()
end`},
 {t:"uses",say:"Extras that make dialogue feel polished:",items:[
  {name:"Name and portrait",text:"Store who's talking with each line. Draw a big portrait with sspr.",code:`lines={{"wizard","the stars are wrong tonight."},{"pip","what does that mean?"},{"wizard","trouble."}}
page=1
function _update() if (btnp(5)) page=page%#lines+1 end
function _draw()
 cls(1)
 local l=lines[page]
 rectfill(4,84,123,123,0) rect(4,84,123,123,7)
 sspr(l[1]=="wizard" and 8*9 or 8,l[1]=="wizard" and 8 or 0,8,8,8,90,24,24)
 print(l[1],38,90,10)
 print(l[2],38,100,7)
end`},
  {name:"Yes / no choice",text:"A question with a cursor. The answer changes what happens next.",code:`function _init() sel=1 answer=nil end
function _update()
 if (btnp(2) or btnp(3)) sel=3-sel
 if (btnp(5)) answer=sel==1 and "yes" or "no"
end
function _draw()
 cls(1)
 rectfill(4,80,123,123,0) rect(4,80,123,123,7)
 print("will you help me?",8,86,7)
 print((sel==1 and "> " or "  ").."yes",14,100,sel==1 and 10 or 6)
 print((sel==2 and "> " or "  ").."no",14,108,sel==2 and 10 or 6)
 if (answer) print("you said "..answer,30,40,11)
end`},
  {name:"Lines from one string",text:"Write a whole conversation as one string and cut it with split. Saves tokens!",code:`lines=split("hi!|i'm the mayor.|welcome to town.","|")
page=1
function _update() if (btnp(5)) page=page%#lines+1 end
function _draw() cls(1) print(lines[page],10,60,7) print("("..page.."/"..#lines..")",10,70,5) end`}]},
 {t:"pico",steps:["Copy the dialogue kit (say, update_talk, draw_talk) into a code tab of its own in PICO-8.","Call `say({\"...\",\"...\"})` from anywhere to start a conversation."],code:KIT,extra:"Add a sound blip (sfx) for every 2nd letter as it types."}
 ]},
{id:"npc",title:"Talking to characters",learned:["NPCs are records in a list: position, sprite and their lines","Check who's near you, then start their dialogue","Data-driven: a new character is one new line of data"],
 cards:[
 {t:"blueprint",say:"Now combine the dialogue box with things you already know to make characters you can talk to:",parts:[
  {k:"Data",v:"Each NPC (non-player character) is a record: `{x,y,spr,lines}`. All NPCs live in a list."},
  {k:"Rules",v:"If the player is **near** an NPC and presses ❎, start `say(npc.lines)`."},
  {k:"Draw",v:"Every NPC, plus a little ❎ bubble over the one you're standing next to."},
  {k:"State",v:"The dialogue kit already freezes the game while talking."}],uses:["many","touch","dialogue"]},
 {t:"code",task:"Write `near(a,b)`: return `true` if a and b are less than **12** pixels apart **both** across (x) and down (y).",start:`function near(a,b)
 -- your code here
end`,check:a=>{if(a.g("type(near)")!=="function")return"Keep the function called near.";for(const [s,w,d] of [["{x=10,y=10},{x=15,y=12}",true,"close together"],["{x=10,y=10},{x=30,y=10}",false,"20 apart across"],["{x=10,y=10},{x=10,y=40}",false,"30 apart down"],["{x=40,y=10},{x=30,y=5}",true,"close, but b is to the left"],["{x=10,y=10},{x=21,y=21}",true,"11 apart both ways"],["{x=10,y=10},{x=22,y=10}",false,"exactly 12 apart"]]){if(!!a.g(`near(${s})`)!==w)return`It's wrong when the two are ${d}: should be ${w}. Hint: use abs() so it works in both directions.`}return true},
  hints:["The gap across is `abs(a.x-b.x)`.","`return abs(a.x-b.x)<12 and abs(a.y-b.y)<12`"],answer:`function near(a,b)
 return abs(a.x-b.x)<12 and abs(a.y-b.y)<12
end`},
 {t:"code",task:"Everything's ready except the talking. In `_update`, loop over `npcs`: if the player is `near` one and ❎ is pressed, call `say(n.lines)`.",start:KIT+`

function near(a,b) return abs(a.x-b.x)<12 and abs(a.y-b.y)<12 end
function _init()
 p={x=52,y=60}
 npcs={
  {x=60,y=60,spr=25,lines={"i am the wizard.","seek the golden key."}},
  {x=100,y=30,spr=14,lines={"blub.","...blub?"}},
 }
end
function _update()
 if talk then update_talk() return end
${MOVE}
 -- talk to npcs here
end
function _draw()
 cls(3)
 for n in all(npcs) do
  spr(n.spr,n.x,n.y)
  if (near(p,n) and not talk) print("❎",n.x,n.y-8,10)
 end
 spr(1,p.x,p.y)
 draw_talk()
end`,check:a=>{a.sim(1,32);if(a.e.err)return a.e.err.say;const l=a.g("talk and talk.lines[1]");if(l!=="i am the wizard.")return"Standing next to the wizard and pressing ❎ should start his dialogue: say(n.lines)";const b=a.rerun(a.src.replace("p={x=52,y=60}","p={x=10,y=110}"));b.sim(1,32);if(b.g("talk")!==undefined)return"Far away from everyone, ❎ shouldn't start a conversation. Check near(p,n).";const c=a.rerun(a.src.replace("p={x=52,y=60}","p={x=96,y=34}"));c.sim(1,32);if(c.g("talk and talk.lines[1]")!=="blub.")return"Next to the slime, ❎ should start the slime's lines.";return true},
  hints:["`for n in all(npcs) do` ... `end`","Inside: `if near(p,n) and btnp(5) then say(n.lines) end`"],answer:KIT+`

function near(a,b) return abs(a.x-b.x)<12 and abs(a.y-b.y)<12 end
function _init()
 p={x=52,y=60}
 npcs={
  {x=60,y=60,spr=25,lines={"i am the wizard.","seek the golden key."}},
  {x=100,y=30,spr=14,lines={"blub.","...blub?"}},
 }
end
function _update()
 if talk then update_talk() return end
${MOVE}
 for n in all(npcs) do
  if near(p,n) and btnp(5) then
   say(n.lines)
  end
 end
end
function _draw()
 cls(3)
 for n in all(npcs) do
  spr(n.spr,n.x,n.y)
  if (near(p,n) and not talk) print("❎",n.x,n.y-8,10)
 end
 spr(1,p.x,p.y)
 draw_talk()
end`,win:"Notice: adding a third character is **one line of data**. No new code. That's called being **data-driven**, and it's how big games stay manageable."},
 {t:"uses",say:"Same system, different games:",items:[
  {name:"Quest giver",text:"The NPC says something different after you finish the quest. A flag picks which lines.",code:KIT+`
function _init() p={x=40,y=60} has_key=false end
function _update()
 if talk then update_talk() return end
${MOVE}
 if (abs(p.x-60)<12 and abs(p.y-60)<12 and btnp(5)) then
  if has_key then say({"you found it! thank you!"}) else say({"please find my key.","(press 🅾️ to cheat!)"}) end
 end
 if (btnp(4)) has_key=true
end
function _draw()
 cls(3) spr(25,60,60) spr(1,p.x,p.y)
 if (has_key) spr(10,4,4)
 draw_talk()
end`},
  {name:"Signs",text:"A sign is just an NPC with a different sprite and no walking. Same code!",code:KIT+`
function _init() p={x=20,y=60} signs={{x=60,y=60,lines={"<- village","dungeon ->"}}} end
function _update()
 if talk then update_talk() return end
${MOVE}
 for s in all(signs) do if (abs(p.x-s.x)<12 and abs(p.y-s.y)<12 and btnp(5)) say(s.lines) end
end
function _draw() cls(3) for s in all(signs) do rectfill(s.x,s.y,s.x+7,s.y+5,4) line(s.x+3,s.y+5,s.x+3,s.y+9,4) end spr(1,p.x,p.y) draw_talk() end`}]},
 {t:"pico",steps:["Add an npcs list to a PICO-8 game with the dialogue kit.","Give 3 characters different lines."],extra:"Make an NPC walk back and forth (patrol) and still be talkable."}
 ]},
{id:"cutscene",title:"Cutscenes",learned:["A cutscene is a coroutine script of steps","Helpers like move_to and talk_wait read like stage directions","Take control away from the player, then give it back"],
 cards:[
 {t:"blueprint",say:"A **cutscene** is a little play: characters walk, talk, wait. Combine coroutines (World 12) with the dialogue kit:",parts:[
  {k:"Data",v:"A **script**: a coroutine function that lists the steps in order."},
  {k:"Rules",v:"Each step keeps going until it's done (`yield()` waits one frame). Helpers: `wait(n)`, `move_to(actor,x)`, `talk_wait(lines)`."},
  {k:"Draw",v:"The normal game, plus black bars top and bottom so it feels like a movie."},
  {k:"State",v:"`state=\"cutscene\"`: the player can't move. When the script ends, back to `\"play\"`."}],uses:["coroutines","dialogue","states"]},
 {t:"learn",say:"Watch the whole thing. Press ❎ to get through the talking. Then you can walk!",code:KIT+`

function wait(n) for i=1,n do yield() end end
function move_to(a,tx)
 while a.x!=tx do a.x+=sgn(tx-a.x) yield() end
end
function talk_wait(lines)
 say(lines)
 while talk do yield() end
end
function scene()
 wait(20)
 move_to(wiz,70)
 talk_wait({"pip! there you are.","take this sword.","the slimes are back!"})
 has_sword=true
 wait(15)
 move_to(wiz,140)
 state="play"
end
function _init()
 p={x=30,y=64} wiz={x=-10,y=64}
 has_sword=false state="cutscene"
 c=cocreate(scene)
end
function _update()
 if talk then update_talk() end
 if state=="cutscene" then
  if (costatus(c)!="dead") coresume(c)
 else
${MOVE}
 end
end
function _draw()
 cls(3)
 spr(25,wiz.x,wiz.y)
 spr(1,p.x,p.y)
 if (has_sword) spr(21,p.x+6,p.y)
 if state=="cutscene" then
  rectfill(0,0,127,12,0) rectfill(0,115,127,127,0)
 end
 draw_talk()
end`},
 {t:"code",task:"Write `move_to(a,tx)`: move `a.x` **1 pixel per frame** toward `tx` (left or right), calling `yield()` after each step, until `a.x` equals `tx`.",start:`function move_to(a,tx)
 -- your code here
end
function script()
 move_to(hero,80)
 done=true
end
function _init()
 hero={x=20,y=60} done=false
 c=cocreate(script)
end
function _update()
 if (costatus(c)!="dead") coresume(c)
end
function _draw()
 cls(1) spr(1,hero.x,hero.y)
end`,check:a=>{a.sim(30);if(a.e.err)return a.e.err.say;const x=a.g("hero.x");if(x===20)return"The hero didn't move. Use a while loop: while a.x!=tx do ... yield() end";if(x===80)return"The hero teleported! Move 1 pixel, then yield(), so it takes many frames.";if(Math.abs(x-50)>2)return`After 30 frames the hero should be near x=50 (1 pixel per frame). It's at ${x}.`;a.sim(40);if(a.g("hero.x")!==80)return"The hero should stop exactly at 80.";if(a.g("done")!==true)return"After arriving, move_to should finish so the script carries on.";const b=a.rerun(a.src.replace("hero={x=20","hero={x=100"));b.sim(25);if(b.g("hero.x")!==80)return"It only works moving right. Starting at 100, the hero should walk LEFT to 80. Try sgn(tx-a.x).";return true},
  hints:["`while a.x!=tx do` ... `end`","Inside: `a.x+=sgn(tx-a.x)` then `yield()`"],answer:`function move_to(a,tx)
 while a.x!=tx do
  a.x+=sgn(tx-a.x)
  yield()
 end
end
function script()
 move_to(hero,80)
 done=true
end
function _init()
 hero={x=20,y=60} done=false
 c=cocreate(script)
end
function _update()
 if (costatus(c)!="dead") coresume(c)
end
function _draw()
 cls(1) spr(1,hero.x,hero.y)
end`,alts:[{label:"Long-hand",code:`function move_to(a,tx)
 while a.x!=tx do
  if a.x<tx then
   a.x+=1
  else
   a.x-=1
  end
  yield()
 end
end
function script()
 move_to(hero,80)
 done=true
end
function _init()
 hero={x=20,y=60} done=false
 c=cocreate(script)
end
function _update()
 if (costatus(c)!="dead") coresume(c)
end
function _draw()
 cls(1) spr(1,hero.x,hero.y)
end`}]},
 {t:"code",task:"Now **direct** the scene! Write `scene()` using the helpers: walk the wizard to `x=70`, then `talk_wait` with any lines you like, then set `has_sword=true`.",start:KIT+`

function wait(n) for i=1,n do yield() end end
function move_to(a,tx)
 while a.x!=tx do a.x+=sgn(tx-a.x) yield() end
end
function talk_wait(lines)
 say(lines)
 while talk do yield() end
end
function scene()
 -- direct your scene here
end
function _init()
 wiz={x=0,y=64} has_sword=false
 c=cocreate(scene)
end
function _update()
 if (talk) update_talk()
 if (costatus(c)!="dead") coresume(c)
end
function _draw()
 cls(3) spr(25,wiz.x,wiz.y) spr(1,90,64)
 if (has_sword) spr(21,96,64)
 draw_talk()
end`,check:a=>{let tf=-1,sf=-1,arrive=-1;for(let i=0;i<500;i++){a.sim(1,i>0&&i%25===0?32:0);if(a.e.err)return a.e.err.say;if(arrive<0&&a.g("wiz.x")===70)arrive=i;if(tf<0&&a.g("talk")!==undefined)tf=i;if(sf<0&&a.g("has_sword")===true)sf=i}
   if(arrive<0)return"The wizard never reaches x=70. Start with move_to(wiz,70).";if(tf<0)return"Nobody talks! Add talk_wait({\"...\"}) after the walk.";if(tf<arrive)return"The talking starts before the wizard arrives. Walk first, then talk.";if(sf<0)return"has_sword never becomes true. Set it after the talk.";if(sf<tf)return"The sword appears before the talking. Order matters: walk, talk, then the sword.";return true},
  hints:["Three lines: `move_to(wiz,70)`, `talk_wait({\"take this!\"})`, `has_sword=true`"],answer:KIT+`

function wait(n) for i=1,n do yield() end end
function move_to(a,tx)
 while a.x!=tx do a.x+=sgn(tx-a.x) yield() end
end
function talk_wait(lines)
 say(lines)
 while talk do yield() end
end
function scene()
 move_to(wiz,70)
 talk_wait({"it's dangerous to go alone.","take this!"})
 has_sword=true
end
function _init()
 wiz={x=0,y=64} has_sword=false
 c=cocreate(scene)
end
function _update()
 if (talk) update_talk()
 if (costatus(c)!="dead") coresume(c)
end
function _draw()
 cls(3) spr(25,wiz.x,wiz.y) spr(1,90,64)
 if (has_sword) spr(21,96,64)
 draw_talk()
end`,win:"Read your scene() out loud. It's a script! That's why coroutines are perfect for cutscenes."},
 {t:"uses",say:"More cutscene tools, all built the same way (a helper that loops and yields):",items:[
  {name:"Camera pan",text:"Slide the camera to show something far away, then back.",code:`function pan_to(tx) while abs(cam-tx)>0.5 do cam+=(tx-cam)*0.08 yield() end cam=tx end
function scene()
 for i=1,30 do yield() end
 pan_to(128) for i=1,40 do yield() end pan_to(0)
end
function _init() cam=0 c=cocreate(scene) end
function _update() if (costatus(c)!="dead") coresume(c) end
function _draw() cls() camera(cam,0) map(0,0,0,0,32,16) spr(10,160,96) camera() print("look! a key...",4,4,7) end`},
  {name:"Fade to black",text:"Darken every color step by step using a fade table and pal.",code:`dark={0,0,1,1,2,1,5,6,2,4,9,3,1,1,2,4}
function fade(steps)
 for s=0,steps do
  for c=0,15 do local d=c for k=1,s do d=dark[d+1] end pal(c,d) end
  for i=1,4 do yield() end
 end
end
function _init() c=cocreate(function() for i=1,30 do yield() end fade(4) end) end
function _update() if (costatus(c)!="dead") coresume(c) end
function _draw() cls(12) map(0,0,0,0,16,16) spr(1,60,60) end`}]},
 {t:"pico",steps:["Add wait, move_to and talk_wait to your dialogue kit tab.","Write a 4-step intro cutscene for one of your games."],extra:"Add a `face(actor,dir)` helper so characters turn to look at each other."}
 ]}
]});

WORLDS.push({name:"Menus & UI",color:"#065ab5",blurb:"Inventory windows, shops, hearts and everything drawn on top of the game.",missions:[
{id:"inventory",title:"Inventory window",learned:["An item database holds what each item IS; the bag holds what you HAVE","A pop-up window is drawn last and pauses the game","Grid slots, a cursor and an info panel","Using an item changes the game and removes it from the bag"],
 done:"You built a real inventory: data, a pop-up window, a cursor, info and using items. That's the same structure as inventories in big RPGs.",
 cards:[
 {t:"blueprint",say:"An inventory is one of the best examples of combining things. Here's the plan:",parts:[
  {k:"Data",v:"An **item database**: what each kind of item **is** (name, sprite, description, what it does).\n\nA **bag**: a list of the item ids you **have**."},
  {k:"Rules",v:"Arrows move a cursor. ❎ uses the item. 🅾️ closes the window. Bag holds 8 max."},
  {k:"Draw",v:"A window drawn **last**, on top of the game. 8 slots in a grid. A highlight on the selected slot. An info panel with the item's name and description."},
  {k:"State",v:"`inv_open`: while it's true, the game behind is **paused**."}],uses:["records","lists","grid","states","buttons"]},
 {t:"learn",say:"Step 1: the **item database**. Each item's facts live in one place. The bag only stores the **id** (like `\"potion\"`), and we look up the details when we need them.",code:ITEMS+`
bag={"potion","sword","apple"}

cls(1)
for i=1,#bag do
 local it=items[bag[i]]       -- look up the facts
 spr(it.spr,4,i*12)
 print(it.name..": "..it.desc,16,i*12+2,7)
end`,after:"Why not put the whole item in the bag? With 10 potions you'd copy the description 10 times. With ids, change the database once and every potion changes."},
 {t:"code",task:"Write `add_item(id)`: if the bag has **fewer than 8** things, add `id` and return `true`. If it's full, don't add it and return `false`.",start:ITEMS+`
bag={}

function add_item(id)
 -- your code here
end`,check:a=>{if(a.g("type(add_item)")!=="function")return"Keep the function called add_item.";if(a.g("(function() bag={} return add_item('key') end)()")!==true)return"Adding to an empty bag should return true.";if(a.g("(function() bag={} add_item('key') return bag[1] end)()")!=="key")return"The id should end up in the bag: add(bag,id)";const n=a.g("(function() bag={} for i=1,12 do add_item('apple') end return #bag end)()");if(n!==8)return`After adding 12 apples the bag has ${n}. It should stop at 8.`;if(a.g("(function() bag={} for i=1,8 do add_item('key') end return add_item('key') end)()")!==false)return"When the bag is full, return false (so the game can say \"bag is full!\").";return true},
  hints:["`if #bag<8 then` ... `end`","Inside: `add(bag,id) return true`. After the if: `return false`"],answer:ITEMS+`
bag={}

function add_item(id)
 if #bag<8 then
  add(bag,id)
  return true
 end
 return false
end`,alts:[{label:"Short-hand",code:ITEMS+`
bag={}

function add_item(id)
 if (#bag>=8) return false
 add(bag,id)
 return true
end`,note:"Check the problem first and leave early. Programmers call this a **guard**."}]},
 {t:"learn",say:"Step 2: the **window**. Dim the game behind with a fill pattern, then draw the box, then 8 slots in a 4×2 grid (a loop in a loop!), then each item's sprite.",code:ITEMS+`
bag={"potion","sword","apple","key","shield"}

function slot_xy(i)            -- slot number -> screen position
 return 20+((i-1)%4)*22, 30+flr((i-1)/4)*22
end
cls(3) map(0,0,0,0,16,16) spr(1,60,60)   -- the game
fillp(0b0101101001011010.1) rectfill(0,0,127,127,0) fillp()  -- dim it (.1 = gaps see-through)
rectfill(14,14,113,110,1) rect(14,14,113,110,7)
print("inventory",46,18,7)
for i=1,8 do
 local x,y=slot_xy(i)
 rect(x,y,x+17,y+17,13)
 if (bag[i]) spr(items[bag[i]].spr,x+5,y+5)
end`,after:"`slot_xy` turns a slot number into a position: `%4` gives the column, `flr(/4)` gives the row. You'll reuse it for the cursor."},
 {t:"code",task:"Write `draw_inventory()`: for slots **1 to 8**, draw a box (`rect`) at `slot_xy(i)` that's 17 pixels across, and if `bag[i]` has an item, draw its sprite inside.",start:ITEMS+`
bag={"potion","sword","apple"}
function slot_xy(i)
 return 20+((i-1)%4)*22, 30+flr((i-1)/4)*22
end

function draw_inventory()
 rectfill(14,14,113,110,1) rect(14,14,113,110,7)
 -- draw the 8 slots and the items here
end

cls(3)
draw_inventory()`,check:a=>{a.e.calls.length=0;a.g("draw_inventory()");if(a.e.err)return a.e.err.say;const r=a.calls("rect").filter(c=>c.a[0]!==14);if(r.length<8)return`I count ${r.length} slot boxes. Loop from 1 to 8 and draw a rect at slot_xy(i).`;const xs=new Set(r.map(c=>c.a[0]+","+c.a[1]));if(xs.size<8)return"All your slots are in the same place. Use local x,y=slot_xy(i).";const sp=a.calls("spr").map(c=>c.a[0]).sort().join(",");if(sp!=="21,22,24")return"Draw each item's sprite: items[bag[i]].spr. Only for slots that have something!";return true},
  hints:["`for i=1,8 do local x,y=slot_xy(i) rect(x,y,x+17,y+17,13) end`","Inside the loop: `if (bag[i]) spr(items[bag[i]].spr,x+5,y+5)`"],answer:ITEMS+`
bag={"potion","sword","apple"}
function slot_xy(i)
 return 20+((i-1)%4)*22, 30+flr((i-1)/4)*22
end

function draw_inventory()
 rectfill(14,14,113,110,1) rect(14,14,113,110,7)
 for i=1,8 do
  local x,y=slot_xy(i)
  rect(x,y,x+17,y+17,13)
  if bag[i] then
   spr(items[bag[i]].spr,x+5,y+5)
  end
 end
end

cls(3)
draw_inventory()`},
 {t:"code",task:"Make the **cursor** move. `sel` is the selected slot (1-8). In `update_inv()`: left `-1`, right `+1`, up `-4`, down `+4` (with **btnp**). Then keep it in range with `mid(1,sel,8)`.",start:`function _init() sel=1 end
function update_inv()
 -- move sel here
end
function _update() update_inv() end
function _draw()
 cls(1)
 for i=1,8 do
  local x,y=20+((i-1)%4)*22,30+flr((i-1)/4)*22
  rect(x,y,x+17,y+17,i==sel and 10 or 13)
 end
 print("slot "..sel,50,90,7)
end`,check:a=>{const step=(m)=>{a.sim(1,m);a.sim(1,0);return a.g("sel")};if(step(2)!==2)return"Right should move to the next slot: sel+=1";if(step(8)!==6)return"Down should jump 4 slots (to the row below): sel+=4";if(step(1)!==5)return"Left: sel-=1";if(step(4)!==1)return"Up: sel-=4";if(step(4)!==1||step(1)!==1)return"Use mid(1,sel,8) so sel never goes below 1.";for(let i=0;i<10;i++)step(2);if(a.g("sel")!==8)return"sel should never go above 8.";return true},
  hints:["`if (btnp(1)) sel+=1` and so on for the other three","Last line: `sel=mid(1,sel,8)`"],answer:`function _init() sel=1 end
function update_inv()
 if (btnp(0)) sel-=1
 if (btnp(1)) sel+=1
 if (btnp(2)) sel-=4
 if (btnp(3)) sel+=4
 sel=mid(1,sel,8)
end
function _update() update_inv() end
function _draw()
 cls(1)
 for i=1,8 do
  local x,y=20+((i-1)%4)*22,30+flr((i-1)/4)*22
  rect(x,y,x+17,y+17,i==sel and 10 or 13)
 end
 print("slot "..sel,50,90,7)
end`},
 {t:"code",task:"Write `use_item()`. Look up the selected item (`items[bag[sel]]`):\n- If it has `heal`: add it to `hp` (but not above `max_hp`), remove it from the bag with `deli(bag,sel)`, and set `msg` to something like `\"yum!\"`\n- If it doesn't heal: set `msg` to `\"can't use that\"` and keep it",start:ITEMS+`
bag={"apple","sword","potion"}
sel=1 hp=1 max_hp=5 msg=""

function use_item()
 local it=items[bag[sel]]
 if (not it) return
 -- your code here
end`,check:a=>{if(a.g("type(use_item)")!=="function")return"Keep use_item.";const r=a.g("(function() bag={'apple','sword'} sel=1 hp=1 max_hp=5 msg='' use_item() return {hp,#bag,bag[1],msg} end)()");if(!r)return"use_item crashed.";if(r[1]!==2)return`Using an apple (heal 1) with hp 1 should give hp 2, got ${r[1]}.`;if(r[2]!==1||r[3]!=="sword")return"The apple should be removed from the bag: deli(bag,sel)";const s=a.g("(function() bag={'sword'} sel=1 hp=1 max_hp=5 msg='' use_item() return {hp,#bag,msg} end)()");if(s[1]!==1||s[2]!==1)return"Using the sword shouldn't change hp or remove it.";if(!s[3])return"When an item can't be used, set msg to \"can't use that\".";const c=a.g("(function() bag={'potion'} sel=1 hp=4 max_hp=5 use_item() return hp end)()");if(c!==5)return`A potion (heal 2) at hp 4 should stop at max_hp 5, got ${c}. Try min(hp+it.heal,max_hp).`;return true},
  hints:["`if it.heal then` ... `else msg=\"can't use that\" end`","Inside: `hp=min(hp+it.heal,max_hp) deli(bag,sel) msg=\"yum!\"`"],answer:ITEMS+`
bag={"apple","sword","potion"}
sel=1 hp=1 max_hp=5 msg=""

function use_item()
 local it=items[bag[sel]]
 if (not it) return
 if it.heal then
  hp=min(hp+it.heal,max_hp)
  deli(bag,sel)
  msg="yum!"
 else
  msg="can't use that"
 end
end`},
 {t:"learn",say:"**All together now!** Walk around, press 🅾️ (Z) to open your bag. The game pauses, the window pops up on top, the info panel reads from the database. Use the apple and potion with ❎.",code:ITEMS+`
function slot_xy(i) return 20+((i-1)%4)*22, 30+flr((i-1)/4)*22 end
function _init()
 p={x=60,y=60} hp=2 max_hp=5
 bag={"apple","sword","potion","key"}
 inv_open=false sel=1 msg=""
end
function _update()
 if inv_open then update_inv() return end   -- game paused
${MOVE}
 if (btnp(4)) inv_open=true sel=1 msg=""
end
function update_inv()
 if (btnp(0)) sel-=1
 if (btnp(1)) sel+=1
 if (btnp(2)) sel-=4
 if (btnp(3)) sel+=4
 sel=mid(1,sel,8)
 if (btnp(4)) inv_open=false
 if (btnp(5)) use_item()
end
function use_item()
 local it=items[bag[sel]]
 if (not it) return
 if it.heal then hp=min(hp+it.heal,max_hp) deli(bag,sel) msg="you used the "..it.name
 else msg="can't use that here" end
end
function _draw()
 cls(3) map(0,0,0,0,16,16) spr(1,p.x,p.y)
 for i=1,max_hp do
  if (i>hp) pal(8,5)
  spr(6,i*9-7,2)
  pal()
 end
 if (inv_open) draw_inventory()
end
function draw_inventory()
 fillp(0b0101101001011010.1) rectfill(0,0,127,127,0) fillp()
 rectfill(14,14,113,118,1) rect(14,14,113,118,7)
 print("bag",58,19,7)
 for i=1,8 do
  local x,y=slot_xy(i)
  rect(x,y,x+17,y+17,i==sel and 10 or 13)
  if (bag[i]) spr(items[bag[i]].spr,x+5,y+5)
 end
 local it=items[bag[sel]]
 print(it and it.name or "(empty)",20,78,10)
 print(it and it.desc or "",20,86,6)
 print(msg,20,98,11)
 print("❎ use  🅾️ close",20,108,13)
end`},
 {t:"uses",say:"Inventory variations from real games:",items:[
  {name:"Stacks (x3)",text:"Store {id,count} so 3 potions take one slot.",code:`bag={{id="potion",n=3},{id="apple",n=1}}
function add_stack(id)
 for s in all(bag) do if s.id==id then s.n+=1 return end end
 add(bag,{id=id,n=1})
end
add_stack("potion") add_stack("key")
cls(1)
for i=1,#bag do print(bag[i].id.." x"..bag[i].n,10,i*10,7) end`},
  {name:"Treasure chest",text:"Open a chest and get a random item from a loot table.",code:`loot={"apple","apple","potion","shield"}
function _init() opened=false got="" end
function _update() if btnp(5) and not opened then opened=true got=rnd(loot) sfx(4) end end
function _draw()
 cls(1) spr(26,60,60)
 if (opened) print("you got: "..got,34,80,10) else print("press ❎ to open",32,80,7)
end`},
  {name:"Equipment",text:"An equipped item changes your stats. The HUD shows what's equipped.",code:`items={sword={spr=21,atk=3},stick={spr=12,atk=1}}
function _init() weapon="stick" end
function _update() if (btnp(5)) weapon=weapon=="stick" and "sword" or "stick" end
function _draw()
 cls(1) rect(2,2,13,13,7) spr(items[weapon].spr,4,4)
 print("attack: "..items[weapon].atk,18,6,7)
 print("❎ swap weapon",40,60,6)
end`}]},
 {t:"pico",steps:["Put the item database and inventory code on its own code tab in PICO-8.","Draw your own item sprites and add them to the database."],extra:"Make the 🅾️ button open the bag only when no one is talking (combine it with the dialogue kit!)."}
 ]},
{id:"shop",title:"A shop",learned:["A shop combines the inventory, a menu and money","Check every way a purchase can fail, and tell the player why","Messages that disappear after a moment use a timer"],
 cards:[
 {t:"blueprint",say:"A shop reuses the inventory pieces plus a menu:",parts:[
  {k:"Data",v:"`gold`, and a `stock` list: `{id,price}` for each thing for sale."},
  {k:"Rules",v:"Buying fails if you can't afford it **or** your bag is full. Otherwise take the gold and add the item."},
  {k:"Draw",v:"A window with the stock, prices, your gold, a cursor, and a message that fades after 2 seconds."},
  {k:"Input",v:"Up/down to choose, ❎ to buy, 🅾️ to leave."}],uses:["inventory","elseif","buttons"]},
 {t:"code",task:"Write `buy(i)` for `stock[i]`:\n- if `gold` is less than the price: `msg=\"not enough gold\"`\n- else if the bag already has 8 things: `msg=\"bag is full\"`\n- else take the gold, add the id to `bag`, and set `msg` to `\"bought!\"`",start:ITEMS+`
gold=10 bag={} msg=""
stock={{id="apple",price=3},{id="potion",price=8},{id="shield",price=20}}

function buy(i)
 local s=stock[i]
 -- your code here
end`,check:a=>{if(a.g("type(buy)")!=="function")return"Keep the function called buy.";const r=a.g("(function() gold=10 bag={} buy(1) return {gold,#bag,bag[1],msg} end)()");if(r[1]!==7||r[2]!==1||r[3]!=="apple")return"Buying an apple (3 gold) with 10 gold should leave 7 gold and an apple in the bag.";const p=a.g("(function() gold=10 bag={} msg='' buy(3) return {gold,#bag,msg} end)()");if(p[1]!==10||p[2]!==0)return"You can't afford the shield (20), so nothing should change.";if(p[3]!=="not enough gold")return"Set msg to \"not enough gold\" when you can't afford it.";const f=a.g("(function() gold=99 bag={1,2,3,4,5,6,7,8} msg='' buy(1) return {gold,#bag,msg} end)()");if(f[1]!==99||f[2]!==8)return"With a full bag (8 things), buying shouldn't take gold or add anything.";if(f[3]!=="bag is full")return"Set msg to \"bag is full\" when the bag has 8 things.";return true},
  hints:["`if gold<s.price then msg=\"not enough gold\"`","`elseif #bag>=8 then msg=\"bag is full\"`","`else gold-=s.price add(bag,s.id) msg=\"bought!\" end`"],answer:ITEMS+`
gold=10 bag={} msg=""
stock={{id="apple",price=3},{id="potion",price=8},{id="shield",price=20}}

function buy(i)
 local s=stock[i]
 if gold<s.price then
  msg="not enough gold"
 elseif #bag>=8 then
  msg="bag is full"
 else
  gold-=s.price
  add(bag,s.id)
  msg="bought!"
 end
end`},
 {t:"learn",say:"The full shop. Up/down to pick, ❎ to buy. Watch the message fade with a timer.",code:ITEMS+`
function _init()
 gold=25 bag={} sel=1 msg="" msg_t=0
 stock={{id="apple",price=3},{id="potion",price=8},{id="shield",price=20}}
end
function buy(i)
 local s=stock[i]
 if gold<s.price then msg="not enough gold" sfx(2)
 elseif #bag>=8 then msg="bag is full" sfx(2)
 else gold-=s.price add(bag,s.id) msg="bought "..items[s.id].name.."!" sfx(1) end
 msg_t=60
end
function _update()
 if (btnp(2)) sel-=1
 if (btnp(3)) sel+=1
 sel=mid(1,sel,#stock)
 if (btnp(5)) buy(sel)
 if (msg_t>0) msg_t-=1
end
function _draw()
 cls(4)
 rectfill(8,8,119,119,1) rect(8,8,119,119,7)
 print("shop",56,13,10)
 for i=1,#stock do
  local s,y=stock[i],20+i*16
  if (i==sel) rectfill(12,y-3,115,y+9,2)
  spr(items[s.id].spr,16,y-1)
  print(items[s.id].name,28,y+1,7)
  print(s.price.."g",100,y+1,gold>=s.price and 10 or 8)
 end
 print("gold: "..gold.."   bag: "..#bag.."/8",14,96,7)
 if (msg_t>0) print(msg,14,106,11)
end`},
 {t:"pico",steps:["Combine your shop with an NPC: talking to the shopkeeper opens the shop (set a state instead of calling say)."],extra:"Add selling: pick an item from your bag and get half its price back."}
 ]},
{id:"hud",title:"HUD and feedback",learned:["The HUD (heads-up display) shows game values; it never changes them","Draw it after camera() so it doesn't scroll","Floating numbers and bars give instant feedback"],
 cards:[
 {t:"blueprint",say:"The **HUD** is everything on top that tells the player what's going on: hearts, score, timers, boss health.",parts:[
  {k:"Data",v:"It only **reads** values the game already has: `hp`, `score`, `time_left`."},
  {k:"Draw",v:"Always **last**, and after `camera()` so it stays still while the world scrolls."},
  {k:"Rules",v:"Keep it small: the game is only 128 pixels. Use icons instead of words where you can."}],uses:["camera","for","pal"]},
 {t:"code",task:"Write `draw_hearts(hp,max_hp)`: draw `max_hp` hearts (sprite `6`) in a row at `x=2+(i-1)*9`, `y=2`. Hearts **above** hp are empty: draw them grey with `pal(8,5)`, then reset with `pal()`.",start:`function draw_hearts(hp,max_hp)
 -- your code here
end

cls(1)
draw_hearts(2,5)`,check:a=>{if(a.g("type(draw_hearts)")!=="function")return"Keep the function called draw_hearts.";a.e.calls.length=0;a.g("cls()");a.g("draw_hearts(2,5)");const h=a.calls("spr").filter(c=>c.a[0]===6);if(h.length!==5)return`draw_hearts(2,5) should draw 5 hearts, I see ${h.length}.`;if(!h.some(c=>c.a[1]===2&&c.a[2]===2)||!h.some(c=>c.a[1]===38))return"Put heart i at x=2+(i-1)*9, y=2.";if(a.pget(3,3)!==8)return"The first heart should be red (full).";if(a.pget(2+2*9+1,3)!==5)return"Heart 3 is above hp (2), so it should be grey: pal(8,5) before drawing it.";a.g("spr(6,100,100)");if(a.pget(101,101)!==8)return"Colors are still swapped after draw_hearts. Call pal() to reset.";return true},
  hints:["`for i=1,max_hp do` ... `end`","`if (i>hp) pal(8,5)` then `spr(6,2+(i-1)*9,2)` then `pal()`"],answer:`function draw_hearts(hp,max_hp)
 for i=1,max_hp do
  if (i>hp) pal(8,5)
  spr(6,2+(i-1)*9,2)
  pal()
 end
end

cls(1)
draw_hearts(2,5)`},
 {t:"learn",say:"**Floating damage numbers**: particles (World 8) + text. Each number floats up and fades. Press ❎ to hit the slime.",code:`function _init() pops={} hp=50 end
function _update()
 if btnp(5) then
  local d=flr(rnd(6))+3 hp=max(0,hp-d)
  add(pops,{x=58+rnd(8),y=50,txt="-"..d,life=30}) sfx(2)
 end
 for p in all(pops) do p.y-=0.5 p.life-=1 if (p.life<=0) del(pops,p) end
end
function _draw()
 cls(1)
 spr(14,60,60)
 rect(34,74,94,79,7) rectfill(35,75,35+hp*1.18,78,8)   -- boss-style bar
 for p in all(pops) do print(p.txt,p.x,p.y,p.life>10 and 10 or 9) end
 print("press ❎",48,100,6)
end`},
 {t:"uses",items:[
  {name:"Minimap",text:"Draw the map tiny: one pixel per tile, colored by what's there.",code:`function _draw()
 cls(1) map(0,0,0,0,16,16)
 rectfill(92,2,125,19,0)
 for y=0,15 do for x=0,31 do
  local t=mget(x,y)
  if (t!=0) pset(93+x,3+y,fget(t,0) and 5 or 11)
 end end
 pset(93+2,3+2,8)
end`},
  {name:"Score with zeros",text:"Arcade style: 000420.",code:`function pad(n,len) local s=tostr(n) while #s<len do s="0"..s end return s end
cls() print("score "..pad(420,6),4,4,7) print("hi "..pad(13370,6),78,4,10)`},
  {name:"Timer bar",text:"A bar that shrinks as time runs out, turning red at the end.",code:`function _init() tl=300 end
function _update() if (tl>0) tl-=1 end
function _draw()
 cls(1)
 rectfill(14,4,14+tl/3,8,tl<90 and 8 or 11)
 rect(13,3,115,9,7)
end`}]},
 {t:"pico",steps:["Add draw_hearts to your game and call it last in _draw, after camera()."],extra:"Make the hearts shake for a moment when you get hurt."}
 ]}
]});
})();
