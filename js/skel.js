/* Skelett zeichnen: gemeinsam genutzt von Standbildern (Bericht) und Vergleichsansicht */
(function(){
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
function draw(ctx,f,P,o){o=o||{};if(!f||!f.L||!f.R)return;const lw=o.lw||5,tar=o.tar||"#de6e3a",far=o.far||"#9aa3ae",near=o.near||null;
 const limb=(j,c)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineCap="round";ctx.lineJoin="round";const seg=pts=>{if(pts.some(p=>!p))return;ctx.beginPath();pts.forEach((p,i)=>{const[x,y]=P(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()};
  seg([j.hip,j.kn,j.an,j.he,j.to,j.an]);if(j.el)seg([j.sh,j.el,j.wr]);ctx.fillStyle="#fff";for(const p of[j.hip,j.kn,j.an])if(p){const[x,y]=P(p);ctx.beginPath();ctx.arc(x,y,lw*.55,0,7);ctx.fill()}};
 const sh=mid(f.L.sh,f.R.sh),hp=mid(f.L.hip,f.R.hip);
 if(near){ctx.globalAlpha=.35;limb(f[near=="R"?"L":"R"],far);ctx.globalAlpha=1}else limb(f.L,far);
 const tc=o.trunk||"#f2f2f0";ctx.strokeStyle=tc;ctx.lineWidth=lw*1.2;ctx.beginPath();ctx.moveTo(...P(hp));ctx.lineTo(...P(sh));ctx.stroke();
 if(o.frontal){ctx.lineWidth=lw*.8;for(const[a,b]of[[f.L.hip,f.R.hip],[f.L.sh,f.R.sh]]){ctx.beginPath();ctx.moveTo(...P(a));ctx.lineTo(...P(b));ctx.stroke()}}
 if(f.nose){const[x,y]=P(f.nose);ctx.fillStyle=tc;ctx.beginPath();ctx.arc(x,y,lw*2,0,7);ctx.fill()}
 limb(f[near||"R"],tar);
 if(o.labels){ctx.font="600 "+(o.font||15)+"px Barlow,Arial,sans-serif";const lt=o.trunk&&o.trunk!="#f2f2f0";ctx.lineWidth=4;ctx.strokeStyle=lt?"rgba(255,255,255,.9)":"rgba(20,21,24,.85)";ctx.fillStyle=lt?"#1c1d20":"#fff";
  for(const l of o.labels){const[x,y]=P(l.at);ctx.textAlign=l.align||"left";ctx.strokeText(l.t,x+(l.dx||0),y+(l.dy||0));ctx.fillText(l.t,x+(l.dx||0),y+(l.dy||0))}}}
/* Bild einer Szene: Video-Bild (falls vorhanden) + Skelett, als Canvas */
function fitBox(W,H,w,h){const s=Math.min(W/w,H/h);return{s,ox:(W-w*s)/2,oy:(H-h*s)/2}}
window.Skel={draw,fitBox,mid};
})();
