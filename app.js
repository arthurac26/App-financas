firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(),db=firebase.firestore();db.enablePersistence().catch(()=>{});
const $=s=>document.querySelector(s),R=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const COR=['62% .19 260','68.5% .169 237.323','70.4% .14 182.503','70.4% .191 22.216'].map(c=>`oklch(${c})`);
COR.push(...['82% .1 260','82% .1 237.323','84% .1 182.503','82% .11 22.216','50% .17 260','52% .14 237.323','52% .11 182.503','52% .17 22.216'].map(c=>`oklch(${c})`));
const P={Inteligência:'M9 18h6M10 21h4M8 14a6 6 0 118 0c-1 1-1 2-1 2H9s0-1-1-2z',menu:'M4 7h16M4 12h16M4 17h16',ant:'M15 5l-7 7 7 7',prox:'M9 5l7 7-7 7',mais:'M12 5v14M5 12h14',Painel:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',Lançamentos:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',Análise:'M5 20v-8M12 20V4M19 20v-11',Parcelas:'M12 3a9 9 0 109 9M12 3v9h9',Ano:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',Pagamentos:'M3 6h18v12H3zM3 10h18M7 15h4',Ajustes:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',sol:'M12 8a4 4 0 100 8 4 4 0 000-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.500L19 5',lua:'M20 14A8 8 0 1110 4a7 7 0 0010 10z',Categorias:'M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01',ok:'M5 12l5 5 9-10',nao:'M6 6l12 12M18 6L6 18'};
const ico=n=>`<svg class="svg ${n}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const padrao=(p,f)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 32 32"><rect x="-4" y="-4" width="32" height="32" fill="${f}"/><path d="${p}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`);
const IMG={banco:padrao('M3 9l9-5 9 5zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18','#2563eb'),dinheiro:padrao('M3 7h18v10H3zM12 10a2 2 0 100 4 2 2 0 000-4','#0d9488')};
const dia=(y,m,v)=>new Date(y,m,Math.min(+v,new Date(y,m+1,0).getDate()));
const SEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],MES=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const D=s=>new Date(s+'T00:00'),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,br=d=>d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const soma=a=>a.reduce((t,x)=>t+(+x.valor||0),0),dias=(a,b)=>Math.round((b-a)/864e5);
const grupo=(a,f)=>Object.entries(a.reduce((o,x)=>{const k=f(x)||'Outros';o[k]=(o[k]||0)+(+x.valor);return o},{})).sort((a,b)=>b[1]-a[1]);
let itens=[],cfg={virada:6,salario:5,limite:0,meta:0,banco:0,dinheiro:0},off=0,aba='Painel',lista='gasto',ano=new Date().getFullYear(),ref,graficos=[],fila=[],parar=[];
const periodo=(o=0,d=new Date())=>{const y=d.getFullYear(),m=d.getMonth(),k=m-(d.getDate()<dia(y,m,cfg.virada).getDate()?1:0)+o;return[dia(y,k,cfg.virada),dia(y,k+1,cfg.virada)]};
const contas=()=>cfg.contas||[{id:'Banco',nome:'Banco',saldo:cfg.banco},{id:'Dinheiro',nome:'Dinheiro físico',saldo:cfg.dinheiro}];
const conta=id=>contas().find(c=>c.id===id);
const icone=c=>`<img class="ic" alt="" src="${esc(c?.icone||(c?.id==='Dinheiro'?IMG.dinheiro:IMG.banco))}">`;
const tabela=(t,cab,ls)=>`<div class="card rola"><small>${t}</small><table><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr>${ls.map(l=>`<tr>${l.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const SUG={gasto:{cat:'Alimentação,Cinema,Transporte,Roupas,Assinaturas,Cabelo,Livros,Formatura,Jogos,Revenda,Outros',lugar:'Shopping,Escola,Internet,Cabelo,Mercado,Rolê,Trabalho,Casa,Restaurante,Show'},ganho:{cat:'Salário,Vale-transporte,Freelance,Presente,Venda,Outros'}};
const de=(t,[a,b]=periodo(off))=>itens.filter(x=>x.t===t&&D(x.data)>=a&&D(x.data)<b);
const tipo=t=>itens.filter(x=>x.t===t);

const card=(t,v,c='')=>`<div class="card ${c}"><small>${t}</small><strong>${v}</strong></div>`;
const graf=(titulo,pares,type='bar',extra)=>{const id='g'+fila.length;fila.push({id,pares,type,extra});return`<div class="card"><small>${titulo}</small>${pares.length?`<canvas id="${id}"></canvas>`:'<p>Sem lançamentos ainda. Toque em + para adicionar.</p>'}</div>`};
function desenha(){graficos.forEach(g=>g.destroy());graficos=[];const css=getComputedStyle(document.documentElement);Chart.defaults.font.family="'Bricolage Grotesque',sans-serif";Chart.defaults.color='#4a5878';Chart.defaults.borderColor='#2563eb1f';
 for(const f of fila){const el=$('#'+f.id);if(!el)continue;const pizza=f.type==='doughnut';
  graficos.push(new Chart(el,{type:f.type,data:{labels:f.pares.map(p=>p[0]),datasets:[{label:'R$',data:f.pares.map(p=>p[1]),backgroundColor:pizza?COR:COR[fila.indexOf(f)%4],borderColor:pizza?'#fff':COR[fila.indexOf(f)%4],borderRadius:8,tension:.35},...(f.extra?[{label:f.extra[0],data:f.extra[1],borderColor:COR[3],backgroundColor:COR[3],type:'line',pointRadius:0}]:[])]},
  options:{animation:{duration:1100,easing:'easeOutQuart'},plugins:{legend:{display:pizza||!!f.extra,position:'bottom',labels:{usePointStyle:true,pointStyle:'circle'}}}}}))}fila=[]}
// ícones de categoria e lugar: [cor, desenho]
const DES={alimentacao:['#ea580c','M7 3v8M4 3v5a3 3 0 006 0V3M7 11v10M17 3c-4 3-4 10 0 10v8'],restaurante:['#be123c','M7 3v8M4 3v5a3 3 0 006 0V3M7 11v10M17 3c-4 3-4 10 0 10v8'],cinema:['#7c3aed','M3 9h18v11H3zM3 9l17-5M8 8l-1-3M13 6l-1-3'],transporte:['#0369a1','M5 4h14v13H5zM5 11h14M8 20v-3M16 20v-3'],'vale-transporte':['#0369a1','M5 4h14v13H5zM5 11h14M8 20v-3M16 20v-3'],roupas:['#db2777','M8 4l-5 4 3 4 2-1v9h8v-9l2 1 3-4-5-4c-1 3-7 3-8 0z'],assinaturas:['#4f46e5','M4 12a8 8 0 0114-5V3v5h-5M20 12a8 8 0 01-14 5v4-5h5'],cabelo:['#b45309','M6 8a2.500 2.500 0 100-5 2.500 2.500 0 000 5M6 21a2.500 2.500 0 100-5 2.500 2.500 0 000 5M8 7l12 10M8 17L20 7'],livros:['#15803d','M4 5c3-2 6-1 8 1 2-2 5-3 8-1v14c-3-2-6-1-8 1-2-2-5-3-8-1zM12 6v14'],escola:['#15803d','M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5'],formatura:['#1e3a8a','M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6'],jogos:['#9333ea','M7 8h10a5 5 0 010 10l-3-3h-4l-3 3A5 5 0 017 8zM7 11v3M5.500 12.500h3M16 12h.01'],revenda:['#0f766e','M4 8h14l-3-4M20 16H6l3 4'],venda:['#0f766e','M4 8h14l-3-4M20 16H6l3 4'],salario:['#047857','M3 7h18v12H3zM3 7l13-3v3M16 13h2'],freelance:['#0e7490','M4 5h16v11H4zM2 20h20'],trabalho:['#92400e','M3 8h18v12H3zM9 8V4h6v4M3 13h18'],presente:['#e11d48','M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C7 7 7 2 12 7c5-5 5 0 0 0'],shopping:['#c026d3','M5 8h14l1 13H4zM8 8a4 4 0 018 0'],mercado:['#ca8a04','M3 4h3l2 12h10l3-9H7M9 20h.01M17 20h.01'],internet:['#0284c7','M3 9a14 14 0 0118 0M6 13a9 9 0 0112 0M9 17a4 4 0 016 0M12 20h.01'],casa:['#475569','M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6'],role:['#f43f5e','M4 4h16l-8 9zM12 13v7M8 20h8'],show:['#be185d','M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0M20 16a3 3 0 11-6 0 3 3 0 016 0'],outros:['#64748b','M5 12h.01M12 12h.01M19 12h.01']};
const PAD={Categoria:['#64748b','M3 3h8l10 10-8 8L3 11zM7.500 7.500h.01'],Lugar:['#64748b','M12 21s7-6 7-12a7 7 0 00-14 0c0 6 7 12 7 12zM12 7a2 2 0 100 4 2 2 0 000-4']};
const iconeDe=(v,tipo)=>{if(!v)return'<i></i>';const c=cfg.icones?.[norm(v)],[f,p]=c?[c[0],(DES[c[1]]||PAD[tipo]||PAD.Categoria)[1]]:DES[norm(v)]||PAD[tipo]||PAD.Categoria;return`<img class="ic" alt="${tipo}: ${esc(v)}" title="${esc(v)}" src="${esc(padrao(p,f))}">`};
const catDe=x=>x.cat||itens.find(i=>i.t==='inv'&&i.nome===x.nome)?.cat;
const linhas=a=>a.map(x=>`<button class="card item lanc" data-id="${x.id}">${iconeDe(catDe(x),'Categoria')}<span>${esc(x.nome)} <small>${br(D(x.data))}${pg(x)?'':' <em>a '+(x.t==='ganho'?'receber':'pagar')+'</em>'}</small></span>${iconeDe(x.lugar,'Lugar')}<b>${R(x.valor)}</b>${x.como?icone(conta(x.como)):'<i></i>'}</button>`).join('')||'<p>Nada encontrado. Limpe os filtros ou toque em + para adicionar.</p>';
const investido=()=>Object.values(cfg.invAj||{}).reduce((a,v)=>a+v,0)+soma(tipo('inv'))+soma(tipo('rend'))-soma(tipo('resg'));
const saldoEm=(c,ate=new Date())=>+(c.saldo||0)+[['ganho',1],['gasto',-1],['inv',-1],['resg',1]].reduce((s,[t,k])=>s+k*soma(tipo(t).filter(x=>x.como===c.id&&D(x.data)<=ate)),0);
const top1=p=>p[0]?`${esc(p[0][0])}<small>${R(p[0][1])}</small>`:'—';

const pc=(v,m)=>m?`<span class="pct ${v>m+.005?'ruim':''}">${(v/m*100).toFixed(0)}%</span>`:'—';
const comMeta=(t,col,g,metas={})=>{const p=grupo(g,x=>x[col]);Object.keys(metas).forEach(k=>{if(metas[k]&&!p.some(x=>x[0]===k))p.push([k,0])});return tabela(t,['Nome','Valor','Limite','Usado'],p.map(([k,v])=>[esc(k),R(v),metas[k]?R(metas[k]):'—',pc(v,metas[k])]))};
const semanas=(t,g,a,meta)=>{const v=[0,0,0,0];g.forEach(x=>v[Math.max(0,Math.min(3,dias(a,D(x.data))/7|0))]+=+x.valor);const n=Math.max(1,Math.min(4,Math.floor(dias(a,new Date())/7)+1)),m=v.slice(0,n).reduce((s,x)=>s+x,0)/n;
 return tabela(t,['Semana','Valor','Meta','Ok'],[...v.map((x,i)=>['Semana '+(i+1)+(i>2?'+':''),x]),['Média',m]].map(([r,x])=>[r,R(x),meta>0?R(meta):'—',meta>0?ico(x<=meta?'ok':'nao'):'—']))};
function extras(g,a,b){const lim=+cfg.limite,fixo=soma(g.filter(x=>x.fixo==='Sim')),diario=[];for(let d=new Date(a);d<b;d.setDate(d.getDate()+1))diario.push([`${SEM[d.getDay()]} ${br(d)}`,R(soma(g.filter(x=>x.data===iso(d))))]);
 const cat=x=>itens.find(i=>i.t==='inv'&&i.nome===x.nome)?.cat,inv=grupo(de('inv'),x=>x.cat),ret=grupo([...de('rend'),...de('resg')],cat);
 return comMeta('Gastos por categoria e limite','cat',g,cfg.metasCat)+comMeta('Gastos por lugar e limite','lugar',g,cfg.metasLugar)
 +tabela('Gastos por forma de pagamento',['Tipo','Valor','Parte'],contas().map(c=>{const v=soma(g.filter(x=>x.como===c.id));return[`${icone(c)} ${esc(c.nome)}`,R(v),pc(v,soma(g))]}))
 +semanas('Gastos por semana',g,a,lim/4)+semanas('Gastos por semana sem fixos',g.filter(x=>x.fixo!=='Sim'),a,(lim-fixo)/4)
 +tabela('Investimentos feitos no período',['Categoria','Valor'],inv.map(([k,v])=>[iconeDe(k,'Categoria')+' '+esc(k),R(v)]))
 +tabela('Investimentos retornados no período',['Categoria','Valor'],ret.map(([k,v])=>[iconeDe(k,'Categoria')+' '+esc(k),R(v)]))
 +tabela('Gasto de cada dia',['Data','Valor'],[...diario,['Soma',R(soma(g))]])}
const pg=x=>x.pago?x.pago==='Sim':(x.parc!=='Sim'||x.data<=iso(new Date()));
const chave=x=>[norm(x.nome),+x.parcT,+x.valor].join('|');
function parcelas(){const g={};tipo('gasto').filter(x=>x.parc==='Sim').forEach(x=>(g[chave(x)]??=[]).push(x));
 return Object.entries(g).map(([k,l])=>{l.sort((a,b)=>(b.pago==='Sim')-(a.pago==='Sim')||(a.criado||0)-(b.criado||0));const n={},dup=[];l.forEach(x=>n[x.parcN]?dup.push(x):n[x.parcN]=x);
  const u=Object.values(n),r=u[0],total=+r.parcT,pagas=u.filter(pg).length;return{k,n,r,total,pagas,dup,ativa:pagas<total,pago:soma(u.filter(pg)),falta:(total-pagas)*r.valor}})}
const dataParc=(r,i)=>{const d=D(r.data);return iso(dia(d.getFullYear(),d.getMonth()+i-r.parcN,d.getDate()))};
function marcar(k,i){const p=parcelas().find(p=>p.k===k),x=p.n[i],col=ref.collection('itens');
 if(x)col.doc(x.id).update({pago:pg(x)?'Não':'Sim'}).catch(erro);else{const{id,...o}=p.r;col.add({...o,parcN:i,data:dataParc(p.r,i),pago:confirm('Essa parcela já foi paga? OK = paga, Cancelar = não paga')?'Sim':'Não',criado:Date.now()}).catch(erro)}aviso('Parcela atualizada')}
let filtro='ativas';
const norm=v=>String(v??'').normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
const semFiltro=()=>({q:'',ord:'recentes',como:'',cat:'',lugar:'',fixo:'',parc:'',sem:'',de:'',ate:'',min:'',max:'',tudo:''});
let F=semFiltro(),aberto=false;
const ORD={recentes:['Mais recentes',(a,b)=>b.data.localeCompare(a.data)||(b.criado||0)-(a.criado||0)],antigos:['Mais antigos',(a,b)=>a.data.localeCompare(b.data)||(a.criado||0)-(b.criado||0)],caros:['Mais caros',(a,b)=>b.valor-a.valor],baratos:['Mais baratos',(a,b)=>a.valor-b.valor],az:['Nome de A a Z',(a,b)=>String(a.nome).localeCompare(b.nome,'pt-BR')],za:['Nome de Z a A',(a,b)=>String(b.nome).localeCompare(a.nome,'pt-BR')]};
function resultado(){const l=(F.tudo||F.de||F.ate?tipo(lista):de(lista)).filter(x=>
  (!F.q||norm([x.nome,x.lugar,x.cat,conta(x.como)?.nome].join(' ')).includes(norm(F.q)))&&
  ['como','cat','lugar'].every(k=>!F[k]||norm(x[k])===norm(F[k]))&&(!F.fixo||(x.fixo||'Não')===F.fixo)&&(!F.parc||(x.parc==='Sim'?'Sim':'Não')===F.parc)&&
  (F.sem===''||D(x.data).getDay()===+F.sem)&&(!F.de||x.data>=F.de)&&(!F.ate||x.data<=F.ate)&&(F.min===''||+x.valor>=+F.min)&&(F.max===''||+x.valor<=+F.max)).sort(ORD[F.ord][1]);
 return`<h2>${l.length} ${l.length===1?'lançamento':'lançamentos'}: ${R(soma(l))}</h2><div class="lista">${linhas(l)}</div>`}
const rotulo=()=>{const n=['como','cat','lugar','fixo','parc','sem','de','ate','min','max'].filter(k=>F[k]!=='').length;return'Mais filtros'+(n?` (${n} ativo${n>1?'s':''})`:'')};
function filtros(){const sel=(k,rot,ops,vazio)=>ops.length?`<label>${rot}<select data-f="${k}">${vazio?`<option value="">${vazio}</option>`:''}${ops.map(([v,n])=>`<option value="${esc(v)}" ${String(F[k])===String(v)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`:'';
 const uso=k=>[...new Map([...(F.tudo||F.de||F.ate?tipo(lista):de(lista)).map(x=>x[k]),F[k]].filter(Boolean).map(v=>String(v).trim()).sort().reverse().map(v=>[norm(v),v])).values()].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(v=>[v,v]),campo=(k,rot,t)=>`<label>${rot}<input data-f="${k}" type="${t}" value="${esc(F[k])}" ${t==='number'?'step="0.01" inputmode="decimal"':''}></label>`,sn=[['Sim','Sim'],['Não','Não']];
 return`<input data-f="q" type="search" placeholder="Buscar por nome, lugar ou categoria" aria-label="Buscar" value="${esc(F.q)}"><div class="grid">${sel('ord','Ordenar por',Object.entries(ORD).map(([k,v])=>[k,v[0]]))}${sel('tudo','Mostrar',[['','Este período'],['1','Todos os períodos']])}</div>
 <details id="filtros" ${aberto?'open':''}><summary>${rotulo()}</summary><div class="grid">${sel('como','Forma de pagamento',lista==='rend'?[]:contas().map(c=>[c.id,c.nome]),'Todas')}${sel('cat','Categoria',uso('cat'),'Todas')}${sel('lugar','Lugar',uso('lugar'),'Todos')}
 ${lista==='gasto'?sel('fixo','Gasto fixo',sn,'Todos')+sel('parc','Parcelado',sn,'Todos'):''}${sel('sem','Dia da semana',SEM.map((n,i)=>[i,n]),'Todos')}
 ${campo('de','De','date')}${campo('ate','Até','date')}${campo('min','Valor mínimo','number')}${campo('max','Valor máximo','number')}</div>
 <button id="limpa">Limpar filtros</button></details>`}
document.addEventListener('input',e=>{const k=e.target.dataset?.f;if(!k)return;F[k]=e.target.value;if(k==='tudo')return render();$('#res').innerHTML=resultado();$('#filtros summary').textContent=rotulo()});
document.addEventListener('change',e=>{const k=e.target.dataset?.f;if(k&&F[k]!==e.target.value)e.target.dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('toggle',e=>{if(e.target.id==='filtros')aberto=e.target.open},true);
const telas={
Inteligência(){return inteligencia()},
Painel(){const [a,b]=periodo(off),g=de('gasto'),gn=de('ganho'),total=dias(a,b),hoje=D(iso(new Date()));
 const n=Math.max(1,Math.min(total,dias(a,hoje)+1)),ate=g.filter(x=>dias(a,D(x.data))<n),gasto=soma(ate),lim=limiteDe(a),pct=lim?soma(g)/lim*100:0;
 const fixos=soma(g.filter(x=>x.fixo==='Sim')),vari=soma(ate.filter(x=>x.fixo!=='Sim')),proj=fixos+vari/n*total;
 const pa=periodo(off-1),ant=soma(de('gasto',pa).filter(x=>dias(pa[0],D(x.data))<n)),econ=ant-gasto,resta=lim-soma(g);
 let sal=dia(hoje.getFullYear(),hoje.getMonth(),cfg.salario);if(sal<hoje)sal=dia(hoje.getFullYear(),hoje.getMonth()+1,cfg.salario);
 let ac=0;const diario=[...Array(total)].map((_,i)=>{const d=new Date(a);d.setDate(d.getDate()+i);return[br(d),soma(g.filter(x=>x.data===iso(d)))]});
 const acum=diario.slice(0,n).map(([d,v])=>[d,ac+=v]);
 return`<div class="grid painel">${`<div class="card hero"><small>Total disponível</small><strong>${R(contas().reduce((t,c)=>t+saldoEm(c),0))}</strong><div class="bar"><i style="width:${Math.min(100,pct)}%"></i></div><small>${R(soma(g))} de ${R(lim)} do limite usados (${pct.toFixed(0)}%)</small></div>`}
 ${contas().map(c=>card(icone(c)+' '+esc(c.nome),R(saldoEm(c))+real(c))).join('')}${card('Ainda posso gastar',R(resta)+(resta>0&&!off?`<small>${R(resta/(total-n+1))} por dia</small>`:''))}${cardInv()}
 ${card('Gastos do período',R(soma(g))+`<small>${pct.toFixed(0)}% do limite</small>`)}<button class="card edlim" id="edlim"><small>Limite do mês ✏️</small><strong>${R(lim)}</strong></button>${card('Média por dia',R(gasto/n))}${card('Projeção no fim',R(proj)+(lim&&proj>lim?'<small>acima do limite</small>':''))}
 ${card('Ganhos',R(soma(gn)))}${card('Saldo',R(soma(gn)-soma(g)))}${card('Categoria que mais gastou',top1(grupo(g,x=>x.cat)))}${card('Lugar que mais gastou',top1(grupo(g,x=>x.lugar)))}
 ${card('Dia de maior gasto',top1(grupo(g,x=>br(D(x.data)))))}${card('Dia da semana que mais gastou',top1(grupo(g,x=>SEM[D(x.data).getDay()])))}
 ${card('Mês passado até este dia',R(ant)+`<small class="pct ${econ<0?'ruim':''}">${econ>=0?'Economizou':'Gastou'} ${R(Math.abs(econ))} a mais</small>`)}${card('Salário em',dias(hoje,sal)+' dias')}</div>
 <div class="duo">${tres('Últimos 3 gastos',tipo('gasto').filter(x=>x.data<=iso(hoje)).sort((x,y)=>y.data.localeCompare(x.data)||(y.criado||0)-(x.criado||0)))}${tres('Top 3 gastos do mês',[...g].sort((x,y)=>y.valor-x.valor))}</div>${diarioAc(a,diario,lim/total)}${graf('Gastos por dia',g.length?diario:[])}${pendentes()}<button class="pri" id="rel">Gerar imagens do período</button>`},
Lançamentos(){const n={gasto:'Gastos',ganho:'Ganhos',inv:'Investimentos',rend:'Rendimentos',resg:'Resgates'};
 return`<div class="chips">${Object.keys(n).map(k=>`<button data-l="${k}" class="${k===lista?'on':''}">${n[k]}</button>`).join('')}</div>${filtros()}<div id="res" class="lista">${resultado()}</div>`},
Parcelas(){const t=parcelas(),l=t.filter(p=>p.ativa===(filtro==='ativas')),dup=t.flatMap(p=>p.dup);
 return`<div class="chips">${['ativas','encerradas'].map(k=>`<button data-p="${k}" class="${k===filtro?'on':''}">${k[0].toUpperCase()+k.slice(1)} (${t.filter(p=>p.ativa===(k==='ativas')).length})</button>`).join('')}</div>
 <div class="grid">${card('Falta pagar',R(t.reduce((a,p)=>a+p.falta,0)))}${card('Já pago',R(t.reduce((a,p)=>a+p.pago,0)))}</div>${dup.length?`<button class="pri" id="dedup">Remover ${dup.length} parcela(s) duplicada(s)</button>`:''}
 <div class="lista">${l.map(p=>`<div class="card"><button class="item" data-id="${p.r.id}"><span>${esc(p.r.nome)}<small>${p.pagas} de ${p.total} pagas. Pago ${R(p.pago)}, falta ${R(p.falta)}</small></span><b>${R(p.r.valor)}</b></button><div class="bar"><i style="width:${p.pagas/p.total*100}%"></i></div><div class="chips">${Array.from({length:p.total},(_,j)=>{const i=j+1,x=p.n[i];return`<button data-k="${esc(p.k)}" data-n="${i}" class="${x&&pg(x)?'on':''}">${i}ª ${br(D(x?x.data:dataParc(p.r,i)))} ${x?pg(x)?'paga':'não paga':'faltando'}</button>`}).join('')}</div></div>`).join('')||'<p>Nenhuma parcela aqui.</p>'}</div>`},
Análise(){const g=de('gasto'),gn=de('ganho'),[a,b]=periodo(off),max=Math.max(1,...grupo(g,x=>x.data).map(x=>x[1]));
 let cal=SEM.map(s=>`<small>${s[0]}</small>`).join('')+'<span></span>'.repeat(a.getDay());const sem=[];
 for(let d=new Date(a),i=0;d<b;d.setDate(d.getDate()+1),i++){const v=soma(g.filter(x=>x.data===iso(d)));cal+=`<div class="${v?'g':''}" style="--q:${v?60+40*Math.sqrt(v/max):0}%">${d.getDate()}<em>${v?'R$'+cent(v):''}</em></div>`;const s=i/7|0;sem[s]??=['Sem. '+(s+1),0];sem[s][1]+=v}
 return`<div class="card calc"><small>Calendário: quanto mais forte, maior o gasto</small><div class="cal">${cal}</div></div>${extras(g,a,b)}${graf('Gastos por semana',sem)}${graf('Gastos por categoria',grupo(g,x=>x.cat),'doughnut')}${graf('Gastos por lugar',grupo(g,x=>x.lugar))}${graf('Gastos por dia da semana',g.length?SEM.map((s,i)=>[s,soma(g.filter(x=>D(x.data).getDay()===i))]):[])}${graf('Ganhos por categoria',grupo(gn,x=>x.cat),'doughnut')}${graf('Ganhos por lugar',grupo(gn,x=>x.lugar))}${graf('Investimentos por tipo (total)',grupo(tipo('inv'),x=>x.cat),'doughnut')}
 <h2>Rendimento por investimento</h2>${grupo(tipo('inv'),x=>x.nome).map(([n,v])=>{const r=soma(tipo('rend').filter(x=>x.nome===n)),s=soma(tipo('resg').filter(x=>x.nome===n));return card(esc(n),`${R(v+r-s)}<small>rendeu ${R(r)} (${(r/v*100).toFixed(2)}% sobre ${R(v)})</small>`)}).join('')}
 ${graf('Rendimento por dia',grupo(de('rend'),x=>x.data).sort().map(([d,v])=>[br(D(d)),v]),'line')}`},
Ano(){const doAno=t=>tipo(t).filter(x=>periodo(0,D(x.data))[0].getFullYear()===ano),g=doAno('gasto'),gn=doAno('ganho'),iv=doAno('inv');
 const porMes=a=>MES.map((m,i)=>[m,soma(a.filter(x=>periodo(0,D(x.data))[0].getMonth()===i))]),meses=porMes(g).filter(m=>m[1]).length||1,meta=+cfg.meta,pct=meta?investido()/meta*100:0;
 const saldo=porMes(gn).map(([m,v],i)=>[m,v-porMes(g)[i][1]]);
 const por=f=>grupo(g,f).map(([k,v])=>[esc(k),R(v),R(v/meses)]);
 const M=porMes(g),G=porMes(gn),tem=MES.map((m,i)=>i).filter(i=>M[i][1]||G[i][1]);
 const fimMes=i=>new Date(+dia(ano,i+1,cfg.virada)-1),dur=i=>dias(dia(ano,i,cfg.virada),dia(ano,i+1,cfg.virada));
 const acum=tem.map(i=>[MES[i],contas().reduce((t,c)=>t+saldoEm(c,fimMes(i)),0)]),A=porMes(iv),Re=porMes(doAno('rend')),Rs=porMes(doAno('resg'));
 return`<div class="chips"><button data-ano="-1">‹ ${ano-1}</button><button class="on">${ano}</button><button data-ano="1">${ano+1} ›</button></div><div class="grid">${card('Gastos no ano',R(soma(g)))}${card('Média mensal',R(soma(g)/meses))}${card('Ganhos no ano',R(soma(gn)))}${card('Saldo no ano',R(soma(gn)-soma(g)))}
 <div class="card hero"><small>Investido / meta</small><strong>${pct.toFixed(0)}%</strong><div class="bar"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></div><small>${R(investido())} de ${R(meta)}</small></div></div>
 ${graf('Gastos por mês',porMes(g))}${graf('Ganhos por mês',porMes(gn))}${graf('Saldo por mês',saldo,'line')}${graf('Investido por mês',porMes(iv))}${graf('Gastos por categoria',grupo(g,x=>x.cat),'doughnut')}${graf('Gastos por lugar',grupo(g,x=>x.lugar))}${graf('Ganhos por categoria',grupo(gn,x=>x.cat),'doughnut')}${graf('Ganhos por lugar',grupo(gn,x=>x.lugar))}
 ${tabela('Gastos por categoria',['Categoria','Valor','Média/mês'],por(x=>x.cat))}${tabela('Gastos por lugar',['Lugar','Valor','Média/mês'],por(x=>x.lugar))}
 ${tabela('Ganhos por categoria',['Categoria','Valor','Média/mês'],grupo(gn,x=>x.cat).map(([k,v])=>[esc(k),R(v),R(v/meses)]))}
 ${tabela('Mês a mês',['Mês','Gastos','Por dia','Ganhos','+/-','Nas contas'],tem.map((i,n)=>[MES[i],R(M[i][1]),R(M[i][1]/dur(i)),R(G[i][1]),R(G[i][1]-M[i][1]),R(acum[n][1])]))}
 ${tabela('Investimentos do ano',['Mês','Aportes','Rendeu','Resgates'],[...MES.map((m,i)=>[m,R(A[i][1]),R(Re[i][1]),R(Rs[i][1])]),['Soma',...[A,Re,Rs].map(a=>R(a.reduce((t,p)=>t+p[1],0)))]])}
 ${graf('Dinheiro nas contas no fim de cada mês',acum,'line')}
 ${graf('Total de gastos por ano',grupo(tipo('gasto'),x=>periodo(0,D(x.data))[0].getFullYear()).sort())}`},
Pagamentos(){const g=de('gasto');return`<h2>Formas de pagamento</h2><div class="lista">${contas().map(c=>`<button class="card item" data-conta="${esc(c.id)}"><span>${icone(c)} ${esc(c.nome)}<small>Gasto no período: ${R(soma(g.filter(x=>x.como===c.id)))}. Toque para editar ou excluir</small></span><b>${R(saldoEm(c))}</b></button>`).join('')}</div><button class="pri" data-conta="">Adicionar forma de pagamento</button>`},
Ajustes(){const n={virada:'Dia em que o mês vira (1 a 31)',salario:'Dia do salário (1 a 31)',meta:'Meta de investimento'};
 const metas=(t,col,k)=>`<h2>${t}</h2>${[...new Set([...opcoes('gasto',col),...tipo('gasto').map(x=>x[col])])].filter(Boolean).map(v=>`<label>${esc(v)}<input data-m="${k}" name="${esc(v)}" class="din" inputmode="decimal" placeholder="Sem limite" value="${cfg[k]?.[v]?cent(cfg[k][v]):''}"></label>`).join('')}`;
 return`<form id="aj" class="lista">${Object.keys(n).map(k=>`<label>${n[k]}<input name="${k}" ${k==='virada'||k==='salario'?`type="number" min="1" max="31" value="${cfg[k]}"`:`class="din" inputmode="decimal" value="${cent(cfg[k])}"`} required></label>`).join('')}${metas('Limite por categoria','cat','metasCat')}${metas('Limite por lugar','lugar','metasLugar')}</form>${categorias()}<button class="pri" form="aj">Salvar ajustes</button><button id="fix">Copiar gastos fixos do mês passado</button><button id="sair">Sair da conta</button>`}};

function render(){const[a,b]=periodo(off),u=new Date(b);u.setDate(u.getDate()-1);$('#per').textContent=`${br(a)} a ${br(u)}/${u.getFullYear()}`;
 $('#tela').innerHTML=telas[aba]();document.querySelectorAll('.card').forEach((c,i)=>c.style.setProperty('--i',Math.min(i,12)));
 $('#nav').innerHTML=['Painel','Lançamentos','Parcelas','Análise','Inteligência','Pagamentos','Ano','Ajustes'].map(k=>`<button data-aba="${k}" class="${k===aba?'on':''}">${ico(k)} ${k}</button>`).join('');desenha()}
const erro=e=>alert('Não foi possível salvar: '+e.message);
const duplicar=({id,grupo,criado,fora,...o})=>editar({...o,data:iso(new Date()),parcN:1});
function editar(x={},t=x.t||(aba==='Lançamentos'?lista:'gasto')){
 if(x.id&&!x.pago)x={...x,pago:pg(x)?'Sim':'Não'};
 const c={gasto:'nome data lugar cat valor como fixo pago quando',ganho:'nome data lugar cat valor como pago quando',inv:'nome data cat valor como',rend:'nome data valor',resg:'nome data valor como'}[t].split(' ');
 const rot={nome:'Nome',data:'Data',lugar:'Lugar',cat:'Categoria',valor:'Valor (R$)',como:'Forma de pagamento',fixo:'Gasto fixo',pago:t==='ganho'?'Já recebi?':'Já foi pago?',quando:t==='ganho'?'Quando vão me pagar':'Quando vou pagar'},op={fixo:['Não','Sim'],pago:['Sim','Não']};
 const campo=k=>k==='como'?`<span class="chips">${contas().map((c,i)=>`<label class="op"><input type="radio" name="como" value="${esc(c.id)}" ${(x.como?x.como===c.id:!i)?'checked':''}>${icone(c)} ${esc(c.nome)}</label>`).join('')}</span>`:op[k]?`<select name="${k}">${op[k].map(o=>`<option ${x[k]===o?'selected':''}>${o}</option>`).join('')}</select>`:k==='lugar'||k==='cat'?`<input name="${k}" autocomplete="off" value="${esc(x[k])}" required><span class="opts">${[...new Set(tipo(t).map(i=>i[k]).concat(opcoes(t,k)))].filter(Boolean).map(v=>`<button type="button" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</span>`:k==='quando'?`<input name="quando" type="date" value="${esc(x.quando)}">`:`<input name="${k}" ${k==='nome'?'list="lnome"':''} type="${k==='data'?'date':'text'}" ${k==='valor'?'class="din" inputmode="decimal"':'autocomplete="off"'} value="${esc(k==='valor'?(x.valor!=null?cent(x.valor):''):x[k]??(k==='data'?iso(new Date()):''))}" required>${k==='nome'?`<datalist id="lnome">${[...new Set((t==='rend'||t==='resg'?tipo('inv'):tipo(t)).map(i=>i.nome))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`:''}`;
 $('#frm').innerHTML=(x.id?'':`<label>O que adicionar<select id="qual">${Object.entries({gasto:'Gasto',ganho:'Ganho',inv:'Investimento',rend:'Rendimento',resg:'Resgate'}).map(([k,v])=>`<option value="${k}" ${k===t?'selected':''}>${v}</option>`).join('')}</select></label>`)+c.map(k=>k==='como'||k==='lugar'||k==='cat'?`<div class="campo">${rot[k]}${campo(k)}</div>`:`<label>${rot[k]}${campo(k)}</label>`).join('')+(t==='gasto'?`<label class="chave">Parcela<input type="checkbox" id="parc" name="parc" value="Sim" ${x.parc==='Sim'?'checked':''}></label><fieldset id="pf"><label>Parcela atual<input name="parcN" type="number" inputmode="numeric" min="1" value="${x.parcN||1}" required></label><label>Total de parcelas<input name="parcT" type="number" inputmode="numeric" min="2" max="120" value="${x.parcT||2}" required></label><small>O valor é o de cada parcela.${x.grupo?'':' As próximas são lançadas sozinhas, uma por mês.'}</small></fieldset>`:'')+`<button class="pri">Salvar</button>${x.id?'<button type="button" id="copia">Duplicar</button><button type="button" id="del">Excluir</button>':''}<button type="button" id="fecha">Cancelar</button>`;
 $('#frm').onsubmit=e=>{const o={...Object.fromEntries(new FormData(e.target)),t};delete o.qual;if(o.pago==='Sim')o.quando='';o.valor=num(o.valor);o.criado=x.criado||Date.now();if(x.fora)o.fora=x.fora;e.preventDefault();if(!(o.valor>0)&&t!=='rend')return aviso('Digite um valor maior que zero');$('#dlg').close();
  const col=ref.collection('itens'),igual=!x.id&&o.parc?tipo('gasto').filter(y=>y.parc==='Sim'&&chave(y)===chave(o)):[],ja=igual.find(y=>+y.parcN===+o.parcN),doc=x.id||ja?col.doc(x.id||ja.id):col.doc(),lote=db.batch();
  if(o.parc){o.parcN=+o.parcN;o.parcT=+o.parcT;o.grupo=x.grupo||doc.id;
   if(!x.grupo){const d=D(o.data);for(let i=1;i<=o.parcT-o.parcN;i++)if(!igual.some(y=>+y.parcN===o.parcN+i))lote.set(col.doc(),{...o,pago:'Não',quando:'',parcN:o.parcN+i,data:iso(dia(d.getFullYear(),d.getMonth()+i,d.getDate()))})}}
  lote.set(doc,o);lote.commit().catch(erro);aviso('Lançamento salvo');
  if(!x.id){const base=periodo(0)[0],ini=periodo(0,D(o.data))[0];off=(ini.getFullYear()-base.getFullYear())*12+ini.getMonth()-base.getMonth();F=semFiltro();aba='Lançamentos';lista=t;render();scrollTo(0,0)}};
 const pf=$('#pf');if(pf){const liga=()=>{pf.disabled=pf.hidden=!$('#parc').checked},lim=()=>{pf.querySelector('[name=parcN]').max=pf.querySelector('[name=parcT]').value};$('#parc').onchange=liga;pf.oninput=lim;liga();lim()}
 document.querySelectorAll('#frm .campo .opts').forEach(o=>{const i=o.previousElementSibling,filtra=q=>o.querySelectorAll('button').forEach(b=>b.hidden=!b.dataset.v.toLowerCase().includes(q));
  i.onfocus=()=>filtra('');i.oninput=()=>filtra(i.value.toLowerCase());o.onmousedown=e=>e.preventDefault();o.onclick=e=>{const b=e.target.closest('button');if(b){i.value=b.dataset.v;i.blur()}}});
 const dt=$('#frm [type=date]');if(dt)dt.onclick=()=>{try{dt.showPicker()}catch{}};
 const sp=$('#frm [name=pago]');if(sp){const q=$('#frm [name=quando]').closest('label'),v=()=>q.hidden=sp.value==='Sim';sp.onchange=v;v()}
 if($('#qual'))$('#qual').onchange=e=>editar({},e.target.value);
 $('#fecha').onclick=()=>$('#dlg').close();
 if(x.id)$('#copia').onclick=()=>duplicar(x);
 if(x.id)$('#del').onclick=()=>{if(!confirm('Excluir este lançamento?'))return;const prox=x.grupo?tipo('gasto').filter(y=>y.grupo===x.grupo&&y.parcN>x.parcN):[];
  const todos=prox.length&&confirm(`Excluir também as ${prox.length} parcela(s) seguinte(s)? OK exclui, Cancelar mantém.`)?[x,...prox]:[x];
  todos.forEach(y=>ref.collection('itens').doc(y.id).delete().catch(erro));$('#dlg').close()};
 if(!$('#dlg').open)$('#dlg').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.rm){if(confirm('Excluir este gasto?'))ref.collection('itens').doc(d.rm).delete().catch(erro)}else if(b.id==='vertab'){aberta=!aberta;render()}else if(d.dia)verDia(d.dia);else if(d.ver)ver(d.ver);else if(b.id==='edlim')editarLimite();else if(d.k)marcar(d.k,+d.n);else if(d.g)editarCat(d.g,d.v);else if(b.id==='ajinv')ajustarInv();else if(b.id==='rel')relatorio();else if(b.id==='dedup'){if(confirm('Apagar as parcelas repetidas?'))parcelas().flatMap(p=>p.dup).forEach(x=>ref.collection('itens').doc(x.id).delete().catch(erro))}else if('conta' in d)editarConta(d.conta);else if(b.id==='tema')tema(document.documentElement.dataset.tema==='claro'?'escuro':'claro');else if(b.id==='abre')document.body.classList.add('menu');else if(d.aba){aba=d.aba;document.body.classList.remove('menu');render();scrollTo(0,0)}else if(d.p){filtro=d.p;render()}else if(b.id==='limpa'){F=semFiltro();render()}else if(d.l){F={...semFiltro(),ord:F.ord};lista=d.l;render()}else if(d.ano){ano+=+d.ano;render()}else if(d.id)editar(itens.find(x=>x.id===d.id));
 else if(b.id==='ant'){off--;render()}else if(b.id==='prox'){off++;render()}else if(b.id==='mais')editar();else if(b.id==='sair')auth.signOut();
 else if(b.id==='olho')b.textContent=document.body.classList.toggle('oculto')?'Mostrar':'Ocultar';
 else if(b.id==='fix'){const atual=de('gasto',periodo(0)),novos=de('gasto',periodo(-1)).filter(x=>x.fixo==='Sim'&&x.parc!=='Sim'&&!atual.some(y=>y.nome===x.nome));
  if(confirm(`Copiar ${novos.length} gasto(s) fixo(s) para o mês atual?`))novos.forEach(({id,...o})=>{const d=D(o.data);const n=dia(d.getFullYear(),d.getMonth()+1,d.getDate());ref.collection('itens').add({...o,data:iso(n)}).catch(erro)})}
 else if(b.id==='bkp'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify({cfg,itens})],{type:'application/json'}));l.download=`financas-${iso(new Date())}.json`;l.click()}});
document.addEventListener('submit',e=>{if(e.target.id!=='aj')return;e.preventDefault();const n={...cfg,metasCat:{},metasLugar:{}};e.target.querySelectorAll('input').forEach(i=>{const m=i.dataset.m;if(!m)n[i.name]=num(i.value);else if(num(i.value))n[m][i.name]=num(i.value)});cfg=n;salvar();off=0;aba='Painel';render()});
let cadastro=false;
const ERROS={'auth/email-already-in-use':'Esse e-mail já tem conta. Toque em "Já tenho conta".','auth/weak-password':'A senha precisa de pelo menos 6 caracteres.','auth/invalid-email':'E-mail inválido.','auth/network-request-failed':'Sem internet.','auth/admin-restricted-operation':'O cadastro está desativado no Firebase.','auth/operation-not-allowed':'O cadastro está desativado no Firebase.'};
const falhou=e=>$('#erro').textContent=ERROS[e.code]||(cadastro?'Não foi possível criar a conta. Tente de novo.':'Não entrou. Confira e-mail e senha.');
$('#modo').onclick=()=>{cadastro=!cadastro;const p=$('#pw2');p.hidden=p.disabled=!cadastro;p.required=cadastro;$('#entrar').textContent=cadastro?'Criar minha conta':'Entrar';$('#modo').textContent=cadastro?'Já tenho conta':'Criar conta';$('#esqueci').hidden=cadastro;$('#erro').textContent=''};
$('#esqueci').onclick=()=>{const em=$('#em').value.trim();if(!em)return $('#erro').textContent='Digite seu e-mail acima.';auth.sendPasswordResetEmail(em).then(()=>$('#erro').textContent='Se houver conta, o link foi enviado para o e-mail.').catch(falhou)};
$('#login').onsubmit=e=>{e.preventDefault();$('#erro').textContent='';const em=$('#em').value.trim(),pw=$('#pw').value;
 if(cadastro&&pw!==$('#pw2').value)return $('#erro').textContent='As senhas não são iguais.';
 auth[cadastro?'createUserWithEmailAndPassword':'signInWithEmailAndPassword'](em,pw).catch(falhou)};
auth.onAuthStateChanged(u=>{$('#login').hidden=!!u;$('#app').hidden=!u;parar.forEach(f=>f());parar=[];itens=[];cfg={virada:6,salario:5,limite:0,meta:0,banco:0,dinheiro:0};off=0;aba='Painel';lista='gasto';F=semFiltro();$('#login').reset();$('#dlg').close();if(cadastro)$('#modo').click();if(!u){$('#tela').innerHTML='';return}
 ref=db.doc('usuarios/'+u.uid);const falha=e=>alert('Sem acesso aos dados: confira as regras do Firestore. '+e.code);
 pronto=false;let ult;parar=[ref.onSnapshot({includeMetadataChanges:true},s=>{if(s.exists||!s.metadata.fromCache)pronto=true;const j=JSON.stringify(s.data());if(j!==ult){ult=j;Object.assign(cfg,s.data());render()}},falha),ref.collection('itens').onSnapshot(s=>{itens=s.docs.map(d=>({id:d.id,...d.data()}));render()},falha)]});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
function tema(t){document.documentElement.dataset.tema=t;try{localStorage.tema=t}catch{}$('#tema').innerHTML=t==='claro'?ico('lua'):ico('sol');$('#tema').ariaLabel=t==='claro'?'Modo escuro':'Modo claro';$('meta[name=theme-color]').content=t==='claro'?'#e4edff':'#0f1220';if(!$('#app').hidden)render()}
for(const[i,n]of[['abre','menu'],['ant','ant'],['prox','prox'],['mais','mais']])$('#'+i).innerHTML=ico(n);
let salvo;try{salvo=localStorage.tema}catch{}tema(salvo||'escuro');
function editarConta(id){const c=conta(id);
 $('#frm').innerHTML=`<label>Nome do tipo<input name="nome" maxlength="30" value="${esc(c?.nome)}" required></label><label>Saldo inicial<input name="saldo" class="din" inputmode="decimal" value="${cent(c?.saldo)}" required></label><label>Imagem (deixe vazio para manter)<input name="img" type="file" accept="image/*"></label><button class="pri">Salvar</button>${c&&contas().length>1?`${itens.some(x=>x.como===id)?`<label>Ao excluir, mover lançamentos e saldo inicial para<select id="dest">${contas().filter(y=>y.id!==id).map(y=>`<option value="${esc(y.id)}">${esc(y.nome)}</option>`).join('')}</select></label>`:''}<button type="button" id="del">Excluir</button>`:''}<button type="button" id="fecha">Cancelar</button>`;
 const grava=l=>{cfg.contas=l;salvar();render()};
 $('#frm').onsubmit=async e=>{const f=new FormData(e.target),n={id:c?.id||'c'+Date.now(),nome:f.get('nome'),saldo:num(f.get('saldo')),icone:c?.icone||''},img=f.get('img');
  if(img?.size)try{const b=await createImageBitmap(img),q=Math.min(b.width,b.height),v=document.createElement('canvas');v.width=v.height=64;v.getContext('2d').drawImage(b,(b.width-q)/2,(b.height-q)/2,q,q,0,0,64,64);n.icone=v.toDataURL()}catch{alert('Não consegui ler essa imagem. Tente PNG ou JPG.')}
  grava(c?contas().map(y=>y.id===n.id?n:y):[...contas(),n])};
 $('#fecha').onclick=()=>$('#dlg').close();
 if($('#del')&&c)$('#del').onclick=async()=>{if(!confirm(`Excluir ${c.nome}?`))return;const para=$('#dest')?.value,usados=itens.filter(x=>x.como===id);
  $('#dlg').close();try{for(let i=0;i<usados.length;i+=400){const lote=db.batch();usados.slice(i,i+400).forEach(x=>lote.update(ref.collection('itens').doc(x.id),{como:para}));lote.commit().catch(erro)}
  grava(contas().filter(y=>y.id!==id).map(y=>y.id===para?{...y,saldo:+y.saldo+(+c.saldo||0)}:y))}catch(e){erro(e)}};
 $('#dlg').showModal()}
$('#fundo').onclick=()=>document.body.classList.remove('menu');

const cent=v=>(+v||0).toFixed(2).replace('.',',');
const num=v=>{v=String(v).replace(/[^\d,.-]/g,'');return+(v.includes(',')?v.replace(/\./g,'').replace(',','.'):v)||0};
document.addEventListener('focusout',e=>{const i=e.target;if(i.classList?.contains('din')&&i.value)i.value=cent(num(i.value))});
function aviso(t){const a=document.createElement('div');a.className='aviso';a.textContent=t;a.setAttribute('role','status');($('#dlg').open?$('#dlg'):document.body).append(a);setTimeout(()=>a.remove(),3000)}
const real=c=>{const v=tipo('gasto').concat(tipo('ganho')).filter(x=>x.como===c.id&&!pg(x)&&D(x.data)<=new Date()).reduce((s,x)=>s+(x.t==='gasto'?1:-1)*x.valor,0);return v?`<small>no banco agora: ${R(saldoEm(c)+v)}</small>`:''};
function pendentes(){return['gasto','ganho'].map(t=>{const l=tipo(t).filter(x=>!pg(x)).sort((a,b)=>(a.quando||a.data).localeCompare(b.quando||b.data));return tabela(`${t==='gasto'?'Quanto devo':'Quanto me devem'}: ${R(soma(l))}`,['Nome','Quando','Valor'],l.map(x=>[esc(x.nome),br(D(x.quando||x.data)),R(x.valor)]))}).join('')}
let aberta=false;
function diarioAc(a,diario,cota){let s=0,hj='';const hoje=iso(new Date()),ls=diario.map(([d],i)=>{const dt=new Date(a);dt.setDate(dt.getDate()+i);const doDia=de('gasto').filter(x=>x.data===iso(dt)),v=soma(doDia.filter(x=>!x.fora));const disp=s+cota;s=disp-v;if(iso(dt)===hoje)hj=R(s);
 return`<tr><td>${d}</td><td>${R(disp)}</td><td>${doDia.length?`<button class="vd" data-dia="${iso(dt)}">${R(v)}</button>`:R(v)}</td><td><span class="pct ${s<-.005?'ruim':''}">${R(s)}</span></td></tr>`}).join('');
 return`<div class="card rola"><div class="topo"><small>Quanto você pode gastar hoje</small><button id="vertab" aria-expanded="${aberta}" aria-label="${aberta?'Fechar':'Abrir'} tabela">${aberta?'▲':'▼'}</button></div>${!cota?'<p>Defina o limite do mês em Ajustes.</p>':hj?`<strong>${hj}</strong>`:'<p>Volte ao período atual para ver o valor de hoje.</p>'}${aberta?`<table><tr><th>Dia</th><th>Disponível</th><th>Gasto</th><th>Sobra</th></tr>${ls}</table>`:''}</div>`}
function verDia(data){const l=tipo('gasto').filter(x=>x.data===data),f=$('#frm');
 f.onsubmit=null;f.innerHTML=`<h2>Gastos de ${br(D(data))}</h2><small>Ocultar tira o gasto só desta tabela.</small>${l.map(x=>`<div class="linha"><span>${esc(x.nome)}<br>${R(x.valor)}${x.fora?' (oculto)':''}</span><button type="button" data-x="${x.id}">${x.fora?'Mostrar':'Ocultar'}</button></div>`).join('')}<button type="button" id="fecha">Fechar</button>`;
 f.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const x=l.find(y=>y.id===b.dataset.x);x.fora=x.fora?'':'Sim';ref.collection('itens').doc(x.id).update({fora:x.fora}).catch(erro);render();verDia(data)});
 $('#fecha').onclick=()=>$('#dlg').close();if(!$('#dlg').open)$('#dlg').showModal()}
const tres=(t,l)=>`<div class="card"><small>${t}</small>${l.slice(0,3).map(x=>`<button class="mini" data-ver="${x.id}">${iconeDe(x.cat,'Categoria')}<span>${esc(x.nome)} <small>${br(D(x.data))}</small></span><b>${R(x.valor)}</b></button>`).join('')||'<p>Nenhum gasto ainda.</p>'}</div>`;
function inteligencia(){const[a,b]=periodo(off),total=dias(a,b),n=Math.max(1,Math.min(total,dias(a,D(iso(new Date())))+1)),g=de('gasto'),pa=periodo(off-1),
 ate=(l,ini)=>l.filter(x=>dias(ini,D(x.data))<n),agora=ate(g,a),antes=ate(de('gasto',pa),pa[0]),o=[],add=(i,t,ex,ruim)=>o.push(`<div class="card obs ${ruim?'ruim':''}"><i>${i}</i><p>${t}</p>${ex?`<small>${ex}</small>`:''}</div>`),maior=c=>{const x=g.filter(y=>y.cat===c).sort((p,q)=>q.valor-p.valor)[0];return x?`Ex.: ${esc(x.nome)}, ${R(x.valor)}`:''},pc=(x,y)=>Math.round(Math.abs(x-y)/y*100);
 if(!g.length)return'<div class="card">Lance alguns gastos neste período para ver as observações.</div>';
 const ant=Object.fromEntries(grupo(antes,x=>x.cat));grupo(agora,x=>x.cat).filter(([c,v])=>ant[c]&&pc(v,ant[c])>=10).sort((x,y)=>Math.abs(y[1]-ant[y[0]])-Math.abs(x[1]-ant[x[0]])).slice(0,3).forEach(([c,v])=>add(v>ant[c]?'📈':'📉',`Você gastou ${pc(v,ant[c])}% a ${v>ant[c]?'mais':'menos'} com ${esc(c)} que no mesmo intervalo do período anterior.`,`Ex.: antes ${R(ant[c])}, agora ${R(v)}`,v>ant[c]));
 const ass=soma(g.filter(x=>norm(x.cat)===norm('Assinaturas')));if(ass)add('🔁',`Seus gastos com assinaturas somam ${R(ass)} neste período.`,`Ex.: em 12 meses seriam ${R(ass*12)}`);
 const vari=l=>soma(l.filter(x=>x.fixo!=='Sim')),v1=vari(agora),v0=vari(antes);if(v0&&pc(v1,v0)>=5)add(v1<v0?'📉':'📈',`Seus gastos variáveis estão ${v1<v0?'diminuindo':'aumentando'}: ${pc(v1,v0)}% ${v1<v0?'abaixo':'acima'} do período anterior.`,`Ex.: antes ${R(v0)}, agora ${R(v1)}`,v1>v0);
 const lim=limiteDe(a),tot=soma(g),proj=tot-vari(g)+v1/n*total;
 if(lim){const p=Math.round(tot/lim*100);add('🎯',`Você já usou ${p}% do limite com ${Math.round(n/total*100)}% do período decorrido.`,`Ex.: ${R(tot)} de ${R(lim)}`,p>n/total*100);
  if(!off&&n<total)add('🔮',proj>lim?`Se continuar nesse ritmo, vai ultrapassar o orçamento em ${R(proj-lim)}.`:`No ritmo atual, deve fechar o período em ${R(proj)}, dentro do limite.`,`Ex.: média de ${R(tot/n)} por dia até agora`,proj>lim)}
 grupo(g,x=>x.cat).forEach(([c,v])=>{const m=cfg.metasCat?.[c];if(m&&v>m*.8)add('⚠️',`${esc(c)}: ${Math.round(v/m*100)}% do limite da categoria.`,maior(c),v>m)});
 const[c,v]=grupo(g,x=>x.cat)[0];add('🏆',`${esc(c)} é onde vai mais dinheiro: ${Math.round(v/tot*100)}% dos gastos.`,maior(c));
 const gn=soma(de('ganho'));if(gn)add('💰',tot>gn?`Você gastou ${R(tot-gn)} a mais do que ganhou.`:`Você está guardando ${Math.round((gn-tot)/gn*100)}% do que ganhou.`,`Ex.: ganhos ${R(gn)}, gastos ${R(tot)}`,tot>gn);
 const peq=g.filter(x=>x.valor<=20);if(peq.length>=4)add('🛍️',`${peq.length} compras de até R$ 20 somam ${R(soma(peq))}.`,`Ex.: ${esc(peq[0].nome)}, ${R(peq[0].valor)}`);
 return`<div class="grid">${o.join('')}</div>`}
const GRUPOS={gcat:['Categorias de gasto','cat',['gasto'],SUG.gasto.cat],lugar:['Lugares','lugar',['gasto','ganho'],SUG.gasto.lugar],ganho:['Categorias de ganho','cat',['ganho'],SUG.ganho.cat],inv:['Tipos de investimento','cat',['inv'],'Poupança,CDB,Tesouro,Ações,Fundos']};
const nomes=g=>{const[,col,ts,pad]=GRUPOS[g];return[...new Set([...(cfg.listas?.[g]||pad.split(',')),...itens.filter(x=>ts.includes(x.t)).map(x=>x[col])])].filter(Boolean)};
const opcoes=(t,k)=>nomes(k==='lugar'?'lugar':t==='gasto'?'gcat':t);
function categorias(){return Object.entries(GRUPOS).map(([g,[rot,col]])=>`<h2>${rot}</h2><div class="chips quebra">${nomes(g).map(v=>`<button data-g="${g}" data-v="${esc(v)}">${iconeDe(v,col==='lugar'?'Lugar':'Categoria')} ${esc(v)}</button>`).join('')}<button class="pri" data-g="${g}" data-v="">Criar</button></div>`).join('')}
function editarCat(g,v){const[rot,col,ts]=GRUPOS[g],atual=cfg.icones?.[norm(v)]||[DES[norm(v)]?.[0]||'#2563eb',norm(v)];
 $('#frm').innerHTML=`<label>Nome (${rot})<input name="nome" value="${esc(v)}" maxlength="30" required></label><label>Cor<input name="cor" type="color" value="${atual[0]}"></label><label>Ícone<select name="des">${Object.keys(DES).map(k=>`<option ${k===atual[1]?'selected':''}>${k}</option>`).join('')}</select></label><img id="prev" class="ic" alt="Prévia"><button class="pri">Salvar</button>${v?'<button type="button" id="del">Excluir</button>':''}<button type="button" id="fecha">Cancelar</button>`;
 const f=$('#frm'),prev=()=>{const p=$('#prev');if(p)p.src=padrao(DES[f.des.value][1],f.cor.value)};f.oninput=prev;prev();
 const grava=novo=>{const l=nomes(g).filter(n=>n!==v);if(novo)l.push(novo);cfg.listas={...cfg.listas,[g]:l};
  if(v&&novo!==v)itens.filter(x=>ts.includes(x.t)&&x[col]===v).forEach(x=>ref.collection('itens').doc(x.id).update({[col]:novo}).catch(erro));
  if(g==='inv'&&v&&novo!==v&&cfg.invAj?.[v]){const k=novo||'Outros';cfg.invAj[k]=(cfg.invAj[k]||0)+cfg.invAj[v];delete cfg.invAj[v]}
  salvar();f.oninput=null;$('#dlg').close();render()};
 f.onsubmit=e=>{e.preventDefault();const n=f.nome.value.trim();if(!n)return;cfg.icones={...cfg.icones,[norm(n)]:[f.cor.value,f.des.value]};grava(n)};
 $('#fecha').onclick=()=>$('#dlg').close();
 if(v)$('#del').onclick=()=>{if(confirm(`Excluir ${v}? Os lançamentos ficam sem ${col==='lugar'?'lugar':'categoria'}.`))grava('')};
 $('#dlg').showModal()}
function relatorio(){const[a,b]=periodo(off),u=new Date(b-864e5);
 $('#frm').onsubmit=e=>{e.preventDefault();const de_=e.target.ini.value,ate=e.target.fim.value;imagens(de_,ate);$('#dlg').close()};
 $('#frm').innerHTML=`<label>De<input name="ini" type="date" value="${iso(a)}" required></label><label>Até<input name="fim" type="date" value="${iso(u)}" required></label><button class="pri">Baixar 2 imagens</button><button type="button" id="fecha">Cancelar</button>`;
 $('#fecha').onclick=()=>$('#dlg').close();$('#dlg').showModal()}
function imagens(ini,fim){const T={gasto:'Gastos',ganho:'Ganhos',inv:'Investimentos',rend:'Rendimentos',resg:'Resgates'},em=t=>tipo(t).filter(x=>x.data>=ini&&x.data<=fim).sort((a,b)=>a.data.localeCompare(b.data));
 const desenhar=(nome,linhasImg)=>{const c=document.createElement('canvas');c.width=900;c.height=130+linhasImg.reduce((s,l)=>s+l.h,0);const q=c.getContext('2d');q.fillStyle='#f3f6fc';q.fillRect(0,0,900,c.height);
  const txt=(t,x,y,tam=22,cor='#14213d',al='left')=>{q.font=`${tam>24?800:600} ${tam}px 'Bricolage Grotesque',sans-serif`;q.fillStyle=cor;q.textAlign=al;q.fillText(t,x,y)};
  txt(`Finanças, ${br(D(ini))} a ${br(D(fim))}`,40,70,38,'#1d4ed8');let y=110;linhasImg.forEach(l=>{l.f(q,txt,y);y+=l.h});
  const link=document.createElement('a');link.href=c.toDataURL('image/png');link.download=`${nome}-${ini}-a-${fim}.png`;link.click()};
 const titulo=t=>({h:64,f:(q,x,y)=>{x(t,40,y+40,28);q.fillStyle='#1d4ed8';q.fillRect(40,y+52,820,3)}});
 const par=(n,v,cor)=>({h:36,f:(q,x,y)=>{x(n.slice(0,55),40,y+26);x(v,860,y+26,22,cor,'right')}});
 const res=[titulo('Resumo'),...Object.entries(T).map(([t,n])=>par(n,R(soma(em(t))))),par('Saldo (ganhos menos gastos)',R(soma(em('ganho'))-soma(em('gasto'))),'#1d4ed8')];
 Object.entries(T).forEach(([t,n])=>{const l=em(t);if(l.length)res.push(titulo(n),...l.map(x=>par(`${br(D(x.data))}  ${x.nome}${pg(x)?'':' (pendente)'}`,R(x.valor))))});
 desenhar('resumo',res);
 const gr=[];['gasto','ganho','inv'].forEach(t=>[['cat','categoria'],['lugar','lugar']].forEach(([k,n])=>{if(t==='inv'&&k==='lugar')return;const p=grupo(em(t),x=>x[k]);if(!p.length)return;
  gr.push(titulo(`${T[t]} por ${n}`),...p.map(([nome,v],i)=>({h:44,f:(q,x,y)=>{x(nome.slice(0,20),40,y+30);q.fillStyle=cfg.icones?.[norm(nome)]?.[0]||DES[norm(nome)]?.[0]||['#2563eb','#0d9488','#7c3aed','#ea580c'][i%4];q.fillRect(300,y+10,Math.max(4,v/p[0][1]*380),26);x(R(v),860,y+30,22,'#14213d','right')}})))}));
 desenhar('graficos',gr.length?gr:[titulo('Sem lançamentos no período')])}

function baseInv(){const t={};[['inv',1],['rend',1],['resg',-1]].forEach(([tp,k])=>tipo(tp).forEach(x=>{const c=catDe(x)||'Outros';t[c]=(t[c]||0)+k*x.valor}));return t}
function totaisInv(){const t=baseInv();Object.entries(cfg.invAj||{}).forEach(([c,v])=>t[c]=(t[c]||0)+v);return t}
function cardInv(){const l=Object.entries(totaisInv()).filter(x=>Math.abs(x[1])>.005).sort((a,b)=>b[1]-a[1]);
 return`<button class="card inv" id="ajinv" aria-label="Ajustar valores investidos"><small>Investido</small><strong>${R(investido())}</strong>${l.map(([c,v])=>`<span class="invl"><span>${esc(c)}</span><span>${R(v)}</span></span>`).join('')}</button>`}
function ajustarInv(){const b=baseInv(),t=totaisInv(),l=[...new Set([...nomes('inv'),...Object.keys(t)])];
 $('#frm').innerHTML=`<h2>Quanto tem em cada um</h2>${l.map((c,i)=>`<label>${esc(c)}<input name="v${i}" class="din" inputmode="decimal" value="${cent(t[c])}"></label>`).join('')}<button class="pri">Salvar</button><button type="button" id="fecha">Cancelar</button>`;
 $('#frm').onsubmit=e=>{e.preventDefault();const aj={};l.forEach((c,i)=>{const d=Math.round((num(e.target['v'+i].value)-(b[c]||0))*100)/100;if(d)aj[c]=d});cfg.invAj=aj;salvar();$('#dlg').close();render();aviso('Valores ajustados')};
 $('#fecha').onclick=()=>$('#dlg').close();$('#dlg').showModal()}

// só grava os ajustes depois de ler os da conta, para não sobrescrever com valores zerados
var pronto;
function salvar(){if(!pronto)return alert('Seus dados ainda estão carregando. Confira a internet e salve de novo.');ref.set(cfg).catch(erro)}

function limiteDe(a){const k=Object.keys(cfg.limites||{}).filter(k=>k<=iso(a)).sort().pop();return+(k?cfg.limites[k]:cfg.limite)||0}
function editarLimite(){const[a]=periodo(off),f=$('#frm');
 f.innerHTML=`<label>Limite a partir de ${br(a)}/${a.getFullYear()}<input name="lim" class="din" inputmode="decimal" value="${cent(limiteDe(a))}"></label><button class="pri">Salvar</button><button type="button" id="fecha">Cancelar</button>`;
 f.onsubmit=e=>{e.preventDefault();cfg.limites={...cfg.limites,[iso(a)]:num(f.lim.value)};salvar();$('#dlg').close();render();aviso('Limite salvo')};
 $('#fecha').onclick=()=>$('#dlg').close();$('#dlg').showModal()}
function ver(id){const x=itens.find(i=>i.id===id);if(!x)return;const f=$('#frm'),c=contas().find(c=>c.id===x.como);f.onsubmit=null;
 f.innerHTML=`<h2>${esc(x.nome)}</h2>${[['Valor',R(x.valor)],['Data',br(D(x.data))+'/'+D(x.data).getFullYear()],['Lugar',x.lugar],['Categoria',x.cat],['Pagamento',c?.nome],['Situação',pg(x)?'Pago':'Não pago'],['Parcela',x.parc==='Sim'?x.parcN+' de '+x.parcT:'']].filter(l=>l[1]).map(([k,v])=>`<div class="linha"><small>${k}</small><span>${esc(v)}</span></div>`).join('')}<button type="button" id="fecha">Fechar</button>`;
 $('#fecha').onclick=()=>$('#dlg').close();$('#dlg').showModal()}
