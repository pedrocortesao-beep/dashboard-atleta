/* Semana da prova: material, tarefas e horários. O que marcas fica guardado neste aparelho. */
const wKey=id=>"semana:"+uid+":"+id;
function wRead(id){try{const v=JSON.parse(localStorage.getItem(wKey(id)));if(v&&typeof v=="object")return{done:v.done||{},mine:v.mine||[],start:v.start||""}}catch(e){}return{done:{},mine:[],start:""}}
let wMem={};
const wGet=id=>wMem[wKey(id)]||(wMem[wKey(id)]=wRead(id));
function wPut(id){try{localStorage.setItem(wKey(id),JSON.stringify(wMem[wKey(id)]))}catch(e){}}
function wLists(r){const t=(r[2]+" "+(r[3]||"")).toLowerCase(),du=/duatlo/.test(t),aq=/aquatlo/.test(t),swim=!du,bike=!aq,cross=/cross|btt/.test(t),out=[];
 out.push(["Documentos",["Cartão de cidadão","Licença FTP ou seguro de um dia","Regulamento lido e inscrição confirmada"]]);
 if(swim)out.push(["Natação",["Fato de natação ou de triatlo","Óculos (e um par suplente)","Touca (a da prova, se derem)","Fato isotérmico, se a água o permitir"]]);
 if(bike)out.push([cross?"BTT":"Bicicleta",[cross?"BTT revista: travões, mudanças e pneus":"Bicicleta revista: travões, mudanças e pneus","Capacete","Sapatos de ciclismo (ou os de corrida)","Câmara de ar ou kit antifuro e bomba","Bidão cheio",...(cross?["Óculos e luvas"]:[])]]);
 out.push(["Corrida",[cross?"Sapatilhas de trail ou cross":"Sapatilhas de corrida","Porta-dorsal","Meias, se usares","Boné ou gorro"]]);
 out.push(["Geral",["Equipamento de prova","Relógio carregado","Géis ou barras e água","Toalha","Roupa quente e seca para depois","Saco para a roupa molhada"]]);
 return out}
const wTasks=[[7,"Revisão da bicicleta (para haver tempo de arranjar)"],[6,"Ler o regulamento: horários, percurso e zona de transição"],[4,"Ensaiar as transições e verificar o equipamento"],[2,"Carregar relógio e luzes; dormir bem"],[1,"Preparar o saco, pôr o dorsal no porta-dorsal e ver o tempo previsto"],[0,"Pequeno-almoço habitual, 2 a 3 h antes da partida; nada de novidades"]];
const wSteps=[[90,"Chegar e estacionar"],[75,"Levantar dorsal e chip"],[50,"Deixar o material na transição e ver entradas e saídas"],[30,"Aquecer"],[10,"Ir para a partida"]];
const wClock=(start,before)=>{const [h,m]=start.split(":").map(Number),t=((h*60+m-before)%1440+1440)%1440;return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")};
function wBox(label,key,st,id,count){const l=el("label"),c=el("input");c.type="checkbox";c.checked=!!st.done[key];c.style.cssText="width:auto;margin-right:8px";
 l.style.cssText="padding:6px 0;font-size:15px;color:var(--ink)";c.onchange=()=>{if(c.checked)st.done[key]=1;else delete st.done[key];wPut(id);count()};l.append(c,label);return l}
function wRace(box){const r=aNext();if(!r)return;const n=Math.round((day(r[1])-today())/DAY),id=r[0],st=wGet(id);
 const s=xSec(box,n<=7?"É a semana da prova":"Semana da prova");s.append(el("div",r[2]+" · "+(n==0?"é hoje":n==1?"é amanhã":"faltam "+n+" dias"),"mut"));
 s.append(...wFacts(r));const sum_=el("div",null,"big");s.append(sum_);const keys=[];const count=()=>{const k=keys.filter(x=>st.done[x]).length;sum_.textContent=k+" de "+keys.length+" prontos"};
 const group=(title,items,open)=>{const d=el("details");d.open=open;d.style.cssText="border-top:1px solid var(--line);padding:8px 0";d.append(el("summary",title));for(const [key,node] of items){keys.push(key);d.append(node)}s.append(d);return d};
 group("Tarefas por dia",wTasks.map(([b,t])=>{const when=new Date(day(r[1]));when.setDate(when.getDate()-b);return["t"+b,wBox(xDm(when)+" · "+t,"t"+b,st,id,count)]}),n<=7);
 for(const [title,list] of wLists(r))group(title,list.map(x=>[title+":"+x,wBox(x,title+":"+x,st,id,count)]),false);
 const own=group("Os teus itens",st.mine.map(x=>["m:"+x,wBox(x,"m:"+x,st,id,count)]),false);
 const inp=el("input");inp.maxLength=80;inp.placeholder="Acrescentar item";const add=el("button","Juntar");add.onclick=()=>{const v=inp.value.trim();if(!v||st.mine.includes(v))return;st.mine.push(v);wPut(id);extras()};
 const row=el("div",null,"row");inp.style.cssText="flex:1;width:auto";row.append(inp,add);own.append(row);
 const h=el("h2","Horário no dia");h.style.marginTop="12px";const time=el("input");time.type="time";time.value=st.start;const list=el("div");
 const draw=()=>{list.textContent="";if(!/^\d\d:\d\d$/.test(st.start)){list.append(el("p","Indica a hora de partida do teu escalão, que vem no regulamento ou no programa.","mut"));return}
  for(const [b,t] of[...wSteps,[0,"Partida"]]){const x=el("div",null,"race");x.append(el("span",t),el("b",wClock(st.start,b)));list.append(x)}
  list.append(el("p","Margens sugeridas. Os horários de dorsais e de fecho da transição do regulamento mandam.","mut"))};
 time.onchange=()=>{st.start=time.value;wPut(id);draw()};const lb=el("label","Hora de partida");lb.append(time);s.append(h,lb,list);draw();count()}
/* Por prova: escalão, última participação e provas jovens perto. */
/* Só as provas jovens de 2027 confirmadas nos calendários da FTP a 28/12/2026. A lista está incompleta. */
const wYouth=[["2027-01-17","Campeonato Litoral e Interior Centro Jovem (Abrantes)"],["2027-01-23","Campeonato Lisboa e Alto Alentejo Jovem (Amora)"],["2027-02-27","Campeonato Nacional Jovem, Cadetes e Juniores de Duatlo (Grândola)"]];
function wAge(year){const b=pAth&&pAth.g&&pAth.g.birth_date;if(b)return{age:year-+b.slice(0,4),est:false};const a=+profile.age;return a?{age:a+year-today().getFullYear(),est:true}:null}
/* grupos de idade de 5 anos, pela idade a 31 de dezembro do ano da prova */
function wGroup(r){const y=+r[1].slice(0,4),a=wAge(y);if(!a||a.age<20)return"";const lo=a.age-a.age%5,note=a.est?"estimado pela idade do perfil":a.age+" anos a 31/12/"+y;return"Escalão "+lo+"-"+(lo+4)+" ("+note+")"}
const wNorm=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
/* mesma prova: mesma modalidade, mesmo tipo (cross ou não) e o mesmo local ou nome, sem olhar ao número da edição */
function wSame(r,name){const a=wNorm(r[2]),b=wNorm(name),kind=t=>(t.match(/duatlo|triatlo|aquatlo/)||[""])[0];
 if(kind(a)!=kind(b)||/cross/.test(a)!=/cross/.test(b))return false;
 const bare=t=>t.replace(/\([^)]*\)/g,"").replace(/\b[ivxl]+\b/g,"").replace(/\b(duatlo|triatlo|aquatlo|cross|de|do|da|dos|das|cidade)\b/g,"").replace(/[^a-z0-9]+/g," ").trim();
 const place=r[4]&&r[3]?wNorm(r[3].split(" · ")[0]):"",keys=[bare(a),/sprint|campeonato|definir|media|classica|bmx|btt|distancias/.test(place)?"":place].filter(k=>k.length>3);
 return keys.some(k=>b.includes(k))}
function wLast(r){const l=xResults().filter(x=>x.date<iso(today())&&wSame(r,x.name)).sort((a,b)=>b.date.localeCompare(a.date))[0];
 return l?"Última vez: "+day(l.date).toLocaleDateString("pt-PT")+" · "+l.time+(l.position?" · "+l.position:""):"Sem resultado teu registado (junta em «Provas: os teus resultados»)"}
function wNear(r){if(r[1].slice(0,4)!="2027")return"";const d=day(r[1]),l=wYouth.map(([date,n])=>({n,k:Math.round((day(date)-d)/DAY)})).filter(x=>Math.abs(x.k)<=1);
 return l.length?l.map(x=>"Prova jovem "+(x.k==0?"no mesmo dia":x.k<0?"no dia anterior":"no dia seguinte")+": "+x.n).join(" · "):"Sem prova jovem confirmada na véspera, no dia ou no dia seguinte"}
/* tempos da edição de 2026 (fontes em «Provas: tempos de anos anteriores») */
const wPrev={f1:"2026: vencedor 1:14:22 · vencedora 1:34:46",f2:"2026: vencedor 55:08",f3:"2026: vencedor 55:15 · vencedora 1:05:17",f4:"2026: vencedor 55:02 · vencedora 1:02:50"};
const wFacts=r=>[wGroup(r),wPrev[r[0]],wLast(r),wNear(r)].filter(Boolean).map(t=>el("div",t,"mut"));
