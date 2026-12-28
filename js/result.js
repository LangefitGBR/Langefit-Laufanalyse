/* Ergebnisseite: Fazit und die wichtigsten Werte über alle Ansichten des Termins; dazu die Aufnahme-Hinweise */
(function(){
const $=s=>document.querySelector(s),A=window.Ana,f0=A.f0,esc=A.esc,VN=A.VN;
const max2=(a,b)=>{const L=[["R",a],["L",b]].filter(x=>Number.isFinite(x[1])).sort((x,y)=>y[1]-x[1]);return L[0]||null},SD={R:"rechts",L:"links"};
/* Die fünf Kernwerte beim Laufen (und als Ergänzung beim Gehen): Skala lo–hi, Zielbereich aus LF.ref */
function rows(mode,S){const O=LF.overall(S),R=LF.ref(mode,"side"),F=LF.ref(mode,"front"),run=mode=="run",fv=S.back?"back":S.front?"front":null,fr=O.front;
 const dr=fr&&max2(fr.dR,fr.dL),va=fr&&max2(fr.aR,fr.aL),ov=max2(S.sideR&&S.sideR.over,S.sideL&&S.sideL.over),ovS=ov&&S["side"+ov[0]],sv=S.sideR?"sideR":S.sideL?"sideL":null;
 const L=[
 {k:"drop",t:"Beckenabsenkung",u:"°",d:1,v:dr?dr[1]:NaN,sd:dr&&dr[0],where:dr?"Standbein "+SD[dr[0]]:"",r:F.drop,lo:0,hi:14,view:fv,need:"back",x:"Wie weit das Becken auf der Seite des freien Beins absinkt. Hing in Vergleichen am deutlichsten mit typischen Laufverletzungen zusammen."},
 {k:"cad",t:"Kadenz",u:"Schritte/min",d:0,v:O.cad,where:"",r:R.cad,lo:run?140:80,hi:run?210:145,view:null,need:"sideR",x:"Schritte pro Minute, gemittelt über alle Videos. Lässt sich am leichtesten verändern: Schon etwa 5 % mehr entlasten das Knie."},
 {k:"valgus",t:"Knie nach innen",u:"°",d:1,v:va?va[1]:NaN,sd:va&&va[0],where:va?SD[va[0]]:"",r:F.fppa,lo:-5,hi:20,view:fv,need:"back",x:"Wie weit das Knie in der Standphase von der Linie Hüfte–Fuß nach innen abweicht."},
 {k:"over",t:"Fuß vor der Hüfte",u:"cm",d:0,v:ov?ov[1]:NaN,sd:ov&&ov[0],where:ov?SD[ov[0]]:"",r:R.over,lo:0,hi:30,view:ov?"side"+ov[0]:null,need:"sideR",rough:!!ov&&LF.rough("over",ovS),x:"Abstand der Ferse vor der Hüfte beim Aufsetzen. Viel Abstand heißt: zu lange, bremsende Schritte."},
 {k:"trunk",t:"Rumpfvorlage",u:"°",d:1,v:O.trunk,where:"",r:R.trunk,lo:run?-4:-6,hi:run?20:14,view:sv,need:"sideR",x:"Wie weit sich der Oberkörper nach vorne neigt."}];
 return run?L:L.filter(x=>x.k!="over"&&x.k!="cad")}
const stOf=x=>!Number.isFinite(x.v)?"":LF.status(x.v,x.r);
const word=(x,c)=>x.rough&&c!="hi"?"nur grob":c=="ok"?"Im Bereich":c=="hi"?"Erhöht":c=="lo"?"Niedrig":"";
const rng=r=>r[0]==null?"bis "+f0(r[1]):f0(r[0])+"–"+f0(r[1]);
function scale(x,c){const p=v=>Math.max(0,Math.min(100,(v-x.lo)/(x.hi-x.lo)*100)),a=x.r[0]==null?0:p(x.r[0]),b=x.r[1]==null?100:p(x.r[1]);
 return`<span class="scl" aria-hidden="true"><i style="left:${a}%;width:${b-a}%"></i><b class="${x.rough&&c!="hi"?"un":c}" style="left:${p(x.v)}%"></b></span>`}
function row(x){const c=stOf(x),on=A.focus()==x.k;
 if(!Number.isFinite(x.v))return`<button class="key na" data-need="${x.need}"><span class="kt">${x.t}</span><span class="kn">Video „${VN[x.need]}“ fehlt · <u>aufnehmen</u></span></button>`;
 return`<button class="key${on?" on":""}" data-k="${x.k}" aria-pressed="${on}"><span class="kt">${x.t}${x.where?` <small>${x.where}</small>`:""}</span><span class="kv">${x.rough?"≈ ":""}${f0(x.v,x.d)}${x.u=="°"?"°":`<small> ${x.u}</small>`}</span>${scale(x,c)}<span class="kr">Orientierung ${rng(x.r)}${x.u=="°"?"°":x.u=="cm"?" cm":""}</span><span class="chip ${x.rough&&c!="hi"?"un":c}">${word(x,c)}</span>${on||open==x.k?`<span class="kx">${esc(x.x)}${x.rough?" Dieses Video hat zu wenige Bilder pro Sekunde; mit 60 wird der Wert genau.":""}</span>`:""}</button>`}
let open=null,cur=[];
const dot={ok:"g",watch:"y",bad:"r","":"n"},gw={ok:"unauffällig",watch:"beobachten",bad:"auffällig","":""};
function fazit(mode,S,F){const demo=A.isDemo(),n=Object.keys(S).length;
 if(!n)return{c:"n",h:"Noch keine Auswertung",p:"Im Reiter „Aufnahme“ ein Video aufnehmen. Danach steht hier das Ergebnis.",b:["aufnahme","Zur Aufnahme"]};
 const miss=[];if(!S.back&&!S.front)miss.push("Hinten");if(!S.sideR&&!S.sideL)miss.push("Seite");
 const bad=Object.keys(S).filter(v=>S[v].shaky||S[v].unsure).map(v=>"„"+VN[v]+"“");
 const mt=(bad.length?`Erkennung in ${bad.join(" und ")} unsicher: bitte das Skelett im Video prüfen oder neu aufnehmen. `:"")+(miss.length?`Für ein vollständiges Bild fehlt noch die Ansicht ${miss.map(x=>"„"+x+"“").join(" und ")}.`:"");
 const held=mode=="walk"&&window.GaitSafety&&GaitSafety.assess(S).held;
 if(!F.length&&Advice.findings(mode,S).length)return{c:"n",h:"Auffälligkeiten abgewählt",p:"Im Reiter „Übungen“ wurden alle Hinweise abgewählt. "+mt,b:["uebungen","Ansehen"],demo};
 if(!F.length)return{c:miss.length||held||bad.length?"n":"g",h:miss.length||bad.length?"Bisher nichts Auffälliges":"Keine deutlichen Auffälligkeiten",p:(mode=="walk"&&window.GaitSafety?GaitSafety.text(GaitSafety.assess(S))+" "+mt:mt||"Die wichtigsten Werte liegen im Orientierungsbereich."),demo};
 const T=F.slice(0,3).map(f=>f.t),more=F.length-T.length;
 return{c:F.some(f=>f.id=="gait")?"r":"y",h:F.length==1?"Eine Sache fällt auf":(F.length==2?"Zwei Dinge fallen auf":F.length+" Dinge fallen auf"),l:T,more,p:(held?"Mit Halt gemessen: Ohne Halt kann der Gang deutlich unsicherer sein. ":"")+mt,b:["uebungen","Passende Übungen"],demo}}
function render(){if(!$("#keys"))return;const mode=A.mode(),S=A.sums(),F=window.Plan?Plan.selected():[],z=fazit(mode,S,F);
 $("#fazit").className="wrap fazit "+z.c;
 $("#fazit").innerHTML=`<span class="amp" aria-hidden="true"></span><div><b>${esc(z.h)}</b>${z.l?`<ol>${z.l.map(t=>`<li>${esc(t)}</li>`).join("")}${z.more>0?`<li class="mo">+ ${z.more} weitere</li>`:""}</ol>`:""}${z.p?`<p>${esc(z.p)}</p>`:""}</div>${z.b?`<button class="btn" data-tab="${z.b[0]}">${z.b[1]}</button>`:""}`;
 $("#tabN").hidden=!F.length;$("#tabN").textContent=F.length;
 cur=Object.keys(S).length?rows(mode,S):[];let h="";
 if(mode=="walk"&&cur.length&&window.GaitSafety){const a=GaitSafety.assess(S);h=`<ul class="gsl">${a.items.map(m=>`<li><span class="gs-dot ${dot[m.s]}"></span><span><b>${esc(m.t)}</b><small>${esc(m.v)}</small></span>${m.k=="speed"&&!m.s?`<button class="btn" data-spd="1">Eintragen</button>`:`<em>${gw[m.s]}</em>`}</li>`).join("")}</ul><h3>Haltung und Beinachse</h3>`}
 $("#keysT").textContent=mode=="walk"?"Gangsicherheit":"Die 5 wichtigsten Werte";
 $("#keys").innerHTML=cur.length?h+cur.map(row).join(""):'<p class="muted">Hier stehen nach der Aufnahme die wichtigsten Werte.</p>';
 document.querySelector(".keyf").hidden=!cur.length;
 /* Aufnahme */
 const v=A.view(),own=A.views(),order=A.mode()=="walk"?["back","sideR","sideL"]:["sideR","sideL","back"],nx=own.length?order.find(k=>!own.includes(k)):null;
 $("#recT").textContent=VN[v]+(own.includes(v)?" neu aufnehmen":" aufnehmen");
 $("#recH").textContent=v=="sideR"?"Rechtes Bein zur Kamera. Nach dem Stoppen startet die Auswertung von selbst.":v=="sideL"?"Linkes Bein zur Kamera. Nach dem Stoppen startet die Auswertung von selbst.":"Kamera genau mittig zum Laufband. Nach dem Stoppen startet die Auswertung von selbst.";
 const b=$("#nextView");b.hidden=!own.length||(!!nx&&nx==v);if(nx){b.dataset.v=nx;b.textContent="Weiter mit „"+VN[nx]+"“"}else{b.dataset.v="";b.textContent="Ergebnis ansehen"}
}
$("#keys").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.spd){A.setTab("aufnahme");$("#spd").focus();return}
 if(b.dataset.need){A.setView(b.dataset.need);A.setTab("aufnahme");return}
 const x=cur.find(r=>r.k==b.dataset.k);if(!x)return;if(A.focus()==x.k||open==x.k){open=null;A.clearFocus();render();return}
 open=x.k;if(x.view)A.jump(x.view,x.k,x.sd,x.k=="trunk"?NaN:x.v);else{A.clearFocus();render()}});
$("#fazit").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)A.setTab(b.dataset.tab)});
$("#nextView").onclick=()=>{const v=$("#nextView").dataset.v;v?A.setView(v):A.setTab("ergebnis")};
window.Result={render,reset(){open=null}};render();
})();
