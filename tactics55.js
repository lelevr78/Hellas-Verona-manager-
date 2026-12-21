// I piani conservano gli identificativi, mai gli indici temporanei della rosa.
function office55(){
 const o=state.office55??={mode:1,plans:[],serial:0,focus:0}
 for(const p of state.squad)if(!p.uid55)p.uid55='hv'+(++o.serial)
 return o
}
function attributes55(){
 const c=coachProfile(),t=c.tactics||65,y=c.youth||55,l=c.leadership||60
 return [t,l,Math.round((l+y)/2),y,Math.round((2*t+y)/3),Math.round((2*t+l)/3),Math.round((t+l)/2),Math.round((2*l+y)/3)]
}
function energy55(p){
 const days=Math.max(0,(Date.parse(state.date)-Date.parse(p.day55||state.date))/86400000)
 return Math.round(Math.min(100,(p.condition55??100)+days*5))
}
function mood55(p){return Math.max(10,Math.min(100,Math.round((p.mood55??75)*.7+state.manager.morale*.3)))}
function ready55(i){
 const p=state.squad[i]
 return p.rating-(100-energy55(p))*.16+(mood55(p)-75)*.04+((p.form||6.5)-6.5)
}
function draft55(){
 const o=office55(),plan=o.mode===0?null:o.plan
 const shape=o.mode===0||(!o.plan&&!state.formation)?(coachProfile().module||'4-3-3'):state.formation
 const m={shape:formations.includes(shape)?shape:'4-3-3',style:plan?.style||0,press:!!plan?.press,field:[],tasks:plan?.tasks||[],missing:[]}
 const ids=availableIds().sort((a,b)=>ready55(b)-ready55(a)+12*(Number(!!state.squad[b].social56?.promise)-Number(!!state.squad[a].social56?.promise)))
 const roles=fieldRoles(m)
 m.field=roles.map((r,j)=>{
  const key=plan?.xi[j],k=ids.findIndex(i=>state.squad[i].uid55===key)
  if(k>=0)return ids.splice(k,1)[0]
  if(key)m.missing.push(j)
  return -1
 })
 for(let j=0;j<11;j++)if(m.field[j]<0){
  const k=ids.findIndex(i=>state.squad[i].role===roles[j])
  if(k>=0)m.field[j]=ids.splice(k,1)[0]
 }
 m.field=m.field.map(i=>i<0?(ids.shift()??-1):i)
 m.bench=ids
 return m
}
function duty55(m,k,ids=m.field.filter(i=>i>=0)){
 const wanted=ids.find(i=>state.squad[i].uid55===m.tasks?.[k])
 const deputy=m.vice56||(state.office55?.mode!==0?state.office55?.vice56:null)
 const vice=k===0&&deputy?ids.find(i=>state.squad[i].uid55===deputy):undefined
 return wanted??(m.tasks?.[k]?vice:undefined)??ids.slice().sort((a,b)=>dutyScore55(b,k)-dutyScore55(a,k))[0]
}
function dutyScore55(i,k){
 const p=state.squad[i]
 return p.rating+(k===0?Math.min(p.age,32)*.6:k===1&&p.role==='ATT'||k===2&&p.role==='CEN'?6:0)
}
let selected55=null,msg55=''
function save55(m){
 const o=office55()
 o.plan={shape:m.shape,xi:m.field.map(i=>state.squad[i]?.uid55||null),tasks:m.tasks.slice(),style:m.style,press:m.press}
 state.formation=m.shape
 selected55=null;persist()
}
function option55(k,v){
 const o=office55(),m=draft55()
 selected55=null;msg55=''
 if(k==='rest'){
  const pos=m.field.findIndex((i,j)=>i>=0&&(energy55(state.squad[i])<85||state.squad[i].role!==fieldRoles(m)[j])&&replacement55(m,j)!=null)
  if(pos>=0)return swap55(m.field[pos],replacement55(m,pos))
  return
 }
 if(k==='auto'){delete o.plan;state.formation=coachProfile().module||'4-3-3';msg55='Il mister sceglierà gli undici finché non modifichi il piano.'}
 else if(k==='mode'||k==='focus'||k==='delegate')o[k]=v
 else if(k==='shape'){if(!o.plan){state.formation=v;return persist()}m.shape=v;arrange(m);return save55(m)}
 else if(k==='save'){o.plans[v]={shape:m.shape,xi:m.field.map(i=>state.squad[i]?.uid55||null),tasks:m.tasks.slice(),style:m.style,press:m.press};msg55='Piano '+(v+1)+' salvato.'}
 else if(k==='load'){o.plan=structuredClone(o.plans[v]);state.formation=o.plan.shape;msg55='Piano '+(v+1)+' applicato.'}
 else {if(typeof k==='number')m.tasks[k]=v;else m[k]=v;return save55(m)}
 persist()
}
function swap55(from,to){
 const m=draft55()
 if(office55().mode===0)return
 const [a,b]=[from,to].map(Number)
 if(a===b||![a,b].every(i=>m.field.includes(i)||m.bench.includes(i)))return
 const x=m.field.indexOf(a),y=m.field.indexOf(b)
 if(x<0&&y<0)return
 if(x>=0)m.field[x]=b
 if(y>=0)m.field[y]=a
 msg55='Formazione aggiornata.'
 save55(m)
}
function pick55(i){
 const m=draft55()
 if(selected55!==null&&selected55!==i&&(m.field.includes(selected55)||m.field.includes(i)))return swap55(selected55,i)
 selected55=selected55===i?null:i
 document.querySelectorAll('[data-id55]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id55===String(selected55)))
}
function bind55(){
 const root=document.querySelector('#pitch55')
 if(!root)return
 let drag
 root.onpointerdown=e=>{
  const el=e.target.closest('[data-id55]')
  if(!el||el.disabled||!e.isPrimary||e.button!==0)return
  drag={el,x:e.clientX,y:e.clientY}
  el.setPointerCapture(e.pointerId)
 }
 root.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.ghost&&Math.hypot(dx,dy)>9){
   drag.ghost=drag.el.cloneNode(true);drag.ghost.className+=' ghost55';document.body.append(drag.ghost)
  }
  if(drag.ghost){
   drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
   if(e.clientY<90||e.clientY>innerHeight-100)scrollBy(0,e.clientY<90?-14:14)
  }
 }
 root.onpointercancel=()=>{drag?.ghost?.remove();drag=null}
 root.onpointerup=e=>{
  if(!drag||!e.isPrimary)return
  const {el,ghost}=drag;drag=null
  if(!ghost)return
  ghost.remove()
  const cancel=ev=>{ev.preventDefault();ev.stopPropagation()};root.addEventListener('click',cancel,{once:true,capture:true});setTimeout(()=>root.removeEventListener('click',cancel,true),200)
  const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-id55]')
  if(hit)swap55(el.dataset.id55,hit.dataset.id55)
 }
}
function replacement55(m,j){
 return m.bench.find(i=>state.squad[i].role===fieldRoles(m)[j]&&energy55(state.squad[i])>=85)
}
function planPage55(){
 const o=office55(),m=draft55(),roles=fieldRoles(m),coach=coachProfile(),lock=o.mode===0?'disabled':''
 const options=(list,v)=>list.map((s,i)=>`<option value="${i}" ${i===v?'selected':''}>${s}</option>`).join('')
 const unavailable=state.squad.filter((p,i)=>!m.field.includes(i)&&!m.bench.includes(i))
 const pin=(i,r)=>{
  const p=state.squad[i]
  if(!p)return '<span>Vacante</span>'
  return `<button type="button" class="pin55" data-id55="${i}" aria-pressed="false" aria-label="${escapeHtml(p.name)} · ${p.role} · Livello ${p.rating}" ${lock} onclick="pick55(${i})">${face54(p)}<b>${escapeHtml(p.name.split(' ').pop())}</b><small>${duty55(m,0)===i?'C · ':''}${p.role!==r?'↓ ':''}${p.role} · ${p.rating}</small><small>${energy55(p)}%</small></button>`
 }
 const line=m.field.filter(i=>i>=0)
 const weak=line.filter(i=>energy55(state.squad[i])<85||state.squad[i].role!==roles[m.field.indexOf(i)])
 const rest=weak.find(i=>replacement55(m,m.field.indexOf(i))!=null)
 const hint=weak.length?weak.map(i=>state.squad[i].name).join(', ')+' · Controlla condizione e ruolo prima della gara.':coach.module!==m.shape?'Modulo preferito dal mister · '+(coach.module||'4-3-3'):'Modulo in sintonia con il mister.'
 return `<section class="panel tech55">
 <div class="panelhead"><h3>Area tecnica · ${m.shape}</h3><select aria-label="Modalità" onchange="option55('mode',+this.value)">${options(['Presidente','Manager','Allenatore'],o.mode)}</select></div>
 <p>${['Il mister sceglie formazione, allenamenti, tattiche e sostituzioni.','Scegli titolari e tattica. Gli allenamenti restano al mister.','Gestisci anche il lavoro settimanale. In diretta decidi ogni cambio.'][o.mode]}</p>
 <div class="opts55"><label>Modulo<select ${lock} onchange="option55('shape',this.value)">${formations.map(s=>`<option ${s===m.shape?'selected':''}>${s}</option>`).join('')}</select></label>
 <label>Mentalità<select ${lock} onchange="option55('style',this.value-1)">${options(['Prudente','Equilibrata','Offensiva'],m.style+1)}</select></label>
 <label><input type="checkbox" ${lock} ${m.press?'checked':''} onchange="option55('press',this.checked)"> Pressing alto</label>
 ${o.mode===1?`<label><input type="checkbox" ${o.delegate?'checked':''} onchange="option55('delegate',this.checked)"> Delega cambi e tattica in diretta</label>`:''}
 ${o.mode===2?`<label>Allenamento<select onchange="option55('focus',+this.value)">${options(['Equilibrato','Attacco','Difesa','Recupero','Giovani'],o.focus)}</select></label>`:''}</div>
 <div class="notice">${escapeHtml(coach.name)} · ${escapeHtml(hint)} ${rest!=null&&!lock?`<p>Consiglio · Dentro ${escapeHtml(state.squad[replacement55(m,m.field.indexOf(rest))].name)} per ${escapeHtml(state.squad[rest].name)}.</p><button class="secondary" onclick="option55('rest')">Accetta cambio</button>`:''} ${m.missing.length?'Sostituzioni provvisorie per assenze · '+m.missing.length:''}</div>
 <div class="actions"><button class="gold" ${lock} onclick="option55('auto')">Fai scegliere al mister</button>${getNext()?'<button class="secondary" onclick="enterMatch()">Vai alla gara</button>':''}</div>
 <p role="status">${msg55||(!lock?'Tocca due giocatori o trascinali per scambiarli. ↓ Fuori ruolo (−8).':'Gestione automatica attiva.')}</p>
 <div id="pitch55"><div class="grass55">${['ATT','CEN','DIF','POR'].map(r=>`<div>${m.field.map((i,j)=>roles[j]===r?pin(i,r):'').join('')}</div>`).join('')}</div>
 <div class="bench55"><h3>Panchina e riserve · ${m.bench.length}</h3><small>Condizione · Morale · Forma</small>
 ${m.bench.map(i=>{const p=state.squad[i];return `<div>${pin(i,p.role)}<div><b>${escapeHtml(p.name)}</b><p>${energy55(p)}% · ${mood55(p)}/100 · ${p.form||'—'}</p></div></div>`}).join('')}</div></div>
 <details><summary>Stato degli undici e indisponibili</summary>${line.map(i=>{const p=state.squad[i];return `<p>${escapeHtml(p.name)} · Condizione ${energy55(p)}% · Morale ${mood55(p)} · Forma ${p.form||'—'}</p>`}).join('')}${unavailable.map(p=>'<p>'+escapeHtml(p.name)+' · '+escapeHtml(absence(p)||'Non disponibile')+'</p>').join('')}</details>
 <h3>Incarichi</h3><button class="secondary" onclick="changePage('room56')">Spogliatoio e vicecapitano</button><div class="opts55">${['Capitano','Rigori','Punizioni'].map((k,j)=>`<label>${k}<select ${lock} onchange="option55(${j},this.value)">${line.map(i=>`<option value="${state.squad[i].uid55}" ${i===duty55(m,j)?'selected':''}>${escapeHtml(state.squad[i].name)}</option>`).join('')}</select></label>`).join('')}</div>
 <h3>Piani salvati</h3><div class="opts55">${[0,1,2].map(j=>`<div><b>Piano ${j+1} · ${o.plans[j]?.shape||'Libero'}</b><div class="actions"><button class="secondary" ${lock} onclick="option55('save',${j})">Salva</button><button class="gold" ${lock||(!o.plans[j]?'disabled':'')} onclick="option55('load',${j})">Usa</button></div></div>`).join('')}</div>
 <h3>Staff tecnico · ${escapeHtml(coach.name)}</h3><div class="opts55">${['Tattica','Motivazione','Preparazione atletica','Sviluppo giovani','Attacco','Difesa','Lettura gara','Personalità'].map((k,i)=>`<div>${k} · <b>${attributes55()[i]}</b><meter max="100" value="${attributes55()[i]}"></meter></div>`).join('')}</div>
 <p class="muted">Valori simulati derivati dal profilo del tecnico. La condizione recupera tra le gare. Nelle simulazioni rapide il mister gestisce i cambi.</p></section>`
}
function start55(m){
 const o=office55(),d=draft55()
 Object.assign(m,{shape:d.shape,field:d.field,style:d.style,press:d.press,tasks:d.tasks.slice(),mode55:o.mode,delegate55:o.mode===0||(o.mode===1&&o.delegate),skills55:attributes55()})
 const starters=m.field.filter(i=>i>=0)
 const captain=duty55(m,0,starters),vice=officer56(m,starters)
 m.tasks[0]=state.squad[captain]?.uid55
 m.vice56=state.squad[vice]?.uid55
 m.focus55=o.mode===2?o.focus:d.field.some(i=>i>=0&&energy55(state.squad[i])<80)?3:0
 if(d.missing.length)matchLog(m,'Il mister ha sostituito '+d.missing.length+' indisponibili.')
}
function advise55(m,auto){
 if(!m.skills55||m.minute>=88)return false
 const early=m.skills55[6]>=82
 if(![early?52:58,68,79].includes(m.minute))return false
 let tip=null
 if((m.gf<m.ga||m.gf===m.ga&&m.minute>75)&&m.style!==1)tip={style:1,text:'Ci serve un gol. Passiamo alla mentalità offensiva.'}
 else if(m.gf>m.ga&&m.style!==-1)tip={style:-1,text:'Proteggiamo il vantaggio con una mentalità prudente.'}
 else if(m.subs<5){
  const bench=benchIds(m)
  const candidates=activeIds(m).filter(i=>state.squad[i].role!=='POR'&&m.minutes[i]>=45).map(i=>{
   const slot=m.field.indexOf(i),role=fieldRoles(m)[slot]
   const sub=bench.filter(j=>state.squad[j].role===role).sort((a,b)=>ready55(b)-ready55(a))[0]
   return {i,slot,sub,score:energy55(state.squad[i])-m.minutes[i]-(m.yellow[i]?15:0)}
  }).filter(x=>x.sub!=null).sort((a,b)=>a.score-b.score)
  if(candidates.length){
   const {i,slot,sub}=candidates[0]
   tip={i,slot,sub,text:'Diamo riposo a '+state.squad[i].name+'. Farei entrare '+state.squad[sub].name+'.'}
  }
 }
 m.tip55=tip
 if(auto&&tip)answer55(true,true)
 return !!tip&&!auto
}
function answer55(yes,silent=false){
 const m=state.live,t=m.tip55
 if(!t)return
 m.tip55=null
 if(yes){
  if(t.style!=null){
   m.style=t.style;m.press=false
   matchLog(m,'Mister · '+t.text)
  }else if(m.field[t.slot]===t.i&&benchIds(m).includes(t.sub)&&m.subs<5)chooseStarter(t.slot,t.sub,true)
 }
 if(!silent)saveMatch()
}
function live55(m){
 if(m.minute===90)return ''
 const cap=duty55(m,0,activeIds(m))
 return `<div class="notice"><b>${escapeHtml(state.manager.name)}</b> · Capitano ${escapeHtml(state.squad[cap]?.name||'—')}
 ${m.mode55===1?`<button class="secondary" onclick="stopClock();state.live.delegate55=!state.live.delegate55;if(state.live.delegate55)answer55(true,true);saveMatch()">${m.delegate55?'Riprendi controllo':'Delega al mister'}</button>`:''}
 ${m.delegate55?'Cambi e tattica delegati al mister.':''}
 ${m.tip55?`<p>${escapeHtml(m.tip55.text)}</p><button class="gold" onclick="answer55(true)">Accetta consiglio</button> <button class="secondary" onclick="answer55(false)">Ignora</button> <button class="secondary" onclick="answer55(false);document.querySelector('#line30').open=true;document.querySelector('#line30').scrollIntoView()">Modifica formazione</button>`:''}</div>`
}
function health55(m){
 const a=m.skills55||attributes55()
 for(const [i,p] of state.squad.entries()){
  const min=m.minutes[i]||0
  p.condition55=Math.max(40,energy55(p)-Math.round(min*(m.press?.43:.37)*(1-(a[2]-70)/180)*(m.focus55===3?.72:1)))
  p.day55=state.date
  const result=m.gf===m.ga?0:m.gf>m.ga?3:-3
  p.mood55=Math.round(Math.max(28,Math.min(100,(p.mood55??75)*.88+9+result+(min?1:-1)+(a[7]-75)/25)))
 }
}
