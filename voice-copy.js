function oralLesson(t,part=0){
 const items=bank.filter(x=>x.mode!==undefined&&x.t===t).slice(10*part,10*part+10)
 if(items.length!==10)throw Error('Tanda no disponible')
 const guide='ExamUp · Administrativo C1 · Tema '+t+' · '+topics[t-1]+' · Tanda '+(part+1)+' de 10\nUsa el material incluido en este mensaje sin abrir enlaces. Si aún estamos en texto, confirma el tema y espera a que diga «empezamos». En voz, enseña una idea breve y haz una sola pregunta cada vez. Espera mi respuesta. Ofrece opciones si te las pido. No leas la clave antes del intento. Corrige con una explicación breve, acepta respuestas equivalentes y confirma transcripciones dudosas. Repite al final los fallos y resume mis resultados con sus ID. Son ejercicios de estudio, no preguntas oficiales. Si dudas de la vigencia, avísame. No des por guardados mis resultados.'
 const lessons=items.map((x,j)=>{
 const pos=(j*3+t+part)%4,options=x.o.slice()
 options.splice(pos,0,options.shift())
 return [catalog.local[x.id]+' · '+x.q,...options.map((v,k)=>'ABCD'[k]+') '+v),'Clave para el tutor · '+'ABCD'[pos]+' · '+x.e].join('\n')
 })
 return [guide,units[t-1][0],...units[t-1].slice(1),...lessons].join('\n\n')
}
async function copyTutor(btn,t,part=0){
 const msg=oralLesson(t,part)
 const box=document.getElementById('voiceManual')
 if(box){box.hidden=true;box.value=msg}
 try{
 await navigator.clipboard.writeText(msg)
 btn.textContent='Clase copiada · Tema '+t+' · Tanda '+(part+1)
 }catch{
 if(box){box.hidden=false;box.focus();box.select();btn.textContent='Copia el texto seleccionado'}
 else prompt('Copia la clase',msg)
 }
}
