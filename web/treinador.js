/* A semana em 5 pontos: o que se olha primeiro num atleta de resistência. Regras simples. */
(function(){const sec=el("section"),box=el("div");sec.append(el("h2","A tua semana em 5 pontos"),box);$("app").append(sec);
 const C={true:["✓","#3ecf8e"],false:["⚠","#ff6b6b"],null:["●","var(--mut)"]};
 function points(){const d=done(),mins=(a,b)=>sum(d.filter(x=>age(x)>=a&&age(x)<b),x=>x.min),out=[];
  /* 1. plano: compara por dia e modalidade, nos 7 dias já terminados */
  const p=plan.filter(x=>!x.skip&&age(x)>=1&&age(x)<=7),total=sum(p,x=>x.min);
  if(total){const pct=planPct(p),sw=p.filter(planM),sm=sum(sw,planM),days=new Set(sw.map(x=>x.date)),sg=Math.round(sum(d.filter(a=>a.sport=="swim"&&days.has(a.date)),a=>a.km)*1000);
   out.push({n:"Volume do plano",v:pct+"% nos últimos 7 dias"+(sm?" · natação "+sg+" de "+sm+" m":""),ok:pct>=80,tip:"Ficou treino por fazer. Não o acumules: segue o plano a partir de hoje.",pri:5})}
  else out.push({n:"Volume do plano",v:"Sem plano nestes 7 dias",ok:null,tip:"Importa o plano em «Plano do treinador», mais abaixo."});
  /* 2. volume face ao habitual */
  const now=mins(0,7)/60,usual=d.some(a=>age(a)>=34)?mins(7,35)/240:0,q=usual?now/usual:0;
  out.push({n:"Volume",v:xN(now,1)+" h"+(usual?" (habitual "+xN(usual,1)+" h)":""),ok:usual?q<=1.3&&q>=.6:null,tip:!usual?"Ainda não há histórico para comparar.":q>1.3?"Subiste depressa: alivia para não te lesionares.":"Semana bem mais leve. Se é descarga, está certo.",pri:q>1.3?3:6});
  /* 3. intensidade: quanto da corrida foi fácil, pela FC média de cada treino */
  const h=aRunsHard(14),easy=Math.round(100*(1-h.p));
  out.push(h.n>=3?{n:"Intensidade",v:easy+"% da corrida foi fácil (14 dias)",ok:easy>=70,tip:"Corre mais devagar nos dias fáceis: até "+aEasy()+" bpm"+(+profile.lthr?".":" (estimado)."),pri:4}
   :{n:"Intensidade",v:"Poucas corridas com FC",ok:null,tip:"São precisas 3 corridas em 14 dias."});
  /* 4. como te sentes */
  const c=eCheck.filter(x=>age(x)>=0&&age(x)<7),f=c.filter(x=>x.fatigue).map(x=>+x.fatigue),tired=f.length?aAvg(f):0,pain=c.filter(x=>x.pain).length;
  out.push(c.length?{n:"Como te sentes",v:[tired?"cansaço "+xN(tired,1)+" em 5":null,pain?"dores ou doença em "+pain+(pain==1?" dia":" dias"):"sem dores"].filter(Boolean).join(" · "),ok:!pain&&tired<3.5,tip:pain?"Fala com o teu treinador antes do próximo treino forte.":"Cansaço alto: troca um treino forte por um fácil.",pri:pain?1:2}
   :{n:"Como te sentes",v:"Sem registos esta semana",ok:null,tip:"Preenche no separador Hoje. Demora segundos."});
  /* 5. sono e recuperação */
  const sl=daily.filter(x=>x.sleep_h!=null&&age(x)>=0&&age(x)<7).map(x=>+x.sleep_h),hrv=aBase("hrv"),low=hrv&&hrv.now<hrv.lo;
  out.push(sl.length>=3||hrv?{n:"Recuperação",v:[sl.length>=3?xN(aAvg(sl),1)+" h de sono por noite":null,hrv?"VRC "+(low?"abaixo do normal":"normal"):null].filter(Boolean).join(" · "),ok:!low&&!(sl.length>=3&&aAvg(sl)<7),tip:low?"Recuperação fraca: prefere treino fácil.":"Tenta dormir pelo menos 7 horas.",pri:2}
   :{n:"Recuperação",v:"Sem dados de sono",ok:null,tip:"Sincroniza o Garmin."});
  return out}
 function draw(){box.textContent="";const l=points(),bad=l.filter(x=>x.ok===false).sort((a,b)=>a.pri-b.pri),known=l.some(x=>x.ok!==null);
  const top=el("div",bad.length?bad[0].tip:known?"Semana equilibrada: segue o plano.":"Ainda faltam dados para avaliar a semana.");top.style.cssText="font-weight:700;margin-bottom:8px";box.append(top);
  for(const x of l){const [icon,color]=C[x.ok],r=el("div");r.style.cssText="display:flex;gap:10px;padding:7px 0;border-top:1px solid var(--line)";
   const i=el("b",icon),t=el("div");i.style.color=color;t.append(el("div",x.n),el("div",x.v,"mut"));if(x.ok!==true&&x.tip!==top.textContent)t.append(el("div",x.tip,"mut"));r.append(i,t);box.append(r)}
  box.append(el("p","Regras simples. Quem te conhece é o teu treinador.","mut"))}
 const prev=oToday;oToday=function(top){prev(top);draw()}})();
