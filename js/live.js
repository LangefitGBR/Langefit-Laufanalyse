/* Live-Feedback auf dem Laufband: Skelett und Kadenz in Echtzeit, Metronom für das Kadenz-Training.
   Die Kadenz wird aus dem Höhenunterschied der beiden Sprunggelenke bestimmt: Er ist bei jedem Schritt
   einmal groß (ein Fuß in der Luft) und klein (Füße gleichauf). Das funktioniert von der Seite, von vorne
   und von hinten und bleibt richtig, auch wenn die Erkennung links und rechts einmal vertauscht. */
(function(){
const $=s=>document.querySelector(s);
const f0=(v,d=0)=>Number.isFinite(v)?v.toLocaleString("de-DE",{maximumFractionDigits:d,minimumFractionDigits:d}):"–";
let usedMetro=false,det=LiveMetrics.cadence(),shown=NaN,firstCad=NaN,stepCount=0,hist=[],t0=0,tgt=170,metroOn=false;

/* ---------- Schritterkennung (js/livemetrics.js) ---------- */
function onFrame(f,t){const s=det.push(f,t);shown=s.cadence;firstCad=s.first;stepCount=s.steps;
 if(!s.seen){setState(f?"Ganzer Körper mit Füßen ins Bild":"Keine Person erkannt","");render(true);return}
 if(!s.moving&&!Number.isFinite(shown)){setState("Bitte loslaufen","");render(true);return}
 if(Number.isFinite(shown)&&(!hist.length||t-hist.at(-1)[0]>1000)){hist.push([t,shown]);if(hist.length>180)hist.shift()}
 render()}

/* ---------- Metronom ---------- */
let ac=null,timer=0,next=0;
function click(at){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=1250;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.7,at+.002);g.gain.exponentialRampToValueAtTime(.001,at+.05);o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+.06)}
function sched(){const iv=60/tgt;while(next<ac.currentTime+.12){click(next);next+=iv}}
function metro(on){metroOn=on;const b=$("#liveMetro");b.setAttribute("aria-pressed",on);b.textContent=on?"Metronom aus":"Metronom an";
 if(on){usedMetro=true;ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();next=ac.currentTime+.08;clearInterval(timer);timer=setInterval(sched,25)}
 else clearInterval(timer);render()}
function setTgt(v){tgt=Math.max(120,Math.min(220,Math.round(v)));$("#liveTgt").textContent=tgt;try{localStorage.setItem("langefit-live-tgt",tgt)}catch(e){};if(metroOn&&ac)next=Math.max(next,ac.currentTime+.05);render()}

/* ---------- Anzeige ---------- */
function setState(t,cls){const e=$("#liveState");if(e.textContent!==t)e.textContent=t;e.className="live-state "+(cls||"")}
function render(keep){
 const fps=LiveCam.fps(),slow=fps>0&&Number.isFinite(shown)&&fps<shown/60*3.8;
 const cv=$("#liveCad"),has=Number.isFinite(shown)&&!slow;cv.textContent=has?f0(shown):"–";cv.classList.toggle("na",!has);
 if(slow&&!keep)setState("Das Tablet schafft nur "+f0(fps)+" Bilder pro Sekunde, zu wenig für eine genaue Kadenz. Andere Apps schließen oder ein neueres Gerät nehmen.","hi");
 else if(Number.isFinite(shown)&&!keep){const dv=(shown-tgt)/tgt*100;
  if(!metroOn)setState(Number.isFinite(firstCad)?"Seit Beginn "+(shown-firstCad>=0?"+":"−")+f0(Math.abs(shown-firstCad))+" Schritte/min":"Kadenz wird gemessen","");
  else if(Math.abs(dv)<=2)setState("Im Zieltakt","ok");
  else if(dv<0)setState("Etwas schnellere, kürzere Schritte","lo");
  else setState("Etwas ruhiger, Takt halten","hi")}
 else if(!keep)setState("Kadenz wird gemessen …","");
 const mins=t0?(performance.now()-t0)/60000:0;
 $("#liveStats").textContent=(Number.isFinite(firstCad)?"Start "+f0(firstCad)+" · ":"")+stepCount+" Schritte · "+Math.floor(mins)+":"+String(Math.floor(mins%1*60)).padStart(2,"0")+" min"+(fps>0?" · "+f0(fps)+" Bilder/s":"");
 spark()}
function spark(){const s=$("#liveSpark");if(hist.length<2){s.innerHTML="";return}
 const ys=hist.map(h=>h[1]).concat(metroOn?[tgt]:[]),lo=Math.min(...ys)-3,hi=Math.max(...ys)+3,T0=hist[0][0],T1=Math.max(hist.at(-1)[0],T0+1);
 const X=t=>((t-T0)/(T1-T0)*296+2).toFixed(1),Y=v=>(78-(v-lo)/(hi-lo)*74).toFixed(1);
 s.innerHTML=(metroOn?`<line x1="0" x2="300" y1="${Y(tgt)}" y2="${Y(tgt)}" stroke="#1d7a4b" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`:"")+
  `<polyline fill="none" stroke="#d9652f" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${hist.map(h=>X(h[0])+","+Y(h[1])).join(" ")}"/>`}

/* ---------- Öffnen / Schließen ---------- */
function reset(){usedMetro=false;det.reset();shown=NaN;hist=[];firstCad=NaN;stepCount=0;t0=performance.now()}
async function open(){if(window.Ana&&Ana.busy()){Ana.say&&Ana.say("Bitte warten, bis die Erkennung fertig ist.",true);return}
 try{tgt=+localStorage.getItem("langefit-live-tgt")||170}catch(e){}
 $("#liveTgt").textContent=tgt;reset();$("#live").hidden=false;document.body.style.overflow="hidden";
 $("#liveNote").hidden=$("#scrSession").hidden;setState("","");render();
 const ov=$("#liveOver");ov.classList.add("on");
 try{await LiveCam.start({video:$("#liveVid"),canvas:$("#liveCv"),onFrame,onStatus:t=>{$("#liveOvT").textContent=t;ov.classList.toggle("on",!!t)}})}
 catch(e){ov.classList.add("on")}}
function close(){LiveCam.stop();metro(false);$("#live").hidden=true;document.body.style.overflow=""}
function toNote(){if(!Number.isFinite(firstCad)&&!Number.isFinite(shown))return;const n=$("#note"),d=new Date();
 const line="Live-Feedback "+d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})+": Kadenz "+(Number.isFinite(firstCad)?f0(firstCad)+" → ":"")+f0(shown)+" Schritte/min"+(usedMetro?" (Zieltakt "+tgt+")":"")+".";
 n.value=(n.value?n.value.replace(/\s+$/,"")+"\n":"")+line;n.dispatchEvent(new Event("input"));$("#liveNote").textContent="Übernommen ✓";setTimeout(()=>{$("#liveNote").textContent="In Notiz übernehmen"},1800)}

for(const id of["liveBtnClient","liveBtnSession"]){const b=$("#"+id);if(b)b.onclick=open}
$("#liveClose").onclick=close;
$("#liveMetro").onclick=()=>metro(!metroOn);
$("#liveMinus").onclick=()=>setTgt(tgt-2);$("#livePlus").onclick=()=>setTgt(tgt+2);
$("#liveSet5").onclick=()=>{if(Number.isFinite(shown))setTgt(shown*1.05)};
$("#liveFlip").onclick=()=>LiveCam.flip();
$("#liveNote").onclick=toNote;
$("#liveReset").onclick=()=>{reset();render()};
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!$("#live").hidden)close()});
window.addEventListener("hashchange",()=>{if(!$("#live").hidden)close()});
window.Live={open,close};
})();
