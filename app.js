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
 const task=document.createElement("div");task.className="task";task.innerHTML=`<div class="tag">${c.tag||(c.fix?"Bug hunt":"Your mission")}</div>${md(c.task)}`;d.appendChild(task);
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


/* boss: goals checklist, no hints; a solution can be revealed after 3 misses */
function bossRun(c,src){const res=[];for(const [label,fn] of c.checks){const a=makeApi(src,c.cart);if(!a.ok){res.push((a.err.line?"Line "+a.err.line+": ":"")+a.err.say);continue}let r;try{r=fn(a);if(r!==true&&a.e.err)r=a.e.err.say}catch(e){r="Something didn't behave as expected. ("+e.message+")"}res.push(r===true?true:String(r||"Not yet."))}return res}
CARD.boss=(c,ctx)=>{const d=document.createElement("div");d.className="card code bosscard";
 d.appendChild(pip(c.say||"**Boss level!** No hints this time. Tick off every goal.","fixer"));
 const task=document.createElement("div");task.className="task";task.innerHTML=`<div class="tag">♛ Boss</div>${md(c.goal)}`;d.appendChild(task);
 const list=document.createElement("ul");list.className="goals";list.innerHTML=c.checks.map(([l])=>`<li><i>○</i><span>${inl(l)}</span></li>`).join("");d.appendChild(list);
 const pg=playground({code:c.start||"",cart:c.cart});d.appendChild(pg);
 const cb=document.createElement("button");cb.className="b go check";cb.type="button";cb.textContent="Fight! Check my code";pg.bar.prepend(cb);
 const fb=document.createElement("div");fb.className="fb";fb.setAttribute("aria-live","polite");d.appendChild(fb);
 let fails=0,done=false;
 cb.addEventListener("click",()=>{if(done)return;const src=pg.ed.get();if(!pg.engine.running)pg.run();
  const res=bossRun(c,src);let first=null;
  list.querySelectorAll("li").forEach((li,i)=>{const ok=res[i]===true;li.className=ok?"ok":"no";li.firstChild.textContent=ok?"✓":"✗";if(!ok&&first===null)first=i});
  const n=res.filter(r=>r===true).length;
  if(first===null){done=true;const st=fails===0?3:fails<3?2:1;ctx.stars(st);ctx.ready(true);if(fails===0){PR._ev=PR._ev||{};PR._ev.flawless=1;save()}
   fb.innerHTML=`<div class="yay big"><div class="stars">${"★".repeat(st)}${"☆".repeat(3-st)}</div><b>Boss defeated!</b> Every goal ticked.</div>${c.answer?`<details class="others"><summary>Compare with one way to write it</summary><div class="ed ro static"><pre>${P8.hl(c.answer)}</pre></div></details>`:""}`;cb.disabled=true;cb.textContent="Defeated ✓";return}
  fails++;
  fb.innerHTML=`<div class="nope"><b>${n} of ${res.length} goals done.</b> First problem: ${inl(String(res[first]))}</div>`+(fails>=3?`<div class="hint">Stuck? That's part of a boss fight. Re-read the goals, or <button type="button" class="linkb reveal">show a solution</button>.</div>`:"");
  const rv=$(".reveal",fb);if(rv)rv.onclick=()=>{done=true;ctx.ready(true);ctx.stars(0);fb.innerHTML=`<div class="reveal"><p>Here's one way. Read it, then press <b>Use this answer</b> and run it.</p><div class="ed ro static"><pre>${P8.hl(c.answer)}</pre></div><button class="b go use" type="button">Use this answer</button></div>`;$(".use",fb).onclick=()=>{pg.ed.set(c.answer);pg.engine.stop();pg.run()};cb.disabled=true}});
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
 <section class="cont"><button class="b go big" type="button" id="go">${done?"Continue":"Start"}: ${esc(nx.m.title)} →</button><nav class="mnav"><a href="#sandbox">Sandbox</a><a href="#skills">Skills &amp; badges</a><a href="#glossary">Glossary</a><a href="${HANDBOOK}">Grown-up handbook</a></nav></section>
 <div class="worlds">${W.map((w,wi)=>`${w.section?`<div class="sect"><h2>${esc(w.section)}</h2><p>${esc(w.sectionBlurb||"")}</p></div>`:""}<section class="world" style="--wc:${w.color}"><div class="wh"><div class="wn">World ${wi+1}</div><h2>${esc(w.name)}</h2><p>${esc(w.blurb)}</p></div>
  <ol class="path">${w.missions.map((m,mi)=>{const p=PR[m.id]||{};const st=p.stars||0;const isNext=m.id===nx.m.id;
   return `<li><a href="#m-${m.id}" class="node${m.boss?" boss":""}${p.done?" done":""}${isNext?" next":""}"><span class="dot">${m.boss?"♛":p.done?"✓":mi+1}</span><span class="nm">${esc(m.title)}</span><span class="st" aria-label="${st} stars">${p.done?("★".repeat(Math.min(3,Math.round(st/Math.max(1,p.max||1)*3)))||"✓"):""}</span></a></li>`}).join("")}</ol></section>`).join("")}</div>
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
  if(c.t==="end"){const st=Object.values(earned).reduce((a,b)=>a+b,0)+1;const max=1+m.cards.filter(x=>x.t==="code"||x.t==="fix"||x.t==="boss").length*3+m.cards.filter(x=>x.t==="predict").length;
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


/* ---------- shared page header ---------- */
const EV=()=>(PR._ev=PR._ev||{});
const mark=k=>{if(!EV()[k]){EV()[k]=1;save()}};
const worldDone=w=>w.missions.every(m=>PR[m.id]&&PR[m.id].done);
const worldPct=w=>Math.round(w.missions.filter(m=>PR[m.id]&&PR[m.id].done).length/w.missions.length*100);
const byName=n=>W.find(w=>w.name===n);
function pageHead(title,sub,color){return `<header class="mbar page" style="--wc:${color||"#1d2b53"}"><a href="#map" class="back" aria-label="Back to map">← Map</a><div class="mt"><span>${esc(sub)}</span><b>${esc(title)}</b></div>${navLinks()}</header>`}
function navLinks(){return `<nav class="pnav"><a href="#sandbox">Sandbox</a><a href="#skills">Skills &amp; badges</a><a href="#glossary">Glossary</a></nav>`}

/* ---------- sandbox: free play with saved projects ---------- */
const PKEY="p8q_projects";
const STARTER=`-- my game
function _init()
 x=60 y=60
end

function _update()
 if (btn(0)) x-=1
 if (btn(1)) x+=1
 if (btn(2)) y-=1
 if (btn(3)) y+=1
end

function _draw()
 cls(1)
 map(0,0,0,0,16,16)
 spr(1,x,y)
end`;
function loadProjects(){let d;try{d=JSON.parse(localStorage.getItem(PKEY)||"null")}catch(e){}if(!d||!d.list||!d.list.length)d={cur:"p1",list:[{id:"p1",name:"my game",code:STARTER,t:Date.now()}]};if(!d.list.find(p=>p.id===d.cur))d.cur=d.list[0].id;return d}
function saveProjects(d){try{localStorage.setItem(PKEY,JSON.stringify(d))}catch(e){}}
const safeName=n=>(String(n||"game").toLowerCase().replace(/[^a-z0-9 _.-]+/g,"").trim().replace(/\s+/g,"_")||"game");
function showSandbox(){stopAll();document.title="Sandbox · PICO-8 Quest";const D=loadProjects();let P=D.list.find(p=>p.id===D.cur);
 app.innerHTML=pageHead("Sandbox","Free play","#008751")+`<main class="sbx">
 <p class="lead">Make anything. Your code saves itself in this browser. Art, map, sounds and music live in your <b>work cartridge</b>, shared by all your projects and the Studio missions.</p>
 <div class="sbrow"><label class="pl">Project <select id="plist"></select></label><input id="pname" aria-label="Project name" maxlength="40"><button class="b ghost" id="pnew" type="button">New</button><button class="b ghost" id="pdup" type="button">Copy</button><button class="b ghost" id="pdel" type="button">Delete</button></div>
 <div id="sbpg"></div>
 <section class="sbio"><h3>Share with real PICO-8</h3><p>Export makes a <code>.p8</code> file with your code <b>and</b> your work cartridge's art, map, sounds and music. Open it in PICO-8 with <code>load</code>, or drag it onto the PICO-8 window.</p>
  <div class="sbrow"><button class="b go" id="pexp" type="button">Download .p8</button><button class="b ghost" id="pcopy" type="button">Copy .p8 text</button><label class="b ghost file">Open a .p8 file<input type="file" id="pfile" accept=".p8,.txt,text/plain" hidden></label><button class="b ghost" id="ppaste" type="button">Paste .p8 text</button></div>
  <div id="pastebox" hidden><textarea id="ptext" rows="6" placeholder="pico-8 cartridge // http://www.pico-8.com ..." aria-label="Paste .p8 text"></textarea><label class="chk"><input type="checkbox" id="partto" checked> Also load its art, map and sound into my work cartridge</label><button class="b go" id="pload" type="button">Load it as a new project</button></div>
  <div class="fb" id="iomsg" aria-live="polite"></div></section>
 <section class="sbst"><h3>Studio</h3><div class="sbtabs" role="tablist"><button type="button" class="sb" data-t="sprite">Sprites</button><button type="button" class="sb" data-t="map">Map</button><button type="button" class="sb" data-t="sfx">Sounds</button><button type="button" class="sb" data-t="music">Music</button></div><div id="sbstudio"></div>
  <p class="small"><button type="button" class="linkb" id="preset">Reset art &amp; sound to the starter cartridge</button></p></section></main>`;
 const sel=$("#plist"),nm=$("#pname");let pg,saveT=0;
 const fill=()=>{sel.innerHTML=D.list.map(p=>`<option value="${p.id}"${p.id===D.cur?" selected":""}>${esc(p.name)}</option>`).join("");nm.value=P.name};
 const mount=()=>{stopAll();const box=$("#sbpg");box.innerHTML="";pg=playground({code:P.code,cart:"work",onrun:()=>mark("ran")});box.appendChild(pg);
  const rs=$(".reset",pg.bar);if(rs)rs.remove();
  pg.ed.ta.addEventListener("input",()=>{clearTimeout(saveT);saveT=setTimeout(()=>{P.code=pg.ed.get();P.t=Date.now();saveProjects(D)},400)})};
 const flush=()=>{if(pg){P.code=pg.ed.get();saveProjects(D)}};
 const pick=id=>{flush();D.cur=id;P=D.list.find(p=>p.id===id);saveProjects(D);fill();mount()};
 const add=(name,code)=>{flush();const id="p"+Date.now().toString(36);D.list.push({id,name,code,t:Date.now()});mark("saved");pick(id)};
 sel.onchange=()=>pick(sel.value);
 nm.oninput=()=>{P.name=nm.value||"untitled";saveProjects(D);sel.options[sel.selectedIndex].textContent=P.name};
 $("#pnew").onclick=()=>add("new game "+(D.list.length+1),STARTER);
 $("#pdup").onclick=()=>add(P.name+" copy",pg.ed.get());
 $("#pdel").onclick=e=>{if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent="Tap again to delete";return}
  D.list=D.list.filter(p=>p!==P);if(!D.list.length)D.list.push({id:"p1",name:"my game",code:STARTER,t:Date.now()});D.cur=D.list[0].id;P=D.list[0];saveProjects(D);pg=null;fill();mount();e.target.dataset.sure="";e.target.textContent="Delete"};
 const msg=(h,ok)=>{$("#iomsg").innerHTML=`<div class="${ok?"yay":"nope"}">${h}</div>`};
 const p8text=()=>{flush();return P8.toP8(STUDIO.cart,P.code)};
 $("#pexp").onclick=()=>{const b=new Blob([p8text()],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=safeName(P.name)+".p8";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);mark("exported");msg(`Saved <b>${esc(safeName(P.name))}.p8</b>. In PICO-8, put it in your carts folder and type <code>load ${esc(safeName(P.name))}</code>.`,true)};
 $("#pcopy").onclick=async()=>{try{await navigator.clipboard.writeText(p8text());mark("exported");msg("Copied! Paste it into a new text file named <code>something.p8</code>.",true)}catch(e){msg("Your browser blocked copying. Use Download instead.")}};
 const importText=(text,name,art)=>{if(!/__lua__/.test(text)){msg("That doesn't look like a .p8 cartridge (no <code>__lua__</code> section).");return}
  const r=P8.fromP8(text);if(art){STUDIO.cart=r.cart}add(name||"imported game",r.code||"");mark("imported");msg(`Loaded <b>${esc(P.name)}</b>${art?" with its art and sound":""}. Press Run ▶.`,true);if(art)showTab(curTab)};
 $("#pfile").onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>importText(String(rd.result),f.name.replace(/\.p8$|\.txt$/i,""),true);rd.readAsText(f);e.target.value=""};
 $("#ppaste").onclick=()=>{$("#pastebox").hidden=!$("#pastebox").hidden};
 $("#pload").onclick=()=>importText($("#ptext").value,"pasted game",$("#partto").checked);
 let curTab="sprite";const showTab=t=>{curTab=t;document.querySelectorAll(".sbtabs .sb").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===t));const box=$("#sbstudio");box.innerHTML="";
  const S=window.STUDIO;box.appendChild({sprite:()=>S.spriteEditor({sprite:1,color:8}),map:()=>S.mapEditor({x:0,y:0,tile:32}),sfx:()=>S.sfxEditor({sfx:0}),music:()=>S.musicEditor({pattern:0})}[t]())};
 $(".sbtabs").onclick=e=>{const b=e.target.closest(".sb");if(b)showTab(b.dataset.t)};
 $("#preset").onclick=e=>{if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent="Tap again: this erases your art and sounds";return}STUDIO.reset();flush();mount();showTab(curTab);e.target.dataset.sure="";e.target.textContent="Reset art & sound to the starter cartridge"};
 fill();mount();showTab("sprite");window.scrollTo(0,0)}

/* ---------- skill tree + badges ---------- */
const TREE=[["Hello, PICO-8!",[]],["Boxes with names",["Hello, PICO-8!"]],["Making choices",["Boxes with names"]],["Loops",["Making choices"]],["Your own commands",["Loops"]],["Game loop & buttons",["Your own commands"]],
 ["Sprites & animation",["Game loop & buttons"]],["Sound lab",["Game loop & buttons"]],["Tables",["Sprites & animation"]],["Pixel art",["Sprites & animation"]],["Music",["Sound lab"]],
 ["Physics & collisions",["Tables"]],["Story & dialogue",["Tables"]],["Maps & cameras",["Physics & collisions"]],["Level design",["Pixel art","Maps & cameras"]],["Menus & UI",["Story & dialogue"]],
 ["Make a real game",["Maps & cameras"]],["Pro techniques",["Make a real game"]],["Genre starter kits",["Make a real game"]],["Game-dev craft",["Make a real game"]],
 ["PICO-8 wizardry",["Pro techniques"]],["Genre kits 2",["Genre starter kits","Game-dev craft"]]];
const BADGES=[
 ["▶","First steps","Finish your first mission",()=>ALL.some(x=>PR[x.m.id]&&PR[x.m.id].done)],
 ["♛","Boss slayer","Beat your first boss",()=>ALL.some(x=>x.m.boss&&PR[x.m.id]&&PR[x.m.id].done)],
 ["✦","Flawless","Beat a boss on the first try",()=>!!EV().flawless],
 ["◆","Coder","Finish the first 8 worlds",()=>W.slice(0,8).every(worldDone)],
 ["★","Game maker","Finish Make a real game",()=>{const w=byName("Make a real game");return !!w&&worldDone(w)}],
 ["♥","Storyteller","Finish Story & dialogue and Menus & UI",()=>["Story & dialogue","Menus & UI"].every(n=>byName(n)&&worldDone(byName(n)))],
 ["✎","Pixel artist","Finish Pixel art",()=>{const w=byName("Pixel art");return !!w&&worldDone(w)}],
 ["▦","Level builder","Finish Level design",()=>{const w=byName("Level design");return !!w&&worldDone(w)}],
 ["♪","Composer","Finish Sound lab and Music",()=>["Sound lab","Music"].every(n=>byName(n)&&worldDone(byName(n)))],
 ["⚙","Craftsman","Finish Game-dev craft",()=>{const w=byName("Game-dev craft");return !!w&&worldDone(w)}],
 ["⌘","Genre master","Finish both genre kit worlds",()=>["Genre starter kits","Genre kits 2"].every(n=>byName(n)&&worldDone(byName(n)))],
 ["✧","Wizard","Finish PICO-8 wizardry",()=>{const w=byName("PICO-8 wizardry");return !!w&&worldDone(w)}],
 ["☆","50 stars","Collect 50 stars",()=>totalStars()>=50],
 ["✪","150 stars","Collect 150 stars",()=>totalStars()>=150],
 ["✺","300 stars","Collect 300 stars",()=>totalStars()>=300],
 ["◎","Free player","Run your own code in the Sandbox",()=>!!EV().ran],
 ["⇩","Shipped it","Export a .p8 cartridge",()=>!!EV().exported],
 ["⇧","Cart reader","Import a .p8 cartridge",()=>!!EV().imported],
 ["♚","Every boss","Beat every boss",()=>ALL.filter(x=>x.m.boss).every(x=>PR[x.m.id]&&PR[x.m.id].done)],
 ["♔","PICO-8 master","Finish every mission",()=>ALL.every(x=>PR[x.m.id]&&PR[x.m.id].done)]];
function showSkills(){stopAll();document.title="Skills & badges · PICO-8 Quest";
 const depth={};TREE.forEach(([n,req])=>{depth[n]=req.length?Math.max(...req.map(r=>depth[r]))+1:0});
 const tiers=[];TREE.forEach(([n])=>{if(!byName(n))return;(tiers[depth[n]]=tiers[depth[n]]||[]).push(n)});
 const got=BADGES.filter(b=>b[3]()).length;
 app.innerHTML=pageHead("Skills & badges","Your progress","#7e2553")+`<main class="skills">
 <section><h2>Badges <small>${got} / ${BADGES.length}</small></h2><div class="badges">${BADGES.map(([ic,n,d,f])=>{const on=f();return `<div class="badge${on?" on":""}"><span class="bi" aria-hidden="true">${ic}</span><b>${esc(n)}</b><small>${esc(d)}</small>${on?"":`<span class="sr">not earned yet</span>`}</div>`}).join("")}</div></section>
 <section><h2>Skill tree</h2><p class="lead">Each world unlocks the next. Lines show what you need first. Tap a world to jump to its next mission.</p>
 <div class="tree" id="tree"><svg class="wires" aria-hidden="true"></svg>${tiers.map(t=>`<div class="tier">${t.map(n=>{const w=byName(n),wi=W.indexOf(w),pct=worldPct(w);const req=TREE.find(x=>x[0]===n)[1];const ready=req.every(r=>byName(r)&&worldDone(byName(r)));const nxt=w.missions.find(m=>!(PR[m.id]&&PR[m.id].done))||w.missions[0];const boss=w.missions.find(m=>m.boss);const bd=boss&&PR[boss.id]&&PR[boss.id].done;
  return `<a class="sk${pct===100?" full":pct?" some":ready?" ready":" locked"}" data-n="${esc(n)}" href="#m-${nxt.id}" style="--wc:${w.color}"><span class="skn">World ${wi+1}</span><b>${esc(n)}</b><span class="bar"><i style="width:${pct}%"></i></span><span class="sks">${pct}%${boss?` · boss ${bd?"♛ beaten":"waiting"}`:""}</span></a>`}).join("")}</div>`).join("")}</div></section></main>`;
 const tree=$("#tree"),svg=$(".wires",tree);
 const draw=()=>{const R=tree.getBoundingClientRect();svg.setAttribute("width",R.width);svg.setAttribute("height",R.height);let h="";
  TREE.forEach(([n,req])=>{const b=tree.querySelector(`[data-n="${CSS.escape(n)}"]`);if(!b)return;const B=b.getBoundingClientRect();req.forEach(r=>{const a=tree.querySelector(`[data-n="${CSS.escape(r)}"]`);if(!a)return;const A=a.getBoundingClientRect();
   const x1=A.left+A.width/2-R.left,y1=A.bottom-R.top,x2=B.left+B.width/2-R.left,y2=B.top-R.top,my=(y1+y2)/2;const done=worldDone(byName(r));
   h+=`<path d="M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}" class="${done?"on":""}"/>`})});svg.innerHTML=h};
 draw();requestAnimationFrame(draw);const ro=new ResizeObserver(draw);ro.observe(tree);window.scrollTo(0,0)}

/* ---------- glossary / cheat sheet ---------- */
function showGlossary(){stopAll();document.title="Glossary · PICO-8 Quest";const G=window.GLOSSARY||[];const cats=[...new Set(G.map(g=>g.c))];let cat="",q=(sessionStorage.getItem("p8q_gq")||"");
 app.innerHTML=pageHead("Glossary & cheat sheet","Look anything up","#065ab5")+`<main class="gloss">
 <div class="gsearch"><input type="search" id="gq" placeholder="Search: spr, collision, coyote time…" aria-label="Search the glossary" value="${esc(q)}"><label class="chk"><input type="checkbox" id="gcompact"> Compact cheat sheet</label></div>
 <div class="gcats" role="group" aria-label="Categories"><button type="button" class="sb" data-c="" aria-pressed="true">All</button>${cats.map(c=>`<button type="button" class="sb" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
 <p class="small" id="gcount"></p><div id="glist"></div></main>`;
 const list=$("#glist");
 const render=()=>{const s=q.trim().toLowerCase();const hits=G.filter(g=>(!cat||g.c===cat)&&(!s||(g.n+" "+g.s+" "+g.d+" "+g.c).toLowerCase().includes(s)));
  $("#gcount").textContent=hits.length+" of "+G.length+" entries";const compact=$("#gcompact").checked;list.className=compact?"compact":"";
  list.innerHTML=hits.length?hits.map((g,i)=>{const m=g.m&&MID[g.m];return compact?`<div class="ge"><code>${P8.hl(g.s||g.n)}</code><span>${inl(g.d)}</span></div>`:
   `<article class="ge"><header><h3>${esc(g.n)}</h3><span class="gc">${esc(g.c)}</span></header>${g.s?`<div class="ed ro static gsig"><pre>${P8.hl(g.s)}</pre></div>`:""}<p>${inl(g.d)}</p>${g.e?`<div class="ed ro static"><pre>${P8.hl(g.e)}</pre></div><div class="gact"><button type="button" class="b ghost try" data-i="${G.indexOf(g)}">Try it ▶</button>${m?`<a class="gl" href="#m-${g.m}">Learn it: ${esc(m.m.title)} →</a>`:""}</div><div class="gtry"></div>`:m?`<div class="gact"><a class="gl" href="#m-${g.m}">Learn it: ${esc(m.m.title)} →</a></div>`:""}</article>`}).join(""):`<p class="lead">Nothing found. Try a shorter word.</p>`};
 $("#gq").oninput=e=>{q=e.target.value;try{sessionStorage.setItem("p8q_gq",q)}catch(_){}render()};
 $("#gcompact").onchange=render;
 $(".gcats").onclick=e=>{const b=e.target.closest(".sb");if(!b)return;cat=b.dataset.c;document.querySelectorAll(".gcats .sb").forEach(x=>x.setAttribute("aria-pressed",x===b));render()};
 list.addEventListener("click",e=>{const b=e.target.closest(".try");if(!b)return;const g=G[+b.dataset.i];const box=b.closest(".ge").querySelector(".gtry");stopAll();document.querySelectorAll(".gtry").forEach(x=>{if(x!==box)x.innerHTML=""});box.innerHTML="";box.appendChild(playground({code:g.e,autorun:true}))});
 render();window.scrollTo(0,0)}

window.P8Q={makeApi};
function route(){const h=location.hash.slice(1);if(h.startsWith("m-"))showMission(h.slice(2));else if(h==="sandbox")showSandbox();else if(h==="skills")showSkills();else if(h==="glossary")showGlossary();else showMap()}
addEventListener("hashchange",route);route();
})();
