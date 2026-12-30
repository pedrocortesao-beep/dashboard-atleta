/* Painel visual: prova alvo, indicadores, semanas, carga, distribuição, zonas, plano e recuperação.
   Usa as variáveis globais da página. Só mostra valores calculados a partir de dados existentes. */
let xWeeks=8,xSport="all";
const xC={swim:"var(--swim)",bike:"var(--bike)",run:"var(--run)",strength:"var(--mut)",other:"var(--mut)"};
const xZ=["#cfe0f7","#9cc0f0","#6aa0e8","#3987e5","#2a6bc0"];
const xN=(v,d=0)=>v.toFixed(d).replace(".",",");
const xDm=d=>d.getDate()+"/"+(d.getMonth()+1);
const xBack=n=>{const d=today();d.setDate(d.getDate()-n);return d};
const xDaily=()=>typeof daily!="undefined"?daily:[];
const xSec=(box,title)=>{const s=el("section");s.append(el("h2",title));box.append(s);return s};
const xSvg=(h,body,label)=>{const d=el("div");d.innerHTML='<svg viewBox="0 0 360 '+h+'" role="img" aria-label="'+label+'">'+body+'</svg>';return d};
const xKey=items=>{const k=el("div",null,"row mut");for(const [n,c] of items){const s=el("span"),i=el("i",null,"key");i.style.background=c;s.append(i,n);k.append(s)}return k};
function xTile(v,label,note){const d=el("div",null,"kpi");d.append(el("div",v,"big"),el("div",label,"mut"));if(note)d.append(el("div",note,"mut"));return d}
function xRing(v,frac,color,label,note){const d=el("div",null,"kpi"),c=2*Math.PI*26,f=Math.max(0,Math.min(1,frac));
 const s=el("div");s.innerHTML='<svg viewBox="0 0 64 64" style="width:74px;margin:auto" role="img" aria-label="'+label+' '+v+'"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="'+color+'" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+f*c+' '+c+'" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" style="fill:var(--ink);font-size:15px;font-weight:700">'+v+'</text></svg>';
 d.append(s,el("div",label,"mut"),el("div",note,"mut"));return d}
/* barras empilhadas: cols = valores por coluna, pela ordem de colors */
function xStack(box,labels,cols,colors,describe,label){const max=Math.max(1,...cols.map(c=>sum(c,x=>x))),n=cols.length,w=318/n;let s="";
 for(const g of[0,max/2,max]){const y=120-g/max*108;s+='<line x1="34" x2="356" y1="'+y+'" y2="'+y+'" stroke="var(--line)"/><text x="0" y="'+(y+4)+'">'+xN(g,max<10?1:0)+'</text>'}
 cols.forEach((c,i)=>{let y=120;const x=36+i*w;c.forEach((v,k)=>{const h=v/max*108;if(h>1){s+='<rect x="'+x+'" y="'+(y-h)+'" width="'+Math.max(2,w-3)+'" height="'+Math.max(1,h-1.5)+'" rx="2" fill="'+colors[k]+'"/>';y-=h}});s+='<rect data-i="'+i+'" x="'+x+'" y="6" width="'+w+'" height="118" fill="transparent"/>'});
 s+='<text x="36" y="136">'+labels[0]+'</text><text x="356" y="136" text-anchor="end">'+labels[n-1]+'</text>';
 const d=xSvg(140,s,label),tip=el("div","Toca numa barra para ver os valores.","mut");d.onclick=d.onpointermove=e=>{const i=e.target.dataset.i;if(i!=null)tip.textContent=describe(+i)};box.append(d,tip)}
function xSeries(){const d=done(),first=d.length?Math.max(...d.map(age)):0,out=[];let ctl=0,atl=0;
 for(let o=first;o>=0;o--){const date=xBack(o),k=iso(date),l=sum(d.filter(a=>a.date==k),load),tsb=ctl-atl;ctl+=(l-ctl)/42;atl+=(l-atl)/7;out.push({date,l,ctl,atl,tsb})}return{out,first}}
function xHero(box){const r=races().find(x=>choices[x[0]]=="vou"&&day(x[1])>=today()),s=el("section",null,"hero");box.append(s);
 if(!r){s.append(el("h2","Prova alvo"),el("p","Marca \"Vou\" numa prova para veres a contagem decrescente.","mut"));return}
 const n=Math.round((day(r[1])-today())/DAY),row=el("div",null,"row");row.style.gap="28px";
 for(const [v,l] of[[String(n),n==1?"dia":"dias"]]){const c=el("div");c.append(el("div",v,"huge"),el("div",l,"mut"));row.append(c)}
 if(n>=7){const k=Math.floor(n/7),m=n%7,c=el("div",null,"mut");c.style.alignSelf="center";c.textContent=k+(k==1?" semana":" semanas")+(m?" e "+m+(m==1?" dia":" dias"):"");row.append(c)}
 s.append(el("h2",r[2]),el("div",day(r[1]).toLocaleDateString("pt-PT")+(r[3]?" · "+r[3]:""),"mut"),row);xTarget(s,r);
 const rec=done().filter(a=>age(a)<28),p=plan.filter(x=>!x.skip&&age(x)>0&&age(x)<=28),pct=p.length?planPct(p):null;
 s.append(el("div","Últimas 4 semanas: "+rec.length+" treinos, "+xN(sum(rec,a=>a.min)/60,1)+" h"+(pct!=null?" · "+pct+"% do volume do plano":""),"mut"));
 if(pct!=null){const bar=el("div",null,"bar"),fill=el("i");fill.style.width=Math.min(100,pct)+"%";bar.append(fill);s.append(bar)}}
/* previsão e tempo a bater da prova alvo */
function xTarget(s,r){const p=mPredict(r),mins=t=>String(t).split(":").reduce((a,v)=>a*60+ +v,0)/60;
 const best=xResults().filter(x=>x.date<iso(today())&&wSame(r,x.name)&&mins(x.time)>0).sort((a,b)=>mins(a.time)-mins(b.time))[0];
 if(p&&!p.miss)s.append(el("div","Previsão: "+mTime(p.lo)+" a "+mTime(p.hi),"big"));
 const goal=best?best.time:p&&!p.miss?mTime(p.t):"";
 if(goal){const g=el("div","Tempo a bater: "+goal,"big");g.style.color="#ff8a2a";s.append(g,el("div",best?"O teu melhor nesta prova ("+best.date.slice(0,4)+").":"Ainda sem tempo teu aqui: a meta é a tua previsão.","mut"))}
 if(best&&p&&!p.miss){const b=mins(best.time);s.append(el("div",p.t<=b?"A previsão está "+mTime(b-p.t)+" abaixo do teu melhor: está ao teu alcance.":p.lo<=b?"Num dia bom, bates o teu melhor.":p.t-b<=b*.05?"Pela previsão faltam só "+mTime(p.t-b)+" para o teu melhor.":"A previsão usa ritmos de treino e fica "+mTime(p.t-b)+" acima do teu melhor. Em prova costuma andar-se mais depressa, e o percurso pode ter mudado."))}
 if(p&&p.miss)s.append(el("div","Para a previsão faltam treinos recentes de "+p.miss.join(" e ")+".","mut"));
 if(p&&p.rough)s.append(el("div","Estimativa larga: não há treinos de BTT registados.","mut"));
 const h=xHist.find(h=>wSame(r,h[0])),a=wAge(+r[1].slice(0,4)),group=a&&a.age>=45&&a.age<50&&h&&h[2].find(t=>t.includes("escalão 45-49"));
 for(const t of[wPrev[r[0]],group])if(t)s.append(el("div",t,"mut"))}
function xSummary(box){const s=xSec(box,"Resumo"),row=el("div",null,"row");
 for(const [v,l] of[[4,"4 semanas"],[8,"8 semanas"],[26,"6 meses"]]){const b=el("button",l,xWeeks==v?"on":"");b.onclick=()=>{xWeeks=v;extras()};row.append(b)}
 const sel=el("select");sel.style.width="auto";sel.setAttribute("aria-label","Modalidade");for(const [v,l] of[["all","Todas"],["swim","Natação"],["bike","Ciclismo"],["run","Corrida"],["strength","Força"]]){const o=el("option",l);o.value=v;sel.append(o)}sel.value=xSport;sel.onchange=()=>{xSport=sel.value;extras()};row.append(sel);s.append(row);
 const l=done().filter(a=>age(a)<xWeeks*7&&(xSport=="all"||a.sport==xSport)),g=el("div",null,"kpis");
 g.append(xTile(xN(sum(l,a=>a.min)/60,1)+" h","de treino"),xTile(String(l.length),"sessões"));
 for(const [k,n] of[["run","km a correr"],["bike","km de bicicleta"],["swim","km a nadar"]])if(xSport=="all"||xSport==k)g.append(xTile(xN(sum(l.filter(a=>a.sport==k),a=>a.km),k=="swim"?1:0),n));
 const m=xDaily().filter(x=>age(x)<xWeeks*7),avg=k=>{const v=m.map(x=>+x[k]).filter(Boolean);return v.length?sum(v,x=>x)/v.length:null};
 for(const [k,n,u,p] of[["sleep_h","sono médio"," h",1],["hrv","VRC média"," ms",0],["rhr","FC repouso"," bpm",0]]){const v=avg(k);if(v!=null)g.append(xTile(xN(v,p)+u,n))}
 s.append(g);
 if(!l.length){s.append(el("p","Sem treinos neste período.","mut"));return}
 s.append(el("h2","Distribuição por modalidade (horas)"));const tot=sum(l,a=>a.min);
 for(const k of["swim","bike","run","strength","other"]){const v=sum(l.filter(a=>a.sport==k),a=>a.min);if(!v)continue;s.append(xBarRow(NAMES[k],v/tot,xC[k],xN(v/60,1)+" h · "+Math.round(100*v/tot)+"%"))}
 xZones(s,l)}
function xBarRow(name,frac,color,text){const r=el("div",null,"hrow"),t=el("div",null,"bar"),f=el("i");f.style.width=100*frac+"%";f.style.background=color;t.append(f);r.append(el("span",name),t,el("span",text,"mut"));return r}
function xZones(s,l){const z=[0,0,0,0,0],timed=l.filter(a=>a.zones&&a.zones.length==5);
 if(timed.length)for(const a of timed)a.zones.forEach((v,i)=>z[i]+=v/60);
 else{const L=+profile.lthr||hrMax()*.87;for(const a of l.filter(a=>a.sport=="run"&&a.hr)){const r=a.hr/L;z[r<.85?0:r<.9?1:r<.95?2:r<1?3:4]+=a.min}}
 const tot=sum(z,x=>x);s.append(el("h2","Zonas de intensidade"));if(!tot){s.append(el("p","Sem frequência cardíaca neste período.","mut"));return}
 s.append(el("div",timed.length?"Tempo em cada zona, em "+timed.length+" treinos (dados Garmin).":"Só corrida. Cada treino conta inteiro na zona da sua FC média, por isso é uma aproximação.","mut"));
 z.forEach((v,i)=>s.append(xBarRow("Z"+(i+1),v/tot,xZ[i],Math.round(100*v/tot)+"% · "+dur(v))))}
function xForm(box){const {out,first}=xSeries();if(!out.length)return;const s=xSec(box,"Prontidão e carga"),now=out[out.length-1],tsb=now.ctl-now.atl;
 const w=sum(out.slice(-7),x=>x.l),m=sum(out.slice(-28),x=>x.l)/4,q=first>=21&&m?w/m:null,g=el("div",null,"kpis");
 g.append(xRing(xN(now.ctl),now.ctl/100,"var(--swim)","Forma","42 dias"),xRing(xN(now.atl),now.atl/100,"var(--run)","Fadiga","7 dias"),
  xRing((tsb>0?"+":"")+xN(tsb),Math.abs(tsb)/30,tsb>-15?"var(--bike)":"#e5674f","Equilíbrio",tsb>5?"fresco":tsb>-15?"normal":"cansado"));
 if(q!=null)g.append(xRing(xN(q,2),q/2,q>1.3?"#e5674f":"var(--bike)","Rácio de carga",q>1.3?"subida rápida":q<.8?"a descer":"equilibrado"));
 const L=xLT(),easyRuns=done().filter(a=>a.sport=="run"&&a.hr&&age(a)<28);
 if(easyRuns.length>=3){const e=Math.round(100*sum(easyRuns.filter(a=>a.hr<L*.9),a=>a.min)/sum(easyRuns,a=>a.min));g.append(xRing(e+"%",e/100,e>=70?"var(--bike)":"var(--run)","Corrida fácil","4 semanas; alvo ~80%"))}
 const wd=[...Array(7)].map((_,i)=>sum(done().filter(a=>age(a)==i),load)),mean=sum(wd,x=>x)/7,sd=Math.sqrt(sum(wd,x=>(x-mean)**2)/7);
 if(mean&&sd)g.append(xRing(xN(mean/sd,1),mean/sd/3,mean/sd>2?"#e5674f":"var(--bike)","Monotonia",mean/sd>2?"dias muito iguais":"boa variação"))
 s.append(g,el("div","Carga estimada pela duração e FC"+(first<42?"; com menos de 6 semanas de histórico é pouco fiável.":"."),"mut"));
 const p=out.slice(-90),n=p.length;if(n<14)return;const max=Math.max(1,...p.map(x=>Math.max(x.l,x.ctl,x.atl))),X=i=>36+i*318/(n-1),Y=v=>120-v/max*108;let c="";
 for(const v of[0,max/2,max])c+='<line x1="34" x2="356" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--line)"/><text x="0" y="'+(Y(v)+4)+'">'+xN(v)+'</text>';
 p.forEach((x,i)=>{if(x.l)c+='<rect x="'+(X(i)-1.2)+'" y="'+Y(x.l)+'" width="2.4" height="'+(120-Y(x.l))+'" fill="var(--mut)" opacity=".45"/>'});
 for(const [k,col] of[["ctl","var(--swim)"],["atl","var(--run)"]])c+='<polyline fill="none" stroke="'+col+'" stroke-width="2" points="'+p.map((x,i)=>X(i)+","+Y(x[k])).join(" ")+'"/>';
 c+='<text x="36" y="136">'+xDm(p[0].date)+'</text><text x="356" y="136" text-anchor="end">'+xDm(p[n-1].date)+'</text><rect x="34" y="6" width="322" height="116" fill="transparent"/>';
 const d=xSvg(140,c,"Forma, fadiga e carga diária"),tip=el("div","Toca no gráfico para ver os valores.","mut");
 d.onclick=d.onpointermove=e=>{const r=d.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round(((e.clientX-r.left)/r.width*360-36)/318*(n-1)))),x=p[i];tip.textContent=xDm(x.date)+": carga "+xN(x.l)+", forma "+xN(x.ctl)+", fadiga "+xN(x.atl)};
 s.append(xKey([["Forma","var(--swim)"],["Fadiga","var(--run)"],["Carga do dia","var(--mut)"]]),d,tip)}
function xLastWeeks(box){const s=xSec(box,"Últimas 8 semanas"),g=el("div",null,"weeks"),mon=today();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
 for(let i=7;i>=0;i--){const a0=new Date(mon);a0.setDate(a0.getDate()-7*i);const a1=new Date(a0);a1.setDate(a1.getDate()+7);
  const l=done().filter(a=>day(a.date)>=a0&&day(a.date)<a1),v=["swim","bike","run","strength"].map(k=>sum(l.filter(a=>a.sport==k),a=>a.min)),mx=Math.max(1,...v),c=el("div",null,"kpi"),b=el("div",null,"mini");
  v.forEach((x,k)=>{const e=el("i");e.style.height=30*x/mx+"px";e.style.background=xC[["swim","bike","run","strength"][k]];b.append(e)});
  c.append(el("div",xDm(a0),"mut"),el("div",xN(sum(l,a=>a.min)/60,1)+" h","big"),b,el("div","carga "+xN(sum(l,load)),"mut"));g.append(c)}
 s.append(xKey([["Natação",xC.swim],["Ciclismo",xC.bike],["Corrida",xC.run],["Força",xC.strength]]),g)}
function xPlan(box){const mon=today();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);const end=new Date(mon);end.setDate(end.getDate()+7);
 const l=plan.filter(x=>day(x.date)>=mon&&day(x.date)<end).sort((a,b)=>a.date.localeCompare(b.date));if(!l.length)return;const s=xSec(box,"Planeado × realizado (esta semana)");let pm=0,dm=0,sp=0,sd=0;
 for(const x of l){const got=done().filter(a=>a.date==x.date&&(a.sport==x.sport||x.sport=="brick"&&["bike","run"].includes(a.sport))),m=sum(got,a=>a.min),c=planDone(x,got);if(!x.skip){pm+=x.min;dm+=m;if(planM(x)){sp+=planM(x);sd+=Math.round(sum(got,a=>a.km)*1000)}}
  const e=effort(x,got),state=x.skip?"Não vais fazer":m?(c.r>1.15?"▲ Acima":c.r<.85?"▼ Abaixo":e=="hard"?"▲ Forte demais":e=="soft"?"▼ Sem intensidade":"✓ Feito"):day(x.date)<today()?"✕ Falhado":"Por fazer",r=el("div",null,"race"),i=el("div");
  i.append(el("b",day(x.date).toLocaleDateString("pt-PT",{weekday:"short",day:"numeric"})+" · "+(x.title||NAMES[x.sport])),el("div",c.txt,"mut"));r.append(i,el("span",state));s.append(r)}
 s.append(xBarRow("Semana",pm?Math.min(1,dm/pm):0,"var(--bike)",dur(dm)+" de "+dur(pm)));if(sp)s.append(xBarRow("Natação (metros)",Math.min(1,sd/sp),"var(--swim)",sd+" de "+sp+" m"))}
function xRecovery(box){const s=xSec(box,"Sono e recuperação"),days=[...Array(14)].map((_,i)=>iso(xBack(13-i))),by=Object.fromEntries(xDaily().map(x=>[x.date,x])),labels=days.map(d=>xDm(day(d))),get=(d,k)=>+(by[d]||{})[k]||0;
 const has=k=>days.some(d=>get(d,k));let any=false;
 const chart=(title,keys,names,colors,fmt)=>{if(!has(keys[0]))return;any=true;s.append(el("h2",title));if(keys.length>1)s.append(xKey(names.map((n,i)=>[n,colors[i]])));
  xStack(s,labels,days.map(d=>keys.map(k=>get(d,k))),colors,i=>labels[i]+": "+keys.map((k,j)=>names[j]+" "+fmt(get(days[i],k))).join(", "),title)};
 if(has("deep_h"))chart("Sono por fase (horas)",["deep_h","rem_h","light_h"],["Profundo","REM","Leve"],["#2a6bc0","#8a7be0","#6fc3df"],v=>xN(v,1)+" h");
 else chart("Sono (horas)",["sleep_h"],["Sono"],["var(--swim)"],v=>xN(v,1)+" h");
 chart("Body Battery (máximo do dia)",["bb_high"],["Máximo"],["var(--bike)"],v=>xN(v));
 chart("Stress médio",["stress"],["Stress"],["var(--run)"],v=>xN(v));
 if(!any)s.append(el("p","Sono, Body Battery, stress, VRC e FC em repouso aparecem aqui quando a sincronização automática com o Garmin estiver ligada. Ainda não há dados diários.","mut"))}
let xY="pace";
function xCalendar(box){const d=done();if(!d.length)return;const s=xSec(box,"Todos os dias (26 semanas)"),mins={};for(const a of d)mins[a.date]=(mins[a.date]||0)+a.min;
 const mon=today();mon.setDate(mon.getDate()-(mon.getDay()+6)%7-25*7);let c="",n=0,tot=0;const first=iso(xBack(Math.max(...d.map(age))));
 for(let w=0;w<26;w++)for(let k=0;k<7;k++){const day_=new Date(mon);day_.setDate(day_.getDate()+w*7+k);const key=iso(day_);if(day_>today())continue;const m=mins[key]||0;if(m){n++;tot+=m}
  const col=!m?(key<first?"transparent":"var(--line)"):xZ[m<=30?4:m<=60?3:m<=90?2:m<=150?1:0];
  c+='<rect data-t="'+xDm(day_)+": "+(m?dur(m):key<first?"sem registos":"descanso")+'" x="'+(16+w*13.2)+'" y="'+(k*13.2)+'" width="11" height="11" rx="2" fill="'+col+'" stroke="var(--line)" stroke-width=".5"/>'}
 ["S","T","Q","Q","S","S","D"].forEach((l,k)=>c+='<text x="0" y="'+(k*13.2+9)+'">'+l+'</text>');
 s.append(el("div",xN(tot/60,1)+" h em "+n+" dias ativos","big"));const g=xSvg(93,c,"Calendário de treino"),tip=el("div","Toca num dia para ver quanto treinaste. Mais claro = mais tempo.","mut");
 g.onclick=g.onpointermove=e=>{const t=e.target.dataset.t;if(t)tip.textContent=t};s.append(g,tip)}
function xGalaxy(box){const l=done().filter(a=>a.sport=="run"&&a.km>0.5&&age(a)<183).sort((a,b)=>a.date.localeCompare(b.date));if(l.length<3)return;const s=xSec(box,"Galáxia de corridas"),row=el("div",null,"row");
 for(const [v,n] of[["pace","Ritmo"],["hr","FC média"],["km","Distância"]]){const b=el("button",n,xY==v?"on":"");b.onclick=()=>{xY=v;extras()};row.append(b)}
 const val=a=>xY=="pace"?a.min/a.km:xY=="hr"?a.hr:a.km,fmt=v=>xY=="pace"?Math.floor(Math.round(v*60)/60)+":"+String(Math.round(v*60)%60).padStart(2,"0"):xN(v,xY=="km"?1:0);
 const p=l.filter(a=>val(a)>0);s.append(el("div",xN(sum(l,a=>a.km))+" km a correr em "+l.length+" treinos","big"),row);if(p.length<2){s.append(el("p","Sem dados suficientes.","mut"));return}
 let lo=Math.min(...p.map(val)),hi=Math.max(...p.map(val));const pad=(hi-lo)*.12||1;lo-=pad;hi+=pad;const t0=day(p[0].date),span=Math.max(1,today()-t0);
 const X=a=>44+300*(day(a.date)-t0)/span,Y=v=>{const f=(v-lo)/(hi-lo);return 10+140*(xY=="pace"?f:1-f)};let c="";
 for(const v of[lo+pad,(lo+hi)/2,hi-pad])c+='<line x1="40" x2="352" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--line)"/><text x="0" y="'+(Y(v)+4)+'">'+fmt(v)+'</text>';
 p.forEach((a,i)=>{const r=3+Math.sqrt(a.km)*1.6,x=X(a),y=Y(val(a));c+='<circle cx="'+x+'" cy="'+y+'" r="'+r*2+'" fill="#35c3f0" opacity=".13"/><circle data-i="'+i+'" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#35c3f0" opacity=".75"/>'});
 c+='<text x="44" y="166">'+xDm(t0)+'</text><text x="352" y="166" text-anchor="end">hoje</text>';
 const g=xSvg(170,c,"Corridas ao longo do tempo"),tip=el("div","Cada ponto é uma corrida; maior = mais longa. Toca para ver.","mut");
 g.onclick=g.onpointermove=e=>{const i=e.target.dataset.i;if(i!=null){const a=p[+i];tip.textContent=xDm(day(a.date))+": "+xN(a.km,1)+" km em "+dur(a.min)+", "+pace("run",a.min,a.km)+(a.hr?", FC "+a.hr:"")}};s.append(g,tip)}
function xMonths(box){const d=done();if(!d.length)return;const M=[];for(let i=11;i>=0;i--){const x=today();x.setDate(1);x.setMonth(x.getMonth()-i);const k=iso(x).slice(0,7),l=d.filter(a=>a.date.startsWith(k));if(l.length||M.length)M.push({n:x.toLocaleDateString("pt-PT",{month:"short"}),v:["swim","bike","run","strength"].map(sp=>sum(l.filter(a=>a.sport==sp),a=>a.min)/60)})}
 const s=xSec(box,"Horas por mês");s.append(xKey([["Natação",xC.swim],["Ciclismo",xC.bike],["Corrida",xC.run],["Força",xC.strength]]));
 xStack(s,M.map(m=>m.n),M.map(m=>m.v),[xC.swim,xC.bike,xC.run,xC.strength],i=>M[i].n+": "+xN(sum(M[i].v,x=>x),1)+" h","Horas por mês")}
function xHighlights(box){const d=done();if(!d.length)return;const s=xSec(box,"Destaques"),g=el("div",null,"kpis"),days=[...new Set(d.map(a=>a.date))].sort();let best=1,cur=1;
 for(let i=1;i<days.length;i++){cur=Math.round((day(days[i])-day(days[i-1]))/DAY)==1?cur+1:1;best=Math.max(best,cur)}
 const wk={};for(const a of d){const m=day(a.date);m.setDate(m.getDate()-(m.getDay()+6)%7);wk[iso(m)]=(wk[iso(m)]||0)+a.min}
 const top=Object.entries(wk).sort((a,b)=>b[1]-a[1])[0];g.append(xTile(String(best),"dias seguidos"),xTile(xN(top[1]/60,1)+" h","maior semana","de "+xDm(day(top[0]))));
 const peak=xSeries().out.reduce((a,b)=>b.ctl>a.ctl?b:a);g.append(xTile(xN(peak.ctl),"pico de forma",xDm(peak.date)));s.append(g);
 const runs=d.filter(a=>a.sport=="run"&&a.km>0).sort((a,b)=>b.km-a.km).slice(0,5);if(!runs.length)return;s.append(el("h2","Corridas mais longas"));const t=el("table");
 [["Data","km","Tempo","Ritmo"],...runs.map(a=>[day(a.date).toLocaleDateString("pt-PT"),xN(a.km,1),dur(a.min),pace("run",a.min,a.km)])].forEach((r,i)=>{const tr=el("tr");r.forEach(c=>tr.append(el(i?"td":"th",c)));t.append(tr)});s.append(t)}
/* barra de separadores no fundo */
let xTab="inicio",xShow=30,xListSport="all";
const xTabs=[["inicio","Hoje","M3 11l9-8 9 8M5 10v10h14V10"],["treino","Treino","M3 12h4l3-8 4 16 3-8h4"],["prova","Prova","M5 21V4h13l-3 4 3 4H5"],["mais","Mais","M4 6h16M4 12h16M4 18h16"]];
function xNav(){const main=$("xTop").parentNode;
 if(!$("xbar")){const st=el("style",".off{display:none!important}body{padding-bottom:76px}#xbar{position:fixed;left:0;right:0;bottom:0;display:flex;justify-content:center;background:var(--card);border-top:1px solid var(--line);padding:4px 2px calc(4px + env(safe-area-inset-bottom));z-index:9}#xbar button{flex:1;max-width:110px;min-width:0;border:0;background:none;padding:4px 0;font-size:11px;color:var(--mut)}#xbar button.on{background:var(--line);color:var(--ink)}#xbar svg{width:22px;height:22px;margin:0 auto 2px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}");document.head.append(st);
  const bar=el("nav");bar.id="xbar";for(const [k,n,p] of xTabs){const b=el("button");b.type="button";b.dataset.k=k;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>';b.append(n);b.onclick=()=>{xTab=k;xNav();scrollTo(0,0)};bar.append(b)}main.append(bar)}
 for(const b of $("xbar").children){b.className=b.dataset.k==xTab?"on":"";b.setAttribute("aria-current",b.dataset.k==xTab?"page":"false")}}
/* sugestões e notas por treino */
let xEdit=null;
const xLT=()=>+profile.lthr||Math.round(hrMax()*.87);
function xTip(a,all){const L=xLT(),out=[],before=all.filter(x=>x.sport==a.sport&&x.date<a.date&&(day(a.date)-day(x.date))/DAY<=42);
 if(a.sport=="run"&&a.hr){const r=a.hr/L;
  if(r>=.95){const prev=all.some(x=>x!==a&&x.sport=="run"&&x.hr/L>=.95&&(day(a.date)-day(x.date))/DAY==1);out.push(prev?"Segundo dia seguido de corrida intensa: o próximo deve ser fácil ou descanso.":"Treino intenso: deixa 48 h antes de outro forte.")}
  else if(r>=.9)out.push("Intensidade média (Z3). Se era para ser fácil, fica abaixo de "+Math.round(L*.89)+" bpm.");
  else out.push("Esforço fácil, bom para a base aeróbia.")}
 if(before.length>=3){const max=Math.max(...before.map(x=>x.min));if(a.min>max*1.3)out.push("Bem mais longo que o habitual (+"+Math.round(100*(a.min/max-1))+"% face ao maior em 6 semanas): sobe o volume aos poucos.")}
 if(a.sport=="run"&&all.some(x=>x.sport=="bike"&&x.date==a.date))out.push("Bicicleta e corrida no mesmo dia: bom para o duatlo.");
 if(a.sport=="bike"&&!a.hr)out.push("Sem FC registada: com o sensor dá para avaliar o esforço.");
 if(a.sport=="swim"&&before.length){const gap=Math.round((day(a.date)-Math.max(...before.map(x=>+day(x.date))))/DAY);if(gap>10)out.push(gap+" dias sem nadar antes deste: tenta manter pelo menos 1 vez por semana.")}
 return out.join(" ")}
function xSaveNote(a,text){a.note=text;
 if(typeof sb!="undefined")sb.from("activities").update({note:text||null}).eq("user_id",uid).eq("id",a.id).then(ok).catch(fail);
 else if(typeof saveMonths=="function"&&!demo)saveMonths([a.date.slice(0,7)])}
function xNote(box,a,all){const tip=xTip(a,all);if(tip)box.append(el("div","💡 "+tip,"mut"));
 if(xEdit===a){const t=el("textarea");t.value=a.note||"";t.rows=3;t.maxLength=500;t.setAttribute("aria-label","Nota do treino");t.style.cssText="width:100%;font:inherit;color:inherit;background:var(--bg);border:1px solid var(--line);border-radius:7px;padding:7px";
  const b=el("button","Guardar nota");b.onclick=()=>{if(!ready)return;xEdit=null;xSaveNote(a,t.value.trim());extras()};box.append(t,b)}
 else{if(a.note)box.append(el("div","📝 "+a.note));const b=el("button",a.note?"Editar nota":"+ Nota");b.style.cssText="font-size:12px;padding:3px 8px;margin-top:4px";b.onclick=()=>{xEdit=a;extras()};box.append(b)}}
/* tempos de edições anteriores, recolhidos a 28/12/2026 */
const xHist=[["Abrantes · Duatlo Cross","25/01/2026",["2026: vencedor 1:14:22 · vencedora 1:34:46","Sprint em BTT: 4,8 km + 19,9 km + 2,7 km"],"https://www.federacao-triatlo.pt/ftp2015/nacional-de-cross-amiciclo-de-grandola-e-sfraa-triatlo-vencem-duatlo-de-abrantes/"],
 ["Arronches · Duatlo","14/02/2026",["2026: vencedor 55:08","2025, escalão 45-49: 3.º em 1:03:05 · 10.º em 1:08:13"],"https://www.federacao-triatlo.pt/ftp2015/sporting-cp-e-amorense-vencem-duatlo-de-arronches/"],
 ["Santo André · Triatlo","08/03/2026",["2026: vencedor 55:15 · vencedora 1:05:17"],"https://sapo.pt/artigo/sporting-e-outsystems-olimpico-de-oeiras-venceram-o-triatlo-de-santo-andre-69aeae3746e912c62d1efe39"],
 ["Grândola · Duatlo","01/03/2026",["2026: vencedor 55:02 · vencedora 1:02:50","2023, escalão 45-49 (22 atletas): 1.º 54:42 · meio da tabela 1:02:52 · último 1:16:26"],"https://www.cm-grandola.pt/noticia-73/dinis-ferreira-e-mariana-vargem-sagram-se-campeoes-nacionais-de-duatlo-sprint-em-grandola"]];
/* resultados do próprio utilizador: tabela "results" (site) ou perfil guardado (painel) */
let xMine=null;
const xResults=()=>typeof sb!="undefined"?(xMine||[]):(profile.results||[]);
function xLoadResults(){if(typeof sb=="undefined"||xMine||!ready)return;xMine=[];
 sb.from("results").select("*").eq("user_id",uid).then(ok).then(d=>{if(d&&d.length){xMine=d;extras()}}).catch(()=>{xMine=null})}
function xAddResult(r){if(typeof sb!="undefined")return sb.from("results").insert({...r,user_id:uid}).select().then(ok).then(d=>{xMine=[...xResults(),...d];extras()}).catch(fail);
 profile={...profile,results:[...xResults(),{...r,id:"r"+Date.now()}]};if(!demo)saveState();extras()}
function xDelResult(r){if(typeof sb!="undefined")return sb.from("results").delete().eq("user_id",uid).eq("id",r.id).then(ok).then(()=>{xMine=xResults().filter(x=>x!==r);extras()}).catch(fail);
 profile={...profile,results:xResults().filter(x=>x.id!==r.id)};if(!demo)saveState();extras()}
function xMyResults(box){xLoadResults();const s=xSec(box,"Provas: os teus resultados"),l=[...xResults()].sort((a,b)=>b.date.localeCompare(a.date));
 if(!l.length)s.append(el("p","Ainda não há resultados. Junta o primeiro em baixo.","mut"));
 for(const r of l){const row=el("div",null,"race"),i=el("div");i.append(el("b",r.name),el("div",day(r.date).toLocaleDateString("pt-PT")+(r.position?" · "+r.position:""),"mut"));
  const v=el("div");v.style.textAlign="right";const del=el("button","Apagar");del.style.cssText="font-size:12px;padding:3px 8px";del.onclick=()=>{if(ready&&confirm("Apagar este resultado?"))xDelResult(r)};v.append(el("div",r.time,"big"),del);row.append(i,v);s.append(row)}
 const det=el("details");det.append(el("summary","Juntar um resultado"));const g=el("div",null,"grid"),f={};
 for(const [k,label,type,ph] of[["name","Prova","text",""],["date","Data","date",""],["time","Tempo total","text","1:05:30"],["position","Lugar (opcional)","text","6.º no escalão"]]){const lb=el("label",label),inp=el("input");inp.type=type;inp.placeholder=ph;inp.maxLength=80;f[k]=inp;lb.append(inp);g.append(lb)}
 const msg=el("div",null,"mut"),b=el("button","Guardar resultado");b.onclick=()=>{if(!ready)return;const r={name:f.name.value.trim(),date:f.date.value,time:f.time.value.trim(),position:f.position.value.trim()};
  if(!r.name||!r.date||!/^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(r.time)){msg.textContent="Indica a prova, a data e o tempo (ex.: 1:05:30).";return}xAddResult(r)};
 det.append(g,el("p"),b,msg);s.append(det)}
function xHistory(box){const s=xSec(box,"Provas: tempos de anos anteriores");for(const [n,d,lines,url] of xHist){const r=el("div");r.style.cssText="border-top:1px solid var(--line);padding:8px 0";r.append(el("b",n+" ("+d+")"));for(const l of lines)r.append(el("div",l,"mut"));const city=n.split(" ")[0].normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();for(const m of xResults().filter(x=>x.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().includes(city)))r.append(el("div","Tu: "+m.time+" ("+m.date.slice(0,4)+")"));const a=el("a","Ver fonte");a.href=url;a.target="_blank";a.rel="noopener";r.append(a);s.append(r)}
 s.append(el("p","Os percursos mudam de ano para ano: usa os tempos só como referência.","mut"))}
function xList(box){const s=xSec(box,"Atividades"),row=el("div",null,"row");
 for(const [v,n] of[["all","Todas"],["swim","Natação"],["bike","Ciclismo"],["run","Corrida"],["strength","Força"]]){const b=el("button",n,xListSport==v?"on":"");b.onclick=()=>{xListSport=v;xShow=30;extras()};row.append(b)}s.append(row);
 const l=done().filter(a=>xListSport=="all"||a.sport==xListSport).sort((a,b)=>b.date.localeCompare(a.date));if(!l.length){s.append(el("p","Sem atividades.","mut"));return}
 const all=done();for(const a of l.slice(0,xShow)){const r=el("div",null,"race"),i=el("div"),name=el("b"),dot=el("i",null,"key");dot.style.background=xC[a.sport];name.append(dot,NAMES[a.sport]+(a.indoor?" (interior)":""));
  i.append(name,el("div",day(a.date).toLocaleDateString("pt-PT",{weekday:"short",day:"numeric",month:"short"})+(a.hr?" · FC "+a.hr:""),"mut"));
  const v=el("div");v.style.textAlign="right";v.append(el("div",(a.km?xN(a.km,1)+" km · ":"")+dur(a.min)),el("div",a.km&&a.sport!="strength"?pace(a.sport,a.mov||a.min,a.km):"","mut"));const n=el("div");n.style.flexBasis="100%";xNote(n,a,all);r.append(i,v,n);s.append(r)}
 if(l.length>xShow){const b=el("button","Ver mais ("+(l.length-xShow)+")");b.onclick=()=>{xShow+=30;extras()};s.append(b)}}
function extras(){const top=$("xTop"),more=$("xMore");top.textContent="";more.textContent="";xHero(top);aToday(top);aSays(top);aRace(top);if(typeof oToday=="function")oToday(top);xSummary(top);aCharts(more);xList(more);xForm(more);xLastWeeks(more);xPlan(more);xCalendar(more);xGalaxy(more);xMonths(more);xHighlights(more);xRecovery(more);if(typeof appSections=="function")appSections(top);const res=$("xRes")||more;if(res!==more)res.textContent="";xMyResults(res);xHistory(res);xNav()}
