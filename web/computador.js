/* No computador as secções passam a colunas e cada uma ocupa só a altura que tem. No telemóvel nada muda. */
(function(){const app=$("app"),wide=matchMedia("(min-width:800px)"),seen=new WeakSet(),all=()=>app.querySelectorAll("section,:scope>.row");
 document.head.append(Object.assign(el("style",
  "@media (min-width:800px){main{max-width:1280px;padding:20px}#login,#recovery{max-width:460px;margin-left:auto;margin-right:auto}"+
  "#app:not([hidden]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:4px;column-gap:14px;align-items:start}"+
  "#app section,#app>.row{margin:0}#app>.row,#app section.hero,#app section.wide,#app section#alertas{grid-column:1/-1}"+
  "#app section.wide #races{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}#races>.row,#races>h3,#races>p,#races>button{grid-column:1/-1;justify-self:start}"+
  "html body{padding-bottom:20px;padding-top:58px}nav#xbar{top:0;bottom:auto;border-top:0;border-bottom:1px solid var(--line);gap:6px;padding:6px}"+
  "nav#xbar button{flex-direction:row;display:flex;align-items:center;justify-content:center;gap:8px;max-width:150px;font-size:14px;padding:7px 10px}nav#xbar svg{width:20px;height:20px;margin:0}}"+
  "@media (min-width:1200px){#app:not([hidden]){grid-template-columns:repeat(3,minmax(0,1fr))}#app section.wide #races{grid-template-columns:repeat(3,minmax(0,1fr))}}"),{id:"dcss"}));
 /* a grelha tem linhas de 4px: cada secção pede as que precisa (mais 14px de intervalo) */
 const size=s=>{const h=wide.matches?s.offsetHeight:0;s.style.gridRowEnd=h?"span "+Math.ceil((h+14)/4):""};
 const ro=new ResizeObserver(l=>l.forEach(e=>size(e.target)));
 const scan=()=>{for(const s of all()){if(s.querySelector("#races"))s.classList.add("wide");if(!seen.has(s)){seen.add(s);ro.observe(s)}}};
 new MutationObserver(scan).observe(app,{childList:true,subtree:true});wide.addEventListener?.("change",()=>all().forEach(size));scan()})();
