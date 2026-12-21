// La simulazione parte dall'anno di adozione della versione 5.9.
let tab59='news',league59=0
function world59(){
 return state.world59??={start:state.year,clubs:{},news:[],years:[],checked:0}
}
function key59(s){
 return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(a\.?c\.?|a\.?s\.?|s\.?s\.?|u\.?s\.?|f\.?c\.?|cfc|ssc|acf|calcio|football club|[0-9]+)\b/g,'').replace(/[^a-z]/g,'')
}
const aliases59={hverona:'Hellas Verona',verona:'Hellas Verona',atalantabergamasca:'Atalanta',barcelona:'Barcellona',bayernmunchen:'Bayern Monaco',bayernmunich:'Bayern Monaco',bayern:'Bayern Monaco',dortmund:'Borussia Dortmund',lyon:'Lione',olympiquelyonnais:'Lione',olympiquedemarseille:'Marsiglia',marseille:'Marsiglia',psg:'Paris Saint-Germain',rbleipzig:'Lipsia',lipsia:'Lipsia',sevilla:'Siviglia',eintrachtfrankfurt:'Eintracht Francoforte',tottenhamhotspur:'Tottenham',atleticodemadrid:'Atlético Madrid',stuttgart:'Stoccarda',freiburg:'Friburgo',lilleosc:'Lille',nice:'Nizza',realbetis:'Betis',bayerleverkusen:'Bayer Leverkusen'}
let cache59
function club59(name){
 if(!cache59){
  cache59=new Map()
  for(const n of [...clubs53,...foreignClubs.flat(),...state.divisions.flat(),...countries32.flatMap(x=>x[1])])cache59.set(key59(n),n)
  for(const [k,n] of Object.entries(aliases59))cache59.set(k.toLowerCase(),n)
 }
 return cache59.get(key59(name))||name
}
function note59(type,text){
 const w=world59()
 w.news.unshift({date:state.date,type,text});w.news.length=Math.min(100,w.news.length)
}
function account59(name){
 const w=world59()
 return w.clubs[name]??={reserves:8,net:0,quality:0,owner:'Proprietà locale',changes:0}
}
function managers59(){
 const out=new Map()
 staffPool.forEach((p,i)=>{
  if(p.role!==0)return
  const d=rival53(i)
  if(d)out.set(club59(d.club),i)
 })
 return out
}
function updateStaff59(){
 const active=managers59()
 for(const a of Object.values(world59().clubs))a.coach=0
 for(const [name,i] of active)account59(name).coach=(staffRating(profile36(i))-75)*.09
}
function effect59(name){
 const a=state.world59?.clubs[name]
 if(!a)return 0
 return Math.max(-7,Math.min(6,(a.coach||0)+a.quality+(a.boost||0)))
}
function tables59(){
 return [...state.divisions.map((list,i)=>standings(i)),...world32().map(l=>tableData(l.teams,l.matches))]
}
function review59(){
 const w=world59()
 if(![10,20,30].includes(state.played)||w.checked===state.played)return
 w.checked=state.played
 if(!state.market53){
  const deals={}
  staffPool.forEach((p,i)=>{const d=rival53(i);if(d)deals[i]=d})
  state.market53=deals
 }
 const active=managers59(),free=staffPool.map((p,i)=>i).filter(i=>staffPool[i].role===0&&!rival53(i)&&staffPool[i].name!==state.manager.name)
 const risks=[]
 for(const table of tables59()){
  const expected=table.slice().sort((a,b)=>teamPower(b.team)-teamPower(a.team))
  table.forEach((x,j)=>{
   const a=account59(x.team),gap=j-expected.indexOf(x)
   if(active.has(x.team)&&gap>=4&&a.fired!==state.year)risks.push({name:x.team,gap,rank:j+1})
  })
 }
 for(const x of risks.sort((a,b)=>b.gap-a.gap).slice(0,3)){
  if(!free.length)break
  const old=active.get(x.name),a=account59(x.name)
  const target=teamPower(x.name)+(a.reserves>12?5:0)
  const delta=i=>Math.abs(staffRating(staffPool[i])-target)
  const replacement=free.sort((a,b)=>delta(a)-delta(b)).shift()
  state.market53[replacement]={club:state.market53[old].club,until:state.year+2}
  delete state.market53[old];a.fired=state.year
  note59('Panchine',x.name+' · '+x.rank+'° posto. Esonerato '+staffPool[old].name+', arriva '+staffPool[replacement].name+'.')
 }
 updateStaff59()
}
function canBuy59(team,p){
 const name=club59(team),a=state.world59?.clubs[name]
 if(name===state.club||name===club59(p.club))return false
 if(!a)return true
 return valuation(p)*.9<=(Math.max(1,a.reserves+teamPower(name)-65))*1000000
}
function transfer59(p,m){
 if(!state.world59)return
 const dest=club59(m.to),src=club59(m.from)
 for(const [name,sign] of [[dest,1],[src,-1]]){
  const a=state.world59.clubs[name]
  if(!a||name===state.club)continue
  const cost=sign*m.price/1000000
  a.net-=cost;a.reserves-=cost
  a.roles??={}
  a.roles[p.role]=(a.roles[p.role]||0)+sign
  const impact=Math.max(0,Math.min(1.3,(p.rating-teamPower(name)+6)*.08))
  a.quality=Math.max(-4,Math.min(4,a.quality+sign*impact))
 }
 if(m.price>=10000000)note59('Mercato',p.name+' · '+src+' → '+dest+' · '+cashText(m.price))
}
function hash59(s){
 let h=0
 for(const ch of String(s))h=(Math.imul(h,31)+ch.codePointAt(0))>>>0
 return h
}
// Conserva gli originali fuori dal salvataggio per ripristinare anche carriere diverse.
const originals59=new WeakMap()
function age59(pool){
 const w=world59(),years=state.year-w.start,used=new Set()
 for(const p of pool||[]){
  if(!originals59.has(p))originals59.set(p,{id:p.id,name:p.name,age:p.age,rating:p.rating,potential:p.potential,value:p.value,wage:p.wage,photo:p.photo,club:p.club,league:p.league,country:p.country,countryCode:p.countryCode})
  const base=originals59.get(p)
  Object.assign(p,base);delete p.generated59;delete p.base37
  if(!years||(!base.age&&!w.retiredIds?.[base.id])||!base.id||String(base.id).startsWith('return41:'))continue
  const seed=hash59(base.id),limit=Math.max((base.age||0)+1,(p.role==='POR'?38:35)+seed%4)
  const forced=w.retiredIds?.[base.id]
  const age=forced?limit+state.year-forced:base.age+years
  if(age<limit){
   p.age=age
   const growth=Math.min(Math.max(0,base.potential-base.rating),Math.max(0,25-base.age),years)
   p.rating=Math.max(40,base.rating+growth-Math.max(0,age-Math.max(32,base.age)))
  }else{
   const generation=Math.floor((age-limit)/20),h=hash59(base.id+'|'+generation)
   const first='Alex Leo Milan David Pablo Manuel Luca Nico Sam Diego Marco Ruben Dani Adam Tom Max Mario Gabriel Lucas Eric'.split(' ')
   const last='Mori Alberti Vega Navarro Bauer Keller Ruiz Costa Lopes Silva Morel Perez Gomez Vieira Conti Gallo Blanc Ricci Vidal Sosa Martin Rojas Ferri Fontana Souza Castro Schmid Costa Bianchi Amaro'.split(' ')
   p.name=first[h%first.length]+' '+last[(h>>>6)%last.length]+' '+last[(h>>>14)%last.length]
   const stem=p.name
   for(let j=2;used.has(p.name);j++)p.name=stem+' '+j
   used.add(p.name)
   p.id='new59:'+generation+':'+base.id;p.generated59=true;p.photo=''
   p.age=17+(age-limit)%20
   p.potential=Math.min(95,Math.max(62,base.rating-3+(h%17)))
   p.rating=Math.max(40,p.potential-Math.max(0,25-p.age)*2-Math.max(0,p.age-32))
   p.wage=Math.round(valuation(p)*.07/1000)*1000
  }
  p.value=valuation(p)
 }
}
function retiring59(p){
 return p.generated59?p.age===36:p.age>=(p.role==='POR'?37:34)+hash59(p.id)%4
}
function awards59(tables){
 const score=new Map(),best=[]
 const trophies=state.circuit.competitions.slice(0,5).map(c=>c.winner)
 tables.forEach((table,k)=>table.forEach((x,i)=>{
  score.set(x.team,(table.length-i)*.45+(i===0?5:0)+trophies.filter(n=>n===x.team).length*4-(k===1?8:k===2?14:0))
 }))
 const owned=new Set(state.squad.map(p=>p.name))
 for(const p of sourcePlayers()){
  if(!p.age||p.signed||owned.has(p.name)||p.rating<72)continue
  const club=club59(p.club)
  if(club===state.club||!score.has(club))continue
  best.push({name:p.name,club,age:p.age,role:p.role,score:p.rating+score.get(club)+hash59(p.id+season())%9})
 }
 const hv=state.squad.filter(p=>p.stats?.apps>=5).map(p=>{
  const s=p.stats
  return {name:p.name,club:state.club,age:p.age,role:p.role,goals:s.goals,score:p.rating+(score.get(state.club)||0)+Math.min(18,s.goals*.35+s.assists*.3+(s.ratingTotal/s.apps-6)*4+s.apps*.08)}
 })
 const all=best.concat(hv).sort((a,b)=>b.score-a.score)
 return [all[0],all.find(x=>x.age<=21),all.find(x=>x.role==='POR'),hv.sort((a,b)=>b.score-a.score)[0],hv.sort((a,b)=>b.goals-a.goals)[0]].map(p=>p?{name:p.name,club:p.club,goals:p.goals}:null)
}
function close59(){
 const w=world59(),tables=tables59()
 const prizes=awards59(tables),rank=europeanRanking().slice(0,10)
 const retired=sourcePlayers().filter(p=>p.age&&retiring59(p)&&!p.signed&&!String(p.id).startsWith('return41:')).sort((a,b)=>b.rating-a.rating)
 const veterans=veterans59()
 const own=veterans.map(p=>p.name)
 for(const p of veterans){
  const original=sourcePlayers().find(x=>p.source41?x.id===p.source41:x.name===p.name)
  if(original)(w.retiredIds??={})[original.id]=state.year+1
  note59('Ritiri',p.name+' chiude la carriera al Verona.')
 }
 const report={season:season(),prizes,rank,own,retired:retired.slice(0,12).map(p=>p.name),count:retired.length}
 w.years.unshift(report);w.years.length=Math.min(20,w.years.length)
 w.checked=0
 for(const [k,table] of tables.entries())table.forEach((x,i)=>{
  if([state.club,state.futuro.name].includes(x.team))return
  const a=account59(x.team)
  const loss=i>=table.length-3?10:i>=table.length-7?5:0
  a.reserves=Math.min(55,Math.round(a.reserves*.75+5+(i<5?9:0)-loss))
  a.quality*=.72;a.roles={};a.net=0;a.boost=0
  if(a.reserves<=-7){
    a.reserves=2;a.boost=-4;a.changes++;a.owner='Nuova società '+(state.year+1)
    note59('Società',x.team+' · Fallimento simulato e rifondazione. Forza −4 per una stagione, titolo sportivo conservato.')
  }else if(a.reserves<=0||Math.random()<.028){
    a.owner=pick(['Fondo internazionale','Consorzio locale','Gruppo industriale','Investitori privati'])+' '+(state.year+1)
    a.reserves+=15;a.changes++;a.boost=2
    note59('Società',x.team+' · '+a.owner+' · Investimento di 15 milioni, forza +2 per una stagione.')
  }
 })
 if(prizes[0])note59('Premi','Pallone d’oro · '+prizes[0].name+' ('+prizes[0].club+')')
}
function show59(key){tab59=key;changePage('world59')}
function screen59(){
 const w=world59(),esc=escapeHtml,prev=w.years[0],rank=europeanRanking()
 const heading=['Notizie','Società','Mercato','Ranking UEFA','Premi e ritiri','Nuovi talenti']
 const keys=['news','teams','market','uefa','prizes','kids']
 const news=w.news.slice(0,40).map(x=>`<article><small>${dateFmt(x.date)} · ${esc(x.type)}</small><p>${esc(x.text)}</p></article>`).join('')
 const seasonMoves=(state.worldMoves||[]).filter(m=>m.date>=state.year+'-07-01'&&m.kind!=='Rientro')
 const deals=seasonMoves.sort((a,b)=>b.price-a.price).slice(0,40)
 const prizes=['Pallone d’oro','Miglior Under 21','Portiere dell’anno','MVP Verona','Capocannoniere Verona']
 let html=''
 if(tab59==='news')html=news||'<p>La prima verifica delle panchine arriva alla 10ª giornata. Le operazioni più importanti compaiono qui.</p>'
 if(tab59==='teams'){
  const names=[...divisions,...countries32.map(c=>c[0])],managers=managers59()
  html=`<label>Campionato <select onchange="league59=+this.value;render()">${names.map((n,i)=>`<option value="${i}" ${i===league59?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
  <p>Controlli alla 10ª, 20ª e 30ª giornata del Verona. Un club sotto le attese può cambiare allenatore. La rifondazione conserva la categoria e riduce la forza di 4 punti per una stagione.</p>
  <div class="grid59">${tables59()[league59].map((x,i)=>{
   const n=x.team,a=w.clubs[n],ours=n===state.club,coach=ours?state.manager.name:staffPool[managers.get(n)]?.name
   return `<article><b>${i+1}° ${badge54(n)} ${esc(n)}</b><p>${esc(coach||'Staff interno')} · ${x.p} pt</p><small>Forza ${teamPower(n).toFixed(1)} · ${esc(ours?'Presidenza':a?.owner||'Proprietà locale')}</small>${!ours&&a?'<p>Saldo mercato '+cashText(Math.round(a.net*1e6))+'</p>':''}</article>`
  }).join('')}</div>`
 }
 if(tab59==='market')html='<h3>Operazioni più costose · '+season()+'</h3>'+deals.map(m=>`<article><strong>${cashText(m.price)}</strong> · ${esc(m.name)}<p>${esc(m.from)} → ${esc(m.to)}</p><small>${dateFmt(m.date)} · ${esc(m.kind)}</small></article>`).join('')+(deals.length?'':'<p>Nessun trasferimento in questa stagione.</p>')
 if(tab59==='uefa'){
  const prior={}
  for(const h of state.history.slice(0,5))for(const [n,v] of Object.entries(h.coefficient||{}))prior[n]=(prior[n]||0)+v
  const old=Object.keys(prior).sort((a,b)=>prior[b]-prior[a]||a.localeCompare(b))
  html='<p>Coefficiente simulato degli ultimi cinque anni. Variazioni rispetto alla scorsa stagione. I primi otto partecipanti per punteggio sono teste di serie in ogni coppa.</p>'+rank.map(([n,v],i)=>{
    const j=old.indexOf(n),diff=j-i
    return `<article><strong style="float:right">${v} pt</strong>${i+1}° ${badge54(n)} ${esc(n)} · ${j<0?'Nuovo':diff>0?'↑ '+diff:diff<0?'↓ '+(-diff):'='}</article>`
  }).join('')
  if(!rank.length)html+='<p>Classifica disponibile dopo il primo turno europeo.</p>'
 }
 if(tab59==='prizes')html='<p>Assegnazione al cambio di stagione. Il punteggio usa livello, piazzamento e trofei. Per il Verona contano anche presenze, media, gol e assist. Il rendimento individuale degli avversari è stimato.</p>'+w.years.map((h,i)=>`<details ${i?'':'open'}><summary>${esc(h.season)} · ${esc(h.prizes[0]?.name||'Premi')}</summary>${h.prizes.map((p,j)=>p?`<article><small>${prizes[j]}</small><p>${esc(p.name)} · ${esc(p.club)} ${j===4?'· '+p.goals+' gol':''}</p></article>`:'').join('')}${h.own?.length?'<h3>Ritiri Verona</h3>'+h.own.map(esc).join(' · '):''}<h3>Ritiri internazionali · ${h.count}</h3><p>${h.retired.map(esc).join(' · ')}</p><h3>Top 10 UEFA</h3>${h.rank.map(([n,v])=>esc(n)+' ('+v+')').join(' · ')}</details>`).join('')+(prev?'':'<p>Ancora nessuna stagione archiviata dalla 5.9.</p>')
 if(tab59==='kids'){
  const pool=sourcePlayers()
  const talents=pool.filter(p=>p.generated59&&p.age<=21&&!p.signed&&club59(p.club)!==state.club).sort((a,b)=>b.potential-a.potential||b.rating-a.rating).slice(0,24)
  html='<p>Nuovi giocatori inventati del mercato internazionale, ordinati per potenziale. Entrano in estate al posto dei ritirati.</p><div class="grid59">'+talents.map(p=>`<article>${face54(p)} <b>${esc(p.name)}</b><p>${esc(p.club)} · ${p.age} anni · ${p.role}</p><small>Livello ${p.rating} · Potenziale ${p.potential}</small><div class="actions"><button class="gold" onclick="makeTransferOffer(${pool.indexOf(p)})">Tratta · ${euro(p.value)}</button></div></article>`).join('')+'</div>'+(talents.length?'':'<p>Attendi il primo cambio di stagione.</p>')
 }
 return `<section class="panel world59"><div class="panelhead"><h3>Mondo calcistico · ${season()}</h3><span class="pill">Simulazione</span></div>
 <div class="summary56"><div><small>Movimenti</small><strong>${seasonMoves.length}</strong></div><div><small>Esoneri</small><strong>${Object.values(w.clubs).filter(x=>x.fired===state.year).length}</strong></div><div><small>Club UEFA</small><strong>${rank.length}</strong></div><div><small>Stagioni</small><strong>${w.years.length}</strong></div></div>
 <div class="tabs">${keys.map((k,i)=>`<button class="${tab59===k?'gold':'secondary'}" onclick="tab59='${k}';render()">${heading[i]}</button>`).join('')}</div>
 <p class="muted">Eventi, premi e vicende societarie sono inventati per questa carriera.</p>${html}</section>`
}
function veterans59(){
 return expiring().filter(p=>!p.loanUntil&&p.age>=(p.role==='POR'?38:35))
}
function veteranNote59(){
 const list=veterans59()
 return list.length?'<p class="notice">Ritiro a fine contratto se non rinnovi · '+list.map(p=>escapeHtml(p.name)).join(', ')+'</p>':''
}
function need59(team,player){
 const n=club59(team),a=state.world59?.clubs[n]
 if(!a)return 0
 const moves=a.roles?.[player.role]||0
 return Math.max(-6,Math.min(6,-moves*3))+(player.age<=22&&a.reserves<10?2:0)
}
