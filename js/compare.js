/* Vorher-nachher-Vergleich zweier Termine: Videos synchron ab dem ersten Fußaufsatz, Werte mit Veränderung, Kurven übereinander, Vergleichsbericht */
(function(){
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f0=(v,d=0)=>Number.isFinite(v)?v.toLocaleString("de-DE",{maximumFractionDigits:d,minimumFractionDigits:d}):"–";
const VN={sideR:"Seite rechts",sideL:"Seite links",front:"Vorne",back:"Hinten"},bv=v=>String(v).startsWith("side")?"side":v;
let C=null,view=null,playing=true,speed=.25,tau=0,last=performance.now();
const cvA=$("#cmpA"),cvB=$("#cmpB");
function prep(d,v,mode){if(!d)return null;const raw=d.frames||[];if(raw.length<20)return null;let sw=!!d.swap;
 if(bv(v)=="side"){const n=LF.nearLeg(raw);if(n&&n!=(v=="sideR"?"R":"L"))sw=!sw}const k=d.slow||1;
 const disp=raw.map(f=>sw?{...f,L:f.R,R:f.L}:f),res=LF.analyze(disp.map(f=>({...f,t:f.t/k})),{height:d.height||178,mode,view:bv(v),near:bv(v)=="side"?(v=="sideR"?"R":"L"):null});
 const sp=+d.speed>0?+d.speed:NaN,step=res&&Number.isFinite(sp)?sp/3.6*60/res.sum.cad:NaN;
 let ic=0;if(res){const s=res.steps.find(x=>Number.isFinite(x.ct))||res.steps[0];if(s)ic=disp[s.i].t}
 return{d,disp,res,sum:res?{...res.sum,speed:sp,stepLen:step}:null,ic,video:null}}
function mkVideo(url){if(!url)return null;const v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.crossOrigin="anonymous";v.src=url;v.play().catch(()=>{});v.addEventListener("loadeddata",()=>v.pause(),{once:true});return v}
/* data: {client,mode,A:{date,height,note,plan,views:{v:{frames,url,swap,slow,speed,height}}},B:{…}} */
function open(data){close();C={client:data.client,mode:data.mode,A:data.A,B:data.B,v:{}};
 for(const v in VN){const a=prep(data.A.views[v],v,data.mode),b=prep(data.B.views[v],v,data.mode);if(a&&b){a.video=mkVideo(data.A.views[v].url);b.video=mkVideo(data.B.views[v].url);C.v[v]={a,b}}}
 const avail=Object.keys(C.v);view=avail[0]||null;
 $("#cmpCapA").textContent="Vorher · "+fmt(data.A.date);$("#cmpCapB").textContent="Nachher · "+fmt(data.B.date);
 for(const v in VN){const b=$("#c-"+v);b.disabled=!C.v[v];b.querySelector("small").textContent=C.v[v]?"in beiden Terminen":"fehlt in einem Termin"}
 $("#cmpEmpty").hidden=!!avail.length;$("#cmpBody").hidden=!avail.length;setView(view)}
function close(){if(C)for(const v in C.v)for(const s of["a","b"]){const x=C.v[v][s];if(x.video){x.video.pause();x.video.removeAttribute("src");x.video.load()}}C=null}
const fmt=d=>new Date(d+"T12:00:00").toLocaleDateString("de-DE",{day:"numeric",month:"short",year:"numeric"});
function setView(v){if(!C)return;if(view&&C.v[view])for(const s of["a","b"])C.v[view][s].video&&C.v[view][s].video.pause();view=v;
 for(const k in VN)$("#c-"+k).setAttribute("aria-selected",k==v);tau=0;seekBoth();renderTable();drawChart()}
function cur(){return C&&view?C.v[view]:null}
function span(){const c=cur();if(!c)return 1;const end=x=>{const fr=x.disp,last=fr[fr.length-1].t;return(x.video&&x.video.duration?Math.min(x.video.duration,last):last)-x.ic};return Math.max(.2,Math.min(end(c.a),end(c.b)))}
function seekBoth(){const c=cur();if(!c)return;for(const x of[c.a,c.b])if(x.video&&x.video.readyState>=1){try{x.video.currentTime=x.ic+tau}catch(e){}}}
function frameAt(x,t){const fr=x.disp;let lo=0,hi=fr.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(fr[m].t<=t+.0015)lo=m;else hi=m-1}return Math.abs(fr[lo].t-t)<.25?{f:fr[lo],i:lo}:null}
function paint(cv,x){const dpr=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W)return;if(cv.width!=Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle="#f6f0ea";g.fillRect(0,0,W,H);const f0r=x.disp[0],w=x.video&&x.video.videoWidth||f0r.w,h=x.video&&x.video.videoHeight||f0r.h,F=Skel.fitBox(W,H,w,h);
 if(x.video&&x.video.readyState>=2)g.drawImage(x.video,F.ox,F.oy,w*F.s,h*F.s);
 const t=x.video?x.video.currentTime:x.ic+tau,hit=frameAt(x,t);if(!hit)return;const side=bv(view)=="side",near=side&&x.res&&x.res.near||null,k=x.res&&x.res.ser[hit.i];
 const labels=k?(side?[{at:hit.f[near||"R"].kn,t:f0(k[near||"R"].knee)+"°",dx:12,dy:-8}]:["L","R"].map(sd=>({at:hit.f[sd].kn,t:f0(k[sd].fppa)+"°",dx:hit.f[sd].kn.x<(hit.f.L.hip.x+hit.f.R.hip.x)/2?-12:12,dy:5,align:hit.f[sd].kn.x<(hit.f.L.hip.x+hit.f.R.hip.x)/2?"right":"left"}))):[];
 const cs=getComputedStyle(document.documentElement);Skel.draw(g,hit.f,p=>[F.ox+p.x*F.s,F.oy+p.y*F.s],{near,frontal:!side,lw:Math.max(3,Math.min(8,W/110)),tar:cs.getPropertyValue("--tar").trim()||"#de6e3a",far:cs.getPropertyValue("--far").trim()||"#9aa3ae",labels,trunk:x.video&&x.video.readyState>=2?"#f2f2f0":"#3a3c40"})}
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;const c=cur();
 if(c&&!$("#scrCompare").hidden){const sp=span();
  if(playing){tau+=dt*speed;if(tau>sp){tau=0;seekBoth()}for(const x of[c.a,c.b])if(x.video){x.video.playbackRate=speed;if(x.video.paused&&x.video.readyState>=2)x.video.play().catch(()=>{});const want=x.ic+tau;if(Math.abs(x.video.currentTime-want)>.25)x.video.currentTime=want}}
  else for(const x of[c.a,c.b])x.video&&!x.video.paused&&x.video.pause();
  if(document.activeElement!==$("#cmpScrub"))$("#cmpScrub").value=Math.round(tau/sp*1000);paint(cvA,c.a);paint(cvB,c.b)}
 else if(c)for(const x of[c.a,c.b])x.video&&!x.video.paused&&x.video.pause();
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
const setPlay=p=>{playing=p;$("#cmpPlay").textContent=p?"Pause":"Abspielen"};
$("#cmpPlay").onclick=()=>setPlay(!playing);
$("#cmpScrub").oninput=e=>{setPlay(false);tau=e.target.value/1000*span();seekBoth()};
$("#cmpSpeed").onchange=e=>{speed=+e.target.value};
const cstep=d=>{if(!cur())return;setPlay(false);tau=Math.max(0,Math.min(span(),tau+d/30));seekBoth()};
$("#cmpPrev").onclick=()=>cstep(-1);$("#cmpNext").onclick=()=>cstep(1);
for(const v in VN)$("#c-"+v).onclick=()=>{if(C&&C.v[v])setView(v)};
/* Tabelle */
const ROWS_SIDE=[["speed","Tempo","km/h",1,null],["stepLen","Schrittlänge","m",2,null],["cad","Kadenz","Schritte/min",0,"cad"],["ct","Bodenkontaktzeit","ms",0,"ct"],["kIC","Kniebeugung beim Aufsatz","°",0,"kIC"],["kSt","Kniebeugung max. Stütz","°",0,"kSt"],["over","Ferse vor Hüfte","cm",0,"over"],["shank","Unterschenkelwinkel","°",1,"shank"],["trunk","Rumpfvorlage","°",1,"trunk"],["osc","Vertikale Oszillation","cm",1,"osc"]];
const ROWS_FRONT=[["speed","Tempo","km/h",1,null],["cad","Kadenz","Schritte/min",0,"cad"],["aR","Knie nach innen rechts","°",1,"fppa"],["aL","Knie nach innen links","°",1,"fppa"],["dR","Becken (Stand rechts)","°",1,"drop"],["dL","Becken (Stand links)","°",1,"drop"],["lean","Rumpf seitlich","°",1,"lean"],["sw","Spurbreite","cm",0,"sw"],["osc","Vertikale Oszillation","cm",1,"osc"]];
/* kleinere Unterschiede liegen im Bereich der Messunschärfe */
const TOL={cad:2,ct:12,kIC:2,kSt:2,over:2,shank:2,trunk:1,osc:.5,aR:1.5,aL:1.5,dR:1,dL:1,lean:1,sw:1.5};
const dist=(v,r)=>!r||!Number.isFinite(v)?NaN:r[0]!=null&&v<r[0]?r[0]-v:r[1]!=null&&v>r[1]?v-r[1]:0;
function renderTable(){const c=cur();if(!c){$("#cmpRows").innerHTML="";return}const R=LF.ref(C.mode,view),rows=bv(view)=="side"?ROWS_SIDE:ROWS_FRONT;
 $("#cmpRows").innerHTML=rows.filter(r=>Number.isFinite(c.a.sum[r[0]])||Number.isFinite(c.b.sum[r[0]])).map(([k,l,u,d,rk])=>{const a=c.a.sum[k],b=c.b.sum[k],r=rk?R[rk]:null,da=dist(a,r),db=dist(b,r);
  let cls="",txt="";if(Number.isFinite(da)&&Number.isFinite(db)){const tol=(TOL[k]||0)*(LF.rough(k,c.a.sum)||LF.rough(k,c.b.sum)?2:1);if(Math.abs(b-a)<tol)txt="kaum verändert";else if(db<da-1e-9){cls="ok";txt="besser"}else if(db>da+1e-9){cls="hi";txt="schlechter"}else txt=db==0?"im Bereich":"gleich"}
  const dl=Number.isFinite(a)&&Number.isFinite(b)?(b-a>=0?"+":"−")+f0(Math.abs(b-a),d):"–";
  return`<tr><td>${l}</td><td>${f0(a,d)}</td><td>${f0(b,d)}</td><td>${dl} ${Number.isFinite(a)&&Number.isFinite(b)?u:""}</td><td class="chip ${cls}" style="text-align:left">${txt}</td></tr>`}).join("")}
/* Kurven übereinander */
const ksvg=$("#cmpK");
function drawChart(){const c=cur(),W=ksvg.clientWidth,H=ksvg.clientHeight;if(!W)return;if(!c||!c.a.res||!c.b.res){ksvg.innerHTML="";return}
 const side=bv(view)=="side",lo=side?0:-10,hi=side?(C.mode=="run"?120:80):(C.mode=="run"?25:20),st=side?20:5,m={l:44,r:W<520?60:92,t:12,b:36},X=q=>m.l+q/100*(W-m.l-m.r),Y=v=>H-m.b-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo)*(H-m.t-m.b);
 const path=a=>a.map((v,q)=>(q?"L":"M")+X(q).toFixed(1)+" "+Y(v).toFixed(1)).join("");let o="";
 for(let v=lo;v<=hi;v+=st)o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l-8}" y="${Y(v)+5}" text-anchor="end">${v}°</text>`;
 for(const q of(W<520?[0,50,100]:[0,25,50,75,100]))o+=`<text x="${X(q)}" y="${H-m.b+22}" text-anchor="middle">${q} %</text>`;
 const sides=side?[c.b.res.near||"R"]:["R","L"],lab=[];
 for(const sd of sides){const col=sd=="R"?"var(--tar)":"var(--far)";const ma=c.a.res.mean[sd],mb=c.b.res.mean[sd];
  if(ma){o+=`<path d="${path(ma)}" fill="none" stroke="${col}" stroke-width="2.4" stroke-dasharray="6 5" opacity=".75"/>`;lab.push([Y(ma[100]),"vorher"+(side?"":" "+sd),col])}
  if(mb){o+=`<path d="${path(mb)}" fill="none" stroke="${col}" stroke-width="3.4"/>`;lab.push([Y(mb[100]),"nachher"+(side?"":" "+sd),col])}}
 lab.sort((p,q)=>p[0]-q[0]);for(let i=1;i<lab.length;i++)if(lab[i][0]-lab[i-1][0]<15)lab[i][0]=lab[i-1][0]+15;
 for(const[y,t,col]of lab)o+=`<text x="${W-m.r+6}" y="${y+5}" style="fill:${col};font-weight:600">${t}</text>`;
 ksvg.innerHTML=o;$("#cmpKT").textContent=side?"Kniebeugung über den Schrittzyklus":"Knie nach innen über den Schrittzyklus (R/L)"}
const kro=new ResizeObserver(drawChart);kro.observe(ksvg);
/* Vergleichsbericht */
async function snap(x,v){const side=bv(v)=="side",r=x.res;if(!r)return null;let i=0,ks="R";
 if(side){const s=r.steps.find(q=>Number.isFinite(q.ct))||r.steps[0];i=s?s.i:0}else{let best=-1e9;for(const sd of["L","R"])for(const[a,b]of r.segs[sd])for(let j=a;j<=b;j++){const q=r.ser[j][sd].fppa;if(q>best){best=q;i=j;ks=sd}}}
 const f=x.disp[i],k=r.ser[i],near=side&&r.near||null,sc=Math.min(1,820/Math.max(f.w,f.h)),W=Math.round(f.w*sc),H=Math.round(f.h*sc),cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");
 const labels=side?[{at:f[near||"R"].kn,t:f0(k[near||"R"].knee)+"°",dx:12,dy:-8}]:[ks].map(sd=>({at:f[sd].kn,t:"Knie "+(sd=="R"?"rechts":"links")+" "+f0(k[sd].fppa)+"°",dx:f[sd].kn.x<(f.L.hip.x+f.R.hip.x)/2?-12:12,dy:5,align:f[sd].kn.x<(f.L.hip.x+f.R.hip.x)/2?"right":"left"}));
 const draw=async vid=>{g.fillStyle="#f6f0ea";g.fillRect(0,0,W,H);if(vid&&x.video){const v=mkVideo(x.video.src);try{await new Promise((ok,no)=>{if(v.readyState>=2)ok();v.addEventListener("loadeddata",ok,{once:true});v.onerror=no;setTimeout(()=>no(new Error("timeout")),15000)});v.pause();await new Promise(ok=>{v.addEventListener("seeked",ok,{once:true});v.currentTime=f.t;setTimeout(ok,3000)});g.drawImage(v,0,0,W,H)}finally{v.removeAttribute("src");v.load()}}
  Skel.draw(g,f,p=>[p.x*sc,p.y*sc],{near,frontal:!side,lw:Math.max(3,W/150),tar:"#de6e3a",far:"#9aa3ae",labels,font:Math.max(14,Math.round(W/40)),trunk:vid&&x.video?"#f2f2f0":"#3a3c40"});return cv.toDataURL("image/jpeg",.85)};
 try{return await draw(true)}catch(e){try{return await draw(false)}catch(e2){return null}}}
$("#cmpRep").onclick=async()=>{if(!C||!Object.keys(C.v).length)return;const w=window.open("","_blank");if(w)w.document.write('<p style="font:16px Arial;padding:24px">Vergleichsbericht wird erstellt …</p>');$("#cmpMsg").textContent="Bericht wird erstellt …";
 try{const views=[];for(const v in VN){const c=C.v[v];if(!c)continue;views.push({view:v,sumA:c.a.sum,sumB:c.b.sum,imgA:await snap(c.a,v),imgB:await snap(c.b,v)})}
  const sumsB={};for(const v in C.v)sumsB[v]=C.v[v].b.sum;const plan=C.B.plan||{},off=plan.off||[],exOff=plan.exOff||[];
  const findings=Advice.findings(C.mode,sumsB).filter(f=>!off.includes(f.id)).map(f=>({...f,exercises:f.ex.filter(x=>!exOff.includes(f.id+":"+x)).map(x=>Advice.EX[x]).filter(Boolean)}));
  const html=Report.compare({client:C.client,mode:C.mode,dateA:new Date(C.A.date+"T12:00:00"),dateB:new Date(C.B.date+"T12:00:00"),views,findings,extra:plan.extra||"",note:C.B.note||""});
  if(w){w.document.open();w.document.write(html);w.document.close()}else Report.open(html,"Langefit-Fortschritt.html");$("#cmpMsg").textContent="Vergleichsbericht geöffnet."}
 catch(e){if(w)w.close();$("#cmpMsg").textContent="Bericht konnte nicht erstellt werden: "+(e.message||e)}};
window.Cmp={open,close};
})();
