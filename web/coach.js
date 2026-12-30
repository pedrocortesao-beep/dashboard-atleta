/* Regras de treino, leitura de fotos, propostas e previsão. Usa as variáveis globais de index.html. */
const ZR=[[1.29,1.45],[1.14,1.29],[1.06,1.14],[.99,1.06],[.90,.99]], IFZ=[.65,.75,.85,.97,1.05];
const TP=()=>+profile.tpace||300, LT=()=>+profile.lthr||Math.round(hrMax()*.87);
const fp=s=>{s=Math.round(s);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const zoneOf=p=>{const r=p/TP();return r>1.29?1:r>1.14?2:r>1.06?3:r>=.99?4:5};
const range=z=>fp(TP()*ZR[z-1][0])+"–"+fp(TP()*ZR[z-1][1])+"/km";
const zTitle=t=>{const m=String(t||"").match(/\bZ([1-5])\b/i);return m?+m[1]:0};
/* natação: conta-se pelos metros planeados; sem metros, pelo tempo */
const planM=x=>x&&x.sport=="swim"?Math.round((+x.km||0)*1000)||sum(x.steps||[],s=>(+s.reps||1)*(+s.meters||0)):0;
const planTxt=x=>planM(x)?planM(x)+" m":dur(x.min);
/* minutos prováveis para uns metros, ao ritmo dos teus últimos treinos de natação */
function estMin(m){const l=done().filter(a=>a.sport=="swim"&&a.km>0&&age(a)<90),per=l.length?sum(l,a=>a.mov||a.min)/(sum(l,a=>a.km)*10):2.2;return Math.max(1,Math.round(m/100*per))}
/* um treino planeado face ao que foi feito */
function planDone(x,got){const m=planM(x),gm=Math.round(sum(got,a=>a.km)*1000),mm=sum(got,a=>a.min),byM=m>0&&(gm>0||!mm);
 return{r:byM?gm/m:x.min?mm/x.min:0,txt:byM?(gm?gm+" de ":"")+m+" m":(mm?dur(mm)+" de ":"")+dur(x.min)}}
/* % do plano cumprido: cada treino feito só conta uma vez */
function planPct(p){const left={},lm={};for(const a of done()){const k=a.date+a.sport;left[k]=(left[k]||0)+a.min;lm[k]=(lm[k]||0)+a.km*1000}
 let got=0,total=0;for(const x of p){total+=x.min;const m=planM(x),k=x.date+x.sport;
  if(m&&lm[k]>0){const u=Math.min(m,lm[k]);lm[k]-=u;left[k]=0;got+=x.min*u/m;continue}
  let need=x.min;for(const s of x.sport=="brick"?["bike","run"]:[x.sport]){const j=x.date+s,u=Math.min(need,left[j]||0);need-=u;got+=u;if(u)left[j]-=u}}
 return total?Math.round(100*got/total):null}
/* o volume pode bater certo e a intensidade não: "hard" = mais forte que o previsto, "soft" = faltou a intensidade */
function effort(x,got){const z=Math.max(zTitle(x.title),...(x.steps||[]).map(s=>+s.zone||0));if(!z||!got.length)return"";
 if(z<=2){for(const [sp,top] of[["run",.9],["bike",.87]]){const l=got.filter(a=>a.sport==sp&&a.hr);if(l.length&&sum(l,a=>a.hr*a.min)/sum(l,a=>a.min)>LT()*top)return"hard"}return""}
 const l=got.filter(a=>a.zones&&a.sport!="swim");return z>=4&&l.length&&sum(l,a=>a.zones[3]+a.zones[4])<300?"soft":""}
/* devolve {flags, adjusted} sem alterar o plano original */
function check(x){const flags=[],adj=[],steps=x.steps||[];
 if(x.sport=="swim"&&steps.some(s=>s.pace_s&&s.pace_s<60))flags.push("Ritmo de natação impossível (menos de 1:00/100 m). Confirma o ritmo de referência com o treinador.");
 if(x.sport!="run")return{flags,adjusted:""};
 /* numa série, o ritmo médio não diz nada sobre a zona */
 const list=steps.length?steps:/\d\s*[x×]\s*[\d(]/i.test(x.title)?[]:[{zone:zTitle(x.title),pace_s:x.km&&x.min?x.min*60/x.km:0}];
 for(const s of list){const z=+s.zone||(steps.length?0:zTitle(x.title)),p=+s.pace_s||0;
  if(z&&p&&!+profile.tpace&&!flags.some(t=>t.startsWith("Sem o teu ritmo")))flags.push("Sem o teu ritmo no limiar não confirmo a zona (Mais → O teu perfil).");
  if(z&&p&&+profile.tpace){const real=zoneOf(p);if(real!=z){flags.push("Indica Z"+z+", mas "+fp(p)+"/km é Z"+real+" para o teu limiar.");adj.push((s.reps>1?s.reps+"× ":"")+"Z"+z+" a "+range(z))}}
  if(p&&!z&&+profile.tpace&&p<TP()*.99&&(+s.minutes||0)>=20)flags.push((+s.minutes)+" min a "+fp(p)+"/km está acima do limiar: não é sustentável.")
  if(z&&z<=2&&p&&+profile.lthr){const near=done().filter(a=>a.sport=="run"&&a.hr&&a.km&&age(a)<60&&Math.abs(a.min*60/a.km-p)<=10);
   if(near.length>=3){const hr=Math.round(sum(near,a=>a.hr)/near.length);if(hr>LT()*.89){flags.push("A este ritmo a tua FC tem sido "+hr+" bpm, acima de Z2 ("+Math.round(LT()*.89)+").");adj.push("Guia-te pela FC: "+Math.round(LT()*.85)+"–"+Math.round(LT()*.89)+" bpm, mesmo que abrandes")}}}}
 const longest=Math.max(0,...done().filter(a=>a.sport=="run"&&age(a)<42).map(a=>a.min));
 if(longest&&x.min>longest*1.25){flags.push("Dura "+dur(x.min)+"; a tua corrida mais longa em 6 semanas foi "+dur(longest)+".");adj.push("Limitar a "+dur(Math.round(longest*1.15/5)*5))}
 const hard=Math.max(zTitle(x.title),...steps.map(s=>+s.zone||0))>=4,h=lastHrv();
 if(hard&&h&&h.hrv_status&&h.hrv_status!="BALANCED"){flags.push("A VRC não está equilibrada e o treino é intenso.");adj.push("Trocar por 40 min a "+range(2))}
 return{flags,adjusted:[...new Set(adj)].join("; ")}}
const lastHrv=()=>[...daily].reverse().find(d=>d.hrv!=null&&age(d)<=2);
/* propostas de corrida */
function proposals(){const box=$("prop");box.textContent="";const race=races().find(r=>choices[r[0]]=="vou"&&day(r[1])>=today()),left=race?Math.round((day(race[1])-today())/DAY):99,h=lastHrv(),tired=(h&&h.hrv_status&&h.hrv_status!="BALANCED")||ratio()>1.3;
 const all_=[{id:"z2",title:"Corrida Z2 45 min",min:45,zone:2,how:"Contínuo a "+range(2)+", FC "+Math.round(LT()*.85)+"–"+Math.round(LT()*.89)},
  {id:"z4",title:"Limiar 3×8 min",min:50,zone:4,how:"15 min fáceis, 3×8 min a "+range(4)+" (2 min trote), 10 min fáceis"},
  {id:"z5",title:"Intervalos 6×3 min",min:48,zone:5,how:"15 min fáceis, 6×3 min a "+range(5)+" (2 min trote), 5 min fáceis"}];
 const best=tired||left<=3?"z2":left<=21?"z4":new Date().getDate()%2?"z4":"z5";
 if(!+profile.tpace)box.append(el("p","Ritmos estimados para um limiar de 5:00/km: preenche o teu em Mais → O teu perfil.","mut"));
 box.append(el("p",tired?"Há sinais de fadiga: recomendo o treino fácil.":left<99?"Faltam "+left+" dias para a próxima prova.":"Sem prova marcada.","mut"));
 for(const o of all_.sort((a,b)=>(b.id==best)-(a.id==best))){const r=el("div",null,"race"),i=el("div");i.append(el("b",(o.id==best?"★ ":"")+o.title),el("div",o.how,"mut"));
  const d=el("input");d.type="date";d.value=iso(new Date(Date.now()+DAY));d.style.width="auto";const bt=el("button","Juntar");bt.onclick=()=>addPlan({date:d.value,sport:"run",minutes:o.min,title:o.title+" (Z"+o.zone+")"});const row=el("div",null,"row");row.append(d,bt);r.append(i,row);box.append(r)}}
async function addPlan(x){try{const d=ok(await sb.from("plan").insert({user_id:uid,...x}).select().single());plan.push({...d,min:+d.minutes,km:+d.km||0});render()}catch(e){fail()}}
/* fotos */
async function shrink(file){const img=await createImageBitmap(file),k=Math.min(1,1600/img.width,4096/img.height),c=document.createElement("canvas");c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.85).split(",")[1]}
$("photo").onchange=async e=>{const out=$("read");out.textContent="";for(const f of e.target.files){const msg=el("p","A ler a imagem…","mut");out.append(msg);
 try{const {data,error}=await sb.functions.invoke("ler-plano",{body:{image:await shrink(f),mime:"image/jpeg"}});if(error||data.error){let b=data;try{if(error)b=await error.context.json()}catch(x){}throw{why:b&&b.error}}
  msg.textContent=data.workouts.length?"Confirma antes de guardar:":"Não encontrei treinos nesta imagem.";data.workouts.forEach(w=>preview(out,w))}catch(err){msg.textContent=(err&&err.why||"Não consegui ler a imagem.")+" Podes tentar outra vez ou juntar o treino à mão, aqui em baixo."}}e.target.value=""};
function preview(out,w){const x={sport:["swim","bike","run","strength","brick"].includes(w.sport)?w.sport:"other",title:String(w.title||""),min:+w.minutes||0,km:+w.km||0,steps:Array.isArray(w.steps)?w.steps:[]};
 const meters=planM(x),swim=x.sport=="swim",c=check(x),box=el("div",null,"tile"),date=el("input"),min=el("input"),met=el("input"),bt=el("button","Guardar"),field=(t,i)=>{const l=el("label",t);l.append(i);return l};
 date.type="date";date.value=/^\d{4}-\d\d-\d\d$/.test(w.date)?w.date:"";min.type=met.type="number";met.value=meters||"";min.value=x.min||(meters?estMin(meters):"");
 box.append(el("b",(NAMES[x.sport]||x.sport)+" · "+x.title+(meters?" · "+meters+" m":"")),el("div",x.steps.map(s=>(s.reps>1?s.reps+"× ":"")+(s.text||[s.minutes&&s.minutes+" min",s.meters&&s.meters+" m",s.zone&&"Z"+s.zone,s.pace_s&&fp(s.pace_s)].filter(Boolean).join(" "))).join(" · "),"mut"),field("Data",date));
 if(swim)box.append(field("Metros",met));box.append(field(meters&&!x.min?"Minutos (estimados)":"Minutos",min));
 c.flags.forEach(t=>box.append(el("div","⚠ "+t)));if(c.adjusted)box.append(el("div","Sugestão: "+c.adjusted,"mut"));
 bt.onclick=async()=>{const m=swim?+met.value||0:0,n=+min.value||(m?estMin(m):0);if(!date.value||!(n>0)){bt.textContent=swim?"Falta a data ou os metros":"Falta a data ou os minutos";return}bt.disabled=true;await addPlan({date:date.value,sport:x.sport,minutes:n,title:x.title,km:m?m/1000:x.km||null,steps:x.steps});bt.textContent="Guardado"};box.append(bt);out.append(box)}
/* gráficos */
function line(id,labels,series,fmt,split){const box=$(id);box.textContent="";const vals=series.flatMap(s=>s.v).filter(v=>v!=null);if(vals.length<2){box.append(el("p","Ainda não há dados suficientes.","mut"));return}
 let lo=Math.min(...vals),hi=Math.max(...vals);const pad=(hi-lo)*.15||1;lo-=pad;hi+=pad;const n=labels.length,X=i=>44+i*308/Math.max(1,n-1),Y=v=>130-(v-lo)/(hi-lo)*120;
 let s='<svg viewBox="0 0 360 150" role="img">';for(const g of[lo+pad,(lo+hi)/2,hi-pad])s+='<line x1="44" x2="352" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="0" y="'+(Y(g)+4)+'">'+fmt(g)+'</text>';
 series.forEach(se=>{let a="",b="";se.v.forEach((v,i)=>{if(v==null)return;const p=X(i)+","+Y(v)+" ";if(split==null||i<=split)a+=p;if(split!=null&&i>=split)b+=p});s+='<polyline fill="none" stroke="var(--'+se.c+')" stroke-width="2" points="'+a+'"/><polyline fill="none" stroke="var(--'+se.c+')" stroke-width="2" stroke-dasharray="4 4" points="'+b+'"/>'});
 s+='<text x="44" y="146">'+labels[0]+'</text><text x="352" y="146" text-anchor="end">'+labels[n-1]+'</text></svg>';
 const d=el("div"),tip=el("div","Toca no gráfico para ver os valores.","mut");d.innerHTML=s;const show=e=>{const r=d.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round(((e.clientX-r.left)/r.width*360-44)/308*(n-1))));tip.textContent=labels[i]+": "+series.map(se=>se.n+" "+(se.v[i]==null?"–":fmt(se.v[i]))).join(" · ")};d.onclick=show;d.onpointermove=show;
 const key=el("div",null,"row mut");series.forEach(se=>{const k=el("span"),dot=el("i",null,"key");dot.style.background="var(--"+se.c+")";k.append(dot,se.n);key.append(k)});box.append(key,d,tip)}
const dm=d=>d.getDate()+"/"+(d.getMonth()+1);
function charts(){const first=Math.max(0,...done().map(age)),future=plan.filter(x=>!x.skip&&day(x.date)>today()),end=Math.max(0,...future.map(x=>Math.round((day(x.date)-today())/DAY)));
 let ctl=0,atl=0;const L=[],C=[],A=[];for(let o=-first;o<=end;o++){const d=new Date(today());d.setDate(d.getDate()+o);const k=iso(d);
  let l=sum(done().filter(a=>a.date==k),load);if(o>0)l=sum(future.filter(x=>x.date==k),x=>{const i=IFZ[(zTitle(x.title)||2)-1];return x.min/60*i*i*100});
  ctl+=(l-ctl)/42;atl+=(l-atl)/7;if(o>=-56){L.push(dm(d));C.push(ctl);A.push(atl)}}
 line("cForm",L,[{n:"Forma física",c:"swim",v:C},{n:"Fadiga",c:"run",v:A}],v=>Math.round(v),Math.max(0,L.length-1-end));
 const f=C.at(-1)-A.at(-1);$("fc").textContent=!C.length?"":end?"Se cumprires o plano, em "+L.at(-1)+" o equilíbrio (forma menos fadiga) será "+Math.round(f)+": "+(f>5?"estarás fresco.":f>-15?"carga normal.":"muita fadiga acumulada, reduz."):"Junta treinos ao plano para veres a previsão (linha tracejada).";
 if(first<42)$("fc").textContent+=" Com menos de 6 semanas de histórico, os valores são pouco fiáveis.";
 const W=[],E=[];for(let i=11;i>=0;i--){const l=done().filter(a=>a.sport=="run"&&a.hr&&a.km&&age(a)>=i*7&&age(a)<(i+1)*7),d=new Date(today());d.setDate(d.getDate()-i*7);W.push(dm(d));
  E.push(l.length?1000*sum(l,a=>a.hr*a.min)/sum(l,a=>a.min)/(sum(l,a=>a.km*1000)/sum(l,a=>a.min))/(LT()*.87)*60:null)}
 line("cRun",W,[{n:"Ritmo estimado em Z2 (mais baixo é melhor)",c:"run",v:E}],fp);
 const v=daily.filter(d=>d.vo2!=null);line("cVo2",v.map(d=>dm(day(d.date))),[{n:"VO₂ máximo",c:"bike",v:v.map(d=>+d.vo2)}],n=>(+n).toFixed(1));
 const d1=3600/TP(),t=km=>{const s=Math.round(3600*Math.pow(km/d1,1.06));return fp(s)};$("pred").textContent="Estimativa pelo teu limiar, sem prova antes: 5 km "+t(5)+" · 10 km "+t(10)+" (min:s). Em triatlo ou duatlo conta com mais lento."}
function coach(){proposals();charts()}
