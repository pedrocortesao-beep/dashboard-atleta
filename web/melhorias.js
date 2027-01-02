/* Melhorias: sugestões de quem usa a app e o que já mudou. Abre pelo botão do topo, sem ocupar um separador.
   Cada um vê as suas sugestões; o administrador vê todas e marca as feitas. */
(function(){
 /* acrescentar uma linha no topo em cada publicação com novidades visíveis */
 const NEWS=[["02/01/2027","Apple Watch: importar os treinos com a exportação da app Saúde (Mais → Outras plataformas)."],
  ["02/01/2027","O mês em curso aparece logo que há treinos, com opção de ver o anterior."],
  ["02/01/2027","Ecrã de melhorias. Já se pode criar conta; o email aparece no perfil."],
  ["01/01/2027","Zonas de natação e bicicleta, balanço depois da prova e meteorologia da prova."],
  ["01/01/2027","Perfil arrumado e alertas corrigidos."],
  ["31/12/2026","Comparação com o mês e o ano anteriores; importação de outras plataformas."],
  ["30/12/2026","Menos separadores, painel com gráficos e previsão da prova no Hoje."],
  ["29/12/2026","Época 2027, resultados, alertas e versão para computador."]];
 const app=$("app"),s=el("section"),n=el("section"),back=el("button","‹ Voltar"),label=el("label","O que gostavas de ter, ou o que não funciona?"),text=el("textarea"),
  send=el("button","Enviar"),msg=el("p",null,"mut"),list=el("div"),copy=el("button","Copiar as que faltam"),open=el("button","💡 Melhorias");
 for(const b of[back,send,copy,open])b.type="button";
 text.id="idea";text.rows=3;text.maxLength=1000;label.append(text);back.style.marginBottom="10px";label.style.display="block";send.style.marginTop="8px";
 text.style.cssText="width:100%;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px;font:inherit";msg.setAttribute("role","status");copy.hidden=true;open.style.marginLeft="auto";
 s.append(el("h2","Sugerir uma melhoria"),back,label,send,msg,list,copy);
 n.append(el("h2","Novidades"));for(const[d,t]of NEWS){const p=el("p");p.append(el("span",d+" ","mut"),t);n.append(p)}
 app.append(s,n);$("sync").parentNode.append(open);
 let ideas=[],admin=false,from="inicio";
 const go=tab=>{xTab=tab;xNav();scrollTo(0,0)};
 open.onclick=()=>{if(xTab=="melhorias")return go(from);from=xTab;go("melhorias");load()};
 back.onclick=()=>go(from);
 async function load(){if(!ideas.length)list.textContent="A carregar…";
  try{const[r,a]=await Promise.all([sb.from("ideas").select("*").order("created_at",{ascending:false}).limit(200),sb.rpc("is_admin")]);
   ideas=ok(r)||[];admin=a.data===true;draw()}
  catch(e){list.textContent="Não foi possível carregar as sugestões. Tenta daqui a pouco."}}
 async function change(q){try{ok(await q);await load()}catch(e){msg.textContent="Não foi possível guardar. Tenta de novo."}}
 function draw(){list.textContent="";copy.hidden=!(admin&&ideas.some(i=>!i.done));
  if(!ideas.length){list.append(el("p","Ainda não há sugestões.","mut"));return}
  for(const i of[...ideas].sort((a,b)=>a.done-b.done)){const box=el("div"),head=el("div"),row=el("div",null,"row"),tag=el("b",i.done?"✓ Feita":"● Por fazer");
   box.className="idea";box.style.cssText="border-top:1px solid var(--line);padding:8px 0";tag.style.color=i.done?"#22c55e":"#eab308";
   head.append(tag,el("span"," · "+new Date(i.created_at).toLocaleDateString("pt-PT",{day:"2-digit",month:"2-digit"})+(admin&&i.user_id!==uid?" · de outro utilizador":""),"mut"));
   if(admin){const b=el("button",i.done?"Reabrir":"Marcar como feita");b.type="button";b.onclick=()=>change(sb.from("ideas").update({done:!i.done}).eq("id",i.id));row.append(b)}
   const del=el("button","Apagar");del.type="button";del.onclick=()=>{if(confirm("Apagar esta sugestão?"))change(sb.from("ideas").delete().eq("id",i.id))};row.append(del);
   const body=el("div",i.body);body.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 6px";box.append(head,body,row);list.append(box)}}
 send.onclick=async()=>{const body=text.value.trim();if(!body){msg.textContent="Escreve primeiro a sugestão.";return}send.disabled=true;
  try{ok(await sb.from("ideas").insert({body}));text.value="";msg.textContent="Obrigado, ficou guardada.";await load()}catch(e){msg.textContent="Não foi possível enviar. Tenta de novo."}send.disabled=false};
 copy.onclick=async()=>{const t="Melhorias por fazer na app:\n"+ideas.filter(i=>!i.done).map(i=>"- "+i.body).join("\n");
  try{await navigator.clipboard.writeText(t);msg.textContent="Copiado. Cola na conversa com o Claude."}catch(e){text.value=t;msg.textContent="Copia o texto da caixa."}};
})();
