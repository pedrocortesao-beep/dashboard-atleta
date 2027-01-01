/* O que o relógio não sabe (sensações, dores, objetivo), peso, cadência/potência e resumo para uma IA. */
let eCheck=[],eFor="",eSrc=null,eErr=false,eSent="";
/* "não", "nada" ou "-" no campo das dores quer dizer que não há dores */
const eClean=c=>c.pain&&/^\s*(n[ãa]o|nada|nenhum[ao]?|sem( dor(es)?)?|zero|ok|0|[-–—]+)\s*[.!]*\s*$/i.test(c.pain)?{...c,pain:null}:c;
const eToday=()=>eCheck.find(c=>c.date==iso(today()));
function eLoad(){if(eFor===uid&&eSrc===acts)return;eFor=uid;eSrc=acts;const who=uid;
 sb.from("checkin").select("*").eq("user_id",who).order("date",{ascending:false}).limit(30).then(r=>{if(who!==uid)return;eErr=!!r.error;eCheck=(r.data||[]).map(eClean);render()},()=>{eErr=true})}
const eField=(label,i)=>{const l=el("label",label);l.append(i);return l};
const eSelect=(opts,val)=>{const s=el("select");for(const [v,n] of[["","–"],...opts.map((n,i)=>[String(i+1),n])]){const o=el("option",n);o.value=v;s.append(o)}s.value=val?String(val):"";return s};
const eInput=(type,val,max)=>{const i=el("input");i.type=type;i.value=val??"";if(type=="text")i.maxLength=max||200;return i};
function eCheckin(top){const s=el("section");s.append(el("h2","Como te sentes hoje?"));const h=top.querySelector(".hero");h?h.after(s):top.prepend(s);
 const c=eToday()||{},f=eSelect(["Muito fresco","Fresco","Normal","Cansado","Muito cansado"],c.fatigue),w=eSelect(["Muito baixo","Baixo","Médio","Alto","Muito alto"],c.work_stress),p=eInput("text",c.pain),n=eInput("text",c.note);
 p.placeholder="vazio se não houver";const g=el("div",null,"grid");g.append(eField("Cansaço",f),eField("Stress no trabalho",w),eField("Dores ou doença",p),eField("Notas (sono, alimentação…)",n));
 const b=el("button","Guardar"),m=el("span",eSent,"mut");eSent="";
 b.onclick=async()=>{const v={user_id:uid,date:iso(today()),fatigue:+f.value||null,work_stress:+w.value||null,pain:p.value.trim()||null,note:n.value.trim()||null};
  const {error}=await sb.from("checkin").upsert(v,{onConflict:"user_id,date"});if(error){m.textContent=" Não foi possível guardar.";return}eCheck=[eClean(v),...eCheck.filter(x=>x.date!=v.date)];eSent=" Guardado.";render()};
 const row=el("div",null,"row");row.append(b,m);s.append(g,el("p"),row);if(eErr)s.append(el("p","Para guardar, falta correr de novo o schema.sql no Supabase.","mut"))}
/* sinais subjetivos para o "forte ou leve?" */
function eSignals(){const c=eToday(),o=[];
 const pains=eCheck.filter(x=>x.pain&&age(x)<14).length;if(pains>=3)o.push([false,"Registaste dores ou doença em "+pains+" dias das últimas 2 semanas: fala com um médico ou fisioterapeuta"]);
 if(!c)return o;if(c.pain)o.push([false,"Dores ou doença: "+c.pain]);if(c.fatigue)o.push([c.fatigue<4,"Cansaço que indicaste: "+c.fatigue+" em 5"]);if(c.work_stress>=4)o.push([false,"Stress no trabalho alto"]);return o}
function eGoal(box){const s=xSec(box,"Objetivo e disponibilidade"),m=(pAth&&pAth.m)||{};if(!pAth){s.append(el("p","A carregar…","mut"));return}
 const goal=eInput("text",m.goal),days=eInput("number",m.train_days),min=eInput("number",m.session_min),inj=eInput("text",m.injuries,500);goal.placeholder="ex.: terminar o duatlo de Abrantes em 1h15";days.min=0;days.max=7;
 const g=el("div",null,"grid");g.append(eField("Objetivo principal",goal),eField("Dias por semana",days),eField("Minutos por sessão",min),eField("Lesões antigas",inj));
 const b=el("button","Guardar"),msg=el("span",null,"mut");
 b.onclick=async()=>{const v={user_id:uid,goal:goal.value.trim()||null,train_days:days.value===""?null:Math.min(7,Math.max(0,Math.round(+days.value))),session_min:+min.value?Math.round(+min.value):null,injuries:inj.value.trim()||null};
  const {error}=await sb.from("settings").upsert(v);if(error){msg.textContent=" Não foi possível guardar. Corre de novo o schema.sql.";return}pAth.m={...m,...v};msg.textContent=" Guardado."};
 const row=el("div",null,"row");row.append(b,msg);s.append(g,el("p"),row)}
const eWeights=()=>daily.filter(d=>d.weight!=null&&age(d)<200);
function eWeight(box){const l=eWeights();if(l.length<2)return;const s=xSec(box,"Evolução do peso"),v=l.map(d=>+d.weight),ch=v.at(-1)-v[0];
 s.append(el("div",xN(v.at(-1),1)+" kg · "+(ch>0?"+":"")+xN(ch,1)+" kg desde "+xDm(day(l[0].date)),"big"));
 const p=(Math.max(...v)-Math.min(...v))*.15||1,lo=Math.min(...v)-p,hi=Math.max(...v)+p,m=age(l[0])||1,X=d=>36+(m-age(d))/m*316,Y=x=>8+(hi-x)/(hi-lo)*112;let c="";
 for(const g of[lo+p,(lo+hi)/2,hi-p])c+='<line x1="36" x2="352" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--line)"/><text x="0" y="'+(Y(g)+4)+'">'+xN(g,1)+'</text>';
 c+='<polyline fill="none" stroke="var(--swim)" stroke-width="2" points="'+l.map((d,i)=>X(d)+","+Y(v[i])).join(" ")+'"/><text x="36" y="136">'+xDm(day(l[0].date))+'</text><text x="352" y="136" text-anchor="end">'+xDm(day(l.at(-1).date))+'</text>';
 s.append(xSvg(140,c,"Evolução do peso"))}
/* cadência e potência: médias ponderadas pela duração */
const eMean=(l,k)=>{const x=l.filter(a=>a[k]);return x.length?sum(x,a=>a[k]*a.min)/sum(x,a=>a.min):null};
function eCadence(box){const rows=[];for(const [sp,k,label,unit] of[["run","cadence","Cadência de corrida"," ppm"],["bike","cadence","Cadência na bicicleta"," rpm"],["run","power","Potência média a correr"," W"]]){
  const l=done().filter(a=>a.sport==sp),now=eMean(l.filter(a=>age(a)<56),k),old=eMean(l.filter(a=>age(a)>=56&&age(a)<200),k);
  if(now)rows.push([label,xN(now)+unit,old?"antes: "+xN(old)+unit:"sem dados anteriores"])}
 if(!rows.length)return;const s=xSec(box,"Cadência e potência");for(const [l,v,o] of rows){const r=el("div",null,"race"),i=el("div");i.append(el("div",l),el("div",o,"mut"));r.append(i,el("div",v,"big"));s.append(r)}
 s.append(el("p","Últimas 8 semanas. A potência só aparece se o relógio ou um sensor a registarem.","mut"))}
/* resumo em texto, para colar numa conversa com uma IA */
function eSummary(){const m=(pAth&&pAth.m)||{},g=(pAth&&pAth.g)||{},L=[],add=(k,v)=>{if(v!=null&&v!=="")L.push("- "+k+": "+v)},avg=(k,n)=>{const x=daily.filter(d=>d[k]!=null&&age(d)<n).map(d=>+d[k]);return x.length?sum(x,y=>y)/x.length:null},f=(v,d=0)=>v==null?null:xN(v,d);
 L.push("Os meus dados de treino ("+today().toLocaleDateString("pt-PT")+"). Analisa a minha evolução e fadiga e diz-me se devo ajustar o treino. Se faltar informação, pergunta.","","ATLETA");
 add("Idade",profile.age);add("Peso (kg)",+m.weight||+g.weight_kg||null);add("Altura (cm)",g.height_cm);add("FC no limiar",profile.lthr);add("FC máxima",profile.hrmax);add("Ritmo no limiar (/km)",profile.tpace?fp(profile.tpace):null);add("Ritmo crítico de natação (/100 m)",profile.css?fp(profile.css):null);add("FTP (W)",profile.ftp);add("FC no limiar, bicicleta",profile.lthrb);
 add("Objetivo",m.goal);add("Dias de treino por semana",m.train_days);add("Minutos por sessão",m.session_min);add("Lesões antigas",m.injuries);const r=aNext();if(r)add("Próxima prova",r[2]+" em "+day(r[1]).toLocaleDateString("pt-PT"));
 L.push("","HORAS NAS ÚLTIMAS 8 SEMANAS COMPLETAS (da mais antiga)","- "+aWeeks(8).map(x=>xN(x,1)).join(" · "));
 L.push("","RECUPERAÇÃO (média de 7 dias / 60 dias)");for(const [k,n,d] of[["hrv","VRC ms",0],["rhr","FC em repouso",0],["sleep_h","Sono h",1],["stress","Stress",0],["bb_high","Body Battery máx.",0]])if(avg(k,7)!=null)add(n,f(avg(k,7),d)+" / "+f(avg(k,60),d));
 const ck=eCheck.filter(c=>age(c)<14);if(ck.length){L.push("","SENSAÇÕES (cansaço e stress de 1 a 5)");for(const c of ck)L.push("- "+xDm(day(c.date))+": "+[c.fatigue&&"cansaço "+c.fatigue,c.work_stress&&"stress no trabalho "+c.work_stress,c.pain&&"dores: "+c.pain,c.note].filter(Boolean).join("; "))}
 L.push("","TREINOS DOS ÚLTIMOS 28 DIAS");for(const a of done().filter(a=>age(a)<28).sort((a,b)=>b.date.localeCompare(a.date)))L.push("- "+xDm(day(a.date))+" "+NAMES[a.sport]+" "+dur(a.min)+[a.km&&", "+xN(a.km,1)+" km",a.km&&a.sport!="strength"&&", "+pace(a.sport,a.mov||a.min,a.km),a.hr&&", FC "+a.hr,a.max_hr&&" (máx. "+a.max_hr+")",a.power&&", "+Math.round(a.power)+" W",a.cadence&&", cadência "+Math.round(a.cadence),a.note&&", nota: "+a.note].filter(Boolean).join(""));
 return L.join("\n")}
function eShare(box){const s=xSec(box,"Resumo para o Claude"),b=el("button","Copiar resumo"),msg=el("p",null,"mut"),t=el("textarea");t.rows=8;t.readOnly=true;t.hidden=true;t.style.cssText="width:100%;font:12px/1.4 monospace;color:var(--ink);background:var(--bg)";
 b.onclick=async()=>{t.value=eSummary();try{await navigator.clipboard.writeText(t.value);msg.textContent="Copiado. Cola numa conversa com o Claude."}catch(e){msg.textContent="Seleciona o texto e copia."}t.hidden=false};
 s.append(el("p","Junta perfil, objetivo, sensações, recuperação e treinos num texto. Tem dados de saúde: só o partilhes com quem quiseres.","mut"),b,msg,t)}
function meSections(top){eLoad();eCheckin(top);eWeight(top);eCadence(top);eGoal(top);eShare(top);wRace(top);raceList();qSections(top);mSections(top)}
