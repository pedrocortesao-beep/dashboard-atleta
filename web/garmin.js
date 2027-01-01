/* Cada utilizador grava a sua chave do Garmin; a página nunca a volta a ler. */
const gq=t=>new Date(t).toLocaleString("pt-PT",{dateStyle:"short",timeStyle:"short"});
async function garmin(){const out=$("gst");try{const s=ok(await sb.rpc("garmin_status"))[0];
 out.textContent=!s?"Ainda não há chave guardada.":s.last_error?"A última sincronização falhou ("+s.last_error+"). Confirma se a chave não expirou.":s.last_sync?"Ligado. Última sincronização: "+gq(s.last_sync)+".":"Chave guardada a "+gq(s.saved_at)+". Os dados chegam na próxima sincronização (duas vezes por dia)."; gShow(s)}
 catch(e){out.textContent="Não foi possível verificar a ligação."}}
/* com chave guardada mostra só asteriscos: a chave em si nunca volta à página */
let gSaved=null,gEdit=false,gState=false;
/* sem chave, ou com a última sincronização falhada: a ligação tem de estar à vista */
const gAlert=()=>gState&&(!gSaved||!!gSaved.last_error);
function gShow(s){gSaved=s||null;const have=!!gSaved&&!gEdit,form=$("gf");let box=$("gsaved");
 if(!box){box=el("div");box.id="gsaved";const i=el("input");i.value="••••••••••••••••";i.readOnly=true;i.setAttribute("aria-label","Chave do Garmin guardada");
  const row=el("p",null,"row"),full=el("button","Trazer o histórico (2 anos)"),sw=el("button","Substituir chave"),del=el("button","Remover chave");for(const b of[full,sw,del])b.type="button";
  full.onclick=()=>{syncNow(full,true);$("syncmsg").scrollIntoView({block:"center"})};sw.onclick=()=>{gEdit=true;gShow(gSaved);$("gk").focus()};del.onclick=()=>{if(confirm("Remover a chave do Garmin?"))setKey("")};
  row.append(full,sw,del);box.append(el("div","✓ Chave guardada. Não precisas de a voltar a escrever.","mut"),i,row);form.before(box)}
 box.hidden=!have;form.hidden=have;$("gdel").hidden=!gSaved;gState=true;oLayout()}
async function setKey(k){try{ok(await sb.rpc("set_garmin_key",{k}));$("gk").value="";gEdit=false;await garmin();$("gst").scrollIntoView({block:"center"})}catch(e){$("gst").textContent="Não foi possível guardar. Tenta de novo."}}
$("gf").onsubmit=e=>{e.preventDefault();setKey($("gk").value)};
$("gdel").onclick=()=>setKey("");
