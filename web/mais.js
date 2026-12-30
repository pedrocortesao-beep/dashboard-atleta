/* Previsão de tempo, material, testes de limiar e balanço da semana. */
let mData={gear:[],tests:[]},mFor="",mSrc=null,mLocal=false;
const mKey=()=>"mais:"+uid;
function mLoad(){if(mFor===uid&&mSrc===acts)return;mFor=uid;mSrc=acts;const who=uid;let l={};try{l=JSON.parse(localStorage.getItem(mKey()))||{}}catch(e){}mData={gear:l.gear||[],tests:l.tests||[]};
 sb.from("settings").select("*").eq("user_id",who).maybeSingle().then(r=>{if(who!==uid||!r.data)return;for(const k of["gear","tests"])if(Array.isArray(r.data[k]))mData[k]=r.data[k];render()},()=>{})}
function mSave(k){try{localStorage.setItem(mKey(),JSON.stringify(mData))}catch(e){}
 sb.from("settings").upsert({user_id:uid,[k]:mData[k]}).then(x=>{mLocal=!!x.error;extras()});extras()}
const mNote=s=>{if(mLocal)s.append(el("p","Ficou só neste aparelho. Para guardar em todos, corre de novo o schema.sql.","mut"))};
const mTime=min=>{const s=Math.round(min*60),h=Math.floor(s/3600);return(h?h+":"+String(Math.floor(s/60)%60).padStart(2,"0"):String(Math.floor(s/60)))+":"+String(s%60).padStart(2,"0")};
const mMedian=a=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),i=s.length>>1;return s.length%2?s[i]:(s[i-1]+s[i])/2};
const mField=(label,type,val,ph)=>{const l=el("label",label),i=el("input");i.type=type;if(val!=null)i.value=val;if(ph)i.placeholder=ph;i.maxLength=60;l.append(i);return[l,i]};
const mSmall=(t,fn)=>{const b=el("button",t);b.type="button";b.style.cssText="font-size:12px;padding:3px 8px";b.onclick=fn;return b};
/* previsão de uma prova: {miss} se faltam treinos, senão {parts,t,lo,hi,rough} em minutos */
function mPredict(r){const du=/duatlo/i.test(r[2]),cross=/cross/i.test(r[2]),D=r[0]=="f1"?{run:4.8,bike:19.9,run2:2.7}:aDist(r);if(!D)return null;
 const parts=[],miss=[];let rough=false;
 const recent=(sp,min)=>done().filter(a=>a.sport==sp&&a.km>0&&age(a)<120&&a.min>=min&&!a.indoor);
 const tp=+profile.tpace||mMedian(recent("run",20).map(a=>a.min*60/a.km));
 if(D.run){if(tp){if(du&&!D.run2){D.run=D.run*2/3;D.run2=D.run/2}parts.push(["Corrida "+xN(D.run,1)+" km",D.run*tp*(du?1:1.04)/60]);if(D.run2)parts.push(["Corrida final "+xN(D.run2,1)+" km",D.run2*tp*1.07/60])}else miss.push("corrida")}
 /* o BTT não se mede pela estrada */
 if(D.bike){const btt=a=>/btt|montanha|mountain|mtb|trail/i.test(a.name||""),speed=l=>{const v=l.map(a=>a.km/a.min*60).sort((x,y)=>x-y);return v.length?v[Math.floor((v.length-1)*.75)]:null};/* em prova anda-se acima do treino típico */
  const rides=recent("bike",30),road=speed(rides.filter(a=>!btt(a)));let v=cross?speed(rides.filter(btt)):road||speed(rides);
  if(cross&&!v&&road){v=road*.75;rough=true}
  if(v)parts.splice(parts.length?1:0,0,[(cross?"BTT ":"Bicicleta ")+xN(D.bike,1)+" km",D.bike/(v*(cross?1:1.05))*60]);else miss.push("bicicleta")}
 if(D.swim){const p=mMedian(done().filter(a=>a.sport=="swim"&&a.km>.4&&age(a)<150).map(a=>(a.mov||a.min)/(a.km*10)));if(p)parts.unshift(["Natação "+xN(D.swim*1000)+" m",D.swim*10*p]);else miss.push("natação")}
 if(miss.length)return{miss};
 parts.push(["Transições",du||!D.swim?2:3.5]);const t=sum(parts,p=>p[1]);
 return{parts,t,lo:t*(rough?.92:.95),hi:t*(rough?1.15:1.07),rough,cross}}
function mForecast(box){const r=aNext(),p=r&&mPredict(r);if(!p)return;
 const s=xSec(box,"Previsão de tempo");s.append(el("div",r[2],"mut"));
 if(p.miss){s.append(el("p","Faltam dados recentes de "+p.miss.join(" e ")+" para fazer a previsão.","mut"));return}
 s.append(el("div",mTime(p.lo)+" a "+mTime(p.hi),"huge"));for(const [n,m] of p.parts){const x=el("div",null,"race");x.append(el("span",n),el("b","~"+mTime(m)));s.append(x)}
 const last=xResults().filter(x=>x.date<iso(today())&&wSame(r,x.name)).sort((a,b)=>b.date.localeCompare(a.date))[0];if(last)s.append(el("p","A tua última vez: "+last.time+" ("+day(last.date).toLocaleDateString("pt-PT")+")."));
 s.append(el("p","Estimativa grosseira pelo teu limiar e pelos treinos dos últimos meses."+(p.rough?" Sem treinos de BTT registados: usei três quartos da tua velocidade de estrada.":p.cross?" Em BTT o terreno muda muito o resultado.":"")+" Não uses como ritmo a cumprir.","mut"))}
/* material */
function mKm(g){const sp=g.type=="shoes"?"run":"bike";return(+g.start||0)+sum((pAll||[]).filter(a=>a.sport==sp&&a.date>=g.from&&(!g.to||a.date<=g.to)&&!(sp=="bike"&&a.indoor)),a=>a.km)}
function mGear(box){const s=xSec(box,"Sapatilhas e bicicleta");if(!pAll){s.append(el("p","A carregar…","mut"));return}
 for(const g of mData.gear){const km=mKm(g),x=el("div");x.style.cssText="border-top:1px solid var(--line);padding:8px 0";x.append(el("b",g.name+(g.to?" (arrumado)":"")),el("div",xN(km)+" de "+xN(g.max)+" km"+(!g.to&&km>=g.max?(g.type=="shoes"?" · ⚠ hora de trocar":" · ⚠ hora de revisão"):""),"mut"),xBarRow("",Math.min(1,km/g.max),km>=g.max?"#e5674f":"var(--bike)",""));
  const row=el("div",null,"row");if(!g.to)row.append(mSmall(g.type=="shoes"?"Arrumar":"Fiz a revisão",()=>{if(g.type=="shoes")g.to=iso(today());else{g.start=0;g.from=iso(today())}mSave("gear")}));
  row.append(mSmall("Apagar",()=>{if(confirm("Apagar "+g.name+"?")){mData.gear=mData.gear.filter(y=>y!==g);mSave("gear")}}));x.append(row);s.append(x)}
 const det=el("details");det.open=!mData.gear.length;det.append(el("summary","Juntar material"));const sel=el("select");for(const [v,n] of[["shoes","Sapatilhas"],["bike","Bicicleta"]]){const o=el("option",n);o.value=v;sel.append(o)}
 const [ln,name]=mField("Nome","text"),[ld,from]=mField("Em uso desde","date",iso(today())),[lk,start]=mField("Km que já tinha nessa data","number",0),[lm,max]=mField("Trocar ou rever aos (km)","number",700),lt=el("label","Tipo");lt.append(sel);
 sel.onchange=()=>max.value=sel.value=="shoes"?700:3000;const g=el("div",null,"grid");g.append(lt,ln,ld,lk,lm);const msg=el("div",null,"mut");
 const add=el("button","Guardar");add.onclick=()=>{if(!name.value.trim()||!from.value||!(+max.value>0)){msg.textContent="Indica o nome, a data e o limite de km.";return}mData.gear=[...mData.gear,{type:sel.value,name:name.value.trim(),from:from.value,start:+start.value||0,max:+max.value}];mSave("gear")};
 det.append(g,el("p"),add,msg);s.append(det,el("p","Cada par conta todas as corridas do período: arruma o antigo quando mudares. A app só conhece os treinos sincronizados.","mut"));mNote(s)}
/* testes de limiar */
function mTests(box){const s=xSec(box,"Testes e zonas"),l=[...mData.tests].sort((a,b)=>b.date.localeCompare(a.date));
 l.forEach((t,i)=>{const prev=l[i+1],x=el("div",null,"race"),info=el("div"),bt=el("div",null,"row");const d=prev&&t.pace&&prev.pace?prev.pace-t.pace:0;
  info.append(el("b",day(t.date).toLocaleDateString("pt-PT")),el("div",[t.pace&&fp(t.pace)+" /km",t.lthr&&t.lthr+" bpm",d&&(d>0?"▲ "+d+" s mais rápido":"▼ "+-d+" s mais lento")].filter(Boolean).join(" · "),"mut"));
  bt.append(mSmall("Usar",()=>{if(t.pace)profile.tpace=t.pace;if(t.lthr)profile.lthr=t.lthr;$("tpace").value=profile.tpace||"";$("lthr").value=profile.lthr||"";saveState();render()}),mSmall("Apagar",()=>{mData.tests=mData.tests.filter(y=>y!==t);mSave("tests")}));x.append(info,bt);s.append(x)});
 const det=el("details");det.open=!l.length;det.append(el("summary","Registar um teste"));const g=el("div",null,"grid"),[ld,date]=mField("Data","date",iso(today())),[lp,pc]=mField("Ritmo no limiar (min:s por km)","text","","4:50"),[lf,hr]=mField("FC no limiar (bpm)","number");g.append(ld,lp,lf);
 const msg=el("div",null,"mut"),b=el("button","Guardar teste");b.onclick=()=>{const m=pc.value.trim().match(/^(\d{1,2}):([0-5]\d)$/),h=+hr.value;if(!date.value||(pc.value.trim()&&!m)||(!m&&!(h>0))){msg.textContent="Indica a data e o ritmo (ex.: 4:50) ou a FC.";return}
  mData.tests=[...mData.tests,{date:date.value,pace:m?+m[1]*60+ +m[2]:null,lthr:h||null}];mSave("tests")};
 det.append(g,el("p"),b,msg);s.append(det,el("p","\"Usar\" passa esses valores para o perfil, e as zonas são recalculadas.","mut"));mNote(s)}
/* balanço da semana: a atual ao domingo, senão a anterior */
function mWeek(box){const now=today(),mon=qMon(now);if(now.getDay()!=0)mon.setDate(mon.getDate()-7);const a=iso(mon),b=iso(qAdd(mon,6)),p=iso(qAdd(mon,-7));
 const l=done().filter(x=>x.date>=a&&x.date<=b),before=done().filter(x=>x.date>=p&&x.date<a),h=sum(l,x=>x.min)/60,h0=sum(before,x=>x.min)/60,L=[];
 const s=xSec(box,"Balanço semanal");s.append(el("div",qDay(mon)+" a "+qDay(qAdd(mon,6)),"mut"),el("div",xN(h,1)+" h · "+l.length+(l.length==1?" treino":" treinos"),"big"));
 L.push("Semana anterior: "+xN(h0,1)+" h.");const by=["swim","bike","run","strength"].map(k=>[NAMES[k],sum(l.filter(x=>x.sport==k),x=>x.min)]).filter(x=>x[1]);if(by.length)L.push(by.map(x=>x[0]+" "+dur(x[1])).join(" · "));
 const planned=plan.filter(x=>x.date>=a&&x.date<=b&&!x.skip),missed=planned.filter(x=>x.date<iso(now)&&!l.some(y=>y.date==x.date&&(y.sport==x.sport||x.sport=="brick")));
 if(planned.length)L.push("Plano: "+(planned.length-missed.length)+" de "+planned.length+" treinos"+(missed.length?". Falhou: "+missed.map(x=>x.title||NAMES[x.sport]).join(", "):"")+".");
 const avg=(k,x,y)=>{const v=daily.filter(d=>d[k]!=null&&d.date>=x&&d.date<=y).map(d=>+d[k]);return v.length?sum(v,q=>q)/v.length:null};
 for(const [k,n,u,dec] of[["sleep_h","Sono"," h",1],["hrv","VRC"," ms",0],["rhr","FC em repouso"," bpm",0]]){const v=avg(k,a,b),o=avg(k,p,iso(qAdd(mon,-1)));if(v!=null)L.push(n+": "+xN(v,dec)+u+(o!=null?" (antes "+xN(o,dec)+")":""))}
 for(const t of L)s.append(el("div",t));
 const next=qAdd(mon,7),w=qWeeks().find(x=>x.key==iso(next));const h2=el("h2","Semana seguinte");h2.style.marginTop="12px";s.append(h2);
 let target=w&&qRaces().length?qHours(w.phase):null;if(target==null&&qBase()!=null)target=Math.round(qBase()*2)/2;
 if(w&&qRaces().length)s.append(el("div",qPhases[w.phase][0]+": "+qPhases[w.phase][3],"mut"));
 if(target==null){s.append(el("p","Faltam semanas de treino para propor um volume.","mut"));return}
 s.append(el("div","Cerca de "+xN(target,1)+" h","big"));for(const [n,f] of[["Bicicleta",.45],["Corrida",.35],["Natação",.2]])s.append(xBarRow(n,f,"var(--bike)",dur(Math.round(target*60*f/5)*5)));
 s.append(el("p","Divisão de referência para duatlo e triatlo. O plano do treinador manda.","mut"))}
function mSections(top){mLoad();mForecast(top);mGear(top);mTests(top);mWeek(top)}
