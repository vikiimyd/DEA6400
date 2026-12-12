/* 18 Nov (viki): the Fool puts on a beige trench in autumn and a brown wool coat in winter, the two coats from her
   photos, when he goes out with a letter (the road, the hand-over, the crow, the rain); at home behind the counter he
   stays in his pyjamas ("其他时候在家里就不穿了").
   19 Nov (viki): "午睡不用了": no lunch nap at all; 1-2 pm is an ordinary hour behind the counter. The night's sleep
   (23-7) is unchanged. (The head-down nap code below stays but never runs, since sleepNow() no longer says "nap".)
   Loaded after the game's own script (and the village add-on), so it can reach its functions and change them.
   Art: fool/outfit/<autumn|winter|pyjama>/ (Midjourney clips, cut out the same way as the old ones). Every file is
   optional: whatever isn't there, the old pyjama art plays instead. */
(function(){
"use strict";
const VER="outfits 19 Nov";
/* ---------- 0. no lunch nap: the game's sleepNow() says "nap" from 13:00 to 14:00; from now on it never does ---------- */
if(typeof sleepNow==="function"){const sleep0=sleepNow;
  sleepNow=function(){const r=sleep0.apply(this,arguments);return r==="nap"?null:r};
  document.querySelectorAll('option[value="nap"]').forEach(o=>o.remove())}   /* and the service menu's "lunch nap" preview goes */
const HAVE={"autumn":["deliver-walk","deliver-wave","fight","forlorn-rain","road","rob","walk"],"winter":["deliver-walk","deliver-wave","fight","forlorn-rain","road","rob","walk"]};                       /* outfit -> names of the files that are there (filled in by the build) */
const Q="?v=6";                             /* ?v=N, so the browser never keeps an older copy */
const outfit=()=>SEASON==="autumn"&&HAVE.autumn?"autumn":SEASON==="winter"&&HAVE.winter?"winter":"pyjama";
const has=(o,n)=>!!(HAVE[o]&&HAVE[o].includes(n));
/* fool/<name>.webm|webp -> that outfit's file, when there is one */
function mapSrc(v){const m=/^(?:\.\/)?fool\/([a-z0-9-]+)\.(webm|webp)(\?.*)?$/.exec(v||"");if(!m)return v;
  const o=outfit();return has(o,m[1])?`fool/outfit/${o}/${m[1]}.${m[2]}${Q}`:v}

/* ---------- 1. elements the game keeps and re-checks (the still, the road walker, the window clips) ----------
   The game compares their src with the old names (fool.getAttribute("src")!=="fool/walk.webp"), so each one
   answers with the old name while it really shows the outfit's file. */
function dressEl(el){if(!el||el._dressed)return;el._dressed=true;
  const P=el instanceof HTMLVideoElement?HTMLMediaElement.prototype:HTMLImageElement.prototype,d=Object.getOwnPropertyDescriptor(P,"src");
  const ga=el.getAttribute.bind(el),sa=el.setAttribute.bind(el);el._logical=ga("src");
  Object.defineProperty(el,"src",{configurable:true,get(){return el._logical!=null?el._logical:d.get.call(el)},
    set(v){el._logical=v;const r=mapSrc(v);if(ga("src")!==r)d.set.call(el,r)}});
  el.getAttribute=n=>n==="src"&&el._logical!=null?el._logical:ga(n);
  el.setAttribute=(n,v)=>{if(n==="src")el.src=v;else sa(n,v)};
  if(el._logical)el.src=el._logical}
function redress(el){if(el&&el._dressed&&el._logical)el.src=el._logical}

/* ---------- 2. the hat: the head moves differently in each outfit's clips ---------- */
const BASEHEADS=JSON.parse(JSON.stringify(HEADS));
const OHEADS={};
function loadHeads(o){if(OHEADS[o]||!has(o,"heads"))return Promise.resolve(OHEADS[o]||{});
  return fetch(`fool/outfit/${o}/heads.json${Q}`).then(r=>r.ok?r.json():{}).catch(()=>({})).then(h=>OHEADS[o]=h)}
function setHeads(o){const h=OHEADS[o]||{};
  for(const k of Object.keys(BASEHEADS))HEADS[k]=BASEHEADS[k];
  for(const k of Object.keys(h))if(k==="still"||has(o,k))HEADS[k]=h[k]}

/* ---------- 3. the lunch nap: head down on his folded arms on the counter ---------- */
function napVid(n){const v=document.createElement("video");v.muted=true;v.playsInline=true;v.preload="auto";v.hidden=true;
  v.onplaying=()=>{fstill.style.visibility="hidden"};desk.appendChild(v);ACTS[n]=v;return v}
const ND=napVid("nap-down"),NL=napVid("nap-loop"),NU=napVid("nap-up");NL.loop=true;
NU.onended=()=>{fstill.style.visibility="";NU.hidden=true;stage.classList.remove("waking")};NU.onplay=()=>stage.classList.add("waking");NU.onpause=()=>{if(NU.hidden)stage.classList.remove("waking")};   /* two o'clock: he lifts his head and sits up */
function napSrc(){const o=outfit(),p=has(o,"nap-down")?o:"pyjama";
  for(const [v,n] of [[ND,"nap-down"],[NL,"nap-loop"],[NU,"nap-up"]]){const s=has(p,n)?`fool/outfit/${p}/${n}.webm${Q}`:"";if(v.getAttribute("src")!==s){if(s)v.src=s;else v.removeAttribute("src")}}
  /* the nap clips' head track for the hat */
  const h=OHEADS[p]||{};["nap-down","nap-loop","nap-up"].forEach(n=>{if(h[n])HEADS[n]=h[n];else delete HEADS[n]})}
const napOK=()=>!!ND.getAttribute("src")&&!!NL.getAttribute("src");
let napping=0;                                   /* when this nap began, so a tap or a card doesn't replay lying down */
ND.onended=()=>{ND.hidden=true;if(S.mode==="window"&&sleepNow()==="nap"){NL.currentTime=0;NL.hidden=false;NL.play().catch(()=>{NL.hidden=true;fstill.style.visibility=""})}else fstill.style.visibility=""};
NL.onended=null;
function napStart(){if(!napOK())return false;
  if(ACTS.dozing){ACTS.dozing.loop=false}stopAct();
  const fresh=!napping||Date.now()-napping>70*60e3;
  if(fresh){napping=Date.now();act("nap-down")}
  else{Object.values(ACTS).forEach(x=>{if(x!==NL){x.pause();x.hidden=true}});NL.hidden=false;NL.play().catch(()=>{NL.hidden=true})}
  return true}
const win0=V.window;
V.window=function(){const r=win0.apply(this,arguments);
  if(S.mode==="window"&&sleepNow()==="nap"&&!S.sad)napStart();
  else{const woke=!!napping&&!sleepNow()&&S.mode==="window"&&!S.sad&&!!NU.getAttribute("src");napStop();if(sleepNow()!=="nap")napping=0;if(woke)act("nap-up")}
  return r};

/* leaving the window, or waking up: the nap clips stop */
const go0=go;
go=function(m){const r=go0.apply(this,arguments);if(!(S.mode==="window"&&sleepNow()==="nap"))napStop();return r};
function napStop(){[ND,NL].forEach(v=>{if(!v.hidden||!v.paused){v.pause();v.hidden=true}});
  if(!Object.values(ACTS).some(x=>!x.hidden))fstill.style.visibility=""}

/* ---------- 4. clips the game builds fresh each time (the hand-over, the robbery, the rain): swap them as they appear ---------- */
new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes){if(n.nodeType!==1)continue;
  const els=[n,...n.querySelectorAll("video[src],img[src]")].filter(e=>(e.tagName==="VIDEO"||e.tagName==="IMG")&&e.hasAttribute("src"));
  for(const e of els){if(e._dressed)continue;const s=e.getAttribute("src"),r=mapSrc(s);if(r===s)continue;
    const playing=e.tagName==="VIDEO"&&(!e.paused||e.autoplay);e.setAttribute("src",r);
    if(playing)e.play().catch(()=>{})}}}).observe(stage,{childList:true,subtree:true});


/* ---------- 6. the crow snatch: the coat clips show his whole figure (544x720), so the clip is placed by his feet on the
   battle ground and the game's own crow takes over where and when the clip's crow flies out (road.json) ---------- */
const ROB0=Object.assign({},ROB),OROAD={};
function loadRoad(o){if(OROAD[o]||!has(o,"road"))return Promise.resolve(OROAD[o]||null);
  return fetch(`fool/outfit/${o}/road.json${Q}`).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>OROAD[o]=j)}
function setRob(o){const R=OROAD[o]&&OROAD[o].rob;Object.assign(ROB,ROB0);
  if(R&&has(o,"rob")){const k=300/R.fh;Object.assign(ROB,{k,w:R.W*k,h:R.H*k,top:524-R.fy*k,fx:R.fx*k})}}
const rob0=robScene;
robScene=function(){const o=outfit(),R=OROAD[o]&&OROAD[o].rob;if(!R||!has(o,"rob"))return rob0.apply(this,arguments);
  const G=S.game,l=layer.querySelector(".lol");if(!l){later(()=>{S.lost=false;S.back=false;go("robbed")},300);return}
  l.classList.add("ambush","robbing");l.querySelectorAll(".zone,.movemark,.alarm,.ubub").forEach(z=>z.classList.remove("on"));
  const side=G.cx>=G.mx?1:-1,left=Math.round(side>0?G.mx-ROB.fx:G.mx-(ROB.w-ROB.fx)),cx=left+(side>0?R.cx:R.W-R.cx)*ROB.k,cy=ROB.top+R.cy*ROB.k;
  l.insertAdjacentHTML("beforeend",`<div class="robclip coat${side<0?" flip":""}" style="left:${left}px;top:${ROB.top}px;width:${ROB.w}px;height:${ROB.h}px"><video src="fool/rob.webm" muted playsinline preload="auto"></video><i class="dust" style="left:${(side>0?ROB.fx:ROB.w-ROB.fx)-110}px"></i></div>
    <div class="robcrow${side*(R.dir||1)<0?" flip":""}" style="left:${cx-80}px;top:${cy-70}px;--fx:${side*(R.dir||1)*720}px"><video src="fool/crow-snatch.webm" muted playsinline preload="auto"></video></div>
    <div class="robbub me" style="left:${G.mx}px"></div><div class="robbub foe" style="left:${cx}px;top:${cy-96}px"></div><span class="robfeather" style="left:${G.mx+side*40}px">${FEATHER}</span>`);
  const clip=l.querySelector(".robclip"),rv=clip.querySelector("video"),crow=l.querySelector(".robcrow"),cv=crow.querySelector("video"),mb=l.querySelector(".robbub.me"),fb=l.querySelector(".robbub.foe");
  cv.addEventListener("loadedmetadata",()=>{cv.currentTime=2.4},{once:true});
  let on=false;const start=()=>{if(on||!layer.contains(clip))return;on=true;l.querySelectorAll(".unit").forEach(u=>u.classList.add("gone"));clip.classList.add("on");
    robBub(mb,"No! Not the letter!",1500);
    later(()=>{crow.classList.add("on");cv.play().catch(()=>{});requestAnimationFrame(()=>requestAnimationFrame(()=>crow.classList.add("away")));robBub(fb,"Caw caw caw! Mine now!",2000)},R.t);
    later(()=>l.querySelector(".robfeather").classList.add("fall"),R.t+150);
    later(()=>robBub(mb,"…my letter.",2400),3300);
    later(()=>{S.lost=false;S.back=false;go("robbed")},5900)};
  rv.addEventListener("playing",start,{once:true});rv.play().catch(()=>{});later(start,900)};

/* ---------- 7. the hand-over: the game's envelope starts where the coat Fool really holds his letter ---------- */
new MutationObserver(list=>{for(const m of list){const E=m.target;if(!E.classList||!E.classList.contains("hf-env")||E._moved)continue;
  const R=OROAD[outfit()]&&OROAD[outfit()].env;if(!R||!has(outfit(),"deliver-wave")||!E.style.left)continue;
  const C=E.closest(".handoff")&&E.closest(".handoff").querySelector(".hf-clip"),k=C&&parseFloat(C.style.height)?parseFloat(C.style.height)/720:(150+150*(560-470)/250)/619;E._moved=true;
  E.style.left=(parseFloat(E.style.left)+R.dx*k)+"px";E.style.top=(parseFloat(E.style.top)+R.dy*k)+"px";if(R.w)E.style.width=(R.w*k)+"px"}})
  .observe(stage,{attributes:true,attributeFilter:["style"],subtree:true});

/* ---------- 5. put the outfit on (now, and again whenever the season changes) ---------- */
let worn=null;
function wear(){const o=outfit();if(o===worn)return;worn=o;
  loadHeads(o).then(()=>loadHeads("pyjama")).then(()=>loadRoad(o)).then(()=>{setHeads(o);napSrc();setRob(o);
    redress(fstill);redress(fool);Object.entries(ACTS).forEach(([n,v])=>{if(!n.startsWith("nap-"))redress(v)});
    document.documentElement.dataset.outfit=o;
    if(S.mode==="window"&&sleepNow()==="nap")napStart()})}
dressEl(fstill);dressEl(fool);Object.entries(ACTS).forEach(([n,v])=>{if(!n.startsWith("nap-"))dressEl(v)});
wear();setInterval(wear,60e3);
{const s=document.getElementById("oSeason");if(s)s.addEventListener("change",()=>setTimeout(wear,50))}
window.foolOutfit={VER,outfit,HAVE,wear,napStart};
console.log("[outfits]",VER,"wearing",outfit());
})();
