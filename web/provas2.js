/* Provas do perfil, tempos de anos anteriores e o resumo simples da forma. */
(function(){
 /* 1. que calendários cada atleta quer ver: nacional e/ou regionais */
 const lk=()=>"zonas:"+uid,all_=Object.keys(ZONES);let pref=null,prefFor=null,touched=false;
 function zones(){if(prefFor!==uid){prefFor=uid;touched=false;pref=null;try{pref=JSON.parse(localStorage.getItem(lk()))}catch(e){}}
  const db=pAth&&pAth.m&&pAth.m.race_zones;if(!touched&&Array.isArray(db))pref=db;return Array.isArray(pref)&&pref.length?pref:all_}
 const sec=el("section"),box=el("div");sec.append(el("h2","Que provas queres ver"),box);$("app").append(sec);
 function prefs(){box.textContent="";const sel=zones(),msg=el("p",null,"mut");msg.setAttribute("role","status");
  for(const [k,n] of Object.entries(ZONES)){const l=el("label"),c=el("input");c.type="checkbox";c.style.cssText="width:auto;margin-right:8px";c.checked=sel.includes(k);l.style.cssText="padding:6px 0;font-size:15px;color:var(--ink)";l.append(c,k=="nac"||k=="outras"?n:"Regional "+n);box.append(l);
   c.onchange=async()=>{const now=c.checked?[...zones(),k]:zones().filter(x=>x!=k);if(!now.length){c.checked=true;msg.textContent="Deixa pelo menos um calendário.";return}
    pref=[...new Set(now)];touched=true;try{localStorage.setItem(lk(),JSON.stringify(pref))}catch(e){}raceList();
    const {error}=await sb.from("settings").upsert({user_id:uid,race_zones:pref});msg.textContent=error?"Guardado só neste telemóvel.":"Guardado."}}
  box.append(msg)}
 raceMine=zones;
 /* 3. a forma em palavras */
 const fs=el("section"),fb=el("div");fs.append(el("h2","A tua forma, em resumo"),fb);$("app").append(fs);
 function summary(){fb.textContent="";const {out,first}=xSeries();if(first<28){fb.append(el("p","São precisas pelo menos 4 semanas de treinos.","mut"));return}
  const a=out.at(-1),b=out.at(-29)||out[0],ch=b.ctl>0?100*(a.ctl/b.ctl-1):0,tsb=a.ctl-a.atl;
  const line=(title,word,color,why)=>{const d=el("div");d.style.cssText="padding:8px 0;border-bottom:1px solid var(--line)";const w=el("div",word,"big");w.style.color=color;d.append(el("div",title,"mut"),w,el("div",why,"mut"));fb.append(d)},G="#3ecf8e",R="#ff6b6b",N="var(--ink)";
  line("Condição física (últimas 4 semanas)",ch>=5?"▲ A subir":ch<=-5?"▼ A descer":"● Estável",ch>=5?G:ch<=-5?R:N,ch>=5?"Estás a aguentar mais treino do que há um mês.":ch<=-5?"Treinaste menos do que antes.":"Manténs o nível de há um mês.");
  line("Cansaço",tsb>5?"Fresco":tsb>-15?"Normal":"Muito cansado",tsb>5?G:tsb>-15?N:R,tsb>5?"Bom momento para um treino forte ou uma prova.":tsb>-15?"Cansaço próprio de quem anda a treinar.":"Alivia uns dias.");
  const h=aBase("hrv"),r=aBase("rhr");if(h||r){const bad=(h&&h.now<h.lo)||(r&&r.now>r.m+3);line("Recuperação (7 dias)",bad?"Abaixo do normal":"Normal",bad?R:G,"Com base na VRC e na frequência cardíaca em repouso.")}}
 const prev=oToday;oToday=function(top){prev(top);prefs();summary()}})();
