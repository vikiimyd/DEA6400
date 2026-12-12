/* The spirits' life line (life.py on the server): every spirit you write to ages, and misses you.
   Here on the screen: the village clock moves with Ctrl+N / "Next day now"; with a card in (or while
   writing) a small tag shows its age and health, and its picture looks older, paler or greyer; the
   service menu gets a "Spirits' lives" row. Replies, worries and life reviews only ever PRINT. */
(function(){
const api=(p,b)=>fetch(p,b===undefined?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}).then(r=>r.json()).catch(()=>null);
const el=id=>document.getElementById(id);
const name=k=>(typeof NAMES!=="undefined"&&NAMES[k])||k;
let LV=null;
const got=j=>{if(j&&j.spirits){LV=j;paint()}};
const load=()=>api("/api/life").then(got);
const days=n=>api("/api/life/day",{n}).then(got);

/* the clock: every skipped day passes for the spirits too. With the 1-3 day walk (trip_patch) one press is one
   step of the walk, so the spirits move by the same fraction of a day. */
const step=()=>{try{return window.foolStepDays?+window.foolStepDays()||1:1}catch(e){return 1}};
window.addEventListener("keydown",e=>{if(e.ctrlKey&&(e.key==="n"||e.key==="N")&&!e.repeat)days(step())},true);
window.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#svc button");if(!b)return;
  if(b.dataset.a==="day")days(step());
  if(b.dataset.a==="reset")setTimeout(()=>{if(el("svc").hidden)api("/api/life/reset",{}).then(got)},80)},true);

/* the tag beside the card */
const AGE={sprout:"a sprout",grown:"grown",elder:"an elder",ancient:"very old"};
const FEEL={"well":"well","missing you":"missing you","unwell":"unwell","gravely ill":"gravely ill"};
const tag=document.createElement("div");tag.id="lvTag";tag.hidden=true;
const host=el("stage")||document.body;host.appendChild(tag);
function who(){if(typeof S==="undefined")return null;
  if(S.mode==="card"&&S.card)return S.card;
  if(["write","pick","seal","post"].includes(S.mode))return S.spirit;return null}
function paint(){const k=who(),root=document.documentElement;
  if(typeof S!=="undefined"&&S.mode!=="card"&&el("bubble"))delete el("bubble").dataset.lv;
  root.classList.remove("lv-sprout","lv-elder","lv-ancient","lv-missing","lv-unwell","lv-grave","lv-dead");
  const v=k&&LV&&LV.spirits[k];
  if(!k||k==="the-fool"){tag.hidden=true;return}
  if(!v){tag.hidden=false;tag.className="";tag.innerHTML=`<b>${name(k)}</b><p>You've never written. A letter starts its life with you.</p>`;return}
  if(v.dead){root.classList.add("lv-dead");
    const bub=el("bubble");if(S.mode==="card"&&bub&&bub.dataset.lv!==k+S.mode){bub.dataset.lv=k+S.mode;const sm=bub.querySelector("small");
      bub.innerHTML=`${name(k)}'s house is quiet now. I can still carry a letter there, if you like.`;if(sm)bub.appendChild(sm)}tag.hidden=false;tag.className="dead";
    tag.innerHTML=`<b>${name(k)}</b><p>${v.cause==="old age"?"died of old age":"died waiting for a letter"} at ${Math.round(v.age)+1} days old</p><small>its memory box came home with the Fool</small>`;return}
  if(v.stage==="sprout")root.classList.add("lv-sprout");
  if(v.stage==="elder")root.classList.add("lv-elder");
  if(v.stage==="ancient")root.classList.add("lv-ancient");
  root.classList.add({"missing you":"lv-missing","unwell":"lv-unwell","gravely ill":"lv-grave"}[v.health]||"lv-well");
  const s=Math.round(v.silence);
  tag.hidden=false;tag.className=v.health==="well"?"":"ill";
  tag.innerHTML=`<b>${name(k)}</b><p>${AGE[v.stage]} · day ${Math.round(v.age)+1} · ${FEEL[v.health]}</p><small>${s?`${s} day${s>1?"s":""} since your last letter · `:""}${v.box} in its memory box</small>`}
setInterval(paint,700);setInterval(load,20000);load();

/* news the Fool brings: printed, with one line on the screen */
const es=new EventSource("/api/events");
es.onmessage=e=>{let ev;try{ev=JSON.parse(e.data)}catch(x){return}if(ev.type!=="life")return;
  const t=ev.event==="died"?`The Fool came home carrying ${name(ev.spirit)}'s memory box. Its life review is printing.`
    :`The Fool is worried about ${name(ev.spirit)}. He left you a note.`;
  try{status(t)}catch(x){}load()};

/* service menu: the spirits' lives */
const box=el("svc")&&el("svc").querySelector(".sbox");
if(box){const row=document.createElement("div");row.className="srow";
  row.innerHTML=`<button data-lv="7">Spirits: +1 week</button><button data-lv="30">Spirits: +1 month</button><button data-lv="box">Print its memory box</button><button data-lv="reset" class="sdanger">Spirits: start their lives over</button>`;
  const msgRow=el("svcmsg");box.insertBefore(row,msgRow);
  let arm=0;
  row.onclick=e=>{const b=e.target.closest("button");if(!b)return;const a=b.dataset.lv,msg=t=>el("svcmsg").textContent=t;
    if(a==="7"||a==="30"){days(+a).then(()=>msg(`${a==="7"?"A week":"A month"} passed in the village. ${Object.values(LV.spirits).filter(v=>v.dead).length} of ${Object.keys(LV.spirits).length} spirits you wrote to have died.`))}
    if(a==="box"){const k=el("svcSpirit").value;api("/api/life/box",{spirit:k});msg(`Printing ${name(k)}'s memory box…`)}
    if(a==="reset"){if(Date.now()-arm>4000){arm=Date.now();msg("Tap it once more: every spirit forgets its age, illness and memory box.");return}
      api("/api/life/reset",{}).then(got);msg("The spirits start their lives over.")}}}
})();
