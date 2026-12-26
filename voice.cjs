const fs=require('fs'),assert=require('node:assert/strict')
const root=fs.existsSync('dist/cards.js')?'dist/':''
const {bank,topics,units,catalog,references}=Function(['data','cards','sources','generate','ids'].map(f=>fs.readFileSync(root+f+'.js','utf8')).join('\n')+'\nreturn {bank,topics,units,catalog,references}')()
const base='https://examup.eu/',folder='voz/'
fs.mkdirSync(root+folder,{recursive:true})
const guide=`ExamUp · Administrativo del Estado C1 · Tutoría oral en español
Material de estudio generado. No es un examen oficial. Los enlaces de referencia corresponden al tema. Verifica la legislación vigente en el BOE antes de afirmar plazos, excepciones o cambios. Si falta acceso, indica la limitación.
Para una sesión oral, pregunta qué tema y cuánto tiempo tiene la persona si todavía no lo ha indicado. Explica una idea con un ejemplo breve. Haz una sola pregunta y espera la respuesta. Empieza sin opciones y ofrece las cuatro si te las piden. Acepta respuestas expresadas con otras palabras. No reveles la clave antes del intento. Si la transcripción es ambigua, pide confirmación. Explica el acierto o el error en lenguaje sencillo. Alterna conceptos y vuelve a preguntar los fallos después de dos preguntas. Termina con los ID practicados, aciertos, errores y próximo punto de repaso. No afirmes que has guardado el progreso en ExamUp. Los ID permiten abrir https://examup.eu/#q=ID.
`
const links=[],ids=new Set()
topics.forEach((topic,i)=>{
 const t=i+1,file=folder+'tema-'+t+'.txt',url=base+file
 links.push([t,topic,url])
 const rows=bank.filter(x=>x.mode!==undefined&&x.t===t)
 assert.equal(rows.length,100)
 const exercises=rows.map((x,j)=>{
 const code=catalog.local[x.id],pos=(j*7+t+Math.floor(j/4))%4
 const options=x.o.slice()
 options.splice(pos,0,options.shift())
 assert.equal(options[pos],x.o[0]);ids.add(code)
 return [code+' · '+x.q,...options.map((v,k)=>'ABCD'[k]+') '+v),'Clave para después del intento · '+'ABCD'[pos]+' · '+x.e].join('\n')
 })
 const refs=references(t).map(([name,url])=>name+' '+url)
 fs.writeFileSync(root+file,['Tema '+t+' · '+topic,guide,units[i][0],...units[i].slice(1), 'Práctica oral',...exercises,'Fuentes del tema',...refs].join('\n\n'))
})
assert.equal(ids.size,4500)
fs.writeFileSync(root+'llms.txt',guide+'\n'+links.map(([n,t,u])=>n+'. '+t+' '+u).join('\n')+'\n')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
fs.writeFileSync(root+'voz.html',`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ExamUp · Estudiar por voz</title><style>body{max-width:760px;margin:auto;padding:28px 20px;font:17px/1.6 system-ui;color:#14352b}a{color:#00663e}blockquote{margin:1em 0;background:#eff8f2;padding:20px;border-radius:14px}li{margin:10px 0}</style><a href="./"><img src="examup.svg" alt="ExamUp" width="154"></a><h1>Estudiar por voz</h1><p>Elige una tanda, copia la clase y pégala en el chat de texto. Activa la voz en esa misma conversación y di «Empezamos». La clase incluye los conceptos, 10 preguntas y sus claves. ChatGPT puede usarlas aunque no abra enlaces.</p>
<style>select,button,textarea{display:block;width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #aac2b5;border-radius:10px;margin:6px 0 16px}button{background:#007443;color:white;cursor:pointer}textarea[hidden]{display:none}</style>
<blockquote><label>Tema<select id="lessonTopic" onchange="resetCopy()">${links.map(([n,t])=>'<option value="'+n+'">'+n+'. '+esc(t)+'</option>').join('')}</select></label><label>Tanda<select id="lessonPart" onchange="resetCopy()">${Array.from({length:10},(_,i)=>'<option value="'+i+'">'+(i+1)+' · Ejercicios '+(i*10+1)+' a '+(i*10+10)+'</option>').join('')}</select></label>
<button id="copyLesson" onclick="copyTutor(this,+document.getElementById('lessonTopic').value,+document.getElementById('lessonPart').value)">Copiar clase para ChatGPT</button><textarea id="voiceManual" hidden readonly rows="8" aria-label="Clase para copiar"></textarea></blockquote>
<p>No se comparten tus notas ni tu historial. Las respuestas orales no se guardan en ExamUp.</p>
${['data','cards','generate','ids','voice-copy'].map(f=>'<script src="'+f+'.js"></script>').join('')}
<script>function resetCopy(){document.getElementById('copyLesson').textContent='Copiar clase para ChatGPT';document.getElementById('voiceManual').hidden=true}</script>
<h2>Archivos completos · 100 ejercicios por tema</h2><ol>${links.map(([n,t,u])=>'<li><a href="'+u+'">'+esc(t)+'</a></li>').join('')}</ol><details><summary>Guía del tutor</summary><p>${esc(guide)}</p></details></html>`)
console.log(ids.size,'ejercicios de voz')
