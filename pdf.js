'use strict';
(()=>{
const V=window.VM,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=V.esc,ic=V.ic;
const MODELS=[
 ['classico','Clássico','Com cara de livro, em uma, duas ou três colunas. As notas vão no rodapé ou no texto.'],
 ['pautada','Coluna pautada','A lei de um lado e uma coluna pautada do outro. Suas anotações entram na altura do artigo.'],
 ['caderno','Lei + caderno','A lei de um lado e uma página pontilhada do outro, para resumir e fazer esquemas à mão.'],
 ['compacto','Compacto','Três colunas com letra menor, para gastar menos páginas.'],
 ['comentado','Comentado','A lei de um lado e, ao lado de cada artigo, as suas anotações em caixas.'],
 ['fichamento','Fichamento por cor','Só o que você grifou, separado por cor. Usa os nomes que você deu às cores.'],
 ['cartoes','Cartões de revisão','Um cartão por artigo, em folha de corte, para revisar.'],
 ['intercalada','Folha intercalada','Cada página da lei seguida de uma folha pautada em branco.'],
 ['escura','Tela escura','Fundo escuro para ler na tela sem cansar a vista.']];
const LIGHT=['#ffe98a','#b6e8f2','#e6d0fb','#c2f2c9','#ffdfb8','#ffd2d2','#a9f2de','#b8d2ff','#d3c9ff','#fccdeb','#ecdcc5','#f3c4cd'];
const DARK=['#6b5a1a','#2f5560','#4e3a5f','#2f5035','#5a4326','#5c3434','#28514a','#2e3d66','#3d3866','#5e3a52','#4d4234','#543540'];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const DEFOPT={model:'classico',orient:'p',cols:1,size:'M',colors:Array(12).fill(true),bold:true,under:true,strike:true,tnotes:true,where:'rodape',anotes:true,legend:true,scope:'todos',pick:[]};

function thumb(id){
  const L='#c9c5d0',Y='#f2d96b',G='#a9dd9a',B='#9db7ee',R='#a55b69';
  const lines=(x,y,w,n,hl=[])=>Array.from({length:n},(_,i)=>`<rect x="${x}" y="${y+i*6}" width="${w-(i%5===4?w*.3:0)}" height="2.4" rx="1" fill="${hl.includes(i)?(i%2?G:Y):L}"/>`).join('');
  let inner='',bg='#fff';
  if(id==='classico')inner=`<rect x="10" y="9" width="30" height="5" rx="1" fill="${R}"/>${lines(10,20,60,13,[1,4,7,10])}`;
  if(id==='pautada')inner=lines(8,12,38,15,[2,6,10])+`<rect x="52" y="8" width="20" height="96" fill="#f4f6fb"/>`+Array.from({length:14},(_,i)=>`<rect x="52" y="${16+i*6.6}" width="20" height="0.7" fill="#9db7ee"/>`).join('')+`<rect x="54" y="8" width="0.8" height="96" fill="#e58b8b"/>`;
  if(id==='caderno')inner=lines(8,12,38,15,[2,6,10])+Array.from({length:12},(_,r)=>Array.from({length:6},(_,c)=>`<circle cx="${54+c*3.6}" cy="${14+r*7}" r=".6" fill="#aaa"/>`).join('')).join('');
  if(id==='compacto')inner=[0,1,2].map(c=>lines(7+c*24,12,19,15,[2+c,7+c,11])).join('');
  if(id==='comentado')inner=lines(8,12,40,15,[2,6,10])+[0,1,2].map(i=>`<rect x="54" y="${14+i*22}" width="18" height="14" rx="2" fill="#f1dede"/>`).join('');
  if(id==='fichamento')inner=[[Y,0],[G,34],[B,66]].map(([c,y])=>`<rect x="10" y="${12+y*.9}" width="16" height="4" rx="1.5" fill="${c}"/>`+[0,1,2].map(i=>`<rect x="18" y="${20+y*.9+i*5}" width="46" height="2.4" rx="1" fill="${c}"/><rect x="18" y="${20+y*.9+i*5}" width="46" height="2.4" rx="1" fill="${c}" opacity=".6"/>`).join('')).join('');
  if(id==='cartoes')inner=`<rect x="8" y="8" width="64" height="96" fill="none" stroke="#999" stroke-width=".6"/><path d="M40 8v96M8 40h64M8 72h64" stroke="#999" stroke-width=".6"/>`+[0,1].flatMap(c=>[0,1,2].map(r=>`<rect x="${12+c*32}" y="${12+r*32}" width="12" height="3" rx="1" fill="${R}"/>${lines(12+c*32,19+r*32,22,3)}`)).join('');
  if(id==='intercalada')return `<svg viewBox="0 0 80 112"><rect x="2" y="12" width="36" height="88" fill="#fff"/>${lines(6,18,28,12,[1,5])}<rect x="42" y="12" width="36" height="88" fill="#fff"/>${Array.from({length:13},(_,i)=>`<rect x="42" y="${22+i*6}" width="36" height="0.6" fill="#9db7ee"/>`).join('')}<rect x="47" y="12" width=".8" height="88" fill="#e58b8b"/></svg>`;
  if(id==='escura'){bg='#18181c';inner=`<rect x="10" y="9" width="30" height="5" rx="1" fill="${R}"/>${lines(10,20,60,13,[1,4,7,10]).replaceAll(L,'#6d6d78')}`}
  return `<svg viewBox="0 0 80 112"><rect width="80" height="112" rx="3" fill="${bg}"/>${inner}</svg>`;
}

/* ============ tela de opções ============ */
function screen(view,L){
  const S=V.S;const o=S.pdf=Object.assign({},DEFOPT,S.pdf||{});if(!Array.isArray(o.colors)||o.colors.length!==12)o.colors=Array(12).fill(true);
  const st=V.stOf(L.id);
  const nTn=Object.values(st.tn).reduce((n,a)=>n+a.length,0),nAn=Object.keys(st.an).length;
  const withMk=L.arts.filter(a=>st.hl[a.k]||st.tn[a.k]||st.an[a.k]).length;
  const usedC=new Set();Object.values(st.hl).forEach(a=>a.forEach(h=>/^c\d+$/.test(h[2])&&usedC.add(+h[2].slice(1))));
  const sel=()=>o.scope==='todos'?L.arts.length:o.scope==='marc'?withMk:o.pick.length;
  const render=()=>{
    const sy=view.scrollTop,mx=(view.querySelector('#mods')||{}).scrollLeft||0;draw();view.scrollTop=sy;const mm=view.querySelector('#mods');if(mm)mm.scrollLeft=mx;};
  const draw=()=>{
    const md=MODELS.find(m=>m[0]===o.model);
    view.innerHTML=`<div class="ph"><button class="rb" id="pX" aria-label="Fechar">${ic('x')}</button><h1>Exportar em PDF</h1></div>
    <div class="sec">Modelo</div><div class="grpc" style="padding:0 0 8px"><div class="models" id="mods">${MODELS.map(([id,n])=>`<button class="mdl${id===o.model?' on':''}" data-m="${id}">${thumb(id)}${n}</button>`).join('')}</div><p class="hint" style="margin:6px 18px 8px">${esc(md[2])}</p></div>
    <div class="sec">Página</div><div class="grpc">
     <div class="sw"><b>Orientação</b><div class="seg" data-o="orient">${[['p','Retrato'],['l','Paisagem']].map(([v,t])=>`<button data-v="${v}" class="${o.orient===v?'on':''}">${t}</button>`).join('')}</div></div>
     <div class="sw"><b>Colunas do texto</b><div class="seg" data-o="cols">${[1,2,3].map(v=>`<button data-v="${v}" class="${o.cols===v?'on':''}">${v}</button>`).join('')}</div></div>
     <div class="sw"><b>Tamanho da letra</b><div class="seg" data-o="size">${['P','M','G'].map(v=>`<button data-v="${v}" class="${o.size===v?'on':''}">${v}</button>`).join('')}</div></div></div>
    <div class="sec">Marcações</div><div class="grpc"><div class="cols">${V.COLORS.map((n,i)=>`<button class="cd${o.colors[i]?'':' off'}" data-c="${i}" aria-label="${esc(S.leg['c'+i]||n)}" style="background:${V.DOT[i]}">${o.colors[i]&&usedC.has(i)?'✓':''}</button>`).join('')}</div>
     ${[['bold','Negrito'],['under','Sublinhado'],['strike','Riscado']].map(([k,t])=>`<div class="sw" data-t="${k}"><b>${t}</b>${o[k]?`<span class="tgl on">${ic('check')}</span>`:'<span class="tgl"></span>'}</div>`).join('')}</div>
    ${usedC.size?'':'<p class="hint">Esta lei ainda não tem texto marcado com cores.</p>'}
    <div class="sec">Notas</div><div class="grpc">
     <div class="sw" data-t="tnotes"><span><b>Notas do texto</b><br><span class="sub">${nTn?nTn+' nesta lei':'Nenhuma nesta lei'}</span></span>${o.tnotes?`<span class="tgl on">${ic('check')}</span>`:'<span class="tgl"></span>'}</div>
     <div class="sw"><b>Onde vão as notas</b><div class="seg" data-o="where">${[['rodape','Rodapé'],['texto','No texto']].map(([v,t])=>`<button data-v="${v}" class="${o.where===v?'on':''}">${t}</button>`).join('')}</div></div>
     <div class="sw" data-t="anotes"><span><b>Anotações dos artigos</b><br><span class="sub">${nAn?nAn+' nesta lei':'Nenhuma nesta lei'}</span></span>${o.anotes?`<span class="tgl on">${ic('check')}</span>`:'<span class="tgl"></span>'}</div>
     <div class="sw" data-t="legend"><b>Legenda das cores</b>${o.legend?`<span class="tgl on">${ic('check')}</span>`:'<span class="tgl"></span>'}</div>
     <div class="sw" id="bLeg" style="cursor:pointer"><b style="color:var(--mut)">O que cada cor marca</b><span class="sub">Opcional ›</span></div></div>
    <p class="hint">${o.where==='rodape'?'As notas vão no rodapé da página.':'As notas vão logo depois do parágrafo.'}</p>
    <div class="sec">Artigos</div><div class="grpc">
     <div class="sw" data-s="todos" style="cursor:pointer"><span><b>Todos os artigos</b><br><span class="sub">${L.arts.length} artigos</span></span>${o.scope==='todos'?`<span class="tgl on">${ic('check')}</span>`:''}</div>
     <div class="sw" data-s="marc" style="cursor:pointer;${withMk?'':'opacity:.5'}"><span><b>Com marcações ou notas</b><br><span class="sub">${withMk} artigos</span></span>${o.scope==='marc'?`<span class="tgl on">${ic('check')}</span>`:''}</div>
     <div class="sw" data-s="esc" style="cursor:pointer"><span><b>Escolher artigos</b><br><span class="sub">${o.scope==='esc'?o.pick.length+' escolhidos':'Com filtro, como na lista de artigos'}</span></span><span class="sub">›</span></div></div>
    <button class="gen" id="gen"${sel()?'':' disabled'}>Gerar PDF</button><p class="hint" style="text-align:center">Vão ${sel()} artigos de ${esc(L.nome)}.</p>`;
  };
  render();
  view.onclick=e=>{
    if(e.target.closest('#pX'))return V.nav(V.pathLaw(L.id,''));
    const m=e.target.closest('[data-m]');if(m){o.model=m.dataset.m;if(o.model==='compacto'){o.cols=3}V.save();render();return}
    const sg=e.target.closest('.seg [data-v]');if(sg){const k=sg.parentElement.dataset.o;const v=sg.dataset.v;o[k]=k==='cols'?+v:v;V.save();render();return}
    const c=e.target.closest('[data-c]');if(c){o.colors[+c.dataset.c]=!o.colors[+c.dataset.c];V.save();render();return}
    const t=e.target.closest('[data-t]');if(t){o[t.dataset.t]=!o[t.dataset.t];V.save();render();return}
    if(e.target.closest('#bLeg'))return V.openLegend();
    const sc=e.target.closest('[data-s]');if(sc){const s=sc.dataset.s;if(s==='marc'&&!withMk)return V.toast('Nenhum artigo marcado ainda');if(s==='esc')return pickArts(L,o,()=>{o.scope='esc';V.save();render()});o.scope=s;V.save();render();return}
    if(e.target.closest('#gen'))run(view,L,o);
  };
}
function pickArts(L,o,done){
  const st=V.stOf(L.id);let q='';const set=new Set(o.pick);
  const html=()=>{const f=V.norm(q).replace(/\s/g,'');const list=L.arts.filter(a=>!f||V.norm(a.k).replace(/[:\-]/g,'').startsWith(f.replace(/[:\-]/g,'')));return`<h2>Escolher artigos</h2><input type="search" id="pq" placeholder="Número do artigo" value="${esc(q)}"><div class="row" style="margin-top:8px"><button class="btn" id="pAll">Marcar visíveis</button><button class="btn" id="pEd">Do edital</button><button class="btn" id="pNo">Limpar</button></div><div style="max-height:46vh;overflow:auto;margin-top:8px">${list.slice(0,400).map(a=>`<label class="sw" style="margin:0;font-size:16px;color:var(--ink2)"><span>${esc(V.artLabel(a))}${st.hl[a.k]?' ●':''}</span><input type="checkbox" data-k="${esc(a.k)}" ${set.has(a.k)?'checked':''}></label>`).join('')}${list.length>400?'<p class="sub">Mostrando 400. Refine a busca.</p>':''}</div><div class="row"><button class="btn pri" id="pOk">Usar ${set.size} artigos</button><button class="btn" data-close>Cancelar</button></div>`};
  const el=V.sheet(html(),null);
  const redo=()=>{const p=el.scrollTop;el.innerHTML=html();el.scrollTop=p;const i=$('#pq',el);if(q){i.focus();i.setSelectionRange(q.length,q.length)}};
  el.onclick=e=>{
    const ck=e.target.closest('[data-k]');if(ck){ck.checked?set.add(ck.dataset.k):set.delete(ck.dataset.k);$('#pOk',el).textContent=`Usar ${set.size} artigos`;return}
    if(e.target.id==='pAll'){$$('[data-k]',el).forEach(c=>set.add(c.dataset.k));redo()}
    if(e.target.id==='pNo'){set.clear();redo()}
    if(e.target.id==='pEd'){L.arts.filter(a=>a.ed).forEach(a=>set.add(a.k));redo()}
    if(e.target.id==='pOk'){o.pick=L.arts.filter(a=>set.has(a.k)).map(a=>a.k);V.closeSheet();done()}
  };
  el.oninput=e=>{if(e.target.id==='pq'){q=e.target.value;redo()}};
}

/* ============ geração ============ */
const fontCache={};
async function loadFonts(doc){
  const files=[['Serif','normal','SourceSerif4-Regular'],['Serif','bold','SourceSerif4-Bold'],['Serif','italic','SourceSerif4-It'],['Serif','bolditalic','SourceSerif4-BoldIt'],['Sans','normal','SourceSans3-Regular'],['Sans','bold','SourceSans3-Bold'],['Sans','italic','SourceSans3-It']];
  for(const[fam,sty,f]of files){
    if(!fontCache[f]){const buf=await fetch('fonts/'+f+'.ttf').then(r=>r.arrayBuffer());let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));fontCache[f]=btoa(s)}
    doc.addFileToVFS(f+'.ttf',fontCache[f]);doc.addFont(f+'.ttf',fam,sty);
  }
}
async function run(view,L,o){
  const btn=$('#gen',view);btn.disabled=true;btn.textContent='Gerando…';
  await new Promise(r=>setTimeout(r,30));
  try{
    const keys=o.scope==='todos'?L.arts.map(a=>a.k):o.scope==='marc'?L.arts.filter(a=>{const s=V.stOf(L.id);return s.hl[a.k]||s.tn[a.k]||s.an[a.k]}).map(a=>a.k):o.pick;
    const doc=await build(L,o,keys,p=>{btn.textContent=`Gerando… ${p}%`});
    const blob=doc.output('blob');const name=(L.nome.replace(/[^\p{L}\p{N} ._-]/gu,'')+' - '+MODELS.find(m=>m[0]===o.model)[1]+'.pdf');
    done(view,L,o,blob,doc.getNumberOfPages(),name);
  }catch(e){console.error(e);V.toast('Não consegui gerar o PDF: '+(e.message||e));btn.disabled=false;btn.textContent='Gerar PDF'}
}
function done(view,L,o,blob,pages,name){
  const url=URL.createObjectURL(blob);const file=new File([blob],name,{type:'application/pdf'});
  const canShare=navigator.canShare&&navigator.canShare({files:[file]});
  view.innerHTML=`<div class="ph"><button class="rb" id="pX" aria-label="Voltar">${ic('back')}</button><h1>PDF pronto</h1></div><div class="card" style="text-align:center;padding:28px 16px"><div style="font-size:54px">📄</div><h3 style="margin-top:8px">${esc(name)}</h3><p class="sub">${pages} páginas · ${(blob.size/1048576).toFixed(1).replace('.',',')} MB</p></div>
  <div style="padding:0 16px"><button class="gen" id="dl" style="margin:8px 0;width:100%">Baixar PDF</button>${canShare?'<button class="btn wide" id="sh" style="margin:8px 0">Compartilhar</button>':''}<button class="btn wide" id="op" style="margin:8px 0">Abrir</button></div>`;
  view.onclick=e=>{
    if(e.target.closest('#pX'))return screen(view,L);
    if(e.target.id==='dl')V.dl(blob,name);
    if(e.target.id==='sh')navigator.share({files:[file],title:name}).catch(()=>{});
    if(e.target.id==='op')window.open(url,'_blank');
  };
}

async function build(L,o,keys,prog){
  const{jsPDF}=window.jspdf;const land=o.orient==='l';
  const doc=new jsPDF({unit:'pt',format:'a4',orientation:land?'landscape':'portrait',compress:true});
  await loadFonts(doc);
  const PW=doc.internal.pageSize.getWidth(),PH=doc.internal.pageSize.getHeight();
  const dark=o.model==='escura';
  const T=dark?{bg:hex('#17171b'),ink:hex('#dedee3'),mut:hex('#8c8c96'),acc:hex('#e08a9a'),rule:hex('#3a3a44'),nt:hex('#8c8c96')}:{bg:null,ink:hex('#1d1d22'),mut:hex('#6b6b75'),acc:hex('#9b3f52'),rule:hex('#c9d3ea'),nt:hex('#7a7a84')};
  const BG=(dark?DARK:LIGHT).map(hex);
  let base={P:9,M:10.5,G:12.2}[o.size];if(o.model==='compacto')base*=.86;
  const cols=o.model==='compacto'?3:(['pautada','caderno','comentado'].includes(o.model)?1:o.cols);
  const MX=o.model==='compacto'?30:44,MT=52,MB=48,GUT=16;
  const st=V.stOf(L.id);
  const widths=new Map();
  const mw=(f,s,sz,t)=>{const k=f+s+sz+t;let w=widths.get(k);if(w===undefined){doc.setFont(f,s);doc.setFontSize(sz);w=doc.getTextWidth(t);widths.set(k,w)}return w};

  /* geometria por modelo */
  const side=['pautada','caderno','comentado'].includes(o.model);
  const lawW=side?(PW-2*MX)*(land?.6:.56):PW-2*MX;
  const sideX=MX+lawW+18,sideW=PW-MX-sideX;
  const colW=(lawW-(cols-1)*GUT)/cols;
  const lh=base*1.4;
  let page=0,ci=0,y=MT,foot=[],footH=0,sideY=MT,noteN=0;
  const FS=base*.8,FL=FS*1.3;
  const limit=()=>PH-MB-footH;
  const colX=()=>MX+ci*(colW+GUT);
  function pageBase(){
    if(T.bg){doc.setFillColor(...T.bg);doc.rect(0,0,PW,PH,'F')}
    doc.setFont('Sans','normal');doc.setFontSize(7.5);doc.setTextColor(...T.mut);
    doc.text(L.nome,MX,26);doc.text(String(doc.getNumberOfPages()),PW-MX,26,{align:'right'});
    doc.setDrawColor(...T.rule);doc.setLineWidth(.4);doc.line(MX,32,PW-MX,32);
  }
  function sideBase(){
    if(o.model==='pautada'){doc.setDrawColor(...hex('#b9c7e6'));doc.setLineWidth(.4);for(let yy=MT+lh;yy<PH-MB;yy+=lh*1.15)doc.line(sideX,yy,PW-MX,yy);doc.setDrawColor(...hex('#e58b8b'));doc.line(sideX+10,MT-6,sideX+10,PH-MB)}
    if(o.model==='caderno'){doc.setFillColor(150,150,160);for(let yy=MT;yy<PH-MB;yy+=14)for(let xx=sideX+4;xx<PW-MX;xx+=14)doc.circle(xx,yy,.55,'F')}
  }
  function drawFoot(){
    if(!foot.length)return;
    const w=lawW;let yy=PH-MB-footH+4;
    doc.setDrawColor(...T.rule);doc.setLineWidth(.5);doc.line(MX,yy-3,MX+90,yy-3);
    doc.setFont('Serif','normal');doc.setFontSize(FS);doc.setTextColor(...T.ink);
    for(const n of foot){for(const[i,ln]of n.lines.entries()){doc.text((i?'   ':n.n+' ')+ln,MX,yy+FS);yy+=FL}yy+=2}
  }
  function newPage(first){
    if(!first){drawFoot();if(o.model==='intercalada')ruledPage()}
    if(!first||page>0)doc.addPage();page++;foot=[];footH=0;ci=0;y=MT;sideY=MT;pageBase();sideBase();
  }
  function ruledPage(){
    doc.addPage();if(T.bg){doc.setFillColor(...T.bg);doc.rect(0,0,PW,PH,'F')}
    doc.setDrawColor(...hex('#b9c7e6'));doc.setLineWidth(.4);for(let yy=MT;yy<PH-MB;yy+=lh*1.25)doc.line(MX,yy,PW-MX,yy);
    doc.setDrawColor(...hex('#e58b8b'));doc.line(MX+26,MT-10,MX+26,PH-MB);
  }
  function nextFrame(){if(!side&&ci<cols-1){ci++;y=MT}else newPage()}
  function ensure(h){if(y+h>limit()){nextFrame()}}

  /* tokens */
  const cm=h=>/^c\d+$/.test(h[2]);
  const snip=(a,s,e)=>V.snip(a,s,e);
  function segmentsFor(a,li){
    // devolve [{t,st}] do parágrafo li do artigo a, com marcas aplicadas
    let off=0;for(let i=0;i<li;i++)off+=a.l[i].length;
    const txt=a.l[li],end=off+txt.length;
    const hl=(st.hl[a.k]||[]),tn=o.tnotes?(st.tn[a.k]||[]):[];
    const bs=new Set([0,txt.length]);
    const addB=x=>{if(x>off&&x<end)bs.add(x-off)};
    hl.forEach(h=>{addB(h[0]);addB(h[1])});tn.forEach(h=>{addB(h[0]);addB(h[1])});
    const nts=[];txt.replace(V.CHRE,(m,i)=>{nts.push([i,i+m.length])});nts.forEach(([s,e])=>{bs.add(s);bs.add(e)});
    let pre=0;if(li===0){const m=txt.match(/^(Art(?:igo)?\.?\s*[\d.]+\s*[º°o]?(?:-[A-Z])*\s*[.\-–—]?)/);if(m){pre=m[1].length;bs.add(pre)}}
    const B=[...bs].sort((x,y)=>x-y);const out=[];
    for(let i=0;i<B.length-1;i++){
      const s=B[i],e=B[i+1];if(e<=s)continue;const g=off+s,h2=off+e;
      const sty={bold:s<pre,it:false,color:T.ink,bg:null,u:false,s:false,sz:base,nt:false,sup:0};
      if(nts.some(([x,y2])=>s>=x&&e<=y2)){sty.nt=true;sty.color=T.nt;sty.sz=base*.86}
      for(const h of hl){if(h[0]<=g&&h[1]>=h2){
        if(cm(h)){const ci2=+h[2].slice(1);if(o.colors[ci2])sty.bg=BG[ci2]}
        else if(h[2]==='b'&&o.bold)sty.bold=true;else if(h[2]==='u'&&o.under)sty.u=true;else if(h[2]==='s'&&o.strike)sty.s=true}}
      let supN=0;tn.forEach((h,ix)=>{if(h[1]===h2&&h[0]<h2)supN=ix+1});
      out.push({t:txt.slice(s,e),st:sty,note:supN?{ix:supN-1}:null});
    }
    return out;
  }
  function tokenize(segs,a){
    const toks=[];
    for(const sg of segs){
      const parts=sg.t.split(/(\s+)/);
      for(const p of parts){if(!p)continue;
        if(/^\s+$/.test(p)){if(toks.length)toks[toks.length-1].sp=(toks[toks.length-1].sp||0)+1;else toks.push({t:'',w:0,st:sg.st,sp:1});continue}
        toks.push({t:p,st:sg.st,sp:0});
      }
      if(sg.note&&toks.length){toks[toks.length-1].note=sg.note.ix}
    }
    return toks;
  }
  const fname=st=>st.bold&&st.it?'bolditalic':st.bold?'bold':st.it?'italic':'normal';
  function measure(tk){const s=tk.st;tk.w=mw('Serif',fname(s),s.sz,tk.t);tk.sw=tk.sp?mw('Serif',fname(s),s.sz,' ')*tk.sp:0;if(tk.note!==undefined){tk.nw=mw('Sans','bold',s.sz*.62,String(tk.note+1))+1}}
  function wrap(toks,w,ind1,ind2){
    toks.forEach(measure);const lines=[];let cur=[],x=ind1,wid=w-ind1;
    for(const tk of toks){
      const need=tk.w+(tk.nw||0);
      if(cur.length&&x+need>wid+ (ind1-ind1)+0.01&&x>ind1-0.01+0){ // quebra
        lines.push({tk:cur,ind:lines.length?ind2:ind1});cur=[];x=ind2;wid=w-ind2-0;
        // ajusta largura para próxima
      }
      cur.push(tk);x+=need+tk.sw;
    }
    if(cur.length)lines.push({tk:cur,ind:lines.length?ind2:ind1});
    return lines;
  }
  // wrap com largura útil correta (x já inclui indent)
  function wrap2(toks,w,ind1,ind2){
    toks.forEach(measure);const lines=[];let cur=[],x=0,ind=ind1;
    for(const tk of toks){const need=tk.w+(tk.nw||0);
      if(cur.length&&ind+x+need>w+.01){lines.push({tk:cur,ind});cur=[];x=0;ind=ind2}
      cur.push(tk);x+=need+tk.sw}
    if(cur.length)lines.push({tk:cur,ind});return lines}
  function paraIndent(s){if(/^(§|Par[áa]grafo)/.test(s))return[0,0];if(/^[IVXLC]+\s*[-–—.]/.test(s))return[base*1.2,base*1.9];if(/^[a-z]\)/.test(s))return[base*2.4,base*3.1];if(/^\d+[.)]\s/.test(s))return[base*3.4,base*4];return[0,0]}

  function drawLine(ln,x0,yy,maxw){
    const base0=yy+base*.8;let x=x0+ln.ind;const tk=ln.tk;
    // fundo
    for(let i=0;i<tk.length;i++){const t=tk[i];if(t.st.bg&&t.t){const nx=tk[i+1];const cont=nx&&nx.st.bg===t.st.bg;const w=t.w+(cont?t.sw:0);doc.setFillColor(...t.st.bg);doc.rect(x-.2,base0-t.st.sz*.82,w+.4,t.st.sz*1.16,'F')}x+=t.w+t.sw+(t.nw||0)}
    x=x0+ln.ind;let i=0;
    while(i<tk.length){
      const t=tk[i];let j=i,txt='';
      while(j<tk.length&&tk[j].st===t.st&&(j===i||tk[j-1].note===undefined)){txt+=tk[j].t+' '.repeat(tk[j].sp);j++}
      const w=tk.slice(i,j).reduce((s,q)=>s+q.w+q.sw,0);
      const s=t.st;doc.setFont('Serif',fname(s));doc.setFontSize(s.sz);doc.setTextColor(...(s.bold&&s.color===T.ink&&false?T.ink:s.color));
      if(s.bold&&!s.nt&&dark)doc.setTextColor(255,255,255);
      doc.text(txt.replace(/\s+$/,''),x,base0);
      const tw=mw('Serif',fname(s),s.sz,txt.replace(/\s+$/,''));
      if(s.u){doc.setDrawColor(...s.color);doc.setLineWidth(.6);doc.line(x,base0+1.6,x+tw,base0+1.6)}
      if(s.s){doc.setDrawColor(...s.color);doc.setLineWidth(.6);doc.line(x,base0-s.sz*.28,x+tw,base0-s.sz*.28)}
      x+=w;
      const last=tk[j-1];
      if(last.note!==undefined){doc.setFont('Sans','bold');doc.setFontSize(s.sz*.62);doc.setTextColor(...T.acc);doc.text(String(last.note+1),x-last.sw+0.5,base0-s.sz*.38);x+=last.nw||0}
      i=j;
    }
  }

  /* notas de rodapé / no texto */
  function noteLines(text,w,sz){return doc.setFont('Serif','normal')&&doc.setFontSize(sz)&&doc.splitTextToSize(text,w)}
  const noteNums=new Map();// "k#ix" -> n
  function numOf(a,ix){const key=a.k+'#'+ix;if(!noteNums.has(key))noteNums.set(key,++noteN);return noteNums.get(key)}

  /* ------- artigo (modelos de texto corrido) ------- */
  function placeArticle(a){
    const w=colW;const tns=o.tnotes?(st.tn[a.k]||[]):[];
    const paras=[];
    a.l.forEach((s,li)=>{const[i1,i2]=paraIndent(s);const toks=tokenize(segmentsFor(a,li),a);const lines=wrap2(toks,w,i1,i2);paras.push(lines)});
    const rub=a.r?V.CHRE&&a.r.replace(V.CHRE,'').trim():'';
    // altura mínima para começar: rubrica + 2 linhas
    const firstH=(rub?lh*.95:0)+Math.min(2,paras[0].length)*lh;
    ensure(firstH+ (side?0:0));
    const yStart=y,pg=page,sy0=sideY;
    if(rub){doc.setFont('Serif','italic');doc.setFontSize(base*.88);doc.setTextColor(...T.mut);doc.text(rub,colX(),y+base*.8);y+=lh*.95}
    for(const lines of paras){
      for(const ln of lines){
        // notas desta linha
        const ids=ln.tk.filter(t=>t.note!==undefined).map(t=>t.note);
        let extra=0;const fl=[];
        if(ids.length&&o.where==='rodape'){for(const ix of ids){const n=numOf(a,ix);const lines2=noteLines(tns[ix][2],lawW-14,FS);fl.push({n,lines:lines2});extra+=lines2.length*FL+2}if(!foot.length)extra+=6}
        if(y+lh+extra>limit()){nextFrame();if(y+lh+extra>limit()){/* linha enorme */}}
        if(fl.length){foot.push(...fl);footH+=extra}
        drawLine(ln,colX(),y,w);y+=lh;
      }
      y+=lh*.38;
    }
    if(o.where==='texto'&&tns.length){
      for(const[ix,t]of tns.entries()){const n=numOf(a,ix);const ls=noteLines(`${n}. ${t[2]}`,w-12,FS);ensure(ls.length*FL+6);doc.setFillColor(...(dark?hex('#25252c'):hex('#f1f1f5')));doc.rect(colX(),y,w,ls.length*FL+4,'F');doc.setFont('Serif','italic');doc.setFontSize(FS);doc.setTextColor(...T.ink);ls.forEach((l,i)=>doc.text(l,colX()+6,y+2+FS+i*FL));y+=ls.length*FL+7}
    }
    y+=lh*.45;
    // lateral
    if(side){
      const items=[];
      if(o.anotes&&st.an[a.k])items.push(st.an[a.k]);
      if(o.model==='comentado')tns.forEach((t,ix)=>{if(o.where!=='rodape'||true)items.push(`${numOf(a,ix)} · ${t[2]}`)});
      if(items.length&&(o.model!=='caderno'||true)){
        let ys=Math.max(sy0,yStart);
        doc.setPage(pg);
        for(const txt of items){
          const ls=noteLines(txt,sideW-(o.model==='comentado'?18:22),base*.86);const h=ls.length*lh*.95+(o.model==='comentado'?10:0);
          if(ys+h>PH-MB)break;
          if(o.model==='comentado'){doc.setFillColor(...(dark?hex('#3a2a30'):hex('#f6e4e4')));doc.roundedRect(sideX,ys,sideW,h,4,4,'F')}
          doc.setFont('Serif','italic');doc.setFontSize(base*.86);doc.setTextColor(...(o.model==='pautada'?hex('#2b4a8a'):T.ink));
          ls.forEach((l,i)=>doc.text(l,sideX+(o.model==='comentado'?9:16),ys+(o.model==='comentado'?6:0)+base*.86+i*lh*.95));
          ys+=h+4;
        }
        if(page===pg)sideY=ys;doc.setPage(page);
      }
    }
  }
  function placeHeading(x){
    const m=x.x.split(/\s+[—–]\s+/);const a1=m[0],b=m.slice(1).join(' — ');
    const h=lh*(b?2.6:1.8);ensure(h+lh*3);
    y+=lh*.5;const cx=colX()+colW/2;
    doc.setFont('Serif','bold');doc.setFontSize(base*1.08);doc.setTextColor(...T.acc);doc.text(a1,cx,y+base,{align:'center'});y+=lh*1.1;
    if(b){doc.setFont('Serif','normal');doc.setFontSize(base);doc.setTextColor(...T.acc);const ls=doc.splitTextToSize(b,colW);ls.forEach((l,i)=>doc.text(l,cx,y+base*.8+i*lh,{align:'center'}));y+=ls.length*lh}
    y+=lh*.6;
  }
  function legendBlock(){
    const used=[];const seen=new Set();
    for(const k of keys)(st.hl[k]||[]).forEach(h=>{if(cm(h)&&o.colors[+h[2].slice(1)]&&!seen.has(h[2])){seen.add(h[2]);used.push(+h[2].slice(1))}});
    used.sort((a,b)=>a-b);if(!used.length)return;
    ensure(lh*(used.length+2));
    doc.setFont('Sans','bold');doc.setFontSize(base*.9);doc.setTextColor(...T.mut);doc.text('LEGENDA DAS CORES',colX(),y+base);y+=lh*1.1;
    for(const i of used){doc.setFillColor(...BG[i]);doc.roundedRect(colX(),y+1,16,lh*.7,2,2,'F');doc.setFont('Sans','normal');doc.setFontSize(base*.95);doc.setTextColor(...T.ink);doc.text(V.S.leg['c'+i]||V.COLORS[i],colX()+22,y+base*.85);y+=lh}
    y+=lh*.5;
  }
  function titleBlock(){
    doc.setFont('Serif','bold');doc.setFontSize(base*1.9);doc.setTextColor(...T.ink);
    const ls=doc.splitTextToSize(L.nome,colW);ls.forEach((l,i)=>doc.text(l,colX(),y+base*1.6+i*base*2.1));y+=ls.length*base*2.1+4;
    doc.setFont('Sans','normal');doc.setFontSize(base*.9);doc.setTextColor(...T.mut);doc.text((L.ref||'')+(o.scope==='todos'?'':' · seleção de artigos'),colX(),y+base*.9);y+=lh*1.5;
    doc.setDrawColor(...T.acc);doc.setLineWidth(1.4);doc.line(colX(),y,colX()+46,y);y+=lh*1.1;
  }

  /* ------- fichamento ------- */
  function fichamento(){
    page=0;newPage(true);titleBlock();
    const groups={};
    for(const k of keys){const a=L.byK[k];for(const h of(st.hl[k]||[])){const g=cm(h)?(o.colors[+h[2].slice(1)]?h[2]:null):(h[2]==='b'&&o.bold?'b':h[2]==='u'&&o.under?'u':h[2]==='s'&&o.strike?'s':null);if(!g)continue;(groups[g]||=[]).push([a,h])}}
    const order=Object.keys(groups).sort((x,z)=>{const nx=/^c/.test(x)?+x.slice(1):99+x.charCodeAt(0),nz=/^c/.test(z)?+z.slice(1):99+z.charCodeAt(0);return nx-nz});
    if(!order.length){doc.setFont('Serif','italic');doc.setFontSize(base);doc.setTextColor(...T.mut);doc.text('Nenhuma marcação nos artigos escolhidos.',colX(),y+base);return}
    for(const g of order){
      const name=/^c/.test(g)?(V.S.leg[g]||V.COLORS[+g.slice(1)]):({b:'Negrito',u:'Sublinhado',s:'Riscado'})[g];
      ensure(lh*4);
      if(/^c/.test(g)){doc.setFillColor(...BG[+g.slice(1)]);doc.roundedRect(colX(),y,colW,lh*1.3,3,3,'F')}
      doc.setFont('Sans','bold');doc.setFontSize(base*1.05);doc.setTextColor(...T.ink);doc.text(name.toUpperCase(),colX()+8,y+base*1.05);y+=lh*1.8;
      let lastA=null;
      for(const[a,h]of groups[g]){
        const snp=V.snip(a,h[0],h[1]);if(!snp)continue;
        const lbl=V.artLabel(a);const ls=doc.setFont('Serif','normal')&&doc.setFontSize(base)&&doc.splitTextToSize(snp,colW-14);
        const hh=(lastA===a?0:lh)+ls.length*lh+4;ensure(Math.min(hh,lh*5));
        if(lastA!==a){doc.setFont('Sans','bold');doc.setFontSize(base*.88);doc.setTextColor(...T.acc);doc.text(lbl,colX(),y+base*.85);y+=lh}
        for(const l of ls){if(y+lh>limit())nextFrame();doc.setFont('Serif','normal');doc.setFontSize(base);doc.setTextColor(...T.ink);if(/^c/.test(g)){doc.setFillColor(...BG[+g.slice(1)]);doc.rect(colX()+12,y+1,mw('Serif','normal',base,l)+2,lh*.9,'F')}doc.text(l,colX()+13,y+base*.8);if(g==='u'){doc.setDrawColor(...T.ink);doc.line(colX()+13,y+base*.8+1.6,colX()+13+mw('Serif','normal',base,l),y+base*.8+1.6)}if(g==='s'){doc.setDrawColor(...T.ink);doc.line(colX()+13,y+base*.5,colX()+13+mw('Serif','normal',base,l),y+base*.5)}y+=lh}
        y+=4;lastA=a;
        if(o.anotes&&st.an[a.k]&&groups[g][groups[g].indexOf([a,h])+1]===undefined){}
      }
      y+=lh*.6;
    }
    if(o.anotes){const as=keys.filter(k=>st.an[k]);if(as.length){ensure(lh*4);doc.setFont('Sans','bold');doc.setFontSize(base*1.05);doc.setTextColor(...T.ink);doc.text('ANOTAÇÕES DOS ARTIGOS',colX(),y+base);y+=lh*1.8;for(const k of as){const a=L.byK[k];const ls=doc.setFont('Serif','italic')&&doc.setFontSize(base)&&doc.splitTextToSize(st.an[k],colW-14);ensure(lh*(ls.length+1));doc.setFont('Sans','bold');doc.setFontSize(base*.88);doc.setTextColor(...T.acc);doc.text(V.artLabel(a),colX(),y+base*.85);y+=lh;doc.setFont('Serif','italic');doc.setFontSize(base);doc.setTextColor(...T.ink);for(const l of ls){if(y+lh>limit())nextFrame();doc.text(l,colX()+13,y+base*.8);y+=lh}y+=6}}}
    drawFoot();
  }

  /* ------- cartões ------- */
  function cartoes(){
    const cc=land?3:2,rr=land?2:3;const cw=(PW-2*MX)/cc,chh=(PH-MT-MB)/rr;let n=0;
    const newSheet=()=>{if(n>0)doc.addPage();page++;if(T.bg){doc.setFillColor(...T.bg);doc.rect(0,0,PW,PH,'F')}doc.setFont('Sans','normal');doc.setFontSize(7.5);doc.setTextColor(...T.mut);doc.text(L.nome+' · cartões de revisão',MX,26);
      doc.setDrawColor(150,150,160);doc.setLineWidth(.4);doc.setLineDashPattern([3,3],0);for(let i=0;i<=cc;i++)doc.line(MX+i*cw,MT-8,MX+i*cw,PH-MB+8);for(let j=0;j<=rr;j++)doc.line(MX-8,MT+j*chh,PW-MX+8,MT+j*chh);doc.setLineDashPattern([],0)};
    for(const k of keys){
      const a=L.byK[k];const idx=n%(cc*rr);if(idx===0)newSheet();const cx=MX+(idx%cc)*cw+10,cy=MT+Math.floor(idx/cc)*chh+10,w=cw-20,h=chh-20;n++;
      doc.setFont('Sans','bold');doc.setFontSize(base*1.1);doc.setTextColor(...T.acc);doc.text(V.artLabel(a),cx,cy+base);
      doc.setFont('Sans','normal');doc.setFontSize(base*.78);doc.setTextColor(...T.mut);doc.text(L.nome+(a.r?' · '+a.r.replace(V.CHRE,'').trim():''),cx,cy+base*2.15,{maxWidth:w});
      let yy=cy+base*3.5;const maxY=cy+h;
      const hl=(st.hl[k]||[]).filter(cm).filter(h2=>o.colors[+h2[2].slice(1)]);
      const lines=[];
      if(hl.length){for(const h2 of hl){const sn=V.snip(a,h2[0],h2[1]);if(sn)doc.setFont('Serif','normal'),doc.setFontSize(base*.95),doc.splitTextToSize(sn,w).forEach(l=>lines.push({l,bg:BG[+h2[2].slice(1)]}));}}
      else{const t=a.l.map(s=>s.replace(V.CHRE,'').trim()).join(' ');doc.setFont('Serif','normal');doc.setFontSize(base*.95);doc.splitTextToSize(t,w).forEach(l=>lines.push({l}))}
      const lh2=base*.95*1.38;const an=o.anotes&&st.an[k]?doc.setFont('Serif','italic')&&doc.setFontSize(base*.9)&&doc.splitTextToSize(st.an[k],w):[];
      const room=Math.floor((maxY-yy-(an.length?an.length*lh2+8:0))/lh2);
      lines.slice(0,room).forEach((o2,i)=>{doc.setFont('Serif','normal');doc.setFontSize(base*.95);let txt=o2.l;if(i===room-1&&lines.length>room)txt=txt.replace(/\s*\S*$/,'')+'…';if(o2.bg){doc.setFillColor(...o2.bg);doc.rect(cx-.5,yy-base*.7,mw('Serif','normal',base*.95,txt)+1,lh2*.92,'F')}doc.setTextColor(...T.ink);doc.text(txt,cx,yy);yy+=lh2});
      if(an.length){yy=maxY-an.length*lh2;doc.setFont('Serif','italic');doc.setFontSize(base*.9);doc.setTextColor(...T.mut);an.forEach((l,i)=>doc.text(l,cx,yy+i*lh2))}
      prog(Math.round(n/keys.length*100));
    }
  }

  /* ------- execução ------- */
  if(o.model==='fichamento'){fichamento()}
  else if(o.model==='cartoes'){if(!keys.length)throw new Error('nenhum artigo');cartoes()}
  else{
    newPage(true);titleBlock();if(o.legend)legendBlock();
    const wanted=new Set(keys);const lastK=keys[keys.length-1];
    let i=0;const total=L.itens.length;
    // títulos só quando algum artigo abaixo está incluído
    const items=L.itens;
    for(let idx=0;idx<items.length;idx++){
      const x=items[idx];
      if(x.t==='h'){let ok=false;for(let j=idx+1;j<items.length;j++){if(items[j].t==='h'&&items[j].v<=x.v)break;if(items[j].t==='a'&&wanted.has(items[j].k)){ok=true;break}}if(ok)placeHeading(x);continue}
      if(!wanted.has(x.k))continue;
      placeArticle(x);
      if(++i%40===0){prog(Math.round(idx/total*100));await new Promise(r=>setTimeout(r,0))}
    }
    drawFoot();if(o.model==='intercalada')ruledPage();
  }
  return doc;
}
window.VMPDF={screen};
})();
