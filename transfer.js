function backup(){
 const data=JSON.stringify({examup:1,course:'AGE-C1',progress:db})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
 link.download='examup-C1-'+new Date().toISOString().slice(0,10)+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function readProgress(raw){
 const check=v=>{if(!v)throw Error('Copia de progreso de examup C1 no válida.')}
 const n=v=>Number.isSafeInteger(v)&&v>=0
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
 const text=v=>typeof v==='string'&&v.length<500&&!/[<>&]/.test(v.replace('<br>',''))
 const map=(v,f)=>{check(obj(v));for(const [i,x] of Object.entries(v))check(/^\d+$/.test(i)&&+i<bank.length&&f(x,i))}
 const data=JSON.parse(raw),p=data.progress
 check(data.examup===1&&data.course==='AGE-C1'&&obj(p))
 map(p.seen,v=>typeof v==='boolean')
 map(p.tried||{},n)
 map(p.schedule||{},v=>obj(v)&&Number.isInteger(v.stage)&&v.stage>=-1&&v.stage<=5&&n(v.last)&&n(v.due))
 check(Array.isArray(p.history)&&p.history.length<=10&&p.history.every(h=>[h.title,h.date,h.info,h.score].every(text)))
 check(!p.size||[10,20,50,100].includes(p.size))
 const order=a=>Array.isArray(a)&&a.length===4&&a.every(n)&&a.slice().sort().join('')==='0123'
 const ids=a=>Array.isArray(a)&&a.length>0&&a.length<=bank.length&&a.every(i=>n(i)&&bank[i])
 const r=p.run
 if(r)check(ids(r.ids)&&n(r.i)&&r.i<r.ids.length&&order(r.order)&&text(r.title)&&Array.isArray(r.ans)&&[r.i,r.i+1].includes(r.ans.length)&&r.ans.every(v=>[-1,0,1,2,3].includes(v)))
 function examOk(e){return obj(e)&&ids(e.ids)&&e.ids.length===90&&Array.isArray(e.orders)&&e.orders.length===90&&e.orders.every(order)&&Array.isArray(e.answers)&&e.answers.length===90&&e.answers.every(v=>[null,0,1,2,3].includes(v))&&n(e.i)&&e.i<90&&n(e.end)}
 if(p.exam)check(examOk(p.exam))
 if(p.last)check(examOk(p.last.r)&&[p.last.a,p.last.b].every(v=>obj(v)&&text(v.score)&&text(v.info)))
 map(p.sheets||{},(s,j)=>{check(+j<12&&obj(s)&&[1,2].includes(s.part)&&typeof s.done==='boolean'&&(s.pos===undefined||(n(s.pos)&&s.pos<count(+j)+30))&&(s.page===undefined||(n(s.page)&&s.page<=15)));map(s.answers,(v,i)=>+i<templates[j].length&&['','A','B','C','D'].includes(v));return true})
 if(p.flags!==undefined){check(obj(p.flags));for(const [id,f] of Object.entries(p.flags))check(refs.has(id)&&obj(f)&&n(f.reason)&&f.reason<reasons.length&&typeof f.note==='string'&&f.note.length<=500)}
 return p
}
async function restoreProgress(input){
 const f=input.files[0];input.value='';if(!f)return
 const msg=document.getElementById('transferStatus')
 try{
 if(f.size>16000000)throw Error('La copia supera los 16 MB.')
 const progress=readProgress(await f.text())
 if(!confirm('¿Sustituir el progreso del perfil activo por la copia? Incluye '+Object.keys(progress.seen).length+' ejercicios practicados.'))return
 localStorage.setItem(key,JSON.stringify(progress));location.reload()
 }catch{msg.textContent='No se ha podido importar. Comprueba el archivo y el espacio disponible.'}
}
