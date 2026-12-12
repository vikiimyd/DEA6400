/* 12 Nov (viki): the night tent, the arrival in the Village Square, the spirit who reads the letter,
   decor that follows the real date after Halloween, and the real weather outside.
   Loaded after the game's own script, so it can reach its functions and change them. */
(function(){
"use strict";
const VER="village 3 Dec postcards";
const has={};                                   /* which art files are really there (checked once each) */
function probe(src){if(has[src]!==undefined)return Promise.resolve(has[src]);
  return new Promise(ok=>{const i=new Image();i.onload=()=>{has[src]=true;ok(true)};i.onerror=()=>{has[src]=false;ok(false)};i.src=src})}
/* a video file: HEAD request (file:// can't, so try to load its metadata) */
function probeVid(src){if(has[src]!==undefined)return Promise.resolve(has[src]);
  return new Promise(ok=>{const v=document.createElement("video");v.muted=true;v.preload="metadata";
    v.onloadedmetadata=()=>{has[src]=true;ok(true)};v.onerror=()=>{has[src]=false;ok(false)};v.src=src})}

/* ---------- 1. the last stretch into the square: in the front of the picture, the same size as the hand-over ----------
   It used to go up the path to the far end, where the Fool shrank to a tiny figure on the left, and then the
   hand-over started again big at the front. Now he comes in at the bottom left and stops where the hand-over begins. */
const hAt=y=>150+150*(y-470)/250;                /* the hand-over's own size rule */
const SQ={x0:70,y0:705,x1:210,y1:635};
const sq=ROADS[ROADS.length-1];
sq.p=[[SQ.x0,SQ.y0],[SQ.x1,SQ.y1]];
sq.sz=[hAt(SQ.y0)*1.02,hAt(SQ.y1)*1.02];
/* 18 Nov (viki's photo: the Fool standing in the river): the Willow Ford path went straight up the right bank
   into the water. It now follows the pink path to the bridge, over its hump and down the far side. */
const br=ROADS.find(r=>r.n==="bridge");
const BRIDGEP=[[330,720],[420,570],[515,465],[585,395],[612,345],[640,300],[668,285],[700,300],[730,335]];
/* 19 Nov: on warm summer days he swims across instead (see 6.); the path is picked each time it is read */
const SWIMP=[[330,720],[420,570],[515,465],[600,425],[662,398],[700,386],[790,374],[890,366],[975,352],[1003,333],[1012,306]];
if(br)Object.defineProperty(br,"p",{configurable:true,enumerable:true,get:()=>swimDay()?SWIMP:BRIDGEP,set(){}});
/* is it snowing for real (not in summer)? then the roads, the tent and the window look like winter */
function snowy(){try{return W.kind==="snow"&&SEASON!=="summer"}catch(e){return false}}
function swimDay(){try{const q=new URLSearchParams(location.search).get("swim");if(q==="1")return true;if(q==="0")return false;
  return SEASON==="summer"&&!["rain","drizzle","storm","snow"].includes(W.kind)&&(W.temp==null||W.temp>=18)}catch(e){return false}}

/* ---------- 2. the tent at night: Midjourney art, about the Fool's size, beside the path where he stopped ---------- */
const camp=$("camp");
const tentFor=()=>{const s=snowy()?"winter":SEASON;return[`fool/village/tent-${s}.webm`,"fool/village/tent.webm",`fool/village/tent-${s}.webp`,"fool/village/tent.webp"]};
async function tentArt(){for(const s of tentFor()){if(await(s.endsWith(".webm")?probeVid(s):probe(s)))return s}return null}
let tentNow=null;
async function dressTent(){const s=await tentArt();if(s===tentNow)return;tentNow=s;
  if(!s){camp.classList.remove("art");camp.querySelector(".tentart")?.remove();return}
  camp.querySelector(".tentart")?.remove();
  camp.insertAdjacentHTML("beforeend",s.endsWith(".webm")?`<video class="tentart" src="${s}" muted loop autoplay playsinline></video>`:`<img class="tentart" src="${s}" alt="">`);
  camp.classList.add("art")}
const step0=step;
window.step=step=function(f,back){step0(f,back);if(camp.hidden)return;
  const [r,u0]=roadAt(f),u=r.n==="bridge"?Math.min(u0,.4):u0,[x,y]=along(r.p,u);   /* never camp on the bridge */
  const h=r.sz?r.sz[0]+(r.sz[1]-r.sz[0])*u:Math.max(22,(r.p===PATH?240:300)*Math.pow(1-u*.9,1.8)+16);
  /* a tent he can sleep in: about 1.5 times as wide as he is tall, pitched just off the path where he stopped */
  const w=Math.max(200,Math.min(520,h*1.7)),side=x>640?-1:1,L=Math.max(30,Math.min(1250-w,x-w*.5+side*w*.3));
  camp.style.cssText=`left:${L}px;top:${y-w*.72}px;width:${w}px`;
  dressTent();
  const v=camp.querySelector("video.tentart");if(v&&v.paused)v.play().catch(()=>{})};

/* ---------- 3. the hand-over and the spirit who reads it ----------
   Art per spirit (Midjourney, from each spirit's own picture): fool/village/read/<spirit>-take.webp (both hands out
   to take the letter) and fool/village/read/<spirit>.webp or .webm (sitting, reading the open letter in both hands).
   Until a spirit's art is there, its old village sprite stands in, bigger than before. */
const SPH=260;                                   /* the spirit's height at the hand-over, about the Fool's */
const SPOT={x:660,y:590};                        /* where the spirit stands (its feet) */
const deliver0=V.deliver;
V.deliver=function(){
  S.trip=1;S.back=true;fool.className="gone";desk.classList.add("off");stopAct();const [r]=roadAt(.999);setBg(r.img);note("");layer.classList.remove("veil");
  const sp=S.spirit,base=`fool/village/read/${sp}`;
  layer.innerHTML=`<div class="handoff v12"><div class="hf-clip"><video class="hf-a" src="fool/deliver-walk.webm" muted playsinline preload="auto"></video><video class="hf-b" src="fool/deliver-wave.webm" muted playsinline preload="auto"></video></div><img class="hf-fool" src="fool/walk.webp" alt=""><span class="hf-env">${ENVSVG}</span><div class="hf-sp"><img class="hf-spirit old" src="${SPRITES[sp]}" alt="${nm(sp)}"><img class="hf-take" alt=""><img class="hf-read" alt=""><video class="hf-readv" muted loop playsinline></video><span class="hf-open">${ENVSVG}</span><i class="hf-heart">♥</i><i class="hf-heart">♥</i><i class="hf-heart">♥</i></div><div class="hf-bub sp"></div><div class="hf-bub me"></div></div>`;
  const H=layer.querySelector(".handoff"),C=H.querySelector(".hf-clip"),va=H.querySelector(".hf-a"),vb=H.querySelector(".hf-b"),F=H.querySelector(".hf-fool"),E=H.querySelector(".hf-env"),
    P=H.querySelector(".hf-sp"),spb=H.querySelector(".hf-bub.sp"),meb=H.querySelector(".hf-bub.me"),T=H.querySelector(".hf-take"),R=H.querySelector(".hf-read"),RV=H.querySelector(".hf-readv");
  P.style.cssText=`left:${SPOT.x-SPH*.4}px;top:${SPOT.y-SPH}px;width:${SPH*.8}px;height:${SPH}px`;
  spb.style.cssText=`left:${SPOT.x+SPH*.25}px;top:${SPOT.y-SPH-40}px`;
  /* the spirit's own art, when it is there */
  probe(base+"-take.webp").then(ok=>{if(ok){T.src=base+"-take.webp";H.classList.add("hastake")}});
  probeVid(base+".webm").then(ok=>{if(ok){RV.src=base+".webm";H.classList.add("hasread","readvid")}else probe(base+".webp").then(ok2=>{if(ok2){R.src=base+".webp";H.classList.add("hasread")}})});
  const X0=SQ.x1,Y0=SQ.y1,X1=420,Y1=575;
  const putClip=(x,y)=>{const k=hAt(y)/619;C.style.cssText=`left:${x-242*k}px;top:${y-668*k}px;width:${544*k}px;height:${720*k}px`;return k};
  const putWalk=(x,y)=>{const h=hAt(y)*1.02;F.style.cssText=`display:block;left:${x-h*.37}px;top:${y-h}px;height:${h}px;transform:scaleX(1)`};
  const sayAt=(b,t)=>{b.innerHTML=t;b.classList.add("on")};
  /* he walks on from where the road left him, with the letter held out */
  putClip(X0,Y0);va.play().catch(()=>{});const t0=performance.now();
  const st=()=>{if(!layer.contains(C))return;const q=Math.min(1,(performance.now()-t0)/1600);putClip(X0+(X1-X0)*q,Y0+(Y1-Y0)*q);if(q<1)requestAnimationFrame(st)};requestAnimationFrame(st);
  later(()=>{H.classList.add("seen");sayAt(meb,`A letter for you, ${low(sp)}.<small>From the desk by the window.</small>`)},1800);
  /* the hand-over: the letter goes from his hand into both of the spirit's hands */
  later(()=>{meb.classList.remove("on");const k=hAt(Y1)/619,l=X1-242*k,t=Y1-668*k;E.style.left=(l+414*k)+"px";E.style.top=(t+258*k)+"px";E.style.width=(73*k)+"px";
    vb.currentTime=0;vb.play().catch(()=>{});C.classList.add("wave");
    requestAnimationFrame(()=>requestAnimationFrame(()=>{E.style.left=(SPOT.x-22)+"px";E.style.top=(SPOT.y-SPH*.52)+"px";E.style.width="44px";H.classList.add("give")}))},3200);
  later(()=>{H.classList.add("got");sayAt(spb,"A letter? For me? …From you!");status(`Delivered! The Fool handed your letter to ${nm(sp)} in the Village Square. Next, the long walk home.`)},4400);
  later(()=>sayAt(meb,"Delivered.<small>Now, the long walk home.</small>"),6400);
  later(()=>{H.classList.add("read");if(H.classList.contains("readvid"))RV.play().catch(()=>{});sayAt(spb,`<small>${nm(sp)} sits down to read it.</small>`)},8000);
  /* and he sets off home the way he came */
  later(()=>{meb.classList.remove("on");C.style.opacity=0;F.style.display="block";const t1=performance.now();F.classList.add("walking");putWalk(X1,Y1);F.style.transform="scaleX(-1)";
    /* 1 Dec (viki's photo): he used to stop at x=10, half cut off by the screen edge, still holding a letter, and stand there.
       Now he walks right out of the picture and is gone. */
    const XE=-160,YE=SQ.y0+10;
    const bk=()=>{if(!layer.contains(F))return;const q=Math.min(1,(performance.now()-t1)/4200);putWalk(X1+(XE-X1)*q,Y1+(YE-Y1)*q);F.style.transform="scaleX(-1)";F.style.opacity=q<.8?1:Math.max(0,(1-q)/.2);if(q<1)requestAnimationFrame(bk);else{F.classList.remove("walking");F.style.display="none"}};requestAnimationFrame(bk)},10000);
  status(`The Fool has reached the Village Square with your letter for ${nm(sp)}.`)};
V.deliver.old=deliver0;

/* ---------- 4. decor by the real date: pumpkins only until Halloween is over ----------
   November is late autumn (its own Midjourney counter piece when it's there; none until then),
   and Thanksgiving (fourth Thursday of November) joins the holidays. */
const TG={2026:[11,26],2027:[11,25],2028:[11,23],2029:[11,22],2030:[11,28],2031:[11,27],2032:[11,25]};
if(!HOLS.thanksgiving)HOLS.thanksgiving={name:"Thanksgiving",lunar:TG,
  t:"A long table in the village square: a pie, apples and candles, everyone's chair pulled up",
  s:`<rect width="60" height="76" fill="#f3e3cf"/><path d="M0 60h60v16H0z" fill="#c98a4a"/><ellipse cx="30" cy="56" rx="16" ry="6" fill="#e5a15a"/><path d="M14 56q16-12 32 0" fill="#d9785a"/><circle cx="12" cy="20" r="3" fill="#eedc86"/><circle cx="48" cy="16" r="2" fill="#eedc86"/>`};
/* its own Midjourney stamp (28 Nov); the drawn block above stays as the fallback */
const TGSTAMP="fool/stamps/holiday-thanksgiving.webp";
probe(TGSTAMP).then(ok=>{if(ok&&HOLS.thanksgiving&&!HOLS.thanksgiving.img){HOLS.thanksgiving.img=TGSTAMP;const st=document.getElementById("stamps");if(st&&st.children.length)try{renderStamps()}catch(e){}}});
/* a second Midjourney picture (28 Nov, viki: both themes as stamps): of the two gift stamps,
   the first shows the table outside, the second the pie and apples on the windowsill */
const TGSTAMP2="fool/stamps/holiday-thanksgiving-2.webp";
probe(TGSTAMP2).then(ok=>{if(!ok||typeof stampArt!=="function"||!HOLS.thanksgiving)return;
  const art0=stampArt,TG=HOLS.thanksgiving;
  window.stampArt=stampArt=function(s){
    if(s&&s.h==="thanksgiving"&&TG.img){
      if(s.v==null)s.v=S.book.filter(x=>x!==s&&x.h==="thanksgiving"&&x.v!=null).length%2;
      if(s.v===1){const i0=TG.img;TG.img=TGSTAMP2;try{return art0(s)}finally{TG.img=i0}}}
    return art0(s)};
  const t0=TG.t;
  Object.defineProperty(TG,"t",{configurable:true,get(){const c=S.book&&S.book[S.ss];
    return c&&c.h==="thanksgiving"&&c.v===1?"Pie and apples on the windowsill, two candles lit, leaves blowing past the glass":t0}});
  const st=document.getElementById("stamps");if(st&&st.children.length)try{renderStamps()}catch(e){}});
const TGHAT="autumn";                            /* he keeps his autumn beret for Thanksgiving */
if(!HATFIT.thanksgiving)HATFIT.thanksgiving=HATFIT[TGHAT];
if(!HATAR.thanksgiving)HATAR.thanksgiving=HATAR[TGHAT];
const lateAutumn=()=>SEASON==="autumn"&&new Date().getMonth()===10&&!HOLPREVIEW;   /* November */
const decorate0=decorate;
window.decorate=decorate=function(){decorate0();const c=$("dcounter"),g=$("dgarland");if(!c||c.hidden)return;const n=dressName();
  if(n==="thanksgiving"){swap(c,"fool/village/decor/counter-thanksgiving.webp",null);swap(g,"fool/village/decor/garland-thanksgiving.webp","fool/decor/garland-autumn.webp")}
  else if(n==="autumn"&&lateAutumn()){swap(c,"fool/village/decor/counter-lateautumn.webp",null)}};
function swap(el,src,fallback){probe(src).then(ok=>{if(ok){el.src=src;el.hidden=false}else if(fallback){el.src=fallback}else el.hidden=true})}
/* the hat file for Thanksgiving is the autumn one */
const hatImg=$("hat");if(hatImg){new MutationObserver(()=>{if(hatImg.dataset.n==="thanksgiving"&&!hatImg.src.endsWith(`hat-${TGHAT}.webp`))hatImg.src=`fool/hats/hat-${TGHAT}.webp`}).observe(hatImg,{attributes:true,attributeFilter:["src"]})}

/* ---------- 5. the real weather outside (Open-Meteo, no key; every 30 minutes) ----------
   Place: Ithaca, NY, unless settings say otherwise (localStorage fp-wx-place = "lat,lon").
   Rain, drizzle, snow, fog, thunder or clear, and the Fool says so when you come to the window.
   For trying it: add ?wx=rain (or snow, fog, storm, clear) to the address, or call setWeather("rain"). */
let place=[42.44,-76.50];try{const p=(localStorage.getItem("fp-wx-place")||"").split(",").map(Number);if(p.length===2&&p.every(isFinite))place=p}catch(e){}
const W=window.WEATHER={kind:"clear",temp:null,code:null,at:0,forced:null};
try{const o=JSON.parse(localStorage.getItem("fp-wx")||"null");if(o&&Date.now()-o.at<6*3600e3)Object.assign(W,o,{forced:null})}catch(e){}
function kindOf(c){if(c==null)return "clear";if(c>=95)return "storm";if(c>=71&&c<=77||c===85||c===86)return "snow";
  if(c>=51&&c<=67||c>=80&&c<=82)return c<=57?"drizzle":"rain";if(c===45||c===48)return "fog";if(c===3)return "cloudy";return "clear"}
async function fetchWx(){if(W.forced)return;clearTimeout(fetchWx.r);try{
  const u=`https://api.open-meteo.com/v1/forecast?latitude=${place[0]}&longitude=${place[1]}&current=temperature_2m,weather_code&timezone=auto`;
  const j=await (await fetch(u,{cache:"no-store"})).json();W.code=j.current.weather_code;W.temp=j.current.temperature_2m;W.kind=kindOf(W.code);W.at=Date.now();
  try{localStorage.setItem("fp-wx",JSON.stringify(W))}catch(e){}}
  catch(e){try{const o=JSON.parse(localStorage.getItem("fp-wx")||"null");if(o&&Date.now()-o.at<6*3600e3)Object.assign(W,o,{forced:null})}catch(e2){}
    if(Date.now()-W.at>6*3600e3)Object.assign(W,{kind:"clear",temp:null,code:null});
    fetchWx.r=setTimeout(fetchWx,90e3)}
  paintWx();
  /* he is greeting you at the window with an older line: say it again with this weather */
  const t=bubble.textContent;if(S.mode==="window"&&!sleepNow()&&!S.sad&&t.includes("Got a letter for someone?")&&!t.includes(SEASONLINE[SEASON]))V.window()}
const wx=document.createElement("div");wx.id="wx";$("season").after(wx);
function paintWx(){const k=W.kind;if(W.at||W.forced)stage.dataset.wx=k;if(wx.dataset.k===k+FLK+FROST)return;wx.dataset.k=k+FLK+FROST;wx.className=k;let h="";
  if(k==="rain"||k==="drizzle"||k==="storm"){const n=k==="drizzle"?45:k==="storm"?140:95;
    for(let i=0;i<n;i++){const l=Math.random()*104-2,d=(k==="drizzle"?1.1:.55)+Math.random()*.35;h+=`<i style="left:${l}%;animation-duration:${d}s;animation-delay:${-Math.random()*d}s;--s:${.6+Math.random()*.6}"></i>`}
    for(let i=0;i<(k==="drizzle"?10:22);i++)h+=`<b style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${-Math.random()*9}s;--s:${.5+Math.random()}"></b>`;   /* drops on the glass */
    if(k==="storm")h+=`<s></s>`}
  else if(k==="snow"){if(SEASON!=="winter")h+=FLK?flakes(85):dots(60);if(FROST)h+=`<p class="frost"></p>`}
  else if(k==="fog"){h=`<em></em><em></em>`}
  wx.innerHTML=h;dressSeason()}
window.setWeather=k=>{W.forced=k||null;if(k){W.kind=k;paintWx()}else{delete wx.dataset.k;fetchWx()}};
/* what he says about it at the window (in place of the season line, when the weather is worth a word) */
const WXLINE={rain:"Rain on the glass today.",drizzle:"A bit of drizzle out there.",storm:"Thunder! Good day to stay in.",
  snow:"It's snowing out there!",fog:"Foggy out. I can hardly see the road.",cold:"Brr, cold one today.",hot:"Hot out there today.",cloudy:"Grey sky today."};
function wxLine(){const k=W.kind;if(WXLINE[k]&&k!=="clear"&&k!=="cloudy")return WXLINE[k];if(W.temp!=null&&W.temp<=-3)return WXLINE.cold;if(W.temp!=null&&W.temp>=30)return WXLINE.hot;if(k==="cloudy")return WXLINE.cloudy;return null}
for(const s of Object.keys(SEASONLINE)){const d=Object.getOwnPropertyDescriptor(SEASONLINE,s);
  const get0=d.get?d.get.bind(SEASONLINE):()=>d.value;
  try{Object.defineProperty(SEASONLINE,s,{configurable:true,enumerable:true,get(){return wxLine()||(s==="winter"&&stage.dataset.wx&&W.kind!=="snow"?"Brr. Cold on the road today.":get0())}})}catch(e){}}
const q=new URLSearchParams(location.search).get("wx");
if(q)window.setWeather(q);else{fetchWx();setInterval(fetchWx,30*60e3)}

/* ---------- 6. snow: Midjourney snowflakes in place of the white dots, and frost on the glass (19 Nov, viki) ----------
   fool/village/snow/f01..f30.webp are single flakes and snow puffs cut from two Midjourney sheets;
   snow/frost.webp is frost creeping in from the corners of the window glass (only at the window, not on the road).
   While it really snows: the falling leaves or petals stop, and the roads and the tent use their winter pictures. */
var FLK=false,FROST=false;const NFLK=30;
const flk=()=>`fool/village/snow/f${String(1+Math.floor(Math.random()*NFLK)).padStart(2,"0")}.webp`;
function flakeStyle(){const r=Math.random(),w=r<.6?12+Math.random()*8:r<.9?22+Math.random()*10:36+Math.random()*12;
  const d=w>34?6+Math.random()*3:w>20?8+Math.random()*4:10+Math.random()*6;
  return `--w:${w.toFixed(0)}px;--o:${w<20?.75:.95};background-image:url(${flk()});animation-duration:${d.toFixed(1)}s;animation-delay:${(-Math.random()*d).toFixed(1)}s`}
function flakes(n){let h="";for(let i=0;i<n;i++)h+=`<u class="mj" style="left:${(Math.random()*104-2).toFixed(1)}%;${flakeStyle()}"></u>`;return h}
function dots(n){let h="";for(let i=0;i<n;i++){const d=7+Math.random()*8;h+=`<u style="left:${Math.random()*100}%;animation-duration:${d}s;animation-delay:${-Math.random()*d}s;--s:${.6+Math.random()*.8}"></u>`}return h}
/* the game's own winter snow (white dots in #season) gets the same flakes */
function dressSeason(){if(!FLK)return;const el=$("season");if(!el)return;el.querySelectorAll("b:not(.mj)").forEach(b=>{b.classList.add("mj");
  const w=12+Math.random()*24;b.style.setProperty("--w",w.toFixed(0)+"px");b.style.setProperty("--o",w<20?.75:.95);b.style.backgroundImage=`url(${flk()})`})}
if(typeof seasonFx==="function"){const seasonFx0=seasonFx;window.seasonFx=seasonFx=function(){seasonFx0();dressSeason()}}
Promise.all([probe("fool/village/snow/f01.webp"),probe("fool/village/snow/frost.webp")]).then(([a,b])=>{FLK=a;FROST=b;dressSeason();paintWx()});
/* snowy roads: on a snowy day in spring or autumn the road pictures are their winter ones */
if(typeof setBg==="function"){const setBg0=setBg;window.setBg=setBg=function(src){if(snowy()&&SEASON!=="winter"&&typeof src==="string")src=src.replace(/-(spring|autumn)\.webp$/,"-winter.webp");setBg0(src)}}

/* ---------- 7. the swim (18 Nov, viki: "turn it into a feature"): on warm summer days, at Willow Ford, he wades in
   off the end of the path and swims across the river with the postbag held up dry, then climbs out on the far meadow.
   Swim days: summer (Jun-Aug), no rain or snow, and 18 C or warmer (or no weather yet). ?swim=1 / ?swim=0 to try it. */
const sw=document.createElement("video");sw.id="vswim";sw.muted=true;sw.loop=true;sw.playsInline=true;sw.preload="auto";sw.hidden=true;
fool.after(sw);let swimArt=false;probeVid("fool/village/swim.webm").then(ok=>{swimArt=ok;if(ok)sw.src="fool/village/swim.webm"});
const wet=(x,y)=>x>=684&&x<=990;
/* his size by height in the picture, the same as on the bridge path (so he is not tiny out in the water) */
const HY=(()=>{const t=[];for(let i=0;i<=100;i++){const u=i/100,[,y]=along(BRIDGEP,u);if(t.length&&y>=t[t.length-1][0])break;t.push([y,Math.max(22,300*Math.pow(1-u*.9,1.8)+16)])}return t})();
function hY(y){for(let i=1;i<HY.length;i++){const [y0,h0]=HY[i-1],[y1,h1]=HY[i];if(y>=y1){const q=(y0-y)/((y0-y1)||1);return h0+(h1-h0)*Math.max(0,Math.min(1,q))}}return HY[HY.length-1][1]}
function hideSwim(){if(!sw.hidden){sw.hidden=true;sw.pause()}}
const step1=step;
window.step=step=function(f,back){step1(f,back);const [r,u]=roadAt(f);
  if(r!==br||!swimDay()||!camp.hidden||fool.className!=="walk"||!["out","postcard"].includes(S.mode)){hideSwim();return}
  const [x,y]=along(r.p,u),h=hY(y),flip=`scaleX(${back?-1:1})`;
  if(swimArt&&wet(x,y)){fool.className="gone";const H=h*1.7,Wd=H*458/300,first=sw.hidden;   /* a bit bigger than true size, so he reads */
    sw.style.cssText=`left:${x-Wd*.5}px;top:${y-H*.55}px;height:${H}px;width:${Wd}px;transform:${flip};transition:${first?"none":"all .8s linear"}`;
    if(first){sw.hidden=false;sw.play().catch(()=>{})}}
  else{hideSwim();fool.style.cssText=`left:${x-h*.37}px;top:${y-h}px;height:${h}px;transform:${flip};transition:all .8s linear`}};
if(typeof scene==="function"){const scene1=scene;window.scene=scene=function(m){const r=scene1.apply(this,arguments);if(!["out","postcard"].includes(m))hideSwim();return r}}
setInterval(()=>{if(!sw.hidden&&!["out","postcard"].includes(S.mode))hideSwim()},1000);   /* in case another way out of the road skips scene() */
/* ---------- 7. the Fool's own trips (28 Nov, viki: "fool出去旅游"; 3 Dec: more places and more postcards) ----------
   Now and then he goes travelling on his own (more often when she writes a lot), and still when the stamps run out.
   Eight places: the Sea, the Lighthouse, the North Pass, the Old Mill, the Lake, Star Hill, the Flower Fields (spring
   and summer) and the Hot Spring (autumn and winter). He is away 10 hours to 2 days and never comes home at night;
   from there come one to three postcards, each a different Midjourney picture of that place (four per place,
   fool/village/trip/) and different words; he brings back 1-5 stamps of that place. The trip lives in S.fx, which
   rides along with the game's own saves. */
const TRIPS={
 "Sea":{slug:"sea",the:"the Sea",go:"Gone to see the sea",say:"I'm going to see the sea today.",back:"I'm back! The sea is very big, and very loud.",
   pc:["The sea is very big and very loud. I sat on a rock and let it talk. It didn't ask me anything.",
       "I found a shell with a hole in it. Through the hole the sea looks smaller. I'm keeping it for you.",
       "Someone left a little boat on the sand. I sat in it for an hour. We didn't go anywhere. It was lovely.",
       "I wrote your name in the sand. A wave came and read it, then took it away to show the others.",
       "The gulls here are very rude. One took my sandwich. I like them anyway."]},
 "Lighthouse":{slug:"lighthouse",the:"the Lighthouse",go:"Gone up to the Lighthouse",say:"I'm going up to the Lighthouse. I want to see the lamp.",back:"I'm back! The lighthouse keeper's cat says hello.",
   pc:["The keeper let me climb all the stairs. From the top I could almost see the post office.",
       "At night the light goes round and round. I counted it instead of sheep.",
       "The keeper's cat sat on my bag all afternoon, so I couldn't leave. I didn't mind.",
       "From up here every ship looks like a toy. The keeper says they're real. I'm not so sure.",
       "Fog came in and the horn went BOOOO. I jumped. The cat didn't."]},
 "North Pass":{slug:"north-pass",the:"the North Pass",go:"Gone over the North Pass",say:"I'm going up to the North Pass. I'll wear my warm socks.",back:"I'm back! My nose is still a bit cold.",
   pc:["There's snow up here even when there's none anywhere else. I made one footprint, then another, all the way up.",
       "There's a hut at the top with a kettle in it. Somebody left tea. I left a stamp.",
       "The wind is very strong up here. I held my hat with both hands and walked sideways like a crab.",
       "A goat stood on the edge of a cliff like it was nothing. I'd like to be that sure of anything.",
       "The stars up here are so close I ducked."]},
 "Old Mill":{slug:"old-mill",the:"the Old Mill",go:"Gone to the Old Mill",say:"I'm off to the Old Mill. The miller might have buns.",back:"I'm back! I saved you half a bun. …I ate it on the way. Sorry.",
   pc:["The miller gave me a bun still warm from the oven. I ate half and kept half for the walk home.",
       "I watched the sails go round all afternoon. Nothing else happened. It was a good afternoon.",
       "The crow lives near here, but today it only watched me from the fence. I think it was having a day off too.",
       "The miller let me pull the big lever. The whole mill went rumble. I felt very important.",
       "Flour everywhere. I look like a ghost now. A happy ghost."]},
 "Lake":{slug:"lake",the:"the Lake",go:"Gone to the Lake",say:"I'm going to the Lake today. I want to see the swans.",back:"I'm back! The swans were very polite.",
   pc:["There's a little boat tied to the jetty. Nobody minded me sitting in it, so I sat in it all afternoon.",
       "Two swans on the lake. They swim side by side and never seem to argue. I'm taking notes.",
       "Mist sat on the water all morning, as if the lake was still in bed.",
       "I skimmed a stone. It went plop. The swans pretended not to see.",
       "The lake is so still you can see the mountain twice. Once the right way up, once upside down."]},
 "Flower Fields":{slug:"flower-fields",the:"the Flower Fields",when:["spring","summer"],go:"Gone to the Flower Fields",say:"I'm going to the Flower Fields. The bees say the lavender is out.",back:"I'm back! I smell of lavender. Go on, smell.",
   pc:["Lavender as far as I can see. I walked through it slowly so I'd smell of it all week.",
       "The beekeeper let me watch the bees. They were very busy. I was not. We got on fine.",
       "A butterfly sat on my hat for a whole mile. I walked very, very carefully.",
       "There's a tiny cottage in the middle of the flowers. I'd like to live there and post nothing at all.",
       "I picked one flower and pressed it in my notebook. It's for you."]},
 "Hot Spring":{slug:"hot-spring",the:"the Hot Spring",when:["autumn","winter"],go:"Gone to the Hot Spring",say:"I'm going up to the Hot Spring. My feet have earned it.",back:"I'm back! Pink as a shrimp and very relaxed.",
   pc:["Snow all around, and the water is as warm as tea. I sat in it up to my nose.",
       "There's a little bathhouse with a lantern. I folded my towel very neatly, like a proper guest.",
       "Steam goes up, snow comes down. They meet just above my head.",
       "I soaked my tired feet for an hour. They said thank you. They've never said that before.",
       "The bucket by the pool is for pouring warm water over your head. I did it nine times."]},
 "Star Hill":{slug:"star-hill",the:"Star Hill",go:"Gone up Star Hill",say:"I'm going up Star Hill. They say you can see shooting stars from the top.",back:"I'm back! I stayed up very late. Yawn.",
   pc:["There's a little round observatory on the hill. The astronomer let me look through the big brass telescope.",
       "I counted seven shooting stars and made seven wishes. Six were about the post office.",
       "Up here the sky is so big that the village looks like a crumb.",
       "The astronomer says some stars we see aren't there any more. Their light is still on its way, like a letter.",
       "I lay in the grass and the whole sky turned round me, very slowly."]}};
if(typeof PLACES!=="undefined"){
  if(PLACES.Sea&&/first trip/.test(PLACES.Sea.t))PLACES.Sea.t="Waves, shells and a little boat on the sand";  /* he goes more than once now */
  const add={"Lake":["#8fa6e6","Two swans, a jetty and a little boat in the mist"],"Flower Fields":["#c9a3e0","Lavender, beehives and a tiny cottage"],
    "Hot Spring":["#e4a8c8","Warm water among the snowy rocks"],"Star Hill":["#5a68bd","A little observatory under the shooting stars"]};
  for(const [k,[c,t]] of Object.entries(add))if(!PLACES[k])PLACES[k]={c,t,s:""}}
if(typeof TRIPIMG!=="undefined")for(const [k,P] of Object.entries(TRIPS))if(!TRIPIMG[k])TRIPIMG[k]="trip-"+P.slug;
const HR=3600e3,now=()=>Date.now();
const FX=()=>S.fx||(S.fx={trip:null,day:"",last:0,lastTo:"",sent:[]});
let DH=24;                                                   /* FOOL_DAY_HOURS, for the game's own return timer */
/* the game saves only its own list of keys: S.fx rides along on every save, and comes back from the saved state on start */
const fetch0=window.fetch.bind(window);
window.fetch=function(u,o){try{if(/\/api\/state$/.test(String(u))&&o&&o.method==="POST"&&S.fx){const b=JSON.parse(o.body);b.fx=S.fx;o=Object.assign({},o,{body:JSON.stringify(b)})}}catch(e){}
  return fetch0(u,o)};
let isReady=false;
const ready=Promise.all([
  fetch0("/api/state").then(r=>r.json()).then(st=>{if(st&&st.fx&&!S.fx)S.fx=st.fx}).catch(()=>{}),
  fetch0("/api/config").then(r=>r.json()).then(c=>{if(c&&+c.dayHours>0)DH=+c.dayHours}).catch(()=>{})]).then(()=>{isReady=true});
const whenReady=fn=>isReady?fn():ready.then(fn);
/* her letters: the more she writes, the likelier he takes a day off */
{const goL=go;window.go=go=function(m){const was=S.mode,r=goL.apply(this,arguments);
  if(m==="setoff"&&was!=="setoff"){const F=FX();F.sent=(F.sent||[]).concat(now()).slice(-12)}return r}}
/* never at night: a time between a and b o'clock, or that next morning */
function daytime(t,a,b){const d=new Date(t),h=d.getHours();if(h>=a&&h<b)return t;if(h>=b)d.setDate(d.getDate()+1);d.setHours(a,Math.floor(Math.random()*90),0,0);return d.getTime()}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
/* somewhere he hasn't been lately, and that suits the season */
function where2(){const F=FX(),recent=F.recentTo||[],ss=typeof SEASON!=="undefined"?SEASON:"autumn";
  const ok=Object.keys(TRIPS).filter(k=>!TRIPS[k].when||TRIPS[k].when.includes(ss));
  const fresh=ok.filter(k=>!recent.includes(k));return pick(fresh.length?fresh:ok.filter(k=>k!==F.lastTo))}
function newTrip(own){const F=FX(),to=where2(),start=now(),P=TRIPS[to];
  const end=daytime(start+(10+Math.random()*30)*HR,8,22),len=end-start;
  const at=len>30*HR?[.22,.5,.78]:len>18*HR?[.3,.72]:[.45],imgs=shuffle([1,2,3,4]),txt=shuffle(P.pc.map((x,i)=>i));
  let pcs=at.map((f,i)=>({t:daytime(start+len*f,9,21),txt:txt[i],img:imgs[i],got:false})).filter(p=>p.t<end-HR);
  if(!pcs.length)pcs=[{t:end-1.2*HR,txt:txt[0],img:imgs[0],got:false}];   /* a short trip over the night still sends one, just before he leaves */
  F.trip={to,start,end,own:!!own,n:pick([1,2,2,3,3,3,4,4,5]),pcs,done:false};F.lastTo=to;F.recentTo=[to].concat((F.recentTo||[]).filter(k=>k!==to)).slice(0,3);return F.trip}
const cur=()=>{const T=S.fx&&S.fx.trip;return T&&!T.done?T:null};
const COUNT=["","A postcard","Two postcards","Three postcards"];
function noteAway(T){const P=TRIPS[T.to]||TRIPS.Sea,got=T.pcs.filter(p=>p.got).length;
  note(`<b>${P.go}</b><p>Back soon. — F.</p>${got?`<small>${COUNT[got]||got+" postcards"} from ${P.the} · ${K("Tab")}</small>`:""}`)}
/* a postcard from where he is */
function tripCard(T,p){const P=TRIPS[T.to]||TRIPS.Sea;
  return {place:P.the,day:`Day ${Math.floor((p.t-T.start)/(24*HR))+1}`,date:new Date(p.t).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}),
    w:"",f:`fool/village/trip/${P.slug}-${p.img}.webp`,text:P.pc[p.txt]||P.pc[0],trip:T.to}}
function post(T,p){p.got=true;S.postcards.unshift(tripCard(T,p));hud()}
function showCard(c){layer.classList.add("veil");layer.innerHTML=pc(c.place,c.text,"",c.f,c.w,c.date);
  status("A postcard from the Fool's trip. Tap it, or press any key, to keep it.");
  const close=()=>{document.removeEventListener("keydown",close,true);layer.removeEventListener("click",close);
    if(S.mode!=="travel"||!layer.querySelector(".postcard"))return;layer.innerHTML="";layer.classList.remove("veil");status("");const T=cur();if(T)noteAway(T)};
  setTimeout(()=>{document.addEventListener("keydown",close,true);layer.addEventListener("click",close)},600)}
function mail(){const T=cur();if(!T||S.mode!=="travel")return;
  const due=T.pcs.filter(p=>!p.got&&p.t<=now());if(!due.length)return;
  due.forEach(p=>post(T,p));if(!layer.querySelector(".postcard,.album"))showCard(S.postcards[0]);noteAway(T)}
/* the picture on a trip or road postcard is its own painting (the trip stamp or the road underneath, in case the file is missing) */
if(typeof where==="function"){const where0=where;window.where=where=function(f){
  if(typeof f==="string"){const k=Object.keys(TRIPS).find(k=>f.includes("/"+TRIPS[k].slug+"-")),
      st=k&&TRIPIMG[k]?`,url(fool/stamps/${TRIPIMG[k]}.webp) center/cover no-repeat`:f.includes("/road/")?`,url(${roadAt(.3)[0].img}) center/cover no-repeat`:"";
    return `background:url(${f}) center/cover no-repeat${st}`}
  return where0.apply(this,arguments)}}
/* going */
const travel0=V.travel;
V.travel=function(){S.away=true;away();note("");
  ready.then(()=>{if(S.mode!=="travel")return;let T=cur();     /* always after the game's own onMode, which resets S.lastDay */if(T&&!T.set&&T.end<now())T=null;T=T||newTrip(false);T.set=true;
    S.lastDay=T.end-DH*HR;                                   /* the game's own day timer brings him home at T.end (every time, */
    noteAway(T);mail()})};                                   /* since looking at the stamps or the postbag restarts that timer) */
/* coming home */
V.home=function(){const T=cur(),F=FX(),to=T?T.to:"Sea",n=T?T.n:3,P=TRIPS[to]||TRIPS.Sea;S.away=false;away();
  if(T){T.pcs.forEach(p=>{if(!p.got&&p.t<=now())post(T,p)});T.done=true;F.last=now()}
  const got=T?T.pcs.filter(p=>p.got).length:0;
  later(()=>{seat();act("wave");S.tripStamps.unshift([to,String(n)]);S.stamps+=n;renderStamps(n);
    const tid=S.mess&&S.mess.done;if(tid)S.mess=null;const st=`${n} stamp${n>1?"s":""} from ${P.the}`;
    say(tid?`I'm back! And… you cleaned the whole post office? You're the best. Here, ${st}.`:`${P.back} Here, ${st}.`,
      got?`${got>2?"All three postcards are":got>1?"Both postcards are":"The postcard is"} in the postbag. ${K("Tab")}`:"Tap your stamps to look.");hud()},700)};
/* now and then, on his own: once a day, in the daytime, when nobody has touched the machine for a couple of minutes
   (3 Dec: a bit more often than before, and nearly surely after a week at home) */
let touched=now();["pointerdown","keydown"].forEach(n=>document.addEventListener(n,()=>{touched=now()},true));
function chance(){const F=FX(),t=now(),n=(F.sent||[]).filter(x=>t-x<3*24*HR).length,home=t-(F.last||F.since||t);
  return Math.min(.6,.22+.1*Math.max(0,n-1)+(home>7*24*HR?.3:0))}
function canLeave(){if(S.proto||S.mode!=="window"||S.away||S.sad||S.card||sleepNow())return false;
  const h=holidayNow();if(h&&!(S.holGot||{})[h])return false;
  if(S.stamps<=0||cur()||now()-(FX().last||0)<2*24*HR)return false;
  if(layer.classList.contains("veil")||now()-touched<2*60e3)return false;
  const hr=new Date().getHours();return hr>=8&&hr<19}
const today=()=>new Date().toDateString();
function leave(T){T=T||newTrip(true);const P=TRIPS[T.to];say(P.say,"Back soon. Keep the post office warm for me.");act("wave");
  later(()=>{const v=$("leave");stopAct();desk.classList.add("off");if(v){v.hidden=false;v.currentTime=0;v.play().catch(()=>{})}
    later(()=>{if(v)v.hidden=true;go("travel")},5200)},3600);
  /* if she starts something before he is out of the door, he stays after all */
  const t0=now(),stay=setInterval(()=>{if(S.mode==="travel"){clearInterval(stay);return}
    if(S.mode!=="window"||now()-t0>20000){clearInterval(stay);if(S.fx.trip===T&&!T.set)S.fx.trip=null}},300)}
function roll(){const F=FX();if(!F.since)F.since=now();if(F.day===today()||!canLeave())return;F.day=today();if(Math.random()<chance())leave()}
ready.then(()=>{setInterval(()=>{try{roll();mail()}catch(e){console.error(e)}},60e3);
  if(S.mode==="travel")V.travel();                           /* started up while he is away: his own note */
  else if(S.away&&S.mode==="window")go("travel")});          /* (the game resumes "window" if the album was open while he was away) */
window.foolTrips={TRIPS,chance,roll,leave,mail,newTrip,cur,ready};
/* ---------- 8. more kinds of postcard from the road (3 Dec, viki: "fool的明信片特别单一，能不能多一点") ----------
   Before, every letter brought one postcard, always from Willow Ford on Day 1, with one line per season.
   Now:
   - on the way there he always sends one, from any place he has passed (Firefly Wood, the Sea Cliff, Willow Ford,
     the Old Mill); past the crow there is sometimes a second one (the North Pass, the Long Road); on the way home
     there is usually one more (from the Village Square back to the Sea Cliff);
   - about half of them are Midjourney pictures of small things on the road (fool/village/road/, two of each: a snail,
     a campfire, a fox, sheep, a frog, the lantern bridge, the scarecrow, a signpost, a picnic, the rainy oak, a snowy
     inn, the moon on the river, a frosty morning, the cat on the well, and for winter a snowman, ducks on the ice, a
     deer, a hare, an icy bridge, a lost mitten, a chestnut cart and a bird feeder), each with its own words and only
     when it fits the season, the weather, the time of day and the place;
   - the rest show the road where he is, with words picked from a bank by place, season, the real weather outside,
     the time of day, the spirit and which way he is walking. Lines and pictures used lately are skipped.
   A postcard closes with a tap or any key (Tab still opens the postbag). */
const ROADAT={forest:"in Firefly Wood",sea:"on the Sea Cliff",bridge:"at Willow Ford",mill:"at the Old Mill",pass:"on the North Pass",road1:"on the Long Road",gate:"at the Village Gate",square:"in the Village Square"};
const ROADPLACE={forest:"Firefly Wood",sea:"the Sea Cliff",bridge:"Willow Ford",mill:"the Old Mill",pass:"the North Pass",road1:"the Long Road",gate:"the Village Gate",square:"the Village Square"};
const RL={
 place:{
  forest:["Firefly Wood is very quiet in the morning. I tiptoed, so as not to wake it.",
          "A branch in Firefly Wood tried to take my hat. I said no thank you, and it let go.",
          "I got a little bit lost in Firefly Wood, but only for a little while. The path came back."],
  sea:["From the Sea Cliff I can see three boats and one cloud shaped like a teapot.",
       "The wind on the Sea Cliff wanted {l} very badly. I held on with both hands.",
       "I ate my sandwich on the Sea Cliff. A gull watched every single bite."],
  bridge:["I crossed Willow Ford on the stepping stones. Eleven stones. I counted twice.",
          "The willows at Willow Ford hang right down to the water, like long hair after a bath.",
          "I washed my face in the river at Willow Ford. Very cold. Very awake now."],
  mill:["The Old Mill creaks when the wind turns it. It sounds like it's telling a very long story.",
        "Flour on my nose from the Old Mill. The miller says it suits me.",
        "I keep one eye open for the crow near the Old Mill. {L} is buttoned in, safe."],
  pass:["Halfway up the North Pass my legs said stop. I said one more bend. Then one more.",
        "From the top of the North Pass the whole road looks like a ribbon somebody dropped.",
        "The air on the North Pass tastes of snow, even when there isn't any."],
  road1:["The Long Road is very long. That's the whole thing about it. I'm humming to make it shorter.",
         "On the Long Road I passed a cart full of cabbages. The driver waved at me with a cabbage.",
         "Nobody else on the Long Road today. Just me, {l} and a great deal of sky."],
  gate:["I can see the Village Gate from here. The spirits' chimneys are smoking.",
        "Somebody has hung a little bell on the Village Gate. I rang it once, very gently."],
  square:["The Village Square smells of bread and wet stones. Everybody says hello to me here.",
          "I sat on the edge of the fountain in the Village Square and rested my feet for a bit."]},
 season:{
  spring:["Blossom everywhere {at}. A petal landed on {l}. I left it there.",
          "Lambs in the field by {p}. One followed me along the fence, then forgot why.",
          "Everything {at} is turning green at once. It's a bit showy, but I like it."],
  summer:["Hot today {at}. I walked in the shade of every tree, one tree at a time.",
          "I put my feet in a stream near {p}. {L} waited on a warm stone, quite safe.",
          "Wild strawberries by the path {at}. I ate exactly one. All right, four."],
  autumn:["The trees {at} went gold overnight. I kicked through the leaves all the way, carefully, so {l} stays flat.",
          "Conkers all over the path {at}. I put the shiniest one in my pocket for you.",
          "Apples falling by {p}. One bounced off my hat. I took that as a present."],
  winter:["So cold {at}. I wrapped {l} in my scarf and wore the cold myself.",
          "The puddles {at} are frozen. I didn't jump on them. Well, only one.",
          "Red berries all along the hedge {at}. The birds are having a feast.",
          "My breath makes little clouds {at}. I walked inside them for a while.",
          "I found a perfect icicle {at}. I was going to keep it for you, but it had other plans.",
          "The snow {at} squeaks under my slippers. Squeak, squeak, all the way."]},
 wx:{
  rain:["It rained {at}, so I waited under a tree. {L} stayed dry, I promise.",
        "Rain all morning {at}. I wore a big leaf as a hat. It mostly worked.",
        "My boots are full of rain, but {l} is in an oilcloth pouch. Dry as toast."],
  storm:["Thunder over {p}! I hid in a barn with three hens until it passed. They were very calm about it."],
  snow:["Snow {at}. I walked in someone's footprints to keep my socks dry. {L} is tucked inside my coat.",
        "Snowing {at}. I made a snowman the size of a stamp and left him to watch the road.",
        "Everything {at} is white and quiet. My footprints are the only words on the page."],
  fog:["Fog {at}. I couldn't see the road, so I followed the sound of the stream.",
       "So foggy {at} that a cow surprised me. I think I surprised her too."],
  cloudy:["A grey sky over {p}. Good walking weather. Nobody has to squint."],
  clear:["Blue sky all the way to {p}. My shadow walked next to me, like company."],
  cold:["Brr. So cold {at} that my words froze. I'll thaw them out when I get home."]},
 winterEve:["Short days now. It was nearly dark {at}, so I followed the smell of chimneys."],
 night:["I'm camping near {p} tonight. {L} is under my pillow, safe.",
        "The stars are out over {p}. I found one that looks just like a stamp.",
        "An owl {at} asked me who, who. I told it: {s}."],
 summerNight:["Fireflies {at} tonight. I read the address on {l} by their light."],
 morning:["An early start from {p}. The birds were up before me and singing very loudly about it."],
 out:["Your letter to {s} is in my inside pocket. I check it's still there every hundred steps.",
      "I wonder what {s} will say. I won't peek. I promise I won't peek.",
      "I practised saying \"a letter for {s}!\" all the way to {p}. I'm getting quite good at it.",
      "Your letter to {s} seems to get a little heavier with every step. Maybe it's all the words."],
 back:["{S} wrote back! The reply is in my bag. It's sealed, so I can't tell you anything yet.",
       "{S} made me tea before I left. The reply is coming, slowly, the way good things come.",
       "On my way home past {p}. {S} said to say hello. Hello!",
       "Walking home past {p}. The road always feels shorter on the way back. I don't know why.",
       "Halfway home. The reply from {s} is safe, and my feet are only a little bit tired."]};
/* small things on the road, painted in Midjourney: two pictures each, words of their own, and when they can happen */
const VIG=[
 {id:"snail",ok:c=>c.ss!=="winter"&&c.k!=="snow"&&!c.night,t:"A snail crossed the path right in front of me. I waited. We both got where we were going in the end."},
 {id:"campfire",ok:c=>c.eve&&!c.wet,t:"I'm camping by the road tonight. My slippers are drying by the fire, and {l} is under my pillow, safe."},
 {id:"fox",ok:c=>c.k!=="snow",t:"A fox watched me from the ferns for a long time. I think it wanted to know who {l} was for."},
 {id:"sheep",ok:c=>c.ss!=="winter"&&!c.night,t:"Sheep in the lane. Forty-one of them. Nobody was in a hurry, so I wasn't either."},
 {id:"frog",at:"bridge",ok:c=>(c.ss==="spring"||c.ss==="summer"),t:"A frog sat on the stepping stones at Willow Ford and wouldn't move until I said hello. So I said hello."},
 {id:"lantern",at:"bridge",ok:c=>!c.morning,t:"Somebody lit the lantern on the little bridge at Willow Ford. I think it was for me. I said thank you to nobody, out loud."},
 {id:"scarecrow",at:"mill",ok:c=>(c.ss==="summer"||c.ss==="autumn")&&!c.night,t:"A crow sat on the scarecrow's arm by the Old Mill and just watched me go by. Not every crow is a bandit."},
 {id:"signpost",ok:c=>c.k!=="snow"&&!c.night,t:["Six signs at the crossroads, and only one says Village. I took that one.","Six signs at the crossroads, and only one says Post Office. I took that one. I always do."]},
 {id:"picnic",ok:c=>c.ss!=="winter"&&!c.night&&!c.wet,t:"Lunch on a tree stump: bread, cheese and an apple. I put a pebble on {l} so the wind couldn't read it."},
 {id:"oak",ok:c=>c.wet&&c.k!=="snow",w:3,t:"Rain, so I sat under a big old oak and waited. {L} stayed dry, I promise. Mostly the oak did too."},
 {id:"inn",ok:c=>c.ss==="winter"||c.k==="snow",w:2,t:"A little inn by the road, all snowed in. Warm soup, a warm bed, and {l} safe on the windowsill."},
 {id:"moon",ok:c=>c.night&&!c.wet,w:2,t:"I've pitched my tent by the river tonight. The moon is in the water too, so I have two."},
 {id:"frost",ok:c=>(c.ss==="winter"||c.ss==="autumn")&&c.hr<13&&!c.wet,w:2,t:"A frosty morning. A robin sat on the gatepost and told me all about it."},
 {id:"snowman",ok:c=>c.ss==="winter"&&!c.night,t:"A snowman by the road waved at me with his twig arm. I waved back. It seemed only polite."},
 {id:"ducks",ok:c=>c.ss==="winter"&&!c.night,t:"Three ducks walking across the frozen pond, very slowly and carefully, as if they were carrying letters too."},
 {id:"deer",ok:c=>c.ss==="winter",t:"A deer watched me from the birch trees. We both stood very still. Then she went her way and I went mine."},
 {id:"hare",ok:c=>c.ss==="winter"&&c.eve,w:2,t:"A white hare in the snowy field under the moon. I only saw it because it moved."},
 {id:"icicles",ok:c=>c.ss==="winter",t:"Icicles all along the little bridge, as if it grew a beard overnight. I tapped one. It went ting."},
 {id:"mitten",ok:c=>c.ss==="winter"&&!c.night,t:"Somebody lost a mitten, and somebody else put it on the fence post so it could be found. I like this road."},
 {id:"chestnuts",ok:c=>c.ss==="winter"&&!c.morning,t:"Hot chestnuts from a little cart by the road. I keep one in each pocket to warm my hands."},
 {id:"birds",ok:c=>c.ss==="winter"&&!c.night,t:"Somebody hung a bird feeder on their gate. I stopped to watch the robins have breakfast. Mine was a crust."},
 {id:"well",at:"square",ok:c=>(c.ss==="spring"||c.ss==="summer")&&!c.night,t:"A cat was asleep on the village well. I didn't wake it. I drank from the bucket very, very quietly."}];
const SEASONFX={spring:"petals",autumn:"leaves"};
function wxNow(){let k=(W.at||W.forced)?W.kind:"";if(k==="drizzle")k="rain";if(!k&&S.tripRain)k="rain";return k}
function wpick(a){let s=0;a.forEach(x=>s+=x.w||1);let r=Math.random()*s;for(const x of a){r-=x.w||1;if(r<=0)return x}return a[a.length-1]}
function passed(a,b){let lo=0;const out=[];for(const r of ROADS){if(r.to>a&&lo<b)out.push(r.n);lo=r.to}return out}
/* one new postcard from somewhere between a and b on the road */
function roadCard(a,b,back){const F=FX(),hr=new Date().getHours(),k=wxNow(),ss=typeof SEASON!=="undefined"?SEASON:"autumn";
  const c={hr,k,ss,back,night:hr>=20||hr<6,eve:hr>=17||hr<6,morning:hr>=6&&hr<10,wet:k==="rain"||k==="storm"};
  const here=passed(a,b),f=a+(b-a)*Math.random(),r=roadAt(f)[0];
  const spirit=S.spirit&&typeof NAMES!=="undefined"&&NAMES[S.spirit]?S.spirit:null;
  const fill=t=>t.replace(/\{at\}/g,ROADAT[r.n]||"on the road").replace(/\{p\}/g,ROADPLACE[r.n]||"the road").replace(/\{s\}/g,spirit?low(spirit):"the spirits").replace(/\{S\}/g,spirit?nm(spirit):"The spirits")
    .replace(/\{l\}/g,back?"the reply":"your letter").replace(/\{L\}/g,back?"The reply":"Your letter");
  const date=new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}),day=`Day ${S.day||1}`;
  const vu=F.pcVig||(F.pcVig=[]),tu=F.pcTxt||(F.pcTxt=[]);
  /* a small thing on the road (about half the time) */
  const fits=VIG.filter(v=>(!v.at||here.includes(v.at))&&v.ok(c));
  let vs=fits.filter(v=>!vu.includes(v.id));if(!vs.length)vs=fits.filter(v=>!vu.slice(-2).includes(v.id));
  if(vs.length&&Math.random()<.55){const v=wpick(vs),n=1+Math.floor(Math.random()*2);
    F.pcVig=vu.filter(x=>x!==v.id).concat(v.id).slice(-10);
    const t=Array.isArray(v.t)?v.t[back?1:0]:v.t;
    return {place:v.at?ROADPLACE[v.at]:ROADPLACE[r.n]||"the road",day,date,w:k==="snow"?"snow":"",f:`fool/village/road/${v.id}-${n}.webp`,text:fill(t),road:v.id}}
  /* the road itself, with words for the place, the season, the weather, the time and the letter */
  const L=[],add=(arr,w,fx)=>(arr||[]).forEach(t=>L.push({t,w,fx}));
  add(RL.place[r.n],2);
  add(RL.season[ss],2,SEASONFX[ss]||"");
  if(k&&RL.wx[k]&&!(k==="clear"&&c.night))add(RL.wx[k],k==="clear"||k==="cloudy"?1:4);
  if(W.temp!=null&&W.temp<=-3)add(RL.wx.cold,2);
  if(ss==="winter"&&c.eve)add(RL.winterEve,2);
  if(c.night){add(RL.night,3);if(ss==="summer"&&!c.wet)add(RL.summerNight,3,"fireflies")}else if(c.morning)add(RL.morning,1);
  add(back?RL.back:RL.out,2);
  let pool=L.filter(x=>!tu.includes(x.t));if(!pool.length)pool=L;
  const x=wpick(pool);F.pcTxt=tu.filter(t=>t!==x.t).concat(x.t).slice(-40);
  const w=c.wet?"rain":k==="snow"?"snow":x.fx||"";
  return {place:ROADPLACE[r.n]||"the road",day,date,w,f:Math.round(f*1000)/1000,text:fill(x.t)}}
/* one postcard per stretch of road: a reopened postcard (after the postbag) is the same card */
const pcKey=()=>`${S.tripStart||S.letterId||"x"}:${S.back?"b":S.trip>.55?"o2":"o"}`;
let pcClose=null;
V.postcard=function(){const F=FX(),key=pcKey(),old=F.pcKey===key&&F.pcNow;
  if(!old&&!S.back&&S.trip<.5)S.trip=Math.round((.27+Math.random()*.19)*100)/100;   /* he writes it at Willow Ford or the Old Mill */
  walk(S.trip,S.back);note(roadNote(S.spirit));
  whenReady(()=>{if(S.mode!=="postcard")return;const F=FX();let p=F.pcKey===key&&F.pcNow;
    if(!p){const [a,b]=S.back?[S.trip,.995]:S.trip>.55?[.6,S.trip]:[.01,S.trip];p=roadCard(a,b,S.back);F.pcKey=key;F.pcNow=p;S.postcards.unshift(p);hud()}
    layer.classList.add("veil");layer.innerHTML=pc(p.place,p.text,"",p.f,p.w,p.date);
    status(`A postcard from the Fool${S.back?", on the way home":""}. Tap it, or press any key, to keep it.`);
    if(pcClose)pcClose(null);
    const close=e=>{if(e&&e.type==="keydown"&&(e.key==="Tab"||e.key==="Shift"))return;
      document.removeEventListener("keydown",close,true);layer.removeEventListener("click",close);if(pcClose===close)pcClose=null;
      if(!e||S.mode!=="postcard"||!layer.querySelector(".postcard"))return;
      layer.innerHTML="";layer.classList.remove("veil");status("");go("out")};
    pcClose=close;setTimeout(()=>{if(pcClose!==close)return;document.addEventListener("keydown",close,true);layer.addEventListener("click",close)},600)})};
/* anything else that asks for a fresh road postcard gets one of the new kind */
if(typeof freshCard==="function")window.freshCard=freshCard=function(f){const p=roadCard(Math.max(0,(f||.3)-.2),f||.3,S.back);S.postcards.unshift(p);hud();return p};
/* more postcards: past the crow sometimes a second one, and on the way home usually one more */
{const b=$("bDay"),o=b&&b.onclick;if(o)b.onclick=function(){const m=S.mode,bk=S.back,r=o.apply(this,arguments);
  try{if(!S.proto&&S.mode==="out"&&["out","deliver","postcard"].includes(m)&&S.trip>.05&&S.trip<.97){const F=FX(),key=pcKey();
    if(bk&&S.back&&F.bk!==key){const first=S.trip>.4;if(Math.random()<(first?.55:.45)){F.bk=key;go("postcard")}else if(!first)F.bk=key}
    else if(!bk&&!S.back&&m==="out"&&S.trip>.75&&F.o2!==key){F.o2=key;if(Math.random()<.35)go("postcard")}}}catch(e){console.error(e)}
  return r}}
window.foolRoad={roadCard,VIG,RL,pcKey};
console.log(VER,"loaded")
})();
