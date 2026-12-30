/* Arrumação dos ecrãs: em que separador fica cada bloco, por que ordem, e quais começam fechados. */
/* [título, separador, ordem, fechado] · separadores: inicio (Hoje), treino, prova, mais.
   "extra": só aparece em Mais depois de «Mostrar análises». Separador vazio: escondido por repetir outro bloco. */
const oMap=[
 [/^Escolhe uma palavra/,"inicio",0],[/^É a semana da prova/,"inicio",2],[/^Alertas$/,"inicio",2],[/^O teu painel/,"inicio",3],[/^Hoje: forte/,"inicio",4],[/^Treino de hoje/,"inicio",5],[/^Como te sentes/,"inicio",6,1],[/^Horas por semana/,"inicio",7],
 [/^Estado físico/,"inicio",8],[/^Carga de treino/,"inicio",9],[/^Forma e fadiga/,"inicio",10],[/^Onde foi/,"inicio",11],[/^Recuperação$/,"inicio",12],[/^Últimas sessões/,"inicio",13],[/^Evolução em 6/,"inicio",14],

 [/^A tua semana/,"treino",0],[/^Planeado/,"treino",1],[/^Próximo treino/,"treino",2],[/^Último treino/,"treino",3],[/^Previsão: para onde/,"treino",4],[/^Plano do/,"treino",5,1],[/^Propostas/,"treino",6,1],[/^(O foco desta|A época 2027 começa)/,"treino",7,1],[/^Época 2027$/,"treino",8,1],[/^Época 2027 semana/,"treino",9,1],[/^Atividades/,"treino",10,1],[/^Registar treino/,"treino",11,1],

 [/^Antes da próxima prova/,"prova",0],[/^Provas 2027/,"prova",2],[/^Semana da prova/,"prova",3,1],[/^Previsão de tempo/,"prova",4,1],[/^Alimentação na prova/,"prova",5,1],[/^Provas: os teus/,"prova",6,1],[/^Ler um resultado/,"prova",7,1],

 [/^Licença federativa/,"mais",0],[/^Ligação/,"mais",1],[/^O atleta/,"mais",2],[/^Objetivo/,"mais",3],[/^Que provas queres/,"mais",4,1],[/^O teu perfil/,"mais",5,1],[/^Instalar/,"mais",6],[/^Cópia de segurança/,"mais",7,1],[/^Conta e dados/,"mais",8,1],[/^Análises detalhadas/,"mais",9],

 [/^A tua forma/,"extra",10,1],[/^Prontidão/,"extra",11,1],[/^Evolução$/,"extra",12,1],[/^Resumo$/,"extra",13,1],[/^O que os dados/,"extra",14,1],[/^Recuperação face/,"extra",15,1],[/^Sono/,"extra",16,1],[/^Evolução na corrida/,"extra",17,1],[/^Ritmo com/,"extra",18,1],[/^Intensidade da/,"extra",19,1],[/^(Bicicleta:|Natação:)/,"extra",20,1],[/^Forma física e/,"extra",21,1],[/^Testes e zonas/,"extra",22,1],
 [/^Balanço/,"extra",25,1],[/^Todos os dias/,"extra",26,1],[/^Horas por mês/,"extra",27,1],[/^Records/,"extra",28,1],[/^O teu ano/,"extra",29,1],[/^Sapatilhas/,"extra",30,1],[/^Cadência/,"extra",31,1],[/^Galáxia/,"extra",32,1],[/^Evolução do peso/,"extra",33,1],[/^Provas: tempos/,"extra",34,1],[/^Resumo para/,"extra",35,1],
 [/^(Recuperação e forma|Últimas 8|Destaques)/,""]];
let oAll=false;
const oOpen={};
function oToday(top){const s=el("section");s.append(el("h2","Treino de hoje"));top.append(s);
 if(!plan.length){s.append(el("p","Ainda não há plano carregado.","mut"));const b=el("button","Carregar o plano");b.type="button";b.onclick=()=>{oOpen["Plano do treinador"]=true;xTab="treino";xNav();$("photo").closest("section").scrollIntoView()};s.append(b);return}
 const l=plan.filter(x=>x.date==iso(today())&&!x.skip);if(!l.length)s.append(el("p","Sem treino no plano para hoje.","mut"));
 for(const x of l){s.append(el("div",x.title||NAMES[x.sport]||x.sport,"big"),el("div",[NAMES[x.sport],planTxt(x),!planM(x)&&x.km&&xN(x.km,1)+" km"].filter(Boolean).join(" · "),"mut"));const c=check(x);c.flags.forEach(t=>s.append(el("div","⚠ "+t)));if(c.adjusted)s.append(el("div","Sugestão: "+c.adjusted,"mut"))}}
function oLayout(){const app=$("app");
 if(!$("ocss"))document.head.append(Object.assign(el("style","#app{display:flex;flex-direction:column}#xTop,#xMore,#xRes{display:contents}#app>.row{order:-1}#app[hidden]{display:none}section.fold>h2:first-child{cursor:pointer;margin:0;display:flex;justify-content:space-between}section.fold>h2:first-child::after{content:'▾';color:var(--mut)}section.fold.shut>h2:first-child::after{content:'▸'}section.fold:not(.shut)>h2:first-child{margin-bottom:8px}section.fold.shut>:not(h2:first-child){display:none!important}"),{id:"ocss"}));
 for(const s of app.querySelectorAll("section")){const h=s.querySelector("h2"),t=h?h.textContent:"",hero=s.classList.contains("hero"),m=hero?[0,"inicio",1]:oMap.find(x=>x[0].test(t))||[0,"extra",40];
  s.style.order=m[2]||0;s.classList.toggle("off",m[1]=="extra"?!(oAll&&xTab=="mais"):m[1]!=xTab);
  if(m[3]&&h&&h===s.firstElementChild){s.classList.add("fold");s.classList.toggle("shut",!oOpen[t]);h.tabIndex=0;h.setAttribute("role","button");h.setAttribute("aria-expanded",!!oOpen[t]);
   h.onclick=()=>{oOpen[t]=!oOpen[t];s.classList.toggle("shut",!oOpen[t]);h.setAttribute("aria-expanded",oOpen[t])};h.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();h.click()}}}}}
const oNav=xNav;xNav=function(){oNav();oLayout();oSync()};
/* os gráficos e comparações ficam guardados atrás de um botão, para não encher os ecrãs */
(function(){const sec=el("section",null,"wide"),b=el("button","Mostrar análises");b.type="button";b.setAttribute("aria-expanded",false);
 sec.append(el("h2","Análises detalhadas"),el("p","Gráficos, recordes e comparações. Nada foi apagado.","mut"),b);$("app").append(sec);
 b.onclick=()=>{oAll=!oAll;b.textContent=oAll?"Esconder análises":"Mostrar análises";b.setAttribute("aria-expanded",oAll);xNav()}})();
/* importar um plano a partir de um ficheiro, sem escrever no Supabase à mão */
(function(){const sec=$("photo").closest("section"),l=el("label","Ou importa um ficheiro de plano (.json)"),f=el("input"),msg=el("div",null,"mut");f.type="file";f.accept=".json,application/json";f.id="planfile";msg.setAttribute("role","status");l.append(f);$("read").after(l,msg);
 f.onchange=async()=>{if(!ready||!f.files[0])return;try{const d=JSON.parse(await f.files[0].text());if(!Array.isArray(d))throw 0;
   const key=x=>x.date+"|"+x.sport+"|"+(x.title||""),have=new Set(plan.map(key));
   const rows=d.filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.date)&&["swim","bike","run","strength","brick"].includes(x.sport)&&(+x.minutes>0||x.sport=="swim"&&+x.km>0)&&!have.has(key(x))).map(x=>({user_id:uid,date:x.date,sport:x.sport,minutes:+x.minutes||estMin(+x.km*1000),km:+x.km||null,title:String(x.title||"").slice(0,200),skip:!!x.skip,steps:Array.isArray(x.steps)?x.steps:null}));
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
