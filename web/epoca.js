/* Época 2027: prioridades das provas, fases semana a semana, horas-alvo e alertas. São regras simples de periodização. */
let qPri={},qFor="",qSrc=null,qErr=false,qMonth=null;
const qKey=()=>"prioridade:"+uid;
function qLoad(){if(qFor===uid&&qSrc===acts)return;qFor=uid;qSrc=acts;const who=uid;let local={};try{local=JSON.parse(localStorage.getItem(qKey()))||{}}catch(e){}qPri=local;
 sb.from("races").select("*").eq("user_id",who).then(r=>{if(who!==uid||r.error)return;for(const x of r.data||[])if(x.priority)qPri[x.id]=x.priority;render()},()=>{})}
function qSet(r,p){qPri[r[0]]=p;try{localStorage.setItem(qKey(),JSON.stringify(qPri))}catch(e){}
 sb.from("races").upsert({user_id:uid,id:r[0],date:r[1],name:r[2],info:r[3],choice:choices[r[0]]||null,priority:p},{onConflict:"user_id,id"}).then(x=>{qErr=!!x.error;extras()});extras()}
const qRaces=()=>races().filter(r=>r[1].startsWith("2027")&&choices[r[0]]=="vou");
const qP=r=>qPri[r[0]]||"B";
const qAdd=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const qMon=d=>qAdd(d,-((d.getDay()+6)%7));
const qWeekOf=date=>iso(qMon(day(date)));
/* prova longa pede mais afinação */
const qLong=r=>/t100|standard|média|media|longa|70\.3|ironman/i.test(r[2]+" "+(r[3]||""));
const qPhases={prova:["Semana de prova","#e5674f",.5,"Volume baixo, algumas acelerações curtas e material preparado."],
 afina:["Afinação","#f59e0b",.65,"Reduz o volume e mantém um pouco de intensidade."],
 espec:["Específico","#8a7be0",1.15,"Ritmo de prova e transições: treinos encadeados."],
 constr:["Construção","#3987e5",1.1,"Sobe o volume aos poucos; um treino forte por modalidade."],
 base:["Base","#199e70",1,"Volume fácil, técnica na natação e força 2 vezes por semana."],
 desc:["Descarga","#6fc3df",.7,"Semana leve para assimilar o treino."],
 recup:["Recuperação","#99a3b3",.55,"Descanso e treinos muito fáceis."],
 trans:["Transição","#5b6472",.5,"Pausa da época: mexe-te por prazer."]};
function qWeeks(){const out=[],list=qRaces(),end=day("2027-12-31");const A=list.filter(r=>qP(r)=="A"),lastRace=list.length?list[list.length-1]:null;
 for(let m=qMon(day("2027-01-01"));m<=end;m=qAdd(m,7)){const key=iso(m),sun=iso(qAdd(m,6)),here=list.filter(r=>r[1]>=key&&r[1]<=sun);out.push({mon:m,key,here,phase:null})}
 const at=date=>out.findIndex(w=>w.key==qWeekOf(date));
 for(const r of A){const i=at(r[1]);if(i<0)continue;const taper=qLong(r)?1:0;
  for(let k=1;k<=taper+10;k++){const w=out[i-k];if(!w||w.phase)continue;const p=k<=taper?"afina":k<=taper+4?"espec":"constr";w.phase=p}
  if(out[i+1]&&!out[i+1].phase)out[i+1].phase="recup"}
 let since=0;out.forEach(w=>{if(w.here.length)w.phase=w.here.some(r=>qP(r)!="C")?"prova":w.phase||"base";
  if(!w.phase)w.phase=lastRace&&w.mon.getMonth()>=9&&w.key>qWeekOf(lastRace[1])?"trans":"base";
  if(["base","constr","espec"].includes(w.phase)){if(++since%4==0)w.phase="desc"}else since=0});
 return out}
function qBase(){const w=aWeeks(8).filter(x=>x>0);return w.length>=3?sum(w,x=>x)/w.length:null}
function qCap(){const m=(pAth&&pAth.m)||{};return m.train_days&&m.session_min?m.train_days*m.session_min/60:null}
function qHours(p){const b=qBase();if(b==null)return null;let h=b*qPhases[p][2];const c=qCap();if(c)h=Math.min(h,c);return Math.round(h*2)/2}
const qReal=w=>sum(done().filter(a=>a.date>=w.key&&a.date<=iso(qAdd(w.mon,6))),x=>x.min)/60;
function qWarn(){const l=qRaces(),out=[];for(let i=1;i<l.length;i++){const d=Math.round((day(l[i][1])-day(l[i-1][1]))/DAY);if(d<=8)out.push(l[i-1][2]+" e "+l[i][2]+": "+(d==0?"no mesmo dia":d+(d==1?" dia":" dias")+" de intervalo")+".")}
 const A=l.filter(r=>qP(r)=="A");if(A.length>3)out.push("Tens "+A.length+" provas A. Com mais de 3 é difícil chegar bem a todas.");
 for(let i=1;i<A.length;i++){const d=Math.round((day(A[i][1])-day(A[i-1][1]))/DAY);if(d<42)out.push("Duas provas A com "+d+" dias de intervalo ("+A[i-1][2]+" e "+A[i][2]+"): não há tempo para voltar a construir forma.")}
 return out}
const qDay=d=>d.toLocaleDateString("pt-PT",{day:"numeric",month:"short"});
function qChip(p){const s=el("span"),i=el("i",null,"key");i.style.background=qPhases[p][1];s.append(i,qPhases[p][0]);return s}
/* foco da semana, no Início */
function qNow(top){const w=qWeeks();if(!qRaces().length)return;const i=w.findIndex(x=>x.key==iso(qMon(today()))),cur=w[i<0?0:i];if(!cur)return;
 const s=el("section");s.append(el("h2",i<0?"A época 2027 começa assim":"O foco desta semana"));const h=top.querySelector(".hero");h?h.after(s):top.prepend(s);
 s.append(el("div",qPhases[cur.phase][0],"big"),el("p",qPhases[cur.phase][3]));const t=qHours(cur.phase);
 if(t!=null)s.append(xBarRow("Horas",i<0?0:Math.min(1,qReal(cur)/t),qPhases[cur.phase][1],i<0?"alvo "+xN(t,1)+" h":xN(qReal(cur),1)+" de "+xN(t,1)+" h"),el("div","Divisão de referência: "+[["bicicleta",.45],["corrida",.35],["natação",.2]].map(([n,f])=>n+" "+dur(Math.round(t*60*f/5)*5)).join(" · ")+". O plano do treinador manda.","mut"))}
function qIcs(){const esc=t=>String(t).replace(/[\\;,]/g,m=>"\\"+m).replace(/\n/g," "),d=x=>x.replace(/-/g,""),L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Dashboard do Atleta//PT"];
 for(const r of qRaces())L.push("BEGIN:VEVENT","UID:"+r[0]+"-2027@dashboard-atleta","DTSTAMP:"+d(iso(today()))+"T000000Z","DTSTART;VALUE=DATE:"+d(r[1]),"DTEND;VALUE=DATE:"+d(iso(qAdd(day(r[1]),1))),"SUMMARY:"+esc("["+qP(r)+"] "+r[2]),"DESCRIPTION:"+esc(r[3]||""),"END:VEVENT");
 L.push("END:VCALENDAR");const a=el("a");a.href=URL.createObjectURL(new Blob([L.join("\r\n")],{type:"text/calendar"}));a.download="provas-2027.ics";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function qSeason(box){const s=xSec(box,"Época 2027"),list=qRaces();
 if(!list.length){s.append(el("p","Marca \"Vou\" nas provas de 2027, no separador Prova. O plano da época nasce daí.","mut"));return}
 const w=qWeeks(),g=el("div",null,"kpis"),A=list.filter(r=>qP(r)=="A"),total=sum(w,x=>qHours(x.phase)||0);
 g.append(xTile(String(list.length),"provas"),xTile(String(A.length),"prioridade A"));if(qBase()!=null)g.append(xTile(xN(total),"horas previstas"));s.append(g);
 s.append(el("p","A = a que mais conta (até 3). B = faz-se bem, sem parar o treino. C = serve de treino.","mut"));
 for(const r of list){const row=el("div",null,"race"),i=el("div");i.style.flex="1 1 160px";i.append(el("b",r[2]),el("div",qDay(day(r[1])),"mut"));const bt=el("div",null,"row");
  for(const p of["A","B","C"]){const b=el("button",p,qP(r)==p?"on":"");b.type="button";b.setAttribute("aria-pressed",qP(r)==p);b.onclick=()=>qSet(r,p);bt.append(b)}row.append(i,bt);s.append(row)}
 if(qErr)s.append(el("p","A prioridade ficou só neste aparelho. Para a guardar em todos, corre de novo o schema.sql.","mut"));
 if(!A.length)s.append(el("p","⚠ Sem prova A não há fases de construção e afinação. Escolhe pelo menos uma."));
 for(const t of qWarn())s.append(el("p","⚠ "+t));
 const ex=el("button","Juntar provas ao calendário do telemóvel");ex.type="button";ex.onclick=qIcs;s.append(ex)}
function qPlan(box){if(!qRaces().length)return;const w=qWeeks(),s=xSec(box,"Época 2027 semana a semana");
 const keys=Object.keys(qPhases);if(qBase()!=null){xStack(s,w.map(x=>qDay(x.mon)),w.map(x=>keys.map(k=>k==x.phase?qHours(k):0)),keys.map(k=>qPhases[k][1]),i=>qDay(w[i].mon)+": "+qPhases[w[i].phase][0]+", "+xN(qHours(w[i].phase),1)+" h",  "Horas-alvo por semana em 2027")}
 else s.append(el("p","Faltam pelo menos 3 semanas de treinos para calcular as horas-alvo.","mut"));
 const k=el("div",null,"row mut");for(const p of keys)k.append(qChip(p));s.append(k);
 if(qBase()!=null)s.append(el("p","Partem da tua média de "+xN(qBase(),1)+" h por semana"+(qCap()?", sem passar as "+xN(qCap(),1)+" h que indicaste ter.":". Indica a disponibilidade em Mais para eu a respeitar."),"mut"));
 const now=today();if(qMonth==null)qMonth=now.getFullYear()==2027?now.getMonth():0;
 const sel=el("select");sel.setAttribute("aria-label","Mês");for(let m=0;m<12;m++){const o=el("option",new Date(2027,m,15).toLocaleDateString("pt-PT",{month:"long"}));o.value=m;sel.append(o)}sel.value=qMonth;sel.onchange=()=>{qMonth=+sel.value;extras()};s.append(sel);
 for(const x of w.filter(x=>{const t=qAdd(x.mon,3);return t.getFullYear()==2027&&t.getMonth()==qMonth||x.here.some(r=>day(r[1]).getMonth()==qMonth)})){const row=el("div",null,"race"),i=el("div"),v=el("div"),h=qHours(x.phase);i.style.flex="1 1 190px";v.style.textAlign="right";
  const t=el("b");t.append(qChip(x.phase));i.append(el("div",qDay(x.mon)+" a "+qDay(qAdd(x.mon,6)),"mut"),t);for(const r of x.here)i.append(el("div",qP(r)+" · "+r[2]));
  if(h!=null)v.append(el("div",xN(h,1)+" h","big"));if(x.mon<=now)v.append(el("div","feito "+xN(qReal(x),1)+" h","mut"));row.append(i,v);s.append(row)}
 s.append(el("p","Regras gerais: 4 semanas específicas e até 6 de construção antes de cada prova A, e uma descarga a cada 4 semanas. O treinador tem a última palavra.","mut"))}
function qSections(top){qLoad();qSeason(top);qPlan(top);qNow(top)}
