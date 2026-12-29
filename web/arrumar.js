/* Arrumação dos ecrãs: em que separador fica cada bloco, por que ordem, e quais começam fechados. */
/* [título, separador, ordem, fechado] · separador vazio: bloco escondido por repetir outro */
const oMap=[
 [/^É a semana da prova/,"inicio",2],[/^Alertas$/,"inicio",2],[/^Hoje: forte/,"inicio",5],[/^Treino de hoje/,"inicio",5],[/^Como te sentes/,"inicio",6,1],[/^(O foco desta|A época 2027 começa)/,"inicio",7],
 [/^Prontidão/,"inicio",8,1],[/^A tua forma/,"forma",0],[/^Que provas queres/,"perfil",2,1],[/^Horas por semana/,"inicio",4],[/^Previsão: para onde/,"inicio",5],[/^Evolução$/,"inicio",9],[/^Resumo$/,"inicio",10],
 [/^Último treino/,"ativ",1],[/^Atividades/,"ativ",2],[/^Todos os dias/,"ativ",3],[/^Horas por mês/,"ativ",4],[/^Records/,"ativ",5,1],[/^Registar treino/,"ativ",2,1],[/^O teu ano/,"ativ",3,1],[/^Alimentação na prova/,"provas",8,1],[/^Ler um resultado/,"provas",4,1],[/^A minha licença/,"provas",0],[/^Licença federativa/,"perfil",0],[/^Sapatilhas/,"ativ",6,1],[/^Cadência/,"ativ",7,1],[/^Galáxia/,"ativ",8,1],
 [/^O que os dados/,"forma",1,1],[/^Recuperação face/,"forma",2,1],[/^Sono/,"forma",3,1],[/^Evolução na corrida/,"forma",4,1],[/^Ritmo com/,"forma",5,1],[/^Intensidade da/,"forma",6,1],[/^(Bicicleta:|Natação:)/,"forma",7,1],[/^Evolução do peso/,"forma",8,1],[/^Forma física e/,"forma",9,1],[/^Testes e zonas/,"forma",10,1],
 [/^Próximo treino/,"plano",1],[/^Planeado/,"plano",2],[/^Balanço/,"plano",3],[/^Época 2027 semana/,"plano",5,1],[/^Época 2027$/,"plano",4],[/^Plano do/,"plano",6,1],[/^Propostas/,"plano",7,1],
 [/^Semana da prova/,"provas",5,1],[/^Previsão de tempo/,"provas",6,1],[/^Preparação para/,"provas",7,1],[/^Provas 2027/,"provas",2],[/^Provas: os teus/,"provas",3,1],[/^Provas: tempos/,"provas",9,1],
 [/^O atleta/,"perfil",1],[/^Objetivo/,"perfil",2],[/^Ligação/,"perfil",3],[/^O teu perfil/,"perfil",4,1],[/^Resumo para/,"perfil",5,1],[/^Instalar/,"perfil",6],[/^Cópia de segurança/,"perfil",7,1],[/^Conta e dados/,"perfil",8,1],[/^Escolhe uma palavra/,"inicio",0],
 [/^(Recuperação e forma|Últimas 8|Destaques)/,""]];
const oOpen={};
function oToday(top){const s=el("section");s.append(el("h2","Treino de hoje"));top.append(s);
 if(!plan.length){s.append(el("p","Ainda não há plano carregado.","mut"));const b=el("button","Carregar o plano");b.type="button";b.onclick=()=>{oOpen["Plano do treinador"]=true;xTab="plano";xNav();$("photo").closest("section").scrollIntoView()};s.append(b);return}
 const l=plan.filter(x=>x.date==iso(today())&&!x.skip);if(!l.length)s.append(el("p","Sem treino no plano para hoje.","mut"));
 for(const x of l){s.append(el("div",x.title||NAMES[x.sport]||x.sport,"big"),el("div",[NAMES[x.sport],dur(x.min),x.km&&xN(x.km,1)+" km"].filter(Boolean).join(" · "),"mut"))}}
function oLayout(){const app=$("app");
 if(!$("ocss"))document.head.append(Object.assign(el("style","#app{display:flex;flex-direction:column}#xTop,#xMore,#xRes{display:contents}#app>.row{order:-1}#app[hidden]{display:none}section.fold>h2:first-child{cursor:pointer;margin:0;display:flex;justify-content:space-between}section.fold>h2:first-child::after{content:'▾';color:var(--mut)}section.fold.shut>h2:first-child::after{content:'▸'}section.fold:not(.shut)>h2:first-child{margin-bottom:8px}section.fold.shut>:not(h2:first-child){display:none!important}"),{id:"ocss"}));
 for(const s of app.querySelectorAll("section")){const h=s.querySelector("h2"),t=h?h.textContent:"",hero=s.classList.contains("hero"),m=hero?[0,"inicio",1]:oMap.find(x=>x[0].test(t))||[0,"inicio",20];
  s.style.order=m[2]||0;s.classList.toggle("off",m[1]!=xTab);
  if(m[3]&&h&&h===s.firstElementChild){s.classList.add("fold");s.classList.toggle("shut",!oOpen[t]);h.tabIndex=0;h.setAttribute("role","button");h.setAttribute("aria-expanded",!!oOpen[t]);
   h.onclick=()=>{oOpen[t]=!oOpen[t];s.classList.toggle("shut",!oOpen[t]);h.setAttribute("aria-expanded",oOpen[t])};h.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();h.click()}}}}}
const oNav=xNav;xNav=function(){oNav();oLayout();oSync()};
/* importar um plano a partir de um ficheiro, sem escrever no Supabase à mão */
(function(){const sec=$("photo").closest("section"),l=el("label","Ou importa um ficheiro de plano (.json)"),f=el("input"),msg=el("div",null,"mut");f.type="file";f.accept=".json,application/json";f.id="planfile";msg.setAttribute("role","status");l.append(f);$("read").after(l,msg);
 f.onchange=async()=>{if(!ready||!f.files[0])return;try{const d=JSON.parse(await f.files[0].text());if(!Array.isArray(d))throw 0;
   const key=x=>x.date+"|"+x.sport+"|"+(x.title||""),have=new Set(plan.map(key));
   const rows=d.filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.date)&&["swim","bike","run","strength","brick"].includes(x.sport)&&+x.minutes>0&&!have.has(key(x))).map(x=>({user_id:uid,date:x.date,sport:x.sport,minutes:+x.minutes,km:+x.km||null,title:String(x.title||"").slice(0,200),skip:!!x.skip,steps:Array.isArray(x.steps)?x.steps:null}));
   if(!rows.length){msg.textContent="Não há treinos novos neste ficheiro.";return}
   const saved=ok(await sb.from("plan").insert(rows).select());plan.push(...saved.map(x=>({...x,min:+x.minutes,km:+x.km||0})));msg.textContent=saved.length+" treinos importados.";render()}
  catch(e){msg.textContent="Não foi possível importar o ficheiro."}f.value=""}})();
/* sincroniza sozinha ao abrir, se a última vez foi há mais de 3 horas */
let oAuto="";
function oSync(){const k=gSaved;if(!ready||!k||oAuto===uid)return;oAuto=uid;
 if(!k.last_error&&(!k.last_sync||Date.now()-new Date(k.last_sync)>3*36e5))syncNow($("sync"))}
/* o estado da chave e os dados chegam por ordem incerta: tenta depois de cada um */
const oShow=gShow;gShow=function(s){oShow(s);oSync()};
/* cópia de segurança dos dados do próprio utilizador */
const oSave=(name,text,type)=>{const a=el("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
const oCell=v=>{let t=v==null?"":typeof v=="number"?String(v).replace(".",","):String(v);if(typeof v=="string"&&/^[=+\-@\t\r]/.test(t))t="'"+t;return'"'+t.replace(/"/g,'""')+'"'};
(function(){const s=el("section"),msg=el("p",null,"mut"),x=el("button","Treinos para Excel (.csv)"),j=el("button","Tudo (.json)"),row=el("div",null,"row");x.type=j.type="button";msg.setAttribute("role","status");
 s.append(el("h2","Cópia de segurança"),el("p","Os ficheiros têm dados de saúde: guarda-os num sítio só teu.","mut"));row.append(x,j);s.append(row,msg);$("app").append(s);
 const run=async fn=>{x.disabled=j.disabled=true;msg.textContent="A preparar…";try{await fn();msg.textContent="Ficheiro criado. Procura nas transferências."}catch(e){msg.textContent="Não foi possível criar a cópia. Tenta de novo."}x.disabled=j.disabled=false};
 x.onclick=()=>run(async()=>{const l=await all("activities"),cols=[["date","Data"],["sport","Modalidade"],["minutes","Minutos"],["km","Km"],["hr","FC média"],["max_hr","FC máxima"],["power","Potência"],["cadence","Cadência"],["note","Nota"]];
  oSave("treinos-"+iso(today())+".csv","\ufeff"+[cols.map(c=>oCell(c[1])),...l.map(a=>cols.map(([k])=>oCell(k=="sport"?NAMES[a[k]]||a[k]:a[k]!=null&&["minutes","km","power","cadence"].includes(k)?+a[k]:a[k])))].map(r=>r.join(";")).join("\r\n"),"text/csv;charset=utf-8")});
 j.onclick=()=>run(async()=>{const out={criado:new Date().toISOString()};for(const t of["activities","daily","plan"])out[t]=await all(t);
  for(const t of["races","results","settings","athlete","checkin"]){const r=await sb.from(t).select("*").eq("user_id",uid);if(r.error)throw r.error;out[t]=r.data}
  oSave("dashboard-atleta-"+iso(today())+".json",JSON.stringify(out,null,1),"application/json")})})();
