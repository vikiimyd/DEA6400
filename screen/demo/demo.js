/* web demo: a box of shortcuts to the newest parts of the game */
(function(){
const $=id=>document.getElementById(id);
const box=$("demo");if(!box)return;
box.innerHTML=`<h3>Try the new things</h3>
<p>Season, holiday and time of day are in the box above. Jump to any scene in the scene list. On the real machine days are real; here one day is about 3 minutes, or press Next day.</p>
<div class="drow"><label>Weather <select id="dWx" aria-label="Weather"><option value="clear">clear</option><option value="cloudy">cloudy</option><option value="drizzle">drizzle</option><option value="rain">rain</option><option value="storm">storm</option><option value="snow">snow</option><option value="fog">fog</option></select></label></div>
<div class="drow"><button id="dStamps" class="primary">+2 stamps</button><button id="dTrip">He leaves on his own trip</button><button id="dSwim">A summer swim day</button></div>
<div class="drow"><button id="dCrow">Crow Bandit ambush</button><button id="dReset">Start the demo over</button></div>
<div id="dmsg" role="status"></div>`;
const msg=t=>{$("dmsg").textContent=t};
/* Thanksgiving is in the game (village add-on), but not in the old preview list */
{const h=$("oHol");if(h&&!h.querySelector('option[value="thanksgiving"]'))h.add(new Option("Thanksgiving","thanksgiving"))}
const setSeason=v=>{const s=$("oSeason");if(!s)return;s.value=v;s.dispatchEvent(new Event("change",{bubbles:true}))};
$("dWx").onchange=e=>{try{setWeather(e.target.value);msg(`Weather: ${e.target.value}. On the machine it follows Ithaca's real weather.`)}catch(x){msg("The weather isn't ready yet.")}};
$("dTrip").onclick=()=>{try{
  if(S.mode!=="window"){msg("He only leaves from the post office window. Go to the window first (Esc, or the scene list).");return}
  if(S.stamps<=0)S.stamps=3;foolTrips.leave();msg("He's off on his own trip. Press Next day to bring him home with postcards and stamps.")}catch(x){console.error(x);msg("Couldn't start a trip here.")}};
$("dSwim").onclick=()=>{try{if(["home","reply","travel"].includes(S.mode))go("window");setSeason("summer");setWeather("clear");WEATHER.temp=24;$("dWx").value="clear";
  msg("Summer, clear and warm: send a letter and watch the road at Willow Ford, he swims across.")}catch(x){msg("Couldn't set a swim day.")}};
$("dCrow").onclick=()=>{try{
  if(!S.letterId&&!S.spirit){msg("Send a letter first.");return}
  go("lost");msg("The Crow Bandit! Click where he should walk; Q R W E are his spells.")}catch(x){console.error(x);msg("Couldn't start the fight here.")}};
$("dStamps").onclick=()=>{try{S.stamps=(S.stamps||0)+2;renderStamps(2);if(typeof save==="function")save();
  if(S.mode==="nostamps")go("card");msg(`Two new stamps on the counter. He has ${S.stamps} now.`)}catch(x){console.error(x);msg("Couldn't add stamps here.")}};
let arm=0;$("dReset").onclick=()=>{if(Date.now()-arm>4000){arm=Date.now();msg("Press it once more: the demo forgets its letters, stamps and postcards.");return}__fpDemo.reset()};
})();
