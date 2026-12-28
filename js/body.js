/* Körper-Ansicht: die Person aus dem eigenen Video als Figur. Körperteile antippen zoomt heran und zeigt Ist und Ziel am Körper. */
(function(){
const $=s=>document.querySelector(s),A=window.Ana,f0=A.f0,esc=A.esc,cv=$("#body"),g=cv.getContext("2d"),D=Math.PI/180;
const C={near:"#de6e3a",far:"#f0a47f",ink:"#22262b",ok:"#2f9468",y:"#f3b61f",r:"#c8402b",n:"#b9b3ad",line:"#ffffff"};
const calm=matchMedia("(prefers-reduced-motion:reduce)");
let mode="run",S={},Z=[],open=null,item=null,loop=null,view=null,cam={x:0,y:0,s:1},camT=null,frozen=null,show="body",box=null;
try{show=localStorage.getItem("langefit-erg")||"body"}catch(e){}
const num=Number.isFinite,mx=(a,b)=>!num(a)&&!num(b)?null:!num(b)||a>=b?["R",a]:["L",b],SD={R:"rechts",L:"links"};
const OK={rumpf:"Der Oberkörper bleibt ruhig und im passenden Bereich.",becken:"Das Becken bleibt beim Stand auf einem Bein stabil.",knie:"Die Knie bleiben gut über den Füßen.",fuss:"Die Füße setzen günstig auf.",takt:"Schrittfolge und Seiten passen gut zusammen."};

/* ---------- Körperteile, Werte, Zustand ---------- */
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
function build(){const run=mode=="run",R=LF.ref(mode,"side"),F=LF.ref(mode,"front"),fv=S.back?"back":S.front?"front":null,fr=fv&&S[fv],sv=S.sideR?"sideR":S.sideL?"sideL":null,O=LF.overall(S),B=Object.fromEntries(Result.rows(mode,S).map(x=>[x.k,x]));
 const it=(k,t,v,u,d,r,lo,hi,vw,sd)=>({k,t,v,u,d,r,lo,hi,view:vw,sd,where:sd?SD[sd]:"",x:""});
 const two=(a,b)=>mx(S.sideR?S.sideR[a]:NaN,S.sideL?S.sideL[b||a]:NaN),kst=two("kSt"),nr=fr&&(run?null:mx(fr.nR,fr.nL)),find=window.Advice?Advice.findings(mode,S):[];
 const lean=fr&&it("lean","Seitliche Neigung",run?fr.lean:nr?nr[1]:NaN,"°",1,F.lean,0,run?12:14,fv,nr&&nr[0]);
 const ksw=S.sideR||S.sideL?(()=>{const a=[["R",S.sideR&&S.sideR.kSw],["L",S.sideL&&S.sideL.kSw]].filter(x=>num(x[1])).sort((p,q)=>p[1]-q[1])[0];return a&&it("kSw","Kniebeugung beim Vorschwingen",a[1],"°",0,[48,75],20,90,"side"+a[0],a[0])})():null;
 const gs=!run&&window.GaitSafety?GaitSafety.assess(S).items:[],gi=k=>{const m=gs.find(x=>x.k==k);return m&&m.s?{k,t:m.t,txt:m.v,st:m.s=="bad"?"r":m.s=="watch"?"y":"ok"}:null};
 const def=[
  {k:"rumpf",t:"Oberkörper",f:["trunkfwd","trunkup","lean"],i:run?[B.trunk,lean]:[lean,B.trunk]},
  {k:"becken",t:"Becken",f:["drop","osc"],i:[B.drop,num(O.osc)&&it("osc","Auf und Ab",O.osc,"cm",1,[null,R.osc[1]],0,run?16:9,sv||fv)]},
  {k:"knie",t:"Knie",f:["valgus","deep","stiff","swing"],i:[B.valgus,run?kst&&it("kSt","Einsinken im Knie",kst[1],"°",0,R.kSt,20,65,"side"+kst[0],kst[0]):ksw]},
  {k:"fuss",t:"Füße",f:["over","cross","shuffle"],i:run?[B.over,fr&&it("sw","Spurbreite",fr.sw,"cm",0,F.sw,-5,25,fv)]:[gi("lift"),gi("base")]},
  {k:"takt",t:run?"Rhythmus":"Sicherheit",f:["cad","asym","gait"],i:run?[B.cad,num(O.sym)&&it("sym","Unterschied rechts und links",O.sym,"%",0,LF.refFor("run","front","sym",fr||S[sv]),0,20,null)]:[gi("speed"),gi("cv"),gi("sym"),gi("cad")]}];
 Z=def.map(z=>{const items=z.i.filter(x=>x&&(x.txt||num(x.v))),fs=find.filter(f=>z.f.includes(f.id));for(const x of items)if(!x.txt){const c=LF.status(x.v,x.r);x.st=c=="hi"||c=="lo"?"y":"ok";x.rough=x.rough&&c!="hi"}
  /* Farbe folgt den Auffälligkeiten, die auch oben und bei den Übungen stehen */
  const st=!items.length?"n":fs.some(f=>f.id=="gait")?"r":fs.length||items.some(x=>x.st=="y"||x.st=="r")?"y":"ok",FM={trunk:["trunkfwd","trunkup"],lean:["lean"],drop:["drop"],osc:["osc"],valgus:["valgus"],kSt:["deep","stiff"],kSw:["swing"],over:["over"],sw:["cross"]};
  const lead=items.find(x=>fs[0]&&FM[x.k]&&FM[x.k].includes(fs[0].id))||items.find(x=>x.st!="ok")||items[0];return{...z,items,fs,st,lead}})}
const word={ok:"gut",y:"auffällig",r:"unsicher",n:"nicht gemessen"};
const sign={ok:'<path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',y:'<path d="M12 6.5v7M12 17.4v.1" fill="none" stroke="#22262b" stroke-width="2.8" stroke-linecap="round"/>',r:'<path d="M12 6.5v7M12 17.4v.1" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>',n:'<path d="M8 12h8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'};
const badge=s=>`<svg class="bdg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="${C[s]}"/>${sign[s]}</svg>`;

/* ---------- Bewegung ---------- */
function pickLoop(v){const b=A.body(v);if(!b)return null;const side=A.bv(v)=="side",sd=side?b.res.near||"R":"R",sg=b.res.segs[sd].filter(x=>x[0]>0);let a,e;if(sg.length>1){const m=(sg.length-1)>>1;a=b.res.ser[sg[m][0]].t;e=b.res.ser[sg[m+1][0]].t}else{a=b.res.ser[0].t;e=Math.min(b.res.ser.at(-1).t,a+.8)}
 const Lg=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<=24;i++){const f=b.at(a+(e-a)*i/24);if(!f)continue;for(const s of["L","R"])for(const k in f[s]){x0=Math.min(x0,f[s][k].x);x1=Math.max(x1,f[s][k].x);y1=Math.max(y1,f[s][k].y);y0=Math.min(y0,f[s][k].y)}Lg.push(Math.hypot(f.R.hip.x-f.R.kn.x,f.R.hip.y-f.R.kn.y)+Math.hypot(f.R.kn.x-f.R.an.x,f.R.kn.y-f.R.an.y))}
 if(!Lg.length)return null;Lg.sort((p,q)=>p-q);const L=Lg[Math.floor(Lg.length*.9)];return{v,side,near:side?sd:null,b,a,e,L,x0,x1,y0:y0-L*.42,y1,t0:performance.now(),dir:b.res.dir||1}}
let edge=0;
/* Kapsel mit unterschiedlich dicken Enden */
function cap(a,b,ra,rb,c){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,an=Math.atan2(dy,dx),q=Math.acos(Math.max(-1,Math.min(1,(ra-rb)/d)));g.fillStyle=c;g.beginPath();ra+=edge;rb+=edge;g.arc(a[0],a[1],ra,an+q,an-q+2*Math.PI);g.arc(b[0],b[1],rb,an-q,an+q);g.closePath();g.fill()}
function figure(f,P,u,l){const m=(p,q)=>({x:(p.x+q.x)/2,y:(p.y+q.y)/2}),pt=p=>P(p);
 const tw=l.side?.1:.082;const leg=(s,c)=>{const j=f[s];cap(pt(j.hip),pt(j.kn),u*tw,u*.062,c);cap(pt(j.kn),pt(j.an),u*.062,u*.038,c);
   if(l.side){const an=pt(j.an),he=pt(j.he),to=pt(j.to);cap(an,he,u*.04,u*.04,c);cap(he,to,u*.042,u*.03,c);cap(an,to,u*.036,u*.026,c)}else{const an=pt(j.an),to=pt(j.to),he=pt(j.he);cap(an,[(he[0]+to[0])/2,Math.max(he[1],to[1])],u*.042,u*.05,c)}};
 const arm=(s,c)=>{const j=f[s];if(!j.el||!j.wr)return;cap(pt(j.sh),pt(j.el),u*.056,u*.042,c);cap(pt(j.el),pt(j.wr),u*.042,u*.03,c);const w=pt(j.wr);g.beginPath();g.arc(w[0],w[1],u*.04,0,7);g.fill()};
 const sh=m(f.L.sh,f.R.sh),hp=m(f.L.hip,f.R.hip),n=l.side?l.near:"R",o=n=="R"?"L":"R",S1=pt(sh),H1=pt(hp),tx=S1[0]-H1[0],ty=S1[1]-H1[1],tl=Math.hypot(tx,ty)||1,ux=tx/tl,uy=ty/tl;
 const head=()=>{const fw=l.side?l.dir*u*.035:0,c=[S1[0]+ux*u*.215+fw,S1[1]+uy*u*.215];cap([S1[0]-ux*u*.02,S1[1]-uy*u*.02],[c[0]-fw*.4,c[1]],u*.062,u*.055,C.near);g.save();g.translate(c[0],c[1]-u*.015);g.rotate(Math.atan2(ux,-uy));g.beginPath();g.ellipse(0,0,u*.1,u*.122,0,0,7);g.fill();g.restore()};
 if(l.side){arm(o,C.far);leg(o,C.far);leg(n,C.near);cap([S1[0]-ux*u*.045,S1[1]-uy*u*.045],[H1[0],H1[1]],u*.125,u*.108,C.near);head();
   /* vorderer Arm mit heller Kante, damit er sich vom Rumpf löst */
   const j=f[n];if(j.el&&j.wr){for(const[a,b,ra,rb]of[[j.sh,j.el,.056,.042],[j.el,j.wr,.042,.032]])cap(pt(a),pt(b),u*(ra+.014),u*(rb+.014),"#fff1e8");arm(n,C.near)}}
 else{/* Standbein kräftig, freies Bein heller; helle Kante trennt beide */
   const st=f.L.an.y>f.R.an.y?"L":"R",fr=st=="L"?"R":"L";leg(fr,C.far);edge=u*.016;leg(st,"#fff1e8");edge=0;leg(st,C.near);g.fillStyle=C.near;g.strokeStyle=C.near;g.lineJoin="round";g.lineWidth=u*.11;const a=pt(f.L.sh),b=pt(f.R.sh),c=pt(f.R.hip),d=pt(f.L.hip),w=[(H1[0]*.62+S1[0]*.38),(H1[1]*.62+S1[1]*.38)],hw=Math.abs(c[0]-d[0])*.5+u*.01,k=b[0]>a[0]?1:-1;
   g.beginPath();g.moveTo(...a);g.lineTo(...b);g.quadraticCurveTo(w[0]+k*hw*1.05,w[1],c[0],c[1]);g.lineTo(...d);g.quadraticCurveTo(w[0]-k*hw*1.05,w[1],a[0],a[1]);g.closePath();g.fill();g.stroke();arm("L",C.near);arm("R",C.near);head()}}
const anchor=(k,f,l)=>{const n=l.near||"R",m=(p,q)=>({x:(p.x+q.x)/2,y:(p.y+q.y)/2}),z=Z.find(q=>q.k==k),sd=z&&z.lead&&z.lead.sd||n,q=l.side?n:sd;return k=="rumpf"?m(m(f.L.sh,f.R.sh),m(f.L.hip,f.R.hip)):k=="becken"?m(f.L.hip,f.R.hip):k=="knie"?f[q].kn:k=="fuss"?m(f[q].he,f[q].to):null};

/* ---------- Zeichnen ---------- */
function base(l,W,H){/* Figur links der Beschriftung, Füße auf der Bahn */
 const h=l.y1-l.y0,zl=W-(W<430?148:176),aw=zl+Math.max(0,zl-330)*.35,s=Math.min((H-64)/h,(aw-14)/Math.max(l.x1-l.x0+l.L*.25,1),(H-64)/(l.L*2.25));return{s,ox:aw/2-(l.x0+l.x1)/2*s,oy:H-40-l.y1*s}}
function draw(now){requestAnimationFrame(draw);if($("#scrSession").hidden||A.tab()!="ergebnis"||show!="body"||!loop)return;
 const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;if(cv.width!=Math.round(W*dpr)||cv.height!=Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);const l=loop,T=l.e-l.a,t=frozen!=null?frozen:calm.matches?l.a:l.a+((now-l.t0)/1000*.32)%T,f=l.b.at(t);if(!f)return;
 const B=base(l,W,H);if(camT){for(const k of["x","y","s"])cam[k]+=(camT[k]-cam[k])*(calm.matches?1:.14)}
 const P=p=>{const x=p.x*B.s+B.ox,y=p.y*B.s+B.oy;return[(x-cam.x)*cam.s+W/2,(y-cam.y)*cam.s+H/2]},u=l.L*B.s*cam.s,gy=P({x:0,y:l.y1})[1]+u*.045;
 /* Laufbahn */
 g.fillStyle="#fde0d0";g.fillRect(0,gy,W,H);g.fillStyle="#fff";for(const[o,h]of[[0,3],[13,2.5],[27,2]])g.fillRect(0,gy+o*cam.s,W,h);
 figure(f,P,u,l);
 if(open){if(item)overlay(f,P,u,l,W,H)}else marks(f,P,W,H)}
function marks(f,P,W,H){for(const z of Z){const b=$("#zl [data-z="+z.k+"]");if(!b)continue;const zl=$("#zl"),r=zl.offsetTop+b.offsetTop+b.offsetHeight/2,lx=zl.offsetLeft+b.offsetLeft-2;let a=anchor(z.k,f,loop),p=a?P(a):[W*.12,H-14];if(z.k=="takt"){p=[lx-26,r]}
  g.strokeStyle=C.ink;g.globalAlpha=.45;g.lineWidth=1.5;g.lineJoin="round";if(z.k!="takt"){g.beginPath();g.moveTo(p[0],p[1]);const mxx=lx-16;g.lineTo(mxx,r);g.lineTo(lx,r);g.stroke()}g.globalAlpha=1;
  if(z.k!="takt"){g.fillStyle="#fff";g.beginPath();g.arc(p[0],p[1],11,0,7);g.fill();g.fillStyle=C[z.st];g.beginPath();g.arc(p[0],p[1],7.5,0,7);g.fill()}z.p=p}}
/* Ist und Ziel am Körper */
function overlay(f,P,u,l,W,H){const m=(p,q)=>({x:(p.x+q.x)/2,y:(p.y+q.y)/2}),hp=m(f.L.hip,f.R.hip),sh=m(f.L.sh,f.R.sh),x=item;
 const line=(a,b,c,w,d)=>{g.setLineDash(d||[]);g.lineCap="round";g.strokeStyle="#fff";g.lineWidth=w+4;g.beginPath();g.moveTo(...a);g.lineTo(...b);if(!d)g.stroke();g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.setLineDash([])};
 const wedge=(c,r,a0,a1)=>{g.fillStyle="rgba(212,244,226,.86)";g.beginPath();g.moveTo(...c);g.arc(c[0],c[1],r,Math.min(a0,a1),Math.max(a0,a1));g.closePath();g.fill();g.strokeStyle=C.ok;g.lineWidth=2.5;g.stroke()};
 const tag=(t,px,py)=>{g.font="700 22px 'Barlow Condensed',sans-serif";const w=g.measureText(t).width+22;px=Math.max(8,Math.min(W-w-8,px));py=Math.max(20,Math.min(H-20,py));g.fillStyle=C.ink;g.beginPath();g.roundRect(px,py-17,w,34,8);g.fill();g.fillStyle="#fff";g.textAlign="left";g.textBaseline="middle";g.fillText(t,px+11,py+1);g.textBaseline="alphabetic"};
 const val=f0(x.v,x.d)+(x.u=="°"?"°":" "+(x.u||"")),dot=p=>{g.fillStyle="#fff";g.beginPath();g.arc(p[0],p[1],7,0,7);g.fill();g.fillStyle=C.ink;g.beginPath();g.arc(p[0],p[1],4,0,7);g.fill()};
 if(x.k=="trunk"){const h=P(hp),s=P(sh),r=Math.hypot(s[0]-h[0],s[1]-h[1])*1.12,up=-Math.PI/2,d=l.dir;wedge(h,r,up+d*(x.r[0]||0)*D,up+d*x.r[1]*D);line(h,[h[0],h[1]-r*1.04],C.ink,2,[4,7]);line(h,s,C.ink,5);dot(h);dot(s);tag(val,s[0]+(d>0?26:-86),s[1]-14)}
 else if(x.k=="lean"){const h=P(hp),s=P(sh),r=Math.hypot(s[0]-h[0],s[1]-h[1])*1.12,up=-Math.PI/2;wedge(h,r,up-x.r[1]*D,up+x.r[1]*D);line(h,s,C.ink,5);dot(h);dot(s);tag(val,s[0]+24,s[1]-12)}
 else if(x.k=="drop"){const a=P(f.L.hip),b=P(f.R.hip),q=x.sd=="L"?a:b,o=x.sd=="L"?b:a,dx=o[0]-q[0],dy=o[1]-q[1],n=Math.sign(dx)||1,len=Math.max(Math.abs(dx)*1.75,u*.4),k=dy/(Math.abs(dx)||1);const c0=n>0?0:Math.PI;wedge(q,len,c0-x.r[1]*D,c0+x.r[1]*D);line(q,[q[0]+n*len*1.08,q[1]],C.ink,2,[4,7]);line(q,[q[0]+n*len,q[1]+k*len],C.ink,5);dot(q);dot([o[0],o[1]]);tag(val,q[0]+n*len+(n>0?10:-76),q[1]+k*len+26)}
 else if(x.k=="valgus"){const j=f[x.sd||"R"],h=P(j.hip),k=P(j.kn),a=P(j.an);g.lineCap="round";for(const[cc,ww]of[[C.ok,u*.075+5],["#d4f4e2",u*.075]]){g.strokeStyle=cc;g.lineWidth=ww;g.beginPath();g.moveTo(...h);g.lineTo(...a);g.stroke()}line(h,k,C.ink,5);line(k,a,C.ink,5);dot(h);dot(k);dot(a);const md=P(hp)[0];tag(val+(x.v>0?" innen":" außen"),k[0]+(k[0]>md?22:-128),k[1])}
 else if(x.k=="over"){const n=l.near||"R",h=P(hp),j=P(f[n].he),y=j[1]+u*.05,cm=l.b.res.ppm*(u/l.L)/100;g.fillStyle="#bfe9d2";g.strokeStyle=C.ok;g.lineWidth=2.5;const z0=h[0],z1=h[0]+l.dir*x.r[1]*cm;g.beginPath();g.roundRect(Math.min(z0,z1),y-10,Math.abs(z1-z0),20,6);g.fill();g.stroke();line(h,[h[0],y+9],C.ink,2,[4,7]);const e=[h[0]+l.dir*x.v*cm,y];line([h[0],y],e,C.ink,5);dot(e);tag((x.rough?"≈ ":"")+val,(h[0]+e[0])/2-28,y+34)}
 else if(x.k=="kSt"||x.k=="kSw"){const j=f[l.near||"R"],h=P(j.hip),k=P(j.kn),a=P(j.an),an=Math.atan2(k[1]-h[1],k[0]-h[0]);line(k,[k[0]+Math.cos(an)*u*.42,k[1]+Math.sin(an)*u*.42],C.ink,2,[4,7]);line(h,k,C.ink,5);line(k,a,C.ink,5);dot(k);tag(val,k[0]+(l.dir>0?26:-86),k[1]-10)}}

/* ---------- Bedienung ---------- */
function labels(){$("#zl").innerHTML=Z.map(z=>`<button data-z="${z.k}" ${z.items.length?"":"data-none"}>${badge(z.st)}<span><b>${z.t}</b><small>${z.st=="y"&&!z.fs.length?"beobachten":word[z.st]}</small></span></button>`).join("")}
function setLoop(v){view=v;loop=v?pickLoop(v):null}
function whole(){open=null;item=null;frozen=null;camT={x:cv.clientWidth/2,y:cv.clientHeight/2,s:1};setLoop(home());$("#zd").hidden=true;$("#zBack").hidden=true;$("#zl").hidden=false;$("#fazit").hidden=false;$("#bodyW").classList.remove("in")}
const home=()=>["sideR","sideL","back","front"].find(v=>S[v]&&!S[v].unsure)||Object.keys(S)[0]||null;
function text(x){return x.txt?`<div class="gi">${badge(x.st)}<span><b>${esc(x.t)}</b><small>${esc(x.txt)}</small></span></div>`:Result.row({...x,x:""}).replace('<button class="key','<button class="key zk').replace(/data-k="[^"]*"/,`data-i="${x.k}"`)}
function openZone(k,ik){const z=Z.find(q=>q.k==k);if(!z)return;if(!z.items.length){const need=k=="becken"||k=="knie"?"back":"sideR";A.setView(need);A.setTab("aufnahme");return}
 open=k;item=z.items.find(x=>x.k==ik)||z.lead;const it=item;
 if(it.view&&A.body(it.view)){const key={trunk:"trunk",lean:"lean",drop:"drop",valgus:"valgus",over:"over",kSt:"kSt",kSw:"kSw"}[it.k];if(key){A.jump(it.view,key,A.bv(it.view)=="side"?null:it.sd,it.v,true);frozen=A.now()}else frozen=null;if(view!=it.view)setLoop(it.view)}else frozen=null;
 $("#zl").hidden=true;$("#zBack").hidden=false;$("#fazit").hidden=true;$("#bodyW").classList.add("in");
 const f=z.fs[0],ex=window.Plan?[...new Map(Plan.selected().filter(q=>z.f.includes(q.id)).flatMap(q=>q.exercises).map(e=>[e.t,e])).values()].slice(0,3):[];
 $("#zd").innerHTML=`<h2>${badge(z.st)}${esc(f?f.t:z.t)}</h2><p>${esc(f?f.w:OK[k])}</p>${z.items.map(text).join("")}${ex.length?`<h3>Das hilft</h3><ul class="zex">${ex.map(e=>`<li><b>${esc(e.t)}</b><span>${esc(e.d)}</span></li>`).join("")}</ul>`:""}`;$("#zd").hidden=false;
 for(const b of document.querySelectorAll("#zd .zk"))b.classList.toggle("on",b.dataset.i==it.k);
 requestAnimationFrame(()=>aim(z.k))}
function aim(k){if(!loop)return;const W=cv.clientWidth,H=cv.clientHeight,B=base(loop,W,H),f=loop.b.at(frozen!=null?frozen:loop.a);if(!f)return;const p=q=>[q.x*B.s+B.ox,q.y*B.s+B.oy],n=loop.near||"R",u=loop.L*B.s;
 const m=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),sd=item&&item.sd||n,q=loop.side?n:sd,hp=m(f.L.hip,f.R.hip),sh=m(f.L.sh,f.R.sh);
 const T={rumpf:[m(hp,sh),1.02],becken:[hp,.72],knie:[item&&item.k=="valgus"?m(f[q].hip,f[q].an):f[q].kn,1.12],fuss:[item&&item.k=="over"?m(m(hp,f[q].he),f[q].he):m(f[q].he,f[q].an),item&&item.k=="over"?.78:.8]}[k];
 if(!T||!item||item.txt){camT={x:W/2-(k=="takt"?0:0),y:H/2,s:1};if(!frozen){const c=p(hp);camT={x:c[0],y:H/2,s:1}}return}
 const c=p(T[0]);camT={x:c[0],y:c[1],s:Math.max(1,Math.min(3.4,H/(u*T[1])))}}
$("#zl").addEventListener("click",e=>{const b=e.target.closest("button");if(b)openZone(b.dataset.z)});
$("#zd").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b)openZone(open,b.dataset.i)});
$("#zBack").onclick=()=>{A.clearFocus();whole();Result.render()};
cv.addEventListener("click",e=>{if(open)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=46;for(const z of Z)if(z.p){const d=Math.hypot(z.p[0]-x,z.p[1]-y);if(d<bd){bd=d;best=z}}if(best)openZone(best.k)});
function setShow(m){show=m;try{localStorage.setItem("langefit-erg",m)}catch(e){}apply()}
function apply(){const has=Object.keys(S).length>0,b=show=="body";$("#mBody").setAttribute("aria-pressed",b);$("#mKeys").setAttribute("aria-pressed",!b);$("#bodyW").hidden=!b||!has;$("#keysW").hidden=b||!has;if(!b){$("#zd").hidden=true;$("#fazit").hidden=false}document.querySelector(".erg .seg").hidden=!has}
$("#mBody").onclick=()=>{whole();setShow("body")};$("#mKeys").onclick=()=>{whole();setShow("keys")};
let sig="";
window.Body={sync(m,s){const n=m+JSON.stringify(Object.entries(s).map(([k,v])=>[k,v.cad,v.kIC,v.fppa,v.osc,v.speed]))+(window.Plan?Plan.selected().length:0)+A.tab();mode=m;S=s;apply();if(n==sig)return;sig=n;build();labels();whole();cam={x:cv.clientWidth/2,y:cv.clientHeight/2,s:1}},reset(){sig=""},open:openZone};
new ResizeObserver(()=>{if(open)aim(open);else{camT={x:cv.clientWidth/2,y:cv.clientHeight/2,s:1};cam={...camT}}}).observe(cv);
requestAnimationFrame(draw);Result.render();
})();
