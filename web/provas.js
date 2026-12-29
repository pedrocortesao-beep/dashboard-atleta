/* Provas de 2027 para adultos, copiadas dos calendários da Federação de Triatlo de Portugal a 28/12/2026:
   Calendário Nacional rev01 (4/12/2026), Guia Nacional rev06 e guias regionais rev02 (22/12/2026). São todos provisórios.
   Ficam de fora as provas só para jovens, paratriatlo e elites. Formato: [id, data, nome, informação, zona]. Não mudar os ids: as escolhas guardam-se por id. */
const ZONES={nac:"Nacional",centro:"Centro",lisboa:"Lisboa e Alto Alentejo",norte:"Norte",sul:"Algarve e Baixo Alentejo",outras:"Outras"};
const BASE=[
["f1","2027-01-17","XVII Duatlo Cross João Campos","Abrantes · Sprint · 10:00 · Nacional de Clubes Cross e Prova Aberta","nac"],
["f2","2027-01-30","XIX Duatlo de Arronches","Arronches · Sprint · 15:00 · Nacional de Clubes e Prova Aberta","nac"],
["f3","2027-02-14","VI Triatlo de Santo André","Santo André · Sprint · 10:30 · Taça de Portugal","nac"],
["f4","2027-02-28","XXXI Duatlo de Grândola","Grândola · Sprint 5+20+2,5 km · Nacional Individual e de Clubes (dia 27 é só para jovens)","nac"],
["n1","2027-03-13","Duatlo de Portimão","Autódromo do Algarve · Sprint · Nacional de Clubes","nac"],
["n2","2027-03-14","Triatlo de Albufeira","Albufeira · Super Sprint 300 m+8+2 km · Nacional Individual","nac"],
["n3","2027-03-27","Duatlo Cross do Azinhal","Castro Marim · Sprint 5+20+2,5 km · Nacional Individual e de Clubes Cross","nac"],
["n4","2027-04-11","Triatlo de Monte Gordo","Monte Gordo · Sprint · Taça de Portugal","nac"],
["n5","2027-04-18","Triatlo de Quarteira","Quarteira · Sprint · Taça de Portugal","nac"],
["f5","2027-04-25","V Triatlo de Moura","Moura · T100 2+80+18 km ou Prova Aberta 1+40+9 km · Nacional Individual T100","nac"],
["n6","2027-05-09","Triatlo de Oeiras","Oeiras · Sprint · Taça de Portugal","nac"],
["n7","2027-05-16","Duatlo Cross Raia Ibérica","Malhada Sorda · Sprint · Nacional de Clubes Cross","nac"],
["n8","2027-05-22","Triatlo de Serpa (sábado)","Serpa · Super Sprint · Taça de Portugal","nac"],
["n9","2027-05-23","Triatlo de Serpa (domingo)","Serpa · Sprint em contrarrelógio · Nacional de Clubes","nac"],
["f6","2027-05-30","I Triatlo de Penamacor","Penamacor · T100 2+80+18 km e Prova Aberta · Nacional de Clubes T100","nac"],
["n10","2027-06-05","Triatlo de Peniche","Peniche · Sprint · Nacional de Clubes","nac"],
["n11","2027-06-13","Triatlo de Coimbra","Coimbra · Standard 1,5+40+10 km · Nacional Individual","nac"],
["n12","2027-06-20","Triatlo de Soure","Soure · Super Sprint · Nacional de Estafetas Mistas","nac"],
["n13","2027-06-27","Triatlo de Coruche","Coruche · Super Sprint · Taça de Portugal","nac"],
["n14","2027-07-03","Aquatlo da Amora","Amora · Sprint 750 m+5 km · Nacional Individual e de Clubes","nac"],
["n15","2027-07-11","Triatlo Rios Ibéricos","Castelo de Paiva · Sprint · Taça de Portugal","nac"],
["f7","2027-07-18","XV Triatlo de Caminha","Caminha · T100 2+80+18 km e Prova Aberta · Nacional de Clubes T100","nac"],
["n16","2027-09-05","Nacional Individual de Triatlo Cross","Local por definir · 750 m+20+5 km","nac"],
["n17","2027-09-26","Triatlo de Alhandra","Alhandra · Super Sprint · Taça de Portugal","nac"],
["n18","2027-10-03","Triatlo de São Martinho do Porto","São Martinho do Porto · Sprint · Taça de Portugal","nac"],
["n19","2027-10-09","Triatlo de São Jacinto","São Jacinto · Standard · Nacional de Clubes","nac"],
["n20","2027-10-31","Triatlo de Sesimbra","Sesimbra · Super Sprint, estafetas · Nacional de Clubes","nac"],
["c1","2027-03-07","II Duatlo Cross de Salvaterra de Magos","BTT · Campeonato Regional","centro"],
["c2","2027-09-12","Triatlo de Ponte de Sor","Campeonato Regional","centro"],
["c3","2027-09-26","Duatlo de Ourém","Campeonato Regional","centro"],
["c4","2027-10-10","Triatlo de Montemor-o-Velho","Campeonato Regional","centro"],
["l1","2027-01-23","VI Duatlo da Amora","Campeonato Regional","lisboa"],
["l2","2027-06-10","IV Duatlo de Santo André","Campeonato Regional","lisboa"],
["l3","2027-09-11","II Triatlo Lagoa do Falcão","Campeonato Regional","lisboa"],
["l4","2027-10-10","Aquatlo de Colares","Campeonato Regional","lisboa"],
["t1","2027-03-07","Duatlo de Cerveira","Sprint · Campeonato Regional","norte"],
["t2","2027-03-21","Duatlo Cross de Famalicão","Sprint · Campeonato Regional","norte"],
["t3","2027-04-04","Folgosa Armamar Douro Triatlo","Média distância · Campeonato Regional","norte"],
["t4","2027-04-11","Duatlo Cross de Lousada","Sprint · Campeonato Regional","norte"],
["t5","2027-04-18","Duatlo de Penafiel","Sprint · Campeonato Regional","norte"],
["t6","2027-06-27","Triatlo de Vila Nova de Paiva","Sprint · Campeonato Regional","norte"],
["t7","2027-07-31","Aquatlo de Merelim São Paio","Sprint · Campeonato Regional","norte"],
["t8","2027-08-29","Triatlo de Moimenta da Beira","Standard · Campeonato Regional","norte"],
["t9","2027-09-26","Triatlo de Águeda","Sprint · Campeonato Regional","norte"],
["t10","2027-10-24","Duatlo Cross de Vizela","Sprint · Campeonato Regional","norte"],
["s1","2027-02-13","Aquatlo de Sines","Campeonato Regional","sul"],
["s2","2027-05-02","Duatlo de Ferreiras","Campeonato Regional","sul"],
["s3","2027-05-30","Triatlo de Altura","Campeonato Regional","sul"],
["s4","2027-07-04","Triatlo de Tavira","Campeonato Regional","sul"],
["s5","2027-10-09","Duatlo Cross de Salir","Campeonato Regional","sul"],
["s6","2027-11-07","Triatlo The Campus","Campeonato Regional","sul"],
["o1","2027-04-03","Ironman 70.3 Vilamoura","Média distância","outras"],
["o2","2027-07-18","Starman","Média distância","outras"],
["o3","2027-09-11","Triatlo de Lisboa (11–12 set)","Várias distâncias","outras"],
["o4","2027-09-19","Triatlo de Sines","Média distância","outras"],
["o5","2027-10-23","Ironman de Cascais","Média e longa distância","outras"]];
let raceZone="perfil",racePast=false,raceMine=null,raceShow=6; /* raceMine: calendários escolhidos no perfil */
function raceList(){const b=$("races");b.textContent="";const f=el("div",null,"row");f.style.margin="10px 0";
 for(const [k,n] of [["perfil","Calendário"],["minhas","Vou / Talvez"]]){const x=el("button",n,raceZone==k?"on":"");x.type="button";x.setAttribute("aria-pressed",raceZone==k);x.onclick=()=>{raceZone=k;raceShow=6;raceList()};f.append(x)}b.append(f);
 if(raceZone=="perfil")b.append(el("p","A mostrar: "+(raceMine?raceMine():Object.keys(ZONES)).map(k=>ZONES[k]).join(", ")+". Muda em Perfil → Que provas queres ver.","mut"));
 const left=r=>Math.round((day(r[1])-today())/DAY),mine=r=>choices[r[0]]=="vou"||choices[r[0]]=="talvez"||!r[4];
 const z=raceMine?raceMine():Object.keys(ZONES),l=races().filter(r=>raceZone=="todas"||(raceZone=="minhas"?mine(r):raceZone=="perfil"?mine(r)||z.includes(r[4]):r[4]==raceZone)),past=l.filter(r=>left(r)<0);let month="";
 const show=racePast?l:l.filter(r=>left(r)>=0);if(!show.length)b.append(el("p",raceZone=="minhas"?"Ainda não marcaste nenhuma prova. No Calendário, toca em Vou ou Talvez.":"Sem provas futuras nesta zona.","mut"));
 for(const r of show.slice(0,raceShow)){const m=day(r[1]).toLocaleDateString("pt-PT",{month:"long",year:"numeric"});if(m!=month){month=m;const h=el("h3",m[0].toUpperCase()+m.slice(1));h.style.cssText="font-size:14px;margin:16px 0 6px";b.append(h)}
  const row=el("div",null,"race"),info=el("div"),n=left(r);info.style.flex="1 1 210px";
  info.append(el("b",r[2]),el("div",day(r[1]).toLocaleDateString("pt-PT",{weekday:"short",day:"numeric",month:"short"})+" · "+(n>1?"faltam "+n+" dias":n==1?"é amanhã":n==0?"é hoje":"já passou")+(r[3]?" · "+r[3]:""),"mut"));const bt=el("div",null,"row");
  for(const [k,t] of [["vou","Vou"],["talvez","Talvez"],["nao","Não vou"]]){const x=el("button",t,choices[r[0]]==k?"on":"");x.type="button";x.setAttribute("aria-pressed",choices[r[0]]==k);x.onclick=()=>{if(!ready)return;choices[r[0]]==k?delete choices[r[0]]:choices[r[0]]=k;saveRace(r);render()};bt.append(x)}
  if(typeof wFacts=="function"){const d=el("details");d.append(el("summary","Detalhes"),...wFacts(r));info.append(d)}row.append(info,bt);b.append(row)}
 if(show.length>raceShow){const x=el("button","Ver mais provas ("+(show.length-raceShow)+")");x.type="button";x.style.marginTop="10px";x.onclick=()=>{raceShow+=10;raceList()};b.append(x)}
 if(past.length){const x=el("button",racePast?"Esconder provas passadas":"Ver provas passadas ("+past.length+")");x.type="button";x.style.marginTop="10px";x.onclick=()=>{racePast=!racePast;raceList()};b.append(x)}}
