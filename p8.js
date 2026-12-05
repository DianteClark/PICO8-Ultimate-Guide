/* p8.js — a tiny PICO-8 look-alike that runs real Lua (via fengari) in the page.
   Exposes window.P8 = { Engine, pre, PAL, SPRITE_NAMES, hl } */
(function(){
"use strict";
const {lua,lauxlib,lualib,to_luastring}=fengari;

const PAL=["#000000","#1d2b53","#7e2553","#008751","#ab5236","#5f574f","#c2c3c7","#fff1e8","#ff004d","#ffa300","#ffec27","#00e436","#29adff","#83769c","#ff77a8","#ffccaa"];
const SECRET=["#291814","#111d35","#422136","#125359","#742f29","#49333b","#a28879","#f3ef7d","#be1250","#ff6c24","#a8e72e","#00b543","#065ab5","#754665","#ff6e59","#ff9d81"];
const hexrgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const RGB=PAL.map(hexrgb), SRGB=SECRET.map(hexrgb);

/* ---------- built-in sprite sheet ---------- */
const SPR={
1:["00888800","08888880","00f1f100","00ffff00","0cccccc0","f0cccc0f","00c00c00","00100100"],
2:["00888800","08888880","00f1f100","00ffff00","0cccccc0","f0cccc0f","0c0000c0","01000010"],
3:["00aaaa00","0aaaaaa0","aa7aa9aa","aa7aa9aa","aa7aa9aa","aa7aa9aa","0aaaa9a0","00aaaa00"],
4:["000aa000","00aaaa00","00a7a900","00a7a900","00a7a900","00a7a900","00aaaa00","000aa000"],
5:["00777700","07777770","77177177","77177177","77777777","77777777","77777777","70770770"],
6:["00000000","08800880","88788888","88888888","08888880","00888800","00088000","00000000"],
7:["44454444","44454444","55555555","45444454","45444454","55555555","44454444","44454444"],
8:["3b3333b3","33333333","33b33333","33333b33","b3333333","3333b333","33333333","3b33333b"],
9:["000aa000","00a77a00","aaa77aaa","0aaaaaa0","00aaaa00","0aa00aa0","0a0000a0","00000000"],
10:["00aaa000","0a000a00","0a000a00","00aaa000","000a0000","000aa000","000a0000","000aa000"],
11:["00444400","04444440","44444444","44444944","44444444","44444444","44444444","44444444"],
12:["00000000","00000000","000aa000","00a77a00","00a77a00","000aa000","00000000","00000000"],
13:["cccccccc","cc77cccc","cccccccc","cccccc77","cccccccc","c77ccccc","cccccccc","ccccc77c"],
14:["00000000","00000000","00bbbb00","0bbbbbb0","bb1bb1bb","bbbbbbbb","bbbbbbbb","0bbbbbb0"],
15:["00000000","00000000","00bbbb00","0bbbbbb0","bb1bb1bb","bbbbbbbb","0bbbbbb0","00000000"],
16:["00333300","03333330","33333b33","33b33333","03333330","00044000","00044000","00044000"],
17:["000cc000","000cc000","00c77c00","0cccccc0","cccccccc","cc0cc0cc","c000000c","00098000"],
18:["00888800","08888880","00f1f100","00ffff00","fccccccf","0cccccc0","00c00c00","00100100"],
19:["00000000","07777000","77777700","77777777","07777770","00000000","00000000","00000000"],
20:["00088000","00888800","08899880","88999988","89aaaa98","89a77a98","089aa980","00888800"],
21:["00000070","00000770","00007700","00077000","90770000","09900000","04900000","40090000"],
22:["00044000","000ff000","00077000","00788700","07888870","78888887","78888887","07777770"],
23:["0cccccc0","cc7ccccc","cc7ccccc","cccccccc","0cccccc0","0cccccc0","00cccc00","000cc000"],
24:["0004b000","00043000","08888800","88878880","88888880","88888880","08888800","00808000"],
25:["00dddd00","0dddddd0","00f1f100","00ffff00","0d7777d0","dd7777dd","00dddd00","00d00d00"],
26:["00000000","04444440","49444494","4444a444","49999994","49444494","49444494","04444440"],
27:["44444444","4f4444f4","44f44f44","444ff444","444ff444","44f44f44","4f4444f4","44444444"],
28:["00000000","0eeeeee0","0e0000e0","0e0ee0e0","0e0ee0e0","0e0000e0","0eeeeee0","00000000"],
29:["00000000","20000002","22200222","22222222","02822820","00222200","00200200","00000000"],
30:["80000008","88000088","88888888","08e88e80","00888800","00088000","00000000","00000000"],
31:["00900900","09a99a90","9aa77aa9","0a7777a0","9a7777a9","09a77a90","90999909","00900900"],
32:["55555555","56666665","56555565","56555565","56555565","56555565","56666665","55555555"],
33:["33333333","3bbbbbb3","44444444","44444444","44544444","44444454","44444444","44444444"]};
const SPRITE_NAMES={1:"hero",2:"hero walking",3:"coin",4:"coin (turning)",5:"ghost",6:"heart",7:"brick wall",8:"grass",9:"star",10:"key",11:"door",12:"spark",13:"water",14:"slime",15:"slime (squish)",16:"tree",17:"spaceship",18:"hero jumping",19:"cloud",20:"fireball",21:"sword",22:"potion",23:"shield",24:"apple",25:"wizard",26:"chest",27:"crate",28:"target pad",29:"bat",30:"enemy ship",31:"explosion",32:"stone block",33:"grass block"};
const FLAGS={32:1,33:1,7:1,11:1,13:2,3:4,4:4,10:4,9:4,16:1,5:8,14:8,15:8,20:8};
const SHEET=new Uint8Array(128*128);
for(const n in SPR){const sx=(n%16)*8,sy=Math.floor(n/16)*8;SPR[n].forEach((row,y)=>{for(let x=0;x<8;x++)SHEET[(sy+y)*128+sx+x]=parseInt(row[x],16)})}

/* ---------- built-in map (32x16 tiles: two screens wide) ---------- */
const MAPROWS=[
"################################",
"#......c.......#.......c.......#",
"#..t...........#...............#",
"#.......####...#....t.....c....#",
"#..c...........d...............#",
"#.......t......#.....####......#",
"#....######....#...............#",
"#..............#..c........t...#",
"#..t......c....#.......ww......#",
"#..............#......wwww.....#",
"#.....c.....t..###d####ww......#",
"#..####........#...............#",
"#.........c....#....k.....c....#",
"#..t...........#.........t.....#",
"#.......t......#..c............#",
"################################"];
const LEGEND={"#":7,".":0,"c":3,"t":16,"d":11,"w":13,"k":10,"g":8,"s":14,"h":6,"*":9};
const BASEMAP=MAPROWS.map(r=>[...r].map(ch=>LEGEND[ch]||0));

/* ---------- 3x5 font ---------- */
const F={a:"111101111101101",b:"110101110101111",c:"111100100100111",d:"110101101101110",e:"111100110100111",f:"111100110100100",g:"111100101101111",h:"101101111101101",i:"111010010010111",j:"111010010010110",k:"101101110101101",l:"100100100100111",m:"111111101101101",n:"110101101101101",o:"011101101101110",p:"111101111100100",q:"010101101110011",r:"111101110101101",s:"011100111001110",t:"111010010010010",u:"101101101101011",v:"101101101111010",w:"101101101111111",x:"101101010101101",y:"101101111001111",z:"111001010100111",
"0":"111101101101111","1":"110010010010111","2":"111001111100111","3":"111001011001111","4":"101101111001001","5":"111100111001111","6":"100100111101111","7":"111001001001001","8":"111101111101111","9":"111101111001001",
" ":"000000000000000","!":"010010010000010","?":"111001011000010",".":"000000000000010",",":"000000000010100",":":"000010000010000",";":"000010000010100","-":"000000111000000","+":"000010111010000","=":"000111000111000","*":"101010111010101","/":"001001010100100","(":"010100100100010",")":"010001001001010","[":"110100100100110","]":"011001001001011","'":"010010000000000",'"':"101101000000000","_":"000000000000111","<":"001010100010001",">":"100010001010100","#":"101111101111101","%":"101001010100101","$":"111110111011111","&":"110110011101111","@":"010101101100011","^":"010101000000000","|":"010010010010010","~":"000011110000000","{":"011010110010011","}":"110010011010110","\\":"100100010001001"};
const WIDE={"❎":"11111111101011111011111010111111111","🅾":"11111111100011110101111000111111111","⬅":"00100000110000111111101100000010000","➡":"00001000000110111111100001100000100","⬆":"00010000011100011111000010000001000","⬇":"00010000001000011111000111000001000","♥":"01101101111111111111101111100011100","★":"00010001111111011111001101101100011"};
// WIDE glyphs are 7 wide x 5 tall (35 bits) — we trim to 35
for(const k in WIDE)WIDE[k]=WIDE[k].slice(0,35);

/* ---------- PICO-8 -> Lua 5.3 translation ---------- */
const GLYPH=[["⬅️",0],["⬅",0],["➡️",1],["➡",1],["⬆️",2],["⬆",2],["⬇️",3],["⬇",3],["🅾️",4],["🅾",4],["❎",5]];
const KEYW=new Set("and break do else elseif end false for function goto if in local nil not or repeat return then true until while".split(" "));
function tokenize(s){
 const T=[];let i=0;const n=s.length;
 const push=(t,v)=>T.push({t,v,pre:"",suf:""});
 while(i<n){
  const c=s[i];
  if(c==="\n"||c===" "||c==="\t"||c==="\r"){let j=i;while(j<n&&" \t\r\n".includes(s[j]))j++;push("ws",s.slice(i,j));i=j;continue}
  if(s.startsWith("--",i)){let j;const m=s.slice(i).match(/^--\[(=*)\[/);if(m){const close="]"+m[1]+"]";j=s.indexOf(close,i+m[0].length);j=j<0?n:j+close.length}else{j=s.indexOf("\n",i);if(j<0)j=n}push("com",s.slice(i,j));i=j;continue}
  if(c==='"'||c==="'"){let j=i+1;while(j<n&&s[j]!==c&&s[j]!=="\n"){if(s[j]==="\\")j++;j++}push("str",s.slice(i,j+1));i=j+1;continue}
  const lm=s.slice(i,i+10).match(/^\[(=*)\[/);if(lm){const close="]"+lm[1]+"]";let j=s.indexOf(close,i);j=j<0?n:j+close.length;push("str",s.slice(i,j));i=j;continue}
  let g=null;for(const [k,v] of GLYPH)if(s.startsWith(k,i)){g=[k,v];break}
  if(g){push("num",String(g[1]));i+=g[0].length;continue}
  let m=s.slice(i).match(/^(0x[0-9a-fA-F]*\.?[0-9a-fA-F]*|0b[01]*\.?[01]*|\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)/);
  if(m){let v=m[0];if(/^0b/i.test(v)){const [a,b=""]=v.slice(2).split(".");let x=parseInt(a||"0",2);for(let k=0;k<b.length;k++)if(b[k]==="1")x+=1/2**(k+1);v=String(x)}push("num",v);i+=m[0].length;continue}
  m=s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);if(m){push("name",m[0]);i+=m[0].length;continue}
  m=s.slice(i).match(/^(\.\.=|\.\.\.|\.\.|>>>=|<<>=|>><=|>>=|<<=|\^\^=|\+=|-=|\*=|\/=|%=|\^=|\\=|\|=|&=|==|~=|!=|<=|>=|<<|>>|\/\/|::|\^\^)/);
  if(m){push("op",m[0]);i+=m[0].length;continue}
  push("op",c);i++;
 }
 return T;
}
const OPEN="([{",CLOSE=")]}";
function matchFwd(T,i){let d=0;for(let k=i;k<T.length;k++){if(T[k].t==="op"){if(OPEN.includes(T[k].v))d++;else if(CLOSE.includes(T[k].v)){d--;if(d===0)return k}}}return T.length-1}
function matchBack(T,i){let d=0;for(let k=i;k>=0;k--){if(T[k].t==="op"){if(CLOSE.includes(T[k].v))d++;else if(OPEN.includes(T[k].v)){d--;if(d===0)return k}}}return 0}
const hasNL=t=>t.t==="ws"&&t.v.includes("\n");
function lineEnd(T,i){ // index of first token that ends the line (newline ws or comment) after i, or T.length
 for(let k=i;k<T.length;k++){if(hasNL(T[k])||T[k].t==="com")return k}return T.length}
const BINOPS=new Set(["+","-","*","/","%","^","..","==","~=","!=","<",">","<=",">=","&","|","~","<<",">>","//","\\",">>>","^^","<<>",">><"]);
function exprEnd(T,i){ // T[i] first token of the expression; return index of its last token
 let expect=true,d=0,last=i-1;
 for(let k=i;k<T.length;k++){
  const t=T[k];
  if(t.t==="ws"){if(d===0&&!expect&&t.v.includes("\n"))return last;continue}
  if(t.t==="com"){if(d===0&&!expect)return last;continue}
  if(d>0){if(t.t==="op"){if(OPEN.includes(t.v))d++;else if(CLOSE.includes(t.v))d--}last=k;if(d===0)expect=false;continue}
  if(t.t==="op"){
   if(OPEN.includes(t.v)){if(!expect&&t.v!=="("&&t.v!=="[")return last;d++;last=k;continue}
   if(CLOSE.includes(t.v))return last;
   if(t.v==="."||t.v===":"){expect=true;last=k;continue}
   if(t.v==="#"){if(!expect)return last;last=k;continue}
   if((t.v==="-"||t.v==="~")&&expect){last=k;continue}
   if(BINOPS.has(t.v)){if(expect)return last;expect=true;last=k;continue}
   return last;
  }
  if(t.t==="name"&&KEYW.has(t.v)){
   if(t.v==="and"||t.v==="or"){if(expect)return last;expect=true;last=k;continue}
   if(t.v==="not"){if(!expect)return last;last=k;continue}
   if(t.v==="true"||t.v==="false"||t.v==="nil"){if(!expect)return last;expect=false;last=k;continue}
   if(t.v==="function"&&expect){let depth=0;for(let j=k;j<T.length;j++){const u=T[j];if(u.t!=="name")continue;if(["function","do","then","repeat"].includes(u.v)&&!(u.v==="do"&&false))depth+=(u.v==="then"?0:1);if(u.v==="if")depth++;if(u.v==="end"||u.v==="until"){depth--;if(depth===0){k=j;break}}}last=k;expect=false;continue}
   return last;
  }
  if(!expect)return last;
  expect=false;last=k;
 }
 return last;
}
function pre(src){
 const T=tokenize(src);T.push({t:"ws",v:"\n",pre:"",suf:""});
 const nx=k=>{k++;while(k<T.length&&(T[k].t==="ws"||T[k].t==="com"))k++;return k};
 const P8ESC={"^":"\\006","#":"\\002","*":"\\001","-":"\\003","|":"\\004","+":"\\005"};
 const primEnd=k=>{if(k>=T.length)return k-1;if(T[k].t==="op"&&T[k].v==="(")return matchFwd(T,k);let e=k;
  while(e+1<T.length){const u=T[e+1];if(u.t==="op"&&(u.v==="."||u.v===":")&&e+2<T.length&&T[e+2].t==="name"){e+=2;continue}if(u.t==="op"&&(u.v==="["||u.v==="(")){e=matchFwd(T,e+1);continue}break}return e};
 const prevSig=i=>{let p=i-1;while(p>=0&&(T[p].t==="ws"||T[p].t==="com"))p--;return p<0?null:T[p]};
 for(let i=0;i<T.length;i++){
  const t=T[i];
  if(t.t==="str"&&(t.v[0]==='"'||t.v[0]==="'")){let o="";for(let k=0;k<t.v.length;k++){const ch=t.v[k];if(ch==="\\"&&k+1<t.v.length){const nx2=t.v[k+1];if(P8ESC[nx2]){o+=P8ESC[nx2];k++;continue}o+=ch+nx2;k++;continue}o+=ch}t.v=o;continue}
  if(t.t==="op"&&(t.v==="@"||t.v==="$"||t.v==="%")){
   if(t.v==="%"){const p=prevSig(i);const operand=p&&((p.t==="name"&&!KEYW.has(p.v))||p.t==="num"||p.t==="str"||(p.t==="op"&&")]}".includes(p.v))||(p.t==="name"&&["true","false","nil","end"].includes(p.v)));if(operand)continue}
   const k=nx(i);const e=primEnd(k);t.v=t.v==="@"?"peek(":t.v==="$"?"peek4(":"peek2(";if(e>=k)T[e].suf+=")";continue}
  if(t.t==="op"&&t.v==="!=")t.v="~=";
  else if(t.t==="op"&&t.v==="\\")t.v="//";
  else if(t.t==="op"&&t.v==="^^")t.v="~";
  else if(t.t==="op"&&t.v==="?"){ // ?expr at start of a line
   let p=i-1;while(p>=0&&T[p].t==="ws"&&!T[p].v.includes("\n"))p--;
   if(p<0||hasNL(T[p])){t.v="print(";const e=lineEnd(T,i+1);if(e<T.length)T[e].pre=")"+T[e].pre;else T[T.length-1].suf+=")"}
  }
  else if(t.t==="name"&&(t.v==="if"||t.v==="while")){
   const k=nx(i);if(k>=T.length||T[k].v!=="(")continue;
   const close=matchFwd(T,k);
   // is the whole condition just the bracket? look at what follows on this line
   const word=t.v==="if"?"then":"do";
   let found=false;const e=lineEnd(T,close+1);
   for(let j=close+1;j<e;j++)if(T[j].t==="name"&&T[j].v===word){found=true;break}
   if(!found){
    // the next real token after ')' must not be a binary operator (e.g. "if (a) and b then" over lines)
    const after=nx(close);if(after<T.length&&(BINOPS.has(T[after].v)||T[after].v==="and"||T[after].v==="or"))continue;
    T[close].suf+=" "+word;
    if(e<T.length)T[e].pre=" end "+T[e].pre;else T[T.length-1].suf+=" end";
   }
  }
 }
 // compound assignments
 for(let i=0;i<T.length;i++){
  const t=T[i];if(t.t!=="op")continue;
  const m=t.v.match(/^(\.\.|>>>|<<>|>><|>>|<<|\^\^|[-+*\/%^\\|&])=$/);if(!m)continue;
  let op=m[1];if(op==="\\")op="//";if(op==="^^")op="~";
  let j=i-1;if(j>=0&&T[j].t==="ws"&&!T[j].v.includes("\n"))j--;
  let s=j;
  while(s>=0){const u=T[s];
   if(u.t==="name"){if(s>0&&T[s-1].t==="op"&&(T[s-1].v==="."||T[s-1].v===":")){s-=2;continue}break}
   if(u.t==="op"&&u.v==="]"){s=matchBack(T,s);s--;continue}
   break;}
  if(T[s]&&T[s].t==="name"){}else s++;
  const lhs=T.slice(s,j+1).map(u=>u.pre+u.v+u.suf).join("");
  const r0=nx(i);const r1=exprEnd(T,r0);
  t.v="= "+lhs+" "+op+" (";
  if(r1>=r0)T[r1].suf=T[r1].suf+")";else t.v+="nil)";
 }
 return T.map(u=>u.pre+u.v+u.suf).join("").replace(/\n$/,"");
}

/* ---------- Lua prelude (PICO-8 helpers written in Lua) ---------- */
const PRELUDE=`
local _f,_r=math.floor,math.random
function tostr(v)
 local t=type(v)
 if t=="number" then
  if v==_f(v) and v>-2147483648 and v<2147483648 then return string.format("%d",v) end
  local s=string.format("%.4f",v) s=s:gsub("0+$","") s=s:gsub("%.$","") return s
 elseif t=="nil" then return "[nil]"
 elseif t=="boolean" then return v and "true" or "false"
 elseif t=="string" then return v
 elseif t=="table" then return "[table]" elseif t=="function" then return "[function]" end
 return t
end
function tonum(v) if type(v)=="number" then return v end if type(v)=="string" then return tonumber(v) end end
function print(s,x,y,c) if y==nil and x~=nil then c=x x=nil end return _print(tostr(s),x,y,c) end
function flr(x) return _f(x or 0) end
function ceil(x) return -_f(-(x or 0)) end
function abs(x) return math.abs(x or 0) end
function sqrt(x) x=x or 0 if x<0 then return 0 end return math.sqrt(x) end
function min(a,b) a=a or 0 b=b or 0 if a<b then return a end return b end
function max(a,b) a=a or 0 b=b or 0 if a>b then return a end return b end
function mid(a,b,c) a,b,c=a or 0,b or 0,c or 0 if (a<=b and b<=c) or (c<=b and b<=a) then return b end if (b<=a and a<=c) or (c<=a and a<=b) then return a end return c end
function sgn(x) if (x or 0)<0 then return -1 end return 1 end
function sin(x) return -math.sin((x or 0)*6.283185307179586) end
function cos(x) return math.cos((x or 0)*6.283185307179586) end
function atan2(dx,dy) return (math.atan(-(dy or 0),dx or 0)/6.283185307179586)%1 end
function rnd(x) if type(x)=="table" then if #x==0 then return nil end return x[_r(#x)] end return _r()*(x or 1) end
function srand(n) math.randomseed(_f((n or 0)*65536)) end
function add(t,v,i) if t==nil then return end if i then table.insert(t,i,v) else t[#t+1]=v end return v end
function del(t,v) if t==nil then return end for i=1,#t do if t[i]==v then table.remove(t,i) return v end end end
function deli(t,i) if t==nil then return end return table.remove(t,i or #t) end
function count(t,v) if t==nil then return 0 end if v==nil then return #t end local n=0 for i=1,#t do if t[i]==v then n=n+1 end end return n end
function all(t) if t==nil then return function() end end local c={} for i=1,#t do c[i]=t[i] end local i=0 return function() i=i+1 return c[i] end end
function foreach(t,f) for v in all(t) do f(v) end end
function sub(s,a,b) s=tostr(s) a=a or 1 b=b or #s return string.sub(s,_f(a),_f(b)) end
function split(s,sep,conv) sep=sep or "," if conv==nil then conv=true end local r={} local cur="" s=tostr(s)
 local function push(x) if conv and tonumber(x) then x=tonumber(x) end r[#r+1]=x end
 if sep=="" then for i=1,#s do push(s:sub(i,i)) end return r end
 for i=1,#s do local ch=s:sub(i,i) if ch==sep then push(cur) cur="" else cur=cur..ch end end push(cur) return r end
function ord(s,i) return string.byte(s,i or 1) end
function chr(...) return string.char(...) end
function band(a,b) return _f(a)&_f(b) end function bor(a,b) return _f(a)|_f(b) end function bxor(a,b) return _f(a)~_f(b) end
function bnot(a) return ~_f(a) end function shl(a,n) return _f(a)<<n end function shr(a,n) return _f(a)>>n end
cocreate=coroutine.create costatus=coroutine.status yield=coroutine.yield
function coresume(c,...) return coroutine.resume(c,...) end
__menu={}
function menuitem(i,label,f) if label==nil then __menu[i]=nil _menuitem(i) else __menu[i]=f _menuitem(i,label) end end
function pal(a,b,p) if type(a)=="table" then for k,v in pairs(a) do _pal(k,v,b) end else _pal(a,b,p) end end
function load(n,bc,p) _load(n,bc,p) end
function extcmd() end
function __start() __mainco=coroutine.create(__mainf) local ok,e=coroutine.resume(__mainco) if not ok then error(e,0) end __alive=coroutine.status(__mainco)~="dead" end
function __step() local ok,e=coroutine.resume(__mainco) if not ok then error(e,0) end __alive=coroutine.status(__mainco)~="dead" end
function flip() if __mainco and coroutine.running()==__mainco then coroutine.yield() end end
function assert(c,msg) if not c then error(msg or "assertion failed!",2) end return c end
function stop(msg) error("stop: "..tostr(msg or "stopped"),2) end
`;

/* ---------- cartridge data: sprites, map, flags, sound, music ---------- */
const NOTE_NAMES=["c","c#","d","d#","e","f","f#","g","g#","a","a#","b"];
function parseNotes(str,di=0,dv=5,dfx=0){ // "c3 . e3:1:6:2 ..." -> 32 notes [pitch,inst,vol,fx]
 const out=[];for(const tk of str.trim().split(/\s+/)){if(out.length>=32)break;
  if(tk==="."){out.push([0,0,0,0]);continue}
  const [n,i,v,f]=tk.split(":");const m=n.match(/^([a-g]#?)(\d)$/);const p=m?NOTE_NAMES.indexOf(m[1])+12*+m[2]:0;
  out.push([Math.min(63,p),i?+i:di,v?+v:dv,f?+f:dfx])}
 while(out.length<32)out.push([0,0,0,0]);return out}
const mkSfx=(spd,notes,di,dv,dfx,ls=0,le=0)=>({spd,ls,le,notes:parseNotes(notes,di,dv,dfx)});
const emptySfx=()=>({spd:16,ls:0,le:0,notes:Array.from({length:32},()=>[0,0,0,0])});
const DEFAULT_SFX=Array.from({length:64},emptySfx);
Object.assign(DEFAULT_SFX,{
 0:mkSfx(4,"c3 e3 g3 c4",3,5,0),                       // jump
 1:mkSfx(5,"b4 e5 e5:4:3:5",4,5,0),                    // coin
 2:mkSfx(5,"g3 d3 g2:2:5:3",2,6,0),                    // hurt
 3:mkSfx(10,"c2 a1 f1 c1 a0",6,7,5),                   // boom
 4:mkSfx(3,"c3 e3 g3 c4 e4 g4 c5",3,4,0),              // power-up
 5:mkSfx(3,"g3",0,4,0),                                // blip
 6:mkSfx(3,"c5 c3:2:5:1",2,5,0),                       // laser
 7:mkSfx(2,"c4",6,2,0),                                // step
 8:mkSfx(14,"c3 . e3 . g3 . e3 . f3 . a3 . c4 . a3 . g3 . b3 . d4 . b3 . c4 . g3 . e3 . c3 .",5,4,0),
 9:mkSfx(14,"c1 . . . c1 . . . f1 . . . f1 . . . g1 . . . g1 . . . c1 . . . c1 . g0 .",1,5,0),
 10:mkSfx(14,"c2:0:6:3 . . . c5:6:2:5 . . . c2:0:6:3 . . . c5:6:2:5 . . . c2:0:6:3 . . . c5:6:2:5 . . . c2:0:6:3 . c2:0:5:3 . c5:6:3:5 . . .",0,5,0)});
const DEFAULT_MUSIC=Array.from({length:64},()=>({f:0,ch:[-1,-1,-1,-1]}));
DEFAULT_MUSIC[0]={f:3,ch:[8,9,10,-1]};
function cloneSfx(a){return a.map(s=>({spd:s.spd,ls:s.ls,le:s.le,notes:s.notes.map(n=>n.slice())}))}
function cloneMusic(a){return a.map(m=>({f:m.f,ch:m.ch.slice()}))}
function defaultCart(){const map=new Uint8Array(128*32);BASEMAP.forEach((r,y)=>r.forEach((v,x)=>map[y*128+x]=v));
 const flags=new Uint8Array(256);for(const k in FLAGS)flags[k]=FLAGS[k];
 return {gfx:SHEET.slice(),map,flags,sfx:cloneSfx(DEFAULT_SFX),music:cloneMusic(DEFAULT_MUSIC)}}
function cloneCart(c){return {gfx:c.gfx.slice(),map:c.map.slice(),flags:c.flags.slice(),sfx:cloneSfx(c.sfx),music:cloneMusic(c.music)}}

/* ---------- .p8 file export / import ---------- */
const hx=(v,n)=>(v>>>0).toString(16).padStart(n,"0").slice(-n);
function toP8(cart,code){
 let o="pico-8 cartridge // http://www.pico-8.com\nversion 42\n__lua__\n"+String(code||"").replace(/\r/g,"")+"\n__gfx__\n";
 for(let y=0;y<128;y++){let l="";for(let x=0;x<128;x++)l+=cart.gfx[y*128+x].toString(16);o+=l+"\n"}
 o+="__gff__\n";for(let r=0;r<2;r++){let l="";for(let i=0;i<128;i++)l+=hx(cart.flags[r*128+i],2);o+=l+"\n"}
 o+="__map__\n";for(let y=0;y<32;y++){let l="";for(let x=0;x<128;x++)l+=hx(cart.map[y*128+x],2);o+=l+"\n"}
 o+="__sfx__\n";for(const s of cart.sfx){let l="00"+hx(s.spd,2)+hx(s.ls,2)+hx(s.le,2);for(const n of s.notes)l+=hx(n[0],2)+hx(n[1],1)+hx(n[2],1)+hx(n[3],1);o+=l+"\n"}
 o+="__music__\n";for(const m of cart.music){o+=hx(m.f,2)+" "+m.ch.map((c,i)=>hx(c<0?0x40|(i+1):c,2)).join("")+"\n"}
 return o}
function fromP8(text){
 const cart=defaultCart();cart.gfx.fill(0);cart.map.fill(0);cart.flags.fill(0);cart.sfx=Array.from({length:64},emptySfx);cart.music=Array.from({length:64},()=>({f:0,ch:[-1,-1,-1,-1]}));
 const secs={};let cur=null;for(const line of String(text).replace(/\r/g,"").split("\n")){const m=line.match(/^__(\w+)__\s*$/);if(m){cur=m[1];secs[cur]=[];continue}if(cur)secs[cur].push(line)}
 const code=(secs.lua||[]).join("\n").replace(/\n+$/,"");
 (secs.gfx||[]).slice(0,128).forEach((l,y)=>{for(let x=0;x<128&&x<l.length;x++)cart.gfx[y*128+x]=parseInt(l[x],16)||0});
 (secs.gff||[]).slice(0,2).forEach((l,r)=>{for(let i=0;i<128;i++)cart.flags[r*128+i]=parseInt(l.substr(i*2,2),16)||0});
 (secs.map||[]).slice(0,32).forEach((l,y)=>{for(let x=0;x<128;x++)cart.map[y*128+x]=parseInt(l.substr(x*2,2),16)||0});
 (secs.sfx||[]).slice(0,64).forEach((l,i)=>{if(l.length<8)return;const s={spd:parseInt(l.substr(2,2),16)||1,ls:parseInt(l.substr(4,2),16)||0,le:parseInt(l.substr(6,2),16)||0,notes:[]};
  for(let k=0;k<32;k++){const q=l.substr(8+k*5,5);s.notes.push([parseInt(q.substr(0,2),16)||0,parseInt(q[2],16)||0,parseInt(q[3],16)||0,parseInt(q[4],16)||0])}cart.sfx[i]=s});
 (secs.music||[]).slice(0,64).forEach((l,i)=>{const m=l.match(/^([0-9a-f]{2}) ([0-9a-f]{8})/i);if(!m)return;const ch=[0,1,2,3].map(c=>{const b=parseInt(m[2].substr(c*2,2),16);return b&0x40?-1:b&63});cart.music[i]={f:parseInt(m[1],16)&7,ch}});
 if(secs.gfx&&secs.gfx.length>64){} // lower gfx rows double as map rows 32-63
 return {code,cart}}

/* ---------- sound: a small PICO-8-style synth ---------- */
const SR=22050,TICK=183;
const tri=p=>p<0.5?4*p-1:3-4*p;
function wave(inst,ph,ph2,st){switch(inst&7){
 case 0:return tri(ph);
 case 1:return ph<0.875?ph/0.875*2-1:(1-ph)/0.125*2-1;
 case 2:return (2*ph-1)*0.8;
 case 3:return ph<0.5?0.7:-0.7;
 case 4:return ph<0.25?0.7:-0.7;
 case 5:return (tri(ph)+tri((ph*2)%1))*0.55;
 case 6:return st.nv;
 case 7:return (tri(ph)+tri(ph2))*0.5;}}
const pfreq=p=>65.406*Math.pow(2,p/12);
/* render one sfx into samples. maxLen: samples to produce (loops fill it); trim: drop trailing silent notes */
function renderSfx(sd,off=0,len=32,maxLen=0,trim=true){
 const spd=Math.max(1,sd.spd|0),nl=spd*TICK,loop=sd.le>sd.ls;
 let order=[];const end=Math.min(32,off+len);
 if(loop&&maxLen){for(let i=off;i<Math.min(sd.le,end);i++)order.push(i);let guard=0;while(order.length*nl<maxLen&&guard++<2000)for(let i=sd.ls;i<sd.le;i++)order.push(i)}
 else{let e=end;if(trim)while(e>off&&sd.notes[e-1][2]===0)e--;for(let i=off;i<e;i++)order.push(i)}
 let total=maxLen?Math.min(maxLen,Math.max(order.length*nl,maxLen)):order.length*nl;if(!maxLen&&!order.length)total=0;
 const out=new Float32Array(Math.max(1,total));let ph=0,ph2=0,vs=0,prevF=0,prevV=0;const st={nv:0,nc:0};
 for(let k=0;k<order.length;k++){const ni=order[k],n=sd.notes[ni],base=pfreq(n[0]),v0=n[2]/7,fx=n[3];
  for(let j=0;j<nl;j++){const idx=k*nl+j;if(idx>=total)break;const t=j/nl;let f=base,v=v0;
   if(fx===1&&k>0){f=prevF+(base-prevF)*t;v=prevV+(v0-prevV)*t}
   else if(fx===2)f*=1+0.03*Math.sin(idx/SR*2*Math.PI*7);
   else if(fx===3)f*=(1-t);
   else if(fx===4)v*=t;else if(fx===5)v*=1-t;
   else if(fx===6||fx===7){const step=(fx===6?(spd<=8?2:4):(spd<=8?4:8));const g=ni&~3;const tick=Math.floor(j/TICK)+(k*spd);f=pfreq(sd.notes[g+Math.floor(tick/step)%4][0])}
   ph=(ph+f/SR)%1;ph2=(ph2+f*1.01/SR)%1;st.nc+=f/SR*8;if(st.nc>=1){st.nc%=1;st.nv=Math.random()*2-1}
   vs+=(v-vs)*0.01;out[idx]=wave(n[1],ph,ph2,st)*vs*0.22}
  prevF=base;prevV=v0}
 return out}
const SY={ctx:null,ch:[null,null,null,null],mus:null,master:null,
 ok(){try{if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.connect(this.ctx.destination)}if(this.ctx.state==="suspended")this.ctx.resume();return true}catch(e){return false}},
 buf(samples){const b=this.ctx.createBuffer(1,samples.length,SR);b.getChannelData(0).set(samples);return b},
 play(samples,ch,n,when){if(!this.ok())return;this.stopCh(ch);const s=this.ctx.createBufferSource();s.buffer=this.buf(samples);s.connect(this.master);const t=when||this.ctx.currentTime;s.start(t);
  const rec={src:s,n,end:t+samples.length/SR};this.ch[ch]=rec;s.onended=()=>{if(this.ch[ch]===rec)this.ch[ch]=null}},
 stopCh(ch){const r=this.ch[ch];if(r){try{r.src.stop()}catch(e){}this.ch[ch]=null}},
 stopAll(){for(let i=0;i<4;i++)this.stopCh(i);this.stopMusic()},
 busy(ch){const r=this.ch[ch];return r&&this.ctx&&r.end>this.ctx.currentTime},
 sfx(sfxd,n,ch,off,len,reserved=0){if(!this.ok())return -1;
  if(ch===undefined||ch===null||ch<0){ch=-1;for(let i=0;i<4;i++)if(!(reserved>>i&1)&&!this.busy(i)){ch=i;break}
   if(ch<0)for(let i=3;i>=0;i--)if(!(reserved>>i&1)){ch=i;break}if(ch<0)ch=3}
  const smp=renderSfx(sfxd[n],off||0,len||32,(sfxd[n].le>sfxd[n].ls)?SR*8:0);this.play(smp,ch,n);return ch},
 stopMusic(){const m=this.mus;if(!m)return;clearTimeout(m.timer);for(const s of m.srcs)try{s.stop()}catch(e){}this.mus=null},
 music(sfxd,musd,n,fade,mask){this.stopMusic();if(n<0||!this.ok())return;const m={srcs:[],timer:0,mask:mask||0,pat:n,gain:this.ctx.createGain()};m.gain.connect(this.master);this.mus=m;
  if(fade>0){m.gain.gain.setValueAtTime(0,this.ctx.currentTime);m.gain.gain.linearRampToValueAtTime(1,this.ctx.currentTime+fade/1000)}
  const playPat=(p,when)=>{if(this.mus!==m)return;const pat=musd[p];if(!pat||pat.ch.every(c=>c<0)){this.mus=null;return}m.pat=p;
   let lenS=0;for(const c of pat.ch){if(c<0)continue;const sd=sfxd[c];if(!(sd.le>sd.ls)){lenS=32*Math.max(1,sd.spd)*TICK;break}}
   if(!lenS){const c=pat.ch.find(c=>c>=0);lenS=32*Math.max(1,sfxd[c].spd)*TICK}
   pat.ch.forEach((c,i)=>{if(c<0)return;const smp=renderSfx(sfxd[c],0,32,lenS,false);const s=this.ctx.createBufferSource();s.buffer=this.buf(smp.length>lenS?smp.subarray(0,lenS):smp);s.connect(m.gain);s.start(when);m.srcs.push(s);if(m.srcs.length>40)m.srcs.splice(0,m.srcs.length-40)});
   let nx;if(pat.f&4)nx=-1;else if(pat.f&2){nx=0;for(let q=p;q>=0;q--)if(musd[q].f&1){nx=q;break}}else nx=p+1;
   const dur=lenS/SR;if(nx<0||nx>63){m.timer=setTimeout(()=>{if(this.mus===m)this.mus=null},dur*1000);return}
   m.timer=setTimeout(()=>playPat(nx,when+dur),Math.max(0,(when+dur-this.ctx.currentTime-0.25)*1000))};
  playPat(n,this.ctx.currentTime+0.05)}};

/* ---------- error messages in plain words ---------- */
function friendly(raw){
 let m=raw.match(/^(?:\[string "[^"]*"\]|cart):(\d+): (.*)$/s)||raw.match(/^cart:(\d+): (.*)$/s);
 let line=m?+m[1]:null,msg=m?m[2]:raw;
 let say=msg,v;
 if(v=msg.match(/attempt to perform arithmetic on a nil value \((?:global|field|local|upvalue) '([^']+)'\)/))say=`You're doing math with "${v[1]}", but it's empty (nil). Did you set it first? Check the spelling too.`;
 else if(/attempt to perform arithmetic on a nil value/.test(msg))say=`You're doing math with something that's empty (nil). One of the values hasn't been set yet.`;
 else if(v=msg.match(/attempt to index a nil value \((?:global|field|local|upvalue) '([^']+)'\)/))say=`"${v[1]}" isn't a table yet, so it can't have parts like ${v[1]}.x. Did you forget ${v[1]}={} ?`;
 else if(v=msg.match(/attempt to call a nil value \((?:global|field|method) '([^']+)'\)/))say=`There's no function called "${v[1]}". Check the spelling, or make sure you wrote that function.`;
 else if(v=msg.match(/attempt to compare (\w+) with (\w+)/))say=`You're comparing a ${v[1]} with a ${v[2]} using < or >. One of them is probably empty (nil) or the wrong type.`;
 else if(v=msg.match(/attempt to concatenate a nil value(?: \((?:global|field|local) '([^']+)'\))?/))say=`You're joining text with .. but ${v[1]?'"'+v[1]+'"':"something"} is empty (nil).`;
 else if(/'end' expected/.test(msg))say=`An "end" is missing. Every if, for, while and function needs its own end.`;
 else if(/'then' expected near '='/.test(msg))say=`To ask "are these the same?" use two equals signs: == (one = puts something into a box).`;
 else if(/'then' expected/.test(msg))say=`This "if" needs a "then" after the question (or round brackets around the question for the one-line shortcut).`;
 else if(/'do' expected/.test(msg))say=`This loop needs a "do" after it, like: for i=1,10 do`;
 else if(/'=' expected/.test(msg))say=`PICO-8 expected an = sign here. Is a word misspelled, or a bracket missing?`;
 else if(v=msg.match(/unexpected symbol near '?([^']*)'?/))say=`Something's in the wrong place near "${v[1].replace(/^'|'$/g,"")}". Did you use = where you meant == in a question? Or miss a bracket or quote?`;
 else if(/unfinished string/.test(msg))say=`A piece of text is missing its closing quote mark ".`;
 else if(/too long/.test(msg))say=msg;
 else if(/^stop: /.test(msg))say="Stopped: "+msg.slice(6);
 return {line,say,raw:msg};
}

/* ---------- the engine ---------- */
const FRAME_COST=300000; // Lua instructions that count as "100% CPU" for one 30fps frame (approximate)
class Engine{
 constructor(canvas,opts={}){
  this.cv=canvas||null;this.cx=canvas?canvas.getContext("2d"):null;this.img=this.cx?this.cx.createImageData(128,128):null;
  this.onlog=opts.onlog||(()=>{});this.onerror=opts.onerror||(()=>{});this.onstate=opts.onstate||(()=>{});this.onframe=opts.onframe||null;
  this.silent=!!opts.silent;this.cart=opts.cart||null;this.fb=new Uint8Array(16384);this.btns=[0,0];this.latch=[0,0];this.L=null;this.raf=0;
  this.mouse={x:0,y:0,b:0,w:0};this.keys=[];
 }
 reset(){
  const c=this.cart||defaultCart();this.rom=c;
  this.fb.fill(0);this.sheet=c.gfx.slice();this.mapd=c.map.slice();this.flags=c.flags.slice();this.sfxd=cloneSfx(c.sfx);this.musd=cloneMusic(c.music);
  this.mem=new Uint8Array(0x10000);this.mem[0x5f5c]=0;this.mem[0x5f5d]=0;
  this.dpal=[...Array(16).keys()];this.spal=[...Array(16).keys()];this.trans=Array(16).fill(false);this.trans[0]=true;
  this.camx=0;this.camy=0;this.clip=[0,0,128,128];this.col=6;this.curx=0;this.cury=0;this.fp=0;this.fptr=false;
  this.frames=0;this.held=[Array(6).fill(0),Array(6).fill(0)];this.calls=[];this.logs=[];this.budget=0;this.cost=0;this.err=null;this.cdata=null;this.flipMode=false;this.param=this.param||"";
  this.menu=[];
 }
 /* --- map: rows 0-31 own memory, rows 32-63 share the lower sprite sheet --- */
 mg(x,y){if(x<0||x>127||y<0||y>63)return 0;if(y<32)return this.mapd[y*128+x];const a=(y-32)*128+x;return this.sheet[0x2000+a*2]|(this.sheet[0x2000+a*2+1]<<4)}
 ms(x,y,v){if(x<0||x>127||y<0||y>63)return;v&=255;if(y<32){this.mapd[y*128+x]=v;return}const a=(y-32)*128+x;this.sheet[0x2000+a*2]=v&15;this.sheet[0x2000+a*2+1]=v>>4}
 /* --- memory --- */
 rd(a){a=a&0xffff;
  if(a<0x2000)return this.sheet[a*2]|(this.sheet[a*2+1]<<4);
  if(a<0x3000)return this.mapd[a-0x2000];
  if(a<0x3100)return this.flags[a-0x3000];
  if(a<0x3200){const i=a-0x3100,p=i>>2,c=i&3,m=this.musd[p];const ch=m.ch[c];return (ch<0?0x40|(c+1):ch)|((m.f>>c&1)&&c<3?0x80:0)}
  if(a<0x4300){const i=a-0x3200,n=Math.floor(i/68),o=i%68,s=this.sfxd[n];if(o<64){const q=s.notes[o>>1],w=q[0]|(q[1]<<6)|(q[2]<<9)|(q[3]<<12);return o&1?w>>8:w&255}return [0,s.spd,s.ls,s.le][o-64]}
  if(a>=0x5f00&&a<0x5f10)return this.dpal[a-0x5f00]|(this.trans[a-0x5f00]?0x10:0);
  if(a>=0x5f10&&a<0x5f20)return this.spal[a-0x5f10];
  if(a>=0x6000&&a<0x8000){const k=(a-0x6000)*2;return this.fb[k]|(this.fb[k+1]<<4)}
  return this.mem[a]}
 wr(a,v){a=a&0xffff;v=v&255;
  if(a<0x2000){this.sheet[a*2]=v&15;this.sheet[a*2+1]=v>>4;return}
  if(a<0x3000){this.mapd[a-0x2000]=v;return}
  if(a<0x3100){this.flags[a-0x3000]=v;return}
  if(a<0x3200){const i=a-0x3100,p=i>>2,c=i&3,m=this.musd[p];m.ch[c]=v&0x40?-1:v&63;if(c<3)m.f=(m.f&~(1<<c))|((v>>7)<<c);return}
  if(a<0x4300){const i=a-0x3200,n=Math.floor(i/68),o=i%68,s=this.sfxd[n];if(o<64){const q=s.notes[o>>1];let w=q[0]|(q[1]<<6)|(q[2]<<9)|(q[3]<<12);w=o&1?(w&255)|(v<<8):(w&0xff00)|v;q[0]=w&63;q[1]=w>>6&7;q[2]=w>>9&7;q[3]=w>>12&7;return}if(o===65)s.spd=v;else if(o===66)s.ls=v;else if(o===67)s.le=v;return}
  if(a>=0x5f00&&a<0x5f10){this.dpal[a-0x5f00]=v&15;this.trans[a-0x5f00]=!!(v&0x10);return}
  if(a>=0x5f10&&a<0x5f20){this.spal[a-0x5f10]=v;return}
  if(a>=0x6000&&a<0x8000){const k=(a-0x6000)*2;this.fb[k]=v&15;this.fb[k+1]=v>>4;return}
  this.mem[a]=v}
 romrd(a){const save=[this.sheet,this.mapd,this.flags,this.sfxd,this.musd];const c=this.rom;this.sheet=c.gfx;this.mapd=c.map;this.flags=c.flags;this.sfxd=c.sfx;this.musd=c.music;const v=a<0x4300?this.rd(a):0;[this.sheet,this.mapd,this.flags,this.sfxd,this.musd]=save;return v}
 /* --- pixel helpers --- */
 px(x,y,c){x=Math.floor(x)-this.camx;y=Math.floor(y)-this.camy;const k=this.clip;if(x<k[0]||y<k[1]||x>=k[0]+k[2]||y>=k[1]+k[3])return;
  let cc=c&15;if(this.fp){const bit=15-((y&3)*4+(x&3));if((this.fp>>bit)&1){if(this.fptr)return;cc=(c>>4)&15}}
  this.fb[y*128+x]=this.dpal[cc]&15}
 raw(x,y,c){x=Math.floor(x)-this.camx;y=Math.floor(y)-this.camy;const k=this.clip;if(x<k[0]||y<k[1]||x>=k[0]+k[2]||y>=k[1]+k[3])return;this.fb[y*128+x]=this.dpal[c&15]&15}
 C(c){if(c===undefined||c===null)return this.col;this.col=c|0;return c|0}
 hline(x0,x1,y,c){if(x0>x1)[x0,x1]=[x1,x0];for(let x=Math.round(x0);x<=Math.round(x1);x++)this.px(x,y,c)}
 glyph(ch,x,y,c,wide,tall){const sx=wide?2:1,sy=tall?2:1;const w=WIDE[ch];
  if(w){for(let j=0;j<35;j++)if(w[j]==="1")for(let a=0;a<sx;a++)for(let b=0;b<sy;b++)this.raw(x+(j%7)*sx+a,y+Math.floor(j/7)*sy+b,c);return 8*sx}
  const g=F[ch.toLowerCase()]||F["?"];for(let j=0;j<15;j++)if(g[j]==="1")for(let a=0;a<sx;a++)for(let b=0;b<sy;b++)this.raw(x+(j%3)*sx+a,y+Math.floor(j/3)*sy+b,c);return 4*sx}
 /* --- api --- */
 api(){
  const E=this;
  return {
   cls(c){E.fb.fill(E.dpal[(c||0)&15]&15);E.curx=0;E.cury=0;E.log("cls",[c||0])},
   pset(x,y,c){c=E.C(c);E.px(x,y,c);E.log("pset",[x,y,c])},
   pget(x,y){x=Math.floor(x)-E.camx;y=Math.floor(y)-E.camy;if(x<0||y<0||x>127||y>127)return 0;return E.fb[y*128+x]},
   line(x0,y0,x1,y1,c){c=E.C(c);E.log("line",[x0,y0,x1,y1,c]);x0=Math.round(x0||0);y0=Math.round(y0||0);x1=Math.round(x1??x0);y1=Math.round(y1??y0);
    const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=0;
    while(n++<1000){E.px(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}},
   rect(x0,y0,x1,y1,c){c=E.C(c);E.log("rect",[x0,y0,x1,y1,c]);[x0,x1]=[Math.min(x0,x1),Math.max(x0,x1)];[y0,y1]=[Math.min(y0,y1),Math.max(y0,y1)];
    E.hline(x0,x1,y0,c);E.hline(x0,x1,y1,c);for(let y=Math.round(y0);y<=Math.round(y1);y++){E.px(x0,y,c);E.px(x1,y,c)}},
   rectfill(x0,y0,x1,y1,c){c=E.C(c);E.log("rectfill",[x0,y0,x1,y1,c]);[y0,y1]=[Math.min(y0,y1),Math.max(y0,y1)];for(let y=Math.round(y0);y<=Math.round(y1);y++)E.hline(x0,x1,y,c)},
   rrect(x,y,w,h,r,c){c=E.C(c);E.log("rrect",[x,y,w,h,r,c]);E.rround(x,y,w,h,r||0,c,false)},
   rrectfill(x,y,w,h,r,c){c=E.C(c);E.log("rrectfill",[x,y,w,h,r,c]);E.rround(x,y,w,h,r||0,c,true)},
   circ(x,y,r,c){c=E.C(c);r=Math.floor(r??4);E.log("circ",[x,y,r,c]);x=Math.floor(x);y=Math.floor(y);let a=r,b=0,d=1-r;
    while(b<=a){for(const [p,q] of [[a,b],[b,a],[-a,b],[-b,a],[a,-b],[b,-a],[-a,-b],[-b,-a]])E.px(x+p,y+q,c);b++;if(d<0)d+=2*b+1;else{a--;d+=2*(b-a)+1}}},
   circfill(x,y,r,c){c=E.C(c);r=Math.floor(r??4);E.log("circfill",[x,y,r,c]);x=Math.floor(x);y=Math.floor(y);let a=r,b=0,d=1-r;
    while(b<=a){E.hline(x-a,x+a,y+b,c);E.hline(x-a,x+a,y-b,c);E.hline(x-b,x+b,y+a,c);E.hline(x-b,x+b,y-a,c);b++;if(d<0)d+=2*b+1;else{a--;d+=2*(b-a)+1}}},
   oval(x0,y0,x1,y1,c){c=E.C(c);E.log("oval",[x0,y0,x1,y1,c]);E.ellipse(x0,y0,x1,y1,c,false)},
   ovalfill(x0,y0,x1,y1,c){c=E.C(c);E.log("ovalfill",[x0,y0,x1,y1,c]);E.ellipse(x0,y0,x1,y1,c,true)},
   _print(s,x,y,c){c=E.C(c);const nocoord=x===undefined||x===null;if(nocoord){x=E.curx;y=E.cury}
    E.log("print",[s,x,y,c]);let cx=x,cy=y,maxx=x,bg=-1,wide=false,tall=false,lh=6;const chars=[...String(s)];
    for(let i=0;i<chars.length;i++){let ch=chars[i];
     if(ch==="\n"){cx=x;cy+=lh;lh=6;continue}
     if(ch==="\r"){cx=x;continue}
     if(ch==="\f"&&i+1<chars.length){c=parseInt(chars[++i],16)||0;continue}
     if(ch==="\x02"&&i+1<chars.length){bg=parseInt(chars[++i],16);continue}
     if(ch==="\x01"&&i+2<chars.length){const n=parseInt(chars[++i],16)||0,r=chars[++i];for(let k=0;k<n;k++)cx+=E.glyph(r,cx,cy,c,wide,tall);continue}
     if(ch==="\x06"&&i+1<chars.length){const k=chars[++i];if(k==="w")wide=true;else if(k==="t")tall=true;else if(k==="-"){const q=chars[++i];if(q==="w")wide=false;if(q==="t")tall=false}else if(k==="c"){E.fb.fill(E.dpal[parseInt(chars[++i],16)&15]&15);cx=x=0;cy=0}continue}
     if(ch==="\x03"||ch==="\x04"||ch==="\x05"){i++;continue}
     if(ch==="️"||ch==="\x07")continue;
     const adv=(WIDE[ch]?8:4)*(wide?2:1);if(bg>=0)for(let a=0;a<adv;a++)for(let b=0;b<6*(tall?2:1);b++)E.raw(cx+a,cy-1+b,bg);
     cx+=E.glyph(ch,cx,cy,c,wide,tall);if(tall)lh=12;maxx=Math.max(maxx,cx)}
    if(nocoord){E.cury=cy+lh;if(E.cury>122){E.scroll();E.cury=122}}else{E.curx=x;E.cury=cy+lh}return Math.max(maxx,cx)},
   cursor(x,y,c){E.curx=x||0;E.cury=y||0;if(c!=null)E.col=c},
   color(c){E.col=(c??6)|0},
   camera(x,y){E.camx=Math.floor(x||0);E.camy=Math.floor(y||0);E.log("camera",[x||0,y||0])},
   clip(x,y,w,h){if(x==null)E.clip=[0,0,128,128];else E.clip=[x|0,y|0,w|0,h|0]},
   _pal(a,b,p){if(a==null){E.dpal=[...Array(16).keys()];E.spal=[...Array(16).keys()];E.trans=Array(16).fill(false);E.trans[0]=true;return}if(p===1)E.spal[a&15]=b;else E.dpal[a&15]=b&15},
   palt(c,t){if(c==null){E.trans=Array(16).fill(false);E.trans[0]=true;return}if(t===undefined){for(let i=0;i<16;i++)E.trans[i]=!!((c>>(15-i))&1);return}E.trans[c&15]=!!t},
   fillp(p){if(p==null||p===0){E.fp=0;E.fptr=false;return}E.fp=Math.floor(p)&0xffff;E.fptr=(p%1)!==0},
   spr(n,x,y,w,h,fx,fy){n=Math.floor(n||0);w=w||1;h=h||1;E.log("spr",[n,x,y,w,h,!!fx,!!fy]);
    const W=Math.floor(w*8),H=Math.floor(h*8),sx=(n%16)*8,sy=Math.floor(n/16)*8;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const c=E.sheet[(sy+(fy?H-1-j:j))*128+sx+(fx?W-1-i:i)];if(c===undefined||E.trans[c])continue;E.px(x+i,y+j,c)}},
   sspr(sx,sy,sw,sh,dx,dy,dw,dh,fx,fy){dw=dw??sw;dh=dh??sh;E.log("sspr",[sx,sy,sw,sh,dx,dy,dw,dh]);
    for(let j=0;j<Math.floor(dh);j++)for(let i=0;i<Math.floor(dw);i++){const u=Math.floor(sx+(fx?dw-1-i:i)*sw/dw),v=Math.floor(sy+(fy?dh-1-j:j)*sh/dh);if(u<0||v<0||u>127||v>127)continue;const c=E.sheet[v*128+u];if(E.trans[c])continue;E.px(dx+i,dy+j,c)}},
   sget(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>127||y>127)return 0;return E.sheet[y*128+x]},
   sset(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>127||y>127)return;E.sheet[y*128+x]=E.C(c)&15},
   fget(n,f){const v=E.flags[Math.floor(n||0)&255]||0;if(f==null)return v;return ((v>>f)&1)===1},
   fset(n,f,v){n=Math.floor(n)&255;if(v===undefined){E.flags[n]=f|0;return}const b=1<<f;E.flags[n]=v?(E.flags[n]|b):(E.flags[n]&~b)},
   mget(x,y){return E.mg(Math.floor(x),Math.floor(y))},
   mset(x,y,v){E.ms(Math.floor(x),Math.floor(y),v|0)},
   map(cx,cy,sx,sy,w,h,layer){cx=Math.floor(cx||0);cy=Math.floor(cy||0);sx=sx||0;sy=sy||0;w=w??128;h=h??32;E.log("map",[cx,cy,sx,sy,w,h,layer]);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=E.mg(cx+i,cy+j);if(!n)continue;if(layer&&!((E.flags[n]||0)&layer))continue;E.drawspr(n,sx+i*8,sy+j*8)}},
   tline(x0,y0,x1,y1,mx,my,mdx,mdy,layer){E.log("tline",[x0,y0,x1,y1,mx,my]);mdx=mdx??0.125;mdy=mdy??0;x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
    const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++){const px=n?Math.round(x0+(x1-x0)*i/n):x0,py=n?Math.round(y0+(y1-y0)*i/n):y0;
     const tx=Math.floor(mx),ty=Math.floor(my),t=E.mg(tx&127,ty&63);if(t&&!(layer&&!((E.flags[t]||0)&layer))){const u=Math.floor((mx-tx)*8)&7,v=Math.floor((my-ty)*8)&7;const c=E.sheet[(Math.floor(t/16)*8+v)*128+(t%16)*8+u];if(!E.trans[c])E.px(px,py,c)}
     mx+=mdx;my+=mdy}},
   btn(b,p){p=p||0;if(b==null)return E.held[p].reduce((a,v,i)=>a|(v?1<<i:0),0)|(E.held[1].reduce((a,v,i)=>a|(v?1<<i:0),0)<<8);return !!E.held[p][b]},
   btnp(b,p){p=p||0;const d=E.mem[0x5f5c]||15,r=E.mem[0x5f5d]||4;const f=k=>{const h=E.held[p][k];if(h===1)return true;if(d===255)return false;return h>d&&(h-d-1)%r===0};
    if(b==null){let m=0;for(let k=0;k<6;k++)if(f(k))m|=1<<k;return m}return f(b)},
   sfx(n,ch,off,len){n=n|0;E.log("sfx",[n,ch]);E.note("♪ sfx("+n+")");if(E.silent)return;
    if(n===-1){if(ch==null||ch<0)for(let i=0;i<4;i++)SY.stopCh(i);else SY.stopCh(ch);return}if(n===-2){if(ch!=null)SY.stopCh(ch);return}
    if(n>=0&&n<64)SY.sfx(E.sfxd,n,ch,off,len,SY.mus?SY.mus.mask:0)},
   music(n,fade,mask){n=n??0;E.log("music",[n]);E.note(n<0?"♪ music stopped":"♪ music("+n+")");if(E.silent)return;if(n<0){SY.stopMusic();return}SY.music(E.sfxd,E.musd,n|0,fade||0,mask||0)},
   t(){return E.frames/E.fps},time(){return E.frames/E.fps},
   stat(n){switch(n){case 0:return 64;case 1:return Math.min(9.99,+(E.cost/(FRAME_COST*30/E.fps)).toFixed(3));case 6:return E.param||"";case 7:return E.fps;
    case 30:return E.mem[0x5f2d]&1?E.keys.length>0:false;case 31:return E.mem[0x5f2d]&1&&E.keys.length?E.keys.shift():"";
    case 32:return E.mouse.x;case 33:return E.mouse.y;case 34:return E.mem[0x5f2d]&1?E.mouse.b:0;case 36:{const w=E.mouse.w;E.mouse.w=0;return w}
    case 46:case 47:case 48:case 49:{const r=SY.ch[n-46];return r&&SY.ctx&&r.end>SY.ctx.currentTime?r.n:-1}
    case 54:return SY.mus?SY.mus.pat:-1}return 0},
   printh(s){E.note(String(s))},
   cartdata(id){E.cdata="p8q_"+id;try{E.cvals=JSON.parse(localStorage.getItem(E.cdata)||"{}")}catch(e){E.cvals={}}},
   dget(i){return (E.cvals&&E.cvals[i])||0},
   dset(i,v){if(!E.cvals)return;E.cvals[i]=v;try{localStorage.setItem(E.cdata,JSON.stringify(E.cvals))}catch(e){}},
   peek(a,n){a=Math.floor(a||0);n=n||1;if(n===1)return E.rd(a);const r=[];for(let i=0;i<n;i++)r.push(E.rd(a+i));return r},
   poke(a,...v){a=Math.floor(a||0);v.forEach((b,i)=>E.wr(a+i,b|0))},
   peek2(a){a=Math.floor(a);let v=E.rd(a)|(E.rd(a+1)<<8);return v>=32768?v-65536:v},
   poke2(a,v){a=Math.floor(a);v=Math.floor(v)&0xffff;E.wr(a,v);E.wr(a+1,v>>8)},
   peek4(a){a=Math.floor(a);let v=(E.rd(a)|(E.rd(a+1)<<8)|(E.rd(a+2)<<16)|(E.rd(a+3)<<24));return v/65536},
   poke4(a,v){a=Math.floor(a);const iv=Math.round(v*65536)|0;for(let i=0;i<4;i++)E.wr(a+i,(iv>>(8*i))&255)},
   memcpy(d,s,n){d=Math.floor(d);s=Math.floor(s);n=Math.floor(n);const tmp=[];for(let i=0;i<n;i++)tmp.push(E.rd(s+i));for(let i=0;i<n;i++)E.wr(d+i,tmp[i])},
   memset(d,v,n){d=Math.floor(d);n=Math.floor(n);for(let i=0;i<n;i++)E.wr(d+i,v)},
   reload(d,s,n){if(d==null){d=0;s=0;n=0x4300}d=Math.floor(d);s=Math.floor(s??d);n=Math.floor(n??0x4300);for(let i=0;i<n;i++)E.wr(d+i,E.romrd(s+i))},
   cstore(){},
   _menuitem(i,label){if(label==null)E.menu=E.menu.filter(m=>m.i!==i);else{E.menu=E.menu.filter(m=>m.i!==i);E.menu.push({i,label})}E.note("☰ pause menu: "+E.menu.map(m=>m.label).join(", "))},
   _load(name,bc,param){const C=window.P8CARTS||{};if(!C[name])throw new Error("load: there's no cart called "+name);E.pendingLoad={code:C[name],param:param||"",bc:bc||""};throw new Error("__load__")},
  };
 }
 rround(x,y,w,h,r,c,fill){r=Math.max(0,Math.min(r,Math.floor(Math.min(w,h)/2)));for(let j=0;j<h;j++){let inset=0;const dy=j<r?r-j-0.5:j>=h-r?j-(h-r)+0.5:-1;if(dy>=0)inset=Math.round(r-Math.sqrt(Math.max(0,r*r-dy*dy)));
  if(fill)this.hline(x+inset,x+w-1-inset,y+j,c);else if(j===0||j===h-1)this.hline(x+inset,x+w-1-inset,y+j,c);else{this.px(x+inset,y+j,c);this.px(x+w-1-inset,y+j,c)}}}
 drawspr(n,x,y){const sx=(n%16)*8,sy=Math.floor(n/16)*8;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const c=this.sheet[(sy+j)*128+sx+i];if(this.trans[c])continue;this.px(x+i,y+j,c)}}
 ellipse(x0,y0,x1,y1,c,fill){if(x0>x1)[x0,x1]=[x1,x0];if(y0>y1)[y0,y1]=[y1,y0];const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;
  for(let y=Math.round(y0);y<=Math.round(y1);y++){const dy=(y-cy)/(ry||1),w=rx*Math.sqrt(Math.max(0,1-dy*dy));if(fill)this.hline(cx-w,cx+w,y,c);else{this.px(cx-w,y,c);this.px(cx+w,y,c)}}
  for(let x=Math.round(x0);x<=Math.round(x1)&&!fill;x++){const dx=(x-cx)/(rx||1),h=ry*Math.sqrt(Math.max(0,1-dx*dx));this.px(x,cy-h,c);this.px(x,cy+h,c)}}
 scroll(){this.fb.copyWithin(0,6*128);this.fb.fill(0,122*128)}
 log(f,a){if(this.calls.length<20000)this.calls.push({f,a,frame:this.frames})}
 note(s){this.logs.push(s);this.onlog(s)}
 /* --- lua plumbing --- */
 pushv(L,v){if(v===undefined||v===null)lua.lua_pushnil(L);else if(typeof v==="boolean")lua.lua_pushboolean(L,v);else if(typeof v==="number"){if(Number.isInteger(v))lua.lua_pushinteger(L,v);else lua.lua_pushnumber(L,v)}else lua.lua_pushstring(L,to_luastring(String(v)))}
 getv(L,i){const t=lua.lua_type(L,i);if(t===lua.LUA_TNUMBER)return lua.lua_tonumber(L,i);if(t===lua.LUA_TBOOLEAN)return lua.lua_toboolean(L,i);if(t===lua.LUA_TSTRING)return lua.lua_tojsstring(L,i);return undefined}
 boot(src){
  this.stop();this.reset();
  const L=lauxlib.luaL_newstate();lualib.luaL_openlibs(L);this.L=L;
  const api=this._api=this.api(),E=this;
  for(const name in api){const fn=api[name];
   lua.lua_pushjsfunction(L,function(L){const n=lua.lua_gettop(L),args=[];for(let i=1;i<=n;i++)args.push(E.getv(L,i));
    let r;try{r=fn.apply(null,args)}catch(e){return lauxlib.luaL_error(L,to_luastring(String(e.message||e)))}
    if(r===undefined)return 0;if(Array.isArray(r)){r.forEach(v=>E.pushv(L,v));return r.length}E.pushv(L,r);return 1});
   lua.lua_setglobal(L,to_luastring(name));}
  lua.lua_sethook(L,(L)=>{E.budget+=1000;if(E.budget>E.limit)lauxlib.luaL_error(L,to_luastring("too long: your code ran for too long. Is there a loop that never ends?"))},lua.LUA_MASKCOUNT,1000);
  this.exec(PRELUDE,"prelude");
  this.fps=30;this.limit=8e6;
  const lsrc=pre(src);this.lsrc=lsrc;
  if(!this.exec("__mainf=function(...) "+lsrc+"\nend","cart"))return !this.err;
  if(!this.exec("__start()","boot"))return !this.err;
  this.flipMode=this.g("__alive")===true;
  if(!this.flipMode&&!this.afterMain())return !this.err;
  this.limit=4e6;
  this.blit();return true;
 }
 afterMain(){
  this.hasUpdate=this.isfn("_update60")?"_update60":(this.isfn("_update")?"_update":null);this.fps=this.hasUpdate==="_update60"?60:30;
  this.hasDraw=this.isfn("_draw");
  if(this.isfn("_init")&&!this.callg("_init"))return false;return true}
 exec(code,name){const L=this.L;this.budget=0;
  let st=lauxlib.luaL_loadbuffer(L,to_luastring(code),null,to_luastring(name));
  if(st===lua.LUA_OK)st=lua.lua_pcall(L,0,0,0);
  if(st!==lua.LUA_OK){const raw=lua.lua_tojsstring(L,-1)||"error";lua.lua_pop(L,1);this.fail(raw);return false}return true}
 isfn(n){if(!this.L)return false;const t=lua.lua_getglobal(this.L,to_luastring(n));lua.lua_pop(this.L,1);return t===lua.LUA_TFUNCTION}
 callg(n){const L=this.L;lua.lua_getglobal(L,to_luastring(n));const st=lua.lua_pcall(L,0,0,0);if(st!==lua.LUA_OK){const raw=lua.lua_tojsstring(L,-1)||"error";lua.lua_pop(L,1);this.fail(raw);return false}return true}
 fail(raw){raw=String(raw).replace(/^\[string "([^"]*)"\]/,"$1");
  if(/__load__/.test(raw)&&this.pendingLoad){const p=this.pendingLoad;this.pendingLoad=null;this.param=p.param;this.note("⏏ load: switched cartridge");const run=this.running;const ok=this.boot(p.code);if(ok&&run)this.play();return}
  this.err=friendly(raw);this.stop();this.blit();this.onerror(this.err)}
 step(){
  for(let p=0;p<2;p++){const m=this.btns[p]|this.latch[p];for(let b=0;b<6;b++)this.held[p][b]=m>>b&1?this.held[p][b]+1:0;this.latch[p]=0}
  this.budget=0;
  if(this.flipMode){if(!this.exec("__step()","boot"))return false;if(this.err)return false;if(this.g("__alive")!==true){this.flipMode=false;if(!this.afterMain())return false}this.cost=this.budget;this.frames++;return true}
  if(this.hasUpdate&&!this.callg(this.hasUpdate))return false;
  if(this.hasDraw&&!this.callg("_draw"))return false;
  this.cost=this.budget;this.frames++;return true;
 }
 get loops(){return !!(this.hasUpdate||this.hasDraw||this.flipMode)}
 play(){ // realtime loop on screen
  if(!this.loops||this.err)return;
  let last=performance.now(),acc=0;const dt=1000/this.fps;this.running=true;this.onstate(true);
  const tick=now=>{if(!this.running)return;acc+=Math.min(100,now-last);last=now;let n=0;
   while(acc>=dt&&n<4){acc-=dt;n++;if(!this.step())return;}
   if(n){this.blit();if(this.onframe)this.onframe()}this.raf=requestAnimationFrame(tick)};
  this.raf=requestAnimationFrame(tick);
 }
 stop(){if(this.running){this.running=false;cancelAnimationFrame(this.raf);this.onstate(false);if(!this.silent)SY.stopAll()}}
 run(src){if(!this.silent)SY.ok();const ok=this.boot(src);if(ok)this.play();return ok}
 /* simulate frames for checking: hold = {frame:mask} or a fixed mask */
 sim(n,hold){for(let i=0;i<n;i++){const m=typeof hold==="function"?hold(i):(hold||0);this.btns[0]=m;if(this.err)return false;if(!this.step())return false}this.btns[0]=0;return true}
 g(expr){ // evaluate a lua expression and return a js value
  const L=this.L;if(!L)return undefined;this.budget=0;
  if(lauxlib.luaL_loadbuffer(L,to_luastring("return "+pre(expr)),null,to_luastring("check"))!==lua.LUA_OK){lua.lua_pop(L,1);return undefined}
  if(lua.lua_pcall(L,0,1,0)!==lua.LUA_OK){lua.lua_pop(L,1);return undefined}
  const v=this.tojs(L,-1,0);lua.lua_pop(L,1);return v}
 tojs(L,i,d){const t=lua.lua_type(L,i);
  if(t===lua.LUA_TTABLE){if(d>4)return {};const o={};i=lua.lua_absindex(L,i);lua.lua_pushnil(L);
   while(lua.lua_next(L,i)!==0){const k=lua.lua_type(L,-2)===lua.LUA_TNUMBER?lua.lua_tonumber(L,-2):lua.lua_tojsstring(L,-2);o[k]=this.tojs(L,-1,d+1);lua.lua_pop(L,1)}return o}
  if(t===lua.LUA_TFUNCTION)return {fn:true};return this.getv(L,i)}
 blit(){if(!this.cx)return;const d=this.img.data;
  for(let i=0;i<16384;i++){const s=this.spal[this.fb[i]];const c=s>=128?SRGB[s-128]:RGB[s&15];d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255}
  this.cx.putImageData(this.img,0,0)}
}

/* ---------- syntax colouring (PICO-8 style) ---------- */
const API=new Set("rrect rrectfill tline peek2 poke2 peek4 poke4 reload cstore load print cls pset pget line rect rectfill circ circfill oval ovalfill spr sspr sget sset fget fset pal palt fillp camera clip color cursor map mget mset btn btnp sfx music add del deli count all foreach pairs ipairs flr ceil abs min max mid sqrt sin cos atan2 rnd srand sgn band bor bxor bnot shl shr sub tostr tonum split ord chr type time t cocreate coresume costatus yield peek poke memcpy memset cartdata dget dset menuitem stat printh stop assert setmetatable getmetatable _init _update _update60 _draw".split(" "));
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function hl(code){
 let out="";const re=/(--\[\[[\s\S]*?(?:\]\]|$)|--[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(0x[0-9a-fA-F.]+|0b[01.]+|\d+\.?\d*|\.\d+)|([A-Za-z_][A-Za-z0-9_]*)|([^\sA-Za-z0-9_])|(\s+)/g;let m;
 while((m=re.exec(code))){const v=esc(m[0]);
  if(m[1])out+=`<i class="k-c">${v}</i>`;else if(m[2])out+=`<i class="k-s">${v}</i>`;else if(m[3])out+=`<i class="k-n">${v}</i>`;
  else if(m[4]){const w=m[4];out+=(w==="true"||w==="false"||w==="nil")?`<i class="k-l">${v}</i>`:KEYW.has(w)?`<i class="k-k">${v}</i>`:API.has(w)?`<i class="k-a">${v}</i>`:v}
  else if(m[5])out+=`<i class="k-o">${v}</i>`;else out+=v}
 return out}

function tokens(src){let n=0;for(const t of tokenize(src)){if(t.t==="ws"||t.t==="com")continue;if(t.t==="name"&&(t.v==="end"||t.v==="local"))continue;if(t.t==="op"&&[",",".",":",";",")","]","}"].includes(t.v))continue;n++}return n}
window.P8={SY,renderSfx,defaultCart,cloneCart,toP8,fromP8,NOTE_NAMES,pfreq,tokens,Engine,pre,PAL,SPRITE_NAMES,SPR,hl,friendly,MAPROWS};
})();
