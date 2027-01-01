/* Análise: prontidão do dia, conclusões, preparação para a prova e gráficos de evolução.
   Só usa dados existentes; quando faltam, diz que faltam. São regras simples de treino, não diagnósticos. */
const aAvg=l=>l.length?sum(l,x=>x)/l.length:null, aSd=l=>{const m=aAvg(l);return l.length>1?Math.sqrt(sum(l,x=>(x-m)**2)/(l.length-1)):0};
const aDays=(k,from,to)=>daily.filter(d=>d[k]!=null&&age(d)>=from&&age(d)<to).map(d=>+d[k]);
const aPct=(a,b)=>Math.round(100*(a/b-1));
/* média dos últimos 7 dias face ao normal (dias 7 a 66); a margem é meio desvio-padrão */
function aBase(k){const now=aDays(k,0,7),ref=aDays(k,7,67);if(now.length<4||ref.length<21)return null;const m=aAvg(ref),s=aSd(ref);return{now:aAvg(now),m,lo:m-s/2,hi:m+s/2}}
const aHard=a=>a.sport=="run"&&a.hr>=LT()*.95||a.sport=="bike"&&a.zones&&(a.zones[3]+a.zones[4])/60>=15;
const aEasy=()=>Math.round(LT()*.89);
function aSignals(){const out=[],h=aBase("hrv"),r=aBase("rhr"),sl=aDays("sleep_h",0,3),q=ratio(),y=done().filter(a=>age(a)<=1&&aHard(a));
 if(h)out.push([h.now>=h.lo,"VRC: média de 7 dias "+xN(h.now)+" ms, normal "+xN(h.lo)+"–"+xN(h.hi)]);
 if(r)out.push([r.now<=r.m+3,"FC em repouso: "+xN(r.now)+" bpm, normal "+xN(r.m)]);
 const h0=aDays("hrv",0,28),h1=aDays("hrv",56,140);if(h0.length>=15&&h1.length>=30){const c=aPct(aAvg(h0),aAvg(h1));if(c<=-8)out.push([false,"VRC do último mês "+c+"% face a há 2 a 5 meses"])}
 if(sl.length>=2)out.push([aAvg(sl)>=6.75,"Sono: "+xN(aAvg(sl),1)+" h por noite nas últimas "+sl.length]);
 if(q!=null)out.push([q<=1.3,"Carga da semana: "+xN(q,2)+"× a média do mês"]);
 out.push([!y.length,y.length?"Treino intenso nas últimas 48 h":"Sem treino intenso nas últimas 48 h"]);return out.concat(eSignals())}
/* veredicto do dia: null sem dados; n = 0 forte, 1 normal, 2 leve ou descanso */
function aVerdict(){const al=xAlertLevel(),fresh=daily.some(d=>age(d)<=1&&(d.hrv!=null||d.rhr!=null));if(!fresh&&!al&&!eSignals().some(x=>!x[0]))return null;
 const l=aSignals(),bad=l.filter(x=>!x[0]).length,rec=l.filter(x=>!x[0]&&/média de 7 dias|repouso|Sono/.test(x[1])).length;
 const n=Math.max(al,eToday()?.pain||bad>=3||rec>=2?2:bad?1:0);
 /* sem termo de comparação não há «dia forte» */
 return{n:n==0&&!aBase("hrv")&&!aBase("rhr")?null:n,l,al}}
function aToday(box){const s=xSec(box,"Hoje: forte ou leve?"),v=aVerdict();
 if(!v){s.append(el("p","Faltam os dados de recuperação de hoje ou de ontem. Carrega em Sincronizar.","mut"));return}
 s.append(el("div",v.n==null?"Ainda não dá para dizer se é dia forte":["Podes fazer o treino forte","Treino normal, sem forçar","Leve ou descanso"][v.n],"big"));
 if(v.n==null)s.append(el("p","Faltam semanas de VRC ou FC em repouso para comparar. Guia-te pelo que sentes.","mut"));
 /* a carga da semana já está no painel: aqui só aparece quando pesa na decisão */
 for(const [good,t] of v.l)if(!(good&&/^Carga/.test(t)))s.append(el("div",(good?"✓ ":"⚠ ")+t));
 if(v.al)s.append(el("div","⚠ Há alertas acima: hoje contam mais do que as médias."));
 s.append(el("p","Se tens dores, doença ou cansaço fora do normal, isso conta mais do que estes números.","mut"))}
/* quanto da corrida recente foi acima do fácil */
function aRunsHard(d=42){const l=done().filter(a=>a.sport=="run"&&a.hr&&age(a)<d);return{n:l.length,p:l.length?sum(l.filter(a=>a.hr>aEasy()),a=>a.min)/sum(l,a=>a.min):0}}
function aWeeks(n){const mon=today();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);return[...Array(n)].map((_,i)=>{const a=new Date(mon);a.setDate(a.getDate()-7*(n-i));const b=new Date(a);b.setDate(b.getDate()+7);return sum(done().filter(x=>day(x.date)>=a&&day(x.date)<b),x=>x.min)/60})}
/* preparação para a próxima prova */
const aNext=()=>races().find(x=>choices[x[0]]=="vou"&&day(x[1])>=today());
function aDist(r){const t=(r[2]+" "+(r[3]||"")).toLowerCase(),du=/duatlo/.test(t),aq=/aquatlo/.test(t);
 if(aq)return/sprint/.test(t)?{swim:.75,run:5}:null;
 if(/super sprint/.test(t))return du?null:{swim:.3,bike:8,run:2};if(/t100/.test(t))return{swim:2,bike:80,run:18};
 if(/standard/.test(t))return du?{run:15,bike:40}:{swim:1.5,bike:40,run:10};if(/sprint/.test(t))return du?{run:7.5,bike:20}:{swim:.75,bike:20,run:5};return null}
function aRace(box){const r=aNext(),s=xSec(box,"Antes da próxima prova");if(!r){s.append(el("p","Marca «Vou» numa prova, mais abaixo, para veres o que falta preparar.","mut"));return}
 const D=aDist(r),n=Math.round((day(r[1])-today())/DAY),d=done(),rows=[];
 s.append(el("div",r[2]+" · faltam "+n+" dias","mut"));
 const best=k=>Math.max(0,...d.filter(a=>a.sport==k&&age(a)<42).map(a=>a.km));
 if(D)for(const [k,name,f] of[["swim","Natação",1],["bike","Bicicleta",1],["run","Corrida",1]])if(D[k]){const b=best(k);rows.push([b>=D[k]*f,name+": o mais longo em 6 semanas foi "+xN(b,1)+" km",(k=="run"&&/duatlo/i.test(r[2])?"a prova soma cerca de ":"a prova tem ")+xN(D[k],D[k]%1?D[k]<1?2:1:0)+" km"])}
 const days=[...new Set(d.filter(a=>a.sport=="bike"&&age(a)<28).map(a=>a.date))].filter(x=>d.some(a=>a.sport=="run"&&a.date==x)).length;
 if(!/aquatlo/i.test(r[2]))rows.push([days>=2,days+(days==1?" dia":" dias")+" com bicicleta e corrida em 4 semanas","aponta para pelo menos 2, para treinar a transição"]);
 const hard=d.filter(a=>aHard(a)&&age(a)<21).length;rows.push([hard>=2&&hard<=6,hard+(hard==1?" treino intenso":" treinos intensos")+" em 3 semanas","1 a 2 por semana chegam"]);
 const w=aWeeks(4);rows.push([w.every(x=>x>=2.5),"Volume das últimas 4 semanas: "+w.map(x=>xN(x,1)).join(" · ")+" h","sem semanas quase vazias"]);
 const sl=daily.filter(x=>x.sleep_h!=null&&age(x)>=0&&age(x)<3).map(x=>+x.sleep_h);if(sl.length>=2)rows.unshift([aAvg(sl)>=7,"Sono: "+xN(aAvg(sl),1)+" h por noite nos últimos dias","chegar descansado conta tanto como o último treino"]);
 const ck=eCheck.filter(x=>age(x)>=0&&age(x)<7),sore=ck.some(x=>x.pain);rows.unshift(ck.length?[!sore,sore?"Registaste dores ou doença esta semana":"Sem dores registadas esta semana","com febre ou dor forte não compitas, e fala com um médico"]:[false,"Sem registo de como te sentes esta semana","preenche no separador Hoje"]);
 if(n<=14){const x=xSeries();if(x.first>=28){const t=x.out.at(-1).ctl-x.out.at(-1).atl;rows.unshift([t>-10,"Cansaço: "+(t>5?"estás fresco":t>-10?"normal":"ainda acumulado"),"nos dias antes da prova o objetivo é chegar fresco"])}}
 for(const [good,a,b] of rows){const x=el("div");x.style.cssText="border-top:1px solid var(--line);padding:8px 0";x.append(el("div",(good?"✓ ":"⚠ ")+a),el("div",b,"mut"));s.append(x)}
 s.append(el("p",n<=7?"Última semana: corta o volume para cerca de metade e mantém só acelerações curtas.":n<=14?"A partir de "+n+" dias da prova já não se ganha forma nova: mantém a intensidade e começa a reduzir o volume.":"Ainda há tempo para trabalhar o que está em falta. Reduz o volume nos últimos 7 a 10 dias."),
  el("p",(D?"Distâncias habituais deste formato; confirma no regulamento. ":"")+"Isto complementa o plano do treinador, não o substitui.","mut"))}
/* gráfico de linhas com faixa do normal */
function aBand(box,title,k,unit,up){const N=90,b=aBase(k),v=i=>daily.find(d=>d.date==iso(xBack(i))),raw=[...Array(N)].map((_,i)=>{const x=v(N-1-i);return x&&x[k]!=null?+x[k]:null});
 const roll=raw.map((_,i)=>{const l=raw.slice(Math.max(0,i-6),i+1).filter(x=>x!=null);return l.length>=3?aAvg(l):null}),all=raw.filter(x=>x!=null);if(all.length<14||!b)return false;
 if(!box.querySelector("h2")?.textContent.startsWith(title))box.append(el("h2",title));const lo=Math.min(...all,b.lo)-2,hi=Math.max(...all,b.hi)+2,X=i=>36+i*316/(N-1),Y=x=>8+(hi-x)/(hi-lo)*112;let c='<rect x="36" width="316" y="'+Y(b.hi)+'" height="'+(Y(b.lo)-Y(b.hi))+'" fill="var(--mut)" opacity=".22"/>';
 for(const g of[lo+2,(lo+hi)/2,hi-2])c+='<line x1="36" x2="352" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="0" y="'+(Y(g)+4)+'">'+xN(g)+'</text>';
 raw.forEach((x,i)=>{if(x!=null)c+='<circle cx="'+X(i)+'" cy="'+Y(x)+'" r="1.6" fill="var(--mut)" opacity=".7"/>'});let seg="";const flush=()=>{if(seg)c+='<polyline fill="none" stroke="var(--swim)" stroke-width="2" points="'+seg+'"/>';seg=""};roll.forEach((x,i)=>x==null?flush():seg+=X(i)+","+Y(x)+" ");flush();
 c+='<text x="36" y="136">'+xDm(xBack(N-1))+'</text><text x="352" y="136" text-anchor="end">hoje</text><rect x="36" y="0" width="316" height="124" fill="transparent"/>';
 const g=xSvg(140,c,title),tip=el("div","Toca no gráfico para ver os valores.","mut");g.onclick=g.onpointermove=e=>{const r=g.getBoundingClientRect(),i=Math.max(0,Math.min(N-1,Math.round(((e.clientX-r.left)/r.width*360-36)/316*(N-1))));tip.textContent=xDm(xBack(N-1-i))+": "+(raw[i]==null?"sem registo":xN(raw[i])+unit)+(roll[i]==null?"":", média de 7 dias "+xN(roll[i],1)+unit)};
 const good=up?b.now>=b.lo:b.now<=b.hi;box.append(xKey([["Média de 7 dias","var(--swim)"],["Dia","var(--mut)"],["Faixa: o teu normal","#3a4250"]]),g,tip,el("p",(good?"✓ ":"⚠ ")+"Agora "+xN(b.now,1)+unit+", normal "+xN(b.lo)+"–"+xN(b.hi)+unit+".","mut"));return true}
function aRecovery(box){const s=xSec(box,"FC em repouso face ao normal");if(!aBand(s,"FC em repouso","rhr"," bpm",false)){s.remove();return}s.append(el("p","Acima da faixa durante vários dias sugere fadiga, stress ou doença a caminho. Um dia isolado não quer dizer nada.","mut"))}
function aIntensity(box){const L=LT(),l=done().filter(a=>a.sport=="run"&&a.hr);if(l.length<5)return;const s=xSec(box,"Intensidade da corrida por semana"),mon=today();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);const lab=[],cols=[];
 for(let i=11;i>=0;i--){const a=new Date(mon);a.setDate(a.getDate()-7*i);const b=new Date(a);b.setDate(b.getDate()+7);const w=l.filter(x=>day(x.date)>=a&&day(x.date)<b),q=f=>sum(w.filter(f),x=>x.min);lab.push(xDm(a));cols.push([q(x=>x.hr<=aEasy()),q(x=>x.hr>aEasy()&&x.hr<L*.95),q(x=>x.hr>=L*.95)])}
 const C=["#2f66ad","#6aa0e8","#d6e5fa"],T=[0,1,2].map(k=>sum(cols,c=>c[k])),tot=sum(T,x=>x);s.append(el("div",tot?Math.round(100*T[0]/tot)+"% fácil em 12 semanas":"Sem corridas em 12 semanas","big"),el("div","Referência habitual: cerca de 80% fácil. Minutos por semana, pela FC média de cada treino.","mut"),xKey([["Fácil (até "+aEasy()+")",C[0]],["Moderado",C[1]],["Forte ("+Math.ceil(L*.95)+" ou mais)",C[2]]]));
 xStack(s,lab,cols,C,i=>"Semana de "+lab[i]+": fácil "+dur(cols[i][0])+", moderado "+dur(cols[i][1])+", forte "+dur(cols[i][2]),"Intensidade da corrida por semana");
 const h=aRunsHard();if(h.n>=5&&h.p>.4)s.append(el("p","→ Faz 3 em cada 4 corridas abaixo de "+aEasy()+" bpm, mesmo que tenhas de abrandar ou caminhar nas subidas."));
 if(!+profile.lthr)s.append(el("p","⚠ Falta a tua FC no limiar, em Mais → Limiares e zonas. Até lá uso "+L+" bpm.","mut"))}
/* botão Sincronizar */
async function syncNow(b,full){const out=$("syncmsg");b.disabled=true;out.textContent="A sincronizar com o Garmin… pode demorar até um minuto.";
 try{const {data,error}=await sb.functions.invoke("sincronizar",{body:full?{full:true}:{}});if(error){const c=error.context&&error.context.status;if(c==401){b.disabled=false;out.textContent="";await sb.auth.signOut({scope:"local"});await session(null);$("status").textContent="A sessão terminou. Entra outra vez para sincronizar.";return}out.textContent=c==404?"A função de sincronização ainda não está instalada.":"Não foi possível sincronizar. Tenta de novo."}
  else if(data.error)out.textContent=data.error;else{out.textContent="Atualizado: "+data.activities+" treinos e "+data.days+" dias verificados."+(data.missing.length?" Sem resposta do Garmin em: "+data.missing.join(", ")+".":"");await load_();garmin()}}
 catch(e){out.textContent="Não foi possível sincronizar. Verifica a ligação."}b.disabled=false}
$("sync").onclick=e=>syncNow(e.currentTarget);
