/* Mês e ano em comparação: o mês face ao homólogo (ou ao anterior) e o ano face ao ano passado. */
(function(){
 const sec=el("section"),box=el("div");sec.append(el("h2","Mês e ano em comparação"),box);$("app").append(sec);
 let view="mes",pick="ano",month="",year=""; /* month e year: "" = automático, "cur" ou "prev" */
 const p2=n=>String(n).padStart(2,"0"),key=(y,m,d)=>y+"-"+p2(m+1)+"-"+p2(d);
 const lastDay=(y,m)=>new Date(y,m+1,0).getDate(),monthName=(y,m,o={month:"long"})=>new Date(y,m,15).toLocaleDateString("pt-PT",o).replace(".","");
 const shortM=(y,m)=>monthName(y,m,{month:"short"});
 const upTo=(l,y,m,n)=>l.filter(a=>a.date>=key(y,m,1)&&a.date<=key(y,m,n));
 const firstOf=l=>l.reduce((a,x)=>x.date<a?x.date:a,l[0].date);
 const hasMonth=(l,y,m)=>{const ym=key(y,m,1).slice(0,7);return l.some(a=>a.date.startsWith(ym))};
 const cap=t=>t[0].toUpperCase()+t.slice(1);
 const T=a=>a.mov||a.min,km=(l,s)=>sum(l.filter(a=>a.sport==s),a=>a.km),hours=l=>sum(l,a=>a.min)/60;
 const tint=(e,c)=>{if(c)e.style.color=c;return e};
 const pct=(a,b)=>b?Math.round(100*(a/b-1)):null;
 /* verde melhor, vermelho pior, amarelo igual (diferença até 2%) */
 const col=d=>d==null?C_UP:Math.abs(d)<3?C_SAME:d>0?C_UP:C_DOWN;
 const arrow=d=>d==null?"novo":d?(d>0?"▲ ":"▼ ")+Math.abs(d)+"%":"igual";
 /* ritmo médio de treinos no exterior, com pelo menos 2 em cada período; eff = velocidade por batimento acima do repouso */
 const outdoor=(l,s)=>{const x=l.filter(a=>a.sport==s&&a.km>0&&!a.indoor);if(x.length<2)return null;const rest=hrRest(),h=x.filter(a=>a.hr>rest+20);
  return{min:sum(x,T),km:sum(x,a=>a.km),eff:h.length>=2?sum(h,a=>a.km)/sum(h,a=>(a.hr-rest)*T(a)):0}};
 const chips=(label,list,cur,set)=>{const r=el("div",null,"row");r.style.cssText="margin:6px 0;gap:4px";r.setAttribute("role","group");r.setAttribute("aria-label",label);
  for(const [k,n] of list){const b=el("button",n,cur==k?"on":"");b.type="button";b.style.cssText="font-size:12.5px;padding:5px 8px";b.setAttribute("aria-pressed",cur==k);b.onclick=()=>{set(k);draw()};r.append(b)}return r};
 const grid=heads=>{const t=el("table"),h=el("tr");heads.forEach(x=>h.append(el("th",x)));t.append(h);return t};
 const line_=(t,cells,color)=>{const tr=el("tr");cells.forEach(c=>tr.append(el("td",c)));if(color)tr.lastChild.style.color=color;t.append(tr)};
 /* linhas comuns ao mês e ao ano; ref=null mostra só o período atual */
 function compare(cur,ref,curHead,refHead){const t=grid(ref?["",curHead,refHead,"Diferença"]:["",curHead]),faster=[],slower=[];let adjusted=false;
  const amount=(label,f,dec=0)=>{const a=f(cur),b=ref?f(ref):0;if(!a&&!b)return;if(!ref){line_(t,[label,xN(a,dec)]);return}
   const d=pct(a,b);line_(t,[label,xN(a,dec),xN(b,dec),cur.length?arrow(d):"–"],cur.length?col(d):"")};
  amount("Horas",hours,1);amount("Treinos",l=>l.length);amount("Dias ativos",l=>new Set(l.map(a=>a.date)).size);
  amount("Natação (m)",l=>km(l,"swim")*1000);amount("Bicicleta (km)",l=>km(l,"bike"));amount("Corrida (km)",l=>km(l,"run"));
  if(ref)for(const [s,label,word] of[["run","Ritmo corrida /km","corrida"],["swim","Ritmo natação /100 m","natação"],["bike","Bicicleta km/h","bicicleta"]]){const a=outdoor(cur,s),b=outdoor(ref,s);if(!a||!b)continue;
   /* a correr e a pedalar conta o esforço: mais rápido só porque o coração foi mais alto não é evolução */
   const eff=s!="swim"&&a.eff&&b.eff,d=100*((eff?a.eff/b.eff:(a.km/a.min)/(b.km/b.min))-1),same=Math.abs(d)<2,f=x=>pace(s,x.min,x.km).split(" ")[0];
   if(eff)adjusted=true;if(!same)(d>0?faster:slower).push(word);
   line_(t,[label,f(a),f(b),same?"igual":d>0?"mais rápido":"mais lento"],same?C_SAME:d>0?C_UP:C_DOWN)}
  return{t,faster,slower,adjusted}}
 function result(c){const out=[];const list=l=>l.join(" e ");
  if(c.faster.length||c.slower.length)out.push(tint(el("div",(c.faster.length?"Mais rápido em "+list(c.faster)+(c.slower.length?", mais lento em "+list(c.slower):""):"Mais lento em "+list(c.slower)+" (calor, percurso e cansaço também contam)")+"."),c.slower.length?(c.faster.length?"":C_DOWN):C_UP));
  out.push(c.t);
  if(c.t.rows[0].cells.length>2)out.push(el("p","Verde: melhor · Vermelho: pior · Amarelo: igual. Nas horas e distâncias, melhor quer dizer mais."+(c.adjusted?" Na corrida e na bicicleta o ritmo desconta o esforço, pela frequência cardíaca.":""),"mut"));
  return out}
 const headline=(cur,ref,than)=>{if(!ref.length)return el("div","Sem treinos "+than+" nos mesmos dias","big");const d=pct(hours(cur),hours(ref));return tint(el("div",d==null?"Sem horas para comparar":Math.abs(d)<3?"As mesmas horas que "+than:Math.abs(d)+"% "+(d>0?"mais":"menos")+" horas que "+than,"big"),d==null?"":col(d))};
 function lastYearButton(all_,y,m){if(!gSaved||firstOf(all_)<=key(y-1,m,7))return;const b=el("button","Trazer o ano passado do Garmin");b.type="button";b.onclick=()=>{syncNow(b,true);$("syncmsg").scrollIntoView({block:"center"})};box.append(b)}

 function monthView(all_,sel){
  const t=today();let y=t.getFullYear(),m=t.getMonth(),n=t.getDate();const before=sel=="prev";
  if(before){m--;if(m<0){m=11;y--}n=lastDay(y,m)}
  const whole=n==lastDay(y,m),first=firstOf(all_);
  /* só serve de termo de comparação um mês com treinos, que o histórico apanhe desde o início */
  const make=(ry,rm)=>{const days=whole?lastDay(ry,rm):Math.min(n,lastDay(ry,rm));return hasMonth(all_,ry,rm)&&first<=key(ry,rm,7)?{y:ry,m:rm,days,l:upTo(all_,ry,rm,days)}:null};
  const opts={ano:make(y-1,m),mes:make(m?y:y-1,m?m-1:11)},which=opts[pick]?pick:opts.ano?"ano":"mes",R=opts[which];
  const cur=upTo(all_,y,m,n),name=monthName(y,m),refName=R&&(monthName(R.y,R.m)+(R.y!=y?" de "+R.y:""));
  const curPartial=!before||partialMonth(key(y,m,1).slice(0,7));
  box.append(el("div",(whole?name+" de "+y:"1 a "+n+" de "+name+" de "+y)+(R?", face a "+(whole?"":"igual período de ")+monthName(R.y,R.m)+" de "+R.y:""),"mut"));
  if(opts.ano&&opts.mes)box.append(chips("Comparar com",[["ano","Com "+shortM(opts.ano.y,opts.ano.m)+" "+opts.ano.y],["mes","Com "+shortM(opts.mes.y,opts.mes.m)+" "+opts.mes.y]],which,v=>pick=v));
  if(R)box.append(cur.length?headline(cur,R.l,"em "+refName):el("div",(before?"Sem":"Ainda sem")+" treinos em "+name,"big"));
  const head=(yy,mm)=>shortM(yy,mm)+" "+String(yy).slice(2);
  box.append(...result(compare(cur,R&&R.l,head(y,m)+(curPartial?"*":""),R&&head(R.y,R.m))));
  if(curPartial)box.append(el("p","* Mês incompleto"+(before?": os dados começam a meio do mês.":whole?": ainda está em curso (hoje é o último dia).":": ainda está em curso, por isso compara-se o mesmo número de dias nos dois meses."),"mut"));
  /* o gráfico mostra o mês de referência inteiro, para se ver para onde se vai */
  if(R){const end=lastDay(R.y,R.m),N=Math.max(lastDay(y,m),end),acc=(l,days)=>{let s=0;return[...Array(N)].map((_,i)=>{if(i>=days)return null;s+=hours(l.filter(a=>+a.date.slice(8,10)==i+1));return s})},holder=el("div");
   holder.id="mesChart";box.append(el("b","Horas acumuladas ao longo do mês"),holder);
   line("mesChart",[...Array(N)].map((_,i)=>String(i+1)),[{n:name,c:"run",v:acc(cur,n)},{n:refName,c:"mut",v:acc(upTo(all_,R.y,R.m,end),end)}],v=>xN(v,1)+" h")}
  else box.append(el("p","Ainda não há um mês anterior completo no histórico para comparar.","mut"));
  if(!opts.ano){box.append(el("p","Sem dados de "+monthName(y-1,m)+" de "+(y-1)+(R?": por isso comparo com o mês anterior.":"."),"mut"));lastYearButton(all_,y,m)}
  const now=t.getMonth();if(!hasMonth(all_,t.getFullYear(),now))box.append(el("p","Ainda não há treinos em "+monthName(t.getFullYear(),now)+(before?": por isso mostro o mês anterior.":"."),"mut"))}

 function yearView(all_,sel){
  const t=today();let y=t.getFullYear(),m=t.getMonth(),n=t.getDate();const early=sel=="prev";
  if(early){y--;m=11}
  const first=firstOf(all_);
  /* 2: mês com dados desde o início; 1: os dados começam a meio; 0: sem dados.
     Um mês já fechado sem um único treino conta como falta de dados, para uma falha no histórico não parecer uma quebra. */
  const has=(yy,i)=>{const ym=key(yy,i,1).slice(0,7);return all_.some(a=>a.date.startsWith(ym))};
  const cover=(yy,i,running)=>first>key(yy,i,lastDay(yy,i))||(!running&&!has(yy,i))?0:first<=key(yy,i,7)?2:1;
  const rows=[...Array(m+1)].map((_,i)=>{const running=!early&&i==m,days=yy=>running?Math.min(n,lastDay(yy,i)):lastDay(yy,i);
   return{i,running,c:cover(y,i,running),p:cover(y-1,i),cur:upTo(all_,y,i,days(y)),ref:upTo(all_,y-1,i,days(y-1))}});
  const both=rows.filter(r=>r.c==2&&r.p==2),mine=rows.filter(r=>r.c),cur=(both.length?both:mine).flatMap(r=>r.cur),ref=both.length?both.flatMap(r=>r.ref):null;
  const span=l=>l.length==1?shortM(y,l[0].i):l[l.length-1].i-l[0].i==l.length-1?shortM(y,l[0].i)+" a "+shortM(y,l[l.length-1].i):l.map(r=>shortM(y,r.i)).join(", ");
  if(!mine.length){box.append(el("p","Ainda não há treinos em "+y+".","mut"));return}
  box.append(el("div",ref?y+" face a "+(y-1)+", nos mesmos meses: "+span(both)+(both.some(r=>r.running)?" (até dia "+n+")":""):y+": "+span(mine),"mut"));
  box.append(ref?headline(cur,ref,"em "+(y-1)):el("div",xN(hours(cur),1)+" h em "+cur.length+" treinos","big"));
  box.append(...result(compare(cur,ref,String(y),String(y-1))));
  box.append(el("b","Horas em cada mês"));
  const table=grid(["Mês",String(y),String(y-1),"Diferença"]);let mark=false;
  for(const r of rows){const cell=(c,l)=>c?xN(hours(l),1)+(c==1?"*":""):"–",ok=r.c==2&&r.p==2,d=ok?pct(hours(r.cur),hours(r.ref)):null,none=ok&&!r.cur.length&&!r.ref.length;
   if(r.running||r.c==1||r.p==1)mark=true;
   line_(table,[shortM(y,r.i)+(r.running?"*":""),cell(r.c,r.cur),cell(r.p,r.ref),ok&&!none?arrow(d):"–"],ok&&!none?col(d):"")}
  box.append(table);
  if(rows.some(r=>!r.c||!r.p))box.append(el("p","– sem treinos registados nesse mês: não entra na comparação.","mut"));
  if(mark)box.append(el("p","* Incompleto. O mês em curso compara os mesmos dias nos dois anos; meses com dados só desde o meio ficam fora da diferença.","mut"));
  if(!rows.every(r=>r.p==2)){box.append(el("p",ref?"Faltam meses de "+(y-1)+": a comparação usa só os que existem nos dois anos.":"Sem meses de "+(y-1)+" para comparar.","mut"));lastYearButton(all_,y,0)}}

 function draw(){box.textContent="";const all_=allDone();if(!all_.length){box.append(el("p","Ainda não há treinos para comparar.","mut"));return}
  const t=today(),y=t.getFullYear(),m=t.getMonth(),done_=all_.filter(a=>a.date<=iso(t));
  /* mostra o período em curso logo que tenha um treino; antes disso, o que acabou */
  const mon=month||(hasMonth(done_,y,m)?"cur":"prev"),yr=year||(done_.some(a=>a.date.startsWith(y+"-"))?"cur":"prev");
  box.append(chips("Período",[["cur",cap(monthName(y,m))],["prev",cap(monthName(m?y:y-1,m?m-1:11))],["ano","Ano"]],view=="ano"?"ano":mon,v=>{if(v=="ano")view="ano";else{view="mes";month=v}}));
  if(view=="ano"){box.append(chips("Ano",[["cur",String(y)],["prev",String(y-1)]],yr,v=>year=v));yearView(all_,yr)}else monthView(all_,mon)}
 const prev=oToday;oToday=function(top){prev(top);draw()}})();
