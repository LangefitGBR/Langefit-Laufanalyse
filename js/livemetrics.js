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

/* Aufstehtest: Abstand Knie–Hüfte in der Senkrechten, geteilt durch die Unterschenkellänge.
   Sitzend ist der Oberschenkel waagerecht (Wert klein), stehend senkrecht (Wert um 1).
   Ein Wechsel von „sitzt“ zu „steht“ zählt als einmal Aufstehen. */
function chairStands(){let lo=Infinity,hi=-Infinity,stand=true,last=-1e9,n=0;
 return{
  push(f,t){if(!f||!f.ok)return null;const sh=s=>d(f[s].kn,f[s].an)||1;
   const v=((f.L.kn.y-f.L.hip.y)/sh("L")+(f.R.kn.y-f.R.hip.y)/sh("R"))/2;
   lo=Math.min(lo,v);hi=Math.max(hi,v);const rg=hi-lo,top=rg>.35?lo+.72*rg:.75,bot=rg>.35?lo+.35*rg:.4;
   let rose=false;if(stand&&v<bot)stand=false;else if(!stand&&v>top){stand=true;if(t-last>500){last=t;n++;rose=true}}
   return{value:v,standing:stand,rose,count:n}},
  reset(){lo=Infinity;hi=-Infinity;stand=true;last=-1e9;n=0},
  count:()=>n}}

return{cadence,chairStands}})();
if(typeof module!=="undefined")module.exports=LiveMetrics;
