/* Live-Kamera mit Skelett in Echtzeit.
   Gemeinsam genutzt vom Live-Feedback auf dem Laufband (live.js) und vom Sturzrisiko-Check (falltest.js).
   Das Bild bleibt auf dem Tablet: die Erkennung läuft im Browser, es wird nichts aufgezeichnet oder hochgeladen. */
(function(){
const I={sh:[11,12],hip:[23,24],kn:[25,26],an:[27,28],he:[29,30],to:[31,32],el:[13,14],wr:[15,16]};
let o=null,stream=null,run=false,raf=0,res=null,facing="environment",lock=null,frames=0,fpsT=0,fps=0;
const cb=r=>{res=r};

function toFrame(lm,W,H){if(!lm)return null;const f={w:W,h:H,nose:{x:lm[0].x*W,y:lm[0].y*H}};
 for(const[s,j]of[["L",0],["R",1]]){f[s]={};for(const k in I){const q=lm[I[k][j]];f[s][k]={x:q.x*W,y:q.y*H,v:q.visibility??1}}}
 /* nur verwenden, wenn Hüften, Knie und Sprunggelenke halbwegs sicher erkannt sind */
 const vis=["hip","kn","an"].every(k=>f.L[k].v>.35&&f.R[k].v>.35);f.ok=vis;return f}

function size(){const c=o.canvas,r=c.parentElement.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);
 const W=Math.max(1,Math.round(r.width*d)),H=Math.max(1,Math.round(r.height*d));if(c.width!=W||c.height!=H){c.width=W;c.height=H}return{W,H,d}}

function draw(f){const c=o.canvas,g=c.getContext("2d"),{W,H,d}=size(),v=o.video;g.fillStyle="#f6f0ea";g.fillRect(0,0,W,H);
 if(!v.videoWidth)return null;const F=Skel.fitBox(W,H,v.videoWidth,v.videoHeight);
 g.drawImage(v,F.ox,F.oy,v.videoWidth*F.s,v.videoHeight*F.s);
 if(f){g.save();g.globalAlpha=f.ok?1:.45;Skel.draw(g,f,p=>[F.ox+p.x*F.s,F.oy+p.y*F.s],{frontal:true,lw:Math.max(3,Math.min(9,W/140)),tar:"#de6e3a",far:"#9aa3ae",trunk:"#f2f2f0"});g.restore()}
 if(o.overlay)o.overlay(g,F,f,{W,H,d});return F}

async function tick(){if(!run)return;const v=o.video;
 if(v.readyState>=2&&v.videoWidth){res=null;try{await o.pose.send({image:v})}catch(e){}
  if(!run)return;const f=toFrame(res&&res.poseLandmarks,v.videoWidth,v.videoHeight),t=performance.now();
  draw(f);frames++;if(t-fpsT>1000){fps=frames*1000/(t-fpsT);frames=0;fpsT=t}
  try{o.onFrame&&o.onFrame(f,t)}catch(e){console.error(e)}}
 raf=requestAnimationFrame(tick)}

async function openCam(){if(stream)for(const tr of stream.getTracks())tr.stop();
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("Dieser Browser erlaubt keinen Kamerazugriff. Bitte die Seite in Safari bzw. Chrome über https öffnen.");
 try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}})}
 catch(e){throw new Error(e&&e.name=="NotAllowedError"?"Kein Zugriff auf die Kamera. Bitte in den Einstellungen des Browsers die Kamera für diese Seite erlauben.":"Kamera konnte nicht gestartet werden ("+((e&&e.message)||e)+").")}
 o.video.srcObject=stream;o.video.muted=true;o.video.setAttribute("playsinline","");await o.video.play()}

async function start(opts){stop();o=opts;run=true;frames=0;fpsT=performance.now();
 const say=t=>o.onStatus&&o.onStatus(t);
 try{say("Kamera wird gestartet …");await openCam();
  say("Erkennungsmodell wird geladen …");o.pose=await Ana.livePose(cb);if(!run)return;
  try{if(navigator.wakeLock)lock=await navigator.wakeLock.request("screen")}catch(e){}
  say("");tick()}
 catch(e){run=false;stop();say((e&&e.message)||String(e));throw e}}

function stop(){run=false;cancelAnimationFrame(raf);if(stream){for(const tr of stream.getTracks())tr.stop();stream=null}
 if(o&&o.video){o.video.pause();o.video.srcObject=null}if(window.Ana&&Ana.releasePose)Ana.releasePose(cb);
 if(lock){lock.release().catch(()=>{});lock=null}}

async function flip(){if(!o)return;facing=facing=="environment"?"user":"environment";try{await openCam()}catch(e){o.onStatus&&o.onStatus(e.message)}}

/* beim Wechsel in den Hintergrund Kamera anhalten, beim Zurückkommen wieder starten */
document.addEventListener("visibilitychange",()=>{if(!o||!run)return;if(document.hidden){if(stream)for(const tr of stream.getTracks())tr.enabled=false}else if(stream){for(const tr of stream.getTracks())tr.enabled=true;o.video.play().catch(()=>{})}});

window.LiveCam={start,stop,flip,running:()=>run,fps:()=>fps};
})();
