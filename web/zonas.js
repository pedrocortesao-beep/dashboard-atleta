/* Zonas por modalidade: corrida (ritmo e FC), natação (ritmo crítico) e bicicleta (FTP e FC). Regras simples. */
/* natação: segundos por 100 m face ao ritmo crítico (mais = mais lento) */
const swimZone=p=>{const d=p-profile.css;return d>12.5?1:d>6.5?2:d>2.5?3:d>-1.5?4:5};
function swimRange(z){const c=+profile.css;if(!c||z<1||z>5)return"";return(z==1?fp(c+13)+" ou mais lento":z==5?fp(c-2)+" ou mais rápido":[null,[7,12],[3,6],[-1,2]][z-1].map(d=>fp(c+d)).join("–"))+" /100 m"}
const zPct=(base,lo,hi,unit)=>!lo?"abaixo de "+Math.round(base*hi)+" "+unit:!hi?Math.round(base*lo)+" "+unit+" ou mais":Math.round(base*lo)+"–"+Math.round(base*hi)+" "+unit;
const ZPOW=[[0,.56],[.56,.75],[.76,.90],[.91,1.05],[1.06,0]],ZHRB=[[0,.81],[.81,.89],[.90,.93],[.94,.99],[1,0]],ZHRR=[[0,.85],[.85,.89],[.90,.94],[.95,.99],[1,0]];
function bikeHint(z){if(z<1||z>5)return"";return[+profile.ftp&&zPct(+profile.ftp,...ZPOW[z-1],"W"),+profile.lthrb&&zPct(+profile.lthrb,...ZHRB[z-1],"bpm")].filter(Boolean).join(" · ")}
const zOpen={};
function zDraw(){const box=$("zsport");if(!box)return;box.textContent="";
 const block=(key,title,has,line,missing)=>{const d=el("details");d.open=!!zOpen[key];d.ontoggle=()=>zOpen[key]=d.open;d.style.cssText="border-top:1px solid var(--line);padding:8px 0";d.append(el("summary",title));
  if(!has)d.append(el("p",missing,"mut"));else for(let z=1;z<=5;z++){const r=el("div",null,"race");r.append(el("b","Z"+z),el("span",line(z)));d.append(r)}box.append(d)};
 block("run","Zonas de corrida",+profile.tpace||+profile.lthr,z=>[+profile.tpace&&(z==1?range(1).split("–")[0]+" /km ou mais lento":range(z)),+profile.lthr&&zPct(+profile.lthr,...ZHRR[z-1],"bpm")].filter(Boolean).join(" · "),"Preenche a FC ou o ritmo no limiar.");
 block("swim","Zonas de natação",+profile.css,swimRange,"Preenche o ritmo crítico, ou regista um teste de 400 m e 200 m em Testes de limiar.");
 block("bike","Zonas de bicicleta",+profile.ftp||+profile.lthrb,bikeHint,"Preenche o FTP ou a FC no limiar na bicicleta, ou regista um teste de 20 minutos.")}
const zPrev=oToday;oToday=function(top){zPrev(top);zDraw()};
