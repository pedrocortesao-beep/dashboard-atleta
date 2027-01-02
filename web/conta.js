/* Conta: recuperar e mudar a palavra-passe, e apagar os próprios dados. */
(function(){const login=$("login"),forgot=el("button","Esqueci a palavra-passe"),msg=el("p",null,"mut");forgot.type="button";msg.setAttribute("role","status");login.append(forgot,msg);
 forgot.onclick=async()=>{const email=$("em").value.trim();if(!email){msg.textContent="Escreve primeiro o teu email.";return}forgot.disabled=true;
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});forgot.disabled=false;
  msg.textContent=error?authWhy(error)||"Não foi possível enviar. Espera uns minutos e tenta de novo.":"Se o email tiver conta, vais receber uma ligação para escolher outra palavra-passe."};
 function passForm(box,done){const l=el("label","Palavra-passe nova (pelo menos 8 caracteres)"),i=el("input"),b=el("button","Guardar palavra-passe"),m=el("p",null,"mut");i.type="password";i.autocomplete="new-password";b.type="button";m.setAttribute("role","status");l.append(i);box.append(l,el("p"),b,m);
  b.onclick=async()=>{if(i.value.length<8){m.textContent="Usa pelo menos 8 caracteres.";return}b.disabled=true;const {error}=await sb.auth.updateUser({password:i.value});b.disabled=false;
   m.textContent=error?"Não foi possível guardar. Tenta outra palavra-passe ou entra de novo.":"Palavra-passe alterada.";if(!error){i.value="";done&&done()}}}
 /* quem chega pela ligação do email escolhe logo a nova palavra-passe */
 let shown=false;function recovery(){if(shown)return;shown=true;const s=el("section");s.id="recovery";s.append(el("h2","Escolhe uma palavra-passe nova"));passForm(s,()=>{history.replaceState(null,"",location.pathname);setTimeout(()=>s.remove(),2000)});$("status").after(s)}
 if(RECOVERY)recovery();sb.auth.onAuthStateChange?.(e=>{if(e=="PASSWORD_RECOVERY")recovery()});
 const s=el("section");s.append(el("h2","Conta e dados"),$("outp"));passForm(s);
 const h=el("h2","Apagar os meus dados");h.style.marginTop="14px";const l=el("label","Escreve APAGAR para confirmar"),c=el("input"),b=el("button","Apagar tudo"),m=el("p",null,"mut");b.type="button";m.setAttribute("role","status");l.append(c);
 s.append(h,el("p","Apaga treinos, sono, plano, provas, resultados, registos diários, sugestões, perfil e a chave do Garmin. Não há volta atrás: faz primeiro a cópia de segurança. A conta de acesso (email) continua a existir; para a eliminar, pede ao administrador.","mut"),l,el("p"),b,m);$("app").append(s);
 b.onclick=async()=>{if(c.value.trim()!="APAGAR"){m.textContent="Escreve APAGAR em maiúsculas.";return}b.disabled=true;m.textContent="A apagar…";const who=uid;
  try{ok(await sb.rpc("set_garmin_key",{k:""}));for(const t of["activities","daily","plan","races","results","checkin","settings","athlete","ideas"])ok(await sb.from(t).delete().eq("user_id",who));
   try{for(const k of Object.keys(localStorage))if(k.includes(who)&&!k.startsWith("sb-"))localStorage.removeItem(k)}catch(e){}
   await sb.auth.signOut({scope:"local"});location.reload()}
  catch(e){b.disabled=false;m.textContent="Não foi possível apagar tudo. Verifica a ligação e tenta de novo."}}})();
