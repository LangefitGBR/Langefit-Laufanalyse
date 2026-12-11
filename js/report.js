/* Kundenbericht (einzelner Termin oder Vorher-nachher-Vergleich) als eigenständige, druckbare HTML-Seite */
(function(){
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f0=(v,d=0)=>Number.isFinite(v)?v.toLocaleString("de-DE",{maximumFractionDigits:d,minimumFractionDigits:d}):"–";
const dDE=d=>d.toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"});
const VN={sideR:"Von der Seite (rechts)",sideL:"Von der Seite (links)",front:"Von vorne",back:"Von hinten"};
/* Kennwerte für Kund:innen: Schlüssel, Bezeichnung, Einheit, Nachkommastellen, Feld für den Orientierungsbereich */
const ROWS={side:[["cad","Schritte pro Minute","",0,"cad"],["stepLen","Schrittlänge","m",2,null],["ct","Bodenkontaktzeit","ms",0,"ct"],["kIC","Kniebeugung beim Aufsetzen","°",0,"kIC"],["kSt","Kniebeugung beim Abfedern","°",0,"kSt"],["over","Fuß vor der Hüfte beim Aufsetzen","cm",0,"over"],["trunk","Vorlage des Oberkörpers","°",0,"trunk"],["osc","Auf-und-Ab-Bewegung","cm",1,"osc"]],
 front:[["cad","Schritte pro Minute","",0,"cad"],["aR","Knie nach innen, rechts","°",1,"fppa"],["aL","Knie nach innen, links","°",1,"fppa"],["dR","Becken sinkt ab (Standbein rechts)","°",1,"drop"],["dL","Becken sinkt ab (Standbein links)","°",1,"drop"],["lean","Oberkörper kippt zur Seite","°",1,"lean"],["sw","Spurbreite","cm",0,"sw"]]};
const EXK={aR:"fppa",aL:"fppa",dR:"drop",dL:"drop"};
const rowsFor=v=>ROWS[String(v).startsWith("side")?"side":"front"];
const refOf=(mode,v,k)=>k?LF.ref(mode,v)[k]:null;
const rng=r=>!r||(r[0]==null&&r[1]==null)?"":r[0]==null?"bis "+f0(r[1]):r[1]==null?"ab "+f0(r[0]):f0(r[0])+"–"+f0(r[1]);
const dist=(v,r)=>!r||!Number.isFinite(v)?NaN:r[0]!=null&&v<r[0]?r[0]-v:r[1]!=null&&v>r[1]?v-r[1]:0;
const CSS=`*{box-sizing:border-box}body{margin:0;font:15px/1.5 Barlow,Arial,sans-serif;color:#16171a;background:#fff}
.hd{background:#fff;color:#16171a;padding:26px 40px 40px;position:relative;overflow:hidden;border-bottom:1px solid #ece9e4}.hd:after{content:"";position:absolute;left:0;right:0;bottom:12px;height:3px;background:#de6e3a;box-shadow:0 -9px 0 rgba(222,110,58,.35)}.hd img{height:64px;display:block;margin-bottom:12px}
.hd .b{font-weight:600;color:#5b5d63}.hd h1{font:700 40px/1.05 "Barlow Condensed","Arial Narrow",sans-serif;margin:4px 0 6px}.hd .m{color:#3a3c40}
.wrap{max-width:860px;margin:0 auto;padding:24px 40px 40px}h2{font:700 28px/1.1 "Barlow Condensed","Arial Narrow",sans-serif;margin:30px 0 10px;padding-top:10px;border-top:3px solid #de6e3a}
.glance{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin:8px 0 6px}.glance div{background:#fdf1ea;border-radius:10px;padding:12px 16px}.glance b{display:block;font:700 40px/1 "Barlow Condensed",sans-serif;color:#d9652f}
.tags{margin:10px 0 0;padding:0;list-style:none}.tags li{display:inline-block;background:#fbe7dc;color:#8a3a12;border-radius:999px;padding:3px 12px;margin:0 6px 6px 0;font-weight:600;font-size:14px}
.view{break-inside:avoid;margin-bottom:10px}.imgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.imgs figure{margin:0}.imgs img{width:100%;max-height:420px;object-fit:contain;background:#f6f0ea;border-radius:8px;display:block}.imgs figcaption{font-size:13px;color:#5b5d63;margin-top:4px}
table{width:100%;border-collapse:collapse;margin-top:12px}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid #e3e0db;vertical-align:top}th{font-size:13px;color:#5b5d63;font-weight:600}.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:600}
.dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px}.ok{background:#1d7a4b}.hi,.lo{background:#d08a1a}.na{background:#c9c6c0}
.ex small{display:block;color:#5b5d63}.up{color:#1d7a4b;font-weight:600}.down{color:#a86a12;font-weight:600}.same{color:#5b5d63}
.f{break-inside:avoid;border:1px solid #f1dccd;border-left:4px solid #de6e3a;border-radius:10px;padding:14px 16px;margin:12px 0}.f h3{margin:0 0 4px;font:700 22px/1.15 "Barlow Condensed",sans-serif}.f p{margin:0 0 8px;color:#3a3c40}.f ol{margin:0;padding-left:20px}.f li{margin:6px 0}.f li small{display:block;color:#5b5d63}
.note{background:#fdf1ea;border-radius:10px;padding:14px 16px;white-space:pre-wrap}.foot{margin-top:28px;font-size:13px;color:#5b5d63}
.pbtn{position:fixed;right:16px;bottom:16px;font:600 16px Barlow,Arial,sans-serif;background:#de6e3a;color:#fff;border:0;border-radius:8px;padding:12px 18px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}
@media print{.pbtn{display:none}.hd{-webkit-print-color-adjust:exact;print-color-adjust:exact}.dot,.glance div,.tags li,.note{-webkit-print-color-adjust:exact;print-color-adjust:exact}.wrap{padding:16px 24px}}
@media(max-width:600px){.hd,.wrap{padding-left:18px;padding-right:18px}}`;
/* Logo als eingebettetes Bild, damit der Bericht auch gespeichert und weitergegeben vollständig bleibt */
let LOGO="";(async()=>{try{const b=await(await fetch(new URL("img/logo.png",location.href))).blob();LOGO=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)})}catch(e){}})();
/* Schriften als eingebettete Daten, damit der Bericht ohne Google-Server und auch offline richtig aussieht */
let FONTS="";(async()=>{const F=[["Barlow",400,"barlow-latin-400-normal"],["Barlow",600,"barlow-latin-600-normal"],["Barlow Condensed",700,"barlow-condensed-latin-700-normal"]];
 try{const parts=await Promise.all(F.map(async([fam,w,file])=>{const b=await(await fetch(new URL("fonts/"+file+".woff2",location.href))).blob();const u=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)});return`@font-face{font-family:"${fam}";font-weight:${w};font-style:normal;src:url(${u}) format("woff2")}`}));FONTS=parts.join("")}catch(e){}})();
const logoTag=()=>LOGO?`<img src="${LOGO}" alt="Lange fit">`:"";
function exercisesHTML(F,extra){if(!F.length&&!extra)return"";return`<h2>Deine Übungen</h2>`+F.map(f=>`<div class="f"><h3>${esc(f.t)}</h3><p>${esc(f.w)}</p>${f.exercises.length?`<ol>${f.exercises.map(e=>`<li><b>${esc(e.t)}</b>, ${esc(e.d)}<small>${esc(e.c)}</small></li>`).join("")}</ol>`:""}</div>`).join("")+(extra?`<div class="f"><h3>Weitere Hinweise</h3><p style="white-space:pre-wrap">${esc(extra)}</p></div>`:"")}
function page(title,head,body,foot){return`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${FONTS}${CSS}</style></head><body>${head}<div class="wrap">${body}<p class="foot">${foot||"Diese Analyse ist eine Einschätzung aus Videoaufnahmen (zweidimensional) und keine medizinische Diagnose. Bei Schmerzen oder Beschwerden bitte ärztlich abklären lassen."}<br>Laufschule Langefit</p></div><button class="pbtn" onclick="window.print()">Drucken / als PDF speichern</button></body></html>`}
/* d: {client,date,mode,height,note,extra,findings,views:[{view,sum,img}]} */
function single(d){const art=d.mode=="walk"?"Ganganalyse":"Laufanalyse";let ok=0,warn=0;
 const views=d.views.map(v=>{const rows=rowsFor(v.view).filter(r=>Number.isFinite(v.sum[r[0]])).map(([k,l,u,dg,rk])=>{const r=refOf(d.mode,v.view,rk),c=rk?LF.status(v.sum[k],r):"";if(c=="ok")ok++;else if(c)warn++;
   return`<tr><td>${esc(l)}<small style="display:block;color:#5b5d63">${esc(Advice.EXPL[EXK[k]||k]||"")}</small></td><td class="n">${f0(v.sum[k],dg)} ${u}</td><td style="white-space:nowrap"><span class="dot ${c||"na"}"></span>${c=="ok"?"im Zielbereich":c?"Ansatzpunkt":""}${r&&rng(r)?`<small style="display:block;color:#5b5d63">Ziel ${rng(r)} ${u}</small>`:""}</td></tr>`}).join("");
  return`<div class="view"><h2>${esc(VN[v.view]||v.view)}</h2>${v.img?`<div class="imgs"><figure><img src="${v.img}" alt="Standbild ${esc(VN[v.view])}"><figcaption>${String(v.view).startsWith("side")?"Moment des Aufsetzens":"Stützphase"}</figcaption></figure></div>`:""}<table><tr><th>Wert</th><th class="n">Ergebnis</th><th>Einordnung</th></tr>${rows}</table></div>`}).join("");
 const sp=d.views.map(v=>v.sum.speed).find(x=>x>0);
 const head=`<div class="hd">${logoTag()}<div class="b">Laufschule Langefit</div><h1>Deine ${art}</h1><div class="m">${esc(d.client)} · ${dDE(d.date)}${sp?" · Tempo "+f0(sp,1)+" km/h":""}</div></div>`;
 const glance=`<h2 style="border:0;margin-top:0">Auf einen Blick</h2><div class="glance"><div><b>${ok}</b>Werte im Zielbereich</div><div><b>${warn}</b>Ansatzpunkte</div><div><b>${d.findings.length}</b>Schwerpunkte fürs Training</div></div>${d.findings.length?`<ul class="tags">${d.findings.map(f=>`<li>${esc(f.t)}</li>`).join("")}</ul>`:""}`;
 return page(art+" "+d.client,head,glance+views+exercisesHTML(d.findings,d.extra)+(d.note?`<h2>Hinweise von deinem Trainingsteam</h2><div class="note">${esc(d.note)}</div>`:""))}
/* c: {client,mode,dateA,dateB,findings,extra,note,views:[{view,sumA,sumB,imgA,imgB}]} */
function compare(c){const art=c.mode=="walk"?"Ganganalyse":"Laufanalyse";let better=0,worse=0;
 const views=c.views.map(v=>{const rows=rowsFor(v.view).filter(r=>Number.isFinite(v.sumA[r[0]])||Number.isFinite(v.sumB[r[0]])).map(([k,l,u,dg,rk])=>{const a=v.sumA[k],b=v.sumB[k],r=refOf(c.mode,v.view,rk),da=dist(a,r),db=dist(b,r);
   let ch="",cls="same";if(Number.isFinite(da)&&Number.isFinite(db)){if(db<da-1e-9){ch="näher am Ziel";cls="up";better++}else if(db>da+1e-9){ch="weiter vom Ziel";cls="down";worse++}else ch=db==0?"im Zielbereich":"unverändert"}
   const delta=Number.isFinite(a)&&Number.isFinite(b)?(b-a>=0?"+":"−")+f0(Math.abs(b-a),dg)+" "+u:"";
   return`<tr><td>${esc(l)}${r&&rng(r)?`<small style="display:block;color:#5b5d63">Ziel ${rng(r)} ${u}</small>`:""}</td><td class="n">${f0(a,dg)} ${u}</td><td class="n">${f0(b,dg)} ${u}</td><td><span class="n" style="font-weight:400">${delta}</span><br><span class="${cls}">${ch}</span></td></tr>`}).join("");
  return`<div class="view"><h2>${esc(VN[v.view]||v.view)}</h2><div class="imgs">${v.imgA?`<figure><img src="${v.imgA}" alt="Vorher"><figcaption>Vorher · ${dDE(c.dateA)}</figcaption></figure>`:""}${v.imgB?`<figure><img src="${v.imgB}" alt="Nachher"><figcaption>Nachher · ${dDE(c.dateB)}</figcaption></figure>`:""}</div><table><tr><th>Wert</th><th class="n">${c.dateA.toLocaleDateString("de-DE")}</th><th class="n">${c.dateB.toLocaleDateString("de-DE")}</th><th>Veränderung</th></tr>${rows}</table></div>`}).join("");
 const head=`<div class="hd">${logoTag()}<div class="b">Laufschule Langefit</div><h1>Dein Fortschritt</h1><div class="m">${esc(c.client)} · ${art} · ${dDE(c.dateA)} → ${dDE(c.dateB)}</div></div>`;
 const glance=`<h2 style="border:0;margin-top:0">Auf einen Blick</h2><div class="glance"><div><b>${better}</b>Werte näher am Ziel</div><div><b>${worse}</b>Werte weiter weg</div><div><b>${c.views.length}</b>verglichene Ansichten</div></div>`;
 return page("Fortschritt "+c.client,head,glance+views+exercisesHTML(c.findings||[],c.extra)+(c.note?`<h2>Hinweise von deinem Trainingsteam</h2><div class="note">${esc(c.note)}</div>`:""))}
/* Bericht in neuem Tab öffnen (zum Drucken oder Teilen); falls blockiert: herunterladen */
function open(html,name){const url=URL.createObjectURL(new Blob([html],{type:"text/html"}));const w=window.open(url,"_blank");
 if(!w){const a=document.createElement("a");a.href=url;a.download=name||"Bericht.html";document.body.appendChild(a);a.click();a.remove()}setTimeout(()=>URL.revokeObjectURL(url),120000);return!!w}
window.Report={single,compare,open,rowsFor,page,logoTag,esc};
})();
