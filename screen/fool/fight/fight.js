/* The Fool's Post: clearer Crow Bandit fight (1 Dec 2026, viki: "看不出那个攻击").
   Add-on loaded after the game script. Every attack now has a wind-up you can see, a visible strike that travels,
   and a hit you can feel: flash, knock-back, a shake and big numbers.
   - Q Wand Spark: the Fool flicks his wand, a glowing star flies in an arc with a sparkle trail, bursts on the crow.
   - R High Noon: the sky dims, the Fool raises his arms, a column of sunlight drops on the crow.
   - W Lion Shield: a golden ring rings out; a blocked hit flashes gold and bounces the crow back.
   - E Starwater: soft star-water drops rise round the Fool.
   - Crow peck: the crow rears back with a glint (half a second, you can step away), then lunges: beak slashes.
   - Crow swoop: the crow rises into the air over the red circle, then dives with after-images; dust and feathers. */
(function(){
if(typeof tick!=="function"||typeof cast!=="function")return;
const LOL=()=>layer.querySelector(".lol");
function fxLayer(){const l=LOL();if(!l)return null;let f=l.querySelector(".ffx");if(!f){f=document.createElement("div");f.className="ffx";l.appendChild(f)}return f}
/* centre of an element in .lol coordinates (the stage may be scaled) */
function ctr(el){const l=LOL();if(!l||!el)return[0,0];const L=l.getBoundingClientRect(),r=el.getBoundingClientRect(),s=L.width/(l.offsetWidth||1280)||1;return[(r.left+r.width/2-L.left)/s,(r.top+r.height/2-L.top)/s]}
function meEl(){return layer.querySelector(".unit.me .bfool.on")||layer.querySelector(".unit.me img")}
function meBody(){return ctr(meEl())}
function crowBody(){const f=layer.querySelector(".unit.foe");const v=f&&(f.querySelector("video").style.opacity!=="0"&&f.querySelector("video").videoWidth?f.querySelector("video"):f.querySelector(".crowstill"));const c=ctr(v||f);return[c[0],c[1]+10]}
function dot(cls,x,y,ms,kf,opt){const f=fxLayer();if(!f)return null;const d=document.createElement("div");d.className="fx "+cls;d.style.left=x+"px";d.style.top=y+"px";f.appendChild(d);if(kf)d.animate(kf,Object.assign({duration:ms,easing:"ease-out",fill:"forwards"},opt||{}));setTimeout(()=>d.remove(),ms+60);return d}
function burst(x,y,big,col){col=col||"gold";
  dot("ring "+col,x,y,big?620:440,[{transform:"translate(-50%,-50%) scale(.15)",opacity:1},{transform:`translate(-50%,-50%) scale(${big?2.6:1.5})`,opacity:0}]);
  dot("flash "+col,x,y,big?420:300,[{transform:"translate(-50%,-50%) scale(.4)",opacity:1},{transform:`translate(-50%,-50%) scale(${big?2:1.3})`,opacity:0}]);
  const n=big?16:10;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.4,r=(big?150:90)+Math.random()*50;
    dot((i%3?"mote ":"star ")+col,x,y,520+Math.random()*200,[{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(.3)`,opacity:0}],{easing:"cubic-bezier(.2,.8,.4,1)"})}}
function shake(px,ms){const l=LOL();if(!l)return;const k=[];for(let i=0;i<7;i++)k.push({translate:`${(i%2?-1:1)*px*(1-i/7)}px ${(i%3-1)*px*.5*(1-i/7)}px`});k.push({translate:"0 0"});l.animate(k,{duration:ms||260})}
function knock(side,dx,tint){const u=layer.querySelector(".unit."+side);if(!u)return;u.querySelectorAll(side==="me"?(u.querySelector(".bfool.on")?".bfool":"img"):"video,.crowstill").forEach(el=>{
  el.animate([{translate:"0 0"},{translate:`${dx}px -8px`,offset:.25},{translate:"0 0"}],{duration:380,easing:"ease-out"});
  el.animate([{filter:"brightness(1) drop-shadow(0 6px 5px rgba(40,30,70,.35))"},{filter:tint==="red"?"brightness(1.25) saturate(1.4) drop-shadow(0 0 14px rgba(232,72,92,.95)) drop-shadow(0 0 4px #fff)":"brightness(2) drop-shadow(0 0 16px #fff6c8) drop-shadow(0 0 4px #fff)",offset:.15},{filter:"brightness(1) drop-shadow(0 6px 5px rgba(40,30,70,.35))"}],{duration:420})})}
function bigpop(side,txt,cls){pop(side,txt,cls);const u=layer.querySelector(".unit."+side+" .dmg:last-of-type");if(u)u.classList.add("fpop")}
function alive(G){return G&&S.game===G&&!G.done}

/* ---------- the Fool's skills ---------- */
function wandFlick(G,up){const me=layer.querySelector(".unit.me");if(!me)return;
  me.animate(up?[{translate:"0 0"},{translate:"0 -18px",offset:.4},{translate:"0 -18px",offset:.7},{translate:"0 0"}]:[{translate:"0 0"},{translate:`${G.face*-10}px 2px`,offset:.35},{translate:`${G.face*22}px -6px`,offset:.6},{translate:"0 0"}],{duration:up?560:300,easing:"ease-out"})}
function hand(G){const e=meEl();if(e&&e.classList.contains("bfool")){const b=ctr(e),h=e.offsetHeight;return[b[0]+G.face*e.offsetWidth*.42,b[1]-h*.12]}const b=meBody();return[b[0]+G.face*58,b[1]-10]}
window.spark=function(big){const G=S.game;if(!G)return;if(bplay("attack")){setTimeout(()=>{if(alive(G))launch(G,big)},200);return}wandFlick(G,false);launch(G,big)};
function launch(G,big){const [hx,hy]=hand(G);
  dot("charge",hx,hy,220,[{transform:"translate(-50%,-50%) scale(.2)",opacity:.6},{transform:"translate(-50%,-50%) scale(1.3)",opacity:1,offset:.6},{transform:"translate(-50%,-50%) scale(.8)",opacity:0}]);
  const f=fxLayer();if(!f)return;const b=document.createElement("div");b.className="fx bolt"+(big?" big":"");f.appendChild(b);
  const t0=performance.now()+90,dur=260;let lastTrail=0;
  (function step(now){if(!alive(G)){b.remove();return}const [tx,ty]=crowBody();let k=(now-t0)/dur;if(k<0){b.style.opacity=0;requestAnimationFrame(step);return}b.style.opacity=1;if(k>1)k=1;
    const mx=(hx+tx)/2,my=Math.min(hy,ty)-90,x=(1-k)*(1-k)*hx+2*(1-k)*k*mx+k*k*tx,y=(1-k)*(1-k)*hy+2*(1-k)*k*my+k*k*ty;
    b.style.left=x+"px";b.style.top=y+"px";b.style.rotate=(now/3)%360+"deg";
    if(now-lastTrail>22){lastTrail=now;dot("trail",x,y,380,[{transform:"translate(-50%,-50%) scale(1)",opacity:.9},{transform:`translate(-50%,-50%) translate(${(Math.random()-.5)*20}px,${8+Math.random()*16}px) scale(.2)`,opacity:0}])}
    if(k<1)requestAnimationFrame(step);else{b.remove();burst(tx,ty,false,"gold")}})(performance.now())}
function highNoon(G){if(!bplay("attack"))wandFlick(G,true);const f=fxLayer();if(!f)return;const b=meBody();
  dot("aura",b[0],b[1],700,[{transform:"translate(-50%,-50%) scale(.6)",opacity:0},{transform:"translate(-50%,-50%) scale(1.1)",opacity:1,offset:.5},{transform:"translate(-50%,-50%) scale(1.3)",opacity:0}]);
  dot("dim",0,0,1150,[{opacity:0},{opacity:1,offset:.3},{opacity:1,offset:.6},{opacity:0}]);
  const [cx,cy]=crowBody();
  dot("sun",cx,40,1050,[{transform:"translate(-50%,-50%) scale(.2)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.3},{transform:"translate(-50%,-50%) scale(1.1)",opacity:1,offset:.7},{transform:"translate(-50%,-50%) scale(1.3)",opacity:0}]);
  setTimeout(()=>{if(!alive(G))return;const [x]=crowBody();const beam=dot("beam",x,0,700,[{transform:"translateX(-50%) scaleY(0)",opacity:1},{transform:"translateX(-50%) scaleY(1)",opacity:1,offset:.2},{transform:"translateX(-50%) scaleY(1) scaleX(1.25)",opacity:.9,offset:.55},{transform:"translateX(-50%) scaleY(1) scaleX(.2)",opacity:0}],{easing:"ease-in"})},330)}
window.cast=function(i){const G=S.game;if(!G||G.done||G.cd[i]>0)return;const x=SKILLS[i],me=layer.querySelector(".me"),far=Math.abs(G.cx-G.mx)>560;
  if((i===0||i===3)&&far){pop("me","too far!","");return}
  G.cd[i]=x.cd;
  if(i===0){const late=BF?200:0;spark();setTimeout(()=>{if(!alive(G))return;G.crow-=12;bigpop("foe","-12");knock("foe",G.cx>G.mx?26:-26);shake(5,220);hpbar();if(G.crow<=0)endBattle(true)},350+late);return}
  if(i===1){G.shield=2.2;me.classList.add("shielded");const b=meBody();dot("ring gold",b[0],b[1],520,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-50%) scale(1.9)",opacity:0}]);dot("ring gold",b[0],b[1],620,[{transform:"translate(-50%,-50%) scale(.2)",opacity:0},{transform:"translate(-50%,-50%) scale(1.5)",opacity:0}],{delay:120});hpbar();return}
  if(i===2){const h=Math.min(22,100-G.me);G.me+=h;bigpop("me","+"+Math.round(h),"heal");const b=meBody();
    me.querySelector("img").animate([{filter:"brightness(1)"},{filter:"brightness(1.35) drop-shadow(0 0 16px #bfe9f2)",offset:.3},{filter:"brightness(1)"}],{duration:900});
    for(let k=0;k<14;k++){const x=b[0]+(Math.random()-.5)*130,y=b[1]+60+Math.random()*90;dot("drop",x,y,900+Math.random()*400,[{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:"translate(-50%,-50%) translateY(-40px) scale(1)",opacity:1,offset:.3},{transform:`translate(-50%,-50%) translateY(-${150+Math.random()*80}px) scale(.5)`,opacity:0}],{delay:k*40,easing:"ease-out"})}
    hpbar();return}
  if(i===3){highNoon(G);setTimeout(()=>{if(!alive(G))return;G.crow-=45;bigpop("foe","-45","big");const [cx,cy]=crowBody();burst(cx,cy,true,"gold");knock("foe",G.cx>G.mx?60:-60);shake(14,420);hpbar();if(G.crow<=0)endBattle(true)},470);return}
  hpbar();if(G.crow<=0)endBattle(true)};

/* ---------- getting hit ---------- */
window.hurt=function(n,label){const G=S.game,me=layer.querySelector(".me");if(!G||G.done)return;const away=G.mx<G.cx?-1:1;
  if(G.shield>0){G.shield=0;me.classList.remove("shielded");bigpop("me","blocked!","heal");const b=meBody();burst(b[0]-away*40,b[1],false,"gold");knock("foe",-away*40);shake(4,200);return}
  bplay("hurt");G.me-=n;bigpop("me","-"+n,label==="swoop"?"big":"");knock("me",away*(label==="swoop"?50:30),"red");shake(label==="swoop"?12:6,label==="swoop"?380:240);
  const l=LOL();if(l){l.classList.remove("ouch");void l.offsetWidth;l.classList.add("ouch")}
  hpbar();if(G.me<=0)endBattle(false)};
function slashes(G,big){const b=meBody(),dir=G.cx>G.mx?-1:1;for(let k=0;k<3;k++){dot("slash"+(big?" big":""),b[0]+(k-1)*22,b[1]-30+k*26,420,[{transform:`translate(-50%,-50%) rotate(${dir*-32}deg) scaleX(0)`,opacity:1},{transform:`translate(-50%,-50%) rotate(${dir*-32}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`translate(-50%,-50%) rotate(${dir*-32}deg) scaleX(1.1)`,opacity:0}],{delay:k*45})}}

/* lean the bandit itself, not its HP bar */
function tilt(foe,d,ms,hold){foe.querySelectorAll("video,.crowstill").forEach(el=>{el.getAnimations().filter(x=>x.id==="tilt").forEach(x=>x.cancel());const an=el.animate(d.map(v=>({rotate:v+"deg"})),{duration:ms,easing:"ease-out",fill:hold?"forwards":"none"});an.id="tilt"})}
/* ---------- the crow's peck: rear back with a glint, then lunge ---------- */
function crowPeck(G){const foe=layer.querySelector(".unit.foe");if(!foe)return;G.busy=true;const dir=G.mx<G.cx?-1:1;
  foe.classList.add("rear");const [bx,by]=crowBody();dot("glint",bx+dir*70,by-60,520,[{transform:"translate(-50%,-50%) scale(0) rotate(0)",opacity:1},{transform:"translate(-50%,-50%) scale(1.3) rotate(45deg)",opacity:1,offset:.4},{transform:"translate(-50%,-50%) scale(.7) rotate(90deg)",opacity:0}]);
  foe.animate([{translate:"0 0"},{translate:`${-dir*34}px -6px`}],{duration:480,easing:"ease-out",fill:"forwards"});tilt(foe,[0,-dir*8],480,true);
  setTimeout(()=>{foe.classList.remove("rear");if(!alive(G)){G.busy=false;return}const d=G.mx-G.cx,reach=Math.abs(d)<280,lunge=Math.sign(d)*Math.max(0,Math.min(Math.abs(d)-70,230));
    foe.getAnimations().forEach(a=>a.cancel());
    foe.animate([{translate:`${-dir*34}px -6px`},{translate:`${lunge}px 6px`,offset:.3},{translate:`${lunge}px 6px`,offset:.45},{translate:"0 0"}],{duration:520,easing:"ease-out"});tilt(foe,[-dir*8,dir*10,dir*10,0],520);
    setTimeout(()=>{G.busy=false;if(!alive(G))return;if(reach&&Math.abs(G.mx-G.cx)<300){slashes(G,false);hurt(7)}else bigpop("me","dodged!","heal")},150)},480)}

/* ---------- the swoop: rise over the red circle, then dive ---------- */
function crowRise(G){const foe=layer.querySelector(".unit.foe");if(!foe)return;const up=(BANDIT&&BANDIT.rise)||185;foe.animate([{translate:"0 0"},{translate:`0 -${up*.92}px`,offset:.4},{translate:`0 -${up}px`}],{duration:1300,easing:"ease-out",fill:"forwards"})}
function crowDive(G){const foe=layer.querySelector(".unit.foe");if(!foe)return;G.busy=true;const zx=G.zx,from=G.cx,to=Math.max(140,Math.min(1140,zx+(G.cx>zx?60:-60)));
  foe.getAnimations().forEach(a=>a.cancel());foe.classList.add("fdive");G.cx=to;
  const up=(BANDIT&&BANDIT.rise)||185;foe.animate([{translate:`0 -${up}px`},{translate:"0 20px",offset:.75},{translate:"0 0"}],{duration:380,easing:"cubic-bezier(.6,0,.9,.5)"});
  const img=foe.querySelector(".crowstill"),flip=from>G.mx?-1:1;
  for(let k=1;k<=4;k++)setTimeout(()=>{const x=from+(to-from)*k/5,y=crowBody()[1]-((BANDIT&&BANDIT.rise)||185)*(1-k/5)+10;const g=dot("ghost",x,y,360,[{opacity:.45},{opacity:0}]);if(g){g.style.backgroundImage=`url(${img.src})`;g.style.transform=`translate(-50%,-50%) scaleX(${-flip})`}},k*55);
  setTimeout(()=>{foe.classList.remove("fdive");G.busy=false;if(!alive(G))return;
    dot("dust",zx,548,640,[{transform:"translate(-50%,-50%) scale(.3,.3)",opacity:.95},{transform:"translate(-50%,-50%) scale(2.2,1.2)",opacity:0}]);
    for(let k=0;k<7;k++){const a=-Math.PI*(.1+.8*k/6);dot("feather",zx,520,800,[{transform:"translate(-50%,-50%) rotate(0)",opacity:1},{transform:`translate(-50%,-50%) translate(${Math.cos(a)*130}px,${Math.sin(a)*90+40}px) rotate(${(Math.random()-.5)*400}deg)`,opacity:0}],{easing:"cubic-bezier(.2,.7,.4,1)"})}
    if(Math.abs(G.mx-zx)<100){slashes(G,true);hurt(26,"swoop")}else{shake(5,220);bigpop("me","dodged!","heal")}
    G.nextSwoop=G.t+5+Math.random()*3},300)}

/* the game's own tick, with the peck and the swoop handed to the animations above (logic and numbers unchanged) */
window.tick=function(dt){const G=S.game;if(!G||G.done)return;if(G.held){const me=layer.querySelector(".unit.me");if(Math.abs(G.tx-G.mx)>2)G.mx+=Math.sign(G.tx-G.mx)*Math.min(260*dt,Math.abs(G.tx-G.mx));me.classList.toggle("walking",Math.abs(G.tx-G.mx)>2);place();return}G.t+=dt;G.cd=G.cd.map(c=>Math.max(0,c-dt));if(G.shield>0){G.shield-=dt;if(G.shield<=0)layer.querySelector(".me").classList.remove("shielded")}
  layer.querySelectorAll(".sk").forEach((b,i)=>{const c=G.cd[i],f=c/SKILLS[i].cd;b.querySelector(".cdv").style.background=c>0?`conic-gradient(rgba(30,25,60,.62) ${f*360}deg,transparent 0)`:"none";b.querySelector(".cdn").textContent=c>0?(c>=1?Math.ceil(c):c.toFixed(1)):"";b.classList.toggle("ready",c<=0)});
  const sp=300*dt,me=layer.querySelector(".unit.me");if(G.dir){G.mx=Math.max(110,Math.min(1170,G.mx+G.dir*sp));G.tx=G.mx}else if(Math.abs(G.tx-G.mx)>2)G.mx+=Math.sign(G.tx-G.mx)*Math.min(sp,Math.abs(G.tx-G.mx));
  me.classList.toggle("walking",!!G.dir||Math.abs(G.tx-G.mx)>2);
  const foe=layer.querySelector(".foe"),zone=layer.querySelector(".zone");
  if(G.busy){place();return}
  if(G.swoop>0){G.swoop-=dt;if(G.swoop<=0){foe.classList.remove("winding");zone.classList.remove("on");crowDive(G)}place();return}
  const dx=G.mx-G.cx;if(Math.abs(dx)>220)G.cx+=Math.sign(dx)*Math.min(150*dt,Math.abs(dx)-220);else if(Math.abs(dx)<170){const away=G.cx>G.mx||G.mx<200?1:-1;G.cx=Math.max(140,Math.min(1140,G.cx+(G.cx<=140||G.cx>=1140?-away:away)*Math.min(130*dt,170-Math.abs(dx))))}
  if(G.t>=G.nextSwoop){G.swoop=1.3;G.zx=G.mx;zone.style.left=G.zx+"px";zone.classList.add("on");foe.classList.add("winding");crowRise(G);place();return}
  if(G.t>=G.next){G.next=G.t+1.6+Math.random()*.8;if(Math.abs(G.mx-G.cx)<250)crowPeck(G)}
  place()};
/* ---------- the Fool's battle state (1 Dec, viki "这个fool能不能有战斗状态"): Midjourney clips, one set per outfit.
   He walks in and is held up in his walking pose; when you step in he drops into a fighting stance with his
   star wand (ready loop), jabs it on Q / R (attack) and recoils when hit (hurt). Files fool/fight/<outfit>/. ---------- */
const BV="?v=3";let BF=null;
const boutfit=()=>{try{return SEASON==="winter"?"winter":SEASON==="autumn"?"autumn":"pyjama"}catch(e){return"pyjama"}};
function bsetup(){const u=layer.querySelector(".unit.me");if(!u||u.querySelector(".bfool"))return;const o=boutfit();
  const d=document.createElement("div");d.className="bfool "+o;
  d.innerHTML=["ready","attack","hurt"].map(k=>`<video class="b-${k}" src="fool/fight/${o}/battle-${k}.webm${BV}" muted playsinline preload="auto"${k==="ready"?" loop":""}></video>`).join("");
  u.appendChild(d);BF=d;const r=d.querySelector(".b-ready");r.classList.add("cur");
  d.querySelectorAll("video").forEach(v=>{v.onerror=()=>{d.classList.add("broken");d.classList.remove("on");BF=null}});
  d.querySelector(".b-attack").onended=d.querySelector(".b-hurt").onended=e=>{if(e.target.classList.contains("cur"))bshow("ready")}}
function bshow(k){if(!BF)return false;const v=BF.querySelector(".b-"+k);if(!v)return false;BF.querySelectorAll("video").forEach(x=>{if(x!==v){x.classList.remove("cur");if(x!==BF.querySelector(".b-ready"))x.pause()}});
  try{if(k!=="ready")v.currentTime=0}catch(e){}v.play().catch(()=>{});v.classList.add("cur");return true}
function bplay(k){if(!BF||!BF.classList.contains("on"))return false;return bshow(k)}
const _battle=window.battle;window.battle=function(){BF=null;const r=_battle.apply(this,arguments);bsetup();return r};
const _fightNow=window.fightNow;window.fightNow=function(){const G=S.game,was=G&&G.held;const r=_fightNow.apply(this,arguments);
  if(was&&BF&&!BF.classList.contains("broken")){const u=layer.querySelector(".unit.me");const b=ctr(u.querySelector("img"));
    dot("dust",b[0],b[1]+130,520,[{transform:"translate(-50%,-50%) scale(.4,.4)",opacity:.9},{transform:"translate(-50%,-50%) scale(1.8,1)",opacity:0}]);
    BF.classList.add("on");u.classList.add("bstance");bshow("ready")}return r};
/* the stance faces the same way as his walking still, so it copies the still's flip */
const _place=window.place;window.place=function(){_place.apply(this,arguments);if(!BF)return;const i=layer.querySelector(".unit.me img");if(i)BF.style.transform=i.style.transform};
/* ---------- a different bandit each time (3 Dec, viki "每次出现的怪物能不能不一样") ----------
   The Crow Bandit, the Fox Pickpocket, the Raccoon Rascal and the Goose Highwayman (Midjourney, same style as the crow).
   Picked at random for each ambush, never the same one twice in a row. Same fight and numbers; own name, lines,
   pounce, win card and robbery. Art in fool/fight/bandits/<key>/ (idle.webm, still.webp, snatch.webm). */
const BB="fool/fight/bandits/",BQ="?v=4";
const BANDITS={
  crow:{name:"Crow Bandit",short:"crow",idle:"fool/crow-idle.webm",still:"fool/crow.webp",fly:true},
  fox:{name:"Fox Pickpocket",short:"fox",warn:"POUNCE!",rise:110,
    stand:"Psst. That letter looks heavy, postman. Let me carry it.",taunts:["Quick paws, quiet feet.","Nobody's coming. Hand it over.","I'll read it to you later. Promise."],
    win:"Tch! Keep it, then.",winp:"The Fox Pickpocket slinks off into the long grass. The Fool brushes off the letter and walks on.",rob:"Thank you kindly!"},
  raccoon:{name:"Raccoon Rascal",short:"raccoon",warn:"POUNCE!",rise:95,
    stand:"Ooh, paper! A shiny stamp! Gimme gimme!",taunts:["I collect stamps. Yours, mostly.","My sack has room for one more letter.","Finders keepers!"],
    win:"Fine! I didn't want it anyway!",winp:"The Raccoon Rascal waddles off into the hedge, grumbling. The Fool brushes off the letter and walks on.",rob:"Finders keepers!"},
  goose:{name:"Goose Highwayman",short:"goose",warn:"CHARGE!",rise:150,fly:true,
    stand:"HONK! Your letter or your life! ...Mostly your letter.",taunts:["HONK.","This road is MY road. HONK.","The toll is one letter. Pay up."],
    win:"Honk... very well. You may pass.",winp:"The Goose Highwayman flaps off with its nose in the air. The Fool brushes off the letter and walks on.",rob:"HONK HONK! Mine!"}};
let BANDIT=null;const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const BOK={crow:true};/* a bandit joins once its files load */
Object.keys(BANDITS).forEach(k=>{if(k==="crow")return;const b=BANDITS[k];b.idle=BB+k+"/idle.webm"+BQ;b.still=BB+k+"/still.webp"+BQ;b.snatch=BB+k+"/snatch.webm"+BQ;
  const im=new Image();im.onload=()=>{BOK[k]=true};im.src=b.still});
function pickBandit(){const force=(location.search.match(/[?&]bandit=(\w+)/)||[])[1];if(force&&BANDITS[force])return force;
  const last=LS("fp-bandit-last"),ks=Object.keys(BANDITS).filter(k=>BOK[k]&&k!==last);return ks.length?ks[Math.floor(Math.random()*ks.length)]:"crow"}
const swap=(t,b)=>!b||b.short==="crow"||typeof t!=="string"?t:t.replace(/Crow Bandit/g,b.name).replace(/\bcrows?\b/g,b.short).replace(/\bCrow\b/g,b.short[0].toUpperCase()+b.short.slice(1));
const robber=()=>BANDITS[LS("fp-robber")]||null;
const _status=window.status,_say=window.say;
window.status=function(t){return _status.call(this,swap(t,BANDIT&&S.game&&!S.game.done?BANDIT:(S.mode==="lost"?BANDIT:robber())))};
window.say=function(h,sub){const b=BANDIT&&S.mode==="lost"?BANDIT:robber();return _say.call(this,swap(h,b),swap(sub,b))};
const _bub=window.bub;window.bub=function(side,txt){const b=BANDIT;if(b&&b.stand&&side==="foe"&&/^Caw! Stand and deliver/.test(txt))txt=b.stand;return _bub.call(this,side,txt)};
const _TAUNT=TAUNT.slice();
const _battle2=window.battle;window.battle=function(){const k=pickBandit();BANDIT=Object.assign({key:k},BANDITS[k]);LS("fp-bandit-last",k);
  TAUNT.splice(0,TAUNT.length,...(BANDIT.taunts||_TAUNT));
  const r=_battle2.apply(this,arguments);
  if(k!=="crow"){const l=layer.querySelector(".lol");if(l){const h=l.querySelector(".lolhead");if(h&&h.firstChild&&h.firstChild.nodeType===3)h.firstChild.textContent=BANDIT.name+" ambush! ";
    const p=l.querySelector(".heldup p");if(p)p.innerHTML=`The ${BANDIT.name} has cornered the Fool on the road.<br>Tap the screen to help him fight.`;
    const f=l.querySelector(".unit.foe");f.classList.add("b-"+k);if(!BANDIT.fly)f.classList.add("runin");
    f.querySelector("video").src=BANDIT.idle;f.querySelector(".crowstill").src=BANDIT.still;f.querySelector(".crowstill").alt=BANDIT.name;f.querySelector(".warn").textContent=BANDIT.warn}}
  return r};
const _end=window.endBattle;window.endBattle=function(ok){const b=BANDIT;if(!b||b.key==="crow"){if(!ok)LS("fp-robber","crow");return _end.apply(this,arguments)}
  const G=S.game;G.done=true;
  if(ok){layer.innerHTML=`<div class="battle-end glass"><img src="${b.still}" alt="" style="height:150px"><b>${b.win}</b><p>${b.winp}</p></div>`;
    later(()=>{S.trip=.6;go("out");status(`You beat the ${b.name}. The letter is safe.`)},2600);return}
  LS("fp-robber",b.key);banditRob(G,b)};
/* losing to one of the new bandits: he flinches, the bandit grabs the letter (its own Midjourney clip) and runs off with it */
function banditRob(G,b){const l=layer.querySelector(".lol");if(!l){later(()=>{S.lost=false;S.back=false;go("robbed")},300);return}
  l.classList.add("ambush","robbing");l.querySelectorAll(".zone,.movemark,.alarm,.ubub").forEach(z=>z.classList.remove("on"));
  const foe=l.querySelector(".unit.foe"),v=foe.querySelector("video"),st=foe.querySelector(".crowstill"),away=G.cx>=G.mx?1:-1;
  foe.getAnimations().forEach(a=>a.cancel());foe.classList.remove("winding","rear","flyin","runin");
  l.insertAdjacentHTML("beforeend",`<div class="robbub me" style="left:${G.mx}px"></div><div class="robbub foe" style="left:${G.cx}px;top:250px"></div>`);
  const mb=l.querySelector(".robbub.me"),fb=l.querySelector(".robbub.foe");
  bplay("hurt");robBub(mb,"No! Not the letter!",1500);
  v.loop=false;v.src=b.snatch;st.src=b.still;v.style.transform=st.style.transform=`scaleX(${away})`;v.play().catch(()=>{});
  later(()=>robBub(fb,b.rob,2000),900);
  later(()=>{foe.animate([{translate:"0 0",opacity:1},{translate:`${away*700}px 0`,opacity:0}],{duration:1600,easing:"ease-in",fill:"forwards"})},2600);
  later(()=>robBub(mb,"…my letter.",2400),3300);
  later(()=>{S.lost=false;S.back=false;go("robbed")},5600)}
window.__fightfx=5;
})();
