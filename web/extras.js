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
 const n=Math.round((day(r[1])-today())/DAY),d=done(),first=d.length?Math.max(...d.map(age)):0,row=el("div",null,"row");row.style.gap="28px";
 for(const [v,l] of[[String(n),"dias"],[xN(n/7,1),"semanas"]]){const c=el("div");c.append(el("div",v,"huge"),el("div",l,"mut"));row.append(c)}
 const bar=el("div",null,"bar"),fill=el("i");fill.style.width=(first+n?100*first/(first+n):0)+"%";bar.append(fill);
 s.append(el("h2",r[2]),el("div",day(r[1]).toLocaleDateString("pt-PT")+(r[3]?" · "+r[3]:""),"mut"),row,bar,el("div","Barra: treino já registado face ao tempo até à prova.","mut"))}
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
 const l=plan.filter(x=>day(x.date)>=mon&&day(x.date)<end).sort((a,b)=>a.date.localeCompare(b.date));if(!l.length)return;const s=xSec(box,"Planeado × realizado (esta semana)");let pm=0,dm=0;
 for(const x of l){const got=done().filter(a=>a.date==x.date&&(a.sport==x.sport||x.sport=="brick"&&["bike","run"].includes(a.sport))),m=sum(got,a=>a.min);if(!x.skip){pm+=x.min;dm+=m}
  const state=x.skip?"Não vais fazer":m?(m>x.min*1.15?"▲ Acima":m<x.min*.85?"▼ Abaixo":"✓ Feito"):day(x.date)<today()?"✕ Falhado":"Por fazer",r=el("div",null,"race"),i=el("div");
  i.append(el("b",day(x.date).toLocaleDateString("pt-PT",{weekday:"short",day:"numeric"})+" · "+(x.title||NAMES[x.sport])),el("div",(m?dur(m)+" de ":"")+dur(x.min),"mut"));r.append(i,el("span",state));s.append(r)}
 s.append(xBarRow("Semana",pm?Math.min(1,dm/pm):0,"var(--bike)",dur(dm)+" de "+dur(pm)))}
function xRecovery(box){const s=xSec(box,"Sono e recuperação"),days=[...Array(14)].map((_,i)=>iso(xBack(13-i))),by=Object.fromEntries(xDaily().map(x=>[x.date,x])),labels=days.map(d=>xDm(day(d))),get=(d,k)=>+(by[d]||{})[k]||0;
 const has=k=>days.some(d=>get(d,k));let any=false;
 const chart=(title,keys,names,colors,fmt)=>{if(!has(keys[0]))return;any=true;s.append(el("h2",title));if(keys.length>1)s.append(xKey(names.map((n,i)=>[n,colors[i]])));
  xStack(s,labels,days.map(d=>keys.map(k=>get(d,k))),colors,i=>labels[i]+": "+keys.map((k,j)=>names[j]+" "+fmt(get(days[i],k))).join(", "),title)};
 if(has("deep_h"))chart("Sono por fase (horas)",["deep_h","rem_h","light_h"],["Profundo","REM","Leve"],["#2a6bc0","#8a7be0","#6fc3df"],v=>xN(v,1)+" h");
 else chart("Sono (horas)",["sleep_h"],["Sono"],["var(--swim)"],v=>xN(v,1)+" h");
 chart("Body Battery (máximo do dia)",["bb_high"],["Máximo"],["var(--bike)"],v=>xN(v));
 chart("Stress médio",["stress"],["Stress"],["var(--run)"],v=>xN(v));
 chart("VRC noturna (ms)",["hrv"],["VRC"],["#8a7be0"],v=>xN(v));
 chart("FC em repouso (bpm)",["rhr"],["FC repouso"],["#e5674f"],v=>xN(v));
 if(!any)s.append(el("p","Sono, Body Battery, stress, VRC e FC em repouso aparecem aqui quando a sincronização automática com o Garmin estiver ligada. Ainda não há dados diários.","mut"))}
function extras(){const top=$("xTop"),more=$("xMore");top.textContent="";more.textContent="";xHero(top);xSummary(top);xForm(more);xLastWeeks(more);xPlan(more);xRecovery(more)}
