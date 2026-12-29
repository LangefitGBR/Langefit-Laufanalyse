/* App: Anmeldung, Kund:innen, Profile, Termine, Speichern in Supabase */
(function(){
const $=s=>document.querySelector(s),A=window.Ana,esc=A.esc,f0=A.f0,VN=A.VN;
const CFG=window.LANGEFIT_CONFIG||{},DEMO=!CFG.supabaseUrl||!CFG.supabaseAnonKey;
const BUCKET="analysen",MAXMB=CFG.maxVideoMB||50;
const needPw=/type=(invite|recovery)/.test(location.hash);
const sb=DEMO?null:supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let user=null,team=false,teamErr="",ctx=null,clients=[],pending=0,inited=false;
const SCR=["scrLogin","scrClients","scrClient","scrSession","scrCompare"],ACT=["actClients","actClient","actSession"];
function show(scr,act){document.body.dataset.scr=scr;for(const s of SCR)$("#"+s).hidden=s!=scr;for(const a of ACT)$("#"+a).hidden=a!=act;window.scrollTo(0,0)}
function crumbs(parts){const c=$("#crumbs");c.textContent="";parts.forEach((p,i)=>{if(i)c.append(" / ");if(p.href){const a=document.createElement("a");a.className="crumb";a.href=p.href;a.textContent=p.t;c.append(a)}else c.append(p.t)})}
function saveState(t,cls){const e=$("#saveState");e.textContent=t||"";e.className="save "+(cls||"")}
let navN=0;/* zählt Seitenwechsel: Antworten einer verlassenen Seite werden verworfen */
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const dDE=s=>s?new Date(s+"T12:00:00").toLocaleDateString("de-DE",{day:"numeric",month:"short",year:"numeric"}):"–";
function ask(title,body,yes,cb){$("#dlgT").textContent=title;$("#dlgBody").textContent=body;$("#dlgYes").textContent=yes||"OK";$("#dlg").hidden=false;$("#dlgYes").focus();
 const close=ok=>{$("#dlg").hidden=true;$("#dlgYes").onclick=$("#dlgNo").onclick=null;if(ok)cb()};$("#dlgYes").onclick=()=>close(true);$("#dlgNo").onclick=()=>close(false)}
function fail(e,what){console.error(e);saveState((what||"Fehler")+": "+((e&&e.message)||e),"bad")}
async function q(p){const{data,error}=await p;if(error)throw error;return data}

/* ---------- Anmeldung ---------- */
function showLogin(msg){show("scrLogin");crumbs([{t:"Laufschule Langefit"}]);$("#title").textContent="Lauf- und Ganganalyse";$("#whoAm").hidden=true;$("#lgErr").textContent=msg||"";$("#loginForm").hidden=needPwNow;$("#pwForm").hidden=!needPwNow;$("#loginTitle").textContent=needPwNow?"Passwort festlegen":"Anmelden"}
let needPwNow=needPw;
function loginMsg(m){const map={"Invalid login credentials":"E-Mail oder Passwort stimmt nicht. Falls du noch kein Passwort festgelegt hast: E-Mail eintragen und „Passwort vergessen“ antippen, dann kommt ein Link zum Festlegen.","Email not confirmed":"Die E-Mail-Adresse ist noch nicht bestätigt. Bitte zuerst den Link in der Einladungs-E-Mail öffnen."};return map[m]||m}
$("#loginForm").onsubmit=async e=>{e.preventDefault();$("#lgErr").textContent="";const email=$("#lgMail").value.trim(),pw=$("#lgPw").value;
 if(!email){$("#lgErr").textContent="Bitte E-Mail eingeben.";return}
 if(!pw){$("#lgErr").textContent="Bitte Passwort eingeben.";return}
 const btn=$("#lgBtn");btn.disabled=true;btn.textContent="Wird angemeldet …";
 try{const{data,error}=await Promise.race([sb.auth.signInWithPassword({email,password:pw}),new Promise((_,no)=>setTimeout(()=>no(new Error("Keine Antwort vom Server (nach 20 s). Internetverbindung prüfen und erneut versuchen.")),20000))]);
  if(error)$("#lgErr").textContent=loginMsg(error.message);
  else if(data&&data.user){$("#lgErr").textContent="Angemeldet, Daten werden geladen …";user=data.user;inited=true;await afterAuth()}}
 catch(err){$("#lgErr").textContent="Anmeldung fehlgeschlagen: "+((err&&err.message)||err)}
 finally{btn.disabled=false;btn.textContent="Anmelden"}};
$("#lgForgot").onclick=async()=>{const email=$("#lgMail").value.trim();if(!email){$("#lgErr").textContent="Bitte zuerst die E-Mail-Adresse eintragen.";return}
 try{const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});$("#lgErr").textContent=error?loginMsg(error.message):"Falls das Konto existiert, kommt gleich eine E-Mail mit einem Link zum Passwort-Festlegen (auch im Spam-Ordner schauen)."}catch(err){$("#lgErr").textContent="Fehlgeschlagen: "+((err&&err.message)||err)}};
$("#pwForm").onsubmit=async e=>{e.preventDefault();const a=$("#pw1").value,b=$("#pw2").value;if(a.length<8){$("#pwErr").textContent="Mindestens 8 Zeichen.";return}if(a!==b){$("#pwErr").textContent="Die beiden Passwörter stimmen nicht überein.";return}
 const{error}=await sb.auth.updateUser({password:a});if(error){$("#pwErr").textContent=error.message;return}needPwNow=false;history.replaceState(null,"",location.pathname+"#kunden");afterAuth()};
$("#logout").onclick=async()=>{if(pending){ask("Noch nicht gespeichert","Es wird gerade noch gespeichert. Trotzdem abmelden?","Abmelden",async()=>{await sb.auth.signOut();location.hash=""});return}await sb.auth.signOut();location.hash=""};

/* ---------- Kund:innen ---------- */
async function loadClients(){clients=await q(sb.from("clients").select("id,name,height_cm,birth_year,sessions(session_date)").order("name"));return clients}
function renderClients(){const t=$("#q").value.trim().toLowerCase(),list=clients.filter(c=>!t||c.name.toLowerCase().includes(t));
 $("#clist").innerHTML=list.map(c=>{const ds=(c.sessions||[]).map(s=>s.session_date).sort(),last=ds.at(-1);return`<li><a href="#kunde/${c.id}"><span class="ava" aria-hidden="true">${esc(c.name.trim().split(/\s+/).slice(0,2).map(w=>w[0]||"").join("").toUpperCase())}</span><span><span class="n">${esc(c.name)}</span><span class="d">${c.height_cm?esc(c.height_cm)+" cm":"Größe fehlt"}${c.birth_year?" · Jg. "+esc(c.birth_year):""}</span></span><span class="c">${ds.length?ds.length+(ds.length==1?" Termin":" Termine")+"<br>zuletzt "+dDE(last):"noch kein Termin"}</span></a></li>`}).join("");
 $("#clEmpty").hidden=!!list.length;$("#clEmpty").textContent=clients.length?"Niemand mit diesem Namen gefunden.":"Noch keine Kund:innen angelegt. Oben „Neue Person“ antippen."}
$("#q").oninput=renderClients;
async function routeClients(){show("scrClients","actClients");crumbs([{t:"Laufschule Langefit"}]);$("#title").textContent="Kund:innen";saveState("");
 try{await loadClients();renderClients()}catch(e){fail(e,"Liste konnte nicht geladen werden")}}
$("#newClientBtn").onclick=()=>{location.hash="#kunde/neu"};

/* ---------- Profil ---------- */
let cur=null,cmpSel=[];
function cmpUpdate(){const n=cmpSel.length;$("#cmpGo").disabled=n!=2;$("#cmpHint").textContent=n==2?"":n==1?"Noch einen Termin anhaken":"Zwei Termine anhaken"}
$("#sessRows").addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.cmp;if(!id)return;cmpSel=cmpSel.filter(x=>x!=id);if(e.target.checked){cmpSel.push(id);if(cmpSel.length>2){const drop=cmpSel.shift();const box=$('#sessRows input[data-cmp="'+drop+'"]');if(box)box.checked=false}}cmpUpdate()});
$("#cmpGo").onclick=()=>{if(cmpSel.length!=2||!cur||!cur.sessions)return;const ss=cmpSel.map(id=>cur.sessions.find(s=>s.id==id)).filter(Boolean).sort((a,b)=>a.session_date<b.session_date?-1:a.session_date>b.session_date?1:(a.created_at<b.created_at?-1:1));if(ss.length==2)location.hash="#vergleich/"+ss[0].id+"/"+ss[1].id};
const avg=a=>{a=a.filter(Number.isFinite);return a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN};
function sumOf(s,v){const a=(s.analyses||[]).find(x=>x.view==v);return a&&a.summary||null}
function frontOf(s){return sumOf(s,"back")||sumOf(s,"front")}
async function routeClient(id){const my=navN;show("scrClient","actClient");cmpSel=[];cmpUpdate();crumbs([{t:"Kund:innen",href:"#kunden"}]);saveState("");
 if(id=="neu"){cur={id:null,name:"",height_cm:null,birth_year:null,notes:""};fillClient();$("#title").textContent="Neue Person";$("#actClient").hidden=true;$("#clDelete").hidden=true;$("#trend").innerHTML="";$("#sessRows").innerHTML="";$("#sessEmpty").hidden=false;$("#sessEmpty").textContent="Erst speichern, dann können Termine angelegt werden.";$("#clName").focus();return}
 try{cur=await q(sb.from("clients").select("*").eq("id",id).single());fillClient();$("#title").textContent=cur.name;$("#clDelete").hidden=false;
  const ses=await q(sb.from("sessions").select("id,session_date,mode,note,created_at,analyses(id,view,swap,slow,height_cm,summary,video_path,frames_path)").eq("client_id",id).order("session_date",{ascending:false}).order("created_at",{ascending:false}));
  if(my!=navN)return;cur.sessions=ses;renderSessions(ses);refreshOld(ses,my)}catch(e){fail(e,"Profil konnte nicht geladen werden")}}
/* Termine aus der alten Berechnung einmalig aus den gespeicherten Bewegungsdaten nachrechnen, damit der Verlauf vergleichbar bleibt */
async function refreshOld(ses,my){let n=0;for(const s of ses)for(const a of s.analyses||[]){if(!a.frames_path||(a.summary&&a.summary.calc>=A.CALC))continue;
  try{const{data,error}=await sb.storage.from(BUCKET).download(a.frames_path);if(my!=navN)return;if(error||!data)continue;const sum=A.recalc(a.view,JSON.parse(await data.text()),{swap:a.swap,slow:a.slow,height:a.height_cm||cur.height_cm,speed:a.summary&&a.summary.speed,mode:s.mode});if(!sum)continue;
   await q(sb.from("analyses").update({summary:sum}).eq("id",a.id));a.summary=sum;n++}catch(e){console.error(e)}}
 if(n&&my==navN)renderSessions(ses)}
function fillClient(){$("#clName").value=cur.name||"";$("#clHeight").value=cur.height_cm||"";$("#clBirth").value=cur.birth_year||"";$("#clNotes").value=cur.notes||""}
function renderSessions(ses){
 const tags={sideR:"SR",sideL:"SL",front:"V",back:"H"};
 const any=(s,k)=>avg((s.analyses||[]).map(a=>a.summary&&a.summary[k])),dg=(v,d)=>Number.isFinite(v)?f0(v,d)+"°":"–";
 $("#sessRows").innerHTML=ses.map(s=>{const sR=sumOf(s,"sideR"),sL=sumOf(s,"sideL"),fr=frontOf(s),spd=any(s,"speed");
  return`<tr><td><input type="checkbox" data-cmp="${s.id}" aria-label="Termin ${dDE(s.session_date)} zum Vergleich auswählen" ${cmpSel.includes(s.id)?"checked":""}></td><td><a href="#termin/${s.id}">${dDE(s.session_date)}</a><span class="d">${s.mode=="walk"?"Gehen":"Laufen"}</span></td><td>${(s.analyses||[]).map(a=>`<span class="tag" title="${esc(VN[a.view]||a.view)}">${tags[a.view]||"?"}</span>`).join("")||"–"}</td><td>${Number.isFinite(spd)?f0(spd,1)+" km/h":"–"}</td><td>${dg(fr&&fr.dR,1)} / ${dg(fr&&fr.dL,1)}</td><td>${f0(any(s,"cad"))}</td><td>${dg(fr&&fr.aR,1)} / ${dg(fr&&fr.aL,1)}</td><td>${sR||sL?f0(sR&&sR.over)+" / "+f0(sL&&sL.over)+" cm":"–"}</td><td>${dg(any(s,"trunk"),1)}</td></tr>`}).join("");
 $("#sessEmpty").hidden=!!ses.length;$("#sessEmpty").textContent="Noch keine Termine. Oben „Neuer Termin“ antippen.";
 /* Verlauf nur aus Terminen derselben Bewegungsart wie der letzte: Laufen und Gehen lassen sich nicht in einer Linie zeigen */
 const md=ses.length?ses[0].mode:"run",mx=(s,k1,k2)=>{const f=frontOf(s);return f?Math.max(f[k1]??-99,f[k2]??-99):NaN};$("#trendT").textContent=ses.length?"Verlauf "+(md=="walk"?"Gehen":"Laufen"):"Verlauf";
 const chrono=ses.filter(s=>s.mode==md).reverse(),M=[["Beckenabsenkung","°",s=>mx(s,"dR","dL"),1],["Kadenz","Schritte/min",s=>any(s,"cad"),0],["Knie nach innen","°",s=>mx(s,"aR","aL"),1],["Fuß vor der Hüfte","cm",s=>{const a=[sumOf(s,"sideR"),sumOf(s,"sideL")].map(x=>x&&x.over).filter(Number.isFinite);return a.length?Math.max(...a):NaN},0],["Rumpfvorlage","°",s=>any(s,"trunk"),1]];
 /* Gehen: andere Schwerpunkte als beim Laufen */
 if(md=="walk")M.splice(0,M.length,["Gehtempo","km/h",s=>any(s,"speed"),1],["Seitenunterschied","%",s=>{const f=frontOf(s);return f&&f.sym!=null?f.sym:NaN},0],["Kadenz","Schritte/min",s=>any(s,"cad"),0],["Oberkörper seitlich","°",s=>mx(s,"nR","nL"),1],["Beckenabsenkung","°",s=>mx(s,"dR","dL"),1]);
 $("#trend").innerHTML=M.map(([t,u,fn,d])=>{const pts=chrono.map(s=>[s.session_date,fn(s)]).filter(p=>Number.isFinite(p[1])&&p[1]>-90);if(!pts.length)return"";const last=pts.at(-1)[1],prev=pts.length>1?pts.at(-2)[1]:NaN;
  let spark="";if(pts.length>1){const ys=pts.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),rg=hi-lo||1;spark=`<svg viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="var(--tar)" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${pts.map((p,i)=>(i/(pts.length-1)*100).toFixed(1)+","+(hi==lo?21:38-(p[1]-lo)/rg*34).toFixed(1)).join(" ")}"/></svg>`}
  return`<div><span class="small muted">${t}</span><b>${f0(last,d)}${u=="°"?"°":`<small> ${u}</small>`}</b><span class="small muted">${Number.isFinite(prev)?(Math.abs(last-prev)<.5*10**-d?"unverändert":(last-prev>0?"+":"−")+f0(Math.abs(last-prev),d))+" seit "+dDE(pts.at(-2)[0]):pts.length+" Messung"}</span>${spark}</div>`}).join("")}
$("#clForm").onsubmit=async e=>{e.preventDefault();const row={name:$("#clName").value.trim(),height_cm:+$("#clHeight").value||null,birth_year:+$("#clBirth").value||null,notes:$("#clNotes").value.trim()||null};if(!row.name)return;
 try{saveState("Wird gespeichert …");if(cur.id){await q(sb.from("clients").update(row).eq("id",cur.id));Object.assign(cur,row);$("#title").textContent=row.name;saveState("Gespeichert ✓","ok")}
  else{const c=await q(sb.from("clients").insert(row).select().single());saveState("Angelegt ✓","ok");location.hash="#kunde/"+c.id}}catch(err){fail(err,"Nicht gespeichert")}};
$("#clDelete").onclick=()=>ask("Person löschen?","„"+cur.name+"“ mit allen Terminen, Videos und Messwerten endgültig löschen?","Endgültig löschen",async()=>{
 try{saveState("Wird gelöscht …");const paths=(cur.sessions||[]).flatMap(s=>(s.analyses||[]).flatMap(a=>[a.video_path,a.frames_path])).filter(Boolean);if(paths.length)await sb.storage.from(BUCKET).remove(paths);
  await q(sb.from("clients").delete().eq("id",cur.id));saveState("Gelöscht","ok");location.hash="#kunden"}catch(e){fail(e,"Löschen fehlgeschlagen")}});
$("#newRun").onclick=()=>{location.hash="#neu/"+cur.id+"/run"};$("#newWalk").onclick=()=>{location.hash="#neu/"+cur.id+"/walk"};

/* ---------- Termin ---------- */
function sessionHeader(){crumbs([{t:"Kund:innen",href:"#kunden"},{t:ctx.client.name,href:"#kunde/"+ctx.client.id}]);$("#title").textContent=(ctx.mode=="walk"?"Ganganalyse":"Laufanalyse")+" "+dDE(ctx.date)}
async function routeNew(clientId,mode){const my=navN;show("scrSession","actSession");saveState("");
 try{const c=await q(sb.from("clients").select("id,name,height_cm").eq("id",clientId).single());
  ctx={id:null,client:c,mode:mode=="walk"?"walk":"run",date:today(),note:"",rows:{}};sessionHeader();
  if(my!=navN)return;A.open({mode:ctx.mode,client:c.name,height:c.height_cm||178,date:ctx.date,note:"",tab:"aufnahme"});setTimeout(()=>{if(my==navN)A.warm()},700);saveState(c.height_cm?"":"Tipp: Körpergröße eintragen, sonst werden 178 cm angenommen.")}catch(e){fail(e,"Termin konnte nicht vorbereitet werden")}}
async function routeSession(id){const my=navN;show("scrSession","actSession");saveState("Wird geladen …");
 try{const s=await q(sb.from("sessions").select("*,clients(id,name,height_cm),analyses(id,view,swap,slow,height_cm,summary,video_path,frames_path)").eq("id",id).single());
  if(my!=navN)return;ctx={id:s.id,client:s.clients,mode:s.mode,date:s.session_date,note:s.note||"",rows:{}};sessionHeader();
  ctx.plan=s.plan||null;A.open({mode:s.mode,client:s.clients.name,height:s.clients.height_cm||178,date:s.session_date,note:s.note||"",plan:s.plan||null,tab:(s.analyses||[]).length?"ergebnis":"aufnahme"});
  const as=s.analyses||[],stale=[];for(const a of as)ctx.rows[a.view]=a;
  await Promise.all(as.map(async a=>{const[fr,vid]=await Promise.all([
    a.frames_path?sb.storage.from(BUCKET).download(a.frames_path).then(async({data,error})=>!error&&data?JSON.parse(await data.text()):null):null,
    a.video_path?sb.storage.from(BUCKET).createSignedUrl(a.video_path,4*3600).then(({data})=>data&&data.signedUrl||""):""]);
   if(my!=navN)return;A.addSaved(a.view,{frames:fr,videoUrl:vid,swap:a.swap,slow:a.slow,speed:a.summary&&a.summary.speed});if(fr&&!(a.summary&&a.summary.calc>=A.CALC))stale.push(a.view)}));
  if(my!=navN)return;A.firstWithData();saveState("");A.loadVideos();for(const v of stale)await updateRow(v,true)}catch(e){fail(e,"Termin konnte nicht geladen werden")}}
async function ensureSession(){if(ctx.id)return ctx.id;const s=await q(sb.from("sessions").insert({client_id:ctx.client.id,session_date:ctx.date,mode:ctx.mode,note:$("#note").value||null}).select("id").single());
 ctx.id=s.id;history.replaceState(null,"","#termin/"+s.id);if(ctx.plan)savePlan(ctx.plan);return s.id}
async function savePlan(p){ctx.plan=p;if(DEMO||!ctx.id)return;pending++;try{const{error}=await sb.from("sessions").update({plan:p}).eq("id",ctx.id);if(error){if(/plan/.test(error.message||""))saveState("Übungsauswahl nicht gespeichert: In Supabase fehlt noch die Spalte „plan“ (SQL-Zeile ausführen).","bad");else throw error}else saveState("Übungen gespeichert ✓","ok")}catch(e){fail(e,"Übungen nicht gespeichert")}finally{pending--}}
const extOf=f=>{const m=(f.name||"").match(/\.([a-z0-9]{2,5})$/i);return m?m[1].toLowerCase():(f.type&&f.type.includes("quicktime")?"mov":f.type&&f.type.includes("webm")?"webm":"mp4")};
async function saveView(view,file){if(DEMO){saveState("Demo-Modus: nicht gespeichert");return}
 pending++;try{const sid=await ensureSession(),d=A.get(view),old=ctx.rows[view],stamp=Date.now(),base=ctx.client.id+"/"+sid+"/"+view+"-"+stamp;
  saveState("Bewegungsdaten werden gespeichert …");
  const fp=base+".json";const r1=await sb.storage.from(BUCKET).upload(fp,new Blob([JSON.stringify(d.frames)],{type:"application/json"}),{upsert:true,contentType:"application/json"});if(r1.error)throw r1.error;
  let vp=file?null:(old&&old.video_path)||null,big=file&&file.size>MAXMB*1048576;
  if(file&&!big){saveState("Video wird hochgeladen ("+f0(file.size/1048576,0)+" MB) …");const r2=await sb.storage.from(BUCKET).upload(base+"."+extOf(file),file,{upsert:true,contentType:file.type||"video/mp4"});if(r2.error)throw r2.error;vp=base+"."+extOf(file)}
  const row=await q(sb.from("analyses").upsert({session_id:sid,view,height_cm:d.height,slow:d.slow,swap:d.swap,summary:d.summary,video_path:vp,frames_path:fp},{onConflict:"session_id,view"}).select().single());
  ctx.rows[view]=row;A.setSavedFlag(view);
  if(old){const gone=[old.video_path,old.frames_path].filter(p=>p&&p!==vp&&p!==fp);if(gone.length)await sb.storage.from(BUCKET).remove(gone)}
  saveState(big?"Messwerte gespeichert ✓ – Video größer als "+MAXMB+" MB, daher nicht gespeichert":"Gespeichert ✓ "+new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"}),big?"bad":"ok")}
 catch(e){fail(e,"Speichern fehlgeschlagen")}finally{pending--}}
const timers={};function later(k,fn,ms){clearTimeout(timers[k]);timers[k]=setTimeout(fn,ms||800)}
async function updateRow(view,quiet){const row=ctx&&ctx.rows[view];if(!row||DEMO)return;const d=A.get(view);if(!d.summary)return;pending++;
 try{await q(sb.from("analyses").update({swap:d.swap,slow:d.slow,height_cm:d.height,summary:d.summary}).eq("id",row.id));if(!quiet)saveState("Gespeichert ✓","ok")}catch(e){fail(e,"Nicht gespeichert")}finally{pending--}}
window.AnaHooks={
 onAnalyzed:(v,file)=>saveView(v,file),
 onSettings:v=>later("set-"+v,()=>updateRow(v)),
 onHeight:h=>{if(!ctx||DEMO)return;later("h",async()=>{try{await q(sb.from("clients").update({height_cm:h}).eq("id",ctx.client.id));ctx.client.height_cm=h;for(const v in ctx.rows)await updateRow(v)}catch(e){fail(e,"Größe nicht gespeichert")}})},
 onMode:m=>{if(!ctx)return;ctx.mode=m;sessionHeader();if(DEMO||!ctx.id)return;later("mode",async()=>{try{await q(sb.from("sessions").update({mode:m}).eq("id",ctx.id));for(const v in ctx.rows)await updateRow(v)}catch(e){fail(e,"Nicht gespeichert")}})},
 onNote:t=>{if(!ctx||DEMO||!ctx.id)return;saveState("…");later("note",async()=>{pending++;try{await q(sb.from("sessions").update({note:t||null}).eq("id",ctx.id));saveState("Notiz gespeichert ✓","ok")}catch(e){fail(e,"Notiz nicht gespeichert")}finally{pending--}},900)},
 onDelete:async v=>{const row=ctx&&ctx.rows[v];if(!row||DEMO)return;pending++;try{await q(sb.from("analyses").delete().eq("id",row.id));const p=[row.video_path,row.frames_path].filter(Boolean);if(p.length)await sb.storage.from(BUCKET).remove(p);delete ctx.rows[v];saveState("Gelöscht","ok")}catch(e){fail(e,"Löschen fehlgeschlagen")}finally{pending--}},
 confirm:(msg,cb)=>ask("Löschen?",msg,"Löschen",cb),
 onPlan:p=>{if(!ctx)return;ctx.plan=p;later("plan",()=>savePlan(p),700)}};

/* ---------- Vorher-nachher ---------- */
async function loadSessionData(id){const s=await q(sb.from("sessions").select("*,clients(id,name,height_cm),analyses(id,view,swap,slow,height_cm,summary,video_path,frames_path)").eq("id",id).single());
 const views={};await Promise.all((s.analyses||[]).map(async a=>{let frames=null,url="";
  if(a.frames_path){const{data,error}=await sb.storage.from(BUCKET).download(a.frames_path);if(!error&&data)frames=A.unpack(JSON.parse(await data.text()))}
  if(a.video_path){const{data}=await sb.storage.from(BUCKET).createSignedUrl(a.video_path,4*3600);url=data&&data.signedUrl||""}
  if(frames)views[a.view]={frames,url,swap:a.swap,slow:a.slow,speed:a.summary&&a.summary.speed,height:a.height_cm||s.clients.height_cm||178}}));
 return{s,views}}
async function routeCompare(a,b){show("scrCompare");saveState("Termine werden geladen …");
 try{const[A1,B1]=await Promise.all([loadSessionData(a),loadSessionData(b)]);const c=A1.s.clients;
  crumbs([{t:"Kund:innen",href:"#kunden"},{t:c.name,href:"#kunde/"+c.id}]);$("#title").textContent="Vorher-nachher-Vergleich";
  if(A1.s.mode!=B1.s.mode)saveState("Hinweis: Ein Termin ist Laufen, der andere Gehen.","bad");else saveState("");
  Cmp.open({client:c.name,mode:B1.s.mode,A:{date:A1.s.session_date,note:A1.s.note,plan:A1.s.plan,views:A1.views},B:{date:B1.s.session_date,note:B1.s.note,plan:B1.s.plan,views:B1.views}})}
 catch(e){fail(e,"Vergleich konnte nicht geladen werden")}}
window.addEventListener("beforeunload",e=>{if(pending||A.busy()){e.preventDefault();e.returnValue=""}});

/* ---------- Navigation ---------- */
async function route(){navN++;
 if(DEMO){show("scrSession","actSession");crumbs([{t:"Laufschule Langefit"}]);$("#title").textContent="Lauf- und Ganganalyse";ctx={id:null,client:{name:"Beispiel"},mode:A.mode(),date:today(),rows:{}};return}
 if(!user||needPwNow){showLogin();return}
 if(!team){showLogin(teamErr?"Angemeldet als "+user.email+", aber die Teamliste konnte nicht gelesen werden ("+teamErr+"). Bitte die Datenbank-Freigaben prüfen (supabase/schema.sql, Abschnitt 5b).":"Du bist als "+user.email+" angemeldet, aber noch nicht für das Team freigeschaltet. Bitte die Inhaberin bzw. den Inhaber, deine E-Mail-Adresse in der Teamliste einzutragen.");$("#whoAm").hidden=false;return}
 if(A.busy()){saveState("Bitte warten, bis die Erkennung fertig ist.","bad");return}
 if(!location.hash.startsWith("#vergleich/"))Cmp.close();
 const h=decodeURIComponent(location.hash.slice(1)),[a,b,c]=h.split("/");
 if(a=="kunde"&&b)return routeClient(b);
 if(a=="termin"&&b)return routeSession(b);
 if(a=="neu"&&b)return routeNew(b,c);
 if(a=="vergleich"&&b&&c)return routeCompare(b,c);
 return routeClients()}
window.addEventListener("hashchange",route);
function start(){if(DEMO){$("#demoBanner").hidden=false;A.demo();route()}}
async function afterAuth(){team=false;
 if(user){$("#whoMail").textContent=user.email;$("#whoAm").hidden=false;teamErr="";try{const r=await q(sb.from("team_members").select("email").limit(1));team=r.length>0}catch(e){team=false;console.error(e);teamErr=(e&&e.message)||String(e)}}
 else $("#whoAm").hidden=true;
 route()}
if(sb)sb.auth.onAuthStateChange((ev,session)=>{const u=session&&session.user||null;if(ev=="PASSWORD_RECOVERY")needPwNow=true;
 if(!inited||(u&&u.id)!==(user&&user.id)){inited=true;user=u;setTimeout(afterAuth,0)}else if(ev=="PASSWORD_RECOVERY")route()});
start();
})();
