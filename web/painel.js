/* Painel único no primeiro ecrã: tempo, carga, estado físico, evolução e recuperação, com filtros de período e modalidade. */
(function(){
 const KIND=["swim","bike","run","rest"],KNAME={swim:"Natação",bike:"Ciclismo",run:"Corrida",rest:"Força e outros"},KCOL={swim:"var(--swim)",bike:"var(--bike)",run:"var(--run)",rest:"var(--mut)"};
 const kind=a=>KIND.includes(a.sport)?a.sport:"rest";
 const GOOD="#3ecf8e",WARN="#e0a100",BAD="#ff6b6b";
 let days=30,sport="all";
 try{days=+localStorage.getItem("painel-dias")||30;sport=localStorage.getItem("painel-mod")||"all"}catch(e){}
 const keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 const box=(title,cls)=>{const s=el("section",null,cls),b=el("div");s.append(el("h2",title),b);$("app").append(s);return b};
 const kBox=box("O teu painel","wide"),eBox=box("Estado físico","wide"),cBox=box("Carga de treino"),fBox=box("Forma e fadiga"),mBox=box("Onde foi o teu treino"),vBox=box("Evolução em 6 meses","wide"),rBox=box("Recuperação"),lBox=box("Últimas sessões");
 const mine=l=>sport=="all"?l:l.filter(a=>a.sport==sport);
 const within=(a,b)=>done().filter(x=>age(x)>=a&&age(x)<b);
 const firstAge=()=>{const d=done();return d.length?Math.max(...d.map(age)):-1};
 const avg=l=>l.length?sum(l,x=>x)/l.length:null;
 const vals=(k,a,b)=>daily.filter(d=>d[k]!=null&&age(d)>=a&&age(d)<b).map(d=>+d[k]);
 const tile=(v,label,note,color)=>{const t=xTile(v,label,note);if(color)t.firstChild.style.color=color;return t};
 const none=(b,t)=>b.append(el("p",t,"mut"));
 const chips=(label,list,cur,set)=>{const r=el("div",null,"row");r.style.cssText="margin-bottom:6px;gap:4px";r.setAttribute("role","group");r.setAttribute("aria-label",label);
  for(const [v,n] of list){const b=el("button",n,cur==v?"on":"");b.type="button";b.style.cssText="font-size:12.5px;padding:5px 7px";b.setAttribute("aria-pressed",cur==v);b.onclick=()=>{set(v);draw()};r.append(b)}return r};
 function chart(parent,id,labels,series,fmt){const d=el("div");d.id=id;parent.append(d);line(id,labels,series,fmt)}

 function top(){kBox.append(chips("Período",[[7,"7 dias"],[30,"30 dias"],[90,"90 dias"]],days,v=>{days=v;keep("painel-dias",v)}),
   chips("Modalidade",[["all","Todas"],["swim","Natação"],["bike","Ciclismo"],["run","Corrida"],["strength","Força"]],sport,v=>{sport=v;keep("painel-mod",v)}));
  const g=el("div",null,"kpis"),v=aVerdict();
  g.append(v&&v.n!=null?tile(["Forte","Normal","Leve"][v.n],"prontidão hoje",["podes apertar","sem forçar","ou descanso"][v.n],[GOOD,WARN,BAD][v.n]):tile("–","prontidão hoje",v?"pouco histórico":"sem dados de hoje"));
  const l=mine(within(0,days)),L=sum(l,load),P=sum(mine(within(days,2*days)),load);
  g.append(tile(xN(sum(l,a=>a.min)/60,1)+" h","treino em "+days+" dias","carga "+xN(L)+(P&&firstAge()>=2*days-1?" ("+(L>=P?"+":"")+xN(100*(L/P-1))+"%)":"")));
  const w=sum(mine(within(0,7)),load),m=sum(mine(within(0,28)),load)/4,q=firstAge()>=21&&m?w/m:null;
  g.append(q==null?tile("–","semana face ao habitual","pouco histórico"):tile(xN(q,2)+"×","semana face ao habitual",q>1.3?"bem acima":q<.8?"abaixo":"dentro do habitual",q>1.3?WARN:""));
  const s=avg(vals("sleep_h",0,days));
  g.append(s==null?tile("–","sono médio","sem dados"):tile(xN(s,1)+" h","sono médio",days+" dias",s>=7?GOOD:s>=6?WARN:BAD));
  const p=plan.filter(x=>!x.skip&&age(x)>=1&&age(x)<=days&&(sport=="all"||x.sport==sport||x.sport=="brick"&&(sport=="bike"||sport=="run"))),pct=p.length?planPct(p):null;
  g.append(pct==null?tile("–","volume do plano","sem plano"):tile(pct+"%","volume do plano",days+" dias",pct>=80?GOOD:pct>=60?WARN:BAD));
  kBox.append(g);
  const km=k=>sum(l.filter(a=>a.sport==k),a=>a.km),parts=[l.length+(l.length==1?" sessão":" sessões")];
  if(km("swim"))parts.push("natação "+xN(km("swim")*1000)+" m");
  if(km("bike"))parts.push("bicicleta "+xN(km("bike"))+" km");
  if(km("run"))parts.push("corrida "+xN(km("run"))+" km");
  kBox.append(el("div",parts.join(" · "),"mut"));
  for(const [k,n] of [["swim","natação"],["bike","ciclismo"],["run","corrida"]]){if(sport!="all"&&sport!=k)continue;
   const past=done().filter(a=>a.sport==k&&age(a)<90);if(past.length<3)continue;const gap=Math.min(...past.map(age));
   if(gap>=10){const f=el("div","● Sem treino de "+n+" há "+gap+" dias.");f.style.color=WARN;kBox.append(f)}}}

 function state(){const g=el("div",null,"kpis");
  for(const [k,n,u,up] of [["hrv","VRC"," ms",true],["rhr","FC repouso"," bpm",false]]){const b=aBase(k),last=[...daily].reverse().find(d=>d[k]!=null);
   if(b){const bad=up?b.now<b.lo:b.now>b.hi;g.append(tile(xN(b.now)+u,n+" (7 dias)",bad?(up?"abaixo":"acima")+" do normal":"normal",bad?BAD:GOOD))}
   else g.append(tile(last?xN(+last[k])+u:"–",n,last?"última medição":"sem dados"))}
  const vo=daily.filter(d=>d.vo2!=null),now=vo[vo.length-1],old=vo.filter(d=>age(d)>=80).pop(),dv=now&&old?now.vo2-old.vo2:null;
  g.append(tile(now?xN(+now.vo2,1):"–","VO₂ máx.",dv==null?(now?"último valor":"sem dados"):(Math.abs(dv)<.05?"igual":(dv>0?"+":"")+xN(dv,1))+" em 3 meses"));
  const {out}=xSeries();
  if(out.length){const n=out[out.length-1],o=out[out.length-29]||out[0],tsb=n.ctl-n.atl,dc=n.ctl-o.ctl;
   g.append(tile(xN(n.ctl),"forma (CTL)",(dc>=0?"+":"")+xN(dc)+" em 4 semanas"),tile(xN(n.atl),"fadiga (ATL)","curto prazo"),
    tile((tsb>0?"+":"")+xN(tsb),"balanço (TSB)",tsb>5?"fresco":tsb>-15?"carga normal":"cansado",tsb>-15?GOOD:BAD))}
  eBox.append(g,el("div","Forma, fadiga e balanço: estimativa pela duração e FC, com todas as modalidades.","mut"))}

 /* barras por modalidade e, na mesma unidade, a carga habitual antes de cada dia ou semana */
 function loadChart(){const first=firstAge();if(first<0){none(cBox,"Ainda não há treinos.");return}
  const byDay=days==7,mon=today();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);const off=Math.round((today()-mon)/DAY),n=byDay?7:days==30?5:13,cols=[];
  for(let i=n-1;i>=0;i--){const from=byDay?i:i?off+1+7*(i-1):0,to=byDay?i+1:off+1+7*i,l=mine(within(from,to));
   cols.push({d:xDm(xBack(to-1)),v:KIND.map(k=>sum(l.filter(a=>kind(a)==k),load)),h:sum(l,a=>a.min)/60,usual:first>=to+27?sum(mine(within(to,to+28)),load)/(byDay?28:4):null,now:!i})}
  const max=Math.max(1,...cols.map(c=>Math.max(sum(c.v,x=>x),c.usual||0))),W=318/n,Y=v=>120-v/max*108;let s="",pts="",dots="";
  for(const v of [0,max/2,max])s+='<line x1="34" x2="356" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--line)"/><text x="0" y="'+(Y(v)+4)+'">'+xN(v)+'</text>';
  cols.forEach((c,i)=>{let y=120;const x=36+i*W;c.v.forEach((v,k)=>{const h=v/max*108;if(h>1){s+='<rect x="'+x+'" y="'+(y-h)+'" width="'+Math.max(2,W-4)+'" height="'+Math.max(1,h-2)+'" rx="2" fill="'+KCOL[KIND[k]]+'"/>';y-=h}});
   if(c.usual!=null){const cx=x+(W-4)/2;pts+=cx+","+Y(c.usual)+" ";dots+='<circle cx="'+cx+'" cy="'+Y(c.usual)+'" r="3" fill="var(--ink)"/>'}});
  s+='<polyline fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 3" points="'+pts+'"/>'+dots;
  cols.forEach((c,i)=>s+='<rect data-i="'+i+'" x="'+(36+i*W)+'" y="6" width="'+W+'" height="118" fill="transparent"/>');
  s+='<text x="36" y="136">'+cols[0].d+'</text><text x="356" y="136" text-anchor="end">'+(byDay?"hoje":"esta semana")+'</text>';
  const d=xSvg(140,s,"Carga de treino por modalidade"),tip=el("div","Toca numa barra para ver os valores.","mut");
  d.onclick=d.onpointermove=e=>{const i=e.target.dataset.i;if(i==null)return;const c=cols[+i];
   tip.textContent=(byDay?c.d:"Semana de "+c.d+(c.now?" (em curso)":""))+": carga "+xN(sum(c.v,x=>x))+" em "+xN(c.h,1)+" h"+(c.usual!=null?", habitual "+xN(c.usual):"")};
  const used=KIND.filter((k,j)=>cols.some(c=>c.v[j]));
  cBox.append(xKey([...used.map(k=>[KNAME[k],KCOL[k]]),["Habitual (4 semanas antes)","var(--ink)"]]),d,tip)}

 function form(){const {out,first}=xSeries(),p=out.slice(-Math.max(30,days));
  chart(fBox,"pForm",p.map(x=>xDm(x.date)),[{n:"Forma (CTL)",c:"swim",v:p.map(x=>x.ctl)},{n:"Fadiga (ATL)",c:"run",v:p.map(x=>x.atl)}],v=>xN(v));
  if(first<42)none(fBox,"Com menos de 6 semanas de histórico é pouco fiável.")}

 function mix(){const all_=within(0,days),tot=sum(all_,a=>a.min);if(!tot){none(mBox,"Sem treinos neste período.");return}
  if(sport=="all"){const C=2*Math.PI*46,row=el("div",null,"row"),list=el("div");row.style.gap="16px";let at=0,s="";
   for(const k of KIND){const v=sum(all_.filter(a=>kind(a)==k),a=>a.min);if(!v)continue;const len=v/tot*C;
    s+='<circle cx="60" cy="60" r="46" fill="none" stroke="'+KCOL[k]+'" stroke-width="18" stroke-dasharray="'+Math.max(1,len-2)+' '+C+'" stroke-dashoffset="'+(-at)+'" transform="rotate(-90 60 60)"/>';at+=len;
    const r=el("div"),i=el("i",null,"key");i.style.background=KCOL[k];r.append(i,KNAME[k]+" "+Math.round(100*v/tot)+"% · "+xN(v/60,1)+" h");list.append(r)}
   const d=el("div");d.innerHTML='<svg viewBox="0 0 120 120" role="img" aria-label="Distribuição do tempo por modalidade" style="width:128px">'+s+'<text x="60" y="65" text-anchor="middle" style="fill:var(--ink);font-size:17px;font-weight:700">'+xN(tot/60,1)+' h</text></svg>';
   row.append(d,list);mBox.append(row)}
  const l=mine(all_);if(l.length)xZones(mBox,l);else none(mBox,"Sem treinos desta modalidade neste período.")}

 function trends(){const M=[];for(let i=5;i>=0;i--){const d=today();d.setDate(1);d.setMonth(d.getMonth()-i);M.push([d.toLocaleDateString("pt-PT",{month:"short"}).replace(".",""),iso(d).slice(0,7)])}
  const lab=M.map(m=>m[0]),month=(k,ok_)=>M.map(m=>done().filter(a=>a.sport==k&&a.date.startsWith(m[1])&&ok_(a))),T=a=>a.mov||a.min;
  const g=el("div",null,"grid");g.style.gridTemplateColumns="repeat(auto-fit,minmax(min(420px,100%),1fr))";vBox.append(g);
  const add=(id,title,c,v,fmt)=>{if(v.filter(x=>x!=null).length<2)return false;const cell=el("div");cell.append(el("b",title));g.append(cell);chart(cell,id,lab,[{n:"média de cada mês",c,v}],fmt);return true};
  let any=false;const show=k=>sport=="all"||sport==k;
  if(show("run")){any=add("pRun","Corrida: ritmo por km (mais baixo é melhor)","run",month("run",a=>a.km>0&&!a.indoor).map(l=>l.length?sum(l,T)*60/sum(l,a=>a.km):null),fp)||any}
  if(show("swim")){any=add("pSwim","Natação: ritmo por 100 m (mais baixo é melhor)","swim",month("swim",a=>a.km>0).map(l=>l.length?sum(l,T)*6/sum(l,a=>a.km):null),fp)||any}
  if(show("bike")){const pw=month("bike",a=>a.power>0);
   any=(pw.filter(l=>l.length).length>1?add("pBike","Ciclismo: potência média (W)","bike",pw.map(l=>l.length?sum(l,a=>a.power*a.min)/sum(l,a=>a.min):null),v=>xN(v))
    :add("pBike","Ciclismo: velocidade média (km/h)","bike",month("bike",a=>a.km>0&&!a.indoor).map(l=>l.length?sum(l,a=>a.km)/(sum(l,T)/60):null),v=>xN(v,1)))||any}
  if(sport=="all"||sport=="run"){any=add("pVo2","VO₂ máximo","bike",M.map(m=>{const l=daily.filter(d=>d.vo2!=null&&d.date.startsWith(m[1]));return l.length?+l[l.length-1].vo2:null}),v=>xN(v,1))||any}
  if(!any)none(vBox,sport=="strength"?"A força não tem indicador de evolução.":"São precisos pelo menos 2 meses com treinos.")}

 function recovery(){const n=Math.max(14,days),ds=[...Array(n)].map((_,i)=>iso(xBack(n-1-i))),by=Object.fromEntries(daily.map(d=>[d.date,d])),lab=ds.map(d=>xDm(day(d)));
  for(const [id,k,title,c,dec] of [["pHrv","hrv","VRC noturna (ms)","bike",0],["pSleep","sleep_h","Sono (horas)","swim",1]]){
   rBox.append(el("b",title));chart(rBox,id,lab,[{n:title,c,v:ds.map(d=>by[d]&&by[d][k]!=null?+by[d][k]:null)}],v=>xN(v,dec))}}

 function last(){const l=mine(done()).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);if(!l.length){none(lBox,"Sem treinos.");return}
  const t=el("table"),metric=a=>a.sport=="swim"||a.sport=="run"?pace(a.sport,a.mov||a.min,a.km):a.sport=="bike"?(a.power?a.power+" W":pace("bike",a.mov||a.min,a.km)):a.hr?"FC "+a.hr:"–";
  const head=el("tr");for(const h of ["Data","Treino","Tempo","Ritmo / W","Carga"])head.append(el("th",h));t.append(head);
  for(const a of l){const tr=el("tr"),name=el("td"),i=el("i",null,"key");i.style.background=KCOL[kind(a)];name.append(i,NAMES[a.sport]||"Outro");
   tr.append(el("td",xDm(day(a.date))),name,el("td",dur(a.min)),el("td",metric(a)),el("td",xN(load(a))));t.append(tr)}
  lBox.append(t)}

 function draw(){for(const b of [kBox,eBox,cBox,fBox,mBox,vBox,rBox,lBox])b.textContent="";top();state();loadChart();form();mix();trends();recovery();last()}
 const prev=oToday;oToday=function(t){prev(t);draw()}})();
