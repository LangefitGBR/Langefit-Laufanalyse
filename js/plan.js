/* Auffälligkeiten und Übungen im Termin: anzeigen, an- und abwählen, eigene Hinweise, speichern über AnaHooks.onPlan */
(function(){
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let plan={off:[],exOff:[],extra:""},last=[];
const norm=p=>({off:Array.isArray(p&&p.off)?p.off:[],exOff:Array.isArray(p&&p.exOff)?p.exOff:[],extra:p&&typeof p.extra=="string"?p.extra:""});
function save(){const H=window.AnaHooks||{};H.onPlan&&H.onPlan(JSON.parse(JSON.stringify(plan)))}
/* jede Übung nur einmal zeigen: bei der ersten ausgewählten Auffälligkeit, zu der sie passt */
function uniq(F){const seen=new Set();return F.map(f=>{if(plan.off.includes(f.id))return f;const ex=f.ex.filter(x=>!seen.has(x));ex.forEach(x=>seen.add(x));return{...f,ex,again:f.ex.length-ex.length}})}
function render(){if(!window.Ana||!$("#adv"))return;const F=uniq(Advice.findings(Ana.mode(),Ana.sums()));last=F;
 if(document.activeElement!==$("#extra"))$("#extra").value=plan.extra||"";
 if(!F.length){$("#adv").innerHTML=Object.keys(Ana.sums()).length?'<p class="muted">Keine deutlichen Auffälligkeiten in den aufgenommenen Ansichten. Eigene Übungen unten eintragen.</p>':'<p class="muted">Sobald ein Video ausgewertet ist, erscheinen hier Auffälligkeiten mit passenden Übungen.</p>';return}
 $("#adv").innerHTML=F.map(f=>{const on=!plan.off.includes(f.id);return`<div class="advc${on?"":" off"}"><label class="advh"><input type="checkbox" data-f="${f.id}" ${on?"checked":""}><span><b>${esc(f.t)}</b><span class="small muted">${esc(f.w)}</span></span></label>
  <ul>${f.ex.map(x=>{const e=Advice.EX[x],k=f.id+":"+x,eon=!plan.exOff.includes(k);return e?`<li><label><input type="checkbox" data-e="${k}" ${eon?"checked":""} ${on?"":"disabled"}><span><b>${esc(e.t)}</b> · ${esc(e.d)}<br><span class="small muted">${esc(e.c)}</span></span></label></li>`:""}).join("")}</ul>${on&&f.again?`<span class="small muted">${f.again==1?"Eine weitere passende Übung steht":f.again+" weitere passende Übungen stehen"} schon oben.</span>`:""}</div>`}).join("");
}
document.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.f){const id=t.dataset.f;plan.off=plan.off.filter(x=>x!=id);if(!t.checked)plan.off.push(id);render();window.Result&&Result.render();save()}
 else if(t.dataset&&t.dataset.e){const k=t.dataset.e;plan.exOff=plan.exOff.filter(x=>x!=k);if(!t.checked)plan.exOff.push(k);save()}});
let tm=null;document.addEventListener("input",e=>{if(e.target.id=="extra"){plan.extra=e.target.value;clearTimeout(tm);tm=setTimeout(save,900)}});
/* ausgewählte Auffälligkeiten mit Übungen, für den Bericht */
function selected(){return last.filter(f=>!plan.off.includes(f.id)).map(f=>({...f,exercises:f.ex.filter(x=>!plan.exOff.includes(f.id+":"+x)).map(x=>Advice.EX[x]).filter(Boolean)}))}
window.Plan={set(p){plan=norm(p);render()},get:()=>JSON.parse(JSON.stringify(plan)),render,selected,extra:()=>plan.extra||""};
})();
