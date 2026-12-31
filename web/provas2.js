/* Provas do perfil: que calendários cada atleta quer ver. */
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
 const prev=oToday;oToday=function(top){prev(top);prefs()}})();
