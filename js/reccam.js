/* Eigene Videoaufnahme in voller Auflösung.
   Hintergrund: Nimmt man ein Video über das Dateifeld des Browsers auf, verkleinert Safari auf iPad und iPhone
   die Aufnahme stark (oft auf 480 × 360). Hier kommt das Bild direkt von der Kamera, bis 1080p und 60 Bilder/s.
   Klappt das auf einem Gerät nicht, bleibt der alte Weg über die Kamera-App (RecCam.ok() bzw. „Kamera-App nehmen“). */
(function(){
const $=s=>document.querySelector(s);
const BITRATE=8e6,MAXS=30;
const TYPES=["video/mp4;codecs=avc1.640028","video/mp4;codecs=avc1.4d0028","video/mp4","video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"];
let o=null,stream=null,rec=null,chunks=[],bytes=0,t0=0,timer=0,lock=null,facing="environment",run=0,keep=false;
const type=()=>TYPES.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||"";
const ok=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder&&type());
const maxB=()=>(((window.LANGEFIT_CONFIG||{}).maxVideoMB)||50)*1048576*.94;

function over(t,fb){$("#recOvT").textContent=t||"";$("#recOver").classList.toggle("on",!!t);$("#recFb").hidden=!fb}
function drop(){if(stream){for(const tr of stream.getTracks())tr.stop();stream=null}const v=$("#recVid");v.pause();v.srcObject=null}
async function cam(){const my=++run;drop();$("#recGo").disabled=true;$("#recInfo").textContent="";over("Kamera wird gestartet …");
 try{const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:60}}});
  if(my!=run||!o){for(const tr of s.getTracks())tr.stop();return}
  stream=s;const v=$("#recVid");v.srcObject=s;v.muted=true;v.classList.toggle("mir",facing=="user");await v.play();
  if(my!=run)return;const q=s.getVideoTracks()[0].getSettings(),w=v.videoWidth||q.width,h=v.videoHeight||q.height;
  $("#recInfo").textContent=w+" × "+h+(q.frameRate?" · "+Math.round(q.frameRate)+" Bilder/s":"");over("");$("#recGo").disabled=false}
 catch(e){if(my!=run)return;over(e&&e.name=="NotAllowedError"?"Kein Zugriff auf die Kamera. Bitte in den Einstellungen des Browsers die Kamera für diese Seite erlauben.":"Die Kamera konnte nicht gestartet werden.",true)}}

function ui(){const on=!!rec,b=$("#recGo");b.classList.toggle("on",on);b.setAttribute("aria-label",on?"Aufnahme stoppen":"Aufnahme starten");$("#recFlip").disabled=on;$("#recClose").textContent=on?"Abbrechen":"Schließen";if(!on){$("#recTime").textContent="0:00";$("#recHint").textContent=o?o.hint:""}}
function tick(){const s=(performance.now()-t0)/1000;$("#recTime").textContent="0:"+String(Math.floor(s)).padStart(2,"0");
 $("#recHint").textContent=s>=o.need?"Genug aufgenommen, du kannst stoppen.":"Noch "+Math.ceil(o.need-s)+" Sekunden";
 if(s>=MAXS||bytes>maxB())finish()}
function begin(){if(!stream||rec)return;chunks=[];bytes=0;keep=true;const m=type();
 try{rec=new MediaRecorder(stream,{mimeType:m,videoBitsPerSecond:BITRATE})}catch(e){rec=null;over("Dieses Gerät kann hier nicht aufnehmen.",true);return}
 const r=rec,out=o;
 r.ondataavailable=e=>{if(e.data&&e.data.size){chunks.push(e.data);bytes+=e.data.size}};
 r.onerror=()=>{keep=false;try{r.stop()}catch(e){}over("Die Aufnahme ist fehlgeschlagen.",true)};
 r.onstop=()=>{clearInterval(timer);const good=keep&&chunks.length,mt=(r.mimeType||m).split(";")[0]||"video/mp4",list=chunks;rec=null;chunks=[];
  if(!good){if(o)ui();return}
  const file=new File(list,"Aufnahme."+(mt.includes("webm")?"webm":"mp4"),{type:mt});close();out.onFile(file)};
 r.start(1000);t0=performance.now();timer=setInterval(tick,200);ui();tick()}
function finish(){if(!rec||rec.state=="inactive")return;clearInterval(timer);if(performance.now()-t0<1500)keep=false;rec.stop();if(!keep)over("");}

async function open(opts){o=opts;facing="environment";$("#recCamT").textContent=opts.title;$("#recCam").hidden=false;document.body.style.overflow="hidden";ui();
 try{if(navigator.wakeLock)lock=await navigator.wakeLock.request("screen")}catch(e){}
 if(o)cam()}
function close(){run++;clearInterval(timer);if(rec&&rec.state!="inactive"){keep=false;rec.stop()}drop();o=null;$("#recCam").hidden=true;document.body.style.overflow="";if(lock){lock.release().catch(()=>{});lock=null}}

$("#recGo").onclick=()=>rec?finish():begin();
$("#recClose").onclick=()=>{if(rec){keep=false;finish()}else close()};
$("#recFlip").onclick=()=>{if(rec)return;facing=facing=="environment"?"user":"environment";cam()};
$("#recFb").onclick=()=>{const f=o&&o.onFallback;close();f&&f()};
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&o&&!rec)close()});
window.addEventListener("hashchange",()=>{if(o)close()});
/* App im Hintergrund: laufende Aufnahme sauber beenden, danach Kamera neu starten */
document.addEventListener("visibilitychange",()=>{if(!o)return;if(document.hidden){if(rec)finish()}else if(!rec)cam()});
window.RecCam={ok,open,close};
})();
