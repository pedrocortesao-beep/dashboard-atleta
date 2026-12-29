/* Mês contra mês, previsão de forma e uma meta curta. Estimativas por regras simples. */
(function(){const sec=el("section"),box=el("div");sec.append(el("h2","Previsão: para onde vais"),box);$("app").append(sec);
 const GOOD="#3ecf8e",BAD="#ff6b6b";
 const tint=(e,c)=>{e.style.color=c;return e};
 const between=(l,a,b)=>l.filter(x=>age(x)>=a&&age(x)<b);
 /* forma: média ponderada da carga diária (42 dias), a mesma ideia do gráfico "Forma e previsão" */
 function fitness(weekly){const by={};for(const a of done())by[a.date]=(by[a.date]||0)+load(a);
  const past=[],d=today(),k=1-Math.exp(-1/42);d.setDate(d.getDate()-199);let f=0;
  const first=done().length?done()[0].date:iso(today());
  /* começa na carga média das primeiras 4 semanas, para não parecer que partiste do zero */
  const start=day(first),end=new Date(start);end.setDate(end.getDate()+28);f=sum(done().filter(a=>day(a.date)<end),load)/28;
  for(;d<=today();d.setDate(d.getDate()+1)){const key=iso(d);if(key<first)continue;f+=k*((by[key]||0)-f);past.push(f)}
  return{now:f,past:past.slice(-56),next:w=>{const out=[];let v=f;for(let i=0;i<56;i++){v+=k*(w/7-v);out.push(v)}return out}}}
 /* carga prevista pelo plano: usa a carga por minuto que costumas ter em cada modalidade */
 function planned(){const per=s=>{const l=between(done().filter(a=>a.sport==s),0,90),m=sum(l,a=>a.min);return m?sum(l,load)/m:.82};
  const l=plan.filter(x=>!x.skip&&age(x)<=0&&age(x)>-7);return l.length>=3?sum(l,x=>x.min*per(x.sport)):null}
 function compliance(){const p=plan.filter(x=>!x.skip&&age(x)>0&&age(x)<=28);if(p.length<3)return null;const days=new Set(p.map(x=>x.date));
  return Math.min(100,Math.round(100*sum(done().filter(a=>days.has(a.date)),a=>a.min)/sum(p,x=>x.min)))}
 function chart(f,cur,pl){const NS="http://www.w3.org/2000/svg",W=320,H=130,a=f.next(cur),b=pl==null?null:f.next(pl);
  const all=[...f.past,...(b||a)],lo=Math.min(...all)*.9,hi=Math.max(...all)*1.08||1,n=f.past.length+56;
  const X=i=>4+i*(W-8)/(n-1),Y=v=>H-8-(v-lo)/(hi-lo||1)*(H-18);
  const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.style.width="100%";svg.setAttribute("role","img");svg.setAttribute("aria-label","Forma das últimas semanas e previsão para 8 semanas");
  const add=(t,o)=>{const e=document.createElementNS(NS,t);for(const k in o)e.setAttribute(k,o[k]);svg.append(e);return e};
  const line=(v,from,color,dash)=>add("polyline",{points:v.map((y,i)=>X(from+i)+","+Y(y)).join(" "),fill:"none",stroke:color,"stroke-width":2.5,"stroke-dasharray":dash||"none","stroke-linecap":"round"});
  const now=f.past.length-1;add("line",{x1:X(now),x2:X(now),y1:4,y2:H-4,stroke:"var(--line)"});
  line(f.past,0,"var(--swim)");if(b)line([f.now,...b],now,GOOD,"7 4");else line([f.now,...a],now,"var(--mut)","2 5");
  add("circle",{cx:X(now),cy:Y(f.now),r:4,fill:"var(--swim)"});add("text",{x:X(now)-4,y:12,"text-anchor":"end",fill:"var(--mut)","font-size":11}).textContent="hoje";
  add("text",{x:W-4,y:12,"text-anchor":"end",fill:"var(--mut)","font-size":11}).textContent="+8 semanas";return svg}
 /* tendência do ritmo de corrida com o mesmo esforço: só com dados suficientes, e com limite de ±4% */
 function runTrend(){const l=between(done().filter(a=>a.sport=="run"&&a.hr&&a.km&&!a.indoor&&a.min>=15),0,84);if(l.length<8)return null;
  const p=l.map(a=>[-age(a),a.km*1000/(a.mov||a.min)/a.hr]),mx=sum(p,q=>q[0])/p.length,my=sum(p,q=>q[1])/p.length,den=sum(p,q=>(q[0]-mx)**2);
  if(!den||Math.max(...l.map(age))-Math.min(...l.map(age))<42)return null;
  const slope=sum(p,q=>(q[0]-mx)*(q[1]-my))/den,ch=Math.max(-.04,Math.min(.04,slope*56/my));
  const hr=Math.round(sum(l,a=>a.hr)/l.length),sec=1000/((my-slope*mx)*hr)*60;return{hr,now:sec,then:sec/(1+ch),ch:ch*100}}
 const mmss=s=>Math.floor(Math.round(s)/60)+":"+String(Math.round(s)%60).padStart(2,"0")+" /km";
 function draw(){box.textContent="";const d=done();if(d.length<5){box.append(el("p","São precisos mais treinos para comparar e prever. Cada um conta.","mut"));return}
  /* 1. últimos 28 dias face aos 28 anteriores */
  const c=between(d,0,28),p=between(d,28,56),wins=[],rows=[];
  const avg=(k,a,b)=>{const l=between(daily.filter(x=>x[k]!=null),a,b);return l.length>=5?sum(l,x=>+x[k])/l.length:null};
  const row=(name,now,before,fmt,higher,min,win)=>{if(now==null||before==null||!before)return;const diff=now-before,pct=100*diff/before,flat=Math.abs(pct)<min,good=higher?diff>0:diff<0;
   rows.push([name,fmt(now)+" (antes "+fmt(before)+")",flat?"● igual":(diff>0?"▲ ":"▼ ")+Math.abs(Math.round(pct))+"%",flat?null:good]);if(!flat&&good&&win)wins.push(win)};
  if(p.length){row("Horas",sum(c,a=>a.min)/60,sum(p,a=>a.min)/60,v=>xN(v,1)+" h",true,5,"treinaste mais tempo");
   row("Treinos",c.length,p.length,v=>String(v),true,5,"treinaste mais vezes")}
  for(const s of S){const a=stats(c.filter(x=>x.sport==s)),b=stats(p.filter(x=>x.sport==s));if(a.n<3||b.n<3||!a.spd||!b.spd)continue;
   const hr=s!="swim"&&a.hn>=3&&b.hn>=3;row(NAMES[s]+(hr?" (velocidade por batimento)":" (velocidade média)"),hr?a.eff:a.spd*60,hr?b.eff:b.spd*60,v=>xN(v,hr?2:1)+(hr?" m":s=="swim"?" km/h":" km/h"),true,2,"melhoraste em "+NAMES[s].toLowerCase())}
  row("VRC",avg("hrv",0,28),avg("hrv",28,56),v=>xN(v)+" ms",true,3,"recuperas melhor");
  row("FC em repouso",avg("rhr",0,28),avg("rhr",28,56),v=>xN(v)+" bpm",false,2,"o coração em repouso está mais calmo");
  box.append(el("div","Últimos 28 dias face aos 28 anteriores","mut"));
  if(!rows.length)box.append(el("p","Ainda não há um mês anterior para comparar.","mut"));
  for(const [n,v,m,good] of rows){const r=el("div");r.style.cssText="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)";
   const l=el("div");l.append(el("div",n),el("div",v,"mut"));const k=el("b",m);k.style.whiteSpace="nowrap";if(good!=null)tint(k,good?GOOD:BAD);r.append(l,k);box.append(r)}
  /* 2. forma prevista */
  const cur=sum(between(d,0,28),load)/4,pl=planned(),f=fitness(cur),h=el("h2","Daqui a 8 semanas");h.style.marginTop="14px";box.append(h,chart(f,cur,pl),el("div",pl==null?"Azul: até hoje. Pontilhado: se mantiveres o ritmo.":"Azul: até hoje. Verde: se cumprires o plano.","mut"));
  const pct=w=>f.now>0?Math.round(100*(f.next(w)[55]/f.now-1)):0,sg=v=>(v>0?"+":"")+v+"%";
  if(pl!=null){const v=pct(pl);box.append(tint(el("div","Se cumprires o plano: condição física "+sg(v),"big"),v>0?GOOD:v<0?BAD:"var(--ink)"),el("div","Ao ritmo do último mês: "+sg(pct(cur)),"mut"));
   if(v<-3)box.append(el("div","Esta semana do plano é mais leve que o teu mês. Se é semana de descarga, está certo.","mut"));
   if(pl>cur*1.3)box.append(el("div","O plano pede muito mais do que tens feito: sobe aos poucos.","mut"))}
  else{const v=pct(cur);box.append(tint(el("div","Ao ritmo do último mês: condição física "+sg(v),"big"),v>0?GOOD:v<0?BAD:"var(--ink)"),el("div","Importa o plano da semana (Plano → Plano do treinador) para veres a previsão com ele.","mut"))}
  const t=runTrend();if(t)box.append(el("p","Corrida a "+t.hr+" bpm: hoje cerca de "+mmss(t.now)+"; se a tendência das últimas 12 semanas continuar, "+mmss(t.then)+"."));
  const done_=compliance();if(done_!=null)box.append(el("div","Cumpriste "+done_+"% do tempo previsto no plano nas últimas 4 semanas (nos dias com treino marcado).","mut"));
  /* 3. motivação assente nos números */
  let streak=0;const mon=qMon(today()),has=i=>d.some(a=>a.date>=iso(qAdd(mon,-7*i))&&a.date<=iso(qAdd(mon,6-7*i)));for(let i=has(0)?0:1;i<30&&has(i);i++)streak++;
  const week=d.filter(a=>a.date>=iso(mon)).length,usual=Math.max(1,Math.round(between(d,0,28).length/4));
  const m=el("div");m.style.cssText="border-left:4px solid "+GOOD+";padding-left:10px;margin-top:12px";
  m.append(el("b",wins.length?"Boa: "+wins.slice(0,2).join(" e ")+".":"Um mês mais fraco não apaga o que já fizeste."));
  if(streak>=2)m.append(el("div",streak+" semanas seguidas a treinar."));
  const tired=xAlertList().length>0;
  m.append(el("div",tired?"Próximo passo: há alertas no topo, por isso hoje ganha quem recupera bem.":week>=usual?"Já fizeste os "+week+" treinos de uma semana normal. Recupera bem.":"Próximo passo: "+(usual-week)+(usual-week==1?" treino":" treinos")+" até domingo para igualares a tua semana normal."));
  box.append(m)}
 const prev=oToday;oToday=function(top){prev(top);draw()}})();
