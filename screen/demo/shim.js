/* Web demo of The Fool's Post: stands in for server.py and the machine (card reader, POST slot, printer, AI).
   Everything is kept in this browser only. */
(function(){
"use strict";
const DAY_HOURS=0.05;                  /* one Fool day = 3 minutes here, so a walk can be watched in class */
const KEY="fp-demo-state",LKEY="fp-demo-life";
const mem={};
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return k in mem?mem[k]:d}};
const put=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ---- the machine's messages (card in, card out, letter dropped) ---- */
const ES=[];
function FakeES(){this.onmessage=null;this._l=[];ES.push(this);
  setTimeout(()=>this._send({type:"hw",arduino:true,port:"web demo"}),50)}
FakeES.prototype.addEventListener=function(t,f){if(t==="message")this._l.push(f)};
FakeES.prototype.removeEventListener=function(){};
FakeES.prototype.close=function(){};
FakeES.prototype._send=function(ev){const e={data:JSON.stringify(ev)};try{this.onmessage&&this.onmessage(e)}catch(x){console.error(x)}this._l.forEach(f=>{try{f(e)}catch(x){console.error(x)}})};
const emit=ev=>ES.forEach(s=>s._send(ev));
window.__fpEmit=emit;
const RealES=window.EventSource;
window.EventSource=function(u){return String(u).includes("/api/events")?new FakeES():new RealES(u)};

/* ---- the spirits' lives (life.py), with a few lives already under way so there is something to see ---- */
const NOW=()=>Date.now();
function seed(){return {clock:60,sp:{
  "the-lovers":{born:56,last:56,letters:1,box:1},
  "wheel-of-fortune":{born:10,last:47,letters:2,box:2},
  "the-empress":{born:5,last:39,letters:2,box:2},
  "temperance":{born:0,last:2,letters:7,box:7,dead:true,cause:"waiting",age:31}}}}
let LV=get(LKEY,null)||seed();
const STAGE=a=>a<7?"sprout":a<40?"grown":a<90?"elder":"ancient";
function view(){const o={};for(const [k,v] of Object.entries(LV.sp)){
  if(v.dead){o[k]={dead:true,cause:v.cause,age:v.age,box:v.box,stage:STAGE(v.age),health:"gone",silence:0};continue}
  const age=LV.clock-v.born,sil=LV.clock-v.last,f=Math.min(1.6,1+.12*Math.max(0,v.letters-1)),s=sil*f;
  o[k]={age,stage:STAGE(age),silence:sil,box:v.box,health:s>=22?"gravely ill":s>=15?"unwell":s>=8?"missing you":"well",dead:false}}
  return {spirits:o,clock:LV.clock}}
function tick(n){LV.clock+=n;for(const [k,v] of Object.entries(LV.sp)){if(v.dead)continue;
  const age=LV.clock-v.born,f=Math.min(1.6,1+.12*Math.max(0,v.letters-1)),s=(LV.clock-v.last)*f;
  if(age>=120||s>=30){v.dead=true;v.cause=age>=120?"old age":"waiting";v.age=age;setTimeout(()=>emit({type:"life",event:"died",spirit:k}),300)}
  else if(s>=22&&!v.warned){v.warned=true;setTimeout(()=>emit({type:"life",event:"worry",spirit:k}),300)}}
  put(LKEY,LV)}
function wrote(k){if(!k||k==="the-fool")return;const v=LV.sp[k];
  if(!v||v.dead)LV.sp[k]={born:LV.clock,last:LV.clock,letters:1,box:1};else{v.last=LV.clock;v.letters++;v.box++;v.warned=false}put(LKEY,LV)}

/* ---- the server's API ---- */
const ok=o=>new Response(JSON.stringify(o===undefined?{ok:true}:o),{status:200,headers:{"Content-Type":"application/json"}});
const realFetch=window.fetch.bind(window);
window.fetch=function(input,init){
  const url=typeof input==="string"?input:input&&input.url||"";
  let p;try{p=new URL(url,location.href)}catch(e){return realFetch(input,init)}
  if(p.hostname.endsWith("open-meteo.com"))return Promise.reject(new Error("no live weather in the web demo"));
  const i=p.pathname.indexOf("/api/");if(i<0||p.origin!==location.origin)return realFetch(input,init);
  const r=p.pathname.slice(i),m=(init&&init.method||"GET").toUpperCase();
  let b={};try{b=init&&init.body?JSON.parse(init.body):{}}catch(e){}
  if(r==="/api/state")return Promise.resolve(m==="POST"?(put(KEY,b),ok()):ok(get(KEY,{})));
  if(r==="/api/config")return Promise.resolve(ok({dayHours:DAY_HOURS,cards:{}}));
  if(r==="/api/status")return Promise.resolve(ok({arduino:true,port:"web demo",printer:"shown below the screen",ai:false,cards:22,dayHours:DAY_HOURS}));
  if(r==="/api/letter"){if(!b.dup)wrote(b.spirit);return Promise.resolve(ok())}
  if(r==="/api/life")return Promise.resolve(ok(view()));
  if(r==="/api/life/day"){tick(+b.n||1);return Promise.resolve(ok(view()))}
  if(r==="/api/life/reset"){LV={clock:0,sp:{}};put(LKEY,LV);return Promise.resolve(ok(view()))}
  if(r==="/api/test-ai")return Promise.resolve(ok({ok:false,error:"the web demo has no AI; on the machine the spirit writes the reply"}));
  return Promise.resolve(ok());
};
window.__fpDemo={emit,reset(){try{localStorage.removeItem(KEY);localStorage.removeItem(LKEY)}catch(e){}for(const k in mem)delete mem[k];location.reload()}};
})();
