/* Live-Kennwerte aus einzelnen Kamerabildern (ohne Bildschirm-Code, damit sie sich einzeln testen lassen).
   Ein Bild f hat die Form {ok, L:{hip,kn,an,…}, R:{…}} mit Pixelkoordinaten (y nach unten). */
var LiveMetrics=(()=>{
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pct=(a,q)=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[Math.min(s.length-1,Math.floor(q*s.length))]:NaN};

/* Kadenz: Der Höhenunterschied der Sprunggelenke ist bei jedem Schritt einmal groß (ein Fuß in der Luft)
   und einmal klein (Füße gleichauf). Jeder Anstieg über die obere Schwelle zählt als ein Schritt.
   Der Betrag macht die Zählung unabhängig davon, ob die Erkennung links und rechts vertauscht. */
function cadence(opt){opt=opt||{};const WIN=opt.win||6000,BUF=opt.buf||8000;
 let sig=[],steps=[],up=false,shown=NaN,first=NaN,count=0,last=0;
 return{
  push(f,t){if(!f||!f.ok)return this.state(t);last=t;
   const L=(d(f.L.hip,f.L.kn)+d(f.L.kn,f.L.an)+d(f.R.hip,f.R.kn)+d(f.R.kn,f.R.an))/2;if(!(L>20))return this.state(t);
   const e=Math.abs(f.L.an.y-f.R.an.y)/L;sig.push([t,e]);while(sig.length&&sig[0][0]<t-BUF)sig.shift();
   const A=pct(sig.map(x=>x[1]),.9);
   if(A>.04&&sig.length>=10){const hi=.6*A,lo=.3*A;
    if(!up&&e>hi){up=true;const p=steps.at(-1);if(!p||t-p>220){steps.push(t);count++}}
    else if(up&&e<lo)up=false}
   while(steps.length&&steps[0]<t-WIN)steps.shift();
   if(steps.length>=5&&t-steps.at(-1)<1500){const c=60000*(steps.length-1)/(steps.at(-1)-steps[0]);
    if(c>60&&c<240){shown=Number.isFinite(shown)?shown*.8+c*.2:c;if(!Number.isFinite(first)&&steps.length>=8)first=shown}}
   else if(!steps.length||t-steps.at(-1)>2500)shown=NaN;
   return this.state(t)},
  state(t){return{cadence:shown,first,steps:count,moving:sig.length>=10&&pct(sig.map(x=>x[1]),.9)>.04,seen:t-last<1500}},
  reset(){sig=[];steps=[];up=false;shown=NaN;first=NaN;count=0;last=0}}}

return{cadence}})();
if(typeof module!=="undefined")module.exports=LiveMetrics;
