let online=visiting?'guest':'',roomInfo='',sent=null,baseState=[],lastRev=0,tick,hostHash='',roomStatus='',busyTouch=false
let viewOnly=!!incoming?.viewOnly
const reserved=new Set()
function accessMode(value){
 viewOnly=!!value
 document.body.classList.toggle('tour22',viewOnly&&visiting)
 if(viewOnly&&visiting){
 choice=null
 if(action)finish({pointerId:action.id,type:'pointercancel'})
 window.abortBrush?.()
 if($('paint').textContent.startsWith('结束'))$('paint').click()
 mark(-1)
 }
}
function roomPanel(title){
 shade.innerHTML='<section id="lanPanel"><h3></h3><p></p></section>'
 const pane=shade.firstChild;pane.firstChild.textContent=title
 return pane
}
function explain(pane,text){pane.querySelector('p').textContent=text}
function dismiss(){shade.replaceChildren()}
function joinDialog(){
 const pane=roomPanel('加入局域网 · 3 人共建')
 explain(pane,'和房主连接同一个 Wi-Fi，输入房主显示的地址和房间码。')
 pane.insertAdjacentHTML('beforeend','<input id="ipField" placeholder="房主地址" inputmode="decimal"><input id="codeField" placeholder="12 位房间码" maxlength="16" autocapitalize="characters"><br>')
 let timer
 button(pane,'返回',()=>{clearInterval(timer);roomCall('stop');dismiss()})
 button(pane,'加入',e=>{
 const ip=$('ipField').value.trim(),code=$('codeField').value.replace(/[ -]/g,'').toUpperCase()
 if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)||!/^[A-F0-9]{12}$/.test(code))return explain(pane,'请检查地址和 12 位房间码')
 const b=e.target;b.disabled=true;explain(pane,'正在连接…')
 roomCall('join '+ip+' '+code)
 let count=0
 timer=setInterval(()=>{
 const reply=roomCall('answer')
 if(reply.startsWith('OK ')){clearInterval(timer);navigateTo('#visit');return}
 if(['FULL','INVALID','CLOSED','ERROR'].includes(reply)||++count>20){
 clearInterval(timer);roomCall('stop');b.disabled=false;explain(pane,reply==='FULL'?'房间已有 3 人':'连接失败，请检查局域网、地址和房间码')
 }
 },350)
 },'joinNow')
}
function bundle(items){
 const ids=new Set(items.map(v=>v.type)),used=new Set(items.filter(v=>isBrick(v.type)).map(v=>brickIndex(v.type)))
 const models=library.filter(a=>typeof a.id==='number'&&ids.has(a.id)).map(a=>{
 if(a.drawing)return a
 a.blocks.forEach(row=>used.add(row[0]))
 return {id:a.id,blocks:a.blocks,material:a.material,name:'房主作品',img:'hospital.png'}
 })
 return JSON.stringify({size:span,viewOnly,items,models,designs:designs.filter(d=>used.has(d.id))})
}
function validateOps(ops){
 const allowed=new Set([...basicBricks,...tiles,...houses,...fixtures,...traffic,fireID,paperID,'红绿灯','船','树','人','车','飞机','云','彩虹','太阳','宇宙车',...city.map(v=>v.type)])
 const props=new Set(['uid','sign','destination','role','program','rule','level','x','z','q','h','type','surface','tint','scale','group','locked'])
 if(!Array.isArray(ops)||!ops.length||ops.length>5000)return false
 return ops.every(([a,b])=>{
 if(a?.locked||a&&b&&(a.uid!==b.uid||a.type!==b.type&&!(streetMap.has(a.type)&&streetMap.has(b.type))))return false
 if(!b)return !!a
 return (b.sign==null||typeof b.sign==="string"&&b.sign.length<=12)&&(b.destination==null||b.destination===a?.destination)&&(b.role==null||typeof b.type==='number'&&['装饰','汽车','飞机','船','房屋','机器人','动物'].includes(b.role))&&(b.program==null||Array.isArray(b.program)&&b.program.length<=16&&b.program.every(x=>Number.isInteger(x)&&x>=0&&x<=10))&&(b.rule==null||Array.isArray(b.rule)&&b.rule.length===2&&b.rule.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i?10:3)))&&(b.level==null||b.type==='地势'&&Number.isInteger(b.level)&&Math.abs(b.level)<=8)&&Object.keys(b).every(k=>props.has(k))&&typeof b.uid==='string'&&/^[\da-z-]{3,50}$/.test(b.uid)&&allowed.has(b.type)&&
 [b.x,b.z].every(v=>Number.isFinite(v)&&Math.abs(v)<=edge)&&Number.isInteger(b.q)&&b.q>=0&&b.q<4&&
 (b.h==null||Number.isFinite(b.h)&&b.h>=0&&b.h<=128)&&
 (b.scale==null||Number.isFinite(b.scale)&&b.scale>=.1&&b.scale<=10)&&
 (!b.tint||/^#[a-f0-9]{6}$/i.test(b.tint))&&[null,undefined,0,1,2,3].includes(b.surface)&&
 (b.group==null||/^[a-z0-9-]{1,50}$/.test(String(b.group)))&&(!b.locked||a?.locked)
 })
}
function lanRender(list){
 const selectedId=city[selected]?.uid
 const old=new Map(city.map((v,i)=>[v.uid,[v,units[i]]]))
 window.resetPick?.()
 const next=list.map(v=>{
 let prev=old.get(v.uid)
 if(prev&&JSON.stringify(prev[0])===JSON.stringify(v)){old.delete(v.uid);return prev[1]}
 const g=model(v);s.add(g);return g
 })
 for(let [,g] of old.values())dropGroup(g)
 chunks82=null;city=list;units=next;rebuildLand();past.length=0;mark(city.findIndex(v=>v.uid===selectedId));awake()
}
function publish(){
 tagItems(city)
 const value=bundle(city)
 if(value===hostHash)return
 if(new Blob([value]).size>1800000){say('世界太大，暂时无法同步');return}
 roomCall('push '+value);hostHash=value
}
function badgeRoom(text){roomStatus=text;$('roomBtn').textContent=text}
function hostTick(){
 const result=roomCall('poll'),match=/^HOST (\d)(?: (\S+) (\d+) ([\s\S]+))?$/.exec(result)
 if(!match)return
 badgeRoom('房主 '+match[1]+'/3')
 if(match[2]){
 let note='ok'
 try{
 const ops=JSON.parse(match[4])
 const next=!viewOnly&&validateOps(ops)&&roomCall('allowed '+match[2]+' '+ops.map(([a,b])=>(a||b).uid).join('.'))==='yes'&&applyChanges(city,ops)
 if(running||!next||new Blob([bundle(next)]).size>1800000)note='conflict'
 else{lanRender(next);storeList(cityKey,city);publish()}
 }catch{note='conflict'}
 roomCall('ack '+match[2]+' '+note)
 }
}
function guestTick(){
 const raw=roomCall('answer')
 if(!raw.startsWith('OK ')){
 if(raw!=='JOINED'){
 badgeRoom(raw==='FULL'?'房间已满':'正在重连')
 document.body.classList.add('away')
 }
 return
 }
 document.body.classList.remove('away')
 const reply=parseReply(raw)
 const ack=sent&&reply.ack>=sent.seq
 if(ack&&reply.notice!=='ok')say('物件被改动了，已同步房主版本，请重试')
 const edits=diffItems(sent?sent.items:baseState,city)
 if(ack)sent=null
 if(reply.data||ack){
 if(reply.data){
 const d=reply.data
 if(viewOnly!==!!d.viewOnly){
 accessMode(d.viewOnly);edits.length=0;sent=null
 if(!$('lanPanel'))dismiss()
 say(viewOnly?'房主开启了仅参观':'可以一起建造了')
 }
 baseState=d.items
 library=[paperItem,fireItem,...d.models]
 for(const shape of d.designs){designs[shape.id-7]=shape;registerBrick(shape)}
 }
 let merged=sent?applyChanges(baseState,sent.ops,false):baseState
 const next=applyChanges(merged,edits)
 if(!next)say('有编辑冲突，请重新操作')
 const display=next||merged
 if(JSON.stringify(display)!==JSON.stringify(city))lanRender(JSON.parse(JSON.stringify(display)))
 }
 lastRev=reply.rev
 let data=''
 if(!sent){
 if(viewOnly&&diffItems(baseState,city).length)lanRender(JSON.parse(JSON.stringify(baseState)))
 const ops=viewOnly?[]:diffItems(baseState,city)
 if(ops.length){data=JSON.stringify(ops);sent={ops:JSON.parse(data),items:JSON.parse(JSON.stringify(city))}}
 }
 const seq=Number(roomCall('next '+lastRev+' '+data))
 if(data)sent.seq=seq
 badgeRoom(viewOnly?'仅参观 '+reply.count+'/3':sent?'同步中…':'共建 '+reply.count+'/3')
}
function activateRoom(){
 accessMode(viewOnly);reserved.clear();mark(-1)
 document.body.classList.add('connected',online)
 past.length=0
 window.lanCommit=()=>{tagItems(city);if(online==='host')publish();else badgeRoom('同步中…')}
 tick=setInterval(()=>{
 if(!running&&(action||busyTouch||shade.children.length&&!$('lanPanel')))return
 if(online==='host')hostTick();else guestTick()
 },300)
}
function roomDialog(){
 if(online){
 const pane=roomPanel(online==='host'?'房主 · '+roomStatus:'伙伴 · '+roomStatus)
 explain(pane,online==='host'?roomInfo+'\n伙伴权限 · '+(viewOnly?'仅参观':'允许建造'):viewOnly?'仅参观 · 可以和伙伴一起探索':'修改保存在房主设备，请等同步完成再退出。')
 button(pane,running||viewOnly?'继续':'继续搭建',dismiss)
 if(online==='host')button(pane,viewOnly?'允许建造':'改为仅参观',()=>{
 accessMode(!viewOnly);publish();roomDialog()
 },'permission22')
 window.teamMenu?.(pane)
 button(pane,online==='host'?'结束共建':'退出房间',async()=>{
 if(running&&!visiting)return say('请先停止探索');if(!visiting&&!confirm('结束房间？请先确认伙伴已同步完成。'))return
 if(visiting&&(sent||diffItems(baseState,city).length)&&!confirm('还有修改未同步，仍要离开吗？'))return
 clearInterval(tick);roomCall('stop');dismiss()
 if(visiting)return navigateTo('')
 window.clearTeam?.();reserved.clear();viewOnly=false;window.lanCommit=null;online='';document.body.classList.remove('connected','host');badgeRoom('共建');commit()
 },'leaveRoom')
 return
 }
 const pane=roomPanel('创建房间 · 最多 3 人')
 explain(pane,'只在可信 Wi-Fi 中使用。可设置伙伴权限，房主负责保存。请保持游戏在前台。')
 button(pane,'取消',()=>{viewOnly=false;dismiss()})
 button(pane,'伙伴可建造',e=>{viewOnly=!viewOnly;e.target.textContent=viewOnly?'伙伴仅参观':'伙伴可建造'},'mode22')
 button(pane,'创建房间',async()=>{
 try{
 tagItems(city);commit();const value=bundle(city)
 if(new Blob([value]).size>1800000)return explain(pane,'世界数据较大，请选择更小的世界')
 await snapshot()
 if(!pane.isConnected)return
 pane.querySelectorAll('button').forEach(b=>b.disabled=true)
 roomCall('host '+value)
 let n=0
 const waiter=setInterval(()=>{
 const [state,ip,code]=roomCall('status').split(' ')
 if(state==='HOST'){
 clearInterval(waiter);online='host';hostHash=value;badgeRoom('房主 1/3')
 roomInfo='房主地址  '+ip+'\n房间码  '+code.match(/.{4}/g).join(' ')+'\n伙伴从「新建世界 → 加入共建」进入'
 activateRoom();roomDialog()
 }else if(state!=='WAIT'||++n>20){
 clearInterval(waiter);roomCall('stop');explain(pane,'创建失败，请检查 Wi-Fi，然后重试');pane.querySelectorAll('button').forEach(b=>b.disabled=false)
 }
 },250)
 }catch{explain(pane,'备份未完成，暂时不能开房')}
 },'hostNow')
}
if(town&&lanCapable){
 button($('toolRow'),'共建',roomDialog,'roomBtn')
 document.addEventListener('pointerdown',()=>busyTouch=true,true)
 for(let name of ['pointerup','pointercancel'])document.addEventListener(name,()=>busyTouch=false,true)
 if(visiting){say('伙伴模式 · 已加入共建，修改保存在房主设备');baseState=JSON.parse(JSON.stringify(incoming.items));activateRoom();guestTick()}
}
