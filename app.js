const names=['Organización del Estado','Oficinas públicas','Derecho administrativo','Gestión de personal','Gestión financiera','Informática y ofimática'],app=document.querySelector('main')
let db={seen:{},history:[],run:null}
function warn(){document.querySelector('#warn').textContent='Almacenamiento bloqueado. El progreso solo durará esta sesión.'}
try{db=JSON.parse(localStorage.getItem(key))||db}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{warn()}}
function show(html){app.innerHTML=html;
if(typeof location!=='undefined' && document.readyState!=='loading'){
 const ids=app.querySelectorAll?.('.trace[data-ref]')
 if(ids?.length===1)setRoute('q='+ids[0].dataset.ref)
 else if(/^#(q|boe)=/.test(location.hash))setRoute('')
}
app.focus({preventScroll:true});window.scrollTo(0,0)}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function pending(){return bank.filter(x=>db.seen[x.id]===false)}
function home(){clearInterval(timer);
let n=pending().length
show(`<section class="hero"><svg viewBox="0 0 300 236" aria-hidden="true"><g fill="none" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"><path d="M-20 247L124 103H65M124 103V162" stroke="#d8efe0"/><path d="M65 252L215 102H156M215 102V161" stroke="#65c990"/><path d="M163 249L289 123" stroke="#007443"/></g></svg><small>Turno libre · Convocatoria 2026</small><h1>Practica. Progresa.<br><span style="color:#007443">Consigue tu objetivo.</span></h1><p>4.500 ejercicios · 45 temas · 6 bloques</p><button class="go" onclick="${db.run?'question()':'start(-1)'}">${db.run?'Continuar sesión':'Test mixto · 12 preguntas'} →</button></section>
${progressPanel()}
${searchPanel()}
<div class="row plan"><div><b>Leyes y temas</b><p class="sub">★ Frecuencia en exámenes oficiales · 45 temas</p></div><button onclick="learnTopic()">Estudiar</button></div>
<div class="row plan"><div><small>Repetición espaciada</small><b>${due().length} para hoy</b><p class="sub">${nextDue()}</p></div><button onclick="start(-4)" ${due().length?'':'disabled'}>Repasar hoy →</button></div>
<div class="row plan"><div><b>Exámenes del INAP</b><p class="sub">12 modelos · 2019 a 2026 · ${Object.keys(templates).length} hojas autocorregibles</p></div><button onclick="archive()">Ver exámenes ↗</button></div>
<div class="row exam"><div><b>Simulacro C1 · 100 minutos</b><br>70 preguntas y un supuesto de 20 a elegir entre dos.</div><button class="ink" onclick="exam()">${db.exam?'Retomar simulacro':'Preparar simulacro'} →</button></div>
<div class="pref"><label for="size">Preguntas por tanda</label><select id="size" onchange="db.size=+this.value;save()">${[10,20,50,100].map(n=>`<option ${n===(db.size||10)?'selected':''}>${n}</option>`).join('')}</select><span class="sub">Por tema, bloque o repaso · Primero las nuevas</span></div>
<details><summary>Elegir tema · 100 ejercicios por tema</summary><p class="sub">Numeración continua del 1 al 45. La cifra indica las respuestas correctas en el último intento de cada ejercicio.</p>${topics.map((t,i)=>`<button class="opt topic" onclick="start(${101+i})">${i+1}. ${t}<span>${base.filter(x=>x.t===i+1&&db.seen[x.id]).length} / 100</span></button>`).join('')}</details>
<div class="row"><h2>Practica por bloque</h2><button onclick="start(-2)" ${n?'':'disabled'}>Repasar pendientes · ${n}</button></div>
<div class="grid">${names.map((name,k)=>{let total=base.filter(x=>x.k===k).length,hit=base.filter(x=>x.k===k&&db.seen[x.id]).length;return `<button class="tile" onclick="start(${k})"><span class="tag">0${k+1} ↗</span><b>${name}</b><div style="width:100%"><div class="meter"><div style="width:${100*hit/total}%"></div></div>${hit} de ${total} correctas</div></button>`}).join('')}</div>
<h2>Banco inicial</h2><button onclick="start(-3)">Practicar las 84 preguntas originales</button><p class="sub">Los dos supuestos de 20 preguntas se trabajan en los simulacros.</p><details><summary>Cómo se construye el banco</summary><p>Los 4.500 ejercicios son variantes de estudio basadas en 720 asociaciones. Cada tema combina identificación, definición, comparación, detección de errores y ordenación. Varias preguntas trabajan la misma idea. Las 124 preguntas iniciales se conservan aparte. No son exámenes oficiales. Comprueba los contenidos jurídicos con la normativa vigente.</p></details><h2>Últimas sesiones</h2>${db.last?'<button onclick="results()">Revisar último simulacro</button>':''}${db.history.map(h=>`<details><summary>${h.title} · ${h.date} · ${h.score}</summary>${h.info}</details>`).join('')||'Aquí verás tus resultados al terminar el primer test.'}
<p>Por cada acierto sumas 1 punto. Cada error resta ⅓ y las preguntas en blanco no restan. Los pendientes incluyen errores y respuestas en blanco hasta que aciertes.</p>${healthPanel()}`);refreshHealth(false)
}
function start(k){
if(db.run&&!confirm('¿Sustituir la sesión en curso? Se conservarán las respuestas ya corregidas.'))return
let pool=k===-4?due():k===-3?originals:k>=100?base.filter(x=>x.t===k-100):k===-2?pending():k===-1?names.flatMap((_,i)=>sample(base.filter(x=>x.k===i),2)):base.filter(x=>x.k===k)
if(!pool.length)return
db.run={title:topics[k-101]||names[k]||(k===-4?'Repaso de hoy':k===-3?'Banco inicial':k===-1?'Test mixto':'Repaso'),ids:(k===-4?pool.slice(0,db.size||10):k===-1?shuffle(pool):sample(pool,db.size||10,k===-2)).map(x=>x.id),ans:[],i:0,order:shuffle([0,1,2,3])};save();question()}
function question(){
let {title,ids,ans,i,order}=db.run,x=bank[ids[i]],v=ans[i],done=v!==undefined
show(`<section class="panel"><div class="row"><small>${title}</small><button onclick="home()">Pausar</button></div><div class="meter"><div style="width:${100*ans.length/ids.length}%"></div></div><p>${i+1} / ${ids.length} · ${names[x.k]}</p>${toolsFor(catalog.local[x.id])}${context(x)}<h2>${x.q}</h2>${order.map((j,t)=>`<button class="opt ${done?j===0?'ok':v===j?'bad':'':''}" onclick="answer(${j})" ${done?'disabled':''}><b>${'ABCD'[t]}</b>${x.o[j]} ${done&&j===0?' ✓':done&&v===j?' ✗':''}</button>`).join('')}
${done?`<div role="status" class="note ${v===0?'ok':'bad'}"><b>${v===0?'Correcta · +1':v===-1?'En blanco · 0':'Incorrecta · −⅓'}</b><br>${explanation(x)}</div><button class="ink" onclick="next()">${i===ids.length-1?'Ver resultado':'Siguiente'} →</button>`:'<button onclick="answer(-1)">Dejar en blanco</button>'}</section>`)
}
function answer(v){let r=db.run;if(r.ans.length>r.i)return;r.ans.push(v);record(r.ids[r.i],v===0);save();question()}
function next(){let r=db.run;if(++r.i<r.ids.length){r.order=shuffle([0,1,2,3]);save();question();return}
let a=r.ans.filter(v=>v===0).length,b=r.ans.filter(v=>v>0).length,c=r.i-a-b,score=(a-b/3).toFixed(2).replace('.',',')+' / '+r.i,info=a+' aciertos · '+b+' errores · '+c+' en blanco'
db.history.unshift({title:r.title,date:new Date().toLocaleDateString('es'),score,info});db.history.length=Math.min(10,db.history.length);db.run=null;save()
show(`<section class="panel"><small>${r.title} · Puntuación directa</small><h1>${score}</h1><p>${info}</p><div class="row"><button onclick="home()">Volver al inicio</button>${pending().length?'<button class="ink" onclick="start(-2)">Repasar pendientes</button>':''}</div></section>`)}
let timer
function sample(source,n,review=false){
 let list=shuffle(source)
 if(!review){let fresh=list.filter(x=>db.seen[x.id]===undefined);if(fresh.length>=n)list=fresh;else if(fresh.length)return shuffle(fresh.concat(sample(list.filter(x=>db.seen[x.id]!==undefined),n-fresh.length)))}
 if(!review)list.sort((a,b)=>Number(db.seen[a.id]!==undefined)-Number(db.seen[b.id]!==undefined))
 else list.sort((a,b)=>(db.tried?.[a.id]||0)-(db.tried?.[b.id]||0))
 let chosen=[],skipped=[],seen=new Set()
 for(let x of list){
 if(chosen.length>=n)break
 if(x.focus!==undefined&&seen.has(x.focus)){skipped.push(x);continue}
 chosen.push(x);seen.add(x.focus)
 }
 return shuffle(chosen.concat(skipped.slice(0,n-chosen.length)))
}
const intervals=[1,3,7,14,30,60]
function dayNumber(time){let t=new Date(time);return Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000}
function record(id,ok){
 let today=dayNumber(Date.now()),prev=db.schedule[id]
 let stage=ok?Math.min(5,prev?.last===today?Math.max(0,prev.stage):(prev?.stage??-1)+1):-1
 db.schedule[id]={stage,last:today,due:today+(intervals[stage]||1)}
 db.seen[id]=ok;db.tried??={};db.tried[id]=Date.now()
}
function due(){let today=dayNumber(Date.now());return Object.keys(db.schedule).filter(id=>db.schedule[id].due<=today&&bank[id]).sort((a,b)=>db.schedule[a].due-db.schedule[b].due||db.schedule[a].stage-db.schedule[b].stage).map(id=>bank[id])}
function nextDue(){let today=dayNumber(Date.now()),future=Object.values(db.schedule).map(v=>v.due).filter(d=>d>today)
return (future.length?'Próxima tanda el '+new Date(Math.min(...future)*86400000).toLocaleDateString('es',{timeZone:'UTC'})+'. ':'')+'Aciertos a 1, 3, 7, 14, 30 y 60 días. Los fallos vuelven mañana.'}
db.schedule??={}
for(let id of Object.keys(db.seen))if(!db.schedule[id]&&bank[id]){
 let last=dayNumber(db.tried?.[id]||Date.now())
 db.schedule[id]={last,stage:db.seen[id]?0:-1,due:last+1}
}
save()
function explanation(x){return x.e+(x.ref?'<hr>'+x.ref+'<br>'+sourceLink(x.t):'')}
const base=bank.filter(x=>x.mode!==undefined),context=x=>x.scenario?'<p class="note ok">'+cases[x.scenario]+'</p>':'<small>Tema '+x.t+' · '+(x.ref||topics[x.t-1])+'</small>'
function exam(){
if(db.exam)return render()
show(`<section class="panel"><small>Simulacro · Acceso libre</small><h2>Elige tu supuesto práctico</h2><p>40 preguntas de los bloques I a V, 30 de informática y 20 del supuesto elegido. Puedes revisar y cambiar tus respuestas antes de entregar. El reloj sigue en marcha aunque cierres la página.</p>${cases.map((c,i)=>i?`<button class="opt" onclick="begin(${i})"><b>${i===1?'A':'B'}</b>${c}</button>`:'').join('')}<p>Al elegir empieza la prueba. Combina el banco inicial con ejercicios de identificación. Sin preguntas de reserva. Cada fallo resta un tercio en su parte.</p><button onclick="home()">Volver</button></section>`)}
function begin(k){
let draw=(cond,n)=>sample(bank.filter(x=>!x.scenario&&cond(x)&&(x.mode===undefined||x.mode<=1)),n)
let items=[...draw(x=>x.k<5,40),...draw(x=>x.k===5,30),...bank.filter(x=>x.scenario===k)]
db.exam={ids:items.map(x=>x.id),orders:items.map(()=>shuffle([0,1,2,3])),answers:Array(90).fill(null),i:0,end:Date.now()+6000000};save();render()}
function tick(){
let r=db.exam;if(!r)return
let sec=Math.ceil((r.end-Date.now())/1000)
if(sec<=0)return finishExam()
document.getElementById('clock').textContent=Math.floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s'}
function render(){
clearInterval(timer)
let r=db.exam,i=r.i,x=bank[r.ids[i]],v=r.answers[i]
save()
show(`<section class="panel"><div class="row"><b id="clock"></b><button onclick="home()">Salir sin detener el reloj</button></div><div class="meter"><div style="width:${100*r.answers.filter(a=>a!==null).length/90}%"></div></div><p>Parte ${i<70?'I':'II'} · Pregunta ${i+1} de 90 · ${r.answers.filter(a=>a===null).length} en blanco</p>${toolsFor(catalog.local[x.id])}${x.scenario?context(x):''}<h2>${x.q}</h2>${r.orders[i].map((j,t)=>`<button class="opt ${v===j?'ink':''}" aria-pressed="${v===j}" onclick="choose(${j})"><b>${'ABCD'[t]}</b>${x.o[j]}</button>`).join('')}<div class="row"><button onclick="moveTo(${i-1})" ${i?'':'disabled'}>Anterior</button><button onclick="choose(null)">Borrar respuesta</button><button class="ink" onclick="${i===89?'review()':'moveTo('+(i+1)+')'}">${i===89?'Revisar':'Siguiente'}</button></div><p><button onclick="review()">Ver preguntas y entregar</button></p></section>`)
timer=setInterval(tick,1000);tick()}
function choose(j){if(Date.now()>=db.exam.end)return finishExam();db.exam.answers[db.exam.i]=j;render()}
function moveTo(i){db.exam.i=i;render()}
function review(){
let r=db.exam
show(`<section class="panel"><div class="row"><b id="clock"></b><button onclick="render()">Volver</button></div><h2>Revisión</h2><p>Quedan ${r.answers.filter(a=>a===null).length} en blanco. Pulsa un número para revisarlo. Las contestadas están en verde.</p>${r.answers.map((v,i)=>(i===70?'<h3>Supuesto práctico</h3>':'')+`<button class="num ${v===null?'':'ok'}" aria-label="Pregunta ${i+1} ${v===null?'en blanco':'contestada'}" onclick="moveTo(${i})">${i+1}</button>`).join('')}<p><button class="ink" onclick="finishExam()">Entregar y corregir</button></p></section>`);tick()}
function finishExam(){
clearInterval(timer)
let r=db.exam
function grade(i,j){let ar=r.answers.slice(i,j),a=ar.filter(x=>x===0).length,f=ar.filter(x=>x>0).length
return {score:(a-f/3).toFixed(2).replace('.',',')+'/'+ar.length,info:a+' aciertos · '+f+' errores · '+(ar.length-a-f)+' en blanco'}}
let a=grade(0,70),b=grade(70,90)
r.ids.forEach((id,i)=>record(id,r.answers[i]===0))
let h={title:'Simulacro',date:new Date().toLocaleDateString('es'),score:a.score+' y '+b.score,info:'I · '+a.info+'<br>II · '+b.info}
db.history.unshift(h);db.history.length=Math.min(10,db.history.length);db.last={r,a,b};db.exam=null;save();results()}
function results(){
let {r,a,b}=db.last
show(`<section class="panel"><div class="row"><small>Último simulacro</small><button onclick="home()">Inicio</button></div><h2>Parte I · ${a.score}</h2>${a.info}<h2>Parte II · ${b.score}</h2>${b.info}<p>Puntuaciones directas. La Comisión fija la transformación y los mínimos de cada parte.</p><h2>Corrección</h2>${r.ids.map((id,i)=>{let x=bank[id],v=r.answers[i];return `<details><summary>${i+1}. ${v===0?'✓':v===null?'En blanco':'✗'} · ${x.q}</summary>${toolsFor(catalog.local[x.id])}${context(x)}<p>Tu respuesta · ${x.o[v]??'En blanco'}</p><b>Correcta · ${x.o[0]}</b><p>${explanation(x)}</p></details>`}).join('')}<button onclick="home()">Inicio</button></section>`)}
if(db.exam&&db.exam.end<=Date.now())finishExam();else home()
