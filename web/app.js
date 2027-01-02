/* Criar conta, instalar a aplicação, ficha do atleta e recordes. */
let pAth=null,pAll=null,pFor="",pSrc=null;

/* porque é que o registo ou o email falharam */
function authWhy(e){const t=(e.code||"")+" "+(e.message||"");
 if(/email_address_not_authorized|not authorized/i.test(t))return "O envio de emails ainda não está configurado para endereços novos. Avisa o administrador.";
 if(/already.?(registered|exists)/i.test(t))return "Esse email já tem conta. Usa Entrar.";
 if(/rate.?limit/i.test(t))return "Foram enviados demasiados emails. Tenta daqui a uma hora.";
 if(/signup_disabled|signups? (are )?(not allowed|disabled)/i.test(t))return "O registo está fechado. Pede ao administrador que te crie a conta.";
 if(/weak_password/i.test(t))return "Palavra-passe demasiado fraca. Usa uma mais comprida, com letras e números.";
 if(/email_address_invalid|validate email/i.test(t))return "Esse email não é válido.";
 return ""}

/* criar conta */
(()=>{const box=$("login"),b=el("button","Criar conta");b.type="button";
 const d=el("div"),ok_=el("input"),lb=el("label"),go=el("button","Confirmar registo"),msg=el("p",null,"mut");d.hidden=true;ok_.type="checkbox";ok_.style.width="auto";go.type="button";msg.setAttribute("role","status");
 lb.append(ok_," Aceito que os meus treinos e dados de saúde sejam guardados neste dashboard e que o administrador tenha acesso técnico a eles.");
 d.append(el("p","Escreve acima o teu email e uma palavra-passe com pelo menos 8 caracteres.","mut"),lb,go);box.append(b,d,msg);
 b.onclick=()=>{d.hidden=!d.hidden;$("pw").autocomplete=d.hidden?"current-password":"new-password"};
 go.onclick=async()=>{const email=$("em").value.trim(),password=$("pw").value;
  if(!email||password.length<8){msg.textContent="Indica o email e uma palavra-passe com 8 ou mais caracteres.";return}
  if(!ok_.checked){msg.textContent="Para criar a conta tens de aceitar.";return}
  go.disabled=true;const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});go.disabled=false;
  if(error){msg.textContent=authWhy(error)||"Não foi possível criar a conta"+(error.code?" ("+error.code+")":"")+". Tenta outra palavra-passe ou mais tarde.";return}
  if(data.session)session(data.session);else msg.textContent="Vê o teu email e carrega no link de confirmação. Depois entra aqui."}})();

/* instalar */
let pPrompt=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();pPrompt=e;if(ready)extras()});
addEventListener("appinstalled",()=>{pPrompt=null;if(ready)extras()});
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
function pInstall(box){if(matchMedia("(display-mode: standalone)").matches)return;const s=xSec(box,"Instalar a aplicação");
 if(pPrompt){const b=el("button","Instalar no telemóvel");b.onclick=async()=>{pPrompt.prompt();await pPrompt.userChoice;pPrompt=null;extras()};s.append(b)}
 else s.append(el("p","Android (Chrome): menu ⋮ → Adicionar ao ecrã principal. iPhone (Safari): Partilhar → Adicionar ao ecrã principal.","mut"))}

/* ficha do atleta */
function pLoad(){if(pFor===uid&&pSrc===acts)return;pFor=uid;pSrc=acts;const who=uid;pAth=null;pAll=null;
 Promise.all([sb.from("athlete").select("*").eq("user_id",who).maybeSingle().then(r=>r.data||{}),
  sb.from("settings").select("*").eq("user_id",who).maybeSingle().then(r=>r.data||{}),all("activities").catch(()=>[])]).then(([g,m,a])=>{if(who!==uid)return;
   pAth={g,m};pAll=a.map(x=>({date:x.date,sport:x.sport,min:+x.minutes,mov:+x.moving||0,km:+x.km||0,indoor:x.indoor,hr:x.hr||0}));
   if(g.birth_date){profile.age=Math.floor((today()-day(g.birth_date))/DAY/365.25);$("age").value=profile.age;$("age").parentNode.hidden=true}render()}).catch(()=>{pAth={g:{},m:{}};pAll=[]})}
function pAthlete(box){const s=xSec(box,"O atleta");if(!pAth){s.append(el("p","A carregar…","mut"));return}
 const {g,m}=pAth,name=m.name||g.full_name,weight=+m.weight||+g.weight_kg,grid=el("div",null,"kpis");
 s.append(el("div",name||"Sem nome","big"));
 if(umail)s.append(el("p",umail+" · email da conta, não se altera","mut"));
 const tile=(v,l,note)=>grid.append(xTile(v,l,note));
 const yr=today().getFullYear(),ag=wAge(yr);if(ag&&ag.age>=20){const lo=ag.age-ag.age%5;tile(lo+"-"+(lo+4),"escalão "+yr,ag.est?"pela idade do perfil":ag.age+" anos a 31/12")}
 tile(g.birth_date?profile.age+" anos":(profile.age||"–")+" anos","idade",g.birth_date?"do Garmin":"do perfil");
 if(weight)tile(xN(weight,1)+" kg","peso",m.weight?"indicado por ti":"do Garmin");
 if(g.fitness_age)tile(xN(+g.fitness_age)+" anos","idade fitness","do Garmin");
 if(g.height_cm)tile(xN(+g.height_cm)+" cm","altura");
 if(weight&&g.height_cm)tile(xN(weight/(g.height_cm/100)**2,1),"índice de massa corporal");
 s.append(grid);
 if(!g.updated_at)s.append(el("p","Os dados do Garmin (idade, peso, idade fitness) chegam na próxima sincronização.","mut"));
 const det=el("details");det.append(el("summary","Corrigir nome ou peso"));const f=el("div",null,"grid"),inp={};
 for(const [k,l,t,val] of[["name","Nome","text",m.name||""],["weight","Peso (kg)","number",m.weight||""]]){const lb=el("label",l),i=el("input");i.type=t;i.value=val;if(t=="number")i.step="0.1";else i.maxLength=80;inp[k]=i;lb.append(i);f.append(lb)}
 const b=el("button","Guardar"),msg=el("span",null,"mut");b.onclick=async()=>{const v={user_id:uid,name:inp.name.value.trim()||null,weight:+inp.weight.value||null};
  const {error}=await sb.from("settings").upsert(v);if(error){msg.textContent=" Não foi possível guardar.";return}pAth={g,m:{...m,...v}};extras()};
 det.append(f,el("p"),b,msg);s.append(det)}

/* recordes, calculados a partir dos treinos sincronizados */
function pRecords(box){const s=xSec(box,"Records");if(!pAll){s.append(el("p","A carregar…","mut"));return}
 const d=pAll.filter(a=>a.min>0);if(!d.length){s.append(el("p","Ainda não há treinos.","mut"));return}
 const best=(f,score)=>d.filter(f).sort((a,b)=>score(b)-score(a))[0],rows=[];
 const add=(label,a,val)=>{if(a)rows.push([label,val(a),day(a.date).toLocaleDateString("pt-PT")])};
 for(const [k,label] of[["run","Corrida mais longa"],["bike","Volta mais longa"],["swim","Nado mais longo"]])add(label,best(a=>a.sport==k&&a.km>0,a=>a.km),a=>xN(a.km,k=="swim"?2:1)+" km");
 add("Treino mais demorado",best(()=>true,a=>a.min),a=>dur(a.min));
 for(const [km,label] of[[5,"Ritmo em corridas de 5 km ou mais"],[10,"Ritmo em corridas de 10 km ou mais"],[21,"Ritmo em corridas de 21 km ou mais"]])add(label,best(a=>a.sport=="run"&&!a.indoor&&a.km>=km,a=>a.km/a.min),a=>pace("run",a.min,a.km));
 add("Velocidade em voltas de 20 km ou mais",best(a=>a.sport=="bike"&&!a.indoor&&a.km>=20,a=>a.km/a.min),a=>pace("bike",a.min,a.km));
 add("Ritmo em nados de 750 m ou mais",best(a=>a.sport=="swim"&&a.km>=.75,a=>a.km/(a.mov||a.min)),a=>pace("swim",a.mov||a.min,a.km));
 for(const [l,v,when] of rows){const r=el("div",null,"race"),i=el("div");i.append(el("div",l),el("div",when,"mut"));r.append(i,el("div",v,"big"));s.append(r)}
 s.append(el("p","Desde "+day(d[0].date).toLocaleDateString("pt-PT")+". Os ritmos são a média do treino inteiro, não o melhor parcial.","mut"))}
function appSections(top){pLoad();pAthlete(top);pRecords(top);pInstall(top);meSections(top)}
