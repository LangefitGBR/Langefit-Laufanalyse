/* Auffälligkeiten erkennen, Übungen vorschlagen, Werte verständlich erklären.
   Den Übungskatalog (EX) und die Regeln (findings) kann das Team hier anpassen. */
(function(){
const EX={
 metronom:{t:"Kadenz-Training mit Metronom",d:"3× pro Woche in lockeren Läufen 5–10 Minuten, Metronom auf etwa 5 % mehr als die aktuelle Kadenz",c:"Kürzere, schnellere Schritte; der Fuß landet näher unter dem Körper."},
 askip:{t:"A-Skips",d:"3× 20 m vor dem Lauf",c:"Knie anheben, Fuß aktiv unter dem Körper aufsetzen."},
 hills:{t:"Kurze Bergsprints",d:"6–8× 10 Sekunden, 1× pro Woche",c:"Bergauf landet der Fuß fast automatisch unter dem Körper."},
 pogo:{t:"Pogo-Hops",d:"3× 20 Sprünge",c:"Kurzer, federnder Bodenkontakt aus dem Sprunggelenk."},
 rope:{t:"Seilspringen",d:"3× 1 Minute",c:"Leise, weiche Landung auf dem Vorfuß."},
 clam:{t:"Clamshells mit Miniband",d:"3× 15 pro Seite",c:"Becken stabil halten, Knie öffnen ohne nach hinten zu kippen."},
 monster:{t:"Seitgehen mit Miniband",d:"3× 10 m pro Richtung",c:"Knie bleiben über den Füßen, Spannung im Band halten."},
 stepdown:{t:"Step-downs vor dem Spiegel",d:"3× 10 pro Seite",c:"Langsam absenken, das Knie bleibt über dem zweiten Zeh."},
 slsquat:{t:"Einbeinige Kniebeuge",d:"3× 8 pro Seite",c:"Knie zeigt nach vorne, Becken bleibt waagerecht."},
 hiphike:{t:"Beckenheben auf der Stufe (Hip Hikes)",d:"3× 12 pro Seite",c:"Auf einem Bein stehen, freie Beckenseite langsam senken und wieder anheben."},
 sideplank:{t:"Seitstütz mit Beinabspreizen",d:"3× 8–10 pro Seite",c:"Körper in einer Linie, oberes Bein kontrolliert heben."},
 balance:{t:"Einbeinstand mit Störung",d:"3× 30 Sekunden pro Seite",c:"Becken waagerecht halten, z. B. dabei einen Ball werfen."},
 deadbug:{t:"Dead Bugs",d:"3× 10 pro Seite",c:"Der untere Rücken bleibt am Boden."},
 hipflex:{t:"Hüftbeuger-Dehnung im Ausfallschritt",d:"2× 45 Sekunden pro Seite",c:"Becken aufrichten, Gesäß anspannen."},
 wall:{t:"Wand-Lehne-Drill",d:"3× 20 Sekunden",c:"Der ganze Körper als gerade Linie leicht nach vorne geneigt, aus dem Sprunggelenk."},
 suitcase:{t:"Einseitiges Tragen (Suitcase Carry)",d:"3× 20 m pro Seite",c:"Gewicht auf einer Seite tragen, ohne zur Seite zu kippen."},
 line:{t:"Laufen an einer Linie",d:"3× 30 m",c:"Die Linie liegt zwischen den Füßen: links landet links, rechts landet rechts."},
 split:{t:"Bulgarian Split Squats",d:"3× 8 pro Seite, schwächere Seite zuerst",c:"Kontrolliert absenken, Knie stabil über dem Fuß."},
 hops:{t:"Einbeinige Sprünge",d:"3× 10 pro Seite",c:"Leise und stabil landen; beide Seiten vergleichen."},
 spanish:{t:"Exzentrische Kniebeugen",d:"3× 10, 3 Sekunden absenken",c:"Langsam nach unten, Kraft für die Landephase aufbauen."},
 tandem:{t:"Tandemstand",d:"3× 30 Sekunden pro Seite, täglich",c:"Füße hintereinander wie auf einer Linie, anfangs mit Halt an der Arbeitsplatte."},
 sts:{t:"Aufstehen vom Stuhl ohne Hände",d:"3× 10, 3× pro Woche",c:"Zügig aufstehen, langsam und kontrolliert wieder hinsetzen."},
 tandemwalk:{t:"Seiltänzergang",d:"4× 10 Schritte, täglich",c:"An der Wand entlang, die Ferse direkt vor die Zehen des anderen Fußes setzen."},
 /* Übungen für Gangpatient:innen: mit Halt, ohne Sprünge */
 heel2:{t:"Wadenheben mit beiden Beinen",d:"3× 12, täglich",c:"Mit Halt an der Arbeitsplatte: ganz hoch, langsam ab."},
 hipabd:{t:"Bein seitlich abheben im Stand",d:"3× 10 pro Seite",c:"Mit Halt: aufrecht bleiben, das Becken nicht kippen."},
 bridge:{t:"Brücke in Rückenlage",d:"3× 10",c:"Gesäß anspannen, Becken heben, kurz halten, langsam senken."},
 hold1:{t:"Einbeinstand mit Halt",d:"3× 20 Sekunden pro Seite, täglich",c:"Eine Hand an der Arbeitsplatte, nach und nach weniger festhalten."},
 stepup:{t:"Auf eine niedrige Stufe steigen",d:"3× 8 pro Seite",c:"Am Geländer: ganzer Fuß auf der Stufe, langsam wieder absteigen."},
 shift:{t:"Gewicht verlagern",d:"3× 10 pro Seite, täglich",c:"Hüftbreit stehen, das Gewicht langsam ganz auf ein Bein bringen, dann auf das andere."},
 march:{t:"Knie heben im Stand",d:"3× 10 pro Seite",c:"Mit Halt: Knie abwechselnd bis Hüfthöhe, die Fußspitze anziehen."},
 toeup:{t:"Fußspitzen anheben",d:"3× 15, im Sitzen oder Stehen",c:"Die Fersen bleiben am Boden, die Fußspitzen kräftig hochziehen."},
 over:{t:"Über kleine Hindernisse steigen",d:"5× 4 Hindernisse",c:"Neben einer Wand oder mit Begleitung, z. B. über zusammengerollte Handtücher."},
 upright:{t:"Aufrichten an der Wand",d:"3× 30 Sekunden, täglich",c:"Rücken und Hinterkopf an die Wand, Brustbein heben, ruhig atmen."},
 calf:{t:"Einbeiniges Wadenheben",d:"3× 15 pro Seite",c:"Ganz hoch, langsam ab."}
};
const EXPL={
 speed:"Das Tempo auf dem Laufband während der Aufnahme.",
 stepLen:"Wie weit du mit jedem Schritt kommst.",
 cad:"Wie viele Schritte du pro Minute machst. Eine etwas höhere Kadenz senkt oft die Belastung bei jeder Landung.",
 ct:"Wie lange dein Fuß bei jedem Schritt am Boden ist.",
 flight:"Wie lange du zwischen zwei Schritten in der Luft bist.",
 kIC:"Wie stark dein Knie gebeugt ist, wenn der Fuß aufsetzt. Ein leicht gebeugtes Knie federt die Landung ab.",
 kSt:"Wie tief du nach dem Aufsetzen ins Knie gehst.",
 kSw:"Wie stark du das Bein beim Nach-vorne-Schwingen anbeugst.",
 trunk:"Wie stark sich dein Oberkörper nach vorne neigt.",
 shank:"Wie weit der Unterschenkel beim Aufsetzen nach vorne zeigt. Große Werte heißen: Der Fuß landet weit vor dem Körper.",
 over:"Wie weit die Ferse beim Aufsetzen vor der Hüfte landet.",
 osc:"Wie stark du dich bei jedem Schritt auf und ab bewegst.",
 sym:"Unterschied zwischen rechtem und linkem Bein bei der Bodenkontaktzeit.",
 fppa:"Ob dein Knie beim Aufsetzen nach innen fällt.",
 drop:"Ob dein Becken auf der Seite des freien Beins absinkt.",
 lean:"Ob dein Oberkörper zur Seite des Standbeins kippt.",
 sw:"Wie breit deine Füße auseinander landen.",
 cross:"Wie oft ein Fuß über die Mitte des Körpers landet."
};
const has=(s,k)=>s&&Number.isFinite(s[k]);
const sideTxt=(r,l)=>r&&l?"beidseitig":r?"rechts":l?"links":"";
/* sums: {sideR,sideL,front,back} → Zusammenfassungen (res.sum); mode: run|walk */
function findings(mode,sums){
 const run=mode=="run",F=[],R=k=>LF.ref(mode,"side")[k],RF=k=>LF.ref(mode,"front")[k];
 const sides=["sideR","sideL"].filter(v=>sums[v]),front=sums.back||sums.front,all=Object.values(sums).filter(Boolean);
 const any=(arr,fn)=>arr.some(fn),hi=(v,r)=>Number.isFinite(v)&&r&&r[1]!=null&&v>r[1],lo=(v,r)=>Number.isFinite(v)&&r&&r[0]!=null&&v<r[0];
 const O=LF.overall(sums),cadM=O.cad;
 if(run&&lo(cadM,R("cad")))F.push({id:"cad",t:"Niedrige Kadenz",w:`Mit ${Math.round(cadM)} Schritten pro Minute machst du eher wenige, lange Schritte. Das geht oft mit härteren Landungen einher.`,ex:["metronom","askip","rope"]});
 const os=sides.filter(v=>hi(sums[v].over,R("over"))||hi(sums[v].shank,R("shank")));
 if(run&&os.length)F.push({id:"over",t:"Fuß landet weit vor dem Körper",w:`Beim Aufsetzen landet der Fuß ${sideTxt(os.includes("sideR"),os.includes("sideL"))} deutlich vor der Hüfte (Overstriding). Das bremst bei jedem Schritt und belastet Knie und Schienbein.`,ex:["metronom","askip","hills"]});
 if(hi(O.osc,R("osc")))F.push({id:"osc",t:"Viel Auf-und-Ab-Bewegung",w:"Du bewegst dich bei jedem Schritt stark nach oben und unten. Diese Energie fehlt für den Vortrieb.",ex:run?["metronom","pogo","rope"]:["balance","calf"]});
 const deep=sides.filter(v=>hi(sums[v].kSt,R("kSt"))),stiff=sides.filter(v=>lo(sums[v].kSt,R("kSt")));
 if(deep.length)F.push({id:"deep",t:"Tiefes Einsinken im Knie",w:`Nach dem Aufsetzen gehst du ${sideTxt(deep.includes("sideR"),deep.includes("sideL"))} sehr tief ins Knie. Mehr Kraft in Oberschenkel und Gesäß stabilisiert die Landung.`,ex:["spanish","split","stepdown"]});
 if(run&&stiff.length)F.push({id:"stiff",t:"Wenig Federung im Knie",w:`Dein Knie ${sideTxt(stiff.includes("sideR"),stiff.includes("sideL"))} gibt beim Landen kaum nach. Die Stöße werden dadurch weniger abgefedert.`,ex:["pogo","rope","calf"]});
 const trM=O.trunk;
 if(hi(trM,R("trunk")))F.push({id:"trunkfwd",t:"Starke Vorlage des Oberkörpers",w:"Dein Oberkörper neigt sich deutlich nach vorne. Oft steckt ein verkürzter Hüftbeuger oder eine schwache Rumpfmuskulatur dahinter.",ex:["hipflex","deadbug"]});
 if(run&&lo(trM,R("trunk")))F.push({id:"trunkup",t:"Sehr aufrechter Oberkörper",w:"Du läufst fast senkrecht oder leicht nach hinten geneigt. Eine leichte Vorlage aus dem Sprunggelenk erleichtert den Vortrieb.",ex:["wall"]});
 if(front){const r=hi(front.aR,RF("fppa")),l=hi(front.aL,RF("fppa"));if(r||l)F.push({id:"valgus",side:sideTxt(r,l),t:"Knie fällt nach innen ("+sideTxt(r,l)+")",w:"Beim Aufsetzen knickt dein Knie nach innen. Kräftige Hüftabduktoren und Außenrotatoren halten das Knie über dem Fuß.",ex:["clam","monster","stepdown","slsquat"]});
  const dr=hi(front.dR,RF("drop")),dl=hi(front.dL,RF("drop"));if(dr||dl)F.push({id:"drop",side:sideTxt(dr,dl),t:"Becken sinkt ab (Standbein "+sideTxt(dr,dl)+")",w:"Wenn du auf einem Bein stehst, sinkt das Becken auf der anderen Seite ab. Das deutet auf einen schwachen mittleren Gesäßmuskel hin.",ex:["hiphike","sideplank","balance"]});
  const nr=run?hi(front.lean,RF("lean")):hi(front.nR,RF("lean")),nl=run?nr:hi(front.nL,RF("lean"));if(nr||nl)F.push({id:"lean",t:run?"Oberkörper kippt zur Seite":"Oberkörper kippt zur Seite ("+sideTxt(nr,nl)+")",w:"Dein Oberkörper weicht bei jedem Schritt zur Seite des Standbeins aus.",ex:["sideplank","suitcase"]});
  if(lo(front.sw,RF("sw"))||hi(front.cross,RF("cross")))F.push({id:"cross",t:"Füße landen eng oder über der Mitte",w:"Deine Füße landen sehr nah an oder über der Körpermitte. Das bringt Becken und Knie unter Spannung.",ex:["line","monster"]})}
 const asym=!run?O.sym>5+Math.max(0,...all.map(LF.symTol)):any(all,s=>hi(s.sym,LF.refFor(mode,"side","sym",s)))||(sums.sideR&&sums.sideL&&Number.isFinite(sums.sideR.ct)&&Number.isFinite(sums.sideL.ct)&&Math.abs(sums.sideR.ct-sums.sideL.ct)/((sums.sideR.ct+sums.sideL.ct)/2)*100>5+Math.max(LF.symTol(sums.sideR),LF.symTol(sums.sideL)));
 if(asym)F.push({id:"asym",t:"Unterschied zwischen rechts und links",w:run?"Ein Bein bleibt deutlich länger am Boden als das andere. Einbeiniges Kraft- und Sprungtraining gleicht das aus.":`Das ${O.symSide=="R"?"rechte":"linke"} Bein steht deutlich kürzer am Boden als das andere. Das passt zu Schonung, Schmerz oder Schwäche auf dieser Seite.`,ex:["hops","split"]});
 if(!run&&window.GaitSafety){const g=GaitSafety.assess(sums);if(g.level=="r"||g.bad)F.push({id:"gait",t:"Hinweise auf einen unsicheren Gang",w:"Mehrere Gangmerkmale wie Tempo, Gleichmäßigkeit oder Spur sprechen für ein unsicheres Gleichgewicht. Kraft- und Gleichgewichtstraining senkt das Sturzrisiko nachweislich.",ex:["sts","tandem","tandemwalk","calf","balance"]})}
 if(!run&&O.shuffle)F.push({id:"shuffle",t:"Füße heben kaum ab",w:"Beim Vorschwingen bleiben die Füße sehr nah am Boden. Das erhöht die Gefahr zu stolpern. Bitte im Video gegenprüfen.",ex:["march","toeup","over"]});
 const sw=run?[]:sides.filter(v=>Number.isFinite(sums[v].kSw)&&sums[v].kSw<48);
 if(sw.length)F.push({id:"swing",t:"Knie beugt beim Vorschwingen wenig ("+sideTxt(sw.includes("sideR"),sw.includes("sideL"))+")",w:"Das Bein schwingt fast gestreckt nach vorne. Dadurch bleibt der Fuß eher hängen oder das Bein wird seitlich herumgeführt.",ex:["march","over","sts"]});
 /* beim Gehen: Übungen mit Halt statt Sprung- und Einbeinübungen */
 const W={gait:["sts","tandem","heel2","hold1"],drop:["hipabd","bridge","hold1"],valgus:["hipabd","bridge","stepup"],osc:["heel2","shift"],deep:["sts","bridge","stepup"],trunkfwd:["upright","bridge","hipflex"],lean:["hipabd","shift","hold1"],cross:["hipabd","tandem"],asym:["shift","stepup","hold1"]};
 if(!run)for(const f of F)if(W[f.id])f.ex=W[f.id];
 /* Reihenfolge nach Bedeutung: was am stärksten mit Beschwerden zusammenhängt oder sich am leichtesten ändern lässt, zuerst */
 const P=run?["drop","valgus","cad","over","trunkfwd","lean","asym","cross","osc","deep","stiff","trunkup"]:["gait","shuffle","asym","swing","lean","drop","trunkfwd","valgus","cross","deep","osc"],pr=f=>{const i=P.indexOf(f.id);return i<0?99:i};
 return F.sort((a,b)=>pr(a)-pr(b))}
window.Advice={EX,EXPL,findings};
})();
