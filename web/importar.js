/* Outras plataformas: importa os ficheiros que elas exportam (CSV, ZIP, FIT, TCX, GPX). Os ficheiros são lidos
   no próprio aparelho; para a base de dados vai só o resumo de cada treino. Não duplica o que já existe. */
(function(){
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const sportOf=s=>{s=norm(s);return/swim|natac|nadar|aguas abertas/.test(s)?"swim":/bike|biking|ride|cycl|bicicleta|ciclismo|pedal|btt/.test(s)?"bike":/run|corrida/.test(s)?"run":/strength|weight|forca|muscul|pesos/.test(s)?"strength":/brick|transi/.test(s)?"brick":"other"};
 const indoorOf=s=>/virtual|indoor|treadmill|passadeira|interior|rolo/.test(norm(s));
 /* "1.500" e "1,500" são milhares; "10,5" e "10.5" são decimais */
 function num(v){let s=String(v??"").replace(/\s/g,"");if(!s||s=="--")return 0;
  if(s.includes(".")&&s.includes(","))s=s.lastIndexOf(",")>s.lastIndexOf(".")?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");
  else if(/^\d{1,3}([.,]\d{3})+$/.test(s))s=s.replace(/[.,]/g,"");else s=s.replace(",",".");
  return Number(s)||0}
 const secs=v=>{const s=String(v??"").trim();if(!s.includes(":"))return num(s);return s.split(":").reduce((t,p)=>t*60+num(p),0)};
 const MON={jan:1,fev:2,feb:2,mar:3,abr:4,apr:4,mai:5,may:5,jun:6,jul:7,ago:8,aug:8,set:9,sep:9,out:10,oct:10,nov:11,dez:12,dec:12};
 const ymd=(y,m,d)=>m>=1&&m<=12&&d>=1&&d<=31?y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0"):null;
 function date(v){const s=norm(v);let m;
  if((m=s.match(/^(\d{4})-(\d\d?)-(\d\d?)/)))return ymd(+m[1],+m[2],+m[3]);
  if((m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/)))return+m[2]>12?ymd(+m[3],+m[1],+m[2]):ymd(+m[3],+m[2],+m[1]);
  if((m=s.match(/(\d{1,2})\s*(?:de\s+)?([a-z]{3,})\.?\s*(?:de\s+)?(\d{4})/)))return ymd(+m[3],MON[m[2].slice(0,3)],+m[1]);
  if((m=s.match(/([a-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})/)))return ymd(+m[3],MON[m[1].slice(0,3)],+m[2]);
  return null}
 function csv(text){text=text.replace(/^\ufeff/,"");const head=text.slice(0,text.indexOf("\n")+1||text.length),sep=[",",";","\t"].sort((a,b)=>head.split(b).length-head.split(a).length)[0];
  const rows=[];let row=[],cell="",q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
   if(q){if(c=='"'){if(text[i+1]=='"'){cell+='"';i++}else q=false}else cell+=c}
   else if(c=='"')q=true;else if(c==sep){row.push(cell);cell=""}else if(c=="\n"){row.push(cell);rows.push(row);row=[];cell=""}else if(c!="\r")cell+=c}
  if(cell||row.length){row.push(cell);rows.push(row)}return rows}
 /* um treino no formato da base de dados */
 function activity(src,o){const min=o.min,km=o.km||0;if(!o.date||!(min>0)||min>2880)return null;
  return{id:"imp:"+src+":"+(o.key||[o.date,o.sport,Math.round(min*60),Math.round(km*1000)].join(":")),date:o.date,sport:o.sport,name:o.name||null,
   minutes:Math.round(min*100)/100,moving:o.sport=="swim"&&o.moving?Math.round(o.moving*100)/100:null,km:Math.round(km*1000)/1000||null,hr:o.hr?Math.round(o.hr):null,
   max_hr:o.max_hr?Math.round(o.max_hr):null,power:o.power?Math.round(o.power):null,cadence:o.cadence?Math.round(o.cadence):null,indoor:!!o.indoor}}
 function fromCsv(text,out){const rows=csv(text);if(rows.length<2)return;const h=rows[0].map(norm),col=re=>h.findIndex(x=>re.test(x)),all_=re=>h.map((x,i)=>re.test(x)?i:-1).filter(i=>i>=0);
  if(h.includes("workoutday")){/* TrainingPeaks: traz o que foi feito e o que está planeado */
   const c=n=>h.indexOf(n);
   for(const r of rows.slice(1)){const v=n=>c(n)<0?"":r[c(n)],d=date(v("workoutday")),type=v("workouttype");if(!d||/day off|descanso/i.test(type))continue;
    const sport=sportOf(type),title=String(v("title")||"").slice(0,120),min=num(v("timetotalinhours"))*60,km=num(v("distanceinmeters"))/1000;
    if(min>0){const a=activity("trainingpeaks",{date:d,sport,name:title,min,moving:min,km,hr:num(v("heartrateaverage")),max_hr:num(v("heartratemax")),power:num(v("poweraverage")),indoor:indoorOf(type+" "+title)});if(a)out.acts.push(a)}
    const pm=num(v("plannedduration"))*60,pk=num(v("planneddistanceinmeters"))/1000;
    if(pm>0||pk>0)out.plan.push({date:d,sport,minutes:Math.round(pm||(sport=="swim"?estMin(pk*1000):0)),title:title||NAMES[sport]||sport,km:pk||null})}
   return}
  const iDate=col(/^(activity date|data da atividade|data de atividade|data|date|start time)$/),iType=col(/^(activity type|tipo de atividade|tipo da atividade|tipo|type|sport|modalidade|desporto)$/),
   iMove=col(/^(moving time|tempo em movimento|tempo de movimentacao|tempo de movimento)$/),iTime=col(/^(time|tempo|duration|duracao)$/),iElapsed=col(/^(elapsed time|tempo decorrido|tempo total)$/),
   dist=all_(/^(distance|distancia)( \(km\))?$/),iHr=col(/^(average heart rate|avg hr|fc media|frequencia cardiaca media|ritmo cardiaco medio)$/),iMax=col(/^(max heart rate|max hr|fc maxima|frequencia cardiaca maxima|ritmo cardiaco maximo)$/),
   iName=col(/^(activity name|nome da atividade|title|titulo|nome|name)$/),iId=col(/^(activity id|id da atividade)$/),iPow=col(/^(average watts|avg power|potencia media)$/);
  if(iDate<0||(iMove<0&&iTime<0&&iElapsed<0))return;
  const src=iId>=0?"strava":"csv";
  for(const r of rows.slice(1)){const d=date(r[iDate]);if(!d)continue;const type=iType<0?"":r[iType],sport=sportOf(type||r[iName]),mov=iMove<0?0:secs(r[iMove]),
    t=mov||(iTime<0?0:secs(r[iTime]))||(iElapsed<0?0:secs(r[iElapsed]));
   /* o Strava tem duas colunas de distância: a segunda está em metros */
   let km=0;if(dist.length>1&&num(r[dist[1]]))km=num(r[dist[1]])/1000;else if(dist.length){const v=num(r[dist[0]]);km=sport=="swim"&&v>=100?v/1000:v}
   if(km>1000)km/=1000;
   const a=activity(src,{key:iId>=0&&r[iId]?r[iId]:String(r[iDate]).trim()+":"+sport+":"+Math.round(t),date:d,sport,name:iName<0?"":String(r[iName]).slice(0,120),min:t/60,moving:mov/60,km,
    hr:iHr<0?0:num(r[iHr]),max_hr:iMax<0?0:num(r[iMax]),power:iPow<0?0:num(r[iPow]),indoor:indoorOf(type)});if(a)out.acts.push(a)}}
 /* FIT: só lê os resumos de cada sessão */
 function fromFit(buf,out){const d=new DataView(buf);if(buf.byteLength<14||d.getUint32(8)!=0x2E464954)return;
  let p=d.getUint8(0);const end=Math.min(p+d.getUint32(4,true),buf.byteLength),defs={};
  const data=def=>{const v={};for(const[num_,size] of def.fields){if(def.g==18){const x=size==1?d.getUint8(p):size==2?d.getUint16(p,!def.big):size==4?d.getUint32(p,!def.big):null;
     if(x!=null&&x!==(size==1?255:size==2?65535:4294967295))v[num_]=x}p+=size}p+=def.dev;
   if(def.g!=18||!v[2])return;const at=new Date((v[2]+631065600)*1000),sub=v[6]||0,sport=v[5]==1?"run":v[5]==2?"bike":v[5]==5?"swim":sub==20?"strength":"other";
   const a=activity("fit",{key:v[2]+":"+sport,date:iso(at),sport,min:(v[8]||v[7]||0)/60000,moving:(v[8]||0)/60000,km:(v[9]||0)/100000,hr:v[16],max_hr:v[17],power:v[20],
    cadence:v[18]?(sport=="run"?v[18]*2:v[18]):0,indoor:[1,6,45,58].includes(sub)});if(a)out.acts.push(a)};
  while(p<end){const head=d.getUint8(p++);
   if(head&128){const def=defs[(head>>5)&3];if(!def)break;data(def)}
   else if(head&64){p++;const big=d.getUint8(p++)==1,g=d.getUint16(p,!big);p+=2;const n=d.getUint8(p++),fields=[];for(let i=0;i<n;i++,p+=3)fields.push([d.getUint8(p),d.getUint8(p+1)]);
    let dev=0;if(head&32){const m=d.getUint8(p++);for(let i=0;i<m;i++,p+=3)dev+=d.getUint8(p+1)}defs[head&15]={g,big,fields,dev}}
   else{const def=defs[head&15];if(!def)break;data(def)}}}
 const xml=text=>new DOMParser().parseFromString(text.trim(),"application/xml");
 const tags=(e,n)=>[...e.getElementsByTagNameNS("*",n)],txt=(e,n)=>tags(e,n)[0]?.textContent||"";
 const avg=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:0;
 function fromTcx(text,out){for(const a of tags(xml(text),"Activity")){const laps=tags(a,"Lap");if(!laps.length)continue;
   const at=new Date(txt(a,"Id")||laps[0].getAttribute("StartTime"));if(isNaN(at))continue;const sport=sportOf(a.getAttribute("Sport"));
   let sec=0,m=0,hs=0,hw=0;for(const l of laps){const kid=n=>[...l.children].find(c=>c.localName==n),s=num(kid("TotalTimeSeconds")?.textContent),h=num(kid("AverageHeartRateBpm")?.textContent);sec+=s;m+=num(kid("DistanceMeters")?.textContent);if(h){hs+=h*s;hw+=s}}
   const x=activity("tcx",{key:at.toISOString()+":"+sport,date:iso(at),sport,min:sec/60,moving:sec/60,km:m/1000,hr:hw?hs/hw:0});if(x)out.acts.push(x)}}
 function fromGpx(text,out){const doc=xml(text),pts=tags(doc,"trkpt");if(pts.length<2)return;const at=new Date(txt(pts[0],"time")),to=new Date(txt(pts[pts.length-1],"time"));if(isNaN(at)||isNaN(to))return;
  const rad=x=>x*Math.PI/180;let m=0;for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]].map(p=>[rad(+p.getAttribute("lat")),rad(+p.getAttribute("lon"))]);
   m+=12742000*Math.asin(Math.sqrt(Math.sin((b[0]-a[0])/2)**2+Math.cos(a[0])*Math.cos(b[0])*Math.sin((b[1]-a[1])/2)**2))}
  const trk=tags(doc,"trk")[0],name=trk?txt(trk,"name"):"",sport=sportOf((trk?txt(trk,"type"):"")+" "+name),sec=(to-at)/1000;
  const x=activity("gpx",{key:at.toISOString()+":"+sport,date:iso(at),sport,name:name.slice(0,120),min:sec/60,km:m/1000,hr:avg(pts.map(p=>num(txt(p,"hr"))).filter(v=>v>0))});if(x)out.acts.push(x)}
 /* Apple Watch: exportação da app Saúde (export.xml). Pode passar de 1 GB, por isso lê-se aos bocados e só os <Workout>. */
 function appleWorkout(block,out){const w=xml(block).documentElement;if(w.localName!="Workout")return;
  const at=k=>w.getAttribute(k)||"",type=at("workoutActivityType").replace("HKWorkoutActivityType",""),
   sport={Running:"run",Cycling:"bike",Swimming:"swim",SwimBikeRun:"brick",TraditionalStrengthTraining:"strength",FunctionalStrengthTraining:"strength",CoreTraining:"strength"}[type]||"other";
  const stat=id=>tags(w,"WorkoutStatistics").find(x=>x.getAttribute("type")=="HKQuantityTypeIdentifier"+id),val=(id,k)=>Number(stat(id)?.getAttribute(k))||0;
  const toKm=(v,u)=>v*({km:1,m:.001,mi:1.609344,yd:.0009144}[u]||0),dist=stat({run:"DistanceWalkingRunning",bike:"DistanceCycling",swim:"DistanceSwimming"}[sport]||"DistanceWalkingRunning");
  const km=dist?toKm(Number(dist.getAttribute("sum"))||0,dist.getAttribute("unit")):toKm(Number(at("totalDistance"))||0,at("totalDistanceUnit"));
  const min=(Number(at("duration"))||0)*({s:1/60,min:1,hr:60,h:60}[at("durationUnit")||"min"]||0),start=at("startDate");
  const steps=Number(stat("StepCount")?.getAttribute("sum"))||0;
  const a=activity("apple",{key:start+":"+sport,date:date(start),sport,min,moving:min,km,hr:val("HeartRate","average"),max_hr:val("HeartRate","maximum"),
   power:val(sport=="bike"?"CyclingPower":"RunningPower","average"),cadence:sport=="bike"?val("CyclingCadence","average"):sport=="run"&&min?steps/min:0,
   indoor:tags(w,"MetadataEntry").some(x=>x.getAttribute("key")=="HKIndoorWorkout"&&x.getAttribute("value")=="1")});if(a)out.acts.push(a)}
 async function fromApple(stream,out,progress){const r=stream.pipeThrough(new TextDecoderStream()).getReader();let buf="",size=0,shown=0;
  for(;;){const{done,value}=await r.read();if(done)break;buf+=value;size+=value.length;
   for(;;){const i=buf.indexOf("<Workout ");if(i<0){buf=buf.slice(-9);break}
    const j=buf.indexOf(">",i);let end=-1;if(j>0){if(buf[j-1]=="/")end=j+1;else{const k=buf.indexOf("</Workout>",j);if(k>0)end=k+10}}
    if(end<0){buf=buf.slice(i);break}
    appleWorkout(buf.slice(i,end),out);buf=buf.slice(end)}
   if(size-shown>2e7){shown=size;progress?.("A ler… "+Math.round(size/1e6)+" MB, "+out.acts.length+" treinos")}}}
 /* ZIP (Strava, TrainingPeaks e Saúde): só se leem as entradas necessárias, para aguentar arquivos grandes no telemóvel */
 async function unzip(file){const tail=new DataView(await file.slice(Math.max(0,file.size-65558)).arrayBuffer());let i=tail.byteLength-22;while(i>=0&&tail.getUint32(i,true)!=0x06054b50)i--;if(i<0)throw new Error("zip");
  const n=tail.getUint16(i+10,true),size=tail.getUint32(i+12,true),off=tail.getUint32(i+16,true),buf=await file.slice(off,off+size).arrayBuffer(),cd=new DataView(buf),list=[];
  for(let k=0,p=0;k<n&&p+46<=cd.byteLength;k++){const method=cd.getUint16(p+10,true),csize=cd.getUint32(p+20,true),len=cd.getUint16(p+28,true),local=cd.getUint32(p+42,true),name=new TextDecoder().decode(new Uint8Array(buf,p+46,len));
   p+=46+len+cd.getUint16(p+30,true)+cd.getUint16(p+32,true);
   const stream=async()=>{const lh=new DataView(await file.slice(local,local+30).arrayBuffer()),start=local+30+lh.getUint16(26,true)+lh.getUint16(28,true),b=file.slice(start,start+csize).stream();
    return method==8?b.pipeThrough(new DecompressionStream("deflate-raw")):b};
   list.push({name,stream,blob:async()=>new Response(await stream()).blob()})}
  return list}
 const KNOWN=/\.(csv|fit|tcx|gpx)(\.gz)?$/i;
 async function read(name,blob,out){let n=name.toLowerCase();if(n.endsWith(".gz")){blob=await new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).blob();n=n.slice(0,-3)}
  if(n.endsWith(".fit"))fromFit(await blob.arrayBuffer(),out);else if(n.endsWith(".csv"))fromCsv(await blob.text(),out);else if(n.endsWith(".tcx"))fromTcx(await blob.text(),out);else if(n.endsWith(".gpx"))fromGpx(await blob.text(),out)}
 async function readFiles(files,progress){const out={acts:[],plan:[],failed:0};
  for(const f of files){try{
    if(/\.xml$/i.test(f.name))await fromApple(f.stream(),out,progress);
    else if(/\.zip$/i.test(f.name)){const list=await unzip(f),main=list.filter(e=>/(^|\/)activities\.csv$/i.test(e.name));
     /* na exportação da Saúde os outros ficheiros (percursos, ECG) não são treinos */
     if(list.some(e=>/apple_health_export|export_cda/i.test(e.name))){for(const e of list.filter(e=>/\.xml$/i.test(e.name)&&!/cda/i.test(e.name)))await fromApple(await e.stream(),out,progress)}
     else for(const e of main.length?main:list.filter(e=>KNOWN.test(e.name))){try{await read(e.name,await e.blob(),out)}catch(x){out.failed++}}}
    else if(KNOWN.test(f.name))await read(f.name,f,out);else out.failed++}catch(x){out.failed++}}
  return out}

 /* ecrã */
 const sec=el("section"),msg=el("p",null,"mut"),result=el("div"),del=el("div"),input=el("input"),label=el("label","Escolhe o ficheiro (CSV, ZIP, FIT, TCX, GPX ou XML)");
 input.type="file";input.multiple=true;input.accept=".csv,.zip,.fit,.tcx,.gpx,.gz,.xml";input.id="impfile";label.append(input);msg.setAttribute("role","status");
 sec.append(el("h2","Outras plataformas"),el("p","Traz os treinos de outras apps através dos ficheiros que elas exportam. É gratuito e não duplica o que o Garmin já trouxe.","mut"),label,msg,result,del);
 const GOOD="#3ecf8e",PAID="#f5c542";
 const platform=(name,tag,color,steps)=>{const d=el("details"),s=el("summary"),t=el("span"," · "+tag);t.style.color=color;s.append(el("b",name),t);d.append(s,...steps.map(x=>el("p",x,"mut")));d.style.cssText="border-top:1px solid var(--line);padding:8px 0";sec.append(d)};
 platform("Garmin","ligação automática, grátis",GOOD,["Guarda a tua chave em Mais → Ligação ao Garmin. A chave é pessoal: só o próprio a pode usar."]);
 platform("Apple Watch","ficheiro grátis",GOOD,["No iPhone: app Saúde → a tua fotografia (canto superior) → Exportar todos os dados de saúde → Guardar em Ficheiros. Depois escolhe aqui o ZIP. Pode demorar uns minutos.",
  "O ficheiro tem todos os teus dados de saúde, mas é lido só no telemóvel: para a app vai apenas o resumo de cada treino.",
  "A sincronização automática ainda não existe: a Apple não a permite diretamente a uma página web."]);
 platform("Strava","ficheiro grátis · ligação direta paga",PAID,["A ligação direta exige subscrição paga do Strava e, mesmo pagando, as regras só deixam guardar os dados 7 dias. Não dá para ver evolução, por isso não a fiz.",
  "Grátis: no site do Strava, Definições → A minha conta → Descarregar ou eliminar a conta → Começar → Pedir arquivo. Só pedes o arquivo: não elimines a conta. Chega um ZIP por email; escolhe-o aqui."]);
 platform("TrainingPeaks","só por ficheiro",PAID,["Não há ligação direta para uso pessoal, mesmo com conta Premium.",
  "No site: clica no teu nome → Settings → Export Data → Workout Summary (até 12 meses de cada vez). Escolhe aqui o ficheiro: traz os treinos feitos e os planeados."]);
 platform("athletedata","plano pago",PAID,["É um serviço pago (com 7 dias grátis) que junta várias apps. Sem plano ativo não há acesso aos dados.",
  "A ligação direta desta app ao athletedata ainda não está feita."]);
 platform("Polar, Suunto, Coros, Wahoo, Zwift e outros","ficheiro",GOOD,["Exporta os treinos em FIT, TCX ou GPX na app ou no site da marca e escolhe-os aqui (podes escolher vários)."]);
 $("app").append(sec);

 const rowsFor=async()=>await all("activities");
 function summary(l){const by={};for(const a of l)by[a.sport]=(by[a.sport]||0)+1;return Object.entries(by).map(([s,n])=>(NAMES[s]||s)+" "+n).join(", ")}
 input.onchange=async()=>{if(!ready||!input.files.length)return;result.textContent="";msg.textContent="A ler…";input.disabled=true;
  try{const got=await readFiles([...input.files],t=>msg.textContent=t),have=await rowsFor(),ids=new Set(have.map(a=>String(a.id)));
   const fresh=dedupe(have.concat(got.acts.filter((a,i)=>!ids.has(a.id)&&got.acts.findIndex(b=>b.id==a.id)==i))).filter(a=>String(a.id).startsWith("imp:")&&!ids.has(String(a.id)));
   /* do plano só interessam os últimos 7 dias e o que ainda vem aí */
   const from=iso(new Date(Date.now()-7*DAY)),planned=got.plan.filter(x=>x.date>=from&&x.minutes>0&&!plan.some(p=>p.date==x.date&&p.sport==x.sport&&Math.abs(p.min-x.minutes)<=5));
   input.value="";
   if(!got.acts.length&&!got.plan.length){msg.textContent="Não encontrei treinos neste ficheiro."+(got.failed?" Há ficheiros que não consegui ler.":"");return}
   msg.textContent="";
   result.append(el("div",fresh.length?fresh.length+(fresh.length==1?" treino novo":" treinos novos"):"Nenhum treino novo","big"));
   if(fresh.length)result.append(el("div",summary(fresh)+" · de "+day(fresh[0].date).toLocaleDateString("pt-PT")+" a "+day(fresh[fresh.length-1].date).toLocaleDateString("pt-PT"),"mut"));
   if(got.acts.length>fresh.length)result.append(el("div",got.acts.length-fresh.length+" já existiam na app.","mut"));
   if(planned.length)result.append(el("div",planned.length+(planned.length==1?" treino planeado para juntar ao plano.":" treinos planeados para juntar ao plano."),"mut"));
   if(got.failed)result.append(el("div",got.failed+" ficheiro(s) não consegui ler.","mut"));
   if(!fresh.length&&!planned.length)return;
   const save=el("button","Guardar");save.type="button";result.append(save);
   save.onclick=async()=>{save.disabled=true;msg.textContent="A guardar…";
    try{for(let i=0;i<fresh.length;i+=500)ok(await sb.from("activities").upsert(fresh.slice(i,i+500).map(a=>({...a,user_id:uid})),{onConflict:"user_id,id"}));
     if(planned.length)ok(await sb.from("plan").insert(planned.map(x=>({...x,user_id:uid}))));
     result.textContent="";msg.textContent="Guardado.";await load_()}
    catch(e){save.disabled=false;msg.textContent="Não foi possível guardar. Tenta de novo."}}}
  catch(e){msg.textContent="Não foi possível ler o ficheiro."}
  finally{input.disabled=false}};
 function remover(){del.textContent="";const n=acts.filter(a=>String(a.id).startsWith("imp:")).length;if(!n)return;
  const b=el("button","Apagar os treinos importados");b.type="button";
  b.onclick=async()=>{if(!confirm("Apagar todos os treinos vindos de ficheiros? Os do Garmin ficam."))return;b.disabled=true;
   try{ok(await sb.from("activities").delete().eq("user_id",uid).like("id","imp:%"));msg.textContent="Treinos importados apagados.";await load_()}catch(e){b.disabled=false;msg.textContent="Não foi possível apagar."}};
  del.append(b)}
 const prev=oToday;oToday=function(top){prev(top);remover()}})();
