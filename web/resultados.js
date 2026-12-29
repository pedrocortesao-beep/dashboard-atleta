/* Número de licença e leitura do próprio resultado num PDF de classificação. O PDF é lido no telemóvel e não é enviado. */
(function(){const sec=el("section"),box=el("div");sec.append(el("h2","Ler um resultado de um PDF"),box);$("app").append(sec);
 /* a licença vive no Perfil, sempre à vista; nas Provas fica um atalho */
 const card=el("section"),go=el("button"),top=el("section");card.append(el("h2","Licença federativa"));$("app").append(card);go.type="button";top.className="wide";top.append(el("h2","A minha licença"),go);$("app").append(top);
 go.onclick=()=>{$("xbar")&&[...$("xbar").querySelectorAll("button")].find(b=>b.textContent.includes("Perfil")).click();scrollTo(0,0);lic.focus()};
 const label=()=>go.textContent=lic.value?"Licença "+lic.value+" · alterar":"Pôr o número de licença";
 const lic=el("input"),file=el("input"),msg=el("p",null,"mut"),out=el("div");let forUid=null,typed=false;
 lic.inputMode="numeric";lic.maxLength=12;file.type="file";file.accept="application/pdf";msg.setAttribute("role","status");
 const key=()=>"licenca:"+uid,field=(t,i)=>{const l=el("label",t);l.append(i);return l};
 const saved=el("p",null,"mut");saved.setAttribute("role","status");card.append(field("Número de licença",lic),el("p","Identifica-te nas classificações. Por agora, os resultados ainda não são procurados sozinhos.","mut"),saved);
 box.append(field("PDF da classificação",file),msg,out);
 function fill(){if(forUid!==uid){forUid=uid;typed=false;out.textContent=msg.textContent="";lic.value="";try{lic.value=localStorage.getItem(key())||""}catch(e){}}
  const db=pAth&&pAth.m&&pAth.m.licence;if(!typed&&db)lic.value=db;label()}
 lic.onchange=async()=>{const v=lic.value.replace(/\D/g,"");lic.value=v;typed=true;label();try{localStorage.setItem(key(),v)}catch(e){}
  const {error}=await sb.from("settings").upsert({user_id:uid,licence:v||null});saved.textContent=error?"Guardada só neste telemóvel.":"Licença guardada."};
 const CDN="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
 const lib=()=>window.pdfjsLib?Promise.resolve():new Promise((ok_,no)=>{const s=document.createElement("script");s.src=CDN+"pdf.min.js";s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+"pdf.worker.min.js";ok_()};s.onerror=()=>{s.remove();no(new Error("pdf"))};document.head.append(s)});
 async function lines(f){await lib();const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,out=[];
  for(let n=1;n<=Math.min(doc.numPages,60);n++){const items=(await (await doc.getPage(n)).getTextContent()).items.filter(i=>i.str.trim()),rows=[];
   for(const i of items){const y=i.transform[5];let r=rows.find(r=>Math.abs(r.y-y)<3);if(!r)rows.push(r={y,c:[]});r.c.push(i)}
   for(const r of rows.sort((a,b)=>b.y-a.y))out.push(r.c.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str.trim()).join(" "))}
  return out}
 const secs=t=>t.split(":").reduce((a,b)=>a*60+ +b,0);
 /* linha: lugar, licença, dorsal, nome, ..., parciais, tempo total, diferença. O total é o maior tempo da linha */
 function find(l,n){for(const x of l){const c=x.split(/\s+/);if(c[1]!==n||!/^\d+$/.test(c[0]))continue;const times=(x.match(/(?<![+\d:])(\d{1,2}:)?\d{1,2}:\d{2}(?![\d:])/g)||[]);if(times.length)return{pos:c[0],time:times.reduce((a,b)=>secs(b)>secs(a)?b:a).replace(/^00:/,"").replace(/^0/,""),line:x}}return null}
 file.onchange=async()=>{const f=file.files[0];out.textContent="";if(!f)return;const n=lic.value.replace(/\D/g,"");if(!n){msg.textContent="Escreve primeiro o teu número de licença no Perfil.";file.value="";return}
  msg.textContent="A ler o PDF…";const who=uid;let l;try{l=await lines(f)}catch(e){msg.textContent="Não consegui ler o PDF. Verifica a ligação e o ficheiro.";file.value="";return}file.value="";if(who!==uid)return;
  const r=find(l,n);if(!r){msg.textContent="Não encontrei a licença "+n+" neste PDF. Confirma o número e se é a classificação da prova.";return}
  msg.textContent="Encontrei a tua linha. Confirma e guarda:";const name=el("input"),date=el("input"),time=el("input"),pos=el("input"),save=el("button","Guardar resultado");date.type="date";save.type="button";
  name.value=(l.find(x=>/duatlo|triatlo|aquatlo/i.test(x)&&!/federa/i.test(x))||"").slice(0,80);const d=f.name.match(/(20\d\d)(\d\d)(\d\d)/);if(d)date.value=d[1]+"-"+d[2]+"-"+d[3];time.value=r.time;pos.value=r.pos+".º na classificação";
  out.append(el("p",r.line,"mut"),field("Prova",name),field("Data",date),field("Tempo total",time),field("Lugar",pos),el("p"),save);
  save.onclick=async()=>{const row={name:name.value.trim(),date:date.value,time:time.value.trim(),position:pos.value.trim()};if(!ready)return;if(!row.name||!row.date||!row.time){msg.textContent="Falta o nome da prova, a data ou o tempo.";return}
   if(xResults().some(x=>x.date==row.date&&x.time==row.time)){msg.textContent="Esse resultado já estava guardado.";return}save.disabled=true;await xAddResult(row);const done_=xResults().some(x=>x.date==row.date&&x.time==row.time);save.disabled=false;if(done_){out.textContent="";msg.textContent="Resultado guardado."}else msg.textContent="Não foi possível guardar."}};
 const prev=oToday;oToday=function(top){prev(top);fill()}})();
