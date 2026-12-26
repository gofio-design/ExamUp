// The order of units and exercise IDs is persistent across sessions.
const originals=bank.filter(x=>!x.scenario)
const blockEnds=[11,15,22,31,37,45]
const sources=['1978-31229','1978-31229','1978-31229','1978-31229','1978-31229','','2013-12887','2015-10566','1978-31229','1985-5392','','1996-4997','2015-10565','2015-10565','','1978-31229','2015-10565','2015-10565','2017-12902','2015-10565','2015-10566','2007-6115','2015-11719','2015-11719','2015-11719','2015-11719','2015-11719','2015-11719','2000-12140','2015-11430','2015-11724','1978-31229','2003-21614','2003-21614','2015-11719','2003-21614','2003-20977']
function sourceLink(t){
const id=sources[t-1],url=id?'https://www.boe.es/buscar/act.php?id=BOE-A-'+id:({6:'https://www.un.org/sustainabledevelopment/es/objetivos-de-desarrollo-sostenible/',11:'https://european-union.europa.eu/institutions-law-budget/institutions-and-bodies_es',15:'https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=es'})[t]||'https://support.microsoft.com/es-es'
return '<a target="_blank" rel="noopener" href="'+url+'">Consulta complementaria ↗</a>'}
units.forEach(([ref,...entries],index)=>{
 const t=index+1,k=blockEnds.findIndex(b=>b>=t),facts=entries.map(a=>a.split(':'))
 const term=i=>facts[i%16][0],desc=i=>facts[i%16][1],pair=(a,b=a)=>term(a)+' → '+desc(b)
 const list=(a,b,c,d)=>[a,b,c,d].map(j=>j%16)
 const join=ids=>ids.map(term).join(' · ')
 const put=(mode,i,q,o,ids)=>{
 const e=ids.map(z=>pair(z)).join(' · ')
 bank.push({id:bank.length,t,k,mode,focus:index*16+i,q:(mode!==1&&t<=37?topics[index]+' · ':'')+q,o,e,ref,ids:ids.map(n=>n%16)})
 }
 for(let i=0;i<16;i++){
 const a=i+1+(index%3),b=i+6+(index%2),c=i+11,d=i+14
 put(0,i,'¿Qué opción corresponde a esta descripción?\n'+desc(i),list(i,a,b,c).map(term),[i])
 put(1,i,topics[index]+' · ¿Qué corresponde a «'+term(i)+'»?',list(i,b,c,d).map(desc),[i])
 put(2,i,'Identifica en este orden los dos elementos.\n1. '+desc(i)+'\n2. '+desc(b),[[i,b],[b,i],[i,d],[c,b]].map(join),[i,b])
 put(3,i,'¿Qué pareja reúne las dos características indicadas, sin importar el orden?\n• '+desc(i)+'\n• '+desc(c),[[i,c],[a,c],[i,b],[b,a]].map(join),[i,c])
 const tag=ids=>'\n'+ids.map(term).sort().join(' · ')
 put(4,i,'¿Qué relación es INCORRECTA entre estas cuatro opciones?'+tag([a,i,c,b]),[pair(i,d),pair(a),pair(b),pair(c)],[i,d])
 put(5,i,'Selecciona la única correspondencia correcta.'+tag([b,c,d,i]),[pair(i),pair(b,c),pair(c,d),pair(d,b)],[i,b,c,d])
 }
 for(let i=0;i<4;i++){
 let a=i,b=i+4,c=i+8,d=i+12
 put(6,i,'Ordena los conceptos según estas tres pistas.\n1. '+desc(b)+'\n2. '+desc(d)+'\n3. '+desc(a),[[b,d,a],[a,d,b],[b,a,d],[b,c,a]].map(join),[b,d,a])
 }
})
