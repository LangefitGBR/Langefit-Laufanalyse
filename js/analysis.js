/* Analyse-Ansicht: Video, Skelett, Kennwerte, Kurven, Export.
   Die Verbindung zur Datenbank (Speichern/Laden) liegt in app.js und läuft über die Funktionen in window.Ana und die Haken in window.AnaHooks. */
(function(){
const $=s=>document.querySelector(s),cv=$("#cv"),ctx=cv.getContext("2d");
const POSE_BASE=new URL("mp/",location.href).href;
const VN={sideR:"Seite rechts",sideL:"Seite links",front:"Vorne",back:"Hinten"},bv=v=>String(v).startsWith("side")?"side":v;
const EMPTY={frames:[],demo:false,video:null,res:null,swap:false,eswap:false,slow:1,speed:null,name:"",saved:false,url:"",loading:null};
const V={};for(const k in VN)V[k]={...EMPTY,frames:LF.synth("run",bv(k)),demo:true};
const st={mode:"run",view:"sideR",playing:true,speed:.25,t:0,last:performance.now(),tab:"ergebnis",focus:null,marks:[],marking:false,lines:[],lining:false,drag:null,busy:false,height:178,client:"",date:new Date()};
const H=()=>window.AnaHooks||{};
const vw=()=>V[st.view],isSide=()=>bv(st.view)=="side";
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f0=(v,d=0)=>Number.isFinite(v)?v.toLocaleString("de-DE",{maximumFractionDigits:d,minimumFractionDigits:d}):"–";
const COMMON_A=[["cad","Kadenz","Schritte/min",0],["ct","Bodenkontaktzeit","ms",0],["flight","Flugzeit","ms",0]],COMMON_B=[["osc","Vertikale Oszillation","cm",1],["sym","Seitendifferenz Kontaktzeit","%",1]];
const DEFS={side:[...COMMON_A,["kIC","Kniebeugung beim Aufsatz","°",0],["kSt","Kniebeugung max. Stützphase","°",0],["kSw","Kniebeugung max. Schwungphase","°",0],["trunk","Rumpfvorlage","°",1],["shank","Unterschenkelwinkel beim Aufsatz","°",1],["over","Ferse vor Hüfte beim Aufsatz","cm",0],...COMMON_B],
 front:[...COMMON_A,["fppa","Knie nach innen, max. Stützphase","°",1],["drop","Beckenabsenkung Gegenseite","°",1],["lean","Rumpf seitlich zur Standbeinseite","°",1],["sw","Spurbreite","cm",0],["cross","Schritte über die Mittellinie","%",0],...COMMON_B]};
const defs=v=>DEFS[bv(v)=="side"?"side":"front"].filter(d=>!(d[0]=="flight"&&st.mode=="walk"));
const rng=r=>!r||(r[0]==null&&r[1]==null)?"kein fester Bereich":r[0]==null?"bis "+f0(r[1]):r[1]==null?"ab "+f0(r[0]):f0(r[0])+"–"+f0(r[1]);
const lab={ok:"Im Bereich",hi:"Erhöht",lo:"Niedrig","":""};
const slowK=v=>V[v].demo?1:V[v].slow||1;
function framesOf(v){const o=V[v],k=slowK(v);let sw=o.swap;if(bv(v)=="side"&&!o.demo){const n=LF.nearLeg(o.frames);if(n&&n!=(v=="sideR"?"R":"L"))sw=!sw}o.eswap=sw;return o.frames.map(f=>{const g=sw?{...f,L:f.R,R:f.L}:f;return k==1&&!sw?f:{...g,t:f.t/k}})}
function compute(v){V[v].res=V[v].frames.length?LF.analyze(framesOf(v),{height:st.height||178,mode:st.mode,view:bv(v),near:bv(v)=="side"?(v=="sideR"?"R":"L"):null}):null}
function recompute(){for(const v in V)compute(v);renderAll()}
function demoText(){return"Beispieldaten: simulierte "+(st.mode=="run"?"Läuferin":"Gehende")+(isSide()?", "+(st.view=="sideR"?"rechte":"linke")+" Seite":st.view=="front"?" von vorne":" von hinten")+", 178 cm, Laufband."}
const hasVid=o=>!o.demo&&(o.video||o.frames.length);
function renderTabs(){for(const v in VN){const b=$("#v-"+v);b.setAttribute("aria-selected",v==st.view);b.dataset.s=V[v].demo?"demo":!hasVid(V[v])?"none":!V[v].res||V[v].res.sum.unsure||V[v].res.sum.shaky?"warn":"ok";$("#vs-"+v).textContent=V[v].demo?"Beispiel":!hasVid(V[v])?"Kein Video":!V[v].res?"zu wenig erkannt":V[v].res.sum.unsure?"Schritte unsicher":"ausgewertet"}
 $("#srcT").textContent=vw().demo?demoText():hasVid(vw())?(vw().saved?"Gespeichertes Video":"Eigenes Video: "+vw().name)+(vw().res?" · ausgewertet mit "+vw().res.sum.fps+" Bildern/s":""):"Noch kein Video für diese Ansicht.";
 $("#slow").value=String(vw().slow||1);if(document.activeElement!==$("#spd"))$("#spd").value=vw().speed?String(vw().speed).replace(".",","):"";$("#delView").hidden=!hasVid(vw());$("#rerun").hidden=!vw().video;skelBtn();
 $("#mRun").setAttribute("aria-pressed",st.mode=="run");$("#mWalk").setAttribute("aria-pressed",st.mode=="walk");condShow()}
function renderAll(){
 renderTabs();const r=vw().res,R=LF.ref(st.mode,st.view),side=isSide();
 $("#stHead").innerHTML=(side?["#","Seite","Zeit (s)","Kontakt (ms)","Knie bei Aufsatz","Knie max. Stütz","Unterschenkel","Fuß vor Hüfte (cm)","Fußaufsatz"]:["#","Seite","Zeit (s)","Kontakt (ms)","Knie nach innen","Becken Gegenseite","Rumpf seitlich","Fuß zur Mitte (cm)"]).map(h=>`<th>${h}</th>`).join("");
 $("#kTitle").textContent=side?"Kniebeugung über den Schrittzyklus":"Knie nach innen über den Schrittzyklus";
 window.Plan&&Plan.render();window.GaitSafety&&GaitSafety.render();window.Result&&Result.render();
 if(!r){$("#metrics").innerHTML=hasVid(vw())||vw().demo?'<p class="muted">Zu wenige erkannte Bilder für eine Auswertung. Bitte ein längeres Video mit ganzem Körper laden.</p>':'<p class="muted">Noch kein Video für „'+VN[st.view]+'“. Im Reiter „Aufnahme“ kannst du eins aufnehmen oder wählen.</p>';$("#tl").innerHTML="";$("#sym").innerHTML="";$("#steps tbody").innerHTML="";drawK();return}
 const s=r.sum;
 $("#metrics").innerHTML=(s.unsure?'<p class="warnb">Die Schritte wurden nicht sicher erkannt, deshalb fehlen Kadenz und Kontaktzeiten. Hilfreich: ganzer Körper mit Füßen im Bild, längeres Video, „Hohe Genauigkeit“.</p>':"")+(side&&r.near?`<p class="small muted" style="margin:0 0 8px">Ausgewertet: ${r.near=="R"?"rechtes":"linkes"} Bein (zur Kamera). Das verdeckte Bein wird hier nicht gewertet.</p>`:"")+(side?`<div class="mt"><span class="l">Fußaufsatz</span><span class="v" style="font-size:24px">${esc(s.strike)}</span></div>`:"")+speedRows(st.view)+defs(st.view).map(([k,l,u,d])=>{const v=s[k],rr=LF.refFor(st.mode,st.view,k,s),c=LF.status(v,rr),gr=LF.rough(k,s)&&c!="hi";return`<div class="mt"><span class="l">${l}</span><span class="v">${gr?"≈ ":""}${f0(v,d)}${u=="°"?"°":`<small>${u}</small>`}</span><span class="r">Orientierung: ${rng(R[k])}</span><span class="chip ${gr?"un":c}">${gr?"nur grob":lab[c]}</span></div>`}).join("");
 const T=s.dur,t0=s.t0;
 $("#tl").innerHTML=["R","L"].map(sd=>`<div class="row"><span>${sd=="R"?"Rechts":"Links"}</span><div class="trk">${r.segs[sd].map(([a,b])=>`<span style="left:${(r.ser[a].t-t0)/T*100}%;width:${Math.max(.4,(r.ser[b].t-r.ser[a].t)/T*100)}%;background:${sd=="R"?"var(--tar)":"var(--far)"}"></span>`).join("")}</div></div>`).join("")+`<div class="ax"><span>0 s</span><span>${f0(T/2,1)} s</span><span>${f0(T,1)} s</span></div>`;
 const pair=(t,a,b,u,k)=>{const ra=R[k],ca=LF.status(a,ra),cb=LF.status(b,ra);return`<div><span class="small muted">${t}</span><b>${f0(a)}${u} / ${f0(b)}${u}</b>${ca=="hi"||cb=="hi"?`<span class="chip hi" style="text-align:left;display:block">${ca=="hi"&&cb=="hi"?"Beidseitig erhöht":ca=="hi"?"Rechts erhöht":"Links erhöht"}</span>`:""}</div>`};
 const sR=V.sideR.res&&!V.sideR.demo?V.sideR.res.sum:null,sL=V.sideL.res&&!V.sideL.demo?V.sideL.res.sum:null;
 $("#sym").innerHTML=side?(sR&&sL?`<div><span class="small muted">Kontakt R / L</span><b>${f0(sR.ct)} / ${f0(sL.ct)} ms</b></div>`+pair("Knie Aufsatz R / L",sR.kIC,sL.kIC,"°","kIC")+pair("Knie max. Stütz R / L",sR.kSt,sL.kSt,"°","kSt"):`<div style="grid-column:1/-1"><span class="small muted">Seitenvergleich</span><p class="small" style="margin:4px 0 0">Für rechts gegen links auch „${st.view=="sideR"?"Seite links":"Seite rechts"}“ aufnehmen; dann stehen hier beide Beine nebeneinander.</p></div>`):`<div><span class="small muted">Kontakt R / L</span><b>${f0(s.ctR)} / ${f0(s.ctL)} ms</b></div>`+pair("Knie nach innen R / L",s.aR,s.aL,"°","fppa")+pair("Becken bei Stand R / L",s.dR,s.dL,"°","drop");
 $("#steps tbody").innerHTML=r.steps.map((x,i)=>`<tr><td>${i+1}</td><td>${x.side=="R"?"Rechts":"Links"}</td><td>${f0(x.t,2)}</td><td>${f0(x.ct)}</td>`+(side?`<td>${f0(x.kIC)}°</td><td>${f0(x.kSt)}°</td><td>${f0(x.shank,1)}°</td><td>${f0(x.over)}</td><td>${x.strike}</td>`:`<td>${f0(x.fppa,1)}°</td><td>${f0(x.drop,1)}°</td><td>${f0(x.lean,1)}°</td><td>${f0(x.lat)}</td>`)+`</tr>`).join("");
 drawK();
}
function speedInfo(v){const o=V[v],sp=+o.speed,cad=o.res&&o.res.sum.cad;if(!(sp>0))return null;const step=Number.isFinite(cad)&&cad>0?sp/3.6*60/cad:NaN;return{sp,step,pace:60/sp}}
const paceTxt=p=>{const m=Math.floor(p),s=Math.round((p-m)*60);return m+":"+String(s==60?0:s).padStart(2,"0")};
function speedRows(v){const i=speedInfo(v);if(!i)return`<div class="mt"><span class="l">Tempo</span><span class="v" style="font-size:18px;font-weight:500;font-family:Barlow,sans-serif;color:var(--mut)">oben eintragen</span><span class="r">Laufband-Tempo in km/h; ergibt die Schrittlänge</span><span></span></div>`;
 return`<div class="mt"><span class="l">Tempo</span><span class="v">${f0(i.sp,1)}<small>km/h</small></span><span class="r">${st.mode=="run"?"Pace "+paceTxt(i.pace)+" min/km":""}</span><span></span></div><div class="mt"><span class="l">Schrittlänge</span><span class="v">${f0(i.step,2)}<small>m</small></span><span class="r">aus Tempo und Kadenz</span><span></span></div>`}
function kSVG(r,v,W,Hh,c){
 if(!r)return`<text x="${W/2}" y="${Hh/2}" text-anchor="middle">Keine vollständigen Schrittzyklen erkannt</text>`;
 const side=bv(v)=="side",lo=side?0:-10,hi=side?(st.mode=="run"?120:80):(st.mode=="run"?25:20),step=side?20:5;
 const m={l:44,r:W<520?58:72,t:14,b:38},X=q=>m.l+q/100*(W-m.l-m.r),Y=x=>Hh-m.b-(x-lo)/(hi-lo)*(Hh-m.t-m.b);
 let o="";const to=Math.max(r.to.R||0,r.to.L||0);const T=(x,y,t,a)=>`<text x="${x}" y="${y}" text-anchor="${a||"middle"}" style="fill:${c.mut};stroke:${c.bg}">${t}</text>`;
 if(to)o+=`<rect x="${X(0)}" y="${m.t}" width="${X(to)-X(0)}" height="${Hh-m.t-m.b}" fill="${c.band}"/>`+T(X(to/2),m.t+18,"Stützphase")+T(X((to+100)/2),m.t+18,"Schwungphase");
 for(let x=lo;x<=hi;x+=step)o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(x)}" y2="${Y(x)}" stroke="${x==0&&!side?c.mut:c.line}"/>`+T(m.l-8,Y(x)+5,x+"°","end");
 if(!side)o+=T(m.l+6,Y(hi)+16,"innen ↑","start")+T(m.l+6,Y(lo)-6,"außen ↓","start");
 for(const q of(W<520?[0,50,100]:[0,25,50,75,100]))o+=T(X(q),Hh-m.b+22,q+" %");
 const path=a=>a.map((x,q)=>(q?"L":"M")+X(q).toFixed(1)+" "+Y(Math.max(lo,Math.min(hi,x))).toFixed(1)).join("");
 for(const sd of["L","R"]){const col=sd=="R"?c.r:c.l;for(const a of r.curves[sd])o+=`<path d="${path(a)}" fill="none" stroke="${col}" stroke-opacity=".22" stroke-width="1.2"/>`}
 const ends=[];for(const sd of["L","R"]){const mc=r.mean[sd];if(!mc)continue;const col=sd=="R"?c.r:c.l;o+=`<path d="${path(mc)}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linejoin="round"/>`;ends.push([sd,Y(Math.max(lo,Math.min(hi,mc[100]))),col])}
 if(ends.length==2&&Math.abs(ends[0][1]-ends[1][1])<16){const up=ends[0][1]<ends[1][1]?0:1;ends[up][1]-=8;ends[1-up][1]+=8}
 for(const[sd,y,col]of ends)o+=`<text x="${W-m.r+6}" y="${y+5}" style="fill:${col};stroke:${c.bg};font-weight:600">${sd=="R"?"Rechts":"Links"}</text>`;
 return o;
}
const ksvg=$("#ksvg");function drawK(){const W=ksvg.clientWidth,Hh=ksvg.clientHeight;if(!W)return;ksvg.innerHTML=kSVG(vw().res,st.view,W,Hh,{band:"rgba(222,110,58,.1)",line:"var(--line)",mut:"var(--mut)",bg:"var(--bg)",r:"var(--tar)",l:"var(--far)"})}
const kro=new ResizeObserver(drawK);kro.observe(ksvg);
/* Bühne */
let bare=false;try{bare=localStorage.getItem("langefit-bare")=="1"}catch(e){}
function skelBtn(){const b=$("#skel");b.hidden=!vw().video;b.textContent=bare?"Skelett an":"Skelett aus";b.setAttribute("aria-pressed",!bare)}
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
let col={tar:"#de6e3a",far:"#9aa3ae"},colN=0,lastRead="";
function fit(){const o=vw(),f=o.frames[0]||{w:16,h:9},W=cv.clientWidth,Hh=cv.clientHeight,w=o.video&&o.video.videoWidth?o.video.videoWidth:f.w,h=o.video&&o.video.videoHeight?o.video.videoHeight:f.h,s=Math.min(W/w,Hh/h);return{s,ox:(W-w*s)/2,oy:(Hh-h*s)/2,w,h}}
/* Jedes gezeigte Videobild zusammen mit seinem genauen Zeitstempel festhalten: Bild und Skelett gehören dann immer zusammen */
function watchVid(v){if(!v.requestVideoFrameCallback||v._w)return;v._w=true;const c=document.createElement("canvas"),g=c.getContext("2d",{alpha:false});
 const cb=(_,m)=>{v.requestVideoFrameCallback(cb);if(st.busy||vw().video!==v||!v.videoWidth)return;const k=Math.min(1,1600/Math.max(v.videoWidth,v.videoHeight)),w=Math.round(v.videoWidth*k),h=Math.round(v.videoHeight*k);if(c.width!=w||c.height!=h){c.width=w;c.height=h}
  try{g.drawImage(v,0,0,w,h);v._mt=m.mediaTime;v._buf=c}catch(e){v._buf=null}};v.requestVideoFrameCallback(cb)}
/* aktuelles Bild und sein Zeitpunkt; ohne Zeitstempel (alte Browser) direkt aus dem Video */
function shown(){const v=vw().video;if(!v)return{t:st.t,img:null};watchVid(v);const c=v.currentTime;return v._buf&&Math.abs(c-v._mt)<.14?{t:v._mt+.001,img:v._buf}:{t:Math.max(0,c-.012),img:v}}
/* Skelett zu einem Zeitpunkt: zwischen den zwei benachbarten ausgewerteten Bildern gemittelt */
const frameAt=t=>frameIn(vw(),t);
function frameIn(o,t){const fr=o.frames;if(!fr.length)return null;let lo=0,hi=fr.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(fr[m].t<=t+.0015)lo=m;else hi=m-1}
 const a=fr[lo],b=fr[lo+1];if(Math.abs(a.t-t)>.25)return null;const u=b?Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t||1))):0;let f=a;
 if(b&&u>.08&&b.t-a.t<.15){const mx=(p,q)=>({...p,x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u}),sd=s=>{const o={};for(const k in a[s])o[k]=b[s][k]?mx(a[s][k],b[s][k]):a[s][k];return o};f={...a,L:sd("L"),R:sd("R"),nose:a.nose&&b.nose?mx(a.nose,b.nose):a.nose}}
 return o.eswap?{...f,L:f.R,R:f.L}:f}
function nearSer(r,t){const s=r.ser;let lo=0,hi=s.length-1;while(lo<hi){const m=(lo+hi)>>1;if(s[m].t<t)lo=m+1;else hi=m}return lo&&t-s[lo-1].t<s[lo].t-t?s[lo-1]:s[lo]}
function label(t,x,y,a){ctx.textAlign=a||"left";ctx.strokeText(t,x,y);ctx.fillText(t,x,y)}
function draw(){
 const dpr=devicePixelRatio||1,W=cv.clientWidth,Hh=cv.clientHeight;if(!W)return;if(cv.width!=Math.round(W*dpr)||cv.height!=Math.round(Hh*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hh);const o=vw(),cur=shown(),F=fit(),P=p=>[F.ox+p.x*F.s,F.oy+p.y*F.s];
 if(colN--<=0){const cs=getComputedStyle(document.documentElement);col={tar:cs.getPropertyValue("--tar").trim()||"#de6e3a",far:cs.getPropertyValue("--far").trim()||"#9aa3ae"};colN=60}
 if(o.video){ctx.fillStyle="#f1f2f3";ctx.fillRect(0,0,W,Hh);if(o.video.readyState>=2)ctx.drawImage(cur.img,F.ox,F.oy,F.w*F.s,F.h*F.s)}
 else if(!o.demo){ctx.fillStyle="#f1f2f3";ctx.fillRect(0,0,W,Hh);ctx.textAlign="center";ctx.fillStyle="#1c1d20";ctx.font="700 26px 'Barlow Condensed',sans-serif";if(o.frames.length){ctx.font="500 14px Barlow,sans-serif";ctx.fillStyle="#6a6660";ctx.textAlign="left";ctx.fillText(o.loading||!o.saved?"Video wird geladen …":"Nur Bewegungsdaten",14,26)}else ctx.fillText("Noch kein Video für „"+VN[st.view]+"“",W/2,Hh/2-8);if(!o.frames.length){ctx.font="500 16px Barlow,sans-serif";ctx.fillStyle="#6a6660";ctx.fillText("Im Reiter „Aufnahme“ aufnehmen oder auswählen",W/2,Hh/2+20)}}
 else{const g=ctx.createLinearGradient(0,0,0,Hh);g.addColorStop(0,"#ffffff");g.addColorStop(1,"#fbe8dc");ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);const gy=F.oy+640*F.s;
  if(isSide()){ctx.fillStyle="#efd9c9";ctx.fillRect(F.ox+120*F.s,gy,760*F.s,18*F.s);ctx.fillStyle="#de6e3a";ctx.fillRect(F.ox+120*F.s,gy,760*F.s,3*F.s);const off=(st.t*3.2*300*F.s)%(60*F.s);ctx.fillStyle="#e3c6b2";for(let x=F.ox+120*F.s-off;x<F.ox+880*F.s;x+=60*F.s)if(x>F.ox+120*F.s)ctx.fillRect(x,gy+8*F.s,22*F.s,3*F.s)}
  else{ctx.fillStyle="#efd9c9";ctx.beginPath();ctx.moveTo(F.ox+380*F.s,gy-40*F.s);ctx.lineTo(F.ox+620*F.s,gy-40*F.s);ctx.lineTo(F.ox+680*F.s,gy+20*F.s);ctx.lineTo(F.ox+320*F.s,gy+20*F.s);ctx.fill();ctx.strokeStyle="#de6e3a";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(F.ox+500*F.s,gy-40*F.s);ctx.lineTo(F.ox+500*F.s,gy+20*F.s);ctx.stroke()}}
 const now=cur.t,f=frameAt(now),r=o.res,nr=isSide()&&r&&r.near?r.near:null;
 if(!f&&lastRead){$("#read").innerHTML="";lastRead=""}
 if(f&&f.L&&f.R&&bare&&o.video){const k=r&&nearSer(r,now/slowK(st.view));if(k){window.Result&&Result.tick&&Result.tick(now/slowK(st.view));setRead(k)}}
 else if(f&&f.L&&f.R){
  const lw=Math.max(3,Math.min(9,7*F.s*(o.video?Math.max(F.w,F.h)/1000:1)));
  const limb=(j,c)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineCap="round";ctx.lineJoin="round";const seg=pts=>{if(pts.some(p=>!p))return;ctx.beginPath();pts.forEach((p,i)=>{const[x,y]=P(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()};
   seg([j.hip,j.kn,j.an,j.he,j.to,j.an]);if(j.el)seg([j.sh,j.el,j.wr]);ctx.fillStyle="#fff";for(const p of[j.hip,j.kn,j.an])if(p){const[x,y]=P(p);ctx.beginPath();ctx.arc(x,y,lw*.55,0,7);ctx.fill()}};
  const sh=mid(f.L.sh,f.R.sh),hp=mid(f.L.hip,f.R.hip);
  if(nr){ctx.globalAlpha=.35;limb(f[nr=="R"?"L":"R"],col.far);ctx.globalAlpha=1}else limb(f.L,col.far);const lightBg=!(o.video&&o.video.readyState>=2),trunkC=lightBg?"#3a3c40":"#f2f2f0";ctx.strokeStyle=trunkC;ctx.lineWidth=lw*1.2;ctx.beginPath();ctx.moveTo(...P(hp));ctx.lineTo(...P(sh));ctx.stroke();
  if(!isSide()){ctx.lineWidth=lw*.8;for(const[a,b]of[[f.L.hip,f.R.hip],[f.L.sh,f.R.sh]]){ctx.beginPath();ctx.moveTo(...P(a));ctx.lineTo(...P(b));ctx.stroke()}}
  if(f.nose){const[x,y]=P(f.nose);ctx.fillStyle=trunkC;ctx.beginPath();ctx.arc(x,y,lw*2,0,7);ctx.fill()}
  limb(f[nr||"R"],col.tar);
  const tt=now/slowK(st.view),k=r&&nearSer(r,tt);window.Result&&Result.tick&&Result.tick(tt);
  ctx.font="600 15px Barlow,sans-serif";ctx.lineWidth=4;ctx.strokeStyle=lightBg?"rgba(255,255,255,.9)":"rgba(20,21,24,.85)";ctx.fillStyle=lightBg?"#1c1d20":"#fff";
  if(k&&st.focus)focusDraw(f,k,P,F);
  if(k){if(isSide()){const q=nr||"R",[kx,ky]=P(f[q].kn),[sx,sy]=P(sh);label(f0(k[q].knee)+"°",kx+12,ky-8);label("Rumpf "+f0(k.trunk)+"°",sx+14,sy)}
   else{for(const s of["L","R"]){const[kx,ky]=P(f[s].kn),out=f[s].kn.x<hp.x?-1:1;label(f0(k[s].fppa)+"°",kx+out*12,ky+5,out<0?"right":"left")}
    const rx=Math.max(f.L.hip.x,f.R.hip.x),[hx,hy]=P({x:rx,y:hp.y});label("Becken "+f0(Math.abs(k.tilt))+"°",hx+14,hy+5)}
   setRead(k)}
 }
 for(const [i,m] of st.marks.entries()){const[x,y]=P(m);ctx.fillStyle="#ffd84d";ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();if(i){const[px,py]=P(st.marks[i-1]);ctx.strokeStyle="#ffd84d";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke()}}
 if(st.marks.length==3){const[x,y]=P(st.marks[1]);ctx.font="700 18px Barlow,sans-serif";ctx.lineWidth=4;ctx.strokeStyle="rgba(20,21,24,.9)";ctx.fillStyle="#ffd84d";label(f0(LF.ang3(...st.marks),1)+"°",x+14,y-12)}
 drawLines(P,Hh);
}
/* Hervorhebung zum angetippten Kernwert */
function focusDraw(f,k,P,F){const hp=mid(f.L.hip,f.R.hip),r=vw().res,dash=(pts,c,d)=>{ctx.setLineDash(d||[]);for(const[cc,w]of[["rgba(255,255,255,.9)",7],[c,3.5]]){ctx.strokeStyle=cc;ctx.lineWidth=w;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...P(p)):ctx.moveTo(...P(p)));ctx.stroke()}ctx.setLineDash([])},tag=(t,x,y,a)=>{ctx.font="700 18px Barlow,sans-serif";ctx.lineWidth=5;ctx.strokeStyle="rgba(255,255,255,.95)";ctx.fillStyle="#0b6b94";label(t,x,y,a);ctx.font="600 15px Barlow,sans-serif"};
 ctx.save();const B="#1588b3";
 if(st.focus=="drop"){const d=Math.abs(f.L.hip.x-f.R.hip.x)*1.1;dash([{x:hp.x-d,y:hp.y},{x:hp.x+d,y:hp.y}],B,[8,6]);const a=f.L.hip,b=f.R.hip,m=(b.y-a.y)/((b.x-a.x)||1);dash([{x:hp.x-d,y:hp.y-m*d},{x:hp.x+d,y:hp.y+m*d}],B)}
 if(st.focus=="over"&&r&&r.near){const j=f[r.near];dash([hp,{x:hp.x,y:j.he.y}],B,[8,6]);dash([{x:hp.x,y:j.he.y},j.he],B);const[x,y]=P({x:(hp.x+j.he.x)/2,y:j.he.y});if(Math.abs(st.t-st.focusT)<.02)tag(f0(st.focusVal)+" cm",x,y+26,"center")}
 if(st.focus=="trunk"||st.focus=="lean"){const sh=mid(f.L.sh,f.R.sh),h=hp.y-sh.y;dash([hp,{x:hp.x,y:hp.y-h*1.15}],B,[8,6]);dash([hp,sh],B)}
 if(st.focus=="valgus"){const s=st.focusSide||"R",j=f[s];dash([j.hip,j.an],B,[8,6]);dash([j.hip,j.kn,j.an],B)}
 ctx.restore()}
function setRead(k){const r=vw().res,tt=st.t/slowK(st.view),on=sd=>r&&r.segs[sd].some(([a,b])=>r.ser[a].t<=tt&&tt<=r.ser[b].t);
 const c=on("R")?"Rechts":on("L")?"Links":r&&r.near?"Nein":st.mode=="run"?"Flug":"Beide";
 const html=`<div>Zeit<b>${f0(st.t,2)} s</b></div>`+(isSide()?(r&&r.near?`<div>Knie ${r.near=="R"?"rechts":"links"}<b>${f0(k[r.near].knee)}°</b></div><div>Oberschenkel<b>${f0(k[r.near].thigh)}°</b></div>`:`<div>Knie rechts<b>${f0(k.R.knee)}°</b></div><div>Knie links<b>${f0(k.L.knee)}°</b></div>`)+`<div>Rumpf<b>${f0(k.trunk,1)}°</b></div>`:`<div>Knie innen R<b>${f0(k.R.fppa)}°</b></div><div>Knie innen L<b>${f0(k.L.fppa)}°</b></div><div>Becken<b>${f0(Math.abs(k.tilt),1)}° ${Math.abs(k.tilt)<.5?"":k.tilt>0?"L tiefer":"R tiefer"}</b></div>`)+`<div>Bodenkontakt<b>${c}</b></div>`;
 if(html!=lastRead){$("#read").innerHTML=html;lastRead=html}}
function dur(){const o=vw(),e=(o.frames.at(-1)||{t:0}).t;return o.video?Math.min(o.video.duration||e,e+.05):e}
function active(){return!$("#scrSession").hidden&&st.tab!="uebungen"}
/* Reiter: Aufnahme, Ergebnis, Übungen, Details */
function setTab(t,keep){st.tab=t;if(t!="ergebnis")st.focus=null;$("#scrSession").dataset.tab=t;for(const b of document.querySelectorAll(".tabs [role=tab]"))b.setAttribute("aria-selected",b.id=="tab-"+t);if(!keep)window.scrollTo(0,0);if(t=="details")requestAnimationFrame(drawK);window.Result&&Result.render()}
for(const b of document.querySelectorAll(".tabs [role=tab]"))b.onclick=()=>setTab(b.id.slice(4));
function loop(now){const dt=Math.min(.1,(now-st.last)/1000),o=vw();st.last=now;
 if(active()){
  if(o.video&&!st.busy){if(st.playing){o.video.playbackRate=st.speed;if(o.video.paused)o.video.play().catch(()=>{})}else if(!o.video.paused)o.video.pause();st.t=o.video.currentTime;if(st.t>=dur()&&st.playing&&dur()>0)o.video.currentTime=o.frames[0]?.t||0}
  else if(!o.video&&st.playing&&!matchMedia("(prefers-reduced-motion:reduce)").matches)st.t=(st.t+dt*st.speed)%Math.max(.1,dur());
  if(document.activeElement!==$("#scrub"))$("#scrub").value=dur()>0?Math.round(st.t/dur()*1000):0;
  if(!st.busy)draw()}
 else if(o.video&&!o.video.paused)o.video.pause();
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
const setPlay=p=>{st.playing=p;if(p&&st.focus){st.focus=null;window.Result&&Result.render()}$("#play").innerHTML=p?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';$("#play").setAttribute("aria-label",p?"Pause":"Abspielen")};
$("#play").onclick=()=>setPlay(!st.playing);
$("#scrub").oninput=e=>{setPlay(false);st.t=e.target.value/1000*dur();if(vw().video)vw().video.currentTime=st.t};
$("#speed").onchange=e=>{st.speed=+e.target.value};
/* Ansichten */
function setView(v){if(st.busy||v==st.view)return;if(vw().video)vw().video.pause();st.view=v;st.focus=null;loadVid(v);st.marks=[];st.lines=[];showClr();st.t=vw().video?vw().video.currentTime:0;lastRead="";renderAll()}
for(const v in VN)$("#v-"+v).onclick=()=>setView(v);
$("#swap").onclick=()=>{if(!hasVid(vw()))return;vw().swap=!vw().swap;compute(st.view);renderAll();say(vw().swap?"Links und rechts sind für diese Ansicht getauscht.":"Seiten wieder wie erkannt.");H().onSettings&&H().onSettings(st.view)};
const sbox=$("#sbox");
let bigY=0;
function setBig(b){const was=sbox.classList.contains("big");if(b&&!was)bigY=scrollY;sbox.classList.toggle("big",b);$("#big").textContent=b?"Schließen":"Großansicht";document.body.style.overflow=b?"hidden":"";if(was&&!b)window.scrollTo(0,bigY)}
/* Skelett im Video ein- und ausblenden: aus = reines Originalvideo */
$("#skel").onclick=()=>{bare=!bare;try{localStorage.setItem("langefit-bare",bare?1:0)}catch(e){}skelBtn()};
$("#tools").onclick=()=>{const b=$("#toolbox"),o=b.hidden;b.hidden=!o;$("#tools").setAttribute("aria-expanded",o);$("#tools").classList.toggle("on",o)};
$("#big").onclick=()=>setBig(!sbox.classList.contains("big"));
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&sbox.classList.contains("big"))setBig(false)});
/* Winkel von Hand */
$("#mark").onclick=()=>{st.marking=!st.marking;if(st.marking)setLineMode(false);st.marks=[];if(st.marking)setPlay(false);$("#mark").textContent=st.marking?"Messung beenden":"Winkel messen";say(st.marking?"Drei Punkte ins Bild tippen, zum Beispiel Hüfte, Knie, Sprunggelenk. Der Winkel am mittleren Punkt wird angezeigt.":"")};
cv.addEventListener("pointerdown",e=>{if(!st.marking)return;const b=cv.getBoundingClientRect(),F=fit();if(st.marks.length>=3)st.marks=[];st.marks.push({x:(e.clientX-b.left-F.ox)/F.s,y:(e.clientY-b.top-F.oy)/F.s});
 if(st.marks.length==3){const a=LF.ang3(...st.marks);say("Gemessener Winkel: "+f0(a,1)+"° (Abweichung von gerade: "+f0(180-a,1)+"°)")}});
/* Einzelbild: ein ausgewertetes Bild vor oder zurück */
function stepFrame(d){if(st.busy)return;setPlay(false);const e=dur();if(!(e>0))return;const o=vw(),fp=o.res?Math.max(10,o.res.sum.fps/slowK(st.view)):30;st.t=Math.max(0,Math.min(e,st.t+d/fp));if(o.video)o.video.currentTime=st.t;$("#scrub").value=Math.round(st.t/Math.max(.01,e)*1000)}
$("#fPrev").onclick=()=>stepFrame(-1);$("#fNext").onclick=()=>stepFrame(1);
document.addEventListener("keydown",e=>{if(!active()||/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||""))return;if(e.key=="ArrowLeft"){stepFrame(-1);e.preventDefault()}else if(e.key=="ArrowRight"){stepFrame(1);e.preventDefault()}});
/* Hilfslinien: kurz tippen = Senkrechte durch den Punkt, ziehen = Linie mit Winkel zur Senkrechten */
function showClr(){$("#linesClr").hidden=!st.lines.length}
function setLineMode(on){st.lining=on;st.drag=null;$("#lines").textContent=on?"Linien fertig":"Hilfslinien";$("#lines").classList.toggle("on",on);cv.style.touchAction=on?"none":"";
 if(on){st.marking=false;st.marks=[];$("#mark").textContent="Winkel messen";setPlay(false);say("Kurz tippen: senkrechte Linie durch den Punkt. Ziehen: Linie mit Winkel zur Senkrechten. Linien bleiben beim Abspielen stehen.")}else say("")}
$("#lines").onclick=()=>setLineMode(!st.lining);
$("#linesClr").onclick=()=>{st.lines=[];st.drag=null;showClr()};
const vpt=e=>{const b=cv.getBoundingClientRect(),F=fit();return{x:(e.clientX-b.left-F.ox)/F.s,y:(e.clientY-b.top-F.oy)/F.s}};
cv.addEventListener("pointerdown",e=>{if(!st.lining)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=vpt(e);st.drag={a:p,b:p,id:e.pointerId}});
cv.addEventListener("pointermove",e=>{if(st.drag&&st.drag.id==e.pointerId)st.drag.b=vpt(e)});
const endDrag=e=>{const d=st.drag;if(!d||d.id!=e.pointerId)return;st.drag=null;const F=fit(),px=Math.hypot(d.b.x-d.a.x,d.b.y-d.a.y)*F.s;
 st.lines.push(px<12?{v:true,x:d.a.x}:{a:d.a,b:d.b});showClr()};
cv.addEventListener("pointerup",endDrag);cv.addEventListener("pointercancel",e=>{if(st.drag&&st.drag.id==e.pointerId)st.drag=null});
const vertAng=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;return Math.atan2(Math.abs(dx),Math.abs(dy))*180/Math.PI};
function drawLines(P,Hh){const all=st.drag?[...st.lines,{a:st.drag.a,b:st.drag.b,live:true}]:st.lines;if(!all.length)return;
 ctx.save();ctx.lineCap="round";const o=vw(),light=!(o.video&&o.video.readyState>=2),c=light?"#1588b3":"#2fb3e0",under=light?"rgba(255,255,255,.85)":"rgba(20,21,24,.55)";
 for(const l of all){ctx.setLineDash(l.v?[10,7]:[]);ctx.strokeStyle=under;ctx.lineWidth=5;
  const seg=()=>{ctx.beginPath();if(l.v){const[x]=P({x:l.x,y:0});ctx.moveTo(x,0);ctx.lineTo(x,Hh)}else{ctx.moveTo(...P(l.a));ctx.lineTo(...P(l.b))}ctx.stroke()};
  seg();ctx.strokeStyle=c;ctx.lineWidth=2.5;seg();
  if(!l.v){ctx.setLineDash([]);const[bx,by]=P(l.b);ctx.fillStyle=c;ctx.beginPath();ctx.arc(bx,by,5,0,7);ctx.fill();const[ax,ay]=P(l.a);ctx.beginPath();ctx.arc(ax,ay,5,0,7);ctx.fill();
   ctx.font="700 16px Barlow,sans-serif";ctx.lineWidth=4;ctx.strokeStyle=light?"rgba(255,255,255,.95)":"rgba(20,21,24,.9)";ctx.fillStyle=c;label(f0(vertAng(l.a,l.b),1)+"° zur Senkrechten",(ax+bx)/2+12,(ay+by)/2-8)}}
 ctx.restore()}
/* Bewegungsart, Eingaben */
function setMode(m,silent){st.mode=m;for(const v in V)if(V[v].demo)V[v].frames=LF.synth(m,bv(v));if(vw().demo)st.t=0;recompute();if(!silent&&H().onMode)H().onMode(m)}
$("#mRun").onclick=()=>setMode("run");$("#mWalk").onclick=()=>setMode("walk");
$("#hgt").onchange=e=>{st.height=+e.target.value||178;recompute();H().onHeight&&H().onHeight(st.height)};
$("#spd").onchange=e=>{const x=parseFloat(String(e.target.value).replace(",","."));vw().speed=x>0&&x<40?Math.round(x*10)/10:null;renderAll();if(hasVid(vw())&&H().onSettings)H().onSettings(st.view)};
$("#slow").onchange=e=>{if(!hasVid(vw()))return;vw().slow=+e.target.value||1;compute(st.view);renderAll();H().onSettings&&H().onSettings(st.view)};
$("#note").oninput=()=>{condShow();H().onNote&&H().onNote($("#note").value)};
/* Bedingungen beim Gehen: werden als eine Zeile in der Notiz gespeichert */
const condGet=()=>{const m=$("#note").value.match(/^Bedingungen: (.*)$/m);return m?m[1].split(", ").filter(Boolean):[]};
function condShow(){const c=condGet();for(const b of document.querySelectorAll("#cond button"))b.setAttribute("aria-pressed",c.includes(b.dataset.c));$("#condW").hidden=st.mode!="walk"}
$("#cond").onclick=e=>{const b=e.target.closest("button");if(!b)return;let c=condGet();c=c.includes(b.dataset.c)?c.filter(x=>x!=b.dataset.c):[...c,b.dataset.c];const n=$("#note"),rest=n.value.replace(/^Bedingungen: .*\n?/m,"");n.value=(c.length?"Bedingungen: "+c.join(", ")+(rest?"\n":""):"")+rest;n.dispatchEvent(new Event("input"));window.GaitSafety&&GaitSafety.render();window.Result&&Result.render()};
$("#delView").onclick=()=>{if(st.busy)return;H().confirm?H().confirm("Video „"+VN[st.view]+"“ aus diesem Termin löschen?",()=>clearView(st.view,true)):clearView(st.view,true)};
function clearView(v,notify){const o=V[v];if(o.video){o.video.pause();if(o.video.src.startsWith("blob:"))URL.revokeObjectURL(o.video.src)}Object.assign(o,EMPTY,{frames:[]});if(v==st.view){st.t=0;st.marks=[];st.lines=[];showClr()}compute(v);renderAll();if(notify&&H().onDelete)H().onDelete(v)}
/* Video und Erkennung */
const over=$("#over"),ovB=$("#ovB");over.onclick=()=>{if(!st.busy)over.classList.remove("on")};
let sayT=0;function say(t,bad){const m=$("#msg");clearTimeout(sayT);m.textContent=t;m.className="toast"+(t?" on":"")+(bad?" bad":"");if(t)sayT=setTimeout(()=>{m.className="toast"},bad?12000:7000)}
function sayRes(o,pre){const s=o.res&&o.res.sum;if(!s)say("Zu wenige Schritte erkannt. Ganzer Körper mit Füßen im Bild hilft.",true);
 else if(s.unsure||s.shaky)say(pre+"Erkennung unsicher. Bitte das Skelett im Video prüfen. Hilfreich: nur eine Person im Bild, enge Kleidung, ganze Füße, „Hohe Genauigkeit“.",true);
 else say(pre+o.res.steps.length+" Schritte ausgewertet.")}
let pose=null,poseCb=null;
let acc=1;try{acc=+localStorage.getItem("langefit-acc")||1}catch(e){}
$("#acc").value=String(acc);$("#acc").onchange=e=>{acc=+e.target.value||1;try{localStorage.setItem("langefit-acc",acc)}catch(e){}say(acc==2?"Hohe Genauigkeit: gilt für die nächste Auswertung. Für ein vorhandenes Video „Neu auswerten“ antippen.":"Standard-Erkennung eingestellt.")};
let posing=null;
async function getPose(){if(!pose){if(!posing)posing=loadPose().finally(()=>{posing=null});await posing}pose.setOptions({modelComplexity:acc,smoothLandmarks:false});return pose}
async function loadPose(){if(pose){pose.setOptions({modelComplexity:acc});return pose}if(typeof Pose==="undefined")throw new Error("Das Erkennungsmodell konnte nicht geladen werden.");
 const p=new Pose({locateFile:f=>POSE_BASE+f});p.setOptions({modelComplexity:acc,smoothLandmarks:true,enableSegmentation:false,minDetectionConfidence:.5,minTrackingConfidence:.5});p.onResults(r=>poseCb&&poseCb(r));await Promise.race([p.initialize(),new Promise((_,no)=>setTimeout(()=>no(new Error("Das Erkennungsmodell lädt nicht (nach 60 s abgebrochen).")),60000))]);pose=p;return p}
function makeVideo(src,cross){const v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";if(cross)v.crossOrigin="anonymous";v.src=src;v.play().catch(()=>{});return v}
function waitVideo(v,ms){return new Promise((ok,no)=>{if(v.readyState>=2)ok();v.onloadeddata=ok;v.oncanplay=ok;v.onerror=()=>no(new Error("Dieses Videoformat kann der Browser nicht öffnen."));setTimeout(()=>no(new Error("Das Video lädt nicht (nach "+Math.round(ms/1000)+" s abgebrochen).")),ms)}).then(()=>fixDur(v))}
/* Direkt aufgenommene Videos nennen ihre Länge oft erst, wenn man einmal ans Ende springt */
async function fixDur(v){if(Number.isFinite(v.duration)&&v.duration>0)return;v.pause();
 await new Promise(ok=>{const f=()=>{if(Number.isFinite(v.duration)){v.removeEventListener("durationchange",f);ok()}};v.addEventListener("durationchange",f);setTimeout(ok,4000);v.currentTime=1e7});
 await new Promise(ok=>{v.addEventListener("seeked",ok,{once:true});setTimeout(ok,1500);v.currentTime=0})}
function onFile(e){const file=e.target.files[0];e.target.value="";return takeFile(file)}
async function takeFile(file){if(!file||st.busy)return;
 const view=st.view,o=V[view],first=Object.values(V).every(x=>x.demo),v=makeVideo(URL.createObjectURL(file));
 st.busy=true;setBig(false);over.classList.add("on");$("#ovT").textContent="Video wird geladen …";ovB.style.width="0";$("#ovS").textContent="";
 try{await waitVideo(v,20000);v.pause();if(!v.videoWidth)throw new Error("Das Video hat kein lesbares Bild.");
  if(o.video){o.video.pause();if(o.video.src.startsWith("blob:"))URL.revokeObjectURL(o.video.src)}
  if(first)for(const k in V)if(k!=view)Object.assign(V[k],EMPTY,{frames:[]});
  Object.assign(o,EMPTY,{video:v,frames:[],name:file.name||"Aufnahme",slow:+$("#slow").value||1,speed:o.speed||(Object.values(V).find(x=>x!==o&&!x.demo&&x.speed)||{}).speed||null});st.t=0;st.marks=[];st.lines=[];showClr();
  renderTabs();await track(v,o);
 }catch(err){st.busy=false;const m=(err&&err.message)||"Die Erkennung ist fehlgeschlagen.",info="Datei: "+(file.name||"Aufnahme")+" · "+(file.type||"Typ unbekannt")+" · "+f0(file.size/1048576,1)+" MB"+(v.videoWidth?" · "+v.videoWidth+"×"+v.videoHeight+" · "+f0(v.duration,1)+" s":"")+" · Modell "+(typeof Pose==="undefined"?"nicht geladen":"geladen");
  say(m+" "+info,true);$("#ovT").textContent=m;$("#ovS").textContent=info+". Tippen zum Schließen.";compute(view);renderAll();return}
 st.busy=false;over.classList.remove("on");compute(view);renderAll();setPlay(true);
 sayRes(o,VN[view]+": ");
 if(o.frames.length&&H().onAnalyzed)H().onAnalyzed(view,file)}
$("#file").onchange=onFile;$("#rec").onchange=onFile;
/* Aufnahme direkt über die Kamera (reccam.js); ohne Unterstützung öffnet das Dateifeld wie bisher die Kamera-App */
$('label[for="rec"]').onclick=e=>{if(!window.RecCam||!RecCam.ok())return;e.preventDefault();if(st.busy)return;setPlay(false);
 const walk=st.mode=="walk";RecCam.open({title:VN[st.view]+" aufnehmen",need:walk?20:10,hint:walk?"20 Sekunden gehen":"10 Sekunden gleichmäßig laufen",onFile:takeFile,onFallback:()=>$("#rec").click()})};
$("#rerun").onclick=async()=>{const view=st.view,o=V[view],v=o.video;if(!v||st.busy)return;
 st.busy=true;setPlay(false);setBig(false);over.classList.add("on");$("#ovT").textContent="Wird neu ausgewertet …";ovB.style.width="0";$("#ovS").textContent=acc==2?"Hohe Genauigkeit":"Standard-Erkennung";
 const keep={frames:o.frames,swap:o.swap};o.frames=[];
 try{await track(v,o)}catch(err){o.frames=keep.frames;st.busy=false;const m=(err&&err.message)||"Fehlgeschlagen";say(m,true);$("#ovT").textContent=m;$("#ovS").textContent="Die bisherige Auswertung bleibt erhalten. Tippen zum Schließen.";compute(view);renderAll();return}
 st.busy=false;over.classList.remove("on");compute(view);renderAll();setPlay(true);
 sayRes(o,VN[view]+" neu ausgewertet: ");
 if(o.frames.length&&H().onAnalyzed)H().onAnalyzed(view,null)};
/* Bildrate des Videos bestimmen: kurz abspielen und die Zeitstempel der gezeigten Bilder messen */
function srcFps(v){return new Promise(ok=>{if(!v.requestVideoFrameCallback)return ok(30);const T=[];let done=false;
 const fin=()=>{if(done)return;done=true;v.pause();const d=T.slice(1).map((x,i)=>x-T[i]).filter(x=>x>.001).sort((a,b)=>a-b);if(d.length<4)return ok(30);
  const f=1/d[Math.floor(d.length*.3)],n=[24,25,30,50,60,120,240].sort((a,b)=>Math.abs(Math.log(a/f))-Math.abs(Math.log(b/f)))[0];ok(Math.abs(n/f-1)<.12?n:Math.max(15,Math.min(240,Math.round(f))))};
 const cb=(_,m)=>{T.push(m.mediaTime);if(T.length>=18)fin();else if(!done)v.requestVideoFrameCallback(cb)};
 v.requestVideoFrameCallback(cb);v.muted=true;v.playbackRate=.5;v.play().catch(fin);setTimeout(fin,1500)})}
async function track(v,o){
 $("#ovT").textContent="Erkennungsmodell wird geladen …";const p=await getPose();
 let lock=null;try{lock=navigator.wakeLock&&await navigator.wakeLock.request("screen")}catch(e){}
 try{
 $("#ovT").textContent="Video wird vorbereitet …";const src=await srcFps(v),walk=st.mode=="walk",fps=walk?(src>30?(src==50?25:30):src):src>60?60:src;v.playbackRate=1;o.srcFps=src;
 /* Laufen: bis 60 Bilder/s, dann reichen 8 s (rund 20 Schritte). Gehen: 30 Bilder/s genügen, dafür bis 20 s, damit auch bei langsamem Gang genug Schritte zusammenkommen */
 const maxS=walk?20:fps>40&&(o.slow||1)==1?8:12,end=Math.min(v.duration||0,maxS),total=Math.floor(end*fps),W=v.videoWidth,Hh=v.videoHeight;
 /* zum Bild springen und warten, bis es wirklich da ist; liefert den genauen Zeitstempel des gezeigten Bildes, falls der Browser ihn kennt */
 const rv=!!v.requestVideoFrameCallback,seek=t=>new Promise(ok=>{let d=false,mt=null,sk=false;const end=()=>{if(!d){d=true;ok(mt)}};
  if(rv)v.requestVideoFrameCallback((_,m)=>{mt=m.mediaTime;if(sk)end()});
  v.addEventListener("seeked",()=>{sk=true;if(!rv||mt!=null)end();else setTimeout(end,60)},{once:true});v.currentTime=t;setTimeout(end,1500)});
 /* Bild verkleinert zwischenspeichern: das nächste Videobild wird schon gesucht, während das aktuelle erkannt wird */
 const sc=Math.min(1,1280/Math.max(W,Hh)),buf=document.createElement("canvas");buf.width=Math.round(W*sc);buf.height=Math.round(Hh*sc);const bx=buf.getContext("2d",{alpha:false});
 const I={sh:[11,12],hip:[23,24],kn:[25,26],an:[27,28],he:[29,30],to:[31,32],el:[13,14],wr:[15,16]};let res=null;poseCb=r=>{res=r};
 const at=i=>Math.min(end,(i+.5)/fps),t0=performance.now();let next=seek(at(0)),lastT=-1;
 for(let i=0;i<total;i++){const mt=await next,t=mt!=null&&Math.abs(mt-i/fps)<2.5/fps?mt+.001:i/fps+.001;bx.drawImage(v,0,0,buf.width,buf.height);if(i+1<total)next=seek(at(i+1));if(t<=lastT+1e-4)continue;lastT=t;res=null;await p.send({image:buf});
  const lm=res&&res.poseLandmarks;if(lm){const f={t,w:W,h:Hh,nose:{x:lm[0].x*W,y:lm[0].y*Hh}};for(const[s,j] of[["L",0],["R",1]]){f[s]={};for(const k in I){const q=lm[I[k][j]];f[s][k]={x:q.x*W,y:q.y*Hh,v:q.visibility??1,z:q.z??0}}}o.frames.push(f)}
  if(i%6==0){ovB.style.width=(i/total*100)+"%";const left=(performance.now()-t0)/(i+1)*(total-i-1)/1000;$("#ovT").textContent="Bewegung wird erkannt …";$("#ovS").textContent=i<12?fps+" Bilder pro Sekunde":left<5?"gleich fertig":"noch etwa "+Math.ceil(left/5)*5+" Sekunden";await new Promise(r=>setTimeout(r,0))}}
 const cl=LF.cleanFrames(LF.fixLegs(o.frames));o.frames=cl;o.fixed=cl.fixed||0;v.currentTime=0;
 }finally{poseCb=null;try{lock&&lock.release()}catch(e){}}
}
/* Export */
const views=()=>{const own=Object.keys(V).filter(v=>!V[v].demo&&V[v].res);return own.length?own:[st.view].filter(v=>V[v].res)};
const dateTxt=()=>st.date.toLocaleDateString("de-DE");
function summaryText(){const vs=views();if(!vs.length)return"Keine Auswertung vorhanden.";
 return["Laufschule Langefit – "+(st.mode=="run"?"Laufanalyse":"Ganganalyse"),"Athlet:in: "+(st.client||"–")+" · Datum: "+dateTxt()+" · Körpergröße: "+st.height+" cm",
  ...vs.flatMap(v=>{const s=V[v].res.sum,R=LF.ref(st.mode,v),si=speedInfo(v);return["","Ansicht "+VN[v]+":",...(si?["Tempo: "+f0(si.sp,1)+" km/h"+(st.mode=="run"?" (Pace "+paceTxt(si.pace)+" min/km)":"")+" · Schrittlänge: "+f0(si.step,2)+" m"]:[]),...(bv(v)=="side"?["Fußaufsatz: "+s.strike]:[]),...defs(v).filter(d=>Number.isFinite(s[d[0]])).map(([k,l,u,d])=>{const c=LF.status(s[k],R[k]);return`${l}: ${f0(s[k],d)} ${u} (Orientierung ${rng(R[k])}${c?", "+lab[c]:""})`})]}),"","Notiz: "+$("#note").value].join("\n")}
function dlFile(name,data,type){try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);say("Datei erstellt: "+name)}catch(e){say("Herunterladen nicht möglich.",true)}}
const fname=ext=>"Langefit-"+(st.mode=="run"?"Laufanalyse":"Ganganalyse")+"-"+((st.client||"Analyse").replace(/[^\p{L}\p{N} _-]/gu,"").trim().replace(/\s+/g,"-")||"Analyse")+"-"+st.date.toLocaleDateString("sv-SE")+"."+ext;
$("#dl").onclick=()=>{const vs=views();if(!vs.length){say("Noch keine Auswertung.",true);return}
 const pal={band:"#fbe7dc",line:"#e3e0db",mut:"#5b5d63",bg:"#ffffff",r:"#d9652f",l:"#6f7884"};
 const sec=vs.map(v=>{const s=V[v].res.sum,R=LF.ref(st.mode,v),si=speedInfo(v);const rows=(si?`<tr><td>Tempo</td><td class=n>${f0(si.sp,1)} km/h</td><td>${st.mode=="run"?"Pace "+paceTxt(si.pace)+" min/km":""}</td><td></td></tr><tr><td>Schrittlänge</td><td class=n>${f0(si.step,2)} m</td><td>aus Tempo und Kadenz</td><td></td></tr>`:"")+(bv(v)=="side"?`<tr><td>Fußaufsatz</td><td class=n>${esc(s.strike)}</td><td></td><td></td></tr>`:"")+defs(v).filter(d=>Number.isFinite(s[d[0]])).map(([k,l,u,d])=>{const c=LF.status(s[k],R[k]);return`<tr><td>${l}</td><td class=n>${f0(s[k],d)} ${u}</td><td>${rng(R[k])}</td><td class="${c}">${lab[c]}</td></tr>`}).join("");
  const extra=bv(v)=="side"?"":`<tr><td>Knie nach innen rechts / links</td><td class=n>${f0(s.aR,1)}° / ${f0(s.aL,1)}°</td><td></td><td></td></tr><tr><td>Becken bei Stand rechts / links</td><td class=n>${f0(s.dR,1)}° / ${f0(s.dL,1)}°</td><td></td><td></td></tr>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="760" height="300" viewBox="0 0 760 300" style="font:14px Arial,sans-serif">${kSVG(V[v].res,v,760,300,pal)}</svg>`.replace(/<text /g,'<text style="paint-order:stroke;stroke:#fff;stroke-width:4px" ');
  return`<h2>Ansicht ${VN[v]}</h2><table><tr><th>Kennwert</th><th class=n>Wert</th><th>Orientierung</th><th></th></tr>${rows}${extra}</table><h3>${bv(v)=="side"?"Kniebeugung":"Knie nach innen"} über den Schrittzyklus</h3>${svg}`}).join("");
 const html=`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(fname("html"))}</title><style>body{font:15px/1.5 Arial,sans-serif;color:#16171a;max-width:820px;margin:32px auto;padding:0 20px}h1{color:#d9652f;margin:0 0 4px}h2{margin:28px 0 0;border-top:2px solid #16171a;padding-top:8px}table{border-collapse:collapse;width:100%;margin:12px 0}td,th{border-bottom:1px solid #e3e0db;padding:6px 8px;text-align:left}.n{text-align:right;white-space:nowrap}.ok{color:#1d7a4b}.hi,.lo{color:#a86a12}.m{color:#5b5d63;font-size:13px}svg{max-width:100%;height:auto}@media print{h2{break-before:auto}}</style></head><body><h1>Laufschule Langefit</h1><div>${st.mode=="run"?"Laufanalyse":"Ganganalyse"} · ${esc(st.client||"–")} · ${dateTxt()} · ${esc(st.height)} cm</div>${sec}<h2>Notiz</h2><p>${esc($("#note").value).replace(/\n/g,"<br>")}</p><p class=m>Zweidimensionale Schätzung aus Videodaten. Keine medizinische Diagnose.</p></body></html>`;
 dlFile(fname("html"),html,"text/html")};
$("#csv").onclick=()=>{const r=vw().res;if(!r){say("Noch keine Auswertung.",true);return}const n=v=>Number.isFinite(v)?v.toFixed(2).replace(".",","):"",side=isSide();
 const head=side?"Zeit_s;Knie_R_Grad;Knie_L_Grad;Oberschenkel_R_Grad;Oberschenkel_L_Grad;Rumpf_Grad":"Zeit_s;Knie_innen_R_Grad;Knie_innen_L_Grad;Beckenneigung_Grad;Fuss_Mitte_R_cm;Fuss_Mitte_L_cm";
 const csv=[head+";Kontakt_R;Kontakt_L",...r.ser.map((x,i)=>(side?[x.t,x.R.knee,x.L.knee,x.R.thigh,x.L.thigh,x.trunk]:[x.t,x.R.fppa,x.L.fppa,x.tilt,x.R.lat,x.L.lat]).map(n).join(";")+";"+["R","L"].map(sd=>r.segs[sd].some(([a,b])=>a<=i&&i<=b)?1:0).join(";"))].join("\n");
 dlFile(fname("csv").replace(".csv","-"+VN[st.view].replace(" ","-")+".csv"),"﻿"+csv,"text/csv")};
$("#copy").onclick=async()=>{try{await navigator.clipboard.writeText(summaryText());say("Zusammenfassung kopiert.")}catch{say("Kopieren wurde vom Browser blockiert.",true)}};
/* Standbild für den Kundenbericht: Video-Bild im Schlüsselmoment mit Skelett */
let keySide="R";
function keyIndex(view){const r=V[view].res;if(!r)return 0;if(bv(view)=="side"){const s=r.steps.find(x=>Number.isFinite(x.ct))||r.steps[0];return s?s.i:0}
 let best=-1e9,idx=0;for(const sd of["L","R"])for(const[a,b]of r.segs[sd])for(let i=a;i<=b;i++){const v=r.ser[i][sd].fppa;if(v>best){best=v;idx=i;keySide=sd}}return idx}
async function snapshot(view){await loadVid(view);const o=V[view],r=o.res;if(!r||!o.frames.length)return null;const i=keyIndex(view),raw=o.frames[Math.min(i,o.frames.length-1)],f=o.eswap?{...raw,L:raw.R,R:raw.L}:raw;
 const side=bv(view)=="side",near=side&&r.near?r.near:null,k=r.ser[i];
 const sc=Math.min(1,820/Math.max(f.w,f.h)),W=Math.round(f.w*sc),Hh=Math.round(f.h*sc),c=document.createElement("canvas");c.width=W;c.height=Hh;const g=c.getContext("2d");
 const labels=side?[{at:f[near||"R"].kn,t:f0(k[near||"R"].knee)+"°",dx:12,dy:-8}]:[keySide].map(sd=>({at:f[sd].kn,t:"Knie "+(sd=="R"?"rechts":"links")+" "+f0(k[sd].fppa)+"°",dx:f[sd].kn.x<(f.L.hip.x+f.R.hip.x)/2?-12:12,dy:5,align:f[sd].kn.x<(f.L.hip.x+f.R.hip.x)/2?"right":"left"}));
 const paint=async useVideo=>{g.fillStyle="#f6f0ea";g.fillRect(0,0,W,Hh);
  if(useVideo&&o.video){const v=makeVideo(o.video.src,!o.video.src.startsWith("blob:"));try{await waitVideo(v,15000);v.pause();await new Promise(ok=>{v.addEventListener("seeked",ok,{once:true});v.currentTime=Math.max(0,f.t);setTimeout(ok,3000)});g.drawImage(v,0,0,W,Hh)}finally{v.removeAttribute("src");v.load()}}
  Skel.draw(g,f,p=>[p.x*sc,p.y*sc],{near,frontal:!side,lw:Math.max(3,W/150),tar:col.tar,far:col.far,labels,font:Math.max(14,Math.round(W/40)),trunk:useVideo&&o.video?"#f2f2f0":"#3a3c40"});return c.toDataURL("image/jpeg",.85)};
 try{return await paint(true)}catch(e){try{return await paint(false)}catch(e2){return null}}}
function sumsOf(list){const o={};for(const v of list)if(V[v].res){const si=speedInfo(v);o[v]={...V[v].res.sum,speed:si?si.sp:NaN,stepLen:si?si.step:NaN}}return o}
/* Ansichten mit unbrauchbarer Erkennung zählen nicht fürs Ergebnis */
const badViews=()=>Object.keys(V).filter(v=>!V[v].demo&&V[v].res&&V[v].res.sum.unsure);
function sums(){const own=Object.keys(V).filter(v=>!V[v].demo&&V[v].res),bad=badViews();return sumsOf(own.length?own.filter(v=>!bad.includes(v)):Object.keys(V).filter(v=>V[v].demo&&V[v].res))}
async function reportData(){const S=sums(),out=[];for(const v of Object.keys(VN))if(S[v])out.push({view:v,sum:S[v],img:await snapshot(v)});
 return{client:st.client||"–",date:st.date,mode:st.mode,height:st.height,note:$("#note").value,extra:window.Plan?Plan.extra():"",findings:window.Plan?Plan.selected():[],views:out}}
$("#custRep").onclick=async()=>{if(!Object.keys(sums()).length){say("Noch keine Auswertung.",true);return}
 const w=window.open("","_blank");if(w)w.document.write('<p style="font:16px Arial;padding:24px">Bericht wird erstellt …</p>');say("Bericht wird erstellt …");
 try{const html=Report.single(await reportData());if(w){w.document.open();w.document.write(html);w.document.close();say("Kundenbericht geöffnet. Dort „Drucken / als PDF speichern“ antippen.")}else{Report.open(html,fname("html").replace("Langefit-","Langefit-Kundenbericht-"));say("Kundenbericht erstellt.")}}
 catch(e){if(w)w.close();say("Bericht konnte nicht erstellt werden: "+(e.message||e),true)}};
/* gespeichertes Video einer Ansicht bei Bedarf laden */
let gen=0;
function loadVid(view){const o=V[view],my=gen;if(!o.url||o.video)return Promise.resolve();if(o.loading)return o.loading;const url=o.url,v=makeVideo(url,true),same=()=>my==gen&&o.url===url&&!o.video;
 const drop=()=>{v.pause();v.removeAttribute("src");v.load()};
 return o.loading=waitVideo(v,45000).then(()=>{v.pause();if(!same()){drop();return}o.video=v;v.currentTime=view==st.view?st.t:0;o.loading=null;renderTabs()},()=>{drop();if(!same())return;o.loading=null;o.url="";say("Video „"+VN[view]+"“ konnte nicht geladen werden; das Skelett und die Werte sind trotzdem da.",true)})}
/* Schnittstelle für app.js */
const R1=x=>Math.round(x*10)/10,R3=x=>Math.round(x*1000)/1000,KEYS=["sh","hip","kn","an","he","to","el","wr"];
function packFrames(fr){return{v:1,keys:KEYS,frames:fr.map(f=>[R3(f.t),f.w,f.h,f.nose?R1(f.nose.x):null,f.nose?R1(f.nose.y):null,...["L","R"].flatMap(s=>KEYS.flatMap(k=>{const p=f[s][k];return[R1(p.x),R1(p.y),Math.round((p.v??1)*100)/100,Math.round((p.z??0)*1000)/1000]}))])}}
function unpackFrames(d){if(!d||!Array.isArray(d.frames))return[];const K=d.keys||KEYS;return d.frames.map(a=>{const f={t:a[0],w:a[1],h:a[2]};if(a[3]!=null)f.nose={x:a[3],y:a[4]};let i=5;for(const s of["L","R"]){f[s]={};for(const k of K){f[s][k]={x:a[i],y:a[i+1],v:a[i+2],z:a[i+3]};i+=4}}return f})}
/* Nummer der Berechnung: wird mitgespeichert, damit alte Termine einmalig nachgerechnet werden */
const CALC=2;
function cleanSum(v){return V[v].res?sumJson(V[v].res,+V[v].speed>0?+V[v].speed:null):null}
function sumJson(res,sp){const s=res.sum,o={calc:CALC,near:res.near,steps:res.steps.length,speed:sp,stepLen:sp&&s.cad>0?Math.round(sp/3.6*60/s.cad*100)/100:null};for(const k in s)o[k]=typeof s[k]=="number"?(Number.isFinite(s[k])?Math.round(s[k]*100)/100:null):s[k];return o}
window.Ana={VN,bv,f0,esc,
 demo(){window.Plan&&Plan.set(null);for(const k in V){if(V[k].video)V[k].video.pause();Object.assign(V[k],EMPTY,{frames:LF.synth(st.mode,bv(k)),demo:true})}st.view="sideR";st.t=0;st.client="Beispiel Läuferin";st.height=178;st.date=new Date();$("#hgt").value=178;$("#note").value="";recompute()},
 res:()=>vw().res,badViews,
 /* Bewegungsdaten einer Ansicht für die Körper-Figur (Zeit wie in res.ser) */
 body:v=>V[v].res?{res:V[v].res,at:t=>frameIn(V[v],t*slowK(v))}:null,now:()=>st.t/slowK(st.view),pause(){setPlay(false)},mode:()=>st.mode,view:()=>st.view,tab:()=>st.tab,setTab,setView,sums,isDemo:()=>Object.values(V).some(o=>o.demo),
 focus:()=>st.focus,clearFocus(){st.focus=null},
 warm(){getPose().catch(()=>{})},
 /* zur Ansicht wechseln und im Video zu dem Schritt springen, der dem angezeigten Wert am nächsten kommt */
 jump(view,key,side,val,stay){if(st.busy||!V[view]||!V[view].res)return;setView(view);const r=V[view].res,m={drop:"drop",valgus:"fppa",over:"over",trunk:"over",lean:"lean",kSt:"kSt",kSw:"kSt"}[key];
  const ss=r.steps.filter(x=>!side||bv(view)=="side"||x.side==side);if(!ss.length)return;const x=ss.reduce((a,b)=>Math.abs(b[m]-val)<Math.abs(a[m]-val)?b:a);let i=x.i;
  const qk={kSt:"knee",kSw:"knee"}[key]||m;if(m!="over"){const gi=r.segs[x.side].findIndex(g=>g[0]==x.i),g=r.segs[x.side][gi],nx=r.segs[x.side][gi+1],a=key=="kSw"&&g?g[1]:g&&g[0],b=key=="kSw"?nx?nx[0]:a:key=="kSt"&&g?Math.round((g[0]+g[1])/2):g&&g[1];if(g){i=a;for(let j=a;j<=b;j++)if(r.ser[j][x.side][qk]>r.ser[i][x.side][qk])i=j}}
  setPlay(false);st.focus=key;st.focusSide=side||r.near;st.focusVal=val;st.t=st.focusT=r.ser[i].t*slowK(view)+.004;if(vw().video)vw().video.currentTime=st.t;window.Result&&Result.render();
  const b=$("#stage").getBoundingClientRect();if(!stay&&(b.top<0||b.bottom>innerHeight))$("#sbox").scrollIntoView({block:"start",behavior:"smooth"})},snapshot,reportData,unpack:unpackFrames,
 open(o){gen++;for(const k in V){if(V[k].video){V[k].video.pause();if(V[k].video.src.startsWith("blob:"))URL.revokeObjectURL(V[k].video.src)}Object.assign(V[k],EMPTY,{frames:[]})}
  st.mode=o.mode||"run";st.client=o.client||"";st.height=o.height||178;st.date=o.date?new Date(o.date+"T12:00:00"):new Date();st.view=st.mode=="walk"?"back":"sideR";st.t=0;st.marks=[];st.lines=[];showClr();$("#hgt").value=st.height;$("#note").value=o.note||"";setBig(false);say("");window.Plan&&Plan.set(o.plan||null);st.focus=null;window.Result&&Result.reset();$("#toolbox").hidden=true;$("#tools").classList.remove("on");$("#tools").setAttribute("aria-expanded",false);setLineMode(false);setTab(o.tab||"ergebnis",true);recompute()},
 /* Werte und Skelett sofort zeigen; das Video kommt nach: erst die sichtbare Ansicht, danach die übrigen */
 addSaved(view,{frames,videoUrl,swap,slow,speed}){const o=V[view];Object.assign(o,EMPTY,{frames:unpackFrames(frames),swap:!!swap,slow:slow||1,speed:speed||null,saved:true,url:videoUrl||""});compute(view);renderAll()},
 async loadVideos(){const my=gen;await loadVid(st.view);for(const v in V){if(my!=gen)return;await loadVid(v)}},
 /* Kennwerte einer gespeicherten Aufnahme mit der aktuellen Berechnung neu bestimmen, ohne die Ansicht zu verändern */
 recalc(view,frames,{swap,slow,height,speed,mode}){const raw=unpackFrames(frames);if(!raw.length)return null;let sw=!!swap;const side=bv(view)=="side";if(side){const n=LF.nearLeg(raw);if(n&&n!=(view=="sideR"?"R":"L"))sw=!sw}
  const k=slow||1,res=LF.analyze(raw.map(f=>({...(sw?{...f,L:f.R,R:f.L}:f),t:f.t/k})),{height:height||178,mode,view:bv(view),near:side?(view=="sideR"?"R":"L"):null});return res?sumJson(res,+speed>0?+speed:null):null},
 CALC,
 firstWithData(){const k=["back","front","sideR","sideL"].find(k=>hasVid(V[k]));if(k&&k!=st.view)setView(k)},
 get(view){const o=V[view];return{frames:packFrames(o.frames),summary:cleanSum(view),swap:o.swap,slow:o.slow||1,height:st.height}},
 setSavedFlag(view){V[view].saved=true;renderTabs()},
 has(view){return hasVid(V[view])},
 busy(){return st.busy},
 /* Erkennungsmodell für Live-Feedback mitbenutzen, solange keine Video-Auswertung läuft */
 async livePose(cb){if(st.busy)throw new Error("Gerade läuft noch eine Video-Auswertung. Bitte kurz warten.");const p=await getPose();p.setOptions({modelComplexity:1,smoothLandmarks:true});poseCb=cb;return p},
 releasePose(cb){if(!cb||poseCb===cb)poseCb=null},
 setMode(m){setMode(m,true)},pack:packFrames,
 say,setBig,
 views:()=>Object.keys(V).filter(k=>hasVid(V[k]))};
recompute();
})();
/* Kundenbericht ein-/ausblenden (Schalter in config.js) */
(function(){if(((window.LANGEFIT_CONFIG||{}).kundenbericht)!==false)return;const q=s=>document.querySelector(s);
 for(const id of["#custRep","#cmpRep"]){const b=q(id);if(b)b.hidden=true}
 const adv=q("#adv"),hint=adv&&adv.previousElementSibling;if(hint&&hint.tagName=="P")hint.textContent="Vorschläge aus den Messwerten. Abwählen, was nicht passt.";
 const ex=q("#extra"),lb=ex&&ex.previousElementSibling;if(lb&&lb.tagName=="SPAN")lb.textContent="Eigene Übungen und Hinweise";
 const cr=q("#cmpRep"),ctl=cr&&cr.parentElement;if(ctl&&![...ctl.children].some(c=>!c.hidden&&c.id!="cmpMsg"))ctl.hidden=true})();
