/* app.js — PICO-8 Quest: map, missions, cards, challenges */
(function(){
"use strict";
const W=window.WORLDS||[];const $=(s,r=document)=>r.querySelector(s);const app=$("#app");
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const HANDBOOK="handbook/";
/* text: `code`, **bold**, blank line = new paragraph, "- " = bullet */
function md(s){if(!s)return"";const blocks=String(s).trim().split(/\n\s*\n/);
 return blocks.map(b=>{const lines=b.split("\n");
  if(lines.every(l=>/^\s*- /.test(l)))return"<ul>"+lines.map(l=>"<li>"+inl(l.replace(/^\s*- /,""))+"</li>").join("")+"</ul>";
  return"<p>"+lines.map(inl).join("<br>")+"</p>"}).join("")}
function inl(s){return esc(s).replace(/`([^`]+)`/g,(m,c)=>"<code>"+P8.hl(c.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&").replace(/&quot;/g,'"'))+"</code>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>")}

/* progress */
let PR={};try{PR=JSON.parse(localStorage.getItem("p8quest")||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem("p8quest",JSON.stringify(PR))}catch(e){}};
const ALL=[];W.forEach((w,wi)=>w.missions.forEach((m,mi)=>ALL.push({w,wi,m,mi})));
const nextMission=()=>ALL.find(x=>!(PR[x.m.id]&&PR[x.m.id].done))||ALL[0];
const totalStars=()=>Object.values(PR).reduce((a,p)=>a+(p.stars||0),0);

/* sprite as a little canvas (for Pip and sheet viewer) */
function sprImg(n,scale=6,cls=""){const c=document.createElement("canvas");c.width=8;c.height=8;c.className="spr "+cls;c.style.width=c.style.height=8*scale+"px";
 const x=c.getContext("2d");(P8.SPR[n]||[]).forEach((row,y)=>{for(let i=0;i<8;i++){const v=parseInt(row[i],16);if(v){x.fillStyle=P8.PAL[v];x.fillRect(i,y,1,1)}}});return c}
function pip(say,mood){const d=document.createElement("div");d.className="pip"+(mood?" "+mood:"");d.appendChild(sprImg(mood==="cheer"?18:1,6));
 const b=document.createElement("div");b.className="bubble";b.innerHTML=md(say);d.appendChild(b);return d}

/* ---------- keyboard -> buttons ---------- */
let ACTIVE=null; // engine receiving input
const KEYS={ArrowLeft:[0,0],ArrowRight:[0,1],ArrowUp:[0,2],ArrowDown:[0,3],z:[0,4],c:[0,4],n:[0,4],x:[0,5],v:[0,5],m:[0,5],s:[1,0],f:[1,1],e:[1,2],d:[1,3]};
function keyh(e,down){if(!ACTIVE||!ACTIVE.running)return;if(e.target&&(e.target.tagName==="TEXTAREA"||e.target.tagName==="INPUT"))return;const k=KEYS[e.key.length===1?e.key.toLowerCase():e.key];if(!k)return;e.preventDefault();const [p,b]=k;if(down){ACTIVE.btns[p]|=1<<b;ACTIVE.latch[p]|=1<<b}else ACTIVE.btns[p]&=~(1<<b)}
addEventListener("keydown",e=>keyh(e,true));addEventListener("keyup",e=>keyh(e,false));
addEventListener("blur",()=>{if(ACTIVE)ACTIVE.btns=[0,0]});

/* ---------- code editor with PICO-8 colours ---------- */
function editor(code,ro){
 const w=document.createElement("div");w.className="ed"+(ro?" ro":"");
 w.innerHTML=`<pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Code editor"${ro?" readonly":""}></textarea>`;
 const ta=$("textarea",w),pr=$("pre",w);ta.value=code||"";
 const paint=(errLine)=>{const lines=ta.value.split("\n");pr.innerHTML=lines.map((l,i)=>`<span class="ln${i+1===errLine?" bad":""}">${P8.hl(l)||" "}</span>`).join("\n")+"\n";fit()};
 const fit=()=>{ta.style.height="auto";ta.style.height=Math.max(ta.scrollHeight,pr.scrollHeight)+"px"};
 ta.addEventListener("input",()=>paint());
 ta.addEventListener("scroll",()=>{pr.scrollLeft=ta.scrollLeft});
 ta.addEventListener("keydown",e=>{if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();const s=ta.selectionStart;ta.setRangeText(" ",s,ta.selectionEnd,"end");paint()}});
 if(!ro){const tk=document.createElement("div");tk.className="tok";w.tok=tk;const upd=()=>{tk.textContent=P8.tokens(ta.value)+" / 8192 tokens"};ta.addEventListener("input",upd);upd();w.updTok=upd}
 w.get=()=>ta.value;w.set=v=>{ta.value=v;paint();if(w.updTok)w.updTok()};w.mark=l=>paint(l);w.ta=ta;
 requestAnimationFrame(()=>paint());paint();return w}

/* ---------- playground: editor + screen ---------- */
function playground(opts){
 const box=document.createElement("div");box.className="pg"+(opts.noEditor?" solo":"");
 const ed=opts.noEditor?null:editor(opts.code,opts.ro);
 const scr=document.createElement("div");scr.className="scr";
 scr.innerHTML=`<div class="tv"><canvas width="128" height="128" tabindex="0" aria-label="PICO-8 screen"></canvas><div class="idle"><span>Press <b>Run ▶</b></span></div></div>
  <div class="pad" hidden><div class="dpad"><button data-b="2" aria-label="up">▲</button><button data-b="0" aria-label="left">◀</button><button data-b="1" aria-label="right">▶</button><button data-b="3" aria-label="down">▼</button></div><div class="ab"><button data-b="4" aria-label="O button">O</button><button data-b="5" aria-label="X button">X</button></div></div>
  <div class="out" aria-live="polite"></div>`;
 const cv=$("canvas",scr),out=$(".out",scr),pad=$(".pad",scr),idle=$(".idle",scr);
 const bar=document.createElement("div");bar.className="bar";
 bar.innerHTML=`<button class="b run" type="button">Run ▶</button>${opts.noEditor||opts.ro?"":`<button class="b ghost reset" type="button">Start over</button>`}`;
 const meter=document.createElement("div");meter.className="meter";
 const E=new P8.Engine(cv,{cart:opts.cart==="work"&&window.STUDIO?STUDIO.cart:(opts.cart||null),onframe:()=>{if(E.frames%10===0){const c=E._api.stat(1);meter.innerHTML=`<span>CPU ${Math.round(c*100)}%</span><i style="width:${Math.min(100,c*100)}%;background:${c>0.9?"#ff004d":c>0.6?"#ffa300":"#00e436"}"></i>`}
   if(E.menu.length&&!menuEl.childElementCount)drawMenu()},onerror:er=>{out.innerHTML=`<div class="oops"><b>${er.line?"Line "+er.line+": ":""}</b>${esc(er.say)}<details><summary>PICO-8's exact words</summary><code>${esc(er.raw)}</code></details></div>`;if(ed)ed.mark(er.line)},
  onlog:s=>{const d=document.createElement("div");d.className="log";d.textContent=s;out.appendChild(d);while(out.children.length>6)out.firstChild.remove()},
  onstate:on=>{pad.hidden=!on;$(".run",bar).textContent=on?"Stop ■":"Run ▶";if(!on){menuEl.innerHTML=""}}});
 const menuEl=document.createElement("div");menuEl.className="pmenu";
 const drawMenu=()=>{menuEl.innerHTML=`<span>Pause menu:</span>`+E.menu.map(m=>`<button type="button" class="b ghost" data-i="${m.i}">${esc(m.label)}</button>`).join("")};
 menuEl.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&E.L)E.exec("__menu["+(+b.dataset.i)+"]()","menu")});
 const mpos=e=>{const r=cv.getBoundingClientRect();E.mouse.x=Math.max(0,Math.min(127,Math.floor((e.clientX-r.left)/r.width*128)));E.mouse.y=Math.max(0,Math.min(127,Math.floor((e.clientY-r.top)/r.height*128)))};
 cv.addEventListener("pointermove",mpos);
 cv.addEventListener("pointerdown",e=>{mpos(e);E.mouse.b|=e.button===2?2:e.button===1?4:1});
 cv.addEventListener("pointerup",e=>{E.mouse.b&=~(e.button===2?2:e.button===1?4:1)});
 cv.addEventListener("contextmenu",e=>e.preventDefault());
 cv.addEventListener("wheel",e=>{if(E.mem&&E.mem[0x5f2d]&1){e.preventDefault();E.mouse.w+=e.deltaY>0?-1:1}},{passive:false});
 cv.addEventListener("keydown",e=>{if(E.running&&E.mem&&E.mem[0x5f2d]&1&&e.key.length===1&&!KEYS[e.key.toLowerCase()]){E.keys.push(e.key);e.preventDefault()}else if(E.running&&E.mem&&E.mem[0x5f2d]&1&&e.key==="Enter"){E.keys.push("\r")}});
 box.engine=E;
 const run=()=>{if(E.running){E.stop();return}out.innerHTML="";if(ed)ed.mark(0);idle.hidden=true;ACTIVE=E;const src=ed?ed.get():opts.code;
  if(E.run(src)&&E.loops)cv.focus({preventScroll:true});if(opts.onrun)opts.onrun(src)};
 $(".run",bar).addEventListener("click",run);
 const rs=$(".reset",bar);if(rs)rs.addEventListener("click",()=>{ed.set(opts.code||"");out.innerHTML=""});
 pad.addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();E.btns[0]|=1<<+b.dataset.b;E.latch[0]|=1<<+b.dataset.b;b.setPointerCapture(e.pointerId)});
 const up=e=>{const b=e.target.closest("button");if(b)E.btns[0]&=~(1<<+b.dataset.b)};pad.addEventListener("pointerup",up);pad.addEventListener("pointercancel",up);
 cv.addEventListener("click",()=>{ACTIVE=E});
 const left=document.createElement("div");left.className="pgl";if(ed){left.appendChild(ed);if(ed.tok)left.appendChild(ed.tok)}left.appendChild(bar);
 scr.insertBefore(meter,$(".out",scr));scr.insertBefore(menuEl,$(".out",scr));
 box.appendChild(left);box.appendChild(scr);
 box.ed=ed;box.run=run;box.out=out;box.bar=bar;
 if(opts.autorun)setTimeout(run,50);
 return box}

/* ---------- checker API ---------- */
function makeApi(src,cartSel){
 const e=new P8.Engine(null,{silent:true,cart:cartSel==="work"&&window.STUDIO?STUDIO.cart:null});const ok=e.boot(src);
 const api={e,ok,err:e.err,src,
  calls:f=>e.calls.filter(c=>!f||c.f===f),
  called:(f,pred)=>e.calls.some(c=>c.f===f&&(!pred||pred(c.a))),
  count:(f,pred)=>e.calls.filter(c=>c.f===f&&(!pred||pred(c.a))).length,
  has:re=>re.test(src.replace(/--.*$/gm,"")),
  g:x=>e.g(x),sim:(n,h)=>e.sim(n,h),pget:(x,y)=>e.api().pget(x,y),
  rerun:s=>makeApi(s,cartSel),
  fresh:()=>{e.calls.length=0},
  drew:()=>e.calls.filter(c=>c.f!=="cls").length};
 return api}

/* ---------- cards ---------- */
const CARD={};
CARD.learn=(c,ctx)=>{const d=document.createElement("div");d.className="card learn";
 d.appendChild(pip(c.say,c.mood));if(c.text){const t=document.createElement("div");t.className="txt";t.innerHTML=md(c.text);d.appendChild(t)}
 if(c.pic){const p=document.createElement("div");p.className="pic";p.innerHTML=c.pic;d.appendChild(p)}
 if(c.sheet)d.appendChild(sheetView(c.sheet));
 if(c.palette)d.appendChild(paletteView());
 if(c.code){d.appendChild(playground({code:c.code,autorun:c.autorun,cart:c.cart}));if(c.after){const a=document.createElement("div");a.className="txt";a.innerHTML=md(c.after);d.appendChild(a)}}
 if(c.compare)d.appendChild(compareView(c.compare));
 ctx.ready(true);return d};

CARD.predict=(c,ctx)=>{const d=document.createElement("div");d.className="card predict";
 d.appendChild(pip(c.say||"Guess first, then check! What will happen?"));
 const code=document.createElement("div");code.className="ed ro static";code.innerHTML=`<pre>${P8.hl(c.code)}</pre>`;d.appendChild(code);
 const q=document.createElement("div");q.className="q";q.innerHTML=`<p class="qq">${inl(c.q)}</p><div class="opts">${c.opts.map((o,i)=>`<button type="button" class="opt" data-i="${i}">${inl(o)}</button>`).join("")}</div><div class="fb" aria-live="polite"></div>`;d.appendChild(q);
 let tries=0;
 q.addEventListener("click",e=>{const b=e.target.closest(".opt");if(!b||b.disabled)return;const i=+b.dataset.i;tries++;
  if(i===c.a){b.classList.add("right");q.querySelectorAll(".opt").forEach(x=>x.disabled=true);$(".fb",q).innerHTML=`<div class="yay"><b>${tries===1?"Spot on!":"Got it!"}</b> ${md(c.why)}</div>`;
   if(c.run!==false){const pg=playground({code:c.code,noEditor:true,autorun:true});d.appendChild(pg)}ctx.ready(true);ctx.stars(tries===1?1:0)}
  else{b.classList.add("wrong");b.disabled=true;$(".fb",q).innerHTML=`<div class="nope">${c.hint?inl(c.hint):"Not quite. Have another look at the code and try again!"}</div>`}});
 ctx.ready(false);return d};

CARD.code=(c,ctx)=>{const d=document.createElement("div");d.className="card code"+(c.fix?" fix":"");
 d.appendChild(pip(c.say||(c.fix?"Bug hunt! This code is broken. Can you fix it?":"Your turn! Type the code to complete the mission."),c.fix?"fixer":""));
 const task=document.createElement("div");task.className="task";task.innerHTML=`<div class="tag">${c.fix?"Bug hunt":"Your mission"}</div>${md(c.task)}`;d.appendChild(task);
 const hearts=document.createElement("div");hearts.className="hearts";d.appendChild(hearts);
 const pg=playground({code:c.start||"",cart:c.cart});d.appendChild(pg);
 const cb=document.createElement("button");cb.className="b go check";cb.type="button";cb.textContent="Check my code ✓";pg.bar.prepend(cb);
 const hb=document.createElement("button");hb.className="b ghost";hb.type="button";hb.textContent="Hint";pg.bar.appendChild(hb);
 const fb=document.createElement("div");fb.className="fb";fb.setAttribute("aria-live","polite");d.appendChild(fb);
 let fails=0,done=false,hintN=0;
 const drawHearts=()=>{hearts.innerHTML=`<span>Tries left:</span> `+[0,1,2].map(i=>`<i class="h${i<3-fails?"":" lost"}">♥</i>`).join("")};drawHearts();
 hb.addEventListener("click",()=>{const hs=c.hints||[];if(!hs.length){fb.innerHTML=`<div class="hint">Read the mission again, word by word. Every number matters!</div>`;return}
  fb.innerHTML=`<div class="hint"><b>Hint ${Math.min(hintN+1,hs.length)}:</b> ${inl(hs[Math.min(hintN,hs.length-1)])}</div>`;hintN++});
 const reveal=()=>{const alts=(c.alts||[]).map(a=>`<div class="alt"><div class="altl">${esc(a.label)}</div><div class="ed ro static"><pre>${P8.hl(a.code)}</pre></div>${a.note?`<p class="note">${inl(a.note)}</p>`:""}</div>`).join("");
  return `<div class="alt"><div class="altl">${done&&fails<3?"One way to write it":"Here's the answer"}</div><div class="ed ro static"><pre>${P8.hl(c.answer)}</pre></div></div>${alts?`<div class="altsh">Other ways to write it</div>`+alts:""}`};
 cb.addEventListener("click",()=>{if(done)return;const src=pg.ed.get();
  if(!pg.engine.running){pg.run()}
  const api=makeApi(src,c.cart);let r;
  if(!api.ok)r=(api.err.line?"Line "+api.err.line+": ":"")+api.err.say;
  else{try{r=c.check(api)}catch(e){r="Something in your code didn't behave as expected. ("+e.message+")"}}
  if(r===true){done=true;const st=fails===0?3:fails===1?2:1;ctx.stars(st);ctx.ready(true);
   fb.innerHTML=`<div class="yay big"><div class="stars">${"★".repeat(st)}${"☆".repeat(3-st)}</div><b>${["","Nice work!","Great job!","Perfect!"][st]}</b> ${md(c.win||"Mission step complete.")}</div>${c.answer?`<details class="others"><summary>See other ways to write it</summary>${reveal()}</details>`:""}`;
   cb.disabled=true;cb.textContent="Done ✓";}
  else{fails++;drawHearts();
   if(fails>=3){done=true;ctx.ready(true);ctx.stars(0);cb.disabled=true;
    fb.innerHTML=`<div class="nope"><b>Not this time, and that's okay!</b> ${inl(String(r))}</div><div class="reveal"><p>Here's the answer. Read it line by line, then press <b>Use this answer</b> and run it to watch it work.</p>${reveal()}<button class="b go use" type="button">Use this answer</button></div>`;
    $(".use",fb).addEventListener("click",()=>{pg.ed.set(c.answer);pg.engine.stop();pg.run()})}
   else fb.innerHTML=`<div class="nope"><b>Not yet!</b> ${inl(String(r))} <span class="small">${3-fails} ${3-fails===1?"try":"tries"} left. Press <b>Hint</b> if you're stuck.</span></div>`}
 });
 ctx.ready(false);return d};

const MID={};ALL.forEach(x=>MID[x.m.id]=x);
CARD.blueprint=(c,ctx)=>{const d=document.createElement("div");d.className="card blueprint";
 d.appendChild(pip(c.say||"Every game system is made of the same few parts. Here's the plan:"));
 const g=document.createElement("div");g.className="bp";
 g.innerHTML=c.parts.map(p=>`<div class="bpp bp-${esc(p.k.toLowerCase().split(" ")[0])}"><div class="bpk">${esc(p.k)}</div>${md(p.v)}</div>`).join("");d.appendChild(g);
 if(c.uses&&c.uses.length){const u=document.createElement("div");u.className="ingr";u.innerHTML=`<div class="altl">Ingredients (missions this uses)</div><div class="chips">${c.uses.map(id=>{const x=MID[id];return x?`<a class="chip" href="#m-${id}" style="--wc:${x.w.color}">${esc(x.m.title)}<small>World ${x.wi+1}</small></a>`:""}).join("")}</div>`;d.appendChild(u)}
 if(c.text){const t=document.createElement("div");t.className="txt";t.innerHTML=md(c.text);d.appendChild(t)}
 ctx.ready(true);return d};
CARD.studio=(c,ctx)=>{const d=document.createElement("div");d.className="card studiocard";
 d.appendChild(pip(c.say||"Time to make something!"));
 if(c.task){const task=document.createElement("div");task.className="task";task.innerHTML=`<div class="tag">${c.check?"Your mission":"Free practice"}</div>${md(c.task)}`;d.appendChild(task)}
 if(c.text){const t=document.createElement("div");t.className="txt";t.innerHTML=md(c.text);d.appendChild(t)}
 const S=window.STUDIO;const make={sprite:S.spriteEditor,map:S.mapEditor,sfx:S.sfxEditor,music:S.musicEditor}[c.tool];
 const ed=make(Object.assign({},c.opts||{}));d.appendChild(ed);
 if(c.preview){d.appendChild(playground({code:c.preview,cart:"work",ro:!!c.previewRo}))}
 if(!c.check){ctx.ready(true);return d}
 const hearts=document.createElement("div");hearts.className="hearts";d.appendChild(hearts);
 const bar=document.createElement("div");bar.className="bar";bar.innerHTML=`<button class="b go check" type="button">Check my work ✓</button><button class="b ghost hint" type="button">Hint</button>`;d.appendChild(bar);
 const fb=document.createElement("div");fb.className="fb";fb.setAttribute("aria-live","polite");d.appendChild(fb);
 let fails=0,done=false,hn=0;const dh=()=>{hearts.innerHTML=`<span>Tries left:</span> `+[0,1,2].map(i=>`<i class="h${i<3-fails?"":" lost"}">♥</i>`).join("")};dh();
 $(".hint",bar).onclick=()=>{const hs=c.hints||["Look at the mission again, one part at a time."];fb.innerHTML=`<div class="hint"><b>Hint ${Math.min(hn+1,hs.length)}:</b> ${inl(hs[Math.min(hn,hs.length-1)])}</div>`;hn++};
 const cb=$(".check",bar);
 cb.onclick=()=>{if(done)return;let r;try{r=c.check(S.H)}catch(e){r="Something went wrong checking: "+e.message}
  if(r===true){done=true;const st=fails===0?3:fails===1?2:1;ctx.stars(st);ctx.ready(true);cb.disabled=true;cb.textContent="Done ✓";
   fb.innerHTML=`<div class="yay big"><div class="stars">${"★".repeat(st)}${"☆".repeat(3-st)}</div><b>${["","Nice work!","Great job!","Perfect!"][st]}</b> ${md(c.win||"It's saved in your work cartridge.")}</div>`;return}
  fails++;dh();
  if(fails>=3){done=true;ctx.ready(true);ctx.stars(0);cb.disabled=true;
   fb.innerHTML=`<div class="nope"><b>Not this time, and that's okay!</b> ${inl(String(r))}</div>${c.example?`<div class="reveal"><p>${inl(c.exampleNote||"Want to see one way to do it? This puts an example into your work cartridge, replacing what's in that slot.")}</p><button class="b go use" type="button">Show me an example</button></div>`:""}`;
   const u=$(".use",fb);if(u)u.onclick=()=>{c.example(S.H);S.changed();ed.render();u.textContent="Example loaded ✓";u.disabled=true}}
  else fb.innerHTML=`<div class="nope"><b>Not yet!</b> ${inl(String(r))} <span class="small">${3-fails} ${3-fails===1?"try":"tries"} left.</span></div>`};
 ctx.ready(false);return d};
CARD.fix=(c,ctx)=>CARD.code(Object.assign({fix:true},c),ctx);
CARD.uses=(c,ctx)=>{const d=document.createElement("div");d.className="card uses";
 d.appendChild(pip(c.say||"Here's where real games use this:"));
 const tabs=document.createElement("div");tabs.className="tabs";tabs.setAttribute("role","tablist");
 tabs.innerHTML=c.items.map((it,i)=>`<button type="button" role="tab" aria-selected="${i===0}" data-i="${i}">${esc(it.name)}</button>`).join("");d.appendChild(tabs);
 const body=document.createElement("div");d.appendChild(body);
 const show=i=>{tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",+b.dataset.i===i));const it=c.items[i];body.innerHTML=`<div class="txt">${md(it.text)}</div>`;body.appendChild(playground({code:it.code}))};
 tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(b)show(+b.dataset.i)});show(0);ctx.ready(true);return d};

CARD.pico=(c,ctx)=>{const d=document.createElement("div");d.className="card pico";
 d.appendChild(pip(c.say||"Now try it in the real PICO-8!"));
 const s=document.createElement("div");s.className="steps";
 s.innerHTML=`<div class="tag">In real PICO-8</div><ol>${c.steps.map((x,i)=>`<li><label><input type="checkbox"> <span>${inl(x)}</span></label></li>`).join("")}</ol>${c.code?`<div class="ed ro static"><button class="b ghost cp" type="button">Copy</button><pre>${P8.hl(c.code)}</pre></div>`:""}${c.extra?`<div class="extra"><b>Bonus challenge:</b> ${inl(c.extra)}</div>`:""}`;
 d.appendChild(s);const cp=$(".cp",s);if(cp)cp.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(c.code);cp.textContent="Copied!"}catch(e){cp.textContent="Select & copy"}setTimeout(()=>cp.textContent="Copy",1500)});
 ctx.ready(true);return d};

function sheetView(list){const d=document.createElement("div");d.className="sheet";
 (list===true?Object.keys(P8.SPRITE_NAMES).map(Number):list).forEach(n=>{const f=document.createElement("figure");f.appendChild(sprImg(n,5));const cap=document.createElement("figcaption");cap.innerHTML=`<b>${n}</b> ${esc(P8.SPRITE_NAMES[n])}`;f.appendChild(cap);d.appendChild(f)});return d}
function paletteView(){const d=document.createElement("div");d.className="palv";const N=["black","dark blue","purple","dark green","brown","dark grey","light grey","white","red","orange","yellow","green","blue","lavender","pink","peach"];
 d.innerHTML=P8.PAL.map((c,i)=>`<div style="background:${c};color:${[0,1,2,3,4,5,8,13].includes(i)?"#fff1e8":"#1d2b53"}"><b>${i}</b><span>${N[i]}</span></div>`).join("");return d}
function compareView(list){const d=document.createElement("div");d.className="cmp";
 d.innerHTML=list.map(x=>`<div class="cmpi"><div class="altl">${esc(x.label)}</div><div class="ed ro static"><pre>${P8.hl(x.code)}</pre></div>${x.note?`<p class="note">${inl(x.note)}</p>`:""}</div>`).join("");return d}

/* ---------- screens ---------- */
function stopAll(){document.querySelectorAll(".pg").forEach(p=>p.engine&&p.engine.stop())}
function showMap(){stopAll();document.title="PICO-8 Quest";const nx=nextMission();const done=ALL.filter(x=>PR[x.m.id]&&PR[x.m.id].done).length;
 app.innerHTML=`<header class="top"><div class="brand"></div><div class="tt"><h1>PICO-8 Quest</h1><p>Learn to code games, one mission at a time. Keep PICO-8 open beside this page.</p></div>
 <div class="stats"><div><b>${totalStars()}</b><span>stars</span></div><div><b>${done}/${ALL.length}</b><span>missions</span></div></div></header>
 <section class="cont"><button class="b go big" type="button" id="go">${done?"Continue":"Start"}: ${esc(nx.m.title)} →</button><a class="hb" href="${HANDBOOK}">Grown-up handbook</a></section>
 <div class="worlds">${W.map((w,wi)=>`${w.section?`<div class="sect"><h2>${esc(w.section)}</h2><p>${esc(w.sectionBlurb||"")}</p></div>`:""}<section class="world" style="--wc:${w.color}"><div class="wh"><div class="wn">World ${wi+1}</div><h2>${esc(w.name)}</h2><p>${esc(w.blurb)}</p></div>
  <ol class="path">${w.missions.map((m,mi)=>{const p=PR[m.id]||{};const st=p.stars||0;const isNext=m.id===nx.m.id;
   return `<li><a href="#m-${m.id}" class="node${p.done?" done":""}${isNext?" next":""}"><span class="dot">${p.done?"✓":mi+1}</span><span class="nm">${esc(m.title)}</span><span class="st" aria-label="${st} stars">${p.done?("★".repeat(Math.min(3,Math.round(st/Math.max(1,p.max||1)*3)))||"✓"):""}</span></a></li>`}).join("")}</ol></section>`).join("")}</div>
 <footer class="foot"><p>Progress is saved in this browser. <button type="button" class="linkb" id="wipe">Reset progress</button></p></footer>`;
 $(".brand").appendChild(sprImg(1,7));
 $("#go").addEventListener("click",()=>location.hash="m-"+nx.m.id);
 $("#wipe").addEventListener("click",e=>{if(e.target.dataset.sure){PR={};save();showMap()}else{e.target.dataset.sure=1;e.target.textContent="Tap again to erase everything"}});
 window.scrollTo(0,0)}

function showMission(id){stopAll();const idx=ALL.findIndex(x=>x.m.id===id);if(idx<0)return showMap();const {w,wi,m,mi}=ALL[idx];
 document.title=m.title+" · PICO-8 Quest";
 const cards=m.cards.concat([{t:"end"}]);let i=0;const earned={};
 app.innerHTML=`<header class="mbar" style="--wc:${w.color}"><a href="#map" class="back" aria-label="Back to map">← Map</a><div class="mt"><span>World ${wi+1} · Mission ${mi+1}</span><b>${esc(m.title)}</b></div><div class="dots" aria-hidden="true">${cards.map((_,k)=>`<i data-k="${k}"></i>`).join("")}</div></header>
 <main class="stage" id="stage"></main><nav class="nextbar"><button class="b ghost" id="prev" type="button">← Back</button><span class="cnt" id="cnt"></span><button class="b go" id="next" type="button">Next →</button></nav>`;
 const stage=$("#stage"),nb=$("#next"),pb=$("#prev");
 const render=()=>{stopAll();stage.innerHTML="";const c=cards[i];
  document.querySelectorAll(".dots i").forEach((d,k)=>{d.className=k<i?"on":k===i?"cur":""});$("#cnt").textContent=(i+1)+" / "+cards.length;pb.disabled=i===0;
  if(c.t==="end"){const st=Object.values(earned).reduce((a,b)=>a+b,0)+1;const max=1+m.cards.filter(x=>x.t==="code"||x.t==="fix").length*3+m.cards.filter(x=>x.t==="predict").length;
   PR[m.id]={done:true,stars:Math.max(st,(PR[m.id]||{}).stars||0),max};save();
   const nx=ALL[idx+1];const d=document.createElement("div");d.className="card end";
   d.appendChild(pip(m.done||"Mission complete! You did it!","cheer"));
   d.insertAdjacentHTML("beforeend",`<div class="trophy"><div class="stars">★ ${st}</div><p>stars earned</p><small>Including 1 for finishing. Redo a mission any time to earn more.</small></div>${m.learned?`<div class="learned"><h3>What you can do now</h3>${md(m.learned.map(x=>"- "+x).join("\n"))}</div>`:""}`);
   stage.appendChild(d);nb.textContent=nx?"Next mission →":"Back to map";nb.disabled=false;nb.onclick=()=>{location.hash=nx?"m-"+nx.m.id:"map"};window.scrollTo(0,0);return}
  nb.textContent="Next →";nb.onclick=go;
  const ctx={ready:ok=>{nb.disabled=!ok;nb.classList.toggle("wait",!ok)},stars:n=>{earned[i]=n}};
  stage.appendChild(CARD[c.t](c,ctx));
  if(!nb.disabled)nb.classList.remove("wait");
  if(nb.disabled){const sk=document.createElement("button");sk.type="button";sk.className="linkb skip";sk.textContent="Skip this step";sk.onclick=()=>{ctx.ready(true);sk.remove()};stage.appendChild(sk)}
  window.scrollTo(0,0)};
 const go=()=>{if(i<cards.length-1){i++;render()}};
 pb.onclick=()=>{if(i>0){i--;render()}};
 render()}

window.P8Q={makeApi};
function route(){const h=location.hash.slice(1);if(h.startsWith("m-"))showMission(h.slice(2));else showMap()}
addEventListener("hashchange",route);route();
})();
