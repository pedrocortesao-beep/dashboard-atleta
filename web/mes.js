/* O mês em comparação: face ao mesmo mês do ano anterior, se houver dados, ou ao mês anterior. */
(function(){
 const sec=el("section"),box=el("div");sec.append(el("h2","O mês em comparação"),box);$("app").append(sec);
 const GOOD="#3ecf8e",WARN="#e0a100";
 let pick="ano";
 const p2=n=>String(n).padStart(2,"0"),key=(y,m,d)=>y+"-"+p2(m+1)+"-"+p2(d);
 const lastDay=(y,m)=>new Date(y,m+1,0).getDate(),monthName=(y,m,o={month:"long"})=>new Date(y,m,15).toLocaleDateString("pt-PT",o).replace(".","");
 /* os treinos recentes vêm da lista atual; os mais antigos, do histórico completo */
 function history(){const cut=iso(new Date(Date.now()-200*DAY));return done().concat((pAll||[]).filter(a=>a.min>0&&a.date<cut))}
 const upTo=(l,y,m,n)=>l.filter(a=>a.date>=key(y,m,1)&&a.date<=key(y,m,n));
 const T=a=>a.mov||a.min,km=(l,s)=>sum(l.filter(a=>a.sport==s),a=>a.km);
 /* ritmo médio de treinos no exterior, com pelo menos 2 em cada mês; eff = velocidade por batimento */
 const outdoor=(l,s)=>{const x=l.filter(a=>a.sport==s&&a.km>0&&!a.indoor);if(x.length<2)return null;const h=x.filter(a=>a.hr>0);
  return{min:sum(x,T),km:sum(x,a=>a.km),eff:h.length>=2?sum(h,a=>a.km)/sum(h,a=>a.hr*T(a)):0}};
 function draw(){box.textContent="";const all_=history();if(!all_.length){box.append(el("p","Ainda não há treinos para comparar.","mut"));return}
  const t=today();let y=t.getFullYear(),m=t.getMonth(),n=t.getDate(),early=false;
  /* nos primeiros dias do mês há pouco para comparar: mostra o mês que acabou */
  if(n<=3){early=true;m--;if(m<0){m=11;y--}n=lastDay(y,m)}
  const whole=n==lastDay(y,m),first=all_.reduce((a,x)=>x.date<a?x.date:a,all_[0].date);
  /* só serve de termo de comparação um mês que o histórico apanhe desde o início */
  const make=(ry,rm)=>{const days=whole?lastDay(ry,rm):Math.min(n,lastDay(ry,rm)),l=upTo(all_,ry,rm,days);return l.length&&first<=key(ry,rm,7)?{y:ry,m:rm,days,l}:null};
  const opts={ano:make(y-1,m),mes:make(m?y:y-1,m?m-1:11)},which=opts[pick]?pick:opts.ano?"ano":"mes",R=opts[which];
  const cur=upTo(all_,y,m,n),name=monthName(y,m),refName=R&&(monthName(R.y,R.m)+(R.y!=y?" de "+R.y:""));
  box.append(el("div",(whole?name+" (mês completo)":"1 a "+n+" de "+name)+(R?", face a "+(whole?"":"igual período de ")+refName:""),"mut"));
  if(opts.ano&&opts.mes){const r=el("div",null,"row");r.style.cssText="margin:6px 0;gap:4px";r.setAttribute("role","group");r.setAttribute("aria-label","Comparar com");
   for(const [k,o] of[["ano",opts.ano],["mes",opts.mes]]){const b=el("button","Com "+monthName(o.y,o.m)+(o.y!=y?" "+o.y:""),which==k?"on":"");b.type="button";b.style.cssText="font-size:12.5px;padding:5px 8px";b.setAttribute("aria-pressed",which==k);b.onclick=()=>{pick=k;draw()};r.append(b)}box.append(r)}
  const hours=l=>sum(l,a=>a.min)/60;
  if(R){const d=Math.round(100*(hours(cur)/hours(R.l)-1));box.append(el("div",!cur.length?"Ainda sem treinos em "+name:Math.abs(d)<3?"As mesmas horas que em "+refName:Math.abs(d)+"% "+(d>0?"mais":"menos")+" horas que em "+refName,"big"))}
  const table=el("table"),head=el("tr"),short=(yy,mm)=>monthName(yy,mm,{month:"short"})+(yy!=y?" "+String(yy).slice(2):"");
  for(const h of["",short(y,m),...(R?[short(R.y,R.m),"Diferença"]:[])])head.append(el("th",h));table.append(head);
  const row=(label,a,b,diff,color)=>{const tr=el("tr");tr.append(el("td",label),el("td",a));if(R){const d=el("td",diff);if(color)d.style.color=color;tr.append(el("td",b),d)}table.append(tr)};
  const amount=(label,f,dec=0)=>{const a=f(cur),b=R?f(R.l):0;if(!a&&!b)return;const d=b?Math.round(100*(a/b-1)):null;
   row(label,xN(a,dec),xN(b,dec),!cur.length?"–":d==null?"novo":d?(d>0?"▲ ":"▼ ")+Math.abs(d)+"%":"igual")};
  amount("Horas",hours,1);amount("Treinos",l=>l.length);amount("Dias ativos",l=>new Set(l.map(a=>a.date)).size);
  amount("Natação (m)",l=>km(l,"swim")*1000);amount("Bicicleta (km)",l=>km(l,"bike"));amount("Corrida (km)",l=>km(l,"run"));
  const faster=[],slower=[];let adjusted=false;
  if(R)for(const [s,label,word] of[["run","Ritmo corrida /km","corrida"],["swim","Ritmo natação /100 m","natação"],["bike","Bicicleta km/h","bicicleta"]]){const a=outdoor(cur,s),b=outdoor(R.l,s);if(!a||!b)continue;
   /* a correr e a pedalar conta o esforço: mais rápido só porque o coração foi mais alto não é evolução */
   const eff=s!="swim"&&a.eff&&b.eff,d=100*((eff?a.eff/b.eff:(a.km/a.min)/(b.km/b.min))-1),f=x=>pace(s,x.min,x.km).split(" ")[0];
   if(eff)adjusted=true;if(d>=2)faster.push(word);else if(d<=-2)slower.push(word);
   row(label,f(a),f(b),Math.abs(d)<2?"igual":d>0?"mais rápido":"mais lento",Math.abs(d)<2?"":d>0?GOOD:WARN)}
  if(faster.length||slower.length){const list=l=>l.join(" e "),e=el("div",(faster.length?"Evolução: mais rápido em "+list(faster)+(slower.length?", mais lento em "+list(slower):""):"Mais lento em "+list(slower)+" (calor, percurso e cansaço também contam)")+".");e.style.color=slower.length?WARN:GOOD;box.append(e)}
  box.append(table);
  if(adjusted)box.append(el("div","Na corrida e na bicicleta a diferença desconta o esforço, pela frequência cardíaca.","mut"));
  if(R){const N=Math.max(n,R.days),sum_=(l,days)=>{let s=0;return[...Array(N)].map((_,i)=>{if(i>=days)return null;s+=hours(l.filter(a=>+a.date.slice(8,10)==i+1));return s})},holder=el("div");
   holder.id="mesChart";box.append(el("b","Horas acumuladas ao longo do mês"),holder);
   line("mesChart",[...Array(N)].map((_,i)=>String(i+1)),[{n:name,c:"run",v:sum_(cur,n)},{n:refName,c:"mut",v:sum_(R.l,R.days)}],v=>xN(v,1)+" h")}
  else box.append(el("p","Ainda não há um mês anterior completo no histórico para comparar.","mut"));
  if(!opts.ano){const want=monthName(y-1,m)+" de "+(y-1);box.append(el("p","Sem dados de "+want+(R?": por isso comparo com o mês anterior.":"."),"mut"));
   if(gSaved&&first>key(y-1,m,7)){const b=el("button","Trazer o ano passado do Garmin");b.type="button";b.onclick=()=>{syncNow(b,true);$("syncmsg").scrollIntoView({block:"center"})};box.append(b)}}
  if(early)box.append(el("p","Nos primeiros 3 dias do mês mostro o mês que acabou.","mut"))}
 const prev=oToday;oToday=function(top){prev(top);draw()}})();
