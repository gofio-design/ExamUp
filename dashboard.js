let people=['Principal'],active=0
try{
 const stored=JSON.parse(localStorage.getItem('examup.people')||'null')
 if(Array.isArray(stored)&&stored.length&&stored.every(s=>typeof s==='string'&&s.length<=36))people=stored
 const n=Number(localStorage.getItem('examup.active'))
 if(Number.isInteger(n)&&people[n])active=n
}catch{}
const key=active?'opoc1_v1_person_'+active:'opoc1_v1'
function changePerson(i){
 try{localStorage.setItem('examup.active',String(i));location.reload()}catch{warn()}
}
function addPerson(){
 const name=prompt('Nombre o alias para el nuevo perfil local')?.trim()
 if(!name)return
 if(name.length>36||people.includes(name))return alert('Usa un alias diferente de hasta 36 caracteres.')
 try{
 const list=JSON.parse(localStorage.getItem('examup.people')||'null')||people
 if(list.includes(name))return alert('Este perfil ya existe. Actualiza la página.')
 localStorage.setItem('examup.people',JSON.stringify([...list,name]))
 changePerson(list.length)
 }catch{warn()}
}
function metrics(seen,threshold){
 const rows=topics.map((title,i)=>({title,n:i+1,done:0,hit:0}))
 let done=0
 for(const x of base)if(typeof seen[x.id]==='boolean'){
 done++;rows[x.t-1].done++
 if(seen[x.id])rows[x.t-1].hit++
 }
 return {done,rows,passed:rows.filter(r=>r.hit>=threshold).length}
}
function progressPanel(){
 const threshold=[50,60,70,80,90,100].includes(db.goal)?db.goal:70
 const {done,rows,passed}=metrics(db.seen,threshold)
 const score=(label,n,total,unit)=>`<section><span>${label}</span><b>${(100*n/total).toLocaleString('es-ES',{maximumFractionDigits:2})} %</b><progress aria-label="${label}" value="${n}" max="${total}"></progress><small>${n} de ${total} ${unit}</small></section>`
 const next=rows.filter(r=>r.hit<threshold).sort((a,b)=>(b.done-b.hit)-(a.done-a.hit)||a.done-b.done)[0]||rows[0]
 return `<section class="panel personal"><div class="row"><h2>Mi progreso</h2><label>Perfil <select onchange="changePerson(+this.value)">${people.map((p,i)=>'<option value="'+i+'" '+(active===i?'selected':'')+'>'+esc(p)+'</option>').join('')}</select></label><button onclick="addPerson()">Nuevo perfil</button></div>
 <div class="duo">${score('Recorrido',done,base.length,'ejercicios')}${score('Aprobado',passed,rows.length,'temas')}</div>
 <details><summary>Ver los 45 temas y ajustar el objetivo</summary>
 <p>Recorrido cuenta cada ejercicio corregido una vez, incluso en blanco. Para aprobar un tema se cuentan los aciertos del último intento en sus 100 ejercicios. Solo se usa el banco de 4.500. Es un objetivo de estudio personal.</p>
 <label>Aciertos necesarios <select onchange="db.goal=+this.value;save();home();document.querySelector('.personal details').open=true">${[50,60,70,80,90,100].map(v=>'<option '+(v===threshold?'selected':'')+'>'+v+'</option>').join('')}</select> de 100</label>
 <p class="sub">El perfil Principal conserva el historial anterior. Los perfiles se guardan en este navegador y cualquiera que lo use puede abrirlos.</p>
 ${rows.map(r=>`<button class="opt" onclick="start(${100+r.n})">${r.n}. ${esc(r.title)}<br><small>${r.done} % recorrido · ${r.hit} aciertos de 100 · ${r.hit>=threshold?'✓ Aprobado':r.done?'En curso':'Sin empezar'}</small></button>`).join('')}</details>
 <hr><h3>Estudiar por voz</h3><p>Repaso sugerido · ${next.n}. ${esc(next.title)}</p>
 <button onclick="copyTutor(this,${next.n})">Copiar petición para la IA</button> <a href="voz.html">Ver todos los temas</a>
 <p class="sub">Pega la petición en una IA con voz y acceso web. Solo comparte el tema. La práctica oral no modifica las estadísticas.</p></section>`
}
async function copyTutor(btn,t){
 const msg='Abre https://examup.eu/voz/tema-'+t+'.txt y enséñame este tema de Administrativo C1 por voz durante diez minutos. Una pregunta cada vez. Espera mi respuesta antes de corregir. Al final resume los fallos con sus ID. Si no puedes leer el archivo, avísame.'
 try{await navigator.clipboard.writeText(msg);btn.textContent='Petición copiada'}catch{prompt('Copia la petición',msg)}
}
function healthPanel(){
 return `<section class="panel health" id="health"><div class="row"><h2>Estado de ExamUp</h2><button onclick="refreshHealth()">Actualizar</button></div><div class="duo"><section><b>Legislación · BOE</b><output id="lawHealth">Consultando…</output><button onclick="boeNews(this)">Ver avisos</button><div aria-live="polite"></div></section><section><b>Incidencias · GitHub</b><output id="issueHealth">Consultando…</output><a href="https://github.com/gofio-design/ExamUp/issues" target="_blank" rel="noopener">Consultar incidencias ↗</a></section></div></section>`
}
function lamp(color,label,count=''){
 return '<span class="lamp '+color+'">'+esc(label)+'<strong>'+esc(count)+'</strong></span>'
}
function issueLights(a,b){
 return lamp(a?'amber':'green',a?'Incidencias abiertas':'Sin incidencias abiertas',a)+lamp('neutral','Cerradas',b)+'<small>Consulta · '+new Date().toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})+'</small>'
}
function refreshHealth(force=true){
 const box=document.getElementById('health')
 if(!box?.querySelector)return
 const laws=box.querySelector('#lawHealth'),issues=box.querySelector('#issueHealth')
 if(force)boeCopy=null
 laws.textContent=issues.textContent='Consultando…'
 loadBOE().then(data=>{
 const list=Object.values(data.laws),counts={good:0,warn:0,stop:0},ages=[]
 for(const l of list)for(const s of Object.values(l.body)){
 const [status,age]=lawSignals(l,s)
 counts[status[0]]++;ages.push(age[0])
 }
 const age=ages.includes('stop')?'Descarga atrasada':ages.includes('warn')?'Comprobar descarga':'Descarga reciente'
 laws.innerHTML=lamp(ages.includes('stop')?'red':ages.includes('warn')?'amber':'green',age)+
 '<small>'+esc(dateBOE(data.date))+' · '+list.length+' normas</small>'+
 lamp('green','Sin alertas',counts.good)+lamp('amber','Por revisar',counts.warn)+lamp('red','Sin efecto',counts.stop)
 }).catch(()=>laws.innerHTML=lamp('neutral','BOE sin verificar'))
 const url='https://api.github.com/search/issues?q=repo%3Agofio-design%2FExamUp%20is%3Aissue%20is%3A'
 Promise.all(['open','closed'].map(async state=>{
 const r=await fetch(url+state+'&per_page=1',{signal:AbortSignal.timeout(9000),credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error()
 const x=await r.json()
 if(x.incomplete_results||!Number.isInteger(x.total_count))throw Error()
 return x.total_count
 })).then(([a,b])=>issues.innerHTML=issueLights(a,b)).catch(()=>issues.innerHTML=lamp('neutral','GitHub sin verificar')+'<small>No se ha podido consultar el listado.</small>')
}
