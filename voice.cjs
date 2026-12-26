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
fs.writeFileSync(root+'voz.html',`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ExamUp · Estudiar por voz</title><style>body{max-width:760px;margin:auto;padding:28px 20px;font:17px/1.6 system-ui;color:#14352b}a{color:#00663e}blockquote{margin:1em 0;background:#eff8f2;padding:20px;border-radius:14px}li{margin:10px 0}</style><a href="./"><img src="examup.svg" alt="ExamUp" width="154"></a><h1>Estudiar por voz</h1><p>Con una IA que pueda abrir enlaces, puedes empezar directamente en la conversación.</p><blockquote>Abre https://examup.eu/llms.txt y utiliza el tema que elija. Enséñame durante diez minutos, pregunta de una en una y espera mi respuesta.</blockquote><p>Si la IA no puede navegar, guarda el texto del tema y adjúntalo a la conversación. Contiene las claves. El progreso de voz queda fuera del registro del navegador.</p><h2>Temario C1</h2><ol>${links.map(([n,t,u])=>'<li><a href="'+u+'">'+esc(t)+'</a></li>').join('')}</ol><details><summary>Guía del tutor</summary><p>${esc(guide)}</p></details></html>`)
console.log(ids.size,'ejercicios de voz')
