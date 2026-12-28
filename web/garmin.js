/* Cada utilizador grava a sua chave do Garmin; a página nunca a volta a ler. */
const gq=t=>new Date(t).toLocaleString("pt-PT",{dateStyle:"short",timeStyle:"short"});
async function garmin(){const out=$("gst");try{const s=ok(await sb.rpc("garmin_status"))[0];
 out.textContent=!s?"Ainda não há chave guardada.":s.last_error?"A última sincronização falhou ("+s.last_error+"). Confirma se a chave não expirou.":s.last_sync?"Ligado. Última sincronização: "+gq(s.last_sync)+".":"Chave guardada a "+gq(s.saved_at)+". Os dados chegam na próxima sincronização (duas vezes por dia)."}
 catch(e){out.textContent="Não foi possível verificar a ligação."}}
async function setKey(k){try{ok(await sb.rpc("set_garmin_key",{k}));$("gk").value="";await garmin()}catch(e){$("gst").textContent="Não foi possível guardar. Tenta de novo."}}
$("gf").onsubmit=e=>{e.preventDefault();setKey($("gk").value)};
$("gdel").onclick=()=>setKey("");
