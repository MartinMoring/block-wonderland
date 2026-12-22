const vault=new Map()
let db,pending=Promise.resolve(),saveError=false
function readRecord(key){return vault.get(key)??localStorage[key]}
function txWrite(pairs){
 return new Promise((ok,bad)=>{
 const tx=db.transaction('records','readwrite')
 for(const [k,v] of pairs)tx.objectStore('records').put(v,k)
 tx.oncomplete=ok;tx.onabort=()=>bad(tx.error)
 })
}
function writeRecord(key,value){
 if(readRecord(key)===value)return
 if(!db){localStorage.setItem(key,value);return}
 vault.set(key,value)
 pending=pending.then(()=>txWrite([[key,value]])).catch(()=>{saveError=true;alert('存储空间不足，修改没有写入，请勿离开')})
}
async function snapshot(){
 await pending
 if(!db||saveError)throw Error('备份不可用')
 const entries=JSON.parse(localStorage.worldIndex||'[]')
 const keys=['models','brickDesigns','acorn',...entries.flatMap(w=>['world.'+w.id,'world.'+w.id+'.route'])]
 const data={version:1,entries,values:keys.map(k=>[k,readRecord(k)]).filter(p=>p[1]!=null)}
 const name='backup.'+Date.now(),json=JSON.stringify(data)
 await txWrite([[name,json]]);vault.set(name,json)
 return name
}
async function restoreCopy(key){
 const {entries,values}=JSON.parse(vault.get(key))
 // Restore as new worlds and remap designs / library IDs without overwriting live data.
 const records=new Map(values),stamp=Date.now()
 const shapes=JSON.parse(records.get('brickDesigns')||'[]')
 const newShapes=[...designs],ids=new Map()
 for(const shape of shapes){
 const id=newShapes.length+7;ids.set(shape.id,id);newShapes.push({...shape,id})
 }
 const remap=blocks=>blocks.map(([t,...rest])=>[ids.get(t)??t,...rest])
 const saved=JSON.parse(records.get('models')||'[]'),links=new Map()
 const copies=saved.map((v,i)=>{links.set(v.id,stamp+i);return {...v,id:stamp+i,blocks:remap(v.blocks)}})
 if(records.has('acorn')){
 const [blocks,,material]=JSON.parse(records.get('acorn'))
 if(blocks.length)copies.push({id:stamp+saved.length,name:'恢复的搭建',blocks:remap(blocks),material,img:paperItem.img})
 }
 const changes=[['models',JSON.stringify([...JSON.parse(readRecord('models')||'[]'),...copies])],['brickDesigns',JSON.stringify(newShapes)]]
 const destinationMap=new Map(entries.map((e,i)=>[e.id,'copy'+stamp+'_'+i]))
 const worlds=entries.map((w,i)=>{
 const id='copy'+stamp+'_'+i,old='world.'+w.id
 const items=JSON.parse(records.get(old)||'[]').map(v=>({...v,destination:destinationMap.get(v.destination),type:String(v.type).startsWith('brick:')?'brick:'+(ids.get(Number(v.type.slice(6)))??v.type.slice(6)):links.get(v.type)??v.type}))
 changes.push(['world.'+id,JSON.stringify(items)])
 if(records.has(old+'.route'))changes.push(['world.'+id+'.route',records.get(old+'.route')])
 return {...w,id,name:w.name+' · 恢复'}
 })
 await txWrite(changes)
 if(indexWrite([...catalog,...worlds]))location.reload()
}
function backups(){
 shade.innerHTML='<section><h3>本机备份</h3><p>恢复会新增副本。卸载应用会清除备份。</p><article></article></section>'
 const pane=shade.firstChild
 for(const key of [...vault.keys()].filter(k=>k.startsWith('backup.')).sort().reverse())
 button(pane.querySelector('article'),'恢复 '+new Date(Number(key.slice(7))).toLocaleString(),()=>ask('恢复为新副本？',()=>restoreCopy(key).catch(()=>alert('恢复失败，原存档保留'))))
 if(selecting)button(pane,'导入 JSON 副本',import81,'import81')
 button(pane,'导出世界存档',export51,'export51')
 if(selecting)button(pane,'世界保护',()=>{
 const list=roomPanel('世界保护 · 受保护的世界只能编辑副本')
 for(const w of catalog){
 const key='protect.'+w.id
 button(list,(localStorage[key]?'解除保护 · ':'保护 · ')+w.name,()=>{
 if(localStorage[key])delete localStorage[key];else localStorage[key]='1'
 location.reload()
 })
 }
 button(list,'取消',backups)
 },'protect51')
 button(pane,'立即备份',async e=>{e.target.disabled=true;try{await snapshot();backups()}catch{alert('备份未完成');e.target.disabled=false}},'snapshot')
 button(pane,'返回',()=>shade.replaceChildren())
}
async function boot(){
 try{
 const req=indexedDB.open('wonderland-v1',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('records')
 db=await new Promise((ok,bad)=>{req.onsuccess=()=>ok(req.result);req.onerror=bad})
 await new Promise((ok,bad)=>{
 const cursor=db.transaction('records').objectStore('records').openCursor()
 cursor.onsuccess=()=>{let c=cursor.result;if(!c)return ok();vault.set(c.key,c.value);c.continue()};cursor.onerror=bad
 })
 if(!vault.has('migrated')){
 const pairs=Object.keys(localStorage).filter(k=>k.startsWith('world.')||['models','brickDesigns','acorn'].includes(k)).map(k=>[k,localStorage[k]])
 pairs.push(['migrated','1']);await txWrite(pairs);pairs.forEach(([k,v])=>vault.set(k,v))
 }
 }catch{db=null;if(localStorage.hasVault){alert('本机数据库暂时无法打开，请重新启动');return}}
 if(db)localStorage.hasVault='1'
 if(readRecord('acorn')&&!readRecord('import21')){
 const [blocks,,material]=JSON.parse(readRecord('acorn'))
 if(blocks.length)writeRecord('models',JSON.stringify([...JSON.parse(readRecord('models')||'[]'),{id:Date.now(),name:'旧版搭建',material,blocks,img:'hospital.png'}]))
 writeRecord('import21','1')
 }
 if(db&&localStorage.worldIndex&&localStorage.worldIndex!=='[]'&&![...vault.keys()].some(k=>k.startsWith('backup.'))){
 try{await snapshot()}catch{console.warn('Backup unavailable')}
 }
 for(let name of ['protocol','bricks','builder','worlds','realms','paper','kit','nature','plans','drawing','town','preview','race','studio','lan','adventure','assist','life','games','relay','market','lab','walk','simple','knowledge','family']){
 await new Promise((ok,bad)=>{const node=document.createElement('script');node.src=name+'.js';node.onload=ok;node.onerror=bad;document.body.append(node)})
 }
}
boot()


async function export51(){
 try{
 const data=vault.get(await snapshot())
 if(navigator.userAgent.includes('WonderLAN')){
 if(prompt('acorn.export',data)!=='OK')throw Error()
 }else{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
 a.download='Acorn-worlds.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 }catch{alert('无法导出，请检查存储空间')}
}

let last80=0
function history80(){
 if(!db||saveError||visiting)return
 const old=readRecord(cityKey)
 if(!old||old==='[]'||old===JSON.stringify(city))return
 const before=JSON.parse(old)
 if(Date.now()-last80<30000&&before.length<=city.length)return
 const key='history.'+cityKey,records=JSON.parse(readRecord(key)||'[]')
 records.unshift([Date.now(),old])
 last80=Date.now()
 writeRecord(key,JSON.stringify(records.slice(0,Math.max(1,Math.min(10,Math.floor(5000000/old.length))))))
}
function restore80(){
 const pane=roomPanel('建造历史')
 explain(pane,'保留近期版本，恢复到新世界，不覆盖当前世界。')
 const list=document.createElement('article');pane.append(list)
 for(const [time,data] of JSON.parse(readRecord('history.'+cityKey)||'[]')){
 button(list,new Date(time).toLocaleString()+' · '+JSON.parse(data).length+' 件',async()=>{
 const entry={...activeWorld,id:'history'+Date.now(),name:activeWorld.name+' · 历史'}
 writeRecord('world.'+entry.id,data);await pending
 if(!saveError&&indexWrite([...catalog,entry])){sessionStorage.worldId=entry.id;location.reload()}
 })
 }
 button(pane,'关闭',dismiss)
}

function validate81(data){
 function valid(ok){if(!ok)throw Error('无效的世界文件')}
 valid((!data.version||data.version===1)&&Array.isArray(data.entries)&&data.entries.length>0&&data.entries.length<=500&&Array.isArray(data.values))
 valid(data.values.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(v=>typeof v==='string')))
 const records=new Map(data.values)
 valid(records.size===data.values.length&&new Set(data.entries.map(e=>e.id)).size===data.entries.length)
 const read=k=>JSON.parse(records.get(k)||'[]')
 const ids=new Set([0,1,2,3,4])
 for(const d of read('brickDesigns')){
 valid(!ids.has(d.id)&&Number.isInteger(d.id)&&d.id>=7&&d.cells.length>0&&d.cells.length<=512&&d.height>0&&d.height<=32&&d.cells.every(p=>Array.isArray(p)&&p.length>=2&&p.every(n=>Number.isInteger(n)&&Math.abs(n)<=32)))
 ids.add(d.id)
 }
 const types=new Set([...tiles,...houses,...fixtures,...traffic,fireID,paperID,'红绿灯','船','树','人','车','飞机','云','彩虹','太阳','宇宙车','星星奖杯','彩虹奖牌','金色橡果',...[...ids].map(n=>'brick:'+n)])
 const validBlocks=rows=>Array.isArray(rows)&&rows.length<=10000&&rows.every(row=>Array.isArray(row)&&row.length>=6&&ids.has(row[0])&&row.slice(1,5).every(Number.isFinite))
 if(records.has('acorn'))valid(validBlocks(read('acorn')[0]))
 for(const m of read('models')){
 valid(!types.has(m.id)&&Number.isSafeInteger(m.id)&&validBlocks(m.blocks))
 if(m.drawing){const {w,h,pixels}=m.drawing;valid(Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=96&&h<=96&&atob(pixels).length===w*h)}
 types.add(m.id)
 }
 for(const e of data.entries){
 valid(typeof e.id==='string'&&typeof e.name==='string'&&[undefined,64,128,256].includes(e.size))
 const rows=read('world.'+e.id)
 valid(Array.isArray(rows)&&rows.length<50000&&rows.every(o=>types.has(o.type)&&[o.x,o.z,o.q,o.scale??1,o.h??0].every(Number.isFinite)&&(!o.rule||Array.isArray(o.rule))&&(!o.program||Array.isArray(o.program))))
 const path=read('world.'+e.id+'.route')
 valid(Array.isArray(path)&&path.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))
 }
 return data
}
function import81(){
 const input=document.createElement('input');input.type='file';input.accept='application/json'
 input.onchange=async()=>{
 const file=input.files[0];if(!file)return
 try{
 if(file.size>16000000||!db)throw Error()
 const data=validate81(JSON.parse(await file.text()))
 if(!confirm('新增 '+data.entries.length+' 个世界副本？原世界保留。'))return
 await snapshot();vault.set('import81',JSON.stringify(data))
 try{await restoreCopy('import81')}finally{vault.delete('import81')}
 }catch{alert('无法导入。请选择本游戏导出的有效 JSON 文件（上限 16 MB）。')}
 }
 input.click()
}
