firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(),db=firebase.firestore();db.enablePersistence().catch(()=>{});
const $=s=>document.querySelector(s),R=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const COR=['62% .19 260','68.5% .169 237.323','70.4% .14 182.503','70.4% .191 22.216'].map(c=>`oklch(${c})`);
COR.push(...['82% .1 260','82% .1 237.323','84% .1 182.503','82% .11 22.216','50% .17 260','52% .14 237.323','52% .11 182.503','52% .17 22.216'].map(c=>`oklch(${c})`));
const P={menu:'M4 7h16M4 12h16M4 17h16',ant:'M15 5l-7 7 7 7',prox:'M9 5l7 7-7 7',mais:'M12 5v14M5 12h14',Painel:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',Lançamentos:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',Análise:'M5 20v-8M12 20V4M19 20v-11',Parcelas:'M12 3a9 9 0 109 9M12 3v9h9',Ano:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',Pagamentos:'M3 6h18v12H3zM3 10h18M7 15h4',Ajustes:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',sol:'M12 8a4 4 0 100 8 4 4 0 000-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.500L19 5',lua:'M20 14A8 8 0 1110 4a7 7 0 0010 10z',ok:'M5 12l5 5 9-10',nao:'M6 6l12 12M18 6L6 18'};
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
const iconeDe=(v,tipo)=>{if(!v)return'<i></i>';const[f,p]=DES[norm(v)]||PAD[tipo];return`<img class="ic" alt="${tipo}: ${esc(v)}" title="${esc(v)}" src="${esc(padrao(p,f))}">`};
const linhas=a=>a.map(x=>`<button class="card item lanc" data-id="${x.id}">${iconeDe(x.cat,'Categoria')}<span>${esc(x.nome)}<small>${br(D(x.data))} ${esc([x.lugar,x.cat,conta(x.como)?.nome,x.fixo==='Sim'?'fixo':'',x.parc==='Sim'?`parcela ${x.parcN}/${x.parcT}`:''].filter(Boolean).join(', '))}</small></span>${iconeDe(x.lugar,'Lugar')}<b>${R(x.valor)}</b>${x.como?icone(conta(x.como)):'<i></i>'}</button>`).join('')||'<p>Nada encontrado. Limpe os filtros ou toque em + para adicionar.</p>';
const investido=()=>soma(tipo('inv'))+soma(tipo('rend'))-soma(tipo('resg'));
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
 +tabela('Investimentos feitos no período',['Categoria','Valor'],inv.map(([k,v])=>[esc(k),R(v)]))
 +tabela('Investimentos retornados no período',['Categoria','Valor'],ret.map(([k,v])=>[esc(k),R(v)]))
 +tabela('Gasto de cada dia',['Data','Valor'],[...diario,['Soma',R(soma(g))]])}
function parcelas(){const hoje=iso(new Date()),g={};tipo('gasto').filter(x=>x.parc==='Sim').forEach(x=>(g[x.grupo||x.id]??=[]).push(x));
 return Object.values(g).map(l=>{l.sort((a,b)=>a.data.localeCompare(b.data));const fut=l.filter(x=>x.data>hoje),ult=l.filter(x=>x.data<=hoje).pop(),r=fut[0]||ult,u=l[l.length-1];
  return{r,ativa:fut.length>0,pagas:ult?+ult.parcN:l[0].parcN-1,total:+u.parcT,falta:soma(fut),fim:u.data}})}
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
Painel(){const [a,b]=periodo(off),g=de('gasto'),gn=de('ganho'),total=dias(a,b),hoje=D(iso(new Date()));
 const n=Math.max(1,Math.min(total,dias(a,hoje)+1)),ate=g.filter(x=>dias(a,D(x.data))<n),gasto=soma(ate),lim=+cfg.limite,pct=lim?soma(g)/lim*100:0;
 const fixos=soma(g.filter(x=>x.fixo==='Sim')),vari=soma(ate.filter(x=>x.fixo!=='Sim')),proj=fixos+vari/n*total;
 const pa=periodo(off-1),ant=soma(de('gasto',pa).filter(x=>dias(pa[0],D(x.data))<n)),econ=ant-gasto,resta=lim-soma(g);
 let sal=dia(hoje.getFullYear(),hoje.getMonth(),cfg.salario);if(sal<hoje)sal=dia(hoje.getFullYear(),hoje.getMonth()+1,cfg.salario);
 let ac=0;const diario=[...Array(total)].map((_,i)=>{const d=new Date(a);d.setDate(d.getDate()+i);return[br(d),soma(g.filter(x=>x.data===iso(d)))]});
 const acum=diario.slice(0,n).map(([d,v])=>[d,ac+=v]);
 return`<div class="grid">${`<div class="card hero"><small>Ainda posso gastar</small><strong>${R(resta)}</strong><div class="bar"><i style="width:${Math.min(100,pct)}%"></i></div><small>${R(soma(g))} de ${R(lim)} (${pct.toFixed(0)}%). ${resta>0&&!off?R(resta/(total-n+1))+' por dia':''}</small></div>`}
 ${contas().map(c=>card(icone(c)+' '+esc(c.nome),R(saldoEm(c)))).join('')}${card('Total disponível',R(contas().reduce((t,c)=>t+saldoEm(c),0)))}${card('Investido',R(investido()))}
 ${card('Gastos do período',R(soma(g))+`<small>${pct.toFixed(0)}% do limite</small>`)}${card('Limite',R(lim))}${card('Média por dia',R(gasto/n))}${card('Projeção no fim',R(proj)+(lim&&proj>lim?'<small>acima do limite</small>':''))}
 ${card('Ganhos',R(soma(gn)))}${card('Saldo',R(soma(gn)-soma(g)))}${card('Categoria top',top1(grupo(g,x=>x.cat)))}${card('Lugar top',top1(grupo(g,x=>x.lugar)))}
 ${card('Dia de maior gasto',top1(grupo(g,x=>br(D(x.data)))))}${card('Dia da semana top',top1(grupo(g,x=>SEM[D(x.data).getDay()])))}
 ${card('Mês passado até este dia',R(ant))}${card(econ>=0?'Economizou a mais':'Gastou a mais',R(Math.abs(econ)))}${card('Salário em',dias(hoje,sal)+' dias')}</div>
 ${graf('Gasto acumulado e limite',acum,'line',lim?['Limite',acum.map(()=>lim)]:null)}${graf('Gastos por dia',g.length?diario:[])}`},
Lançamentos(){const n={gasto:'Gastos',ganho:'Ganhos',inv:'Investimentos',rend:'Rendimentos',resg:'Resgates'};
 return`<div class="chips">${Object.keys(n).map(k=>`<button data-l="${k}" class="${k===lista?'on':''}">${n[k]}</button>`).join('')}</div>${filtros()}<div id="res" class="lista">${resultado()}</div>`},
Parcelas(){const t=parcelas(),l=t.filter(p=>p.ativa===(filtro==='ativas'));
 return`<div class="chips">${['ativas','encerradas'].map(k=>`<button data-p="${k}" class="${k===filtro?'on':''}">${k[0].toUpperCase()+k.slice(1)} (${t.filter(p=>p.ativa===(k==='ativas')).length})</button>`).join('')}</div>
 <div class="grid">${card('Falta pagar',R(t.reduce((a,p)=>a+p.falta,0)))}${card('Parcelas neste período',R(soma(de('gasto').filter(x=>x.parc==='Sim'))))}</div>
 <div class="lista">${l.map(p=>`<button class="card item" data-id="${p.r.id}"><span>${p.r.como?icone(conta(p.r.como))+' ':''}${esc(p.r.nome)}<small>${p.pagas} de ${p.total} pagas. ${p.ativa?'Próxima em '+br(D(p.r.data))+'. Falta '+R(p.falta):'Encerrada em '+D(p.fim).toLocaleDateString('pt-BR')}</small><span class="bar"><i style="width:${Math.min(100,p.pagas/p.total*100)}%"></i></span></span><b>${R(p.r.valor)}</b></button>`).join('')||`<p>Nenhuma parcela ${filtro==='ativas'?'ativa':'encerrada'}. Ao adicionar um gasto, ative “Parcela”.</p>`}</div>`},
Análise(){const g=de('gasto'),gn=de('ganho'),[a,b]=periodo(off),max=Math.max(1,...grupo(g,x=>x.data).map(x=>x[1]));
 let cal=SEM.map(s=>`<small>${s[0]}</small>`).join('')+'<span></span>'.repeat(a.getDay());const sem=[];
 for(let d=new Date(a),i=0;d<b;d.setDate(d.getDate()+1),i++){const v=soma(g.filter(x=>x.data===iso(d)));cal+=`<div title="${R(v)}" style="--q:${v/max*100}%">${d.getDate()}</div>`;const s=i/7|0;sem[s]??=['Sem. '+(s+1),0];sem[s][1]+=v}
 return`<div class="card"><small>Calendário: quanto mais forte, maior o gasto</small><div class="cal">${cal}</div></div>${extras(g,a,b)}${graf('Gastos por semana',sem)}${graf('Gastos por categoria',grupo(g,x=>x.cat),'doughnut')}${graf('Gastos por lugar',grupo(g,x=>x.lugar))}${graf('Gastos por dia da semana',g.length?SEM.map((s,i)=>[s,soma(g.filter(x=>D(x.data).getDay()===i))]):[])}${graf('Ganhos por categoria',grupo(gn,x=>x.cat),'doughnut')}${graf('Ganhos por lugar',grupo(gn,x=>x.lugar))}${graf('Investimentos por tipo (total)',grupo(tipo('inv'),x=>x.cat),'doughnut')}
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
Ajustes(){const n={virada:'Dia em que o mês vira (1 a 31)',salario:'Dia do salário (1 a 31)',limite:'Limite de gastos do mês',meta:'Meta de investimento'};
 const metas=(t,col,k)=>`<h2>${t}</h2>${[...new Set([...SUG.gasto[col].split(','),...tipo('gasto').map(x=>x[col])])].filter(Boolean).map(v=>`<label>${esc(v)}<input data-m="${k}" name="${esc(v)}" type="number" min="0" step="0.01" placeholder="Sem limite" value="${cfg[k]?.[v]||''}"></label>`).join('')}`;
 return`<form id="aj" class="lista">${Object.keys(n).map(k=>`<label>${n[k]}<input name="${k}" type="number" ${k==='virada'||k==='salario'?'min="1" max="31"':'step="0.01"'} value="${cfg[k]}" required></label>`).join('')}${metas('Limite por categoria','cat','metasCat')}${metas('Limite por lugar','lugar','metasLugar')}<button class="pri">Salvar ajustes</button></form><button id="fix">Copiar gastos fixos do mês passado</button><button id="bkp">Baixar cópia dos dados</button><button id="sair">Sair da conta</button>`}};

function render(){const[a,b]=periodo(off),u=new Date(b);u.setDate(u.getDate()-1);$('#per').textContent=`${br(a)} a ${br(u)}/${u.getFullYear()}`;
 $('#tela').innerHTML=telas[aba]();document.querySelectorAll('.card').forEach((c,i)=>c.style.setProperty('--i',Math.min(i,12)));
 $('#nav').innerHTML=Object.keys(telas).map(k=>`<button data-aba="${k}" class="${k===aba?'on':''}">${ico(k)} ${k}</button>`).join('');desenha()}
const erro=e=>alert('Não foi possível salvar: '+e.message);
const duplicar=({id,grupo,criado,...o})=>editar({...o,data:iso(new Date()),parcN:1});
function editar(x={},t=x.t||(aba==='Lançamentos'?lista:'gasto')){
 const c={gasto:'nome data lugar cat valor como fixo',ganho:'nome data lugar cat valor como',inv:'nome data cat valor como',rend:'nome data valor',resg:'nome data valor como'}[t].split(' ');
 const rot={nome:'Nome',data:'Data',lugar:'Lugar',cat:'Categoria',valor:'Valor (R$)',como:'Forma de pagamento',fixo:'Gasto fixo'},op={fixo:['Não','Sim']};
 const campo=k=>k==='como'?`<span class="chips">${contas().map((c,i)=>`<label class="op"><input type="radio" name="como" value="${esc(c.id)}" ${(x.como?x.como===c.id:!i)?'checked':''}>${icone(c)} ${esc(c.nome)}</label>`).join('')}</span>`:op[k]?`<select name="${k}">${op[k].map(o=>`<option ${x[k]===o?'selected':''}>${o}</option>`).join('')}</select>`:k==='lugar'||k==='cat'?`<input name="${k}" autocomplete="off" value="${esc(x[k])}" required><span class="opts">${[...new Set(tipo(t).map(i=>i[k]).concat(SUG[t]?.[k]?.split(',')||[]))].filter(Boolean).map(v=>`<button type="button" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</span>`:`<input name="${k}" list="l${k}" type="${k==='data'?'date':k==='valor'?'number':'text'}" ${k==='valor'?'step="0.01" inputmode="decimal"'+(t==='rend'?'':' min="0.01"'):''} value="${esc(x[k]??(k==='data'?iso(new Date()):''))}" required><datalist id="l${k}">${[...new Set((k==='nome'&&(t==='rend'||t==='resg')?tipo('inv'):tipo(t)).map(i=>i[k]).concat(SUG[t]?.[k]?.split(',')||[]))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`;
 $('#frm').innerHTML=(x.id?'':`<label>O que adicionar<select id="qual">${Object.entries({gasto:'Gasto',ganho:'Ganho',inv:'Investimento',rend:'Rendimento',resg:'Resgate'}).map(([k,v])=>`<option value="${k}" ${k===t?'selected':''}>${v}</option>`).join('')}</select></label>`)+c.map(k=>k==='como'||k==='lugar'||k==='cat'?`<div class="campo">${rot[k]}${campo(k)}</div>`:`<label>${rot[k]}${campo(k)}</label>`).join('')+(t==='gasto'?`<label class="chave">Parcela<input type="checkbox" id="parc" name="parc" value="Sim" ${x.parc==='Sim'?'checked':''}></label><fieldset id="pf"><label>Parcela atual<input name="parcN" type="number" inputmode="numeric" min="1" value="${x.parcN||1}" required></label><label>Total de parcelas<input name="parcT" type="number" inputmode="numeric" min="2" max="120" value="${x.parcT||2}" required></label><small>O valor é o de cada parcela.${x.grupo?'':' As próximas são lançadas sozinhas, uma por mês.'}</small></fieldset>`:'')+`<button class="pri">Salvar</button>${x.id?'<button type="button" id="copia">Duplicar</button><button type="button" id="del">Excluir</button>':''}<button type="button" id="fecha">Cancelar</button>`;
 $('#frm').onsubmit=e=>{const o={...Object.fromEntries(new FormData(e.target)),t};delete o.qual;o.valor=+o.valor;o.criado=x.criado||Date.now();
  const col=ref.collection('itens'),doc=x.id?col.doc(x.id):col.doc(),lote=db.batch();
  if(o.parc){o.parcN=+o.parcN;o.parcT=+o.parcT;o.grupo=x.grupo||doc.id;
   if(!x.grupo){const d=D(o.data);for(let i=1;i<=o.parcT-o.parcN;i++)lote.set(col.doc(),{...o,parcN:o.parcN+i,data:iso(dia(d.getFullYear(),d.getMonth()+i,d.getDate()))})}}
  lote.set(doc,o);lote.commit().catch(erro);
  if(!x.id){const base=periodo(0)[0],ini=periodo(0,D(o.data))[0];off=(ini.getFullYear()-base.getFullYear())*12+ini.getMonth()-base.getMonth();F=semFiltro();aba='Lançamentos';lista=t;render();scrollTo(0,0)}};
 const pf=$('#pf');if(pf){const liga=()=>{pf.disabled=pf.hidden=!$('#parc').checked},lim=()=>{pf.querySelector('[name=parcN]').max=pf.querySelector('[name=parcT]').value};$('#parc').onchange=liga;pf.oninput=lim;liga();lim()}
 document.querySelectorAll('#frm .campo .opts').forEach(o=>{const i=o.previousElementSibling,filtra=q=>o.querySelectorAll('button').forEach(b=>b.hidden=!b.dataset.v.toLowerCase().includes(q));
  i.onfocus=()=>filtra('');i.oninput=()=>filtra(i.value.toLowerCase());o.onmousedown=e=>e.preventDefault();o.onclick=e=>{const b=e.target.closest('button');if(b){i.value=b.dataset.v;i.blur()}}});
 const dt=$('#frm [type=date]');if(dt)dt.onclick=()=>{try{dt.showPicker()}catch{}};
 if($('#qual'))$('#qual').onchange=e=>editar({},e.target.value);
 $('#fecha').onclick=()=>$('#dlg').close();
 if(x.id)$('#copia').onclick=()=>duplicar(x);
 if(x.id)$('#del').onclick=()=>{if(!confirm('Excluir este lançamento?'))return;const prox=x.grupo?tipo('gasto').filter(y=>y.grupo===x.grupo&&y.parcN>x.parcN):[];
  const todos=prox.length&&confirm(`Excluir também as ${prox.length} parcela(s) seguinte(s)? OK exclui, Cancelar mantém.`)?[x,...prox]:[x];
  todos.forEach(y=>ref.collection('itens').doc(y.id).delete().catch(erro));$('#dlg').close()};
 if(!$('#dlg').open)$('#dlg').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('conta' in d)editarConta(d.conta);else if(b.id==='tema')tema(document.documentElement.dataset.tema==='claro'?'escuro':'claro');else if(b.id==='abre')document.body.classList.add('menu');else if(d.aba){aba=d.aba;document.body.classList.remove('menu');render();scrollTo(0,0)}else if(d.p){filtro=d.p;render()}else if(b.id==='limpa'){F=semFiltro();render()}else if(d.l){F={...semFiltro(),ord:F.ord};lista=d.l;render()}else if(d.ano){ano+=+d.ano;render()}else if(d.id)editar(itens.find(x=>x.id===d.id));
 else if(b.id==='ant'){off--;render()}else if(b.id==='prox'){off++;render()}else if(b.id==='mais')editar();else if(b.id==='sair')auth.signOut();
 else if(b.id==='olho')b.textContent=document.body.classList.toggle('oculto')?'Mostrar':'Ocultar';
 else if(b.id==='fix'){const atual=de('gasto',periodo(0)),novos=de('gasto',periodo(-1)).filter(x=>x.fixo==='Sim'&&x.parc!=='Sim'&&!atual.some(y=>y.nome===x.nome));
  if(confirm(`Copiar ${novos.length} gasto(s) fixo(s) para o mês atual?`))novos.forEach(({id,...o})=>{const d=D(o.data);const n=dia(d.getFullYear(),d.getMonth()+1,d.getDate());ref.collection('itens').add({...o,data:iso(n)}).catch(erro)})}
 else if(b.id==='bkp'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify({cfg,itens})],{type:'application/json'}));l.download=`financas-${iso(new Date())}.json`;l.click()}});
document.addEventListener('submit',e=>{if(e.target.id!=='aj')return;e.preventDefault();const n={...cfg,metasCat:{},metasLugar:{}};e.target.querySelectorAll('input').forEach(i=>{const m=i.dataset.m;if(!m)n[i.name]=+i.value;else if(+i.value)n[m][i.name]=+i.value});cfg=n;ref.set(cfg).catch(erro);off=0;aba='Painel';render()});
$('#login').onsubmit=e=>{e.preventDefault();auth.signInWithEmailAndPassword($('#em').value,$('#pw').value).catch(()=>$('#erro').textContent='Não entrou. Confira e-mail, senha e internet.')};
auth.onAuthStateChanged(u=>{$('#login').hidden=!!u;$('#app').hidden=!u;parar.forEach(f=>f());parar=[];itens=[];if(!u){$('#tela').innerHTML='';return}
 ref=db.doc('usuarios/'+u.uid);const falha=e=>alert('Sem acesso aos dados: confira as regras do Firestore. '+e.code);
 parar=[ref.onSnapshot(s=>{Object.assign(cfg,s.data());render()},falha),ref.collection('itens').onSnapshot(s=>{itens=s.docs.map(d=>({id:d.id,...d.data()}));render()},falha)]});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
function tema(t){document.documentElement.dataset.tema=t;try{localStorage.tema=t}catch{}$('#tema').innerHTML=t==='claro'?ico('lua')+' Modo escuro':ico('sol')+' Modo claro';$('meta[name=theme-color]').content=t==='claro'?'#e4edff':'#0f1220';if(!$('#app').hidden)render()}
for(const[i,n]of[['abre','menu'],['ant','ant'],['prox','prox'],['mais','mais']])$('#'+i).innerHTML=ico(n);
let salvo;try{salvo=localStorage.tema}catch{}tema(salvo||'escuro');
function editarConta(id){const c=conta(id);
 $('#frm').innerHTML=`<label>Nome do tipo<input name="nome" maxlength="30" value="${esc(c?.nome)}" required></label><label>Saldo inicial<input name="saldo" type="number" step="0.01" value="${+c?.saldo||0}" required></label><label>Imagem (deixe vazio para manter)<input name="img" type="file" accept="image/*"></label><button class="pri">Salvar</button>${c&&contas().length>1?`${itens.some(x=>x.como===id)?`<label>Ao excluir, mover lançamentos e saldo inicial para<select id="dest">${contas().filter(y=>y.id!==id).map(y=>`<option value="${esc(y.id)}">${esc(y.nome)}</option>`).join('')}</select></label>`:''}<button type="button" id="del">Excluir</button>`:''}<button type="button" id="fecha">Cancelar</button>`;
 const grava=l=>{cfg.contas=l;ref.set(cfg).catch(erro);render()};
 $('#frm').onsubmit=async e=>{const f=new FormData(e.target),n={id:c?.id||'c'+Date.now(),nome:f.get('nome'),saldo:+f.get('saldo'),icone:c?.icone||''},img=f.get('img');
  if(img?.size)try{const b=await createImageBitmap(img),q=Math.min(b.width,b.height),v=document.createElement('canvas');v.width=v.height=64;v.getContext('2d').drawImage(b,(b.width-q)/2,(b.height-q)/2,q,q,0,0,64,64);n.icone=v.toDataURL()}catch{alert('Não consegui ler essa imagem. Tente PNG ou JPG.')}
  grava(c?contas().map(y=>y.id===n.id?n:y):[...contas(),n])};
 $('#fecha').onclick=()=>$('#dlg').close();
 if($('#del')&&c)$('#del').onclick=async()=>{if(!confirm(`Excluir ${c.nome}?`))return;const para=$('#dest')?.value,usados=itens.filter(x=>x.como===id);
  $('#dlg').close();try{for(let i=0;i<usados.length;i+=400){const lote=db.batch();usados.slice(i,i+400).forEach(x=>lote.update(ref.collection('itens').doc(x.id),{como:para}));lote.commit().catch(erro)}
  grava(contas().filter(y=>y.id!==id).map(y=>y.id===para?{...y,saldo:+y.saldo+(+c.saldo||0)}:y))}catch(e){erro(e)}};
 $('#dlg').showModal()}
$('#fundo').onclick=()=>document.body.classList.remove('menu');
