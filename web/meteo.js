/* Previsão do tempo para a próxima prova. Dados da Open-Meteo (gratuito, sem chave): só sai daqui o nome da localidade. */
(function(){
 const sec=el("section"),box=el("div");sec.append(el("h2","Meteorologia da prova"),box);$("app").append(sec);
 const ALIAS={"Autódromo do Algarve":"Portimão","Santo André":"Vila Nova de Santo André"},cache={},key=r=>"local:"+uid+":"+r[0];
 function placeOf(r){try{const s=localStorage.getItem(key(r));if(s)return s}catch(e){}
  const p=String(r[3]||"").split(" · ")[0].trim();if(p&&!/^(btt|campeonato|local por definir|média|sprint|super sprint|standard|várias)/i.test(p))return ALIAS[p]||p;
  const m=String(r[2]).match(/(?:triatlo|duatlo|aquatlo)(?: cross)?(?: longo| sprint)? (?:de |do |da |dos |das )(.+?)(?: \(.*\))?$/i);return m?ALIAS[m[1]]||m[1]:""}
 const json=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
 async function get(place,date){const g=await json("https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&countryCode=PT&name="+encodeURIComponent(place)),loc=g.results&&g.results[0];if(!loc)return{none:true};
  return{loc,f:await json("https://api.open-meteo.com/v1/forecast?latitude="+loc.latitude+"&longitude="+loc.longitude+"&timezone=Europe%2FLisbon&start_date="+date+"&end_date="+date+
   "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max&hourly=temperature_2m,apparent_temperature,precipitation_probability,wind_speed_10m")}}
 function show(out,res,r,n){out.textContent="";if(res.none){out.append(el("p","Não encontrei esta localidade. Corrige o nome em baixo.","mut"));return}
  const d=res.f.daily,v=k=>d&&d[k]?d[k][0]:null,max=v("temperature_2m_max"),min=v("temperature_2m_min"),rain=v("precipitation_probability_max"),wind=v("wind_speed_10m_max"),gust=v("wind_gusts_10m_max");
  if(max==null){out.append(el("p","Ainda não há previsão para esse dia.","mut"));return}
  const g=el("div",null,"kpis");g.append(xTile(xN(min)+"–"+xN(max)+" °C","temperatura"),xTile(rain==null?"–":xN(rain)+"%","chuva"),xTile(xN(wind)+" km/h","vento",gust==null?"":"rajadas "+xN(gust)));out.append(g);
  const start=wGet(r[0]).start||(String(r[3]||"").match(/\b\d{1,2}:\d\d\b/)||[])[0],h=res.f.hourly;let cold=min;
  if(start&&h&&h.time){const i=h.time.indexOf(r[1]+"T"+start.split(":")[0].padStart(2,"0")+":00");if(i>=0){cold=h.apparent_temperature[i];out.append(el("p","À hora da partida ("+start+"): "+xN(h.temperature_2m[i])+" °C, sensação de "+xN(h.apparent_temperature[i])+" °C, vento "+xN(h.wind_speed_10m[i])+" km/h, chuva "+xN(h.precipitation_probability[i]||0)+"%."))}}
  const tips=[];if(max>=26)tips.push("Calor: bebe antes de ter sede, começa mais devagar e leva boné.");if(cold<=8)tips.push("Frio: roupa quente antes e depois, e protege as mãos na bicicleta.");
  if(rain>=50)tips.push("Chuva provável: trava mais cedo, cuidado nas curvas e baixa um pouco a pressão dos pneus.");if(gust>=40||wind>=25)tips.push("Vento forte: segura bem o guiador e gere o esforço pela sensação, não pela velocidade.");
  for(const t of tips)out.append(el("div","⚠ "+t));if(!tips.length)out.append(el("div","✓ Condições sem alertas.","mut"));
  out.append(el("p",(n>7?"A mais de 7 dias a previsão muda muito. ":"")+"Não inclui a temperatura da água.","mut"))}
 function draw(){const r=aNext();box.textContent="";if(!r){box.append(el("p","Marca «Vou» numa prova para veres o tempo previsto.","mut"));return}
  const n=Math.round((day(r[1])-today())/DAY),place=placeOf(r);box.append(el("div",r[2]+" · "+xDm(day(r[1])),"mut"));
  const out=el("div");out.setAttribute("role","status");box.append(out);
  if(n>15){const d=day(r[1]);d.setDate(d.getDate()-15);out.append(el("p","A previsão aparece a partir de "+xDm(d)+", 15 dias antes da prova.","mut"))}
  else if(!place)out.append(el("p","Indica a localidade da prova.","mut"));
  else{const k=place+"|"+r[1];if(!cache[k]||Date.now()-cache[k].at>36e5)cache[k]={at:Date.now(),p:get(place,r[1])};
   out.append(el("p","A pedir a previsão para "+place+"…","mut"));
   cache[k].p.then(res=>{show(out,res,r,n);if(res.loc)out.prepend(el("b",res.loc.name+(res.loc.admin1?", "+res.loc.admin1:"")))},()=>{delete cache[k];out.textContent="";out.append(el("p","Não consegui obter a previsão. Tenta mais tarde.","mut"))})}
  const l=el("label","Localidade da prova"),i=el("input");i.value=place;i.maxLength=60;l.append(i);i.onchange=()=>{try{localStorage.setItem(key(r),i.value.trim())}catch(e){}draw()};
  const a=el("a","Open-Meteo");a.href="https://open-meteo.com/";a.target="_blank";a.rel="noopener";const src=el("p","Dados: ","mut");src.append(a," (CC BY 4.0).");box.append(l,src)}
 const prev=oToday;oToday=function(top){prev(top);draw()}})();
