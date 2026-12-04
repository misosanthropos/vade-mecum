'use strict';
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const P={menu:'M4 6h16M4 12h16M4 18h16',plus:'M12 5v14M5 12h14',back:'M19 12H5M12 5l-7 7 7 7',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
tree:'M6 3v9a4 4 0 0 0 4 4h4M6 8h8M3 3h6M15 6h6v4h-6zM15 14h6v4h-6z',share:'M18 5.5a2.5 2.5 0 1 0 .01 0M6 12a2.5 2.5 0 1 0 .01 0M18 18.5a2.5 2.5 0 1 0 .01 0M8.3 10.8l7.4-3.9M8.3 13.2l7.4 3.9',
star:'M12 3.5l2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9z',filter:'M3 5h18l-7 8.5V19l-4-2v-3.5z',hist:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3.5 2',
search:'M11 4a7 7 0 1 0 .01 0M16.5 16.5L21 21',x:'M6 6l12 12M18 6L6 18',check:'M5 12.5l4.5 4.5L19 7.5',pen:'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
play:'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7',copy:'M9 9h11v11H9zM5 15V5h10',trash:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',book:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
gear:'M12 9a3 3 0 1 0 .01 0M19 12l2-1.5-2-3.5-2.3.8-1.8-1L14.5 4h-4l-.4 2.8-1.8 1L6 7l-2 3.5L6 12l-.1 1.8L4 15.5 6 19l2.3-.8 1.8 1 .4 2.8h4l.4-2.8 1.8-1 2.3.8 2-3.5-2-1.5z',
dl:'M12 4v11M7 11l5 5 5-5M5 20h14',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',pause:'M8 5v14M16 5v14',info:'M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 .01 0',more:'M12 5h.01M12 12h.01M12 19h.01',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 .01 0',
text:'M4 7V5h16v2M12 5v14M9 19h6',ext:'M14 4h6v6M20 4l-9 9M18 14v5H5V6h5',gridp:'M4 4h16v16H4zM4 12h16M12 4v16'};
const ic=(n,f)=>`<svg viewBox="0 0 24 24"${f?' class="f"':''}><path d="${P[n]}"/></svg>`;
const icStarF='<svg viewBox="0 0 24 24" class="f"><path d="M12 3.5l2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9z"/></svg>';
const COLORS=['Amarelo','Ciano','Roxo','Verde','Laranja','Vermelho','Verde-água','Azul','Índigo','Rosa','Marrom','Vinho'];
const DOT=['#e8c53a','#4fb8cc','#a874e6','#52b45f','#e8933a','#e05d5d','#35c29a','#5b86e8','#7f6ee8','#e06cb8','#b89462','#c8586f'];

/* ---------- estado ---------- */
const KEY='vm2';
const def=()=>({theme:'dark',fs:16,hidech:false,tabs:[],tabv:{},favLaws:[],hist:[],last:null,lastBy:{},m:{},leg:{},impMeta:[],pdf:{},hint:1,filt:'all',edSel:'',v3:0});
let S;try{S=Object.assign(def(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=def()}
if(!S.v3){S.v3=1;if(S.fs>16)S.fs=16}
const stOf=id=>{const o=(S.m[id]||={});for(const k of['hl','tn','an','fav','lido'])o[k]||={};return o};
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(flush,250)};
function flush(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Sem espaço para salvar')}}
addEventListener('pagehide',flush);
const impGet=id=>{try{return JSON.parse(localStorage.getItem('vm2-imp-'+id)||'null')}catch(e){return null}};
const impPut=(id,L)=>{try{localStorage.setItem('vm2-imp-'+id,JSON.stringify(L));return true}catch(e){return false}};
function applyTheme(){document.documentElement.dataset.theme=S.theme;document.documentElement.style.setProperty('--fs',S.fs+'px');const t=getComputedStyle(document.documentElement).getPropertyValue('--bar').trim();$('meta[name=theme-color]').content=t||'#2a2a2e'}

/* ---------- edital e leis ---------- */
let EDS=[],IDX=[];
const edSelOf=id=>{const c=EDS.filter(e=>e.itens.some(i=>i.law===id));return c.find(e=>e.id===S.edSel)||c[0]||null};
const edItem=id=>{const e=edSelOf(id);return e?e.itens.find(i=>i.law===id):null};
const edAny=id=>EDS.some(e=>e.itens.some(i=>i.law===id));
function inEdK(id,k){const it=edItem(id);if(!it||k.includes(':'))return false;if(it.r==='*')return true;const b=parseInt(k,10);return it.r.split(';').some(t=>{if(t.includes('..')){const[x,y]=t.split('..').map(Number);return b>=x&&b<=y}return t===k||t===String(b)&&k===String(b)})}
const edN=m=>{if(m.eds){const e=edSelOf(m.id);return e?m.eds[e.id]||0:0}return m.ed||0};
function reEd(){for(const id in cache)cache[id].arts.forEach(a=>{a.ed=inEdK(id,a.k)})}
const rangeTxt=r=>r==='*'?'Lei inteira':'Arts. '+r.replaceAll('..','–').replaceAll(';',', ');
const metaOf=id=>IDX.find(x=>x.id===id)||S.impMeta.find(x=>x.id===id);
const allMeta=()=>[...IDX,...S.impMeta.filter(m=>impGet(m.id))];
const TIPC={'Constituição':'#34a46f','Códigos':'#4a8df0','Leis':'#e8903a','Importadas':'#9a7de0'};
const tipoOf=m=>['cf','ces'].includes(m.id)?'Constituição':['cp','cpp','cpc','cpm','cppm','ctb'].includes(m.id)?'Códigos':IDX.includes(m)?'Leis':'Importadas';
const CF_EMENTA='Nós, representantes do povo brasileiro, reunidos em Assembleia Nacional Constituinte para instituir um Estado Democrático, destinado a assegurar o exercício dos direitos sociais e individuais, a liberdade, a segurança, o bem-estar, o desenvolvimento, a igualdade e a justiça como valores supremos de uma sociedade fraterna, pluralista e sem preconceitos, fundada na harmonia social e comprometida, na ordem interna e internacional, com a solução pacífica das controvérsias, promulgamos, sob a proteção de Deus, a seguinte CONSTITUIÇÃO DA REPÚBLICA FEDERATIVA DO BRASIL.';
const cache={};
async function getLaw(id){
  if(cache[id])return cache[id];
  let L;
  if(IDX.some(x=>x.id===id)){const r=await fetch('data/'+id+'.json');if(!r.ok)throw new Error('falha');L=await r.json()}
  else{L=impGet(id);if(!L)throw new Error('não encontrada')}
  L.arts=[];
  L.itens.forEach((x,i)=>{x.i=i;if(x.t==='a'){x.k=(x.p?x.p+':':'')+x.n;x.plain=x.l.join('');x.np=norm(x.plain);x.ed=inEdK(id,x.k);L.arts.push(x)}});
  L.byK=Object.fromEntries(L.arts.map(a=>[a.k,a]));
  L.ementa=id==='cf'?CF_EMENTA:'';
  return cache[id]=L;
}
const lawName=id=>{const m=metaOf(id);return m?m.nome:id};
const artLabel=a=>(a.p?a.p+' · ':'')+'Artigo '+a.n;

/* ---------- formatação do texto ---------- */
const CHRE=/\((?:Reda[çc][ãa]o|Inclu[íi]d|Vide|Vig[êe]ncia|Revogad|Renumerad|Acrescid|Regulamento|Promulga|Produ[çc][ãa]o de efeito|Com reda|Express[ãa]o|Suprimid|Transformad|Vetad)[^()]*(?:\([^()]*\)[^()]*)*\)+/gi;
const LKRE=/((?:Lei(?: Complementar)?|Decreto(?:-Lei)?|Emenda Constitucional|Medida Provisória|Ato Institucional)\s+n[ºo°]\s*[\d.]+(?:-[A-Z])?(?:,\s*de\s+[\d.]+(?:\s+de\s+\p{L}+\s+de\s+\d{4})?)?)/gu;
function fmt(s,first){
  let h=esc(s);
  h=h.replace(CHRE,m=>'<span class="nt">'+m.replace(LKRE,(x)=>`<a class="lk" data-q="${x}">${x}</a>`)+'</span>');
  h=h.replace(/\b(arts?\.\s?)(\d{1,3}(?:\.\d{3})?)(?:[º°o])?((?:-[A-Z])?)(?![^;:]{0,32}?\b(?:da|do|de)\s+(?:Lei|Decreto|Constitui|C[óo]digo|Medida|Emenda|Conven|Estatuto|Resolu))/g,
    (m,a,n,suf)=>`${a}<a class="rf" data-n="${n.replace('.','')+suf}">${m.slice(a.length)}</a>`);
  if(first)h=h.replace(/^(Art(?:igo)?\.?\s*[\d.]+\s*[º°o]?(?:-[A-Z])*\s*[.\-–—]?)/,'<b class="an">$1</b>');
  return h;
}
const aid=k=>'a-'+k.replace(/[^\w-]/g,'_');
function artHTML(L,a){
  const st=stOf(L.id),k=a.k;
  const ean=st.an[k];
  return `<div class="ar${a.ed?' ed':''}${st.lido[k]?' ld':''}${st.fav[k]?' fv':''}" id="${aid(k)}" data-k="${esc(k)}">${a.r?`<p class="rub">${esc(a.r.replace(CHRE,'').trim())}</p>`:''}<div class="tx">${a.l.map((s,i)=>`<p>${fmt(s,!i)}</p>`).join('')}</div>${ean?`<div class="ean">${esc(ean)}</div>`:''}</div>`;
}
function headHTML(x){
  let a,b='';const p=x.x.split(/\s+[—–]\s+/);
  if(p.length>1){a=p[0];b=p.slice(1).join(' — ')}
  else{const m=x.x.match(/^(\S+\s+(?:[IVXLCDM]+|ÚNICO|ÚNICA|\d+)(?:-[A-Z])?)\s+(.+)$/i);if(m){a=m[1];b=m[2]}else a=x.x}
  return `<div class="hd v${x.v}" id="h${x.i}"><b>${esc(a)}</b>${b?esc(b):''}</div>`;
}

/* ---------- marcações (grifos) ---------- */
function textNodes(tx){const out=[];const w=document.createTreeWalker(tx,NodeFilter.SHOW_TEXT);let n,acc=0;while(n=w.nextNode()){out.push([n,acc]);acc+=n.length}return[out,acc]}
function paintMarks(L,el){
  const k=el.dataset.k,st=stOf(L.id),hl=st.hl[k]||[],tn=st.tn[k]||[];
  if(!hl.length&&!tn.length)return;
  const tx=$('.tx',el);const[nodes,total]=textNodes(tx);
  const bs=new Set([0,total]);hl.forEach(m=>{bs.add(m[0]);bs.add(m[1])});tn.forEach(m=>{bs.add(m[0]);bs.add(m[1])});
  const B=[...bs].filter(x=>x>=0&&x<=total).sort((a,b)=>a-b);
  for(const[node,off]of nodes){
    const end=off+node.length;const pts=[off,...B.filter(x=>x>off&&x<end),end];
    const frag=document.createDocumentFragment();let wrapped=false;
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1],txt=node.data.slice(a-off,b-off);
      const cl=[];let note=-1;
      for(const[s,e,t]of hl){if(s<=a&&e>=b){if(/^c\d+$/.test(t))cl.push('mk'+t.slice(1));else cl.push('m'+t)}}
      tn.forEach((m,ix)=>{if(m[0]<=a&&m[1]>=b){cl.push('tnote');note=ix;if(m[1]===b)cl.push('tend')}});
      if(cl.length){const sp=document.createElement('span');sp.className=[...new Set(cl)].join(' ');if(note>=0){sp.dataset.i=note;if(cl.includes('tend'))sp.dataset.n=note+1}sp.textContent=txt;frag.append(sp);wrapped=true}
      else frag.append(txt);
    }
    if(wrapped)node.replaceWith(frag);
  }
}
const mapOld={c1:'c0',c2:'c3',c3:'c7',c4:'c9',u1:'u'};
function addMark(arr,s,e,t){
  const isC=/^c\d+$/.test(t);const out=[];
  for(const h of arr){
    const[a,b,tt]=h;const same=isC?/^c\d+$/.test(tt):tt===t;
    if(!same||b<=s||a>=e){out.push(h);continue}
    if(a<s)out.push([a,s,tt]);if(b>e)out.push([e,b,tt]);
  }
  if(t!=='x')out.push([s,e,t]);
  return out.sort((x,y)=>x[0]-y[0]);
}
function covered(arr,s,e,t){let pos=s;for(const[a,b,tt]of[...arr].sort((x,y)=>x[0]-y[0])){if(tt!==t||b<=pos)continue;if(a>pos)return false;pos=Math.max(pos,b);if(pos>=e)return true}return pos>=e}
function clearRange(arr,s,e){const out=[];for(const[a,b,t]of arr){if(b<=s||a>=e){out.push([a,b,t]);continue}if(a<s)out.push([a,s,t]);if(b>e)out.push([e,b,t])}return out}
function offOf(tx,node,o){const[nodes]=textNodes(tx);for(const[n,off]of nodes)if(n===node)return off+o;
  // nó de elemento: conta até o filho
  const r=document.createRange();r.setStart(tx,0);r.setEnd(node,o);return r.toString().length}
function mkRange(tx,s,e){const[nodes,total]=textNodes(tx);const find=off=>{for(const[n,o]of nodes)if(o+n.length>=off)return[n,off-o];const l=nodes[nodes.length-1];return l?[l[0],l[0].length]:[tx,0]};const r=document.createRange();const a=find(s),b=find(e);r.setStart(a[0],a[1]);r.setEnd(b[0],b[1]);return r}
const HLOK=!!(window.CSS&&CSS.highlights&&window.Highlight);

/* ---------- navegação ---------- */
let cur=null,mode='home';
const views={home:$('#v-home'),lista:$('#v-lista'),texto:$('#v-texto'),pdf:$('#v-pdf')};
function show(v){mode=v;for(const k in views)views[k].hidden=k!==v;$('#fbar').hidden=v!=='texto';if(v!=='texto'){hideSel();stopFindHL()}renderTabs();$('#v-pdf').scrollTop=0}
function nav(h){if(location.hash==='#'+h)route();else location.hash=h}
const pathLaw=(id,k)=>'/lei/'+id+(k===undefined?'':'/texto'+(k?'/'+encodeURIComponent(k):''));
async function route(){
  closeSheet();closeDrawer();
  const h=decodeURIComponent(location.hash.slice(1)||'/');
  let m;
  if(m=h.match(/^\/lei\/([^/]+)\/texto(?:\/(.+))?$/))return openLaw(m[1],'texto',m[2]);
  if(m=h.match(/^\/lei\/([^/]+)$/))return openLaw(m[1],'lista');
  if(m=h.match(/^\/pdf\/([^/]+)$/))return openPdf(m[1]);
  S.act=null;show('home');renderHome();
}
addEventListener('hashchange',route);
function renderTabs(){
  const t=$('#tabs');
  t.innerHTML=S.tabs.map(id=>`<button class="tab${cur&&cur.id===id&&mode!=='home'?' on':''}" data-t="${id}"><span>${esc(lawName(id))}</span>${cur&&cur.id===id&&mode!=='home'?'<i data-x="'+id+'" aria-label="Fechar aba">✕</i>':''}</button>`).join('');
  $('#bMenu').innerHTML=ic('menu');$('#bPlus').innerHTML=ic('plus');
  const on=$('.tab.on',t);if(on)on.scrollIntoView({inline:'center',block:'nearest'});
}
$('#tabs').addEventListener('click',e=>{
  const x=e.target.closest('[data-x]');
  if(x){S.tabs=S.tabs.filter(i=>i!==x.dataset.x);save();if(S.tabs.length)nav(pathLaw(S.tabs[S.tabs.length-1]));else{cur=null;nav('/')}return}
  const t=e.target.closest('[data-t]');if(t){const id=t.dataset.t;nav(S.tabv[id]==='texto'?pathLaw(id,''):pathLaw(id))}
});
$('#bPlus').onclick=()=>nav('/');
$('#bMenu').onclick=openDrawer;

/* ---------- gaveta ---------- */
function openDrawer(){
  $('#drawer').innerHTML=`<h2>Vade Mecum</h2><p class="sub">Estudo de legislação, sem mensalidade</p>
  ${[['/','book','Leis'],['fav','star','Favoritos'],['marc','pen','Marcações e notas'],['edital','check','Meu edital'],['ver','eye','Aparência'],['imp','plus','Importar lei'],['bak','dl','Backup'],['sobre','info','Sobre os textos']].map(([a,i,t])=>`<button class="mi" data-d="${a}">${ic(i)}${t}</button>`).join('')}`;
  $('#drawer').hidden=false;$('#scrim').hidden=false;
}
function closeDrawer(){$('#drawer').hidden=true;$('#scrim').hidden=true}
$('#scrim').onclick=closeDrawer;
$('#drawer').addEventListener('click',e=>{
  const b=e.target.closest('[data-d]');if(!b)return;const a=b.dataset.d;closeDrawer();
  if(a==='/')nav('/');else if(a==='fav')openMarc('fav');else if(a==='marc')openMarc('hl');else if(a==='edital'){homeFold='';nav('/')}
  else if(a==='ver')openLook();else if(a==='imp')openImport(null);else if(a==='bak')openBackup();else if(a==='sobre')openAbout();
});

/* ---------- início ---------- */
let homeTipo='Todas',homeQ='',homeFold='';
const edCurto=e=>e.curto||e.id.toUpperCase();
const FOLDER='<svg viewBox="0 0 24 24" class="f" style="color:#f2c14e"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
function lawStrip(id,c){const st=S.m[id],u=new Set();if(st&&st.hl)for(const k in st.hl)for(const h of st.hl[k])if(/^c\d+$/.test(h[2]))u.add(+h[2].slice(1));
  const a=[...u].sort((x,y)=>x-y);return `<i class="strip">${a.length?a.map(i=>`<u style="background:${DOT[i]}"></u>`).join(''):`<u style="background:${c};opacity:.4"></u>`}</i>`}
const hasLaw=id=>IDX.some(x=>x.id===id)||!!impGet(id);
function edProg(e){let tot=0,lid=0;const rows=e.itens.map(it=>{const m=metaOf(it.law);const has=!!m&&hasLaw(it.law);const n=has?(m.eds?m.eds[e.id]||0:m.ed||0):0;const st=S.m[it.law]||{};
  let l=0;if(has){const keys=Object.keys(st.lido||{});const sv=S.edSel;S.edSel=e.id;l=keys.filter(k=>inEdK(it.law,k)).length;S.edSel=sv;tot+=n;lid+=Math.min(l,n)}return{it,has,n,l:Math.min(l,n),m}});
  return{rows,tot,lid,pct:tot?Math.round(lid/tot*100):0}}
function lawCard(m,x){const c=TIPC[tipoOf(m)]||'#888';const eds=EDS.filter(e=>e.itens.some(i=>i.law===m.id));
  const chips=eds.map(e=>`<em>${esc(edCurto(e))}${m.eds?' '+(m.eds[e.id]||0):''}</em>`).join('');
  return `<button class="lw" style="--c:${c}" data-go="${esc(pathLaw(m.id))}"${x&&x.ed?` data-ed="${x.ed}"`:''}><span class="ab">${esc(m.sigla||m.nome.slice(0,4))}</span><span class="gr"><b>${esc(m.nome)}</b><small>${esc(m.ref||'')} · ${m.arts} arts${x&&x.sub?' · '+esc(x.sub):''}</small></span><span class="bd">${chips}${S.favLaws.includes(m.id)?icStarF:''}</span>${lawStrip(m.id,c)}</button>`}
function renderHome(){
  const v=views.home;const all=allMeta();
  if(homeFold){const e=EDS.find(x=>x.id===homeFold);if(e)return renderFolder(v,e);homeFold=''}
  const last=S.last&&metaOf(S.last.law);
  const tipos=['Todas','Favoritas',...Object.keys(TIPC).filter(t=>all.some(m=>tipoOf(m)===t))];
  const q=norm(homeQ);
  const list=all.filter(m=>(homeTipo==='Todas'||(homeTipo==='Favoritas'?S.favLaws.includes(m.id):tipoOf(m)===homeTipo))&&(!q||norm(m.nome+' '+m.sigla+' '+m.ref).includes(q)));
  const showF=!q&&(homeTipo==='Todas'||homeTipo==='Favoritas');
  v.innerHTML=`<div class="home-top"><label class="search">${ic('search')}<input id="hq" type="search" placeholder="Pesquisar leis" value="${esc(homeQ)}" autocomplete="off"><button class="gl" id="hqg" aria-label="Buscar no texto das leis">No texto</button></label></div>
  <div class="chips" id="hchips">${tipos.map(t=>`<button class="chip${t===homeTipo?' on':''}" data-t="${t}"${TIPC[t]?` style="--c:${TIPC[t]}"`:''}>${t}</button>`).join('')}</div>
  ${last&&!homeQ?`<button class="cont" data-go="${esc(pathLaw(S.last.law,S.last.k))}">${ic('book')}<span class="gr"><b>Continuar lendo</b><small>${esc(last.nome)} · Art. ${esc(S.last.k.replace(':',' '))}</small></span>${ic('back').replace('<svg','<svg style="transform:rotate(180deg)"')}</button>`:''}
  ${showF&&EDS.length?`<div class="hdr">Pastas</div><div class="list">${EDS.map(e=>{const g=edProg(e);return `<button class="fold" data-fold="${e.id}">${FOLDER}<span class="gr"><b>${esc(e.nome)}</b><small>${esc(e.sub||'')} · ${g.lid}/${g.tot} lidos</small></span><span class="pc">${g.pct}%</span><i class="pb"><u style="width:${g.pct}%"></u></i></button>`}).join('')}</div>`:''}
  <div class="hdr">${homeTipo==='Todas'?'Leis':homeTipo}</div><div class="list">${list.map(m=>lawCard(m)).join('')||'<p class="empty">Nenhuma lei encontrada.</p>'}</div>
  <div class="row" style="padding:4px 12px"><button class="btn" id="hImp">+ Importar lei</button></div>`;
}
function renderFolder(v,e){
  const g=edProg(e);
  v.innerHTML=`<div class="tool"><button class="rb" id="hBack" aria-label="Voltar">${ic('back')}</button><div class="ttl">${FOLDER}<span>${esc(e.nome)}</span></div></div>
  <div class="card" id="edCard"><div class="sub">${esc(e.sub||'')}</div><div style="display:flex;align-items:baseline;gap:8px;margin-top:6px"><b style="font-size:26px;color:var(--ink2)">${g.pct}%</b><span class="sub">dos artigos cobrados já lidos (${g.lid} de ${g.tot})</span></div><div class="bar"><i style="width:${g.pct}%"></i></div></div>
  <div class="list">${g.rows.map(r=>r.has?lawCard(r.m,{ed:e.id,sub:rangeTxt(r.it.r)+' · '+r.l+'/'+r.n+' lidos'}):`<div class="lw off" style="--c:#888"><span class="ab">${esc(r.it.imp.sigla)}</span><span class="gr"><b>${esc(r.it.imp.nome)}</b><small>${esc(rangeTxt(r.it.r))}${r.it.nota?' · '+esc(r.it.nota):''}</small></span><button class="btn sm" data-imp="${r.it.law}">Importar</button></div>`).join('')}</div>
  ${e.itens.some(i=>i.nota&&hasLaw(i.law))?`<div class="hdr">Recorte do edital</div><div class="list">${e.itens.filter(i=>i.nota&&hasLaw(i.law)).map(i=>`<p class="sub" style="margin:4px 4px"><b style="color:var(--ink2);font-weight:500">${esc((metaOf(i.law)||{}).sigla||i.law)}:</b> ${esc(i.nota)}</p>`).join('')}</div>`:''}`;
}
views.home.addEventListener('input',e=>{if(e.target.id==='hq'){homeQ=e.target.value;const p=e.target.selectionStart;renderHome();const i=$('#hq');i.focus();i.setSelectionRange(p,p)}});
views.home.addEventListener('click',e=>{
  const fo=e.target.closest('[data-fold]');if(fo){homeFold=fo.dataset.fold;renderHome();scrollTo(0,0);return}
  if(e.target.closest('#hBack')){homeFold='';renderHome();return}
  const g=e.target.closest('[data-go]');if(g){if(g.dataset.ed&&S.edSel!==g.dataset.ed){S.edSel=g.dataset.ed;save();reEd()}nav(g.dataset.go);return}
  const c=e.target.closest('#hchips .chip');if(c){homeTipo=c.dataset.t;renderHome();return}
  const im=e.target.closest('[data-imp]');if(im){openImport(im.dataset.imp);return}
  if(e.target.closest('#hImp'))openImport(null);
  if(e.target.closest('#hqg'))openGSearch($('#hq').value);
});

/* ---------- lei: lista e índice ---------- */
async function openLaw(id,view,k){
  if(!metaOf(id)){toast('Lei não encontrada');return nav('/')}
  if(!S.tabs.includes(id)){S.tabs.push(id);}
  S.tabv[id]=view;save();
  if(!cur||cur.id!==id){cur=null;renderTabs();views[view].innerHTML='<p class="empty">Carregando…</p>';show(view);let L;try{L=await getLaw(id)}catch(e){views[view].innerHTML='<p class="empty">Não consegui abrir esta lei.</p>';return}cur=L;built=null}
  if(view==='lista'){show('lista');renderLista()}
  else{show('texto');renderTexto(k||(S.lastBy[id]||''))}
}
let listaMode=localStorage.getItem('vm2-lm')||'lista';
const filtOk=(L,a)=>{const st=stOf(L.id),k=a.k,f=S.filt;
  return f==='all'||(f==='ed'&&a.ed)||(f==='nl'&&!st.lido[k]&&(!edItem(L.id)||a.ed))||(f==='fv'&&st.fav[k])||(f==='mk'&&(st.hl[k]||st.tn[k]||st.an[k]))||(f==='nt'&&(st.an[k]||st.tn[k]))};
const FILT={all:'Todos os artigos',ed:'Só os do edital',nl:'Não lidos',fv:'Favoritos',mk:'Com marcações ou notas'};
function badges(L,a){const st=stOf(L.id),k=a.k;let b='';
  if(a.ed)b+='<span class="ed" title="No edital"></span>';
  if(st.an[k]||(st.tn[k]||[]).length)b+=ic('pen');
  if(st.fav[k])b+=icStarF;if(st.lido[k])b+=ic('check');return b}
function artStrip(L,a){const u=[...new Set((stOf(L.id).hl[a.k]||[]).filter(h=>/^c\d+$/.test(h[2])).map(h=>+h[2].slice(1)))].sort((x,y)=>x-y);return u.length?`<i class="strip">${u.map(i=>`<u style="background:${DOT[i]}"></u>`).join('')}</i>`:''}
function renderLista(){
  const L=cur,v=views.lista;const fav=S.favLaws.includes(L.id);
  const fq=S.fq?norm(S.fq).replace(/\s/g,''):'';
  const items=L.itens.filter(x=>x.t==='h'||filtOk(L,x)).filter(x=>x.t==='a'?(!fq||norm(x.k).replace(/[:\-]/g,'').startsWith(fq.replace(/[:\-]/g,''))):true);
  const arts=items.filter(x=>x.t==='a');
  let body;
  if(listaMode==='lista')body=`<div class="list">${(S.filt==='all'&&!fq)?`<button class="item" data-k="">Ementa</button>`:''}${arts.map(a=>`<button class="item${stOf(L.id).lido[a.k]?' lido':''}" data-k="${esc(a.k)}"><span class="gr">${esc(artLabel(a))}</span><span class="bd">${badges(L,a)}</span>${artStrip(L,a)}</button>`).join('')||'<p class="empty">Nenhum artigo neste filtro.</p>'}</div>`;
  else{
    const rows=[];items.forEach((x,ix)=>{if(x.t==='h'){rows.push({h:1,x})}else rows.push({a:1,x})});
    // remove títulos sem artigos visíveis abaixo
    const keep=rows.map(()=>false);const acc={};
    for(let i=rows.length-1;i>=0;i--){const r=rows[i];if(r.a){keep[i]=true;for(let j=0;j<6;j++)acc[j]=1}else{const lv=r.x.v;keep[i]=!!acc[lv];for(let j=lv;j<6;j++)acc[j]=0;if(keep[i])acc[lv]=0}}
    body=`<div class="tree" id="tree"><div class="tr"><button class="item" data-k="">Ementa</button></div>${rows.map((r,i)=>{if(!keep[i])return'';if(r.h){const m=r.x.x.split(/\s+[—–]\s+/);return`<div class="tr h" data-lv="${r.x.v}"><button class="item" data-hd="${r.x.i}"><span class="gr"><b>${esc(m[0])}</b>${esc(m.slice(1).join(' — '))}</span></button></div>`}return`<div class="tr a" data-lv="9"><button class="item${stOf(L.id).lido[r.x.k]?' lido':''}" data-k="${esc(r.x.k)}"><span class="gr">${esc(artLabel(r.x))}</span><span class="bd">${badges(L,r.x)}</span>${artStrip(L,r.x)}</button></div>`}).join('')}</div>`;
  }
  v.innerHTML=`<div class="tool"><button class="rb" id="lBack" aria-label="Voltar">${ic('back')}</button>
   <div class="grp"><button class="rb${listaMode==='lista'?' on':''}" data-lm="lista" aria-label="Lista">${ic('list')}</button><button class="rb${listaMode==='arvore'?' on':''}" data-lm="arvore" aria-label="Índice">${ic('tree')}</button></div>
   <div class="grp"><button class="rb" id="lShare" aria-label="Compartilhar">${ic('share')}</button><button class="rb" id="lFav" aria-label="Favoritar lei" style="${fav?'color:var(--acc)':''}">${fav?icStarF:ic('star')}</button></div>
   <button class="rb${S.filt!=='all'||fq?' on':''}" id="lFilt" aria-label="Filtrar">${ic('filter')}</button></div>
   ${S.filt!=='all'||fq?`<p class="hint" style="margin:6px 20px">${esc(FILT[S.filt])}${fq?' · artigo "'+esc(S.fq)+'"':''} · ${arts.length} artigos</p>`:''}${body}`;
}
let treeCollapsed={};
views.lista.addEventListener('click',e=>{
  const lm=e.target.closest('[data-lm]');if(lm){listaMode=lm.dataset.lm;localStorage.setItem('vm2-lm',listaMode);renderLista();return}
  if(e.target.closest('#lBack'))return nav('/');
  if(e.target.closest('#lShare'))return shareLaw();
  if(e.target.closest('#lFav')){const i=S.favLaws.indexOf(cur.id);if(i<0)S.favLaws.push(cur.id);else S.favLaws.splice(i,1);save();toast(i<0?'Lei favoritada':'Removida dos favoritos');renderLista();return}
  if(e.target.closest('#lFilt'))return openFilter();
  const hd=e.target.closest('[data-hd]');if(hd){toggleTree(hd);return}
  const k=e.target.closest('[data-k]');if(k)nav(pathLaw(cur.id,k.dataset.k));
});
function toggleTree(btn){
  const row=btn.closest('.tr');const lv=+row.dataset.lv;const open=!btn.classList.toggle('coll');
  let n=row.nextElementSibling;
  while(n&&!(n.classList.contains('h')&&+n.dataset.lv<=lv)){
    if(open){n.hidden=false;const b=n.querySelector('[data-hd]');if(b)b.classList.remove('coll')}else n.hidden=true;
    n=n.nextElementSibling;
  }
}
function shareLaw(){
  const url=location.href.split('#')[0]+'#'+pathLaw(cur.id);
  if(navigator.share)navigator.share({title:cur.nome,url}).catch(()=>{});else navigator.clipboard.writeText(url).then(()=>toast('Link copiado'),()=>toast('Não deu para copiar'));
}
function openFilter(){
  const cnt=f=>{const sv=S.filt;S.filt=f;const n=cur.arts.filter(a=>filtOk(cur,a)).length;S.filt=sv;return n};
  const opts=Object.keys(FILT).filter(f=>f!=='ed'||edItem(cur.id));
  sheet(`<h2>Filtrar artigos</h2>${opts.map(f=>`<button class="mi" data-f="${f}" style="padding-left:4px">${ic(S.filt===f?'check':'list')}<span style="flex:1">${FILT[f]}</span><span class="sub">${cnt(f)}</span></button>`).join('')}
   ${(()=>{const eds=EDS.filter(e=>e.itens.some(i=>i.law===cur.id));const cs=edSelOf(cur.id);return eds.length>1?`<label>Edital considerado</label><div class="seg" id="edSeg">${eds.map(e=>`<button data-e="${e.id}" class="${cs&&cs.id===e.id?'on':''}" style="flex:1">${esc(edCurto(e))}</button>`).join('')}</div>`:''})()}
   <label>Ir para o artigo</label><input type="search" id="fq" inputmode="text" placeholder="Ex.: 312 ou 311-A" value="${esc(S.fq||'')}">
   <div class="row"><button class="btn pri" id="fOk">Aplicar</button><button class="btn" id="fClr">Limpar</button></div>`,el=>{
    el.onclick=e=>{const eb=e.target.closest('[data-e]');if(eb){S.edSel=eb.dataset.e;save();reEd();closeSheet();renderLista();return}const b=e.target.closest('[data-f]');if(b){S.filt=b.dataset.f;save();closeSheet();renderLista()}
      if(e.target.id==='fOk'){S.fq=$('#fq',el).value.trim();save();closeSheet();renderLista()}
      if(e.target.id==='fClr'){S.fq='';S.filt='all';save();closeSheet();renderLista()}};
  });
}

/* ---------- leitor ---------- */
let built=null,pendK=null;
function renderTexto(k){
  const L=cur,v=views.texto;
  if(built!==L.id||!$('.reader',v)){
    v.innerHTML=`<div class="reader${S.hidech?' nonotes':''}" id="rd">${L.ementa||true?`<div class="ar" id="a-ementa" data-k="">${`<div class="hd"><b>${esc(L.nome.toUpperCase())}</b>${esc(L.ref||'')}</div>`}${L.ementa?`<div class="eme">${esc(L.ementa)}</div>`:''}</div>`:''}${L.itens.map(x=>x.t==='h'?headHTML(x):artHTML(L,x)).join('')}</div>`;
    $$('.ar[data-k]',v).forEach(el=>{if(el.dataset.k)paintMarks(L,el)});
    built=L.id;applyReadFilter();
  }
  closeFind();
  pendK=k;
  requestAnimationFrame(()=>{
    const el=k?document.getElementById(aid(k)):document.getElementById('a-ementa');
    if(el&&!el.hidden){el.scrollIntoView({block:'start'});window.scrollBy(0,-72);if(k){el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1700)}}
    else window.scrollTo(0,0);
    if(S.hint){S.hint=0;save();toast('Toque no número do artigo para favoritar, anotar ou ouvir')}
  });
}
function applyReadFilter(){
  if(!cur)return;const kids=[...$('#rd').children];const acc=[0,0,0,0,0,0];
  for(let i=kids.length-1;i>=0;i--){const el=kids[i];
    if(el.classList.contains('ar')){if(!el.dataset.k){el.hidden=false;continue}const a=cur.byK[el.dataset.k];const ok=filtOk(cur,a);el.hidden=!ok;if(ok)acc.fill(1)}
    else if(el.classList.contains('hd')){const lv=+el.className.match(/v(\d)/)[1];el.hidden=!acc[lv];for(let j=lv;j<6;j++)acc[j]=0}}
}
function rerenderArt(k){
  const old=document.getElementById(aid(k));if(!old)return;const hid=old.hidden;
  const tmp=document.createElement('div');tmp.innerHTML=artHTML(cur,cur.byK[k]);const el=tmp.firstElementChild;old.replaceWith(el);el.hidden=hid;paintMarks(cur,el);
}
const goArt=(k,flash=true)=>{const el=document.getElementById(aid(k));if(!el)return false;if(el.hidden){S.filt='all';applyReadFilter()}el.scrollIntoView({block:'start'});window.scrollBy(0,-72);if(flash){el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1700)}return true};
views.texto.addEventListener('click',e=>{
  const rf=e.target.closest('.rf');if(rf){if(!goArt(rf.dataset.n))toast('Artigo não encontrado nesta lei');return}
  const lk=e.target.closest('.lk');if(lk){window.open('https://www.google.com/search?q='+encodeURIComponent(lk.dataset.q+' planalto'),'_blank','noopener');return}
  const tnn=e.target.closest('.tnote');if(tnn&&!getSelection().toString()){const ar=tnn.closest('.ar');openTextNote(ar.dataset.k,+tnn.dataset.i);return}
  const an=e.target.closest('b.an');if(an){openArtMenu(an.closest('.ar').dataset.k);return}
  const ie=e.target.closest('#a-ementa .hd');if(ie)return;
});
let posT;
addEventListener('scroll',()=>{if(mode!=='texto'||!cur)return;clearTimeout(posT);posT=setTimeout(()=>{
  const el=document.elementFromPoint(innerWidth/2,110);const ar=el&&el.closest&&el.closest('.ar');
  if(ar&&ar.dataset.k){const k=ar.dataset.k;S.last={law:cur.id,k};S.lastBy[cur.id]=k;const h=S.hist;if(!h.length||h[0].law!==cur.id||h[0].k!==k){S.hist=[{law:cur.id,k,t:Date.now()},...h.filter(x=>!(x.law===cur.id&&x.k===k))].slice(0,80)}save()}
},700)},{passive:true});

/* barra de baixo */
$('#fMenu').innerHTML=ic('menu');$('#fFav').innerHTML=ic('star');$('#fHist').innerHTML=ic('hist');
$('#fPdf').onclick=()=>cur&&nav('/pdf/'+cur.id);
$('#fMenu').onclick=()=>openCommands();
$('#fFav').onclick=()=>openFavLaw();
$('#fHist').onclick=()=>openHistLaw();
function openCommands(){
  const items=[['lista','list','Lista de artigos'],['find','search','Buscar nesta lei'],['go','up','Ir para o artigo'],['ouvir','play','Ouvir a lei (áudio)'],['look','text','Tamanho da letra e aparência'],['leg','pen','O que cada cor marca'],['pdf','book','Exportar em PDF'],['src','ext','Abrir texto oficial']];
  sheet(`<h2>${esc(cur.nome)}</h2>${items.map(([a,i,t])=>`<button class="mi" data-c="${a}" style="padding-left:4px">${ic(i)}${t}</button>`).join('')}`,el=>{
    el.onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const a=b.dataset.c;closeSheet();
      if(a==='lista')nav(pathLaw(cur.id));else if(a==='find')openFind();else if(a==='go')openGoto();
      else if(a==='ouvir'){const el2=document.elementFromPoint(innerWidth/2,110);const ar=el2&&el2.closest('.ar[data-k]');const k=(ar&&ar.dataset.k)||cur.arts[0].k;speakArt(cur,cur.byK[k])}
      else if(a==='look')openLook();else if(a==='leg')openLegend();else if(a==='pdf')nav('/pdf/'+cur.id);else if(a==='src')window.open(cur.url||'https://www.planalto.gov.br','_blank','noopener')};
  });
}
function artList(L,keys,sub){return keys.map(k=>{const a=L.byK[k];return a?`<button class="hit" data-k="${esc(k)}"><b>${esc(artLabel(a))}</b>${a.r?` <span class="sub">${esc(a.r.replace(CHRE,'').trim())}</span>`:''}${sub?`<p>${esc(sub(a,k))}</p>`:''}</button>`:''}).join('')}
function openFavLaw(){
  const st=stOf(cur.id);const ks=Object.keys(st.fav).sort((a,b)=>cur.arts.indexOf(cur.byK[a])-cur.arts.indexOf(cur.byK[b]));
  sheet(`<h2>Favoritos · ${esc(cur.nome)}</h2>${artList(cur,ks,(a)=>a.plain.replace(CHRE,'').slice(0,120)+'…')||''}${ks.length?'':'<p class="empty">Toque no número de um artigo e escolha a estrela.</p>'}`,el=>{el.onclick=e=>{const h=e.target.closest('[data-k]');if(h){closeSheet();goArt(h.dataset.k)}}});
}
function openHistLaw(){
  const h=S.hist.filter(x=>x.law===cur.id);
  sheet(`<h2>Histórico · ${esc(cur.nome)}</h2>${h.length?h.map(x=>`<button class="hit" data-k="${esc(x.k)}"><b>${x.k?esc(artLabel(cur.byK[x.k]||{n:x.k})):'Ementa'}</b><p>${new Date(x.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</p></button>`).join(''):'<p class="empty">Os artigos que você ler aparecem aqui.</p>'}`,el=>{el.onclick=e=>{const b=e.target.closest('[data-k]');if(b){closeSheet();goArt(b.dataset.k)}}});
}
function openGoto(){
  sheet(`<h2>Ir para o artigo</h2><form id="gf"><input type="search" id="gn" inputmode="text" placeholder="Ex.: 312 ou 313-A" autocomplete="off"><div class="row"><button class="btn pri">Ir</button></div></form>${cur.itens.some(x=>x.t==='h')?'<label>Títulos e capítulos</label>'+cur.itens.filter(x=>x.t==='h').map(x=>`<button class="mi" data-h="${x.i}" style="padding:10px 4px;font-size:15px;padding-left:${4+Math.max(0,x.v-1)*12}px">${esc(x.x)}</button>`).join(''):''}`,el=>{
    $('#gn',el).focus();
    $('#gf',el).onsubmit=e=>{e.preventDefault();const n=$('#gn',el).value.trim().toUpperCase().replace(/\s/g,'').replace(/^ART\.?/,'').replace(/[º°]/g,'');closeSheet();if(!goArt(n))toast('Artigo não encontrado')};
    el.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b){closeSheet();if(S.filt!=='all'){S.filt='all';applyReadFilter()}const h=document.getElementById('h'+b.dataset.h);h.scrollIntoView({block:'start'});window.scrollBy(0,-72)}});
  });
}

/* ---------- busca na lei ---------- */
let findRes=[],findI=-1,findT;
function openFind(){
  let b=$('#fb2');if(!b){b=document.createElement('div');b.id='fb2';b.className='fbar2';b.innerHTML=`<input id="sq" type="search" placeholder="Buscar nesta lei" autocomplete="off" enterkeyhint="search"><span class="sub" id="sCnt"></span><button class="ib" id="sUp">${ic('up')}</button><button class="ib" id="sDn">${ic('down')}</button><button class="ib" id="sX">${ic('x')}</button>`;views.texto.prepend(b);
    $('#sq',b).addEventListener('input',()=>{clearTimeout(findT);findT=setTimeout(runFind,250)});$('#sq',b).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();step(1)}});$('#sUp',b).onclick=()=>step(-1);$('#sDn',b).onclick=()=>step(1);$('#sX',b).onclick=closeFind}
  $('#sq',b).focus();
}
function closeFind(){const b=$('#fb2');if(b)b.remove();stopFindHL();findRes=[]}
function stopFindHL(){if(HLOK){CSS.highlights.delete('busca');CSS.highlights.delete('atual')}}
function runFind(){
  const q=norm($('#sq').value.trim());findRes=[];findI=-1;
  if(q.length<2){$('#sCnt').textContent='';stopFindHL();return}
  for(const a of cur.arts){const el=document.getElementById(aid(a.k));if(!el||el.hidden)continue;let i=a.np.indexOf(q);while(i>=0&&findRes.length<3000){findRes.push({k:a.k,s:i,e:i+q.length});i=a.np.indexOf(q,i+q.length)}}
  $('#sCnt').textContent=findRes.length?String(findRes.length):'0';
  if(HLOK){const rs=[];for(const f of findRes.slice(0,500))rs.push(mkRange($('.tx',document.getElementById(aid(f.k))),f.s,f.e));CSS.highlights.set('busca',new Highlight(...rs))}
  if(findRes.length)step(1);
}
function step(d){
  if(!findRes.length)return;findI=(findI+d+findRes.length)%findRes.length;const f=findRes[findI];
  const el=document.getElementById(aid(f.k));el.scrollIntoView({block:'start'});window.scrollBy(0,-130);
  $('#sCnt').textContent=`${findI+1}/${findRes.length}`;
  if(HLOK)CSS.highlights.set('atual',new Highlight(mkRange($('.tx',el),f.s,f.e)));
}

/* ---------- seleção e menu de marcação ---------- */
let SEL=null,hideT;
function hideSel(){$('#selbar').hidden=true;SEL=null}
document.addEventListener('selectionchange',()=>{
  if(mode!=='texto'||!cur)return;
  const s=getSelection();
  if(!s.rangeCount||s.isCollapsed){clearTimeout(hideT);hideT=setTimeout(hideSel,600);return}
  const r=s.getRangeAt(0);const tx=n=>(n.nodeType===1?n:n.parentElement)?.closest?.('.tx');
  const t1=tx(r.startContainer),t2=tx(r.endContainer);if(!t1||t1!==t2)return;
  const a=offOf(t1,r.startContainer,r.startOffset),b=offOf(t1,r.endContainer,r.endOffset);if(b<=a)return;
  SEL={k:t1.closest('.ar').dataset.k,s:a,e:b};clearTimeout(hideT);showSel();
});
function showSel(){
  const box=$('#selbar');box.hidden=false;
  box.innerHTML=`<div class="in"><div class="dots">${COLORS.map((n,i)=>`<button data-c="c${i}" aria-label="${S.leg['c'+i]||n}" title="${esc(S.leg['c'+i]||n)}" style="background:${DOT[i]}"></button>`).join('')}</div>
   <div class="acts"><button data-c="b"><b>N</b></button><button data-c="u" style="text-decoration:underline">S</button><button data-c="s" style="text-decoration:line-through">R</button><button data-c="nota">${ic('pen')}</button><button data-c="x">Limpar</button></div></div>`;
}
$('#selbar').addEventListener('pointerdown',e=>e.preventDefault());
$('#selbar').addEventListener('click',e=>{
  const b=e.target.closest('[data-c]');if(!b||!SEL)return;const c=b.dataset.c,st=stOf(cur.id),{k,s,e:en}=SEL;
  if(c==='nota'){const sel={...SEL};hideSel();getSelection().removeAllRanges();return openTextNote(sel.k,-1,sel)}
  let arr=st.hl[k]||[];
  if(c==='x')arr=clearRange(arr,s,en);
  else if(c==='b'||c==='u'||c==='s'){arr=covered(arr,s,en,c)?clearTypes(arr,s,en,c):addMark(arr,s,en,c)}
  else arr=addMark(arr,s,en,c);
  if(arr.length)st.hl[k]=arr;else delete st.hl[k];
  if(c==='x'){const tn=st.tn[k]||[];st.tn[k]=tn.filter(m=>m[1]<=s||m[0]>=en);if(!st.tn[k].length)delete st.tn[k]}
  save();rerenderArt(k);getSelection().removeAllRanges();hideSel();
});
function clearTypes(arr,s,e,t){const out=[];for(const[a,b,tt]of arr){if(tt!==t||b<=s||a>=e){out.push([a,b,tt]);continue}if(a<s)out.push([a,s,tt]);if(b>e)out.push([e,b,tt])}return out}

/* notas */
function openTextNote(k,i,sel){
  const st=stOf(cur.id);const ex=i>=0?(st.tn[k]||[])[i]:null;
  sheet(`<h2>Nota no texto · ${esc(artLabel(cur.byK[k]))}</h2>${ex?`<p class="sub" style="margin:0 0 8px">“${esc(cur.byK[k].plain.slice(ex[0],ex[1]).slice(0,140))}”</p>`:sel?`<p class="sub" style="margin:0 0 8px">“${esc(cur.byK[k].plain.slice(sel.s,sel.e).slice(0,140))}”</p>`:''}<textarea id="ntT" placeholder="Escreva a nota">${esc(ex?ex[2]:'')}</textarea><div class="row"><button class="btn pri" id="ntS">Salvar</button><button class="btn" data-close>Cancelar</button>${ex?'<button class="btn" id="ntD">Apagar</button>':''}</div>`,el=>{
    $('#ntT',el).focus();
    $('#ntS',el).onclick=()=>{const t=$('#ntT',el).value.trim();const a=st.tn[k]||[];if(ex){if(t)ex[2]=t;else a.splice(i,1)}else if(t&&sel){a.push([sel.s,sel.e,t]);a.sort((x,y)=>x[0]-y[0])}if(a.length)st.tn[k]=a;else delete st.tn[k];save();closeSheet();rerenderArt(k)};
    const d=$('#ntD',el);if(d)d.onclick=()=>{const a=st.tn[k];a.splice(i,1);if(!a.length)delete st.tn[k];save();closeSheet();rerenderArt(k)};
  });
}
function openArtMenu(k){
  const a=cur.byK[k],st=stOf(cur.id);if(!a)return;
  sheet(`<h2>${esc(artLabel(a))}</h2><button class="mi" data-m="fav" style="padding-left:4px">${st.fav[k]?icStarF:ic('star')}${st.fav[k]?'Remover dos favoritos':'Favoritar'}</button><button class="mi" data-m="lido" style="padding-left:4px">${ic('check')}${st.lido[k]?'Marcar como não lido':'Marcar como lido'}</button><button class="mi" data-m="an" style="padding-left:4px">${ic('pen')}${st.an[k]?'Editar anotação do artigo':'Anotar este artigo'}</button><button class="mi" data-m="ouvir" style="padding-left:4px">${ic('play')}Ouvir</button><button class="mi" data-m="copy" style="padding-left:4px">${ic('copy')}Copiar texto</button>${(st.hl[k]||[]).length?`<button class="mi" data-m="clr" style="padding-left:4px">${ic('trash')}Apagar marcações do artigo</button>`:''}`,el=>{
    el.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
      if(m==='fav'){if(st.fav[k])delete st.fav[k];else st.fav[k]=Date.now();save();closeSheet();rerenderArt(k);toast(st.fav[k]?'Favoritado':'Removido dos favoritos')}
      else if(m==='lido'){if(st.lido[k])delete st.lido[k];else st.lido[k]=1;save();closeSheet();rerenderArt(k)}
      else if(m==='an'){closeSheet();openArtNote(k)}
      else if(m==='ouvir'){closeSheet();speakArt(cur,a)}
      else if(m==='copy'){closeSheet();navigator.clipboard.writeText(`${cur.nome}, art. ${a.n}${a.p?' ('+a.p+')':''}\n`+a.l.map(s=>s.replace(CHRE,'').trim()).join('\n')).then(()=>toast('Artigo copiado'),()=>toast('Não deu para copiar'))}
      else if(m==='clr'){delete st.hl[k];save();closeSheet();rerenderArt(k)}};
  });
}
function openArtNote(k){
  const st=stOf(cur.id);
  sheet(`<h2>Anotação · ${esc(artLabel(cur.byK[k]))}</h2><textarea id="ntT" placeholder="Macete, súmula relacionada, dúvida…">${esc(st.an[k]||'')}</textarea><div class="row"><button class="btn pri" id="ntS">Salvar</button><button class="btn" data-close>Cancelar</button>${st.an[k]?'<button class="btn" id="ntD">Apagar</button>':''}</div>`,el=>{
    $('#ntT',el).focus();
    $('#ntS',el).onclick=()=>{const t=$('#ntT',el).value.trim();if(t)st.an[k]=t;else delete st.an[k];save();closeSheet();rerenderArt(k)};
    const d=$('#ntD',el);if(d)d.onclick=()=>{delete st.an[k];save();closeSheet();rerenderArt(k)};
  });
}
function openLegend(){
  sheet(`<h2>O que cada cor marca</h2><p class="sub" style="margin:0 0 6px">Opcional. Os nomes aparecem no PDF, na legenda e no fichamento por cor.</p>${COLORS.map((n,i)=>`<div class="row" style="margin-top:8px;flex-wrap:nowrap"><span style="width:28px;height:28px;border-radius:50%;background:${DOT[i]};flex:none"></span><input type="text" data-l="c${i}" placeholder="${n}" value="${esc(S.leg['c'+i]||'')}"></div>`).join('')}<div class="row"><button class="btn pri" id="lgS">Salvar</button><button class="btn" data-close>Fechar</button></div>`,el=>{
    $('#lgS',el).onclick=()=>{$$('[data-l]',el).forEach(i=>{const v=i.value.trim();if(v)S.leg[i.dataset.l]=v;else delete S.leg[i.dataset.l]});save();closeSheet();toast('Salvo')};
  });
}

/* ---------- aparência, backup, sobre ---------- */
function openLook(){
  sheet(`<h2>Aparência</h2><label>Tema</label><div class="seg" id="thm">${[['dark','Escuro'],['black','Preto'],['light','Claro']].map(([v,t])=>`<button data-t="${v}" class="${S.theme===v?'on':''}" style="flex:1">${t}</button>`).join('')}</div><label>Tamanho da letra: <b id="fsV">${S.fs}px</b></label><input type="range" min="14" max="30" value="${S.fs}" id="fsR" style="width:100%"><div class="sw" style="margin-top:12px"><span>Mostrar notas de alteração<br><span class="sub">“Redação dada pela Lei…”</span></span><input type="checkbox" id="chT" ${S.hidech?'':'checked'}></div><div class="row"><button class="btn" data-close>Fechar</button></div>`,el=>{
    el.querySelector('#thm').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;S.theme=b.dataset.t;save();applyTheme();$$('#thm button',el).forEach(x=>x.classList.toggle('on',x===b))};
    $('#fsR',el).oninput=e=>{S.fs=+e.target.value;$('#fsV',el).textContent=S.fs+'px';applyTheme();save()};
    $('#chT',el).onchange=e=>{S.hidech=!e.target.checked;const r=$('#rd');if(r)r.classList.toggle('nonotes',S.hidech);save()};
  });
}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
function openBackup(){
  sheet(`<h2>Backup</h2><p class="sub" style="margin:0">Seus grifos, notas, favoritos e leis importadas ficam só neste aparelho. Baixe um backup de vez em quando.</p><div class="row"><button class="btn pri" id="bkD">Baixar backup</button><label class="btn" style="display:inline-flex;align-items:center">Restaurar de arquivo<input type="file" id="bkF" accept=".json,application/json" hidden></label></div><label>Ou cole o texto de um backup</label><textarea id="bkT"></textarea><div class="row"><button class="btn" id="bkR">Restaurar</button><button class="btn" data-close>Fechar</button></div>`,el=>{
    $('#bkD',el).onclick=()=>{const imp={};S.impMeta.forEach(m=>imp[m.id]=impGet(m.id));dl(new Blob([JSON.stringify({v:2,S,imp})],{type:'application/json'}),'vade-mecum-backup-'+new Date().toISOString().slice(0,10)+'.json')};
    const rest=txt=>{try{const b=JSON.parse(txt);if(!b.S)throw 0;if(b.v===2||b.S.m)S=Object.assign(def(),b.S);if(b.v!==2)S=migrate(b.S);for(const[id,L]of Object.entries(b.imp||{}))if(L)impPut(id,L);save();applyTheme();cur=null;built=null;closeSheet();toast('Backup restaurado');route()}catch(e){toast('Backup inválido')}};
    $('#bkR',el).onclick=()=>rest($('#bkT',el).value);
    $('#bkF',el).onchange=async e=>{const f=e.target.files[0];if(f)rest(await f.text())};
  });
}
function migrate(o){ // backup da versão antiga (artefato do Claude)
  const n=def();n.fs=o.fs||18;n.hidech=!!o.hidech;n.impMeta=o.impMeta||[];n.last=o.last||null;
  for(const[id,st]of Object.entries(o.m||{})){const t=stOf2(n,id);t.fav=st.fav||{};t.lido=st.lido||{};t.an=st.nt||{};
    for(const[k,arr]of Object.entries(st.hl||{}))t.hl[k]=arr.map(([s,e,c])=>[s,e,mapOld[c]||c])}
  return n}
function stOf2(o,id){const x=(o.m[id]||={});for(const k of['hl','tn','an','fav','lido'])x[k]||={};return x}
function openAbout(){
  sheet(`<h2>Sobre os textos</h2><p style="margin:0 0 10px">Os textos vêm das versões compiladas do site do Planalto (Constituição, códigos e leis federais), capturadas em nov/2026. Os trechos revogados ficam de fora. Confira sempre o texto oficial antes de usar em peça ou prova.</p><p class="sub">Fontes do PDF: Source Serif 4 e Source Sans 3 (licença SIL OFL). Interface: Roboto (Apache 2.0).</p><div class="row"><button class="btn" data-close>Fechar</button></div>`);
}

/* ---------- favoritos / marcações de todas as leis ---------- */
async function openMarc(tab){
  const box=sheet(`<h2>Marcações</h2><div class="chips" style="padding:0 0 8px" id="mt">${[['fav','Favoritos'],['an','Notas'],['hl','Grifos']].map(([t,n])=>`<button class="chip${t===tab?' on':''}" data-t="${t}">${n}</button>`).join('')}</div><div id="mr"></div>`,el=>{
    el.addEventListener('click',e=>{const c=e.target.closest('#mt .chip');if(c){$$('#mt .chip',el).forEach(x=>x.classList.toggle('on',x===c));fill(c.dataset.t);return}const h=e.target.closest('[data-law]');if(h){closeSheet();nav(pathLaw(h.dataset.law,h.dataset.k))}});
  });
  async function fill(t){
    const r=$('#mr');r.innerHTML='<p class="empty">Carregando…</p>';let html='';
    for(const[id,st]of Object.entries(S.m)){
      const ks=Object.keys(st[t]||{});if(!ks.length||!metaOf(id))continue;let L;try{L=await getLaw(id)}catch(e){continue}
      const list=ks.map(k=>L.byK[k]).filter(Boolean).sort((a,b)=>L.arts.indexOf(a)-L.arts.indexOf(b));
      html+=`<div class="hdr" style="padding-left:0">${esc(L.nome)} · ${list.length}</div>`+list.map(a=>{let p;if(t==='an')p=st.an[a.k];else if(t==='hl')p=st.hl[a.k].filter(h=>/^c/.test(h[2])).map(([s,e])=>'“'+snip(a,s,e)+'”').join('  ');else p=a.plain.replace(CHRE,'').slice(0,140)+'…';return`<button class="hit" data-law="${id}" data-k="${esc(a.k)}"><b>${esc(artLabel(a))}</b><p>${esc(p)}</p></button>`}).join('');
    }
    r.innerHTML=html||`<p class="empty">${t==='fav'?'Toque no número de um artigo e escolha a estrela.':t==='an'?'Anote um artigo pelo menu do número dele.':'Selecione um trecho da lei e escolha uma cor.'}</p>`;
  }
  fill(tab);
}

/* ---------- busca em todas as leis ---------- */
function openGSearch(q0){
  sheet(`<h2>Buscar no texto das leis</h2><form id="gf" class="row" style="margin-top:0"><input type="search" id="gq" placeholder="Ex.: peculato, prazo de 15 dias" value="${esc(q0||'')}" style="flex:1" autocomplete="off"><button class="btn pri">Buscar</button></form><div class="chips" style="padding:10px 0 0"><button class="chip" id="gEd">Só artigos do edital</button></div><div id="gR"></div>`,el=>{
    let gEd=false;const run=async()=>{
      const raw=$('#gq',el).value.trim(),q=norm(raw),box=$('#gR',el);if(q.length<2){box.innerHTML='<p class="empty">Digite pelo menos 2 letras.</p>';return}
      let html='',n=0;const ids=allMeta().map(m=>m.id);
      for(let j=0;j<ids.length;j++){box.innerHTML=`<p class="empty">Procurando em ${esc(metaOf(ids[j]).nome)}…</p>`;let L;try{L=await getLaw(ids[j])}catch(e){continue}
        const hits=[];for(const a of L.arts){if(gEd&&!a.ed)continue;const i=a.np.indexOf(q);if(i<0&&!(a.r&&norm(a.r).includes(q)))continue;hits.push([a,i]);if(hits.length>=60)break}
        if(!hits.length)continue;n+=hits.length;
        html+=`<div class="hdr" style="padding-left:0">${esc(L.nome)} · ${hits.length}${hits.length>=60?'+':''}</div>`+hits.map(([a,i])=>{const T=a.l.join(' ');const di=i<0?-1:dIdx(a,i);let body;if(di<0)body=esc(T.slice(0,160));else{const s=Math.max(0,di-60),e2=Math.min(T.length,di+q.length+100);body=`${s?'…':''}${esc(T.slice(s,di))}<mark>${esc(T.slice(di,di+q.length))}</mark>${esc(T.slice(di+q.length,e2))}${e2<T.length?'…':''}`}return`<button class="hit" data-law="${L.id}" data-k="${esc(a.k)}"><b>${esc(artLabel(a))}</b>${a.r?` <span class="sub">${esc(a.r.replace(CHRE,'').trim())}</span>`:''}<p>${body}</p></button>`}).join('')}
      box.innerHTML=n?html:'<p class="empty">Nada encontrado.</p>';
    };
    $('#gf',el).onsubmit=e=>{e.preventDefault();run()};$('#gEd',el).onclick=e=>{gEd=!gEd;e.target.classList.toggle('on',gEd);run()};
    el.addEventListener('click',e=>{const h=e.target.closest('.hit');if(h){closeSheet();nav(pathLaw(h.dataset.law,h.dataset.k))}});
    if(q0)run();else $('#gq',el).focus();
  });
}
function dIdx(a,i){let acc=0,add=0;for(const l of a.l){if(i<acc+l.length)break;acc+=l.length;add++}return i+add}

/* ---------- áudio ---------- */
const TT={on:false,L:null,a:null,li:0,ci:0,rate:1,cont:true,u:null,paused:false};
const synth=window.speechSynthesis;let voice=null;
function pickVoice(){if(!synth)return;const vs=synth.getVoices();voice=vs.find(v=>/pt-BR/i.test(v.lang)&&/google|natural|luciana|francisca|antonio/i.test(v.name))||vs.find(v=>/pt[-_]BR/i.test(v.lang))||vs.find(v=>/^pt/i.test(v.lang))||null}
if(synth){pickVoice();synth.onvoiceschanged=pickVoice}
function clean(s){let out='';const map=[];const re=/\((?:Reda|Inclu|Vide|Vig|Revog|Renumer|Acresc|Express|Produ|Regulam|Promulg|Vetad)[^()]*(?:\([^()]*\)[^()]*)*\)+|§§|§|\bArts?\.|\bn[º°]|\bInc\./gi;let last=0,m;
  const push=(str,st,fixed)=>{for(let i=0;i<str.length;i++){out+=str[i];map.push(fixed??st+i)}};
  while(m=re.exec(s)){push(s.slice(last,m.index),last);const t=m[0];const rep=t[0]==='('?'':t==='§§'?'parágrafos ':t==='§'?'parágrafo ':/^arts/i.test(t)?'artigos':/^art/i.test(t)?'artigo':/^n/i.test(t)?'número':'inciso';push(rep,0,m.index);last=m.index+t.length}
  push(s.slice(last),last);map.push(s.length);return{txt:out,map}}
function chunks(t){const out=[];let s=0;while(s<t.length){let e=Math.min(t.length,s+220);if(e<t.length){const sub=t.slice(s,e);const p=Math.max(sub.lastIndexOf('; '),sub.lastIndexOf('. '),sub.lastIndexOf(', '),sub.lastIndexOf(': '));if(p>60)e=s+p+1}out.push([s,e]);s=e}return out}
function speakArt(L,a){
  if(!synth){toast('Leitura em voz alta indisponível neste navegador');return}
  TT.u=null;synth.cancel();Object.assign(TT,{on:true,L,a,li:0,ci:0,paused:false});updPlayer();speakNext();
}
const lineStart=(a,li)=>{let n=0;for(let i=0;i<li;i++)n+=a.l[i].length;return n};
function speakNext(){
  const a=TT.a;if(TT.li>=a.l.length)return nextArt();
  const{txt,map}=clean(a.l[TT.li]);const ch=chunks(txt);
  if(!txt.trim()||TT.ci>=ch.length){TT.li++;TT.ci=0;return speakNext()}
  const[cs,ce]=ch[TT.ci];const base=lineStart(a,TT.li);
  const u=new SpeechSynthesisUtterance(txt.slice(cs,ce));u.lang='pt-BR';if(voice)u.voice=voice;u.rate=TT.rate;
  u.onboundary=e=>{if(TT.u!==u||!HLOK)return;const i=cs+e.charIndex;const w=(txt.slice(i).match(/^[^\s,.;:]+/)||[''])[0].length||1;const el=document.getElementById(aid(a.k));if(!el||cur!==TT.L)return;CSS.highlights.set('fala',new Highlight(mkRange($('.tx',el),base+map[i],base+map[Math.min(i+w,map.length-1)])))};
  u.onend=()=>{if(TT.u!==u)return;TT.ci++;if(TT.ci>=ch.length){TT.li++;TT.ci=0}speakNext()};u.onerror=u.onend;
  TT.u=u;synth.speak(u);
}
function nextArt(){
  if(HLOK)CSS.highlights.delete('fala');const L=TT.L;
  if(TT.cont){let i=L.arts.indexOf(TT.a)+1;
    while(i<L.arts.length){const el=document.getElementById(aid(L.arts[i].k));if(cur===L&&el&&!el.hidden)break;if(cur!==L)break;i++}
    if(i<L.arts.length){TT.a=L.arts[i];TT.li=0;TT.ci=0;updPlayer();const el=document.getElementById(aid(TT.a.k));if(el&&cur===L){el.scrollIntoView({block:'start',behavior:'smooth'});}return speakNext()}}
  stopSpeak(false);
}
function stopSpeak(hide=true){TT.u=null;TT.on=false;if(synth)synth.cancel();if(HLOK)CSS.highlights.delete('fala');if(hide)TT.a=null;updPlayer()}
function updPlayer(){
  const p=$('#player');p.hidden=!TT.a;if(!TT.a)return;
  p.innerHTML=`<div class="in"><button class="ib" id="pPlay">${TT.on&&!TT.paused?ic('pause'):ic('play')}</button><div class="lb">${esc(TT.L.nome)} · Art. ${esc(TT.a.n)}<small>${TT.on&&!TT.paused?'Lendo…':'Pausado'}</small></div><button class="tg" id="pRate">${String(TT.rate).replace('.',',')}x</button><button class="tg${TT.cont?' on':''}" id="pCont">Seguir</button><button class="ib" id="pX">${ic('x')}</button></div>`;
}
$('#player').addEventListener('click',e=>{
  if(e.target.closest('#pPlay')){if(TT.on&&!TT.paused){TT.paused=true;TT.u=null;synth.cancel()}else if(TT.a){TT.paused=false;TT.on=true;speakNext()}updPlayer()}
  else if(e.target.closest('#pRate')){const r=[0.75,1,1.25,1.5,1.75,2];TT.rate=r[(r.indexOf(TT.rate)+1)%r.length];if(TT.on&&!TT.paused){TT.u=null;synth.cancel();speakNext()}updPlayer()}
  else if(e.target.closest('#pCont')){TT.cont=!TT.cont;updPlayer()}
  else if(e.target.closest('#pX'))stopSpeak(true);
});

/* ---------- importar lei ---------- */
const HEADJ=/^(PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|Se[çc][ãa]o|SUBSE[ÇC][ÃA]O|Subse[çc][ãa]o)(\s|$)/;
const ARTJ=/^Art(?:igo)?\.?\s*(\d{1,3}(?:\.\d{3})|\d+)\s*(?:[º°o](?![a-z]))?\.?\s*((?:-[A-Z](?![a-z]))*)/;
const lvJ=w=>{w=norm(w);return w.startsWith('parte')?0:w.startsWith('livro')?1:w.startsWith('titulo')?2:w.startsWith('capitulo')?3:w.startsWith('subse')?5:4};
function parseText(txt){
  const lines=txt.split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);const itens=[],seen={};let c2=null,part='',started=false;
  for(let i=0;i<lines.length;i++){const s=lines[i];
    if(/^(Pal[áa]cio dos Bandeirantes|Bras[íi]lia, \d|Rio de Janeiro, \d|S[ãa]o Paulo, \d)/.test(s)){c2=null;continue}
    if(HEADJ.test(s)){started=true;let t=s;const nx=lines[i+1];if(nx&&!ARTJ.test(nx)&&!HEADJ.test(nx)&&nx.length<160&&t.split(' ').length<=3){t+=' — '+nx;i++}if(/TRANSIT/i.test(t))part='DT';itens.push({t:'h',v:lvJ(s),x:t});c2=null;continue}
    const m=s.match(ARTJ);
    if(m){started=true;const n=m[1].replace('.','')+(m[2]||'').replace(/\s/g,'');const key=(part?part+':':'')+n;c2={t:'a',n,l:[s]};if(part)c2.p=part;if(key in seen)itens[seen[key]]=c2;else{seen[key]=itens.length;itens.push(c2)}continue}
    if(started&&c2)c2.l.push(s)}
  return itens}
function htmlToText(h){const d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('strike,s,del,script,style,head').forEach(x=>x.remove());d.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));d.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,tr,table,center,blockquote').forEach(b=>b.append('\n'));return(d.body?d.body.textContent:'').replace(/ /g,' ').replace(/\n\s*\n+/g,'\n')}
function openImport(id){
  const it=id&&edItem(id),p=it&&it.imp||{};
  sheet(`<h2>Importar lei</h2><p class="sub" style="margin:0">Abra a lei no site oficial, selecione tudo, copie e cole abaixo. Trechos riscados (revogados) são descartados. Também dá para enviar a página salva (.html ou .txt).</p>${p.url?`<p style="margin:8px 0 0"><a href="${esc(p.url)}" target="_blank" rel="noopener" style="color:var(--acc)">Abrir o texto oficial</a></p>`:''}
  <label>Nome</label><input type="text" id="iNome" value="${esc(p.nome||'')}"><div class="row" style="flex-wrap:nowrap"><div style="flex:1"><label>Sigla</label><input type="text" id="iSig" value="${esc(p.sigla||'')}"></div><div style="flex:1"><label>Referência</label><input type="text" id="iRef" value="${esc(p.ref||'')}"></div></div>
  <label>Texto da lei</label><textarea id="iTx" placeholder="Cole aqui o texto completo"></textarea><div class="row"><label class="btn" style="display:inline-flex;align-items:center;margin:0">Enviar arquivo<input type="file" id="iFile" accept=".html,.htm,.txt" hidden></label><span class="sub" id="iPrev">Nenhum artigo ainda.</span></div><div class="row"><button class="btn pri" id="iOk" disabled>Salvar lei</button><button class="btn" data-close>Cancelar</button></div>`,el=>{
    const ta=$('#iTx',el);let parsed=[];
    const prev=()=>{parsed=parseText(ta.value);const na=parsed.filter(x=>x.t==='a').length;$('#iPrev',el).textContent=na?`${na} artigos encontrados.`:'Nenhum artigo reconhecido ainda.';$('#iOk',el).disabled=!na};
    ta.addEventListener('paste',e=>{const h=e.clipboardData&&e.clipboardData.getData('text/html');if(!h)return setTimeout(prev,50);e.preventDefault();ta.setRangeText(htmlToText(h),ta.selectionStart,ta.selectionEnd,'end');prev()});
    ta.addEventListener('input',()=>{clearTimeout(ta._t);ta._t=setTimeout(prev,400)});
    $('#iFile',el).onchange=async e=>{const f=e.target.files[0];if(!f)return;const buf=await f.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(x){t=new TextDecoder('windows-1252').decode(buf)}ta.value=/<html|<body|<p[\s>]/i.test(t)?htmlToText(t):t;prev()};
    $('#iOk',el).onclick=()=>{
      const sig=$('#iSig',el).value.trim()||'Lei importada';const lid=id||('imp'+norm(sig).replace(/[^a-z0-9]/g,'').slice(0,20)+Date.now().toString(36).slice(-3));
      const L={id:lid,nome:$('#iNome',el).value.trim()||sig,sigla:sig,ref:$('#iRef',el).value.trim(),url:p.url||'',itens:parsed};const arts=parsed.filter(x=>x.t==='a');
      if(!impPut(lid,L)){toast('Sem espaço no aparelho para esta lei');return}
      delete cache[lid];S.impMeta=S.impMeta.filter(m=>m.id!==lid);
      S.impMeta.push({id:lid,nome:L.nome,sigla:L.sigla,ref:L.ref,arts:arts.length,ed:arts.filter(a=>inEdK(lid,(a.p?a.p+':':'')+a.n)).length});
      save();closeSheet();toast('Lei importada');renderHome();
    };
  });
}

/* ---------- folhas e avisos ---------- */
function sheet(html,onMount){$('#sheetIn').innerHTML=html;$('#sheet').hidden=false;onMount&&onMount($('#sheetIn'));return $('#sheetIn')}
function closeSheet(){$('#sheet').hidden=true;$('#sheetIn').innerHTML=''}
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('[data-close]'))closeSheet()});
let toastT;function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2200)}

/* ---------- PDF (carregado sob demanda) ---------- */
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
async function openPdf(id){
  if(!cur||cur.id!==id){try{cur=await getLaw(id)}catch(e){toast('Lei não encontrada');return nav('/')}built=null}
  if(!S.tabs.includes(id)){S.tabs.push(id);save()}
  show('pdf');views.pdf.innerHTML='<p class="empty">Preparando…</p>';
  try{if(!window.jspdf)await loadScript('vendor/jspdf.umd.min.js');if(!window.VMPDF)await loadScript('pdf.js?v=1')}catch(e){views.pdf.innerHTML='<p class="empty">Não consegui carregar o gerador de PDF. Abra o app uma vez com internet.</p>';return}
  VMPDF.screen(views.pdf,cur);
}
function snip(a,s,e){let off=0,out=[];for(const l of a.l){const x=Math.max(s,off),y=Math.min(e,off+l.length);if(y>x)out.push(l.slice(x-off,y-off));off+=l.length}return out.join(' ').replace(CHRE,'').replace(/\s+/g,' ').trim()}
window.VM={snip,get S(){return S},save,getLaw,metaOf,stOf,COLORS,DOT,CHRE,artLabel,nav,toast,sheet,closeSheet,esc,ic,icStarF,dl,openLegend,norm,pathLaw,get cur(){return cur},filtOk,inEdK};

/* ---------- início ---------- */
applyTheme();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
Promise.all([fetch('data/index.json').then(r=>r.json()),fetch('data/edital.json').then(r=>r.json())]).then(([i,e])=>{IDX=i;EDS=e.editais||[Object.assign({id:'tjsp'},e)];route()}).catch(()=>{views.home.hidden=false;views.home.innerHTML='<p class="empty">Não consegui carregar as leis. Verifique a conexão.</p>'});
updPlayer();renderTabs();
})();
