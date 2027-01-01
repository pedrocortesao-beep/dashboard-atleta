/* Balanço depois da prova: parciais e transições face a uma referência, e o que treinar a seguir. Regras simples. */
const BFMT={tss:["Triatlo super sprint",{swim:.3,bike:8,run:2}],ts:["Triatlo sprint",{swim:.75,bike:20,run:5}],to:["Triatlo standard",{swim:1.5,bike:40,run:10}],tl:["Triatlo T100",{swim:2,bike:80,run:18}],
 ds:["Duatlo sprint",{run:5,bike:20,run2:2.5}],do:["Duatlo standard",{run:10,bike:40,run2:5}],dc:["Duatlo cross",{run:5,bike:20,run2:2.5}],aq:["Aquatlo",{swim:.75,run:5}]};
const bOrder=f=>f=="aq"?["swim","t1","run"]:BFMT[f][1].swim?["swim","t1","bike","t2","run"]:["run","t1","bike","t2","run2"];
const bName=(k,f)=>({swim:"Natação",t1:"Transição 1",bike:f=="dc"?"BTT":"Bicicleta",t2:"Transição 2",run:"Corrida",run2:"Corrida final"})[k];
const bSec=v=>{const p=String(v).trim().split(/[:.,']/).map(Number);return p.length<2||p.length>3||p.some(x=>!(x>=0))||p.slice(1).some(x=>x>59)?0:p.reduce((a,b)=>a*60+b,0)};
const bTime=s=>mTime(Math.abs(s)/60),bDiff=s=>(s>0?"+":s<0?"−":"±")+bTime(s);
const bPace=(k,s,km)=>!km?"":k=="swim"?fp(s/(km*10))+" /100 m":k=="bike"?xN(km/(s/3600),1)+" km/h":fp(s/km)+" /km";
const bText=sp=>bOrder(sp.fmt).filter(k=>sp.seg[k]).map(k=>bName(k,sp.fmt)+" "+bTime(sp.seg[k][0])).join(" · ");
function bFormat(r){const t=(r[2]+" "+(r[3]||"")).toLowerCase();return/aquatlo/.test(t)?"aq":/duatlo/.test(t)?/cross/.test(t)?"dc":/standard/.test(t)?"do":"ds":/super sprint/.test(t)?"tss":/t100/.test(t)?"tl":/standard/.test(t)?"to":"ts"}
/* referência por parcial, em segundos: limiares quando os há, senão a previsão da app */
function bRef(f,k,km,snap){if(k=="t1")return{s:BFMT[f][1].swim?120:60,from:"habitual"};if(k=="t2")return{s:BFMT[f][1].swim?90:60,from:"habitual"};
 const long=f=="to"||f=="do"?1.03:f=="tl"?1.08:1;
 if(k=="swim"&&+profile.css)return{s:profile.css*km*10*1.04*(f=="tl"?1.03:1),from:"ritmo crítico"};
 if(k!="swim"&&k!="bike"&&+profile.tpace)return{s:profile.tpace*km*(f[0]=="d"?k=="run"?1:1.07:1.04)*long,from:"ritmo no limiar"};
 const names={swim:/^Natação/,bike:/^(Bicicleta|BTT)/,run:/^Corrida (?!final)/,run2:/^Corrida final/};let p=snap;
 if(!p){const dist={tss:"Super sprint",ts:"Sprint",to:"Standard",tl:"T100",ds:"Sprint",do:"Standard",dc:"Sprint",aq:"Sprint"}[f],kind=f=="aq"?"Aquatlo":f[0]=="d"?"Duatlo"+(f=="dc"?" Cross":""):"Triatlo",x=mPredict(["bal",iso(today()),kind,dist]);p=x&&x.parts}
 const hit=p&&p.find(([n])=>names[k].test(n));if(!hit)return null;const d=+(hit[0].match(/([\d.,]+) (km|m)$/)||[])[1]?.replace(/\./g,"").replace(",",".")/(/ m$/.test(hit[0])?1000:1);
 return{s:hit[1]*60*(d?km/d:1),from:"previsão da app"}}
function bAdvice(f,seg,rows,watts){const out=[],tri=!!BFMT[f][1].swim,pace=k=>seg[k]&&seg[k][1]?seg[k][0]/seg[k][1]:0,ftp=+profile.ftp;
 if(!tri&&pace("run")&&pace("run2")>pace("run")*1.1)out.push("Quebraste na segunda corrida ("+Math.round(100*(pace("run2")/pace("run")-1))+"% mais lenta): sai mais devagar na primeira.");
 if(tri&&+profile.tpace&&pace("run")>profile.tpace*1.15)out.push("A corrida ficou muito abaixo do teu limiar: poupa um pouco na bicicleta e treina a transição bicicleta → corrida.");
 if(watts&&ftp){const p=watts/ftp,[lo,hi]=f=="tl"?[.70,.80]:f=="to"||f=="do"?[.80,.90]:[.85,.95];if(p>hi+.02)out.push("Na bicicleta foste a "+Math.round(p*100)+"% do FTP: é muito para esta distância e costuma pagar-se na corrida.");else if(p<lo-.05)out.push("Na bicicleta foste a "+Math.round(p*100)+"% do FTP: havia margem.")}
 const todo={swim:"Natação: 2 sessões por semana com séries ao ritmo crítico"+(+profile.css?" (ex.: 10 × 100 m a "+swimRange(4)+", 15 s de pausa)":" (regista primeiro o teste de 400 e 200 m)")+".",
  bike:"Bicicleta: um treino de intervalos por semana (ex.: 3 × 12 min em Z4"+(bikeHint(4)?", "+bikeHint(4):"")+") e um longo fácil.",
  run:tri?"Corrida: corre logo a seguir à bicicleta (ex.: 45 min a pedalar e 15 min a ritmo de prova).":"Corrida: um treino de intervalos por semana, perto do ritmo no limiar.",
  run2:"Corrida final: um treino encadeado bicicleta → corrida por semana.",t:"Transições: ensaia 10 minutos, 2 vezes por semana, nas semanas antes da prova."};
 const worst=rows.filter(x=>x.ref&&!(f=="dc"&&x.k=="bike")&&(/^t/.test(x.k)?x.diff>15:x.diff>x.ref.s*.02)).sort((a,b)=>b.diff-a.diff);
 for(const x of worst){const t=todo[/^t/.test(x.k)?"t":x.k];if(!out.includes(t))out.push(t)}
 return out.length?out.slice(0,3):["Ficaste em linha com a referência. Mantém o plano e melhora uma coisa de cada vez."]}
(function(){
 const sec=el("section"),box=el("div");sec.append(el("h2","Balanço depois da prova"),box);$("app").append(sec);
 const sel=el("select"),name=el("input"),date=el("input"),fmt=el("select"),fields=el("div"),goal=el("input"),watts=el("input"),pos=el("input"),out=el("div"),msg=el("p",null,"mut"),go=el("button","Ver balanço"),save=el("button","Guardar");
 const field=(t,i)=>{const l=el("label",t);l.append(i);return l};
 for(const [k,[n]] of Object.entries(BFMT)){const o=el("option",n);o.value=k;fmt.append(o)}fmt.value="ds";
 date.type="date";watts.type="number";goal.placeholder="ex.: 1:15:00";pos.placeholder="6.º no escalão";name.maxLength=pos.maxLength=80;go.type=save.type="button";msg.setAttribute("role","status");
 const manual=el("div",null,"grid");manual.append(field("Nome da prova",name),field("Data",date),field("Formato",fmt));
 const extra=el("div",null,"grid"),wl=field("Potência média na bicicleta (W, opcional)",watts);extra.append(field("Tempo objetivo (opcional)",goal),wl,field("Lugar (opcional)",pos));
 const row=el("div",null,"row");row.append(go,save);box.append(field("Prova",sel),manual,fields,extra,el("p"),row,msg,out);
 let inputs={},current=null,forUid=null,options="";
 function build(values){inputs={};fields.textContent="";const f=fmt.value,D=BFMT[f][1];wl.hidden=!D.bike;
  const line=()=>{const g=el("div");g.style.cssText="display:grid;grid-template-columns:1fr 6.5em 5.5em;gap:8px;align-items:center;margin:6px 0";return g},head=line();head.className="mut";head.append(el("span"),el("span","tempo"),el("span","km"));fields.append(head);
  for(const k of bOrder(f)){const g=line(),time=el("input"),km=el("input");time.placeholder="min:s";time.setAttribute("aria-label",bName(k,f)+" (tempo)");g.append(el("span",bName(k,f)),time);
   if(D[k]){km.type="number";km.step="0.01";km.value=values?.[k]?.[1]??D[k];km.setAttribute("aria-label",bName(k,f)+" (km)");g.append(km)}
   if(values?.[k])time.value=bTime(values[k][0]);inputs[k]={time,km:D[k]?km:null};fields.append(g)}}
 const raceList_=()=>races().filter(r=>choices[r[0]]=="vou"&&day(r[1])<=today()).reverse();
 const saved=()=>xResults().filter(x=>x.splits&&x.splits.seg).sort((a,b)=>b.date.localeCompare(a.date));
 function pick(){out.textContent=msg.textContent="";const v=sel.value,r=raceList_().find(x=>"r:"+x[0]==v),s=saved().find(x=>"s:"+x.id==v);current=r||null;manual.hidden=!!(r||s);
  if(r){name.value=r[2];date.value=r[1];fmt.value=bFormat(r);const old=saved().find(x=>x.date==r[1]);fill(old)}
  else if(s){name.value=s.name;date.value=s.date;fmt.value=s.splits.fmt;fill(s)}
  else{name.value=date.value="";fill()}}
 function fill(s){const sp=s&&s.splits;if(sp)fmt.value=sp.fmt;goal.value=sp?.goal?bTime(sp.goal):"";watts.value=sp?.watts||"";pos.value=s?.position||"";build(sp?.seg)}
 function refresh(){if(forUid!==uid){forUid=uid;options="";}
  const list=[...raceList_().map(r=>["r:"+r[0],r[2]+" · "+xDm(day(r[1]))]),...saved().map(s=>["s:"+s.id,"✓ "+s.name+" · "+day(s.date).toLocaleDateString("pt-PT")]),["","Outra prova (escrevo eu)"]],sig=JSON.stringify(list);
  if(sig!==options){const keep=sel.value,first=!options;options=sig;sel.textContent="";for(const [v,n] of list){const o=el("option",n);o.value=v;sel.append(o)}
   sel.value=!first&&list.some(x=>x[0]==keep)?keep:first?list[0][0]:"";if(first||sel.value!==keep)pick()}
  /* antes da prova, guarda a previsão para comparar depois */
  const n=aNext();if(n&&day(n[1])>today()){const p=mPredict(n);if(p&&p.parts)try{localStorage.setItem("prev:"+uid+":"+n[0],JSON.stringify(p.parts))}catch(e){}}}
 function read(){const f=fmt.value,seg={};for(const k of bOrder(f)){const i=inputs[k],s=bSec(i.time.value),need=!/^t/.test(k);if(!i.time.value.trim()&&!need)continue;if(!s)return"Falta o tempo de "+bName(k,f).toLowerCase()+" (min:s).";if(i.km&&!(+i.km.value>0))return"Falta a distância de "+bName(k,f).toLowerCase()+".";seg[k]=[s,i.km?+i.km.value:0]}
  if(!name.value.trim()||!date.value)return"Falta o nome ou a data da prova.";if(goal.value.trim()&&!bSec(goal.value))return"O tempo objetivo escreve-se como 1:15:00.";
  return{name:name.value.trim(),date:date.value,position:pos.value.trim(),splits:{fmt:f,seg,goal:bSec(goal.value)||null,watts:+watts.value||null}}}
 function show(x){out.textContent="";const{fmt:f,seg,goal:g,watts:w}=x.splits,total=sum(Object.values(seg),v=>v[0]);
  let snap=null;try{snap=current&&JSON.parse(localStorage.getItem("prev:"+uid+":"+current[0]))}catch(e){}
  const prev=saved().find(s=>s.splits.fmt==f&&s.date<x.date),rows=[];
  out.append(el("div","Total "+bTime(total),"big"));
  if(g)out.append(tint(el("div","Objetivo "+bTime(g)+": "+(total<=g?"cumprido ("+bDiff(total-g)+")":"faltaram "+bTime(total-g))),total<=g?GOOD:BAD));
  for(const k of bOrder(f)){if(!seg[k])continue;const[s,km]=seg[k],ref=bRef(f,k,km,snap),diff=ref?s-ref.s:0,tol=/^t/.test(k)?10:ref?ref.s*.02:0;rows.push({k,ref,diff});
   const r=el("div");r.style.cssText="border-top:1px solid var(--line);padding:8px 0";const head=el("div",null,"row");head.style.justifyContent="space-between";head.append(el("b",bName(k,f)),el("b",bTime(s)));r.append(head);
   if(km)r.append(el("div",bPace(k,s,km),"mut"));
   if(ref&&!(f=="dc"&&k=="bike"))r.append(tint(el("div",bDiff(diff)+" face a "+bTime(ref.s)+" ("+ref.from+")"),diff>tol?BAD:diff<-tol?GOOD:SAME));
   const old=prev&&prev.splits.seg[k];if(old&&Math.abs(old[1]-km)<.05*(km||1))r.append(tint(el("div",bDiff(s-old[0])+" face a "+prev.name),s>old[0]+5?BAD:s<old[0]-5?GOOD:SAME));
   out.append(r)}
  out.append(el("h2","O que treinar a seguir"));for(const t of bAdvice(f,seg,rows,w))out.append(el("div","● "+t));
  out.append(el("p","Regras simples. Percurso, vento e distâncias reais mudam muito os tempos; o teu treinador sabe mais do que estes números.","mut"))}
 const GOOD="#3ecf8e",BAD="#ff6b6b",SAME="#f5c542",tint=(e,c)=>{e.style.color=c;return e};
 sel.onchange=pick;fmt.onchange=()=>{out.textContent="";build()};
 go.onclick=()=>{const x=read();msg.textContent=typeof x=="string"?x:"";if(typeof x!="string")show(x)};
 save.onclick=async()=>{if(!ready)return;const x=read();if(typeof x=="string"){msg.textContent=x;return}show(x);save.disabled=true;
  const time=bTime(sum(Object.values(x.splits.seg),v=>v[0])),old=xResults().find(r=>r.date==x.date);
  try{if(old){const patch={splits:x.splits,...(x.position?{position:x.position}:{})};ok(await sb.from("results").update(patch).eq("user_id",uid).eq("id",old.id));Object.assign(old,patch)}
   else{const d=ok(await sb.from("results").insert({user_id:uid,name:x.name,date:x.date,time,position:x.position,splits:x.splits}).select());xMine=[...xResults(),...d]}
   msg.textContent="Balanço guardado.";extras()}catch(e){msg.textContent="Não foi possível guardar. Verifica a ligação e tenta de novo."}save.disabled=false};
 const before=oToday;oToday=function(top){before(top);refresh()}})();
