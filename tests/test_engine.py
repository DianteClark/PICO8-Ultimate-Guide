from playwright.sync_api import sync_playwright
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TESTS = r'''
const out=[];
function T(name,src,fn){const e=new P8.Engine(null,{silent:true});const ok=e.boot(src);let r;try{r=fn(e,ok)}catch(x){r="EXC "+x}out.push(name+": "+(r===true?"ok":("FAIL "+JSON.stringify(r)+" err="+JSON.stringify(e.err)+" lua="+JSON.stringify((e.lsrc||"").slice(0,300)))))}
T("pre compound",`x=5 x+=3 x-=1 x*=2`,e=>e.g("x")===14||e.g("x"));
T("pre shorthand if",`x=0\nif (x==0) x+=1 y=2\nif (x>5) x=99`,e=>e.g("x")===1&&e.g("y")===2||[e.g("x"),e.g("y")]);
T("ne",`a=1!=2`,e=>e.g("a")===true);
T("field compound",`p={x=1} p.x+=2 t={1,2} t[2]*=5`,e=>e.g("p.x")===3&&e.g("t[2]")===10||e.lsrc);
T("compound comment",`x=1\nif (btn(0)) x-=1 -- left\nx+=10`,e=>e.g("x")===11||e.lsrc);
T("intdiv",`a=7\\2`,e=>e.g("a")===3);
T("tostr",`a=tostr(1/3) b=tostr(32) c=tostr(nil) d=tostr(2.5)`,e=>[e.g("a"),e.g("b"),e.g("c"),e.g("d")].join("|")==="0.3333|32|[nil]|2.5"||[e.g("a"),e.g("b"),e.g("c"),e.g("d")]);
T("circfill pixel",`cls() circfill(64,64,10,8)`,e=>e.api().pget(64,64)===8&&e.api().pget(64,52)===0);
T("print",`print("hi",10,10,7)`,e=>e.calls.some(c=>c.f==="print"&&c.a[0]==="hi"));
T("loop/btn",`function _init() x=10 end function _update() if (btn(1)) x+=1 end function _draw() cls() end`,e=>{e.sim(10,2);return e.g("x")===20||e.g("x")});
T("btnp",`n=0 function _update() if (btnp(4)) n+=1 end`,e=>{e.sim(10,16);return e.g("n")===1||e.g("n")});
T("all del",`t={1,2,3,4} for v in all(t) do if v%2==0 then del(t,v) end end s=#t`,e=>e.g("s")===2);
T("err nil",`x=y+1`,(e,ok)=>!ok&&e.err.line===1&&/empty/.test(e.err.say)||e.err);
T("err end",`if x then\nprint(1)`,(e,ok)=>!ok&&/end/.test(e.err.say)||e.err);
T("infinite",`while true do end`,(e,ok)=>!ok&&/too long/.test(e.err.say)||e.err);
T("glyph",`function _update() if (btn(➡️)) x=(x or 0)+1 end`,e=>{e.sim(3,2);return e.g("x")===3});
T("coroutine",`function _init() c=cocreate(function() for i=1,3 do n=i yield() end end) end function _update() if costatus(c)!="dead" then coresume(c) end end`,e=>{e.sim(5);return e.g("n")===3||e.g("n")});
T("atan2 sin",`a=atan2(0,-1) s=sin(0.25)`,e=>Math.abs(e.g("a")-0.25)<1e-6&&Math.abs(e.g("s")+1)<1e-6||[e.g("a"),e.g("s")]);
T("split",`t=split("1,2,a")`,e=>{const t=e.g("t");return t[1]===1&&t[3]==="a"||t});
T("metatable",`enemy={} enemy.__index=enemy function enemy.new(x) return setmetatable({x=x},enemy) end function enemy:move() self.x+=1 end e=enemy.new(3) e:move()`,e=>e.g("e.x")===4||e.lsrc);
T("map",`v=mget(0,0) f=fget(v,0)`,e=>e.g("v")===7&&e.g("f")===true);
T("print short",`?"hey",1,1,7`,e=>e.calls.some(c=>c.f==="print"));
T("concat compound",`s="a" s..="b"`,e=>e.g("s")==="ab");
T("while short",`i=0\nwhile (i<5) i+=1`,e=>e.g("i")===5||e.lsrc);
T("anon fn table",`o={update=function(o) o.x+=1 end,x=1} o:update()`,e=>e.g("o.x")===2||e.lsrc);
T("multi-line if paren",`a=1 b=2\nif (a==1)\n and b==2 then c=3 end`,e=>e.g("c")===3||e.lsrc);
T("rnd table",`srand(3) v=rnd({5,6,7})`,e=>[5,6,7].includes(e.g("v")));
document.title="done";window.OUT=out;
'''
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.on('pageerror',lambda e:print('PAGEERR',e))
    pg.set_content('<html><body></body></html>')
    pg.add_script_tag(path=ROOT+'/lua.js');pg.add_script_tag(path=ROOT+'/p8.js')
    pg.evaluate(TESTS)
    for l in pg.evaluate("window.OUT"): print(l)
    b.close()
