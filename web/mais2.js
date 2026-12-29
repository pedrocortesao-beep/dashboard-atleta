/* Registo manual, o ano em números e alimentação na prova. */
(function(){const mk=title=>{const s=el("section");s.append(el("h2",title));const b=el("div");s.append(b);$("app").append(s);return b};
 const field=(label,i)=>{const l=el("label",label);l.append(i);return l}, input=type=>{const i=el("input");i.type=type;return i};
 /* treino à mão: para o que não ficou no relógio */
 const man=mk("Registar treino à mão"),date=input("date"),sport=el("select"),min=input("number"),km=input("number"),save=el("button","Guardar treino"),msg=el("p",null,"mut"),list=el("div");
 for(const [v,n] of Object.entries(NAMES)){const o=el("option",n);o.value=v;sport.append(o)}
 min.min=1;km.min=0;km.step="0.1";save.type="button";msg.setAttribute("role","status");
 const g=el("div",null,"grid");g.append(field("Data",date),field("Modalidade",sport),field("Minutos",min),field("Quilómetros (opcional)",km));
 man.append(g,el("p"),save,msg,el("p","Usa só para treinos que o Garmin não tem, senão contam duas vezes.","mut"),list);
 const sorted=()=>acts.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
 save.onclick=async()=>{const d=date.value,m=+min.value,k=+km.value||0;if(!ready)return;if(!d||d>iso(today())||!(m>0&&m<=1440)||k<0){msg.textContent="Indica uma data até hoje e a duração em minutos.";return}
  save.disabled=true;const row={user_id:uid,id:"manual-"+Date.now(),date:d,sport:sport.value,minutes:m,km:k||null,name:"Registo manual"};
  const {error}=await sb.from("activities").insert(row);save.disabled=false;if(error){msg.textContent="Não foi possível guardar.";return}
  acts.push({...row,min:m,km:k,mov:0,hr:0,power:0,cadence:0});sorted();min.value=km.value="";msg.textContent="Treino guardado.";year=null;render()};
 function manuals(){list.textContent="";for(const a of acts.filter(a=>String(a.id).startsWith("manual-")).slice(-5).reverse()){const r=el("div",null,"row"),x=el("button","Apagar");x.type="button";
  r.append(el("span",day(a.date).toLocaleDateString("pt-PT")+" · "+(NAMES[a.sport]||a.sport)+" · "+dur(a.min)),x);list.append(r);
  x.onclick=async()=>{if(!confirm("Apagar este treino?"))return;const {error}=await sb.from("activities").delete().eq("user_id",uid).eq("id",a.id);if(error){msg.textContent="Não foi possível apagar.";return}acts.splice(acts.indexOf(a),1);year=null;render()}}}
 /* o ano em números: lê o ano inteiro, porque o resto da app só carrega os últimos meses */
 const yb=mk("O teu ano em números");let year=null,yearOf=null;
 async function yearly(){if(!ready)return;if(!year||yearOf!==uid){const who=yearOf=uid,y=today().getFullYear();year=[];
   try{const l=await all("activities",(y-1)+"-01-01");if(who!==uid)return;year=l}catch(e){year=null;return}}
  yb.textContent="";const now=today().getFullYear();
  for(const y of[now,now-1]){const l=year.filter(a=>a.date.startsWith(String(y)));if(!l.length)continue;yb.append(el("div",String(y),"big"),el("div",l.length+" treinos · "+Math.round(sum(l,a=>+a.minutes)/60)+" horas · "+new Set(l.map(a=>a.date)).size+" dias ativos"));
   for(const s of S){const t=l.filter(a=>a.sport==s);if(t.length)yb.append(el("div",NAMES[s]+": "+Math.round(sum(t,a=>+a.km))+" km · mais longo "+dur(Math.max(...t.map(a=>+a.minutes))),"mut"))}}
  if(!yb.childNodes.length)yb.append(el("p","Ainda não há treinos registados.","mut"));
  else yb.append(el("p","Conta apenas os treinos que já foram trazidos para a app.","mut"))}
 /* alimentação: valores gerais de nutrição desportiva para provas de resistência */
 const nb=mk("Alimentação na prova"),t=input("number"),out=el("div");t.min=15;t.placeholder="ex.: 75";nb.append(field("Duração prevista da prova (minutos)",t),out,el("p","Valores gerais. Experimenta em treino antes de usar em prova; se tens alguma doença ou restrição, fala com um profissional.","mut"));
 t.oninput=()=>{out.textContent="";const m=+t.value;if(!(m>=15&&m<=1200))return;const h=m/60,range=(a,b)=>Math.round(a*h/5)*5+"–"+Math.round(b*h/5)*5;
  const carbs=m<60?"Durante: não precisas de comer. Água se tiveres sede.":m<=150?"Hidratos: 30–60 g por hora ("+range(30,60)+" g no total).":"Hidratos: 60–90 g por hora ("+range(60,90)+" g no total). Acima de 60 g usa mistura de glucose e frutose.";
  for(const x of["Antes: refeição rica em hidratos 2 a 4 horas antes, com alimentos que já conheces.",carbs,m>=60?"Líquidos: cerca de 400–800 ml por hora, conforme a sede e o calor.":null,m>150?"Sódio: cerca de 300–600 mg por hora, sobretudo com calor.":null,"Depois: hidratos e proteína na primeira hora ou duas."])if(x)out.append(el("p",x))};
 const prev=oToday;oToday=function(top){prev(top);manuals();yearly()}})();
