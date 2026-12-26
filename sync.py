"""Actualiza el índice de estudio desde la API de legislación consolidada de AEBOE."""
import datetime as dt, json, os, re, subprocess, sys
from pathlib import Path
import xml.etree.ElementTree as ET
from zoneinfo import ZoneInfo
root=Path('dist') if Path('dist/sources.js').exists() else Path('.')
today=dt.datetime.now(ZoneInfo('Europe/Madrid')).date()
stamp=today.strftime('%Y%m%d')
dest=root/'boe.json'
old=json.loads(dest.read_text()) if dest.exists() else {}
cache=os.getenv('BOE_CACHE')
def get(key,suffix):
    if cache:
        raw=(Path(cache)/key).read_bytes()
    else:
        raw=subprocess.check_output(['curl','-fsSL','--max-time','100','--retry','3','-H','Accept: application/xml','https://www.boe.es/datosabiertos/api/legislacion-consolidada'+suffix])
    doc=ET.fromstring(raw)
    if doc.findtext('status/code')!='200': raise ValueError(key)
    return doc.find('data')
refs=json.loads(subprocess.check_output(['node','-e',"""eval(require('fs').readFileSync('sources.js','utf8')+';console.log(JSON.stringify(Array.from({length:45},(_,i)=>references(i+1))))')"""],cwd=root))
targets={}
for topic in refs:
    for label,url in topic:
        match=re.search(r'id=(BOE-A-\d+-\d+)#([\w-]+)$',url)
        if match: targets.setdefault(match[1],{})[match[2]]=label
if len(targets)<28: raise ValueError('Inventario incompleto')
laws={}
events=[]
def notify(id,msg): events.append([stamp,id,msg])
for id,blocks in targets.items():
    doc=get(id,'/id/'+id)
    downloaded=int((Path(cache)/id).stat().st_mtime if cache else dt.datetime.now(dt.timezone.utc).timestamp())
    meta=doc.find('metadatos')
    if meta.findtext('identificador')!=id: raise ValueError(id)
    prev=old.get('laws',{}).get(id)
    state={k:meta.findtext(k) for k in ('estatus_derogacion','fecha_derogacion','estatus_anulacion','fecha_anulacion','vigencia_agotada') if meta.findtext(k) not in (None,'N','')}
    links=[' '.join(p.findtext(k,'') for k in ('id_norma','relacion','texto')) for p in doc.findall('.//posterior')]
    body={}
    for b in doc.findall('texto/bloque'):
        key=b.get('id')
        if key not in blocks: continue
        versions=b.findall('version')
        def since(v):return v.get('fecha_vigencia') or v.get('fecha_publicacion','')
        active=[v for v in versions if since(v)<=stamp]
        v=sorted(active,key=since)[-1] if active else min(versions,key=since)
        paragraphs=[]
        for el in v:
            if el.tag=='table':
                paragraphs.extend(' | '.join(' '.join(c.itertext()).strip() for c in row) for row in el.iter('tr'))
            else: paragraphs.append(' '.join(''.join(el.itertext()).split()))
        if not any(paragraphs):raise ValueError((id,key))
        body[key]=dict(date=since(v),end=b.get('fecha_caducidad',''),text='\n\n'.join(paragraphs),future=sorted({since(x) for x in versions if since(x)>stamp}))
    for key,label in blocks.items():
        if key not in body:
            print('Sin bloque',id,key,label)
            if prev and key in prev['body']:notify(id,'Bloque ausente · '+label)
        elif prev and body[key]!=prev['body'].get(key):notify(id,'Revisar · '+label)
    if not body:raise ValueError(id)
    updated=meta.findtext('fecha_actualizacion')
    if prev:
        if updated<prev['updated']:raise ValueError('Respuesta anterior a la copia local '+id)
        if state!=prev['state']:notify(id,'Cambio de estado · '+str(state))
        for link in set(links)-set(prev['links']):notify(id,link)
        if updated!=prev['updated']:notify(id,'Nueva actualización del BOE · '+meta.findtext('titulo'))
    laws[id]=dict(downloaded=downloaded,state=state,links=links,updated=updated,body=body)
start=min(old.get('date',stamp),(today-dt.timedelta(days=14)).strftime('%Y%m%d'))
feed=get('feed','?from='+start+'&limit=-1')
seen=set(old.get('seen',[]))
for item in feed.findall('item'):
    id=item.findtext('identificador')
    if item.findtext('ambito')=='Estatal' and item.findtext('fecha_publicacion','')>=start and id not in seen and re.fullmatch('BOE-A-[0-9]+-[0-9]+',id):
        notify(id,'Nueva publicación estatal · valorar relevancia · '+item.findtext('titulo'))
        seen.add(id)
result=dict(date=stamp,laws=laws,seen=sorted(seen),events=(events+old.get('events',[]))[:300])
dest.with_suffix('.tmp').write_text(json.dumps(result,ensure_ascii=False,sort_keys=True,indent=1))
dest.with_suffix('.tmp').replace(dest)
print(len(laws),'normas',sum(len(l['body']) for l in laws.values()),'bloques',len(events),'avisos')
