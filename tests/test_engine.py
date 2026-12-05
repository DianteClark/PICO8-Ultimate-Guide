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
T("poke/peek screen",`cls() poke(0x6000,0x87) a=pget(0,0) b=pget(1,0) c=peek(0x6000)`,e=>e.g("a")===7&&e.g("b")===8&&e.g("c")===0x87||[e.g("a"),e.g("b"),e.g("c")]);
T("@ and % ops",`poke(0x4300,5,1) a=@0x4300 b=%0x4300 c=10%3`,e=>e.g("a")===5&&e.g("b")===261&&e.g("c")===1||[e.g("a"),e.g("b"),e.g("c")]);
T("peek multi",`poke(0x4300,1,2,3) a,b,c=peek(0x4300,3)`,e=>e.g("c")===3);
T("memcpy sprite",`memcpy(0x4300,0x0000,64) a=peek(0x4300+4*2)`,e=>typeof e.g("a")==="number");
T("sfx memory",`s=peek(0x3200+0)+peek(0x3200+1)*256 spd=peek(0x3200+65)`,e=>e.g("spd")===4&&(e.g("s")&63)===36||[e.g("s"),e.g("spd")]);
T("music memory",`a=peek(0x3100) d=peek(0x3103)`,e=>((e.g("a")&63)===8&&!!(e.g("a")&0x80)&&!!(e.g("d")&0x40))||[e.g("a"),e.g("d")]);
T("map lower half",`mset(5,40,77) a=mget(5,40)`,e=>e.g("a")===77);
T("p8scii",String.raw`?"\fa\#1hi",0,0
a=pget(0,0)`,e=>e.calls.some(c=>c.f==="print")&&e.g("a")===10||[e.g("a"),e.lsrc]);
T("wide text",String.raw`w=print("\^whi",0,0,7)`,e=>e.g("w")===16||e.g("w"));
T("flip loop",`x=0 while true do x+=1 flip() end`,e=>{e.sim(5);return e.g("x")===6||e.g("x")});
T("flip then callbacks",`n=0 for i=1,3 do n+=1 flip() end function _update() n+=100 end`,e=>{e.sim(6);return e.g("n")>100||e.g("n")});
T("tline",`cls() tline(0,0,7,0,0,0) a=pget(0,0)`,e=>e.g("a")===4||e.g("a"));
T("pal table",`pal({[8]=12}) cls() spr(1,0,0) a=pget(2,0)`,e=>e.g("a")===12||e.g("a"));
T("palt bits",`palt(0b1000000000000001) a=1`,e=>e.trans[0]&&e.trans[15]);
T("menuitem",`menuitem(1,"restart",function() hit=true end)`,e=>e.menu.length===1);
T("rrect",`cls() rrectfill(10,10,20,10,3,8) a=pget(10,10) b=pget(15,15)`,e=>e.g("a")===0&&e.g("b")===8||[e.g("a"),e.g("b")]);
T("stat cpu",`function _update() for i=1,2000 do local a=i*2 end end`,e=>{e.sim(2);const v=e.g("stat(1)");return v>0&&v<5||v});
T("load cart",`window_dummy=1`,e=>{window.P8CARTS={b:"x=42"};const f=new P8.Engine(null,{silent:true});f.boot('load("b","","hi")');return f.g("x")===42&&f.g("stat(6)")==="hi"||[f.g("x"),f.err]});
T("p8 roundtrip",`a=1`,e=>{const c=P8.defaultCart();c.gfx[5]=9;c.map[130]=7;c.sfx[3].notes[0]=[12,3,5,1];c.music[2]={f:5,ch:[1,-1,3,-1]};const t=P8.toP8(c,"print(1)");const r=P8.fromP8(t);return r.code==="print(1)"&&r.cart.gfx[5]===9&&r.cart.map[130]===7&&r.cart.sfx[3].notes[0].join()==="12,3,5,1"&&r.cart.music[2].f===5&&r.cart.music[2].ch.join()==="1,-1,3,-1"&&r.cart.sfx[0].spd===4||"mismatch"});
T("render sfx",`a=1`,e=>{const s=P8.renderSfx(P8.defaultCart().sfx[0]);return s.length===4*4*183&&s.some(v=>Math.abs(v)>0.01)||s.length});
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
