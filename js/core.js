/* Analyse-Kern: Schritt-Erkennung, Winkel und Kennwerte aus Körperpunkten */
var LF=(()=>{
const D=180/Math.PI;
const kf=(a,p)=>{p=((p%1)+1)%1;for(let i=0;i<a.length-1;i++){if(p<=a[i+1][0]){const u=(p-a[i][0])/(a[i+1][0]-a[i][0]),s=(1-Math.cos(Math.PI*u))/2;return a[i][1]+(a[i+1][1]-a[i][1])*s}}return a[a.length-1][1]};
const MODES={
 run:{T:.70,lean:7,stc:.35,
  th:[[0,22],[.15,5],[.35,-16],[.5,-5],[.7,22],[.88,28],[1,22]],
  kn:[[0,18],[.15,42],[.35,24],[.5,90],[.62,105],[.8,72],[.93,26],[1,18]],
  ft:[[0,10],[.07,0],[.25,-2],[.35,-35],[.55,-20],[.85,5],[1,10]]},
 walk:{T:1.08,lean:3,stc:.62,
  th:[[0,20],[.5,-12],[.62,-10],[.85,22],[1,20]],
  kn:[[0,4],[.15,18],[.4,6],[.62,42],[.72,64],[.86,26],[.95,6],[1,4]],
  ft:[[0,18],[.12,0],[.45,0],[.62,-30],[.75,-10],[.9,8],[1,18]]}};
function synth(mode,view){
 const m=MODES[mode],S=300,X=480,fps=50,dur=8,fr=[];let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return(seed/2147483647-.5)*2};
 const P=(x,y)=>({x:x+rnd()*.8,y:y+rnd()*.8});
 const hy=[],G=640;
 for(let i=0;i<dur*fps;i++){
  const t=i/fps,p=t/m.T,hip={x:X,y:0},f={t,w:1000,h:700,q:{R:p,L:p+.5}};let low=null;
  for(const [sd,off] of [["R",0],["L",.5]]){
   const q=p+off,th=kf(m.th,q)/D,kn=kf(m.kn,q)/D,fa=kf(m.ft,q)/D,sa=th-kn;
   const k={x:hip.x+.43*S*Math.sin(th),y:hip.y+.43*S*Math.cos(th)},a={x:k.x+.43*S*Math.sin(sa),y:k.y+.43*S*Math.cos(sa)};
   const he={x:a.x-.05*S*Math.cos(fa),y:a.y+.07*S},to={x:he.x+.22*S*Math.cos(fa),y:he.y-.22*S*Math.sin(fa)};
   if((((q%1)+1)%1)<m.stc)low=Math.max(low??-1e9,he.y,to.y);
   const l=m.lean/D,sh={x:hip.x+.52*S*Math.sin(l),y:hip.y-.52*S*Math.cos(l)},ua=-th*.9,el={x:sh.x+.29*S*Math.sin(ua),y:sh.y+.29*S*Math.cos(ua)},fa2=ua+(mode=="run"?95:25)/D;
   f[sd]={sh,hip:{...hip},kn:k,an:a,he,to,el,wr:{x:el.x+.26*S*Math.sin(fa2),y:el.y+.26*S*Math.cos(fa2)}};
   if(sd=="R")f.nose={x:sh.x+.2*S*Math.sin(l+.35),y:sh.y-.2*S*Math.cos(l+.35)*1.1};
  }
  hy.push(low==null?NaN:G-low);fr.push(f);
 }
 for(let i=0;i<hy.length;i++)if(isNaN(hy[i])){let a=i-1,b=i;while(b<hy.length&&isNaN(hy[b]))b++;const ya=a>=0?hy[a]:hy[b],yb=b<hy.length?hy[b]:ya,L=b-a,hb=9.81*((L)/fps)**2/8*S;for(let j=i;j<b;j++){const u=(j-a)/L;hy[j]=ya+(yb-ya)*u-4*hb*u*(1-u)}i=b}
 if(view&&view!="side"){
  const run=mode=="run",mq=run?.15:.25,w=run?.09:.16,sg=view=="front"?-1:1,X2=500;
  const bump=q=>{q=((q%1)+1)%1;return q<m.stc?Math.exp(-(((q-mq)/w)**2)):0};
  const valg={R:run?.03:.02,L:run?.048:.03},drop=(run?5:3)/D,sw=run?.035:.05;
  return fr.map((f,i)=>{const g={t:f.t,w:1000,h:700},bR=bump(f.q.R),bL=bump(f.q.L),ln=.52*Math.sin(2.5/D)*(bR-bL),ux=u=>X2+sg*u*S,y=v=>v+hy[i];
   for(const s of["L","R"]){const o=s=="R"?1:-1,b=s=="R"?bR:bL,bo=s=="R"?bL:bR,j=f[s],dy=.18*S*Math.sin(drop)*bo,kb=(.09+sw)/2+.006-valg[s]*b;
    g[s]={hip:P(ux(o*.09),y(j.hip.y+dy)),kn:P(ux(o*kb),y(j.kn.y+dy*.5)),an:P(ux(o*sw),y(j.an.y)),he:P(ux(o*sw),y(j.he.y)),to:P(ux(o*(sw+.015)),y(j.to.y)),sh:P(ux(o*.19+ln),y(j.sh.y)),el:P(ux(o*.23+ln),y(j.el.y)),wr:P(ux(o*.21+ln),y(j.wr.y))}}
   g.nose=P(ux(ln*1.3),y(f.nose.y));return g});
 }
 fr.forEach((f,i)=>{for(const sd of["L","R"])for(const k in f[sd])f[sd][k]=P(f[sd][k].x,f[sd][k].y+hy[i]);f.nose=P(f.nose.x,f.nose.y+hy[i]);delete f.q});
 return fr;
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const ang3=(a,b,c)=>{const v=Math.atan2(a.y-b.y,a.x-b.x)-Math.atan2(c.y-b.y,c.x-b.x);let d=Math.abs(v*D);return d>180?360-d:d};
const med=a=>{const s=a.filter(Number.isFinite).sort((x,y)=>x-y);if(!s.length)return NaN;const h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2};
const pct=(a,q)=>{const s=a.filter(Number.isFinite).sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(q*s.length))]};
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
/* Mittelwert ohne Ausreißer: genauer als der Median, weil sich das Raster der Bildrate über viele Schritte herausmittelt */
const tmean=a=>{const s=a.filter(Number.isFinite);if(!s.length)return NaN;const m=med(s),sp=med(s.map(x=>Math.abs(x-m)))||0,lim=Math.max(sp*3.5,Math.abs(m)*.2,1e-6),k=s.filter(x=>Math.abs(x-m)<=lim);return k.reduce((x,y)=>x+y,0)/k.length};
/* Dauer eines Doppelschritts: Ausgleichsgerade durch alle Aufsatz-Zeitpunkte einer Seite; verpasste Schritte werden übersprungen */
function strideTime(ts){if(ts.length<3)return NaN;const m=med(ts.slice(1).map((x,i)=>x-ts[i]));if(!(m>0))return NaN;let k=0;const ix=ts.map((x,i)=>i?(k+=Math.max(1,Math.round((x-ts[i-1])/m))):0),n=ts.length,mi=ix.reduce((a,b)=>a+b)/n,mt=ts.reduce((a,b)=>a+b)/n;let a=0,b=0;ts.forEach((x,i)=>{a+=(ix[i]-mi)*(x-mt);b+=(ix[i]-mi)**2});return a/b}
function analyze(frames,o){
 const fr=frames.filter(f=>f.L&&f.R);if(fr.length<20)return null;
 const side=o.view=="side",cvk=side?"knee":"fppa";
 const dir=Math.sign(med(fr.flatMap(f=>[f.L.to.x-f.L.he.x,f.R.to.x-f.R.he.x])))||1;
 const legs=fr.map(f=>(dist(f.L.hip,f.L.kn)+dist(f.L.kn,f.L.an)+dist(f.R.hip,f.R.kn)+dist(f.R.kn,f.R.an))/2),leg=side?med(legs):pct(legs,.98);
 const ppm=leg/(.491*o.height/100);
 const ser=fr.map(f=>{const r={t:f.t,hip:mid(f.L.hip,f.R.hip)},sh=mid(f.L.sh,f.R.sh);
  r.trunk=Math.atan2(dir*(sh.x-r.hip.x),r.hip.y-sh.y)*D;
  r.tilt=Math.atan2(f.L.hip.y-f.R.hip.y,Math.abs(f.L.hip.x-f.R.hip.x)||1)*D;
  for(const s of["L","R"]){const j=f[s],q={knee:180-ang3(j.hip,j.kn,j.an),fy:Math.max(j.he.y,j.to.y)};
   if(side)Object.assign(q,{thigh:Math.atan2(dir*(j.kn.x-j.hip.x),j.kn.y-j.hip.y)*D,shank:Math.atan2(dir*(j.an.x-j.kn.x),j.an.y-j.kn.y)*D,foot:Math.atan2(j.he.y-j.to.y,dir*(j.to.x-j.he.x))*D,hx:j.he.x});
   else{const sgn=Math.sign(j.hip.x-r.hip.x)||1,xl=j.hip.x+(j.an.x-j.hip.x)*(j.kn.y-j.hip.y)/((j.an.y-j.hip.y)||1);
    q.fppa=(Math.abs(j.kn.x-r.hip.x)<Math.abs(xl-r.hip.x)?1:-1)*(180-ang3(j.hip,j.kn,j.an));
    q.lat=sgn*(j.an.x-r.hip.x)/ppm*100;q.lean=Math.atan2(sgn*(sh.x-r.hip.x),r.hip.y-sh.y)*D;q.drop=(s=="R"?1:-1)*r.tilt}
   r[s]=q}
  return r});
 const SIDES=o.near?[o.near]:["L","R"],ground=pct(ser.flatMap(r=>SIDES.map(s=>r[s].fy)),.95),thr=.025*leg,n=ser.length,dt=med(ser.slice(1).map((r,i)=>r.t-ser[i].t));
 /* Bodenkontakte aus der Fußhöhe */
 const byHeight=(th,sm)=>{const segs={L:[],R:[]};
 for(const s of["L","R"]){let y=ser.map(r=>r[s].fy);if(sm)y=y.map((_,i)=>{let a=0,k=0;for(let j=Math.max(0,i-sm);j<=Math.min(n-1,i+sm);j++){a+=y[j];k++}return a/k});const gr=sm?pct(y,.9):ground;
  let c=y.map(v=>v>gr-th);for(let i=1;i<n-1;i++)if(!c[i]&&c[i-1]&&c[i+1])c[i]=true;
  let st=-1;for(let i=0;i<=n;i++){if(i<n&&c[i]){if(st<0)st=i}else if(st>=0){if(i-st>=Math.max(2,Math.round(.06/dt))){let a=st,b=i-1;while(a<b&&y[a]<gr-th*.4)a++;while(b>a&&y[b]<gr-th*.4)b--;segs[s].push([a,b])}st=-1}}}return segs};
 /* Zweites Verfahren für schlurfenden Gang (Seitenansicht, Laufband; nach Zeni 2008): Aufsatz = Ferse am weitesten vorn, Abdruck = Zehen am weitesten hinten */
 const byTravel=()=>{const segs={L:[],R:[]};for(const s of SIDES){const sm=a=>{const w=Math.max(1,Math.round(.05/dt));return a.map((_,i)=>{let q=0,k=0;for(let j=Math.max(0,i-w);j<=Math.min(n-1,i+w);j++){q+=a[j];k++}return q/k})};
   const x=sm(fr.map((f,i)=>dir*(f[s].he.x-ser[i].hip.x))),z=sm(fr.map((f,i)=>dir*(f[s].to.x-ser[i].hip.x))),hi=pct(x,.95),lo=pct(x,.05),am=hi-lo;if(am<.06*leg)continue;
   const pk=[];let up=true,bi=0;for(let i=1;i<n;i++){if(up){if(x[i]>x[bi])bi=i;else if(x[bi]-x[i]>am*.4){pk.push(["ic",bi]);up=false;bi=i}}else{if(x[i]<x[bi])bi=i;else if(x[i]-x[bi]>am*.4){pk.push(["lo",bi]);up=true;bi=i}}}
   for(let k=0;k<pk.length;k++)if(pk[k][0]=="ic"){const e=pk[k+1];let b=e?e[1]:n-1;if(e){const w=Math.round(.12/dt);let q=b;for(let j=Math.max(pk[k][1]+1,b-w);j<=Math.min(n-1,b+w);j++)if(z[j]<z[q])q=j;b=q}if(b-pk[k][1]>1)segs[s].push([pk[k][1],b])}}return segs};
 /* Passt die Schrittfolge? Genug Schritte, gleichmäßige Abstände, plausibler Anteil Bodenkontakt */
 const total=ser[n-1].t-ser[0].t,quality=sg=>{let bad=0;for(const s of SIDES){const g=sg[s].filter(x=>x[0]>0),iv=g.slice(1).map((x,i)=>ser[x[0]].t-ser[g[i][0]].t),m=med(iv);if(iv.length<2||!(m>0)){bad+=3;continue}
   const off=iv.filter(v=>Math.abs(v-m)>.35*m).length/iv.length,duty=med(g.filter(x=>x[1]<n-1).map(x=>ser[x[1]].t-ser[x[0]].t))/m,cover=(iv.length+1)*m/total;
   bad+=off*2+(duty>.88||duty<.15?1:0)+(cover<.6?1:0)+(m>3.2?1:0)}return bad/SIDES.length};
 let segs=byHeight(thr,0),method="Höhe",qual=quality(segs);
 if(o.mode=="walk"&&qual>.4)for(const[nm,f]of[...(side?[["Weg",byTravel]]:[]),["Höhe fein",()=>byHeight(.014*leg,Math.max(1,Math.round(.05/dt)))],["Höhe feinst",()=>byHeight(.008*leg,Math.max(2,Math.round(.08/dt)))]]){const g=f(),q=quality(g);if(q<qual-.1){segs=g;method=nm;qual=q}if(qual<=.4)break}
 /* Anteil korrigierter oder verdeckter Beinpunkte: viel davon heißt andere Personen im Bild, weite Hose, dunkel oder Füße abgeschnitten */
 const pts=fr.flatMap(f=>SIDES.flatMap(s=>["kn","an","he","to"].map(k=>f[s][k].v??1))),low=pts.filter(v=>v<.35).length/pts.length,nSt=SIDES.reduce((a,s)=>a+segs[s].length,0);
 const unsure=qual>.7||(method!="Höhe"&&nSt<4*SIDES.length);
 if(o.near)segs[o.near=="R"?"L":"R"]=[];
 const steps=[];
 /* Der Fuß setzt im Mittel ein halbes Bild vor dem ersten erkannten Bodenbild auf: Winkel und Abstände dort ablesen */
 const ic=(a,f)=>{const v=f(ser[a]),p=f(ser[a-1]);return ser[a].t-ser[a-1].t<dt*1.6?v+(p-v)*IC:v},IC=o.ic??.5;
 for(const s of SIDES)for(const [a,b] of segs[s]){if(a==0)continue;const r=ser[a],x={side:s,i:a,t:r.t,ct:b<n-1?(ser[b].t-r.t+dt)*1000:NaN};
  if(side){let kmax=0;for(let i=a;i<=a+Math.ceil((b-a)/2);i++)kmax=Math.max(kmax,ser[i][s].knee);
   const ft=ic(a,q=>q[s].foot);Object.assign(x,{kIC:ic(a,q=>q[s].knee),kSt:kmax,shank:ic(a,q=>q[s].shank),foot:ft,over:ic(a,q=>dir*(q[s].hx-q.hip.x)/ppm*100),strike:ft>6?"Rückfuß":ft<-2?"Vorfuß":"Mittelfuß"})}
  else{let mi=a,fp=-1e9,dr=-1e9,le=-1e9;const wk=o.mode=="walk",w=wk?Math.max(1,Math.round(.07/dt)):0,
    /* Gehen: über einen kurzen Moment mitteln, sonst treibt das Zittern der Erkennung den Höchstwert nach oben */
    sm=(i,k)=>{if(!w)return ser[i][s][k];let q=0,c=0;for(let j=Math.max(0,i-w);j<=Math.min(n-1,i+w);j++){q+=ser[j][s][k];c++}return q/c};
   for(let i=a;i<=b;i++){if(ser[i].hip.y>ser[mi].hip.y)mi=i;fp=Math.max(fp,sm(i,"fppa"));dr=Math.max(dr,sm(i,"drop"));if(wk)le=Math.max(le,sm(i,"lean"))}
   /* Laufen: Rumpf im tiefsten Punkt der Stützphase; beim Gehen liegt der tiefste Punkt im Doppelstand, deshalb dort die stärkste Neigung im Stand */
   Object.assign(x,{fppa:fp,drop:dr,lean:wk?le:ser[mi][s].lean,lat:ser[mi][s].lat})}
  steps.push(x)}
 steps.sort((a,b)=>a.t-b.t);
 const strd=SIDES.map(s=>strideTime(steps.filter(x=>x.side==s).map(x=>x.t))).filter(Number.isFinite);
 const st=strd.length?strd.reduce((a,b)=>a+b,0)/strd.length/2:med(steps.slice(1).map((x,i)=>x.t-steps[i].t))/(o.near?2:1);
 const osc=med(steps.slice(1).map((x,i)=>{let lo=1e9,hi=-1e9;for(let k=steps[i].i;k<=x.i;k++){lo=Math.min(lo,ser[k].hip.y);hi=Math.max(hi,ser[k].hip.y)}return(hi-lo)/ppm*100}));
 const curves={L:[],R:[]},swing={L:[],R:[]},toPct={L:[],R:[]};
 for(const s of SIDES){const sg=segs[s];for(let j=0;j<sg.length-1;j++){const a=sg[j][0],b=sg[j+1][0];if(a==0)continue;const T=ser[b].t-ser[a].t;if(T<=0)continue;
  const cv=[];let k=a;for(let q=0;q<=100;q++){const tt=ser[a].t+T*q/100;while(k<b&&ser[k+1].t<tt)k++;const nx=ser[k+1]||ser[k],u=Math.min(1,Math.max(0,(tt-ser[k].t)/(nx.t-ser[k].t||1)));cv.push(ser[k][s][cvk]+(nx[s][cvk]-ser[k][s][cvk])*u)}
  curves[s].push(cv);let mx=0;for(let i=sg[j][1];i<=b;i++)mx=Math.max(mx,ser[i][s].knee);swing[s].push(mx);toPct[s].push((ser[sg[j][1]].t-ser[a].t+dt)/T*100)}}
 const by=(s,k)=>med(steps.filter(x=>x.side==s).map(x=>x[k])),all=k=>med(steps.map(x=>x[k]));
 const ctm=s=>tmean(steps.filter(x=>!s||x.side==s).map(x=>x.ct)),ctL=ctm("L"),ctR=ctm("R");
 const sum={unsure,shaky:low>.12,shuffle:o.mode=="walk"&&method!="Höhe"&&!unsure,cad:60/st,ct:ctm(),fps:(()=>{const g=ser.slice(1).map((r,i)=>r.t-ser[i].t).filter(x=>x>0&&x<dt*1.6);return Math.round(g.length/g.reduce((a,b)=>a+b,0))})(),osc,sym:o.near?NaN:Math.abs(ctL-ctR)/((ctL+ctR)/2)*100,ctL,ctR,dur:ser[n-1].t-ser[0].t,t0:ser[0].t};
 /* Gleichmäßigkeit: Schwankung der Doppelschrittzeit (gleicher Fuß zu gleichem Fuß) in %, je Seite auf den eigenen Mittelwert bezogen.
    Lücken (verpasste Bodenkontakte) werden ausgelassen; erst ab 6 Doppelschritten berechnet. */
 {const dev=[];for(const s of SIDES){const iv=segs[s].filter(g=>g[0]>0).map(g=>ser[g[0]].t).map((t,i,a)=>i?t-a[i-1]:NaN).slice(1);const m=med(iv);const ok=iv.filter(x=>x>m*.6&&x<m*1.5);
   if(ok.length>=3){const mu=ok.reduce((a,b)=>a+b,0)/ok.length;for(const x of ok)dev.push((x-mu)/mu)}}
  sum.cvStride=dev.length>=6?Math.sqrt(dev.reduce((a,b)=>a+b*b,0)/(dev.length-1))*100:NaN}
 sum.flight=o.mode=="run"?st*1000-sum.ct:NaN;
 if(side){const strikes=steps.map(x=>x.strike);Object.assign(sum,{kIC:all("kIC"),kSt:all("kSt"),kSw:med([...swing.L,...swing.R]),trunk:med(ser.map(r=>r.trunk)),shank:all("shank"),over:all("over"),strike:["Rückfuß","Mittelfuß","Vorfuß"].map(k=>[k,strikes.filter(x=>x==k).length]).sort((a,b)=>b[1]-a[1])[0][0],aL:by("L","kIC"),aR:by("R","kIC")})}
 else Object.assign(sum,{fppa:all("fppa"),drop:all("drop"),lean:all("lean"),nR:by("R","lean"),nL:by("L","lean"),sw:by("L","lat")+by("R","lat"),cross:steps.filter(x=>x.lat<0).length/Math.max(1,steps.length)*100,aL:by("L","fppa"),aR:by("R","fppa"),dL:by("L","drop"),dR:by("R","drop")});
 /* Schrittfolge nicht verlässlich erkannt: lieber keinen Zeitwert als einen falschen */
 if(unsure)for(const k of["cad","ct","ctL","ctR","sym","cvStride","flight"])sum[k]=NaN;
 const mean=c=>c.length?c[0].map((_,q)=>med(c.map(v=>v[q]))):null;
 return{view:o.view,near:o.near||null,ser,steps,sum,segs,curves,mean:{L:mean(curves.L),R:mean(curves.R)},to:{L:med(toPct.L),R:med(toPct.R)},dir,ppm};
}
const REF={
 run:{side:{cad:[165,185],ct:[200,300],kIC:[15,25],kSt:[35,50],kSw:[null,null],trunk:[4,12],shank:[null,8],over:[null,15],osc:[5,10],sym:[null,5],flight:[null,null]},
      front:{cad:[165,185],ct:[200,300],fppa:[null,10],drop:[null,7],lean:[null,5],sw:[3,12],cross:[null,10],osc:[5,10],sym:[null,5],flight:[null,null]}},
 walk:{side:{cad:[100,125],ct:[550,750],kIC:[0,10],kSt:[10,25],kSw:[55,70],trunk:[-2,6],shank:[null,null],over:[null,null],osc:[2,5],sym:[null,5],flight:[null,null]},
      front:{cad:[100,125],ct:[550,750],fppa:[null,8],drop:[null,5],lean:[null,4],sw:[5,15],cross:[null,10],osc:[2,5],sym:[null,5],flight:[null,null]}}};
/* Messunschärfe: bei wenigen Bildern pro Sekunde ist der Aufsatzmoment nur grob bekannt */
const rough=(k,s)=>(k=="over"||k=="shank")&&s&&s.fps<45;
const symTol=s=>s&&s.fps>0&&s.ct>0?Math.max(0,50*(1000/s.fps)/s.ct-3):0;
/* Zielbereich passend zur Messung (Seitenunterschied: Messunschärfe kommt obendrauf) */
const refFor=(mode,view,k,s)=>{const r=ref(mode,view)[k];return k=="sym"&&r?[r[0],r[1]+symTol(s)]:r};
/* Ein Wert pro Termin statt je Ansicht: Kadenz aus allen Videos, Auf-und-Ab zuerst aus der Seitenansicht */
const mean=a=>{a=a.filter(Number.isFinite);return a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN};
function overall(sums){const all=Object.values(sums).filter(Boolean),sd=[sums.sideR,sums.sideL].filter(Boolean),fr=sums.back||sums.front||null,o=mean(sd.map(s=>s.osc));
 const du=s=>s?s.ct*s.cad:NaN,a=du(sums.sideR),b=du(sums.sideL),sy=mean([sums.back,sums.front].filter(Boolean).map(s=>s.sym));
 return{sym:Number.isFinite(sy)?sy:Math.abs(a-b)/((a+b)/2)*100,symSide:(()=>{const f=[sums.back,sums.front].find(s=>s&&Number.isFinite(s.sym));const l=f?f.ctL:b,r=f?f.ctR:a;return r<l?"R":"L"})(),shuffle:all.some(s=>s.shuffle),
 cad:mean(all.map(s=>s.cad)),osc:Number.isFinite(o)?o:fr?fr.osc:NaN,trunk:mean(sd.map(s=>s.trunk)),front:fr}}
const ref=(mode,view)=>REF[mode][String(view).startsWith("side")?"side":"front"];
function nearLeg(frames){const fr=frames.filter(f=>f.L&&f.R);if(fr.length<10)return null;const sc=s=>med(fr.map(f=>["kn","an","he","to"].reduce((a,k)=>a+(f[s][k].v??1)-(f[s][k].z??0)*.5,0)));const a=sc("L"),b=sc("R");return Math.abs(a-b)<.15?null:a>b?"L":"R"}
function fixLegs(fr){const K=["hip","kn","an","he","to"],out=[];for(const f of fr){const p=out[out.length-1],pp=out[out.length-2];
 if(p&&f.L&&f.R&&p.L&&p.R){const pr=(s,k)=>pp&&pp[s]&&f.t-p.t<.1?{x:2*p[s][k].x-pp[s][k].x,y:2*p[s][k].y-pp[s][k].y}:p[s][k];let keep=0,sw=0;
  for(const k of["kn","an","he","to"]){keep+=dist(f.L[k],pr("L",k))+dist(f.R[k],pr("R",k));sw+=dist(f.L[k],pr("R",k))+dist(f.R[k],pr("L",k))}
  if(sw<keep*.5){const L={...f.L},R={...f.R};for(const k of K){L[k]=f.R[k];R[k]=f.L[k]}out.push({...f,L,R});continue}}
 out.push(f)}return out}
const status=(v,r)=>!r||!Number.isFinite(v)||(r[0]==null&&r[1]==null)?"":r[0]!=null&&v<r[0]?"lo":r[1]!=null&&v>r[1]?"hi":"ok";
function cleanFrames(fr){const n=fr.length;if(n<7)return fr;const K=["sh","hip","kn","an","he","to","el","wr"];
 const leg=med(fr.map(f=>(dist(f.L.hip,f.L.kn)+dist(f.L.kn,f.L.an)+dist(f.R.hip,f.R.kn)+dist(f.R.kn,f.R.an))/2))||100,lim=.15*leg;
 /* glättet in beide Richtungen gleich, verschiebt also nichts zeitlich; bei 60 Bildern/s über etwas mehr Bilder */
 const fine=med(fr.slice(1).map((f,i)=>f.t-fr[i].t))<.022;
 const out=fr.map(f=>({...f,L:{...f.L},R:{...f.R}}));let fixed=0;
 for(const s of["L","R"])for(const k of K){if(!fr[0][s][k])continue;let xs=fr.map(f=>f[s][k].x),ys=fr.map(f=>f[s][k].y);const bad=new Array(n).fill(false);
  for(let pass=0;pass<2;pass++){for(let i=1;i<n-1;i++){if(bad[i])continue;let p=i-1;while(p>0&&bad[p])p--;let q=i+1;while(q<n-1&&bad[q])q++;const u=(i-p)/(q-p);
    if(Math.hypot(xs[i]-(xs[p]+(xs[q]-xs[p])*u),ys[i]-(ys[p]+(ys[q]-ys[p])*u))>lim)bad[i]=true}
   const fix=a=>a.map((v,i)=>{if(!bad[i])return v;let p=i-1;while(p>=0&&bad[p])p--;let q=i+1;while(q<n&&bad[q])q++;return p<0?a[q]:q>=n?a[p]:a[p]+(a[q]-a[p])*(i-p)/(q-p)});xs=fix(xs);ys=fix(ys)}
  const sg=a=>a.map((v,i)=>i<2||i>n-3?v:fine&&i>2&&i<n-3?(-2*a[i-3]+3*a[i-2]+6*a[i-1]+7*v+6*a[i+1]+3*a[i+2]-2*a[i+3])/21:(-3*a[i-2]+12*a[i-1]+17*v+12*a[i+1]-3*a[i+2])/35),sx=sg(xs),sy=sg(ys);
  out.forEach((f,i)=>{const o=fr[i][s][k];if(bad[i])fixed++;f[s][k]={...o,x:sx[i],y:sy[i],v:bad[i]?Math.min(o.v??1,.3):o.v}})}
 out.fixed=fixed;return out}
return{synth,analyze,rough,symTol,refFor,overall,ref,status,ang3,nearLeg,fixLegs,cleanFrames};
})();
if(typeof module!=="undefined")module.exports=LF;
