firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(),db=firebase.firestore();db.enablePersistence().catch(()=>{});
const $=s=>document.querySelector(s),R=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const COR=['70.2% .183 293.541','68.5% .169 237.323','70.4% .14 182.503','70.4% .191 22.216'].map(c=>`oklch(${c})`);
const SEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],MES=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const D=s=>new Date(s+'T00:00'),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,br=d=>d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const soma=a=>a.reduce((t,x)=>t+(+x.valor||0),0),dias=(a,b)=>Math.round((b-a)/864e5);
const grupo=(a,f)=>Object.entries(a.reduce((o,x)=>{const k=f(x)||'Outros';o[k]=(o[k]||0)+(+x.valor);return o},{})).sort((a,b)=>b[1]-a[1]);
let itens=[],cfg={virada:6,salario:5,limite:0,meta:0,banco:0,dinheiro:0},off=0,aba='Painel',lista='gasto',ano=new Date().getFullYear(),ref,graficos=[],fila=[],parar=[];
const periodo=(o=0,d=new Date())=>{const v=+cfg.virada,m=d.getMonth()-(d.getDate()<v?1:0)+o;return[new Date(d.getFullYear(),m,v),new Date(d.getFullYear(),m+1,v)]};
const de=(t,[a,b]=periodo(off))=>itens.filter(x=>x.t===t&&D(x.data)>=a&&D(x.data)<b);
const tipo=t=>itens.filter(x=>x.t===t);

const card=(t,v,c='')=>`<div class="card ${c}"><small>${t}</small><strong>${v}</strong></div>`;
const graf=(titulo,pares,type='bar',extra)=>{const id='g'+fila.length;fila.push({id,pares,type,extra});return`<div class="card"><small>${titulo}</small>${pares.length?`<canvas id="${id}"></canvas>`:'<p>Sem lançamentos ainda. Toque em + para adicionar.</p>'}</div>`};
function desenha(){graficos.forEach(g=>g.destroy());graficos=[];Chart.defaults.color='#a5a0bb';
 for(const f of fila){const el=$('#'+f.id);if(!el)continue;const pizza=f.type==='doughnut';
  graficos.push(new Chart(el,{type:f.type,data:{labels:f.pares.map(p=>p[0]),datasets:[{label:'R$',data:f.pares.map(p=>p[1]),backgroundColor:pizza?COR:COR[fila.indexOf(f)%4],borderColor:pizza?'#201c30':COR[fila.indexOf(f)%4],borderRadius:8,tension:.35},...(f.extra?[{label:f.extra[0],data:f.extra[1],borderColor:COR[3],backgroundColor:COR[3],type:'line',pointRadius:0}]:[])]},
  options:{animation:{duration:1100,easing:'easeOutQuart'},plugins:{legend:{display:pizza||!!f.extra,position:'bottom'}}}}))}fila=[]}
const linhas=a=>[...a].sort((x,y)=>y.data.localeCompare(x.data)).map(x=>`<button class="card item" data-id="${x.id}"><span>${esc(x.nome)}<small>${br(D(x.data))} ${esc([x.lugar,x.cat,x.como,x.fixo==='Sim'?'fixo':''].filter(Boolean).join(', '))}</small></span><b>${R(x.valor)}</b></button>`).join('')||'<p>Nada por aqui neste período. Toque em + para adicionar.</p>';
const investido=()=>soma(tipo('inv'))+soma(tipo('rend'))-soma(tipo('resg'));
const saldoEm=c=>+cfg[c==='Banco'?'banco':'dinheiro']+[['ganho',1],['gasto',-1],['inv',-1],['resg',1]].reduce((s,[t,k])=>s+k*soma(tipo(t).filter(x=>x.como===c&&D(x.data)<=new Date())),0);
const top1=p=>p[0]?`${esc(p[0][0])}<small>${R(p[0][1])}</small>`:'—';

const telas={
Painel(){const [a,b]=periodo(off),g=de('gasto'),gn=de('ganho'),total=dias(a,b),hoje=D(iso(new Date()));
 const n=Math.max(1,Math.min(total,dias(a,hoje)+1)),ate=g.filter(x=>dias(a,D(x.data))<n),gasto=soma(ate),lim=+cfg.limite,pct=lim?soma(g)/lim*100:0;
 const fixos=soma(g.filter(x=>x.fixo==='Sim')),vari=soma(ate.filter(x=>x.fixo!=='Sim')),proj=fixos+vari/n*total;
 const pa=periodo(off-1),ant=soma(de('gasto',pa).filter(x=>dias(pa[0],D(x.data))<n)),econ=ant-gasto,resta=lim-soma(g);
 let sal=new Date(hoje.getFullYear(),hoje.getMonth(),+cfg.salario);if(sal<hoje)sal.setMonth(sal.getMonth()+1);
 let ac=0;const diario=[...Array(total)].map((_,i)=>{const d=new Date(a);d.setDate(d.getDate()+i);return[br(d),soma(g.filter(x=>x.data===iso(d)))]});
 const acum=diario.slice(0,n).map(([d,v])=>[d,ac+=v]);
 return`<div class="grid">${`<div class="card hero"><small>Ainda posso gastar</small><strong>${R(resta)}</strong><div class="bar"><i style="width:${Math.min(100,pct)}%"></i></div><small>${R(soma(g))} de ${R(lim)} (${pct.toFixed(0)}%). ${resta>0&&!off?R(resta/(total-n+1))+' por dia':''}</small></div>`}
 ${card('Bancos',R(saldoEm('Banco')))}${card('Dinheiro físico',R(saldoEm('Dinheiro')))}${card('Total disponível',R(saldoEm('Banco')+saldoEm('Dinheiro')))}${card('Investido',R(investido()))}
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
 return`<div class="chips"><button data-ano="-1">‹ ${ano-1}</button><button class="on">${ano}</button><button data-ano="1">${ano+1} ›</button></div><div class="grid">${card('Gastos no ano',R(soma(g)))}${card('Média mensal',R(soma(g)/meses))}${card('Ganhos no ano',R(soma(gn)))}${card('Saldo no ano',R(soma(gn)-soma(g)))}
 <div class="card hero"><small>Investido / meta</small><strong>${pct.toFixed(0)}%</strong><div class="bar"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></div><small>${R(investido())} de ${R(meta)}</small></div></div>
 ${graf('Gastos por mês',porMes(g))}${graf('Ganhos por mês',porMes(gn))}${graf('Saldo por mês',saldo,'line')}${graf('Investido por mês',porMes(iv))}${graf('Gastos por categoria',grupo(g,x=>x.cat),'doughnut')}${graf('Gastos por lugar',grupo(g,x=>x.lugar))}${graf('Ganhos por categoria',grupo(gn,x=>x.cat),'doughnut')}${graf('Ganhos por lugar',grupo(gn,x=>x.lugar))}
 ${graf('Total de gastos por ano',grupo(tipo('gasto'),x=>periodo(0,D(x.data))[0].getFullYear()).sort())}`},
Ajustes(){const n={virada:'Dia em que o mês vira (1 a 28)',salario:'Dia do salário (1 a 28)',limite:'Limite de gastos do mês',meta:'Meta de investimento',banco:'Saldo inicial nos bancos',dinheiro:'Dinheiro físico inicial'};
 return`<form id="aj" class="lista">${Object.keys(n).map(k=>`<label>${n[k]}<input name="${k}" type="number" ${k==='virada'||k==='salario'?'min="1" max="28"':'step="0.01"'} value="${cfg[k]}" required></label>`).join('')}<button class="pri">Salvar ajustes</button></form><button id="fix">Copiar gastos fixos do mês passado</button><button id="bkp">Baixar cópia dos dados</button><button id="sair">Sair da conta</button>`}};

function render(){const[a,b]=periodo(off),u=new Date(b);u.setDate(u.getDate()-1);$('#per').textContent=`${br(a)} a ${br(u)}/${u.getFullYear()}`;
 $('#tela').innerHTML=telas[aba]();document.querySelectorAll('.card').forEach((c,i)=>c.style.setProperty('--i',Math.min(i,12)));
 $('#nav').innerHTML=Object.keys(telas).map(k=>`<button data-aba="${k}" class="${k===aba?'on':''}">${k}</button>`).join('');desenha()}
const erro=e=>alert('Não foi possível salvar: '+e.message);
function editar(x={},t=x.t||(aba==='Lançamentos'?lista:'gasto')){
 const c={gasto:'nome data lugar cat valor como fixo',ganho:'nome data lugar cat valor tipo como',inv:'nome data cat valor como',rend:'nome data valor',resg:'nome data valor como'}[t].split(' ');
 const rot={nome:'Nome',data:'Data',lugar:'Lugar',cat:'Categoria',valor:'Valor (R$)',como:'Banco ou dinheiro',fixo:'Gasto fixo',tipo:'Tipo'},op={como:['Banco','Dinheiro'],fixo:['Não','Sim']};
 const campo=k=>op[k]?`<select name="${k}">${op[k].map(o=>`<option ${x[k]===o?'selected':''}>${o}</option>`).join('')}</select>`:`<input name="${k}" list="l${k}" type="${k==='data'?'date':k==='valor'?'number':'text'}" ${k==='valor'?'step="0.01" inputmode="decimal"'+(t==='rend'?'':' min="0.01"'):''} value="${esc(x[k]??(k==='data'?iso(new Date()):''))}" required><datalist id="l${k}">${[...new Set((k==='nome'&&(t==='rend'||t==='resg')?tipo('inv'):tipo(t)).map(i=>i[k]))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`;
 $('#frm').innerHTML=(x.id?'':`<label>O que adicionar<select id="qual">${Object.entries({gasto:'Gasto',ganho:'Ganho',inv:'Investimento',rend:'Rendimento',resg:'Resgate'}).map(([k,v])=>`<option value="${k}" ${k===t?'selected':''}>${v}</option>`).join('')}</select></label>`)+c.map(k=>`<label>${rot[k]}${campo(k)}</label>`).join('')+`<button class="pri">Salvar</button>${x.id?'<button type="button" id="del">Excluir</button>':''}<button type="button" id="fecha">Cancelar</button>`;
 $('#frm').onsubmit=e=>{const o={...Object.fromEntries(new FormData(e.target)),t};delete o.qual;o.valor=+o.valor;(x.id?ref.collection('itens').doc(x.id).set(o):ref.collection('itens').add(o)).catch(erro)};
 if($('#qual'))$('#qual').onchange=e=>editar({},e.target.value);
 $('#fecha').onclick=()=>$('#dlg').close();
 if(x.id)$('#del').onclick=()=>{if(confirm('Excluir este lançamento?')){ref.collection('itens').doc(x.id).delete().catch(erro);$('#dlg').close()}};
 if(!$('#dlg').open)$('#dlg').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.aba){aba=d.aba;render()}else if(d.l){lista=d.l;render()}else if(d.ano){ano+=+d.ano;render()}else if(d.id)editar(itens.find(x=>x.id===d.id));
 else if(b.id==='ant'){off--;render()}else if(b.id==='prox'){off++;render()}else if(b.id==='mais')editar();else if(b.id==='sair')auth.signOut();
 else if(b.id==='olho')b.textContent=document.body.classList.toggle('oculto')?'Mostrar':'Ocultar';
 else if(b.id==='fix'){const atual=de('gasto',periodo(0)),novos=de('gasto',periodo(-1)).filter(x=>x.fixo==='Sim'&&!atual.some(y=>y.nome===x.nome));
  if(confirm(`Copiar ${novos.length} gasto(s) fixo(s) para o mês atual?`))novos.forEach(({id,...o})=>{const d=D(o.data);d.setMonth(d.getMonth()+1);ref.collection('itens').add({...o,data:iso(d)}).catch(erro)})}
 else if(b.id==='bkp'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify({cfg,itens})],{type:'application/json'}));l.download=`financas-${iso(new Date())}.json`;l.click()}});
document.addEventListener('submit',e=>{if(e.target.id!=='aj')return;e.preventDefault();cfg=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,+v]));ref.set(cfg).catch(erro);off=0;aba='Painel';render()});
$('#login').onsubmit=e=>{e.preventDefault();auth.signInWithEmailAndPassword($('#em').value,$('#pw').value).catch(()=>$('#erro').textContent='Não entrou. Confira e-mail, senha e internet.')};
auth.onAuthStateChanged(u=>{$('#login').hidden=!!u;$('#app').hidden=!u;parar.forEach(f=>f());parar=[];itens=[];if(!u){$('#tela').innerHTML='';return}
 ref=db.doc('usuarios/'+u.uid);const falha=e=>alert('Sem acesso aos dados: confira as regras do Firestore. '+e.code);
 parar=[ref.onSnapshot(s=>{Object.assign(cfg,s.data());render()},falha),ref.collection('itens').onSnapshot(s=>{itens=s.docs.map(d=>({id:d.id,...d.data()}));render()},falha)]});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
