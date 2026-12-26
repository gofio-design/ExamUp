const refs=new Map()
catalog.local.forEach((code,id)=>refs.set(code,{code,x:bank[id]}))
catalog.official.forEach((rows,j)=>rows.forEach(([code,page],id)=>refs.set(code,{code,j,id,page})))
const reasons=['Falta una imagen o tabla','Falta contexto o un dato','Revisar la respuesta','Revisar la normativa','Error de transcripción','Otro motivo']
function sourceOf(code){
 const {x,j,id,page}=refs.get(code)
 if(x){
 const variant=x.mode!==undefined
 const label=variant?'Ejercicio generado · Variante '+(x.mode+1)+' · Conceptos '+x.ids.map(n=>n+1).join(', '):'Pregunta propia'+(x.scenario?' · Supuesto '+x.scenario:'')
 return label+'<br>Bloque '+(x.k+1)+' · Tema '+x.t+' · '+esc(topics[x.t-1])+'<br>'+esc(x.ref||'Referencia orientativa del tema · '+units[x.t-1][0])+'<br>'+sourceLink(x.t)+' · Sin validación oficial'
 }
 const [,year,model,part,index]=code.split('-')
 let label=part==='P1'?'Primera parte':'Supuesto '+part[1]
 let pos=index.startsWith('R')?'Reserva '+Number(index.slice(1)):'Pregunta '+Number(index)
 const note=j===1&&id===64?' · Impresa como primer 66':j===11&&id>=18&&id<29?' · También en la pág. 3':''
 return 'INAP · Administrativo C1 · Ingreso libre · '+modelNames[j]+'<br>'+label+' · '+pos+note+'<br><a target="_blank" rel="noopener" href="inap/q'+j+'.pdf#page='+page+'">Cuestionario · pág. '+page+' ↗</a> · <a target="_blank" rel="noopener" href="inap/k'+j+'.pdf">Plantilla definitiva ↗</a>'
}
function flagCount(){return Object.keys(db.flags||{}).length}
function toolsFor(code){
 let flag=db.flags?.[code]
 return `<div class="trace" data-ref="${code}"><div class="idbar"><code>${code}</code><button onclick="copyRef(this,'${code}')">Copiar ID</button><button onclick="copyRef(this,'${code}',1)">Copiar enlace de pregunta</button><button onclick="copyRef(this,'${code}',2)">${refs.get(code).x?'Compartir aclaración':'Compartir respuesta'}</button></div><details><summary>${flag?'⚑ Marcada · ':''}Origen y revisión</summary><p>${sourceOf(code)}</p>

 <label>Motivo<select>${reasons.map((r,i)=>'<option value="'+i+'" '+(flag?.reason===i?'selected':'')+'>'+r+'</option>').join('')}</select></label>
 <textarea maxlength="500" aria-label="Nota para revisar" placeholder="¿Qué habría que comprobar?">${esc(flag?.note||'')}</textarea>
 <button onclick="flagIt(this,'${code}')">Guardar para revisar</button>
 <button onclick="flagIt(this,'${code}',true)">Quitar marca</button>
 <output role="status"></output><div class="sub">Las notas se guardan en este navegador. No se envían a GitHub.</div></details></div>`
}
async function copyRef(el,code,link=false){
 let text=link?publicLink(link===3?code:'q='+code+(link===2?'&respuesta=1':'')):code
 try{await navigator.clipboard.writeText(text);let prev=el.textContent;el.textContent='Copiado';setTimeout(()=>el.textContent=prev,1400)}
 catch{prompt('Copia este texto',text)}
}
function flagIt(el,code,remove=false){
 let box=el.closest('.trace');db.flags??={}
 if(remove)delete db.flags[code]
 else db.flags[code]={reason:Number(box.querySelector('select').value),note:box.querySelector('textarea').value.trim().slice(0,500)}
 save();box.querySelector('summary').textContent=(remove?'':'⚑ Marcada · ')+'Origen y revisión'
 box.querySelector('output').textContent=remove?'Marca eliminada':'Guardada en «Para revisar»'
}
function searchPanel(){
 return `<form class="lookup" onsubmit="event.preventDefault();findRef(this.elements.code.value)"><input name="code" aria-label="Buscar pregunta por ID" placeholder="Buscar por ID · C1-2026-A-P1-01" maxlength="160" required><button>Buscar</button><button type="button" onclick="flagList()">Para revisar (${flagCount()})</button><output id="lookupMsg" role="status"></output></form>`
}
function flagList(){
 const rows=Object.entries(db.flags||{}).filter(([id])=>refs.has(id))
 show(`<section class="panel"><div class="row"><h2>Para revisar</h2><button onclick="home()">Inicio</button></div>${rows.length?'<button onclick="exportFlags()">Descargar lista</button>':'Abre «Origen y revisión» en cualquier pregunta y guarda una nota.'}${rows.map(([id,f])=>`<div class="paper"><button onclick="findRef('${id}')">${id}</button><p>${reasons[f.reason]}<br>${esc(f.note)}</p><button onclick="delete db.flags['${id}'];save();flagList()">Quitar marca</button></div>`).join('')}</section>`)
}
function exportFlags(){
 const list=Object.entries(db.flags||{}).map(([code,f])=>[code,reasons[f.reason],f.note,location.href.split('#')[0]+'#q='+code].join('\n')).join('\n\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([list],{type:'text/plain;charset=utf-8'}));a.download='examup-revision.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function findRef(input){
 let [raw,mode]=input.split('#q=').pop().trim().split('&'),code=raw.toUpperCase(),ref=refs.get(code),expanded=mode==='respuesta=1'
 if(!ref){const out=document.getElementById('lookupMsg');if(out)out.textContent='ID no encontrado. Comprueba los guiones y el número.';return}
 const {x,j,id,page}=ref
 let question,choices,explanationText,lead=''
 if(x){
  question=x.q;choices=shuffle(x.o);explanationText=esc(x.o[0])+'<p>'+esc(x.e)+'</p>'
  if(x.scenario)lead=esc(cases[x.scenario])
 }else{
  if(j<10&&!realQuestions){
   show('<p id="refLoading">Cargando pregunta…</p><button onclick="home()">Inicio</button>')
   let holder=document.getElementById('refLoading')
   try{loadingQuestions??=fetch('questions.json').then(res=>res.json());realQuestions=await loadingQuestions}
   catch{loadingQuestions=null}
   if(!holder.isConnected)return
  }
  let q=realQuestions?.[j]?.[1][id],n=count(j)
  if(q){question=q[1];choices=q.slice(2);if(id>=n+5)lead=esc(realQuestions[j][0][id<n+30?0:1])}
  else if(j>=10){question='Página '+page+' · '+itemLabel(j,id>=n+30?id-25:id);lead='<a href="inap/q'+j+'.pdf#page='+page+'" target="_blank" rel="noopener"><img style="width:100%" alt="Página del examen" src="inap/p'+j+'-'+page+'.webp"></a>'}
  else question='Abre el PDF del cuestionario desde el enlace de origen.'
  let v=templates[j][id]
  explanationText=v==='X'?'Anulada por el tribunal':v+(choices?' · '+esc(choices['ABCD'.indexOf(v)]):'')
 }
 show(`<section class="panel"><div class="row"><button onclick="home()">Inicio</button><button onclick="flagList()">Para revisar</button></div>${toolsFor(code)}<p>${sourceOf(code)}</p>${lead?'<div class="sourceCase">'+lead+'</div>':''}<h2>${esc(question)}</h2>${(choices||[]).map((v,i)=>'<p>'+(x?'• ':'ABCD'[i]+'. ')+esc(v)+'</p>').join('')}<details id="solution" ${expanded?'open':''} ontoggle="setRoute('q=${code}'+(this.open?'&respuesta=1':''))"><summary>${x?'Respuesta y aclaración':'Respuesta de la plantilla'}</summary>${explanationText}</details><p class="sub">Consulta de solo lectura. No altera tus respuestas ni tu puntuación.</p></section>`)
 setRoute('q='+code+(expanded?'&respuesta=1':''))
 if(expanded)document.getElementById('solution')?.scrollIntoView?.({block:'center'})
}
function publicLink(hash){return 'https://examup.eu/#'+hash}
function setRoute(hash){
 if(typeof history==='undefined'||typeof location==='undefined')return
 try{history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''))}catch{}
}
function openRoute(){
 const hash=location.hash
 if(hash.startsWith('#q='))return findRef(hash)
 if(hash.startsWith('#boe=')){
 const key=hash.slice(5)
 for(let t=1;t<=45;t++){
 const i=references(t).findIndex(([,url])=>articleKey(url)===key&&key)
 if(i<0)continue
 learnTopic(t)
 openSource({direct:true},t,i)
 return
 }
 }
 if(!hash)home()
}
if(typeof location!=='undefined'&&typeof window.addEventListener==='function'){
 window.addEventListener('hashchange',openRoute)
 window.addEventListener('DOMContentLoaded',()=>{if(location.hash)openRoute()})
}
