const templates={"0": "DDADAAABCCCCDDDBCDDDCBAXCDDBAACDCCABAACCACDDBACBBCABCDDDDACCBAXXDDDCBBAADACBBDBADADDCBBAACBCCDCCXBACCDXABADABCCCCBACBDACXBACB", "1": "ADDDAABACCCDCDDBDDCACDBDDXCAABCDCBACCAACDDCABACCBBABCDADDDCCBADDXXDCBBAADACCDXABADABCCCCBACBDACXBACBBBDBADADDCBBAACBCCDCCXBAC", "2": "BAABDABACABADBABAADBABBADBCCCBBCCCCABDDDCBAAACBCCABBBABABCBBCBBBBAABBABCXDBCDBCBCDAADBAABBBCCDDADDBCABABACABBCBDCADADCADCCADD", "3": "AACCDDAAADBAADABCCDDDBXDCACBDBADBADBABDDACBAXCABCCDBCDAXDDCACBBCBBCBBXDBCCBDABAADCACBABCBDDBBCABABCDDBXABDDDAACBADACBBBDDCCAD", "4": "ACACDADADAABAABDCDCDBDDXCABCDBDABDABADBDXABCACABCCADCBDXDDCABCBBCBCBBXDBCCBDBXABDDDAACBADACBBBDDCCADDABAADCACBABCBDDBBCABABCD", "5": "CAABABDDDCBBACDDDDBCAAAABAABABDBCCCAABCCBBCABDBDDCACCDABBDBDADBBCCXCDCBBCDDCDABBBCDDCABBCDCADAABBBADACDBCADADACACBBBACBAACBAA", "6": "BCABCCCCBAAADCCDADACBDDCBCACDAABCBBCCDABXDBAABBCAADCDBXDXCBCDAXCCBAABCCCBDACBBBCDADDDBCDCAACADACBBCCXADDCDACCCACBDACCCCCDBABD", "7": "DBBBABADDAACCACDABBDCCBCBDCCBCADCBABADBAABDCBDDCDCCXDBACCCABDABAAACDADCCBAABAACABABDAXABCCCAAACCBACBABBBCACXBDXADBCCDCBDABCAB", "8": "BACDDABACABADDDDBCCACCDAAACCDCDAADXBCABACDCDCDBAABCCXABBBXDDDCCBCDCCDDXDCBBABCDCCACBCCABDCDABCBBBDBBCDAACBADXXAABXCDBBCABADDC", "9": "ACDDACDBBACBBCDABDBBCADCBDABCBABAADBAACBDACBAABBDBBBCBADADACBDCBADACBCBBBCCABBBDDCABACCBBACCADACABCDCAADCDDABCCBABDBCABBCADCA", "10": "DDAACBADBADDBDCBBCDBDABCADDDBCBCAAADBABDADBBDDBCDBBCADBDBCBACBBCDCCCDABBCDBDCABBDABABDACBCBBADACCBBBBACDDABAADACADB", "11": "BDDCBABDDDAAAABDBDBDCACDCACBADDADBBCBBDBDDABDABBBBDDBCBCCDAACBBCDCCDABCBBCBDADABCABBDDACBCBDABACCBABBBCBAADDDAACADB"}
const modelNames=['2026 · A','2026 · B','2026 · Extraordinario','2024 · A','2024 · B','2024 · Extraordinario','2023 · Ordinario','2023 · Extraordinario','2022 · Ordinario','2022 · Extraordinario','2019 · A','2019 · B']
const officialLinks=modelNames.map((_,j)=>['inap/q'+j+'.pdf','inap/k'+j+'.pdf'])
function pdfs(j){return officialLinks[j].map((url,i)=>'<a target="_blank" rel="noopener" href="'+url+'">'+(i?'Plantilla':'Cuestionario')+' ↗</a>').join(' &nbsp; ')}
function archive(){
show(`<div class="row"><h2>Exámenes del INAP</h2><button onclick="home()">Inicio</button></div><p>Administrativo · Ingreso libre · Año del examen</p>
<p>Elige un modelo para responder pregunta a pregunta o marcar en la hoja completa. Ambas vistas guardan las mismas respuestas. Los dos modelos de 2019 se leen en sus páginas escaneadas.</p>
${modelNames.map((name,j)=>`<section class="row paper"><div><b>${name}</b><div>${pdfs(j)}</div></div><div class="row"><button onclick="sheet(${j})">Hoja</button><button class="ink" onclick="study(${j})">${db.sheets?.[j]?.done?'Revisar':db.sheets?.[j]?.pos?'Continuar':'Practicar'} →</button></div></section>`).join('')}
<p>Corrección con las 12 plantillas definitivas aportadas. Las preguntas conservan la normativa de cada examen. Ante dudas de formato, consulta el PDF original.</p>`)}
function count(j){return j>=10?60:70}
function getSheet(j){db.sheets??={};return db.sheets[j]??={answers:{},part:1,done:false}}
function markPart(key,answers,start,limit){
let indexes=[],voids=[]
for(let i=start;i<start+limit+5&&indexes.length<limit;i++){
if(key[i]==='X')voids.push(i);else indexes.push(i)}
let right=0,wrong=0
for(let i of indexes)if(answers[i]){if(answers[i]===key[i])right++;else wrong++}
return {indexes,voids,right,wrong,blank:indexes.length-right-wrong,score:(right-wrong/3).toFixed(2).replace('.',',')}}
function sheet(j){
db.sheets??={}
let r=db.sheets[j]??={answers:{},part:1,done:false},offset=count(j)+5+(r.part-1)*25,key=templates[j]
save()
function section(start,n,title){
let m=markPart(key,r.answers,start,n)
let label=i=>i<n?i+1:'R'+(i-n+1)
return `<h2>${title}</h2>${r.done?`<p class="note ok">${m.score} / ${n} · ${m.right} aciertos · ${m.wrong} errores · ${m.blank} en blanco</p>`:''}${Array.from({length:n+5},(_,i)=>{
let id=start+i,selected=r.answers[id],use=m.indexes.includes(id)
return (i===n?'<h3>Reservas</h3>':'')+`<div class="line"><code class="lineid">${catalog.official[j][id][0]}</code><button class="jump" title="Ver pregunta" onclick="study(${j},${start?count(j)+5+i:i})">${label(i)}</button>${[...'ABCD'].map(ch=>`<button aria-label="Pregunta ${label(i)}, opción ${ch}" aria-pressed="${selected===ch}" class="num ${selected===ch?'ink':''}" ${r.done?'disabled':''} onclick="pick(this,${j},${id},'${ch}')">${ch}</button>`).join('')}${r.done?`<span>${key[id]==='X'?'Anulada':!use?'Sin uso':(selected===key[id]?'✓':selected?'✗':'Blanco')+' · '+key[id]}</span>`:''}</div>`
}).join('')}`}
show(`<section class="panel"><div class="row"><b>${modelNames[j]}</b><button onclick="archive()">Volver</button></div><p>${pdfs(j)}</p><button class="ink" onclick="study(${j})">Ver preguntas</button><p>Hoja de práctica sin reloj. Pulsa de nuevo una respuesta para borrarla. Se guarda en este navegador. Las anuladas se sustituyen con las reservas válidas por orden.</p>${j===1?'<p>En el modelo B de 2026 sigue el orden de aparición para las dos preguntas numeradas 66.</p>':''}
${section(0,count(j),'Primera parte')}<div id="caseChoice" class="row">${[1,2].map(p=>`<button ${r.done?'disabled':''} class="${r.part===p?'ink':''}" onclick="switchCase(${j},${p})">Supuesto ${p}</button>`).join('')}</div>
${section(offset,20,'Supuesto '+r.part)}<p>La corrección usa puntos directos de práctica. Cada error resta ⅓. Contrasta el resultado con la plantilla del INAP.</p><div class="row"><button class="ink" onclick="db.sheets[${j}].done=${!r.done};sheet(${j})">${r.done?'Editar respuestas':'Corregir hoja'}</button><button onclick="if(confirm('¿Borrar solo esta hoja?')){delete db.sheets[${j}];sheet(${j})}">Reiniciar</button></div></section>`)}
function switchCase(j,p){db.sheets[j].part=p;sheet(j);document.getElementById('caseChoice').scrollIntoView()}
function pick(el,j,id,ch){let a=db.sheets[j].answers;a[id]=a[id]===ch?'':ch;save()
el.parentNode.querySelectorAll('button').forEach(b=>{let on=b.textContent===a[id];b.classList.toggle('ink',on);b.setAttribute('aria-pressed',String(on))})}
let realQuestions,loadingQuestions
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function itemLabel(j,pos){
 let n=count(j),a=pos<n+5,i=a?pos:pos-n-5,max=a?n:20
 return (a?'Parte I':'Supuesto')+' · '+(i<max?i+1:'Reserva '+(i-max+1))
}
async function study(j,pos){
 let r=getSheet(j),n=count(j),oldPos=r.pos,oldPart=r.previousPart
 pos=pos??r.pos??0
 r.pos=pos;r.previousPart=r.part
 save()
 if(j<10&&!realQuestions){
 show('<p id="loadingPaper">Preparando el cuestionario…</p><button onclick="archive()">Volver</button>')
 const holder=document.getElementById('loadingPaper')
 try{loadingQuestions??=fetch('questions.json').then(res=>res.json());realQuestions=await loadingQuestions}
 catch{loadingQuestions=null;if(holder.isConnected)holder.textContent='No se ha podido abrir el texto. Vuelve al archivo para consultar el PDF.';return}
 if(!holder.isConnected)return
 }
 let main=pos<n+5,offset=n+5+25*(r.part-1),id=main?pos:offset+pos-n-5
 let key=templates[j],answer=r.answers[id],correct=key[id],cal=markPart(key,r.answers,main?0:offset,main?n:20),used=cal.indexes.includes(id)
 let scan=j>=10,doc=realQuestions?.[j],q=doc?.[1][id],pg=(oldPos===pos&&oldPart===r.part&&r.page)||catalog.official[j][id][1],pages=j===10?14:15
 if(scan){r.page=pg;save()}
 let covered=Object.keys(r.answers).filter(i=>r.answers[i]&&(+i<n+5||(+i>=offset&&+i<offset+25))).length
 let choices=[...'ABCD'].map((ch,i)=>`<button aria-pressed="${answer===ch}" class="${scan?'':'opt'} ${r.done&&correct===ch?'ok':answer===ch?r.done&&used?'bad':'ink':''}" ${r.done?'disabled':''} onclick="markOne(${j},${id},'${ch}')"><b>${ch}${r.done&&ch===correct?' ✓':''}</b>${scan?'':esc(q[i+2])}</button>`).join('')
 let last=pos===n+29
 show(`<section class="panel officialPanel"><div class="row"><b>${modelNames[j]}</b><button onclick="sheet(${j})">Hoja y corrección</button></div>
 ${toolsFor(catalog.official[j][id][0])}
 <div class="row"><select aria-label="Ir a pregunta" onchange="study(${j},+this.value)">${Array.from({length:n+30},(_,i)=>`<option value="${i}" ${i===pos?'selected':''}>${itemLabel(j,i)}</option>`).join('')}</select>
 <select aria-label="Supuesto elegido" ${r.done?'disabled':''} onchange="getSheet(${j}).part=+this.value;study(${j})">${[1,2].map(p=>`<option value="${p}" ${p===r.part?'selected':''}>Supuesto ${p}</option>`).join('')}</select></div>
 <div class="meter"><div style="width:${100*covered/(n+30)}%"></div></div><small>${covered} / ${n+30} marcadas · Incluye reservas</small>
 ${scan?`<div class="row"><select aria-label="Página del escaneo" onchange="getSheet(${j}).page=+this.value;study(${j})">${Array.from({length:pages},(_,i)=>`<option ${i+1===pg?'selected':''} value="${i+1}">Página ${i+1}</option>`).join('')}</select><button onclick="document.querySelector('.scan').classList.toggle('wide')">Ampliar / reducir</button></div><div class="scan"><img alt="Página ${pg} del cuestionario escaneado" src="inap/p${j}-${pg}.webp"></div><p>La página sigue al número de pregunta. Puedes cambiarla manualmente. Marca la respuesta de <b>${itemLabel(j,pos)}</b>.</p>`:`${main?'':`<details ${pos===n+5?'open':''}><summary>Leer supuesto ${r.part}</summary><p class="sourceCase">${esc(doc[0][r.part-1])}</p></details>`}<p class="official">${esc(q[1])}</p>${j===1&&id===64?'<p>La primera de las dos preguntas impresas como 66 corresponde a la posición 65.</p>':''}`}
 ${j===2&&id===94?'<p class="note bad">El cuestionario original repite el texto de B y D. Se mantiene la clave del tribunal.'+(r.done?' La plantilla definitiva señala D.':'')+'</p>':''}<div id="alternatives" class="${scan?'answerlist':''}">${choices}</div>
 ${r.done?`<p class="note ${used&&correct!==answer?'bad':'ok'}">${correct==='X'?'Anulada por el tribunal':!used?'Reserva sin uso · Clave '+correct:(answer===correct?'Acierto':answer?'Error':'En blanco')+' · Respuesta correcta '+correct} · Tu marca ${answer||'—'}</p>`:'<div class="sub">Pulsa de nuevo para quitar la marca. Se guarda automáticamente.</div>'}
 <div class="row"><button ${pos===0?'disabled':''} onclick="study(${j},${pos-1})">Anterior</button><button class="ink" onclick="${last?'sheet('+j+')':'study('+j+','+(pos+1)+')'}">${last?'Ver hoja':'Siguiente →'}</button></div>
 <div class="row"><a href="inap/q${j}.pdf#page=${q?.[0]||pg}" target="_blank" rel="noopener">PDF · pág. ${q?.[0]||pg} ↗</a><button onclick="archive()">Exámenes</button></div></section>`)
}
function markOne(j,id,ch){
 let r=getSheet(j);if(r.done)return
 r.answers[id]=r.answers[id]===ch?'':ch;save()
 document.querySelectorAll('#alternatives button').forEach((el,i)=>{let selected='ABCD'[i]===r.answers[id];el.classList.toggle('ink',selected);el.setAttribute('aria-pressed',String(selected))})
 let n=count(j),offset=n+5+25*(r.part-1)
 let total=Object.keys(r.answers).filter(i=>r.answers[i]&&(+i<n+5||(+i>=offset&&+i<offset+25))).length
 document.querySelector('.officialPanel small').textContent=total+' / '+(n+30)+' marcadas · Incluye reservas'
 document.querySelector('.officialPanel .meter div').style.width=(100*total/(n+30))+'%'
}
