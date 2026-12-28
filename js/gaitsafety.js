/* Gangsicherheit: Hinweise aus der Gehanalyse, die in Studien mit einem höheren Sturzrisiko zusammenhängen.
   Kein standardisierter Sturztest, sondern eine Einordnung der ohnehin gemessenen Werte.
   Grenzwerte (Team kann sie hier anpassen):
   - Gehtempo: unter 1,0 m/s beobachten, unter 0,8 m/s auffällig (nur mit eingetragenem Laufband-Tempo)
   - Gleichmäßigkeit (Schwankung der Doppelschrittzeit): ab 5 % beobachten, ab 7 % auffällig
     (bei sicher Gehenden meist um 2–3 %; Video und Erkennung bringen etwas eigene Schwankung mit)
   - Seitenunterschied der Bodenkontaktzeit: ab 5 % beobachten, ab 10 % auffällig
   - Rumpf kippt seitlich (Ansicht vorne/hinten): ab 4° beobachten, ab 7° auffällig
   - Spurbreite (vorne/hinten): Füße über der Mitte ab 10 % der Schritte beobachten, ab 25 % auffällig; sehr breite Spur ab 20 cm beobachten
   - Kadenz: unter 100 Schritten pro Minute beobachten */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f0=(v,d=0)=>Number.isFinite(v)?v.toLocaleString("de-DE",{maximumFractionDigits:d,minimumFractionDigits:d}):"–";
const avg=a=>{a=a.filter(Number.isFinite);return a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN};
const lvl=(v,watch,bad)=>!Number.isFinite(v)?"":v>=bad?"bad":v>=watch?"watch":"ok";
const lvlLo=(v,watch,bad)=>!Number.isFinite(v)?"":v<bad?"bad":v<watch?"watch":"ok";

function assess(sums){
 const O=LF.overall(sums||{});
 const all=Object.values(sums||{}).filter(Boolean),fr=[sums.back,sums.front].filter(Boolean),M=[];
 if(!all.length)return{items:[],level:""};
 const sp=avg(all.map(s=>s.speed)),ms=sp/3.6;
 M.push({k:"speed",t:"Gehtempo",v:Number.isFinite(ms)?f0(ms,2)+" m/s ("+f0(sp,1)+" km/h)":"Laufband-Tempo eintragen",s:lvlLo(ms,1,.8),
  w:"Langsames Gehen ist einer der stärksten Hinweise auf ein erhöhtes Sturzrisiko. Gilt nur, wenn das Tempo selbst gewählt wurde."});
 const cv=avg(all.map(s=>s.cvStride));
 M.push({k:"cv",t:"Gleichmäßigkeit der Schritte",v:Number.isFinite(cv)?"Schwankung "+f0(cv,1)+" %":"zu wenige Schritte im Video",s:lvl(cv,5,7),
  w:"Wie stark die Zeit von Schritt zu Schritt schwankt. Unregelmäßige Schritte hängen mit Stürzen zusammen."});
 const sym=O.sym;
 M.push({k:"sym",t:"Rechts und links gleich",v:Number.isFinite(sym)?"Unterschied "+f0(sym,0)+" %"+(sym>=5?", "+(O.symSide=="R"?"rechts":"links")+" kürzer":""):"Ansicht hinten oder beide Seiten aufnehmen",s:lvl(sym,5,10),
  w:"Unterschied der Bodenkontaktzeit zwischen den Beinen, z. B. durch Schonung oder Schwäche einer Seite."});
 const lr=avg(fr.map(s=>s.nR)),ll=avg(fr.map(s=>s.nL)),lean=Math.max(Number.isFinite(lr)?lr:-99,Number.isFinite(ll)?ll:-99)>-99?Math.max(lr||-99,ll||-99):NaN;
 M.push({k:"lean",t:"Oberkörper seitlich",v:Number.isFinite(lean)?f0(lean,1)+"° nach "+(lr>=ll?"rechts":"links"):"Ansicht vorne oder hinten aufnehmen",s:lvl(lean,4,7),
  w:"Starkes seitliches Ausweichen des Rumpfes gleicht oft schwache Hüftmuskeln aus und macht den Gang unruhiger."});
 const cross=avg(fr.map(s=>s.cross)),sw=avg(fr.map(s=>s.sw)),cs=lvl(cross,10,25),ws=Number.isFinite(sw)&&sw>=20?"watch":"";
 M.push({k:"base",t:"Spur der Füße",v:Number.isFinite(cross)?(cross>=10?f0(cross,0)+" % der Schritte über der Mitte":Number.isFinite(sw)?"Spurbreite "+f0(sw,0)+" cm":"unauffällig"):"Ansicht vorne oder hinten aufnehmen",
  s:cs=="bad"?"bad":cs=="watch"||ws?"watch":cs,w:"Füße, die über die Mitte kreuzen, und eine sehr breite Spur sind beides Zeichen für ein unsicheres Gleichgewicht."});
 const cad=avg(all.map(s=>s.cad));
 M.push({k:"cad",t:"Kadenz",v:Number.isFinite(cad)?f0(cad,0)+" Schritte/min"+(ms>0?" · Schrittlänge "+f0(ms*60/cad*100,0)+" cm":""):"–",s:Number.isFinite(cad)&&cad<100?"watch":Number.isFinite(cad)?"ok":"",
  w:"Sehr wenige Schritte pro Minute gehen oft mit kurzen, vorsichtigen Schritten einher."});
 const lifted=all.some(s=>!s.unsure&&Number.isFinite(s.cad));
 M.push({k:"lift",t:"Füße abheben",v:O.shuffle?"heben kaum ab":lifted?"heben deutlich ab":"nicht sicher erkannt",s:O.shuffle?"watch":lifted?"ok":"",
  w:"Füße, die beim Vorschwingen kaum vom Boden kommen, bleiben leichter hängen. Im Video gegenprüfen."});
 const bad=M.filter(m=>m.s=="bad").length,watch=M.filter(m=>m.s=="watch").length,done=M.filter(m=>m.s).length;
 return{items:M,bad,watch,done,held:held(),level:!done?"":bad>=2?"r":bad||watch?"y":"g"}}

/* im Reiter Aufnahme angetippt: hält sich fest oder nutzt eine Gehhilfe */
const held=()=>{const n=$("#note");return!!n&&/^Bedingungen:.*(festgehalten|Gehhilfe)/m.test(n.value)};
function text(a){return base(a)+(a.level&&a.held?" Mit Halt gemessen: Ohne Halt kann der Gang deutlich unsicherer sein.":"")}
function base(a){return a.level=="r"?"Mehrere Hinweise auf einen unsicheren Gang. Kraft- und Gleichgewichtstraining empfohlen; bei Stürzen oder Schwindel ärztlich abklären lassen.":
 a.level=="y"?"Einzelne Hinweise. Im Blick behalten und gezielt Gleichgewicht trainieren.":
 a.level=="g"?"Keine Hinweise in "+a.done+" von "+a.items.length+" Merkmalen.":""}

function render(){const band=$("#gsBand");if(!band||!window.Ana)return;const sums=Ana.sums();
 if(Ana.mode()!="walk"||!Object.keys(sums).length){band.hidden=true;return}band.hidden=false;
 const a=assess(sums),dot={ok:"g",watch:"y",bad:"r","":"n"},word={ok:"unauffällig",watch:"beobachten",bad:"auffällig","":""};
 $("#gs").innerHTML=`<div class="gs-level ${a.level}">${esc(text(a))}</div><div class="gs-grid">${a.items.map(m=>`<div class="gs-item"><span class="small muted">${esc(m.t)}</span><b>${esc(m.v)}</b>${m.s?`<span class="gs-tag"><span class="gs-dot ${dot[m.s]}"></span>${word[m.s]}</span>`:""}<span class="small muted gs-why">${esc(m.w)}</span></div>`).join("")}</div>`}

window.GaitSafety={assess,text,render};
})();
