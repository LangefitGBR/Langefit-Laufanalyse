/* Sturzrisiko-Check (Gehtest) nach dem STEADI-Programm der CDC:
   drei Fragen, Timed Up and Go, 30-Sekunden-Aufstehtest, Gleichgewicht in vier Stufen, optional Gehtempo über 4 m.
   Grenzwerte: TUG ab 12 s, Aufstehtest unter dem Altersnormwert (CDC STEADI 2017), Tandemstand unter 10 s,
   Gehtempo unter 0,8 m/s (0,8–1,0 m/s: beobachten). Speicherung in der Tabelle fall_tests (supabase/update-2026-12.sql). */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f0=(v,d=0)=>Number.isFinite(v)?v.toLocaleString("de-DE",{maximumFractionDigits:d,minimumFractionDigits:d}):"–";
const num=s=>{const v=parseFloat(String(s??"").replace(",",".").trim());return Number.isFinite(v)?v:NaN};
const DB=()=>window.AppDB;

/* CDC STEADI: Aufstehtest „unterdurchschnittlich“, wenn weniger als … (Männer, Frauen) */
const CHAIR=[[60,64,14,12],[65,69,12,11],[70,74,12,10],[75,79,11,10],[80,84,10,9],[85,89,8,8],[90,200,7,4]];
const STAGES=[["Füße nebeneinander","Beide Füße eng nebeneinander"],["Halber Tandemstand","Ein Fuß halb vor dem anderen, Innenkante an der großen Zehe"],["Tandemstand","Ein Fuß direkt vor dem anderen, Ferse berührt die Zehen"],["Einbeinstand","Auf einem Bein stehen"]];
const EX={
 sts:{t:"Aufstehen vom Stuhl",d:"2× 10, 3× pro Woche",c:"Ohne Hände aufstehen und langsam wieder hinsetzen. Anfangs mit den Händen abstützen."},
 squat:{t:"Kniebeugen an der Stuhllehne",d:"2× 10, 3× pro Woche",c:"An der Lehne festhalten, Gesäß nach hinten schieben wie zum Hinsetzen."},
 heel:{t:"Fersenheben",d:"2× 10, 3× pro Woche",c:"An der Arbeitsplatte festhalten, langsam auf die Zehen und zurück."},
 toe:{t:"Zehenspitzen anheben",d:"2× 10, 3× pro Woche",c:"Auf den Fersen stehen bleiben, Fußspitzen hochziehen."},
 tandem:{t:"Tandemstand",d:"3× 10–30 Sekunden pro Seite, täglich",c:"Füße hintereinander wie auf einer Linie, an der Arbeitsplatte. Hand lösen, sobald es sicher geht."},
 oneleg:{t:"Einbeinstand",d:"3× 10–30 Sekunden pro Seite, täglich",c:"Mit einer Hand festhalten, später nur mit einem Finger, dann frei."},
 tandemwalk:{t:"Seiltänzergang",d:"4× 10 Schritte, täglich",c:"An der Wand entlang, die Ferse direkt vor die Zehen des anderen Fußes setzen."},
 side:{t:"Seitwärtsgehen",d:"4× 10 Schritte pro Richtung",c:"Aufrecht bleiben, Füße nicht kreuzen, Halt an der Arbeitsplatte."},
 walk:{t:"Zügig gehen",d:"3× pro Woche 30 Minuten",c:"Gerne in der Gehgruppe; so schnell, dass Sprechen gerade noch gut geht."}};

let cur={client:null,id:null,prev:null},clock=null;

/* ---------- Auswertung ---------- */
function read(){return{age:num($("#ftAge").value),sex:$("#ftSex").value||"",q:[1,2,3].map(i=>$("#ftQ"+i).checked),
 tug:num($("#ftTug").value),chair:num($("#ftChair").value),chairCam:$("#chCam").checked,
 bal:[0,1,2,3].map(i=>num($("#bal"+i).value)),walk:num($("#ftWalk").value)}}
function chairNorm(age,sex){if(!Number.isFinite(age)||!sex)return null;const r=CHAIR.find(r=>age>=r[0]&&age<=r[1]);return r?(sex=="m"?r[2]:r[3]):null}
/* Bewertung je Test: "ok", "watch", "bad" oder "" (noch nicht gemacht/keine Norm) */
function judge(r){const o={};
 o.q=r.q.some(Boolean)?"bad":"ok";
 o.tug=Number.isFinite(r.tug)?(r.tug>=12?"bad":"ok"):"";
 const n=chairNorm(r.age,r.sex);o.chairNorm=n;o.chair=Number.isFinite(r.chair)&&n!=null?(r.chair<n?"bad":"ok"):"";
 const b=r.bal;o.bal=Number.isFinite(b[2])?(b[2]<10?"bad":"ok"):(Number.isFinite(b[0])&&b[0]<10)||(Number.isFinite(b[1])&&b[1]<10)?"bad":"";
 o.speed=Number.isFinite(r.walk)&&r.walk>0?4/r.walk:NaN;o.walk=Number.isFinite(o.speed)?(o.speed<.8?"bad":o.speed<1?"watch":"ok"):"";
 const tests=[o.tug,o.chair,o.bal,o.walk],done=tests.filter(Boolean).length,bad=tests.filter(x=>x=="bad").length;
 o.level=!done&&!r.q.some(Boolean)?"":bad?"r":r.q.some(Boolean)||tests.includes("watch")?"y":"g";
 o.done=done;return o}
function levelText(o,r){return o.level=="r"?"Erhöhtes Sturzrisiko: gezieltes Kraft- und Gleichgewichtstraining empfohlen.":o.level=="y"?(r.q.some(Boolean)&&!o.done?"Hinweise aus den Fragen. Bitte die Tests machen.":"Beobachten: Tests unauffällig bis grenzwertig, Hinweise aus den Fragen oder dem Gehtempo."):o.level=="g"?"Kein Hinweis auf ein erhöhtes Sturzrisiko in den gemachten Tests.":"Noch keine Werte eingetragen."}
function findings(r,o){const L=[];
 if(r.q[0])L.push(["bad","Sturz in den letzten 12 Monaten: bitte ärztlich abklären lassen."]);
 if(r.q[1]||r.q[2])L.push(["bad",[r.q[1]&&"Unsicherheit beim Stehen oder Gehen",r.q[2]&&"Angst zu stürzen"].filter(Boolean).join(", ")+"."]);
 if(o.tug)L.push([o.tug,"Aufstehen und Gehen: "+f0(r.tug,1)+" s ("+(o.tug=="bad"?"ab 12 s erhöhtes Risiko":"unter 12 s, unauffällig")+")"]);
 if(Number.isFinite(r.chair))L.push([o.chair||"na","Aufstehtest: "+f0(r.chair)+"× in 30 s"+(o.chairNorm!=null?" (Normwert ab "+o.chairNorm+")":Number.isFinite(r.age)&&r.age<60?" (Normwerte erst ab 60 Jahren)":" (für die Bewertung Alter und Geschlecht eintragen)")]);
 if(o.bal){const ok=r.bal.map(v=>Number.isFinite(v)&&v>=10);const best=ok.lastIndexOf(true);L.push([o.bal,"Gleichgewicht: "+(best>=0?"bis „"+STAGES[best][0]+"“ 10 s gehalten":"Füße nebeneinander keine 10 s")+(o.bal=="bad"?" (Tandemstand unter 10 s)":"")])}
 if(o.walk)L.push([o.walk,"Gehtempo: "+f0(o.speed,2)+" m/s ("+(o.walk=="bad"?"unter 0,8 m/s":o.walk=="watch"?"0,8–1,0 m/s, beobachten":"ab 1,0 m/s, unauffällig")+")"]);
 return L}
function exercises(r,o){const k=new Set();
 if(o.chair=="bad"||o.tug=="bad"){k.add("sts");k.add("squat");k.add("heel");k.add("toe")}
 if(o.bal=="bad"||r.q[1]){k.add("tandem");k.add("oneleg");k.add("tandemwalk")}
 if(o.tug=="bad"||o.walk=="bad"||o.walk=="watch"){k.add("side");k.add("walk")}
 if(o.level=="y"&&!k.size){k.add("sts");k.add("tandem");k.add("walk")}
 if(o.level=="g"){k.add("walk");k.add("oneleg")}
 /* höchstens sechs Übungen, abwechselnd Kraft und Gleichgewicht, damit das Programm machbar bleibt */
 return["sts","tandem","heel","oneleg","walk","tandemwalk","squat","side","toe"].filter(x=>k.has(x)).slice(0,6).map(x=>EX[x])}

/* ---------- Anzeige ---------- */
const cls={ok:"ok",bad:"bad",watch:"bad",na:"na","":"na"};
function res(id,state,text){$(id).innerHTML=text?`<span class="${cls[state]||"na"}">${esc(text)}</span>`:""}
function prevTxt(k,fmt){const p=cur.prev&&cur.prev.results;if(!p)return"";const v=k=="bal"?p.bal&&p.bal[2]:p[k];return Number.isFinite(v)?" · zuletzt "+fmt(v):""}
function render(){const r=read(),o=judge(r);
 res("#tugRes",o.tug,o.tug?(o.tug=="bad"?"Ab 12 s: erhöhtes Sturzrisiko":"Unter 12 s: unauffällig")+prevTxt("tug",v=>f0(v,1)+" s"):"");
 res("#chRes",o.chair||"na",Number.isFinite(r.chair)?(o.chairNorm!=null?(o.chair=="bad"?"Unter dem Normwert ("+o.chairNorm+"): Beinkraft ausbauen":"Normwert "+o.chairNorm+" erreicht"):Number.isFinite(r.age)&&r.age<60?"Normwerte gibt es erst ab 60 Jahren":"Für die Bewertung Alter und Geschlecht eintragen")+prevTxt("chair",v=>f0(v)+"×"):"");
 res("#balRes",o.bal,o.bal?(o.bal=="bad"?"Tandemstand keine 10 s: erhöhtes Sturzrisiko":"Tandemstand 10 s gehalten: unauffällig")+prevTxt("bal",v=>"Tandem "+f0(v,0)+" s"):"");
 res("#wkRes",o.walk,o.walk?f0(o.speed,2)+" m/s · "+(o.walk=="bad"?"unter 0,8 m/s: erhöhtes Risiko":o.walk=="watch"?"0,8–1,0 m/s: beobachten":"unauffällig")+prevTxt("walk",v=>f0(4/v,2)+" m/s"):"");
 const lv=$("#ftLevel");lv.className="ft-level "+(o.level||"");lv.textContent=levelText(o,r);
 $("#ftList").innerHTML=findings(r,o).map(([s,t])=>`<li><span class="ft-dot ${s=="ok"?"g":s=="watch"?"y":s=="bad"?"r":"n"}"></span>${esc(t)}</li>`).join("");
 const ex=exercises(r,o);$("#ftEx").innerHTML=o.level?ex.map(e=>`<div class="ft-ex"><b>${esc(e.t)}</b>${esc(e.d)}<br><span class="muted">${esc(e.c)}</span></div>`).join(""):'<span class="muted">Erscheinen, sobald Werte eingetragen sind.</span>';
 return{r,o}}

/* ---------- Stoppuhren ---------- */
function beep(f,ms){try{const ac=beep.ac=beep.ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f||880;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.6,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+(ms||250)/1000);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+(ms||250)/1000+.02)}catch(e){}}
function stopClock(save){if(!clock)return;cancelAnimationFrame(clock.raf);const c=clock;clock=null;c.btn.textContent=c.label;c.btn.classList.add("pri");if(c.onStop)c.onStop(save)}
/* Stoppuhr (zählt hoch) oder Countdown (limit in s) */
function startClock({btn,out,label,limit,onStop,onTick}){stopClock(false);const t0=performance.now();btn.textContent="Stopp";btn.classList.remove("pri");beep(1046,180);
 const c={btn,label,onStop,raf:0,el:0};clock=c;
 const tick=()=>{if(clock!==c)return;c.el=(performance.now()-t0)/1000;
  if(limit){const left=Math.max(0,limit-c.el);out.textContent=Math.ceil(left)+" s";if(left<=0){beep(660,500);stopClock(true);return}}
  else out.textContent=f0(c.el,1)+" s";onTick&&onTick(c.el);c.raf=requestAnimationFrame(tick)};tick();return c}
function stopwatch(btnId,outId,inId){const b=$(btnId);b.onclick=()=>{if(clock&&clock.btn===b){const el=clock.el;stopClock(true);$(inId).value=f0(el,1);render();return}
 startClock({btn:b,out:$(outId),label:"Start"})}}
stopwatch("#tugGo","#tugClock","#ftTug");stopwatch("#wkGo","#wkClock","#ftWalk");

/* 30-Sekunden-Aufstehtest */
let chairN=0,chairRun=false;
function setChair(n){chairN=Math.max(0,n);$("#ftChair").value=chairN;render()}
$("#chGo").onclick=()=>{const b=$("#chGo");if(clock&&clock.btn===b){stopClock(false);return}
 setChair(0);camReset();chairRun=true;startClock({btn:b,out:$("#chClock"),label:"Start",limit:30,onStop:()=>{chairRun=false;$("#chClock").textContent="30 s";render()}})};
$("#chTap").onclick=()=>setChair((num($("#ftChair").value)||0)+1);
$("#chMinus").onclick=()=>setChair((num($("#ftChair").value)||0)-1);

/* Kamera zählt mit: Verhältnis (Knie − Hüfte) senkrecht zur Unterschenkellänge.
   Sitzend ist der Oberschenkel waagerecht (klein), stehend senkrecht (etwa 1). */
const cam=LiveMetrics.chairStands();
function camReset(){cam.reset()}
function camFrame(f,t){if(!f||!f.ok){$("#chOvT").textContent=f?"Ganzer Körper mit Füßen ins Bild":"Keine Person erkannt";$("#chOver").classList.add("on");return}
 $("#chOver").classList.remove("on");const r=cam.push(f,t);
 if(r&&r.rose&&chairRun){setChair((num($("#ftChair").value)||0)+1);beep(1318,90)}}
$("#chCam").onchange=async e=>{const on=e.target.checked;$("#chStage").hidden=!on;
 if(on){camReset();$("#chOver").classList.add("on");
  try{await LiveCam.start({video:$("#chVid"),canvas:$("#chCv"),onFrame:camFrame,onStatus:t=>{$("#chOvT").textContent=t;$("#chOver").classList.toggle("on",!!t)}})}catch(err){}}
 else LiveCam.stop()};

/* Gleichgewicht: je Stufe 10-s-Countdown */
$("#balRows").innerHTML=STAGES.map(([t,d],i)=>`<div><span><b>${i+1}. ${esc(t)}</b><span class="small muted">${esc(d)}</span></span><button class="btn pri" id="balGo${i}">10 s starten</button><label class="fld" style="margin:0"><span>Sekunden</span><input id="bal${i}" type="text" inputmode="decimal" autocomplete="off" aria-label="${esc(t)}: gehaltene Sekunden"></label></div>`).join("");
STAGES.forEach((_,i)=>{const b=$("#balGo"+i);b.onclick=()=>{if(clock&&clock.btn===b){const el=clock.el;stopClock(false);$("#bal"+i).value=f0(Math.min(10,el),1);b.textContent="10 s starten";render();return}
 startClock({btn:b,out:b,label:"10 s starten",limit:10,onStop:save=>{if(save)$("#bal"+i).value="10";b.textContent="10 s starten";render()}});}});
/* beim Countdown zeigt der Knopf die Restzeit; ein Tipp darauf hält die Zeit an (Gleichgewicht verloren) */

document.addEventListener("input",e=>{if(e.target.closest&&e.target.closest("#scrFall"))render()});
document.addEventListener("change",e=>{if(e.target.closest&&e.target.closest("#scrFall")&&e.target.id!="chCam")render()});

/* ---------- Laden, Speichern, Bericht ---------- */
function fill(t){const r=(t&&t.results)||{};$("#ftDate").value=(t&&t.test_date)||DB().today();
 const by=cur.client&&cur.client.birth_year,age=Number.isFinite(r.age)?r.age:by?new Date().getFullYear()-by:"";
 $("#ftAge").value=Number.isFinite(age)?age:"";$("#ftSex").value=r.sex||(cur.prev&&cur.prev.results&&cur.prev.results.sex)||"";
 [1,2,3].forEach(i=>$("#ftQ"+i).checked=!!(r.q&&r.q[i-1]));
 const put=(id,v,d)=>{$(id).value=Number.isFinite(v)?f0(v,d):""};put("#ftTug",r.tug,1);put("#ftChair",r.chair,0);put("#ftWalk",r.walk,1);
 [0,1,2,3].forEach(i=>put("#bal"+i,r.bal&&r.bal[i],1));$("#ftNote").value=(t&&t.note)||"";
 $("#chCam").checked=false;$("#chStage").hidden=true;$("#tugClock").textContent=$("#wkClock").textContent="0,0 s";$("#chClock").textContent="30 s";
 $("#ftDel").hidden=!(t&&t.id);$("#ftMsg").textContent="";render()}
function missingTable(e){return/fall_tests|relation|schema cache/i.test((e&&e.message)||"")}
const MISSING="In der Datenbank fehlt noch die Tabelle für den Sturzrisiko-Check. Bitte einmal supabase/update-2026-12.sql im Supabase SQL Editor ausführen.";
async function open(clientId,testId){stopClock(false);LiveCam.stop();const D=DB(),sb=D.sb();cur={client:null,id:null,prev:null};
 try{cur.client=await D.q(sb.from("clients").select("id,name,birth_year").eq("id",clientId).single());
  D.crumbs([{t:"Kund:innen",href:"#kunden"},{t:cur.client.name,href:"#kunde/"+cur.client.id}]);$("#title").textContent="Sturzrisiko-Check";D.saveState("");
  let list=[];try{list=await D.q(sb.from("fall_tests").select("*").eq("client_id",clientId).order("test_date",{ascending:false}).order("created_at",{ascending:false}))}catch(e){if(missingTable(e))D.saveState(MISSING,"bad");else throw e}
  let t=null;if(testId&&testId!="neu"){t=list.find(x=>x.id==testId)||null;if(!t)D.saveState("Dieser Check wurde nicht gefunden.","bad")}
  cur.id=t&&t.id||null;cur.prev=list.find(x=>x!==t&&(!t||x.test_date<=t.test_date))||null;
  fill(t);window.scrollTo(0,0)}catch(e){D.fail(e,"Check konnte nicht geladen werden")}}
async function save(){const D=DB(),sb=D.sb(),{r,o}=render();if(!cur.client)return;
 const row={client_id:cur.client.id,test_date:$("#ftDate").value||D.today(),note:$("#ftNote").value.trim()||null,results:{...r,level:o.level,speed:Number.isFinite(o.speed)?+o.speed.toFixed(2):null,chairNorm:o.chairNorm}};
 for(const k in row.results)if(typeof row.results[k]=="number"&&!Number.isFinite(row.results[k]))row.results[k]=null;row.results.bal=r.bal.map(v=>Number.isFinite(v)?v:null);
 D.pending(1);$("#ftMsg").textContent="Wird gespeichert …";
 try{if(cur.id)await D.q(sb.from("fall_tests").update(row).eq("id",cur.id));else{const n=await D.q(sb.from("fall_tests").insert(row).select("id").single());cur.id=n.id;history.replaceState(null,"","#gehtest/"+cur.client.id+"/"+n.id)}
  $("#ftDel").hidden=false;$("#ftMsg").textContent="Gespeichert ✓ "+new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})}
 catch(e){$("#ftMsg").textContent="";if(missingTable(e))D.saveState(MISSING,"bad");else D.fail(e,"Nicht gespeichert")}finally{D.pending(-1)}}
$("#ftSave").onclick=save;
$("#ftDel").onclick=()=>{const D=DB();if(!cur.id)return;D.ask("Check löschen?","Diesen Sturzrisiko-Check endgültig löschen?","Löschen",async()=>{try{await D.q(D.sb().from("fall_tests").delete().eq("id",cur.id));location.hash="#kunde/"+cur.client.id}catch(e){D.fail(e,"Löschen fehlgeschlagen")}})};
$("#ftRep").onclick=()=>{if(!window.Report||!cur.client)return;const{r,o}=render(),E=Report.esc,d=new Date(($("#ftDate").value||DB().today())+"T12:00:00");
 const L=findings(r,o),ex=exercises(r,o),col={g:"#1d7a4b",y:"#b5651d",r:"#c2410c"}[o.level]||"#6a6660";
 const head=`<div class="hd">${Report.logoTag()}<div class="b">Laufschule Langefit</div><h1>Dein Sturzrisiko-Check</h1><div class="m">${E(cur.client.name)} · ${d.toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"})}</div></div>`;
 const body=`<h2 style="border:0;margin-top:0">Ergebnis</h2><div class="note" style="border-left:6px solid ${col};font-weight:600;font-size:17px">${E(levelText(o,r))}</div>`+
  (L.length?`<h2>Die Tests im Einzelnen</h2><table><tr><th>Test</th><th>Einordnung</th></tr>${L.map(([s,t])=>`<tr><td>${E(t)}</td><td style="white-space:nowrap"><span class="dot ${s=="ok"?"ok":s=="na"?"na":"hi"}"></span>${s=="ok"?"unauffällig":s=="watch"?"beobachten":s=="bad"?"Ansatzpunkt":""}</td></tr>`).join("")}</table>`:"")+
  (ex.length?`<h2>Deine Übungen für zu Hause</h2><div class="f"><h3>So oft wie angegeben, am besten an einer festen Stelle mit Halt (Arbeitsplatte, Stuhllehne)</h3><ol>${ex.map(e=>`<li><b>${E(e.t)}</b>, ${E(e.d)}<small>${E(e.c)}</small></li>`).join("")}</ol></div>`:"")+
  ($("#ftNote").value.trim()?`<h2>Hinweise von deinem Trainingsteam</h2><div class="note">${E($("#ftNote").value.trim())}</div>`:"")+
  `<p class="small" style="color:#5b5d63;margin-top:18px">Wir empfehlen, den Check in 8–12 Wochen zu wiederholen.</p>`;
 Report.open(Report.page("Sturzrisiko-Check "+cur.client.name,head,body,"Screening nach dem STEADI-Programm der US-Gesundheitsbehörde CDC; keine medizinische Diagnose. Wer gestürzt ist oder sich unsicher fühlt, sollte das zusätzlich ärztlich abklären lassen."),"Sturzrisiko-Check "+cur.client.name+".html")};

/* Verlauf im Kundenprofil */
async function histList(clientId){const D=DB(),el=$("#ftHist");if(!el)return;
 try{const list=await D.q(D.sb().from("fall_tests").select("id,test_date,results").eq("client_id",clientId).order("test_date",{ascending:false}).order("created_at",{ascending:false}));
  if(!list.length){el.innerHTML='<p class="muted small">Noch kein Check. Oben „Sturzrisiko-Check“ antippen.</p>';return}
  const word={g:"unauffällig",y:"beobachten",r:"erhöhtes Risiko"};
  el.innerHTML=`<ul class="ft-hist">${list.map(t=>{const r=t.results||{},v=[Number.isFinite(r.tug)&&"TUG "+f0(r.tug,1)+" s",Number.isFinite(r.chair)&&"Aufstehen "+f0(r.chair)+"×",r.bal&&Number.isFinite(r.bal[2])&&"Tandem "+f0(r.bal[2],Number.isInteger(r.bal[2])?0:1)+" s",Number.isFinite(r.speed)&&f0(r.speed,2)+" m/s"].filter(Boolean).join(" · ");
   return`<li><a href="#gehtest/${esc(clientId)}/${esc(t.id)}"><span><b>${DB().dDE(t.test_date)}</b><span class="small muted">${esc(v||"keine Testwerte")}</span></span><span style="white-space:nowrap"><span class="ft-dot ${r.level||"n"}"></span>${esc(word[r.level]||"–")}</span></a></li>`}).join("")}</ul>`}
 catch(e){el.innerHTML=missingTable(e)?'<p class="muted small">'+esc(MISSING)+"</p>":'<p class="muted small">Verlauf konnte nicht geladen werden.</p>'}}

window.addEventListener("hashchange",()=>{if(!location.hash.startsWith("#gehtest/")){stopClock(false);if($("#chCam").checked){$("#chCam").checked=false;$("#chStage").hidden=true;LiveCam.stop()}}});
window.FallTest={open,history:histList,judge,chairNorm};
})();
