/* studio.js — sprite, map, sound and music editors working on one saved "work cartridge" */
(function(){
"use strict";
const P=P8.PAL,$=(s,r=document)=>r.querySelector(s);
const INST=["triangle","tilted saw","saw","square","pulse","organ","noise","phaser"];
const FX=["none","slide","vibrato","drop","fade in","fade out","arp fast","arp slow"];
const KEY="p8q_workcart";
let cart;try{const t=localStorage.getItem(KEY);cart=t?P8.fromP8(t).cart:P8.defaultCart()}catch(e){cart=P8.defaultCart()}
let saveT=0;const listeners=new Set();
function changed(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,P8.toP8(cart,""))}catch(e){}},300);listeners.forEach(f=>{try{f()}catch(e){}})}
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function btn(label,cls,title){const b=el("button","sb "+(cls||""),label);b.type="button";if(title)b.title=title;return b}
function stepper(label,min,max,get,set){const w=el("div","stp");w.innerHTML=`<span>${label}</span><button type="button" aria-label="less">−</button><b></b><button type="button" aria-label="more">+</button>`;
 const v=$("b",w),[m,p]=w.querySelectorAll("button");const show=()=>v.textContent=get();m.onclick=()=>{set(Math.max(min,get()-1));show()};p.onclick=()=>{set(Math.min(max,get()+1));show()};w.show=show;show();return w}
const sprPix=(n,x,y)=>cart.gfx[(Math.floor(n/16)*8+y)*128+(n%16)*8+x];
function drawSprite(ctx,n,dx,dy,scale,w=1,h=1){for(let j=0;j<8*h;j++)for(let i=0;i<8*w;i++){const sx=(n%16)*8+i,sy=Math.floor(n/16)*8+j;if(sx>127||sy>127)continue;const c=cart.gfx[sy*128+sx];ctx.fillStyle=P[c];ctx.fillRect(dx+i*scale,dy+j*scale,scale,scale)}}

/* ================= sprite editor ================= */
function spriteEditor(opts={}){
 let cur=opts.sprite??48,size=1,col=opts.color??8,tool="pen",page=Math.floor(cur/64),undo=[];
 const root=el("div","studio sp");
 root.innerHTML=`<div class="st-main"><div class="st-zoomwrap"><canvas class="st-zoom" width="192" height="192" aria-label="Sprite drawing area"></canvas><div class="st-info"></div></div>
  <div class="st-side"><div class="st-pal" role="radiogroup" aria-label="Colors"></div><div class="st-tools"></div><div class="st-flags"><span>Flags</span></div></div></div>
  <div class="st-sheetbar"><div class="st-pages"></div><canvas class="st-sheet" width="128" height="32" aria-label="Sprite sheet: tap a sprite to edit it"></canvas></div>`;
 const zc=$(".st-zoom",root),zx=zc.getContext("2d"),sc=$(".st-sheet",root),sx=sc.getContext("2d"),info=$(".st-info",root);
 const pal=$(".st-pal",root);P.forEach((c,i)=>{const b=el("button","sw");b.type="button";b.style.background=c;b.dataset.c=i;b.setAttribute("aria-label","color "+i);b.textContent=i;pal.appendChild(b)});
 pal.onclick=e=>{const b=e.target.closest(".sw");if(b){col=+b.dataset.c;if(tool==="erase")tool="pen";render()}};
 const tools=$(".st-tools",root);
 const T=[["pen","✎ Pen"],["fill","▧ Fill"],["erase","⌫ Erase"],["pick","◉ Pick"]];
 T.forEach(([k,l])=>{const b=btn(l,"tool");b.dataset.t=k;b.onclick=()=>{tool=k;render()};tools.appendChild(b)});
 const acts=[["Flip ↔",()=>xform((x,y,s)=>[s-1-x,y])],["Flip ↕",()=>xform((x,y,s)=>[x,s-1-y])],["Rotate",()=>xform((x,y,s)=>[s-1-y,x])],["Clear",()=>{snap();each((x,y)=>setp(x,y,0));done()}],["Undo",()=>{const u=undo.pop();if(u){u.forEach(([i,v])=>cart.gfx[i]=v);done(true)}}],["Size 1×1",null]];
 acts.forEach(([l,f])=>{const b=btn(l,"act");if(f)b.onclick=f;else{b.classList.add("size");b.onclick=()=>{size=size===1?2:1;render()}}tools.appendChild(b)});
 const flags=$(".st-flags",root);const FC=[8,9,10,11,12,13,14,15];
 for(let f=0;f<8;f++){const b=el("button","flag");b.type="button";b.dataset.f=f;b.style.setProperty("--fc",P[FC[f]]);b.setAttribute("aria-label","flag "+f);b.textContent=f;b.onclick=()=>{cart.flags[cur]^=1<<f;done()};flags.appendChild(b)}
 const pages=$(".st-pages",root);for(let p=0;p<4;p++){const b=btn(p===0?"0-63":p*64+"-"+(p*64+63),"spg");b.onclick=()=>{page=p;render()};b.dataset.p=p;pages.appendChild(b)}
 const idx=(x,y)=>(Math.floor(cur/16)*8+y)*128+(cur%16)*8+x;
 const getp=(x,y)=>cart.gfx[idx(x,y)],setp=(x,y,c)=>{const i=idx(x,y);if(i<16384)cart.gfx[i]=c};
 const span=()=>8*size;
 function each(f){for(let y=0;y<span();y++)for(let x=0;x<span();x++)f(x,y)}
 let stroke=null;function snap(){const s=[];each((x,y)=>s.push([idx(x,y),getp(x,y)]));undo.push(s);if(undo.length>40)undo.shift()}
 function xform(m){snap();const n=span(),old=[];each((x,y)=>old.push(getp(x,y)));each((x,y)=>{const [a,b]=m(x,y,n);setp(a,b,old[y*n+x])});done()}
 function done(noRender){changed();render();if(opts.onchange)opts.onchange(cur)}
 function flood(x,y,c){const t=getp(x,y);if(t===c)return;const n=span(),st=[[x,y]];while(st.length){const [a,b]=st.pop();if(a<0||b<0||a>=n||b>=n||getp(a,b)!==t)continue;setp(a,b,c);st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}}
 function at(e){const r=zc.getBoundingClientRect(),n=span();return [Math.floor((e.clientX-r.left)/r.width*n),Math.floor((e.clientY-r.top)/r.height*n)]}
 function paint(e){const [x,y]=at(e);if(x<0||y<0||x>=span()||y>=span())return;
  if(tool==="pick"){col=getp(x,y);tool="pen";render();return}
  if(tool==="fill"){flood(x,y,col);done();return}
  const c=tool==="erase"?0:col;if(getp(x,y)!==c){setp(x,y,c);render()}}
 zc.addEventListener("pointerdown",e=>{e.preventDefault();zc.setPointerCapture(e.pointerId);snap();stroke=true;paint(e)});
 zc.addEventListener("pointermove",e=>{if(stroke&&(tool==="pen"||tool==="erase"))paint(e)});
 const end=()=>{if(stroke){stroke=null;changed();if(opts.onchange)opts.onchange(cur)}};zc.addEventListener("pointerup",end);zc.addEventListener("pointercancel",end);
 sc.addEventListener("pointerdown",e=>{const r=sc.getBoundingClientRect();const x=Math.floor((e.clientX-r.left)/r.width*16),y=Math.floor((e.clientY-r.top)/r.height*4);cur=page*64+y*16+x;undo=[];render();if(opts.onselect)opts.onselect(cur)});
 function render(){const n=span(),s=192/n;zx.clearRect(0,0,192,192);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=getp(x,y);zx.fillStyle=P[c];zx.fillRect(x*s,y*s,s,s)}
  zx.strokeStyle="rgba(255,255,255,.12)";zx.lineWidth=1;for(let i=1;i<n;i++){zx.beginPath();zx.moveTo(i*s+.5,0);zx.lineTo(i*s+.5,192);zx.moveTo(0,i*s+.5);zx.lineTo(192,i*s+.5);zx.stroke()}
  for(let i=0;i<64;i++){const nn=page*64+i;drawSprite(sx,nn,(i%16)*8,Math.floor(i/16)*8,1)}
  const r=cur-page*64;if(r>=0&&r<64){sx.strokeStyle="#fff";sx.lineWidth=1;sx.strokeRect((r%16)*8+.5,Math.floor(r/16)*8+.5,8*size-1,8*size-1)}
  pal.querySelectorAll(".sw").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.c===col));
  tools.querySelectorAll(".tool").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===tool));
  $(".size",tools).textContent="Size "+size+"×"+size;
  flags.querySelectorAll(".flag").forEach(b=>b.setAttribute("aria-pressed",!!(cart.flags[cur]>>+b.dataset.f&1)));
  pages.querySelectorAll(".spg").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.p===page));
  info.innerHTML=`Sprite <b>${cur}</b>${P8.SPRITE_NAMES[cur]&&cur<34?" · "+P8.SPRITE_NAMES[cur]:""} · color <b>${col}</b> · flags <b>${cart.flags[cur]}</b>`}
 root.select=n=>{cur=n;page=Math.floor(n/64);render()};root.render=render;render();return root}

/* ================= map editor ================= */
function mapEditor(opts={}){
 let vx=opts.x??0,vy=opts.y??0,tile=opts.tile??7,tool="pen",down=false;
 const root=el("div","studio mp");
 root.innerHTML=`<div class="mp-top"><div class="mp-nav"><button type="button" class="sb" data-d="l" aria-label="pan left">◀</button><button type="button" class="sb" data-d="u" aria-label="pan up">▲</button><button type="button" class="sb" data-d="d" aria-label="pan down">▼</button><button type="button" class="sb" data-d="r" aria-label="pan right">▶</button><span class="mp-pos"></span></div><div class="st-tools mp-tools"></div></div>
  <canvas class="mp-view" width="256" height="256" aria-label="Map: tap to place tiles"></canvas>
  <div class="mp-pick"><span>Tile: <b class="mp-tile"></b></span><canvas class="st-sheet mp-sheet" width="128" height="32" aria-label="Pick a tile"></canvas></div>`;
 const v=$(".mp-view",root),vc=v.getContext("2d"),ps=$(".mp-sheet",root),pc=ps.getContext("2d");
 const tools=$(".mp-tools",root);[["pen","✎ Paint"],["fill","▧ Fill"],["erase","⌫ Erase"],["pick","◉ Pick"]].forEach(([k,l])=>{const b=btn(l,"tool");b.dataset.t=k;b.onclick=()=>{tool=k;render()};tools.appendChild(b)});
 $(".mp-nav",root).onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset.d;if(d==="l")vx=Math.max(0,vx-16);if(d==="r")vx=Math.min(112,vx+16);if(d==="u")vy=Math.max(0,vy-16);if(d==="d")vy=Math.min(48,vy+16);render()};
 const mg=(x,y)=>{if(y<32)return cart.map[y*128+x];const a=(y-32)*128+x;return cart.gfx[0x2000+a*2]|(cart.gfx[0x2000+a*2+1]<<4)};
 const ms=(x,y,t)=>{if(y<32){cart.map[y*128+x]=t;return}const a=(y-32)*128+x;cart.gfx[0x2000+a*2]=t&15;cart.gfx[0x2000+a*2+1]=t>>4};
 function cell(e){const r=v.getBoundingClientRect();return [vx+Math.floor((e.clientX-r.left)/r.width*16),vy+Math.floor((e.clientY-r.top)/r.height*16)]}
 function act(e){const [x,y]=cell(e);if(x<0||y<0||x>127||y>63)return;
  if(tool==="pick"){tile=mg(x,y);tool="pen";render();return}
  if(tool==="fill"){const t=mg(x,y);if(t===tile)return;const st=[[x,y]];while(st.length){const [a,b]=st.pop();if(a<vx||b<vy||a>=vx+16||b>=vy+16||mg(a,b)!==t)continue;ms(a,b,tile);st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}changed();render();return}
  const t=tool==="erase"?0:tile;if(mg(x,y)!==t){ms(x,y,t);render()}}
 v.addEventListener("pointerdown",e=>{e.preventDefault();v.setPointerCapture(e.pointerId);down=true;act(e)});
 v.addEventListener("pointermove",e=>{if(down&&(tool==="pen"||tool==="erase"))act(e)});
 const up=()=>{if(down){down=false;changed()}};v.addEventListener("pointerup",up);v.addEventListener("pointercancel",up);
 let page=0;ps.addEventListener("pointerdown",e=>{const r=ps.getBoundingClientRect();tile=page*64+Math.floor((e.clientY-r.top)/r.height*4)*16+Math.floor((e.clientX-r.left)/r.width*16);if(tool!=="pen")tool="pen";render()});
 function render(){vc.fillStyle="#000";vc.fillRect(0,0,256,256);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const t=mg(vx+i,vy+j);if(t)drawSprite(vc,t,i*16,j*16,2)}
  vc.strokeStyle="rgba(255,255,255,.08)";for(let i=1;i<16;i++){vc.beginPath();vc.moveTo(i*16+.5,0);vc.lineTo(i*16+.5,256);vc.moveTo(0,i*16+.5);vc.lineTo(256,i*16+.5);vc.stroke()}
  for(let i=0;i<64;i++)drawSprite(pc,page*64+i,(i%16)*8,Math.floor(i/16)*8,1);const r=tile-page*64;if(r>=0&&r<64){pc.strokeStyle="#fff";pc.strokeRect((r%16)*8+.5,Math.floor(r/16)*8+.5,7,7)}
  $(".mp-pos",root).textContent=`tiles ${vx}-${vx+15}, ${vy}-${vy+15} (screen ${vx/16},${vy/16})`;$(".mp-tile",root).textContent=tile;
  tools.querySelectorAll(".tool").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===tool))}
 root.render=render;render();return root}

/* ================= sound editor ================= */
const PIANO={z:0,s:1,x:2,d:3,c:4,v:5,g:6,b:7,h:8,n:9,j:10,m:11,q:12,2:13,w:14,3:15,e:16,r:17,5:18,t:19,6:20,y:21,7:22,u:23,i:24};
function noteName(p){return (P8.NOTE_NAMES[p%12]+(P8.NOTE_NAMES[p%12].length<2?"-":"")+Math.floor(p/12)).toUpperCase()}
function sfxEditor(opts={}){
 let n=opts.sfx??16,inst=opts.inst??3,fx=0,vol=5,mode=opts.mode||"pitch",row=0,oct=2,down=false;
 const root=el("div","studio sx");
 root.innerHTML=`<div class="sx-top"></div><div class="sx-modes"><button type="button" class="sb tool" data-m="pitch">Draw mode</button><button type="button" class="sb tool" data-m="tracker">Tracker mode</button><button type="button" class="sb go play">▶ Play</button><button type="button" class="sb stop">■</button></div>
  <div class="sx-body"></div><div class="sx-pick"><div><span>Instrument</span><div class="sx-inst"></div></div><div><span>Effect</span><div class="sx-fx"></div></div><div class="sx-vol"></div></div>`;
 const top=$(".sx-top",root);const sd=()=>cart.sfx[n];
 const sN=stepper("SFX",0,63,()=>n,v=>{n=v;render()}),sS=stepper("Speed",1,64,()=>sd().spd,v=>{sd().spd=v;changed()}),sL=stepper("Loop start",0,32,()=>sd().ls,v=>{sd().ls=v;changed()}),sE=stepper("Loop end",0,32,()=>sd().le,v=>{sd().le=v;changed()});
 [sN,sS,sL,sE].forEach(s=>top.appendChild(s));
 const ib=$(".sx-inst",root);INST.forEach((nm,i)=>{const b=btn(i+" "+nm,"tool small");b.dataset.i=i;b.onclick=()=>{inst=i;render()};ib.appendChild(b)});
 const fb=$(".sx-fx",root);FX.forEach((nm,i)=>{const b=btn(i+" "+nm,"tool small");b.dataset.f=i;b.onclick=()=>{fx=i;render()};fb.appendChild(b)});
 const vs=stepper("Volume",0,7,()=>vol,v=>{vol=v});$(".sx-vol",root).appendChild(vs);
 root.querySelectorAll(".sx-modes [data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;render()});
 $(".play",root).onclick=()=>{P8.SY.sfx(cart.sfx,n,0)};$(".stop",root).onclick=()=>P8.SY.stopAll();
 const body=$(".sx-body",root);
 function render(){[sN,sS,sL,sE].forEach(s=>s.show());body.innerHTML="";
  root.querySelectorAll(".sx-modes [data-m]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===mode));
  ib.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===inst));fb.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.f===fx));
  if(mode==="pitch")drawPitch();else drawTracker()}
 function drawPitch(){const c=el("canvas","sx-graph");c.width=320;c.height=256;c.setAttribute("aria-label","Draw notes: higher is a higher pitch. The strip at the bottom sets volume.");body.appendChild(c);const x=c.getContext("2d");
  const paint=()=>{x.fillStyle="#000";x.fillRect(0,0,320,256);x.fillStyle="#1d2b53";for(let o=0;o<6;o++)x.fillRect(0,192-o*32,320,1);
   const s=sd();s.notes.forEach((q,i)=>{if(q[2]===0)return;const h=(q[0]+1)*3;x.fillStyle=P[[8,9,10,11,12,13,14,15][q[1]]];x.fillRect(i*10+1,192-h,8,h);x.fillStyle="#fff1e8";x.fillRect(i*10+1,192-h,8,2);
    x.fillStyle=P[[8,9,10,11,12,13,14,15][q[1]]];x.fillRect(i*10+1,256-q[2]*8,8,q[2]*8)});
   if(s.le>s.ls){x.fillStyle="rgba(255,236,39,.25)";x.fillRect(s.ls*10,0,(s.le-s.ls)*10,4)}
   x.fillStyle="#5f574f";x.fillRect(0,196,320,1)};
  const put=e=>{const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*320,py=(e.clientY-r.top)/r.height*256,i=Math.floor(px/10);if(i<0||i>31)return;const q=sd().notes[i];
   if(py>196){q[2]=Math.max(0,Math.min(7,Math.round((256-py)/8)))}else{q[0]=Math.max(0,Math.min(63,Math.round((192-py)/3)-1));q[1]=inst;q[3]=fx;if(q[2]===0)q[2]=vol}paint()};
  c.addEventListener("pointerdown",e=>{e.preventDefault();c.setPointerCapture(e.pointerId);down=true;put(e)});c.addEventListener("pointermove",e=>{if(down)put(e)});
  const up=()=>{if(down){down=false;changed()}};c.addEventListener("pointerup",up);c.addEventListener("pointercancel",up);paint();
  body.appendChild(el("p","st-hint","Drag in the black area to draw notes (higher = higher pitch). Drag in the bottom strip to set loudness. Each column is one note; colors show the instrument."))}
 function drawTracker(){const w=el("div","sx-trk");w.tabIndex=0;w.setAttribute("aria-label","Tracker: use your keyboard like a piano");
  const s=sd();w.innerHTML=`<div class="trk-oct">Octave <button type="button" class="sb" data-o="-1">−</button><b>${oct}</b><button type="button" class="sb" data-o="1">+</button> <span>Keys: Z S X D C V G B H N J M = one octave, Q 2 W 3 E R 5 T 6 Y 7 U I = next. Backspace clears.</span></div>`+
   `<div class="trk-rows">${s.notes.map((q,i)=>`<div class="trk${i===row?" cur":""}" data-r="${i}"><span class="tk-n">${String(i).padStart(2,"0")}</span><span class="tk-p">${q[2]?noteName(q[0]):"..."}</span><span class="tk-i">${q[2]?q[1]:"."}</span><span class="tk-v">${q[2]?q[2]:"."}</span><span class="tk-f">${q[2]?q[3]:"."}</span></div>`).join("")}</div>`;
  body.appendChild(w);
  w.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{oct=Math.max(0,Math.min(4,oct+ +b.dataset.o));render();$(".sx-trk",root).focus()});
  w.addEventListener("click",e=>{const r=e.target.closest(".trk");if(r){row=+r.dataset.r;render();$(".sx-trk",root).focus()}});
  w.addEventListener("keydown",e=>{const k=e.key.toLowerCase();const q=sd().notes[row];
   if(k in PIANO&&!e.ctrlKey&&!e.metaKey){e.preventDefault();q[0]=Math.min(63,oct*12+PIANO[k]);q[1]=inst;q[2]=vol||5;q[3]=fx;P8.SY.ok()&&P8.SY.play(P8.renderSfx({spd:12,ls:0,le:0,notes:[q.slice()].concat(Array(31).fill([0,0,0,0]))}),3,-1);row=Math.min(31,row+1);changed();render();$(".sx-trk",root).focus();return}
   if(k==="backspace"||k==="delete"){e.preventDefault();q[2]=0;row=Math.min(31,row+1);changed();render();$(".sx-trk",root).focus();return}
   if(k==="arrowdown"){e.preventDefault();row=Math.min(31,row+1);render();$(".sx-trk",root).focus()}
   if(k==="arrowup"){e.preventDefault();row=Math.max(0,row-1);render();$(".sx-trk",root).focus()}
   if(k===" "){e.preventDefault();P8.SY.sfx(cart.sfx,n,0)}});
  const cur=w.querySelector(".trk.cur");if(cur&&w.contains(document.activeElement))cur.scrollIntoView({block:"nearest"})}
 root.render=render;render();return root}

/* ================= music editor ================= */
function musicEditor(opts={}){
 let p=opts.pattern??8;const root=el("div","studio mu");
 root.innerHTML=`<div class="mu-top"></div><div class="mu-flags"></div><div class="mu-ch"></div><div class="sx-modes"><button type="button" class="sb go play">▶ Play from here</button><button type="button" class="sb stop">■ Stop</button></div><p class="st-hint">Each pattern plays up to 4 sounds at once, one per channel. Patterns play one after another. <b>Loop start</b> marks where a loop begins, <b>Loop back</b> jumps back to it, <b>Stop</b> ends the song.</p>`;
 const sp=stepper("Pattern",0,63,()=>p,v=>{p=v;render()});$(".mu-top",root).appendChild(sp);
 const fl=$(".mu-flags",root);[["Loop start",1],["Loop back",2],["Stop",4]].forEach(([l,b])=>{const x=btn(l,"tool");x.dataset.b=b;x.onclick=()=>{cart.music[p].f^=b;changed();render()};fl.appendChild(x)});
 $(".play",root).onclick=()=>P8.SY.music(cart.sfx,cart.music,p,0,0);$(".stop",root).onclick=()=>P8.SY.stopAll();
 const chw=$(".mu-ch",root);
 function render(){sp.show();const m=cart.music[p];fl.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",!!(m.f&+b.dataset.b)));chw.innerHTML="";
  m.ch.forEach((c,i)=>{const row=el("div","mu-row");const on=c>=0;row.innerHTML=`<label><input type="checkbox" ${on?"checked":""}> Channel ${i}</label>`;
   const st=stepper("SFX",0,63,()=>Math.max(0,m.ch[i]),v=>{m.ch[i]=v;changed();render()});if(!on)st.classList.add("off");row.appendChild(st);
   const cv=el("canvas","mu-mini");cv.width=160;cv.height=32;const x=cv.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,160,32);if(on)cart.sfx[m.ch[i]].notes.forEach((q,k)=>{if(!q[2])return;x.fillStyle=P[[8,9,10,11,12,13,14,15][q[1]]];x.fillRect(k*5,31-q[0]/2,4,2)});row.appendChild(cv);
   $("input",row).onchange=e=>{m.ch[i]=e.target.checked?(i+8):-1;changed();render()};chw.appendChild(row)})}
 root.render=render;render();return root}

/* ---------- helpers lesson checks can use ---------- */
const H={
 pixels:n=>{const a=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)a.push(sprPix(n,x,y));return a},
 colors:n=>new Set(H.pixels(n).filter(c=>c!==0)).size,
 filled:n=>H.pixels(n).filter(c=>c!==0).length,
 /* pixels on the edge of the shape (next to see-through or the border) */
 edge:n=>{const g=(x,y)=>x<0||y<0||x>7||y>7?0:sprPix(n,x,y);const e=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++){const c=g(x,y);if(c&&(!g(x-1,y)||!g(x+1,y)||!g(x,y-1)||!g(x,y+1)))e.push(c)}return e},
 inner:n=>{const g=(x,y)=>x<0||y<0||x>7||y>7?0:sprPix(n,x,y);const e=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++){const c=g(x,y);if(c&&g(x-1,y)&&g(x+1,y)&&g(x,y-1)&&g(x,y+1))e.push(c)}return e},
 same:(a,b)=>H.pixels(a).join()===H.pixels(b).join(),
 /* how many pixels match across the sprite's edges when tiled (0..16) */
 tiles:n=>{let m=0;for(let i=0;i<8;i++){if(sprPix(n,0,i)===sprPix(n,7,i)||Math.abs(sprPix(n,0,i)-sprPix(n,7,i))<1)m++;if(sprPix(n,i,0)===sprPix(n,i,7))m++}return m},
 notes:k=>cart.sfx[k].notes.map((q,i)=>({i,p:q[0],inst:q[1],v:q[2],fx:q[3]})).filter(q=>q.v>0),
 sfx:k=>cart.sfx[k],music:p=>cart.music[p],mget:(x,y)=>cart.map[y*128+x],cart:()=>cart,
 set:(n,rows)=>{rows.forEach((r,y)=>{for(let x=0;x<8;x++)cart.gfx[(Math.floor(n/16)*8+y)*128+(n%16)*8+x]=parseInt(r[x],16)})},
};
window.STUDIO={get cart(){return cart},set cart(c){cart=c;changed()},changed,onchange:f=>listeners.add(f),spriteEditor,mapEditor,sfxEditor,musicEditor,H,INST,FX,drawSprite,
 reset(){cart=P8.defaultCart();changed()}};
})();
