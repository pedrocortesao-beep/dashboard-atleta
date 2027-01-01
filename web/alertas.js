/* Alertas a vermelho: valores fora do habitual. São regras simples, não um diagnóstico. */
function xAlertList(){const out=[],when=d=>day(d).toLocaleDateString("pt-PT",{day:"2-digit",month:"2-digit"});
 /* última medição (hoje ou até há 2 dias) face ao normal dos 60 dias anteriores */
 const last=k=>{const d=[...daily].reverse().find(x=>x[k]!=null&&age(x)>=0&&age(x)<=2);if(!d)return null;const ref=daily.filter(x=>x[k]!=null&&age(x)>age(d)&&age(x)<=age(d)+60).map(x=>+x[k]);return{v:+d[k],on:when(d.date),m:ref.length>=14?sum(ref,x=>x)/ref.length:null}};
 const r=last("rhr");if(r&&(r.v>=100||r.m&&r.v>=r.m+7))out.push(["FC em repouso alta: "+xN(r.v)+" bpm em "+r.on+(r.m?" (o teu normal é "+xN(r.m)+")":""),"Pode ser cansaço, doença, calor ou álcool. Evita treino intenso e, se se mantiver vários dias, fala com um médico.",2]);
 const h=last("hrv");if(h&&h.m&&h.v<=h.m*.75)out.push(["VRC muito baixa: "+xN(h.v)+" ms em "+h.on+" (o teu normal é "+xN(h.m)+")","Recuperação fraca: prefere treino leve ou descanso.",2]);
 const max=hrMax(),recent=done().filter(a=>age(a)<14),peak=recent.filter(a=>+a.max_hr>max+5).sort((a,b)=>b.max_hr-a.max_hr)[0];
 if(peak)out.push(["FC acima da máxima: "+peak.max_hr+" bpm em "+when(peak.date)+" (máxima "+(profile.hrmax?"indicada":"estimada")+" "+max+")",(profile.hrmax?"":"Se já mediste a tua máxima, indica-a em Mais → Limiares e zonas. ")+"Pode ser erro do sensor; se sentiste palpitações ou tonturas, fala com um médico.",0]);
 /* com o limiar indicado, só conta acima dele: um treino forte abaixo do limiar é normal */
 const top=Math.max(max*.92,(+profile.lthr||0)*1.02),long=recent.filter(a=>+a.hr>top&&a.min>=30).sort((a,b)=>b.hr-a.hr)[0];
 if(long)out.push(["FC média muito alta: "+long.hr+" bpm durante "+dur(long.min)+" em "+when(long.date),"Confirma se foi prova ou teste. Num treino normal é esforço a mais ou erro do sensor.",0]);
 const sl=daily.filter(d=>d.sleep_h!=null&&age(d)>=0&&age(d)<3).map(d=>+d.sleep_h);
 if(sl.length>=2&&sum(sl,x=>x)/sl.length<6)out.push(["Pouco sono: "+xN(sum(sl,x=>x)/sl.length,1)+" h por noite","Menos de 6 h atrasa a recuperação.",1]);
 const q=ratio();if(q>1.5)out.push(["Semana muito acima do habitual: "+xN(q,2)+"×","Confirma se estava no plano e como te sentes antes de juntar mais intensidade.",1]);
 /* a carga total pode parecer normal e esconder um salto numa só modalidade */
 const long_=done().some(a=>age(a)>=35),mins=(l,a,b)=>sum(l.filter(x=>age(x)>=a&&age(x)<b),x=>x.min);
 if(long_)for(const [sp,n,lim] of [["run","Corrida",1.3],["bike","Ciclismo",1.5],["swim","Natação",1.5]]){const l=done().filter(x=>x.sport==sp),w=mins(l,0,7),u=mins(l,7,35)/4;
  if(u>=30&&w>u*lim&&w-u>=30)out.push([n+" subiu "+Math.round(100*(w/u-1))+"% nos últimos 7 dias",dur(w)+" face a "+dur(Math.round(u))+" habituais. "+(sp=="run"?"A corrida tem mais impacto: sobe aos poucos, mesmo que a carga total pareça normal.":"Sobe aos poucos."),1])}
 /* mais treino e menos sono na mesma semana */
 const now=daily.filter(d=>d.sleep_h!=null&&age(d)>=0&&age(d)<7).map(d=>+d.sleep_h),was=daily.filter(d=>d.sleep_h!=null&&age(d)>=7&&age(d)<35).map(d=>+d.sleep_h);
 if(long_&&now.length>=4&&was.length>=14){const a=sum(now,x=>x)/now.length,b=sum(was,x=>x)/was.length,w=mins(done(),0,7),u=mins(done(),7,35)/4;
  if(u&&w>u*1.2&&a<b-.5)out.push(["Treinaste mais e dormiste menos esta semana",xN(a,1)+" h por noite face a "+xN(b,1)+" h. Acompanha a recuperação antes de aumentar a intensidade.",1])}
 const pains=eCheck.filter(x=>x.pain&&age(x)>=0&&age(x)<14).length;if(pains>=3)out.push(["Dores ou doença em "+pains+" dias das últimas 2 semanas","Fala com um médico ou fisioterapeuta.",1]);
 return out}
/* 2 = pede descanso ou treino leve; 1 = sem forçar; 0 = só confirmar o dado */
const xAlertLevel=()=>Math.max(0,...xAlertList().map(x=>x[2]));
/* sem dados recentes não se pode dizer que está tudo bem */
function xQuiet(){const rec=daily.some(d=>age(d)>=0&&age(d)<=2&&(d.rhr!=null||d.hrv!=null||d.sleep_h!=null));if(rec)return"✓ Nada fora do normal nos dados recentes.";
 if(done().some(a=>age(a)<14))return"✓ Nada fora do normal nos treinos. Sem FC em repouso, VRC ou sono dos últimos 3 dias, por isso a recuperação não foi verificada.";
 const last=[...done(),...daily].map(x=>x.date).sort().pop();return"Sem dados recentes para avaliar"+(last?" (o último é de "+day(last).toLocaleDateString("pt-PT")+")":"")+". Carrega em Sincronizar."}
function xAlerts(top){if(!daily.length&&!acts.length)return;const l=xAlertList(),s=el("section");s.id="alertas";s.append(el("h2","Alertas"));top.append(s);
 if(!l.length){s.append(el("div",xQuiet(),"mut"));return}
 s.style.borderColor="#ff5c5c";s.firstChild.style.color="#ff6b6b";
 for(const [t,why] of l){const a=el("div");a.style.cssText="border-left:4px solid #ff5c5c;padding-left:10px;margin:10px 0";const b=el("div","⚠ "+t);b.style.cssText="color:#ff6b6b;font-weight:700";a.append(b,el("div",why,"mut"));s.append(a)}
 s.append(el("p","Não é um diagnóstico. Dor no peito, desmaio ou falta de ar anormal: liga 112.","mut"))}
const xToday=oToday;oToday=function(top){xAlerts(top);xToday(top)};
