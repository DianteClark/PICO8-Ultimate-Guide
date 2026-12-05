import sys
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
JS = r'''
(()=>{const out=[];const mk=window.P8Q.makeApi;
 const runok=(src,label)=>{const a=mk(src);if(!a.ok){out.push("ERR "+label+": "+JSON.stringify(a.err));return}
  if(a.e.loops){a.sim(60,i=>i%7<3?2:(i%11<2?16:0));if(a.e.err)out.push("ERR(loop) "+label+": "+JSON.stringify(a.e.err))}};
 let n=0;
 WORLDS.forEach((w,wi)=>w.missions.forEach(m=>m.cards.forEach((c,ci)=>{const L=`W${wi+1} ${m.id} #${ci} ${c.t}`;
  if(c.code&&c.t!=="pico"&&!c.err&&c.run!==false)runok(c.code,L);
  if(c.items)c.items.forEach(it=>runok(it.code,L+" "+it.name));
  if(c.t==="predict"&&(c.a===undefined||!c.opts[c.a]))out.push("BAD predict "+L);
  if(c.t==="studio"){if(c.preview)runok(c.preview,L+" preview");
   if(c.check){n++;STUDIO.reset();let r0;try{r0=c.check(STUDIO.H)}catch(e){r0="EXC "+e}if(r0===true)out.push("START PASSES "+L);
    if(!c.example)out.push("NO EXAMPLE "+L);else{c.example(STUDIO.H);let r1;try{r1=c.check(STUDIO.H)}catch(e){r1="EXC "+e}if(r1!==true)out.push("EXAMPLE FAILS "+L+": "+r1);else out.push("ok "+L+" | start says: "+String(r0).slice(0,80))}}}
  if(c.t==="boss"){n++;const run=src=>c.checks.map(([l,fn])=>{const a=mk(src);if(!a.ok)return "err "+JSON.stringify(a.err);try{const r=fn(a);return r===true?true:(a.e.err?a.e.err.say:r)}catch(e){return "EXC "+e}});
   const ra=run(c.answer);ra.forEach((r,i)=>{if(r!==true)out.push("BOSS ANSWER FAILS "+L+" ["+c.checks[i][0]+"]: "+r)});
   const rs=run(c.start||"");const passed=rs.filter(r=>r===true).length;if(passed===rs.length)out.push("START PASSES "+L);else out.push("ok "+L+" | start passes "+passed+"/"+rs.length)}
  if(c.t==="code"||c.t==="fix"){n++;
   let r;const a=mk(c.answer);if(!a.ok)r="answer error "+JSON.stringify(a.err);else{try{r=c.check(a)}catch(e){r="EXC "+e}}
   if(r!==true)out.push("ANSWER FAILS "+L+": "+r);
   (c.alts||[]).filter(al=>!al.skip).forEach(al=>{const b=mk(al.code);let q;if(!b.ok)q="err "+JSON.stringify(b.err);else{try{q=c.check(b)}catch(e){q="EXC "+e}}if(q!==true)out.push("ALT FAILS "+L+" ["+al.label+"]: "+q)});
   const s=mk(c.start||"");let r2;if(!s.ok)r2="(start errors: "+s.err.say+")";else{try{r2=c.check(s)}catch(e){r2="EXC "+e}}
   if(r2===true)out.push("START PASSES "+L);else out.push("ok "+L+" | start says: "+String(r2).slice(0,90));
  }})));
 (window.GLOSSARY||[]).forEach(g=>{if(g.e)runok(g.e,"GLOSS "+g.n);if(g.m&&!WORLDS.some(w=>w.missions.some(m=>m.id===g.m)))out.push("GLOSS BAD MISSION "+g.n+" "+g.m)});
 const ids={};WORLDS.forEach(w=>w.missions.forEach(m=>{if(ids[m.id])out.push("DUP ID "+m.id);ids[m.id]=1}));
 STUDIO.reset();out.push("challenges: "+n);return out})()
'''
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+ROOT+'/index.html');pg.wait_for_timeout(800)
    print("pageerrors:",errs)
    for l in pg.evaluate(JS):
        if len(sys.argv)>1 or not l.startswith("ok "): print(l)
    b.close()
