let focus56='',filter56='all'
const clamp56=x=>Math.max(0,Math.min(100,Math.round(x)))
const totals56=a=>a.reduce((n,x)=>n+x,0)
const average56=a=>Math.round(totals56(a)/Math.max(1,a.length))
function members56(){return state.squad.filter(p=>!p.return31&&!p.loanUntil&&!p.released&&p.status!=='In prestito')}
function room56(){
 office55()
 const r=state.room56??={game:0,log:[],press:[],seq:0}
 for(const p of members56()){
  const seed=Array.from(p.name).reduce((a,c)=>a*31+c.codePointAt(0)>>>0,7)
  const d=p.social56??={trait:seed%4,bond:65+seed%16,recent:[],cool:0,group:(seed>>>4)%3,coach:state.manager.name}
  if(d.coach!==state.manager.name){d.coach=state.manager.name;d.bond=70}
 }
 return r
}
function tier56(p){
 return p.age>=28&&p.rating>=70?'Leader':p.age<=21?'Emergente':p.rating>=70?'Punto fermo':'Rotazione'
}
function expectation56(p){
 const base={'Leader':45,'Punto fermo':45,'Emergente':12,'Rotazione':18}[tier56(p)]
 return Math.max(5,base+[10,-6,0,-10][p.social56.trait])
}
function circle56(p){return ['Gruppo giallo','Gruppo blu','Gruppo scaligero'][p.social56.group]}
function profile56(p){return ['Ambizioso','Leale','Competitivo','Paziente'][p.social56.trait]}
function boost56(p,n){p.mood55=clamp56((p.mood55??75)+n)}
function relation56(p,n){p.social56.bond=clamp56(p.social56.bond+n)}
function log56(text,press=false){
 const r=state.room56
 r.log.unshift(dateFmt(state.date)+' · '+text);r.log.length=Math.min(32,r.log.length)
 if(press){r.press.unshift(r.log[0]);r.press.length=Math.min(5,r.press.length)}
}
function send56(p,kind){
 const r=state.room56,d=p.social56
 const text=kind==='wage'?'Chiedo un adeguamento dello stipendio per il mio rendimento.':kind==='move'?'Voglio essere messo sul mercato per giocare di più.':'Vorrei più spazio. Possiamo parlare del mio ruolo?'
 const id=++r.seq
 d.ask={id,kind,text,wait:0,wage:Math.ceil((p.wage||0)*110/100000)*1000}
 const box=state.inbox
 box.items.unshift({id:++box.seq,kind:'room56',ref:id,from:p.name,title:['Colloquio richiesto','Richiesta di aumento','Richiesta di cessione'][['time','wage','move'].indexOf(kind)],date:state.date,text})
 log56(p.name+' · '+text,kind==='move')
}
function resolve56(p,text,delta){
 const d=p.social56
 delete d.ask;d.cool=state.room56.game+6
 boost56(p,delta);relation56(p,Math.sign(delta)*3)
 for(const q of members56())if(q!==p&&q.social56.group===d.group)boost56(q,Math.sign(delta)*(tier56(p)==='Leader'?2:1))
 log56(p.name+' · '+text)
}
function update56(m){
 const r=room56(),group=members56(),eligible=m.eligible56||[],queue=[]
 r.game++
 for(const p of group){
  const d=p.social56,minutes=m.minutes[state.squad.indexOf(p)]||0
  if(!eligible.includes(p.uid55)&&!minutes)continue
  d.recent.push(minutes);d.recent=d.recent.slice(-5)
  const reserve=p.role==='POR'&&group.some(q=>q.role==='POR'&&q.rating>p.rating)
  const short=d.recent.length===5&&average56(d.recent)<expectation56(p)
  const disappointed=short&&d.cool<=r.game&&!p.listPrice
  const patience=reserve?.25:tier56(p)==='Rotazione'||tier56(p)==='Emergente'?.55:1
  const loss=Math.max(1,Math.round([5,2,4,2][d.trait]*patience))
  relation56(p,minutes>=expectation56(p)?3:disappointed?-loss:0)
  boost56(p,minutes>=45?2:disappointed?-loss:0)
  if(d.promise){
   d.promise.minutes+=minutes
   if(++d.promise.games===3||d.promise.minutes>=90){
    const ok=d.promise.minutes>=90
    delete d.promise
    resolve56(p,ok?'Promessa mantenuta.':'Promessa di impiego non mantenuta.',ok?12:-16)
    if(!ok&&!owner41(p)&&!p.listPrice)send56(p,'move')
   }
   continue
  }
  if(d.ask){
   const a=d.ask
   if((a.kind==='move'&&p.listPrice)||(a.kind==='wage'&&p.wage>=a.wage)||(a.kind==='time'&&d.recent.length>=3&&average56(d.recent)>=expectation56(p))){
    resolve56(p,'Richiesta soddisfatta.',8);continue
   }
   if(++a.wait===3){
    boost56(p,-7);relation56(p,-6)
    if(a.kind==='time'&&!owner41(p)&&!p.listPrice)send56(p,'move')
    else log56(p.name+' manifesta il proprio malcontento alla stampa.',true)
   }
   continue
  }
  if(d.cool>r.game||p.listPrice)continue
  if(short&&d.bond<=(reserve?52:60))queue.push([p,(!owner41(p)&&d.bond<38)?'move':'time'])
  else if(!owner41(p)&&p.wage>0&&p.form>=7&&p.stats?.apps>=6&&d.raiseYear!==state.year)queue.push([p,'wage'])
 }
 if(queue.length&&group.filter(p=>p.social56.ask).length<4){
  const [p,kind]=queue.sort(([a],[b])=>a.social56.bond-b.social56.bond)[0]
  if(kind==='wage')p.social56.raiseYear=state.year
  send56(p,kind)
 }
 const tension=group.filter(p=>p.social56.bond<40)
 if(tension.length>=4){
  state.manager.morale=Math.max(35,state.manager.morale-2)
  if(!r.crisis){log56('Una parte della rosa mette in discussione il mister.',true);r.crisis=true}
 }else r.crisis=false
}
function choice56(i,key){
 const r=room56(),p=state.squad[i]
 if(!members56().includes(p))return
 const d=p.social56,a=d.ask
 if(key==='chat'||key==='challenge'){
  if(d.talk>r.game)return
  d.talk=r.game+3
  const good=key==='chat'||d.trait===2||d.trait===0
  boost56(p,good?(key==='chat'?5:9):-4);relation56(p,good?4:-3)
  log56(p.name+' · '+(good?'Colloquio positivo.':'Non ha apprezzato il richiamo.'))
 }else if(key==='captain'||key==='vice'){
  const o=office55(),m=draft55()
  if(o.mode===0||!m.field.includes(i))return
  if(key==='vice'){
   if(i===duty55(m,0))return
   o.vice56=p.uid55
  }else{
   if(o.vice56===p.uid55)o.vice56=state.squad[duty55(m,0)]?.uid55
   m.tasks[0]=p.uid55;save55(m)
  }
  log56(p.name+(key==='vice'?' nominato vicecapitano.':' nominato capitano.'))
 }else if(!a)return
 else if(key==='promise'&&a.kind==='time'){
  d.promise={games:0,minutes:0}
  resolve56(p,'Promessi 90 minuti nelle prossime tre gare disponibili.',5)
 }else if(key==='raise'&&a.kind==='wage'&&!owner41(p)){
  if(p.wage<a.wage&&!confirm('Portare lo stipendio annuo di '+p.name+' a '+cashText(a.wage)+' dalla data odierna?'))return
  p.wage=Math.max(p.wage,a.wage)
  resolve56(p,'Nuovo stipendio annuo · '+cashText(p.wage),12)
 }else if(key==='list'&&a.kind==='move'&&!owner41(p)){
  if(!confirm('Mettere in vendita '+p.name+' a '+cashText(p.value)+'?'))return
  p.listPrice=Math.max(1,p.value)
  resolve56(p,'Inserito nella lista di vendita.',8)
 }else if(key==='no')resolve56(p,'Richiesta respinta.',-10)
 persist()
}
function meeting56(k){
 const r=room56()
 if(r.next>r.game)return
 r.next=r.game+4
 for(const p of members56()){
  const d=p.social56
  boost56(p,k===0?4:k===1&&[0,2].includes(d.trait)?8:k===2&&d.bond<50?-3:1)
  relation56(p,k===2?8:2)
 }
 state.manager.morale=clamp56(state.manager.morale+(k===2?6:2))
 log56(['La squadra apprezza il sostegno della presidenza.','Obiettivo vittoria. I più competitivi rispondono con entusiasmo.','Fiducia al mister. I rapporti migliorano, ma gli scontenti perdono morale.'][k])
 persist()
}
function officer56(m,ids){
 const captain=duty55(m,0,ids)
 if(state.office55.mode===0)return ids.filter(i=>i!==captain).sort((a,b)=>dutyScore55(b,0)-dutyScore55(a,0))[0]
 return ids.find(i=>i!==captain&&state.squad[i].uid55===state.office55?.vice56)??ids.filter(i=>i!==captain).sort((a,b)=>dutyScore55(b,0)-dutyScore55(a,0))[0]
}
function select56(i){
 focus56=state.squad[i]?.uid55||''
 filter56='all';changePage('room56')
 document.getElementById('talk56')?.scrollIntoView({block:'center'})
}
function roomPage56(){
 const r=room56(),group=members56(),m=draft55(),ids=m.field.filter(i=>i>=0)
 const c=duty55(m,0,ids),v=officer56(m,ids)
 const ask=group.filter(p=>p.social56.ask)
 const selected=group.find(p=>p.uid55===focus56)||ask[0]||state.squad[c]||group[0]
 if(!selected)return '<p>Nessun tesserato disponibile.</p>'
 const i=state.squad.indexOf(selected),d=selected.social56,a=d.ask
 const badge=p=>p===state.squad[c]?'Capitano':p===state.squad[v]?'Vicecapitano':tier56(p)
 const btn=(k,label)=>`<button class="secondary" onclick="choice56(${i},'${k}')">${label}</button>`
 const photo=p=>`<div class="head56">${face54(p)}<div><b>${escapeHtml(p.name)}</b><small>${badge(p)} · ${profile56(p)}</small></div></div>`
 const show=group.filter(p=>filter56==='all'||filter56==='open'&&(p.social56.ask||p.social56.promise)||filter56===String(p.social56.group))
 const trouble=group.filter(p=>p.social56.bond<40).length
 const row=(k,x)=>`<div class="bar56"><span>${k}</span><meter min="0" max="100" low="45" high="70" optimum="90" value="${x}"></meter><b>${x}</b></div>`
 return `<section class="panel room56"><div class="panelhead"><h3>Spogliatoio · ${escapeHtml(state.manager.name)}</h3><small>Morale mister · ${state.manager.morale}/100</small><span class="pill">${ask.length} richieste</span></div>
 <div class="summary56">${[['Morale medio',average56(group.map(mood55))+'/100'],['Fiducia nel mister',average56(group.map(p=>p.social56.bond))+'/100'],['In contrasto',trouble],['Promesse',group.filter(p=>p.social56.promise).length]].map(([k,x])=>`<div><small>${k}</small><strong>${x}</strong></div>`).join('')}</div>
 <p class="muted">Personalità e rapporti simulati. I gruppi di amicizia condividono le reazioni alle decisioni. I leader hanno più influenza.</p>
 ${r.crisis?'<p class="notice">Spogliatoio diviso. Almeno quattro giocatori hanno fiducia sotto 40. Il mister perde morale a ogni gara.</p>':''}
 <div class="capt56">${[c,v].filter(j=>j!=null).map(j=>`<button onclick="select56(${j})">${photo(state.squad[j])}</button>`).join('')}</div>
 <div class="actions"><button class="gold" onclick="changePage('line55')">Formazione</button>
 <button class="secondary" onclick="changePage('market')">Mercato</button></div>
 <details><summary>Riunione di squadra ${r.next>r.game?'· tra '+(r.next-r.game)+' gare':''}</summary>
 ${r.next>r.game?'<p>La squadra ha già ricevuto il tuo messaggio.</p>':`<p>Una riunione ogni quattro partite. Puoi sostenere tutti, motivare i più ambiziosi o ricucire il rapporto con il mister rischiando di deludere gli scontenti.</p><div class="actions">${['Sostieni tutti','Chiedi la vittoria','Difendi il mister'].map((s,k)=>`<button class="secondary" onclick="meeting56(${k})">${s}</button>`).join('')}</div>`}</details>
 ${r.log.length?`<p class="notice">${escapeHtml(r.log[0])}</p><details><summary>Diario dello spogliatoio</summary>${r.log.map(x=>'<p>'+escapeHtml(x)+'</p>').join('')}</details>`:''}
 <section id="talk56">${photo(selected)}
 ${row('Morale',mood55(selected))}${row('Mister',d.bond)}
 <p>${circle56(selected)} · ${totals56(d.recent)} minuti nelle ultime ${d.recent.length} gare disponibili · Obiettivo medio ${expectation56(selected)}′</p>
 ${d.promise?`<p class="notice">Promessa · ${d.promise.minutes}/90 minuti · Restano ${3-d.promise.games} gare disponibili.</p>`:''}
 ${a?`<div class="notice"><b>${escapeHtml(a.text)}</b><p>${a.wait>=3?'Malcontento pubblico':'In attesa da '+a.wait+' gare disponibili'}</p><div class="actions">${a.kind==='time'?btn('promise','Prometti 90′ in 3 gare'):a.kind==='wage'?btn('raise','Aumenta a '+cashText(a.wage)+'/anno'):btn('list','Metti in vendita')}${btn('no','Rifiuta')}</div></div>`:''}
 <div class="actions">${d.talk>r.game?'Nuovo colloquio tra '+(d.talk-r.game)+' gare':btn('chat','Rassicura')+btn('challenge','Chiedi di più')}
 ${ids.includes(i)&&office55().mode!==0&&i!==c?btn('captain','Nomina capitano')+(i===v?'':btn('vice','Nomina vice')):''}
 <button class="secondary" onclick="openPlayer(${i})">Scheda</button></div>
 <small>${office55().mode===0?'Il mister sceglie capitano e vice.':'Scegli un titolare per assegnare la fascia.'} La selezione automatica dà priorità alle promesse.</small></section>
 <div class="tabs">${[['all','Tutti'],['open','Richieste e promesse'],['0','Gruppo giallo'],['1','Gruppo blu'],['2','Gruppo scaligero']].map(([key,title])=>`<button class="${filter56===key?'gold':'secondary'}" onclick="filter56='${key}';render()">${title}</button>`).join('')}</div>
 <div class="grid56">${show.sort((a,b)=>Number(!!b.social56.ask)-Number(!!a.social56.ask)||mood55(a)-mood55(b)).map(p=>`<button class="${p===selected?'chosen56':''}" onclick="select56(${state.squad.indexOf(p)})">${photo(p)}${row('Morale',mood55(p))}${row('Mister',p.social56.bond)}<small>${p.social56.ask?'● Richiesta di colloquio':p.social56.promise?'● Promessa in corso':circle56(p)}</small></button>`).join('')||'<p>Nessuna richiesta o promessa aperta.</p>'}</div></section>`
}
