firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(),db=firebase.firestore();db.enablePersistence().catch(()=>{});
const $=s=>document.querySelector(s),R=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const COR=['70.2% .183 293.541','68.5% .169 237.323','70.4% .14 182.503','70.4% .191 22.216'].map(c=>`oklch(${c})`);
COR.push(...['82% .11 293.541','82% .1 237.323','84% .1 182.503','82% .11 22.216','52% .17 293.541','52% .14 237.323','52% .11 182.503','52% .17 22.216'].map(c=>`oklch(${c})`));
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
const icone=c=>c?.icone?`<img class="ic" alt="" src="${esc(c.icone)}">`:c?.id==='Dinheiro'?'💵':'🏦';
const tabela=(t,cab,ls)=>`<div class="card rola"><small>${t}</small><table><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr>${ls.map(l=>`<tr>${l.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const SUG={gasto:{cat:'Alimentação,Cinema,Transporte,Roupas,Assinaturas,Cabelo,Livros,Formatura,Jogos,Revenda,Outros',lugar:'Shopping,Escola,Internet,Cabelo,Mercado,Rolê,Trabalho,Casa,Restaurante,Show'},ganho:{cat:'Salário,Vale-transporte,Freelance,Presente,Venda,Outros'}};
const de=(t,[a,b]=periodo(off))=>itens.filter(x=>x.t===t&&D(x.data)>=a&&D(x.data)<b);
const tipo=t=>itens.filter(x=>x.t===t);

const card=(t,v,c='')=>`<div class="card ${c}"><small>${t}</small><strong>${v}</strong></div>`;
const graf=(titulo,pares,type='bar',extra)=>{const id='g'+fila.length;fila.push({id,pares,type,extra});return`<div class="card"><small>${titulo}</small>${pares.length?`<canvas id="${id}"></canvas>`:'<p>Sem lançamentos ainda. Toque em + para adicionar.</p>'}</div>`};
function desenha(){graficos.forEach(g=>g.destroy());graficos=[];const css=getComputedStyle(document.documentElement);Chart.defaults.color=css.getPropertyValue('--m');
 for(const f of fila){const el=$('#'+f.id);if(!el)continue;const pizza=f.type==='doughnut';
  graficos.push(new Chart(el,{type:f.type,data:{labels:f.pares.map(p=>p[0]),datasets:[{label:'R$',data:f.pares.map(p=>p[1]),backgroundColor:pizza?COR:COR[fila.indexOf(f)%4],borderColor:pizza?css.getPropertyValue('--s'):COR[fila.indexOf(f)%4],borderRadius:8,tension:.35},...(f.extra?[{label:f.extra[0],data:f.extra[1],borderColor:COR[3],backgroundColor:COR[3],type:'line',pointRadius:0}]:[])]},
  options:{animation:{duration:1100,easing:'easeOutQuart'},plugins:{legend:{display:pizza||!!f.extra,position:'bottom'}}}}))}fila=[]}
const linhas=a=>[...a].sort((x,y)=>y.data.localeCompare(x.data)).map(x=>`<button class="card item" data-id="${x.id}"><span>${x.como?icone(conta(x.como))+' ':''}${esc(x.nome)}<small>${br(D(x.data))} ${esc([x.lugar,x.cat,conta(x.como)?.nome,x.fixo==='Sim'?'fixo':''].filter(Boolean).join(', '))}</small></span><b>${R(x.valor)}</b></button>`).join('')||'<p>Nada por aqui neste período. Toque em + para adicionar.</p>';
const investido=()=>soma(tipo('inv'))+soma(tipo('rend'))-soma(tipo('resg'));
const saldoEm=(c,ate=new Date())=>+(c.saldo||0)+[['ganho',1],['gasto',-1],['inv',-1],['resg',1]].reduce((s,[t,k])=>s+k*soma(tipo(t).filter(x=>x.como===c.id&&D(x.data)<=ate)),0);
const top1=p=>p[0]?`${esc(p[0][0])}<small>${R(p[0][1])}</small>`:'—';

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
 return`<div class="chips">${Object.keys(n).map(k=>`<button data-l="${k}" class="${k===lista?'on':''}">${n[k]}</button>`).join('')}</div><h2>${n[lista]}: ${R(soma(de(lista)))}</h2><div class="lista">${linhas(de(lista))}</div>`},
Análise(){const g=de('gasto'),gn=de('ganho'),[a,b]=periodo(off),max=Math.max(1,...grupo(g,x=>x.data).map(x=>x[1]));
 let cal=SEM.map(s=>`<small>${s[0]}</small>`).join('')+'<span></span>'.repeat(a.getDay());const sem=[];
 for(let d=new Date(a),i=0;d<b;d.setDate(d.getDate()+1),i++){const v=soma(g.filter(x=>x.data===iso(d)));cal+=`<div title="${R(v)}" style="--q:${v/max*100}%">${d.getDate()}</div>`;const s=i/7|0;sem[s]??=['Sem. '+(s+1),0];sem[s][1]+=v}
 return`<div class="card"><small>Calendário: quanto mais forte, maior o gasto</small><div class="cal">${cal}</div></div>${graf('Gastos por semana',sem)}${graf('Gastos por categoria',grupo(g,x=>x.cat),'doughnut')}${graf('Gastos por lugar',grupo(g,x=>x.lugar))}${graf('Gastos por dia da semana',g.length?SEM.map((s,i)=>[s,soma(g.filter(x=>D(x.data).getDay()===i))]):[])}${graf('Ganhos por categoria',grupo(gn,x=>x.cat),'doughnut')}${graf('Ganhos por lugar',grupo(gn,x=>x.lugar))}${graf('Investimentos por tipo (total)',grupo(tipo('inv'),x=>x.cat),'doughnut')}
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
Ajustes(){const n={virada:'Dia em que o mês vira (1 a 31)',salario:'Dia do salário (1 a 31)',limite:'Limite de gastos do mês',meta:'Meta de investimento'};
 return`<h2>Contas e dinheiro</h2>${contas().map(c=>`<button class="card item" data-conta="${esc(c.id)}"><span>${icone(c)} ${esc(c.nome)}</span><small>inicial ${R(c.saldo)}</small></button>`).join('')}<button data-conta="">Adicionar conta</button><form id="aj" class="lista">${Object.keys(n).map(k=>`<label>${n[k]}<input name="${k}" type="number" ${k==='virada'||k==='salario'?'min="1" max="31"':'step="0.01"'} value="${cfg[k]}" required></label>`).join('')}<button class="pri">Salvar ajustes</button></form><button id="fix">Copiar gastos fixos do mês passado</button><button id="bkp">Baixar cópia dos dados</button><button id="sair">Sair da conta</button>`}};

function render(){const[a,b]=periodo(off),u=new Date(b);u.setDate(u.getDate()-1);$('#per').textContent=`${br(a)} a ${br(u)}/${u.getFullYear()}`;
 $('#tela').innerHTML=telas[aba]();document.querySelectorAll('.card').forEach((c,i)=>c.style.setProperty('--i',Math.min(i,12)));
 $('#nav').innerHTML=Object.keys(telas).map(k=>`<button data-aba="${k}" class="${k===aba?'on':''}">${k}</button>`).join('');desenha()}
const erro=e=>alert('Não foi possível salvar: '+e.message);
function editar(x={},t=x.t||(aba==='Lançamentos'?lista:'gasto')){
 const c={gasto:'nome data lugar cat valor como fixo',ganho:'nome data lugar cat valor tipo como',inv:'nome data cat valor como',rend:'nome data valor',resg:'nome data valor como'}[t].split(' ');
 const rot={nome:'Nome',data:'Data',lugar:'Lugar',cat:'Categoria',valor:'Valor (R$)',como:'Banco ou dinheiro',fixo:'Gasto fixo',tipo:'Tipo'},op={fixo:['Não','Sim']};
 const campo=k=>k==='como'?`<span class="chips">${contas().map((c,i)=>`<label class="op"><input type="radio" name="como" value="${esc(c.id)}" ${(x.como?x.como===c.id:!i)?'checked':''}>${icone(c)} ${esc(c.nome)}</label>`).join('')}</span>`:op[k]?`<select name="${k}">${op[k].map(o=>`<option ${x[k]===o?'selected':''}>${o}</option>`).join('')}</select>`:`<input name="${k}" list="l${k}" type="${k==='data'?'date':k==='valor'?'number':'text'}" ${k==='valor'?'step="0.01" inputmode="decimal"'+(t==='rend'?'':' min="0.01"'):''} value="${esc(x[k]??(k==='data'?iso(new Date()):''))}" required><datalist id="l${k}">${[...new Set((k==='nome'&&(t==='rend'||t==='resg')?tipo('inv'):tipo(t)).map(i=>i[k]).concat(SUG[t]?.[k]?.split(',')||[]))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`;
 $('#frm').innerHTML=(x.id?'':`<label>O que adicionar<select id="qual">${Object.entries({gasto:'Gasto',ganho:'Ganho',inv:'Investimento',rend:'Rendimento',resg:'Resgate'}).map(([k,v])=>`<option value="${k}" ${k===t?'selected':''}>${v}</option>`).join('')}</select></label>`)+c.map(k=>k==='como'?`<div>${rot[k]}${campo(k)}</div>`:`<label>${rot[k]}${campo(k)}</label>`).join('')+`<button class="pri">Salvar</button>${x.id?'<button type="button" id="del">Excluir</button>':''}<button type="button" id="fecha">Cancelar</button>`;
 $('#frm').onsubmit=e=>{const o={...Object.fromEntries(new FormData(e.target)),t};delete o.qual;o.valor=+o.valor;(x.id?ref.collection('itens').doc(x.id).set(o):ref.collection('itens').add(o)).catch(erro)};
 if($('#qual'))$('#qual').onchange=e=>editar({},e.target.value);
 $('#fecha').onclick=()=>$('#dlg').close();
 if(x.id)$('#del').onclick=()=>{if(confirm('Excluir este lançamento?')){ref.collection('itens').doc(x.id).delete().catch(erro);$('#dlg').close()}};
 if(!$('#dlg').open)$('#dlg').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('conta' in d)editarConta(d.conta);else if(b.id==='tema')tema(document.documentElement.dataset.tema==='claro'?'escuro':'claro');else if(b.id==='abre')document.body.classList.add('menu');else if(d.aba){aba=d.aba;document.body.classList.remove('menu');render();scrollTo(0,0)}else if(d.l){lista=d.l;render()}else if(d.ano){ano+=+d.ano;render()}else if(d.id)editar(itens.find(x=>x.id===d.id));
 else if(b.id==='ant'){off--;render()}else if(b.id==='prox'){off++;render()}else if(b.id==='mais')editar();else if(b.id==='sair')auth.signOut();
 else if(b.id==='olho')b.textContent=document.body.classList.toggle('oculto')?'Mostrar':'Ocultar';
 else if(b.id==='fix'){const atual=de('gasto',periodo(0)),novos=de('gasto',periodo(-1)).filter(x=>x.fixo==='Sim'&&!atual.some(y=>y.nome===x.nome));
  if(confirm(`Copiar ${novos.length} gasto(s) fixo(s) para o mês atual?`))novos.forEach(({id,...o})=>{const d=D(o.data);const n=dia(d.getFullYear(),d.getMonth()+1,d.getDate());ref.collection('itens').add({...o,data:iso(n)}).catch(erro)})}
 else if(b.id==='bkp'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify({cfg,itens})],{type:'application/json'}));l.download=`financas-${iso(new Date())}.json`;l.click()}});
document.addEventListener('submit',e=>{if(e.target.id!=='aj')return;e.preventDefault();cfg={...cfg,...Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,+v]))};ref.set(cfg).catch(erro);off=0;aba='Painel';render()});
$('#login').onsubmit=e=>{e.preventDefault();auth.signInWithEmailAndPassword($('#em').value,$('#pw').value).catch(()=>$('#erro').textContent='Não entrou. Confira e-mail, senha e internet.')};
auth.onAuthStateChanged(u=>{$('#login').hidden=!!u;$('#app').hidden=!u;parar.forEach(f=>f());parar=[];itens=[];if(!u){$('#tela').innerHTML='';return}
 ref=db.doc('usuarios/'+u.uid);const falha=e=>alert('Sem acesso aos dados: confira as regras do Firestore. '+e.code);
 parar=[ref.onSnapshot(s=>{Object.assign(cfg,s.data());render()},falha),ref.collection('itens').onSnapshot(s=>{itens=s.docs.map(d=>({id:d.id,...d.data()}));render()},falha)]});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
function tema(t){document.documentElement.dataset.tema=t;try{localStorage.tema=t}catch{}$('#tema').textContent=t==='claro'?'🌙 Modo escuro':'☀️ Modo claro';$('meta[name=theme-color]').content=t==='claro'?'#ede4ff':'#14111f';if(!$('#app').hidden)render()}
let salvo;try{salvo=localStorage.tema}catch{}tema(salvo||'escuro');
function editarConta(id){const c=conta(id);
 $('#frm').innerHTML=`<label>Nome<input name="nome" maxlength="30" value="${esc(c?.nome)}" required></label><label>Saldo inicial<input name="saldo" type="number" step="0.01" value="${+c?.saldo||0}" required></label><label>Imagem do ícone<input name="img" type="file" accept="image/*"></label><button class="pri">Salvar conta</button>${c?'<button type="button" id="del">Excluir conta</button>':''}<button type="button" id="fecha">Cancelar</button>`;
 const grava=l=>{cfg.contas=l;ref.set(cfg).catch(erro);render()};
 $('#frm').onsubmit=async e=>{const f=new FormData(e.target),n={id:c?.id||'c'+Date.now(),nome:f.get('nome'),saldo:+f.get('saldo'),icone:c?.icone||''},img=f.get('img');
  if(img?.size)try{const b=await createImageBitmap(img),q=Math.min(b.width,b.height),v=document.createElement('canvas');v.width=v.height=64;v.getContext('2d').drawImage(b,(b.width-q)/2,(b.height-q)/2,q,q,0,0,64,64);n.icone=v.toDataURL()}catch{alert('Não consegui ler essa imagem. Tente PNG ou JPG.')}
  grava(c?contas().map(y=>y.id===n.id?n:y):[...contas(),n])};
 $('#fecha').onclick=()=>$('#dlg').close();
 if(c)$('#del').onclick=()=>{if(contas().length<2||itens.some(x=>x.como===id))return alert('Esta conta tem lançamentos ou é a única. Não dá para excluir.');if(confirm('Excluir esta conta?')){grava(contas().filter(y=>y.id!==id));$('#dlg').close()}};
 $('#dlg').showModal()}
$('#fundo').onclick=()=>document.body.classList.remove('menu');
$('#ceu').innerHTML=Array.from({length:36},()=>`<i style="left:${Math.random()*96}%;top:${Math.random()*96}%;font-size:${8+Math.random()*18}px;animation-delay:-${Math.random()*4}s">✦</i>`).join('');
