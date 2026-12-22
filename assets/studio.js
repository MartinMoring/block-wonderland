let wake=0,lastDraw=0,speaker,sound=localStorage.music!=='off',running=false
function awake(){wake=performance.now()+650}
window.skipFrame=()=>{
 const now=performance.now()
 if(document.hidden||selecting||$("family")?.hidden===false)return true
 if(world||running||composite||$('race')||document.body.classList.contains('paperShow')||now<wake)return false
 if(now-lastDraw<250)return true
 lastDraw=now;return false
}
for(let ev of ['pointerdown','pointermove','input','resize'])window.addEventListener(ev,awake,true)
function chime(n=520){
 if(!sound)return
 try{
 speaker??=new AudioContext()
 if(speaker.state==='suspended')speaker.resume()
 const o=speaker.createOscillator(),gain=speaker.createGain(),t=speaker.currentTime
 o.type='sine';o.frequency.value=n;o.frequency.exponentialRampToValueAtTime(n*1.25,t+.11)
 gain.gain.setValueAtTime(.045,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.15)
 o.connect(gain);gain.connect(speaker.destination);o.start();o.stop(t+.16)
 }catch{}
}
document.addEventListener('click',e=>{if(e.target.closest('button'))chime()},true)
function guide(){
 shade.innerHTML='<section id="guide"><h3>一起造个小镇</h3><p>① 打开模型库，把积木或房子拖到地面。</p><p>② 点模型，拖彩色箭头移动，长按可复制或组合。</p><p>③ 点画笔，拖一条路。点运行，再点第一人称。左手走路，右手转头，点选车驾驶！</p><p>想造新积木？打开模型库，选积木，再点造积木。</p></section>'
 const panel=shade.firstChild
 button(panel,sound?'关闭音效':'打开音效',e=>{sound=!sound;localStorage.music=sound?'on':'off';e.target.textContent=sound?'关闭音效':'打开音效';chime()})
 button(panel,'知道了',()=>shade.replaceChildren()).className='on'
}
if(town)studio()
function studio(){
 const chosen=new Set(),outlines=[]
 let multi=false,brush='',radius=0,stroke,night=false,clockStart
 const tool=document.createElement('div');tool.id='toolRow';document.body.append(tool)
 const panel=$('heightBox')
 function add(id,text,fn,parent=tool){return button(parent,text,fn,id)}
 const lock=()=>Array.from(chosen).some(i=>city[i]?.locked||window.isReserved?.(city[i]?.uid))
 function family(i){return city[i].group?city.flatMap((v,j)=>v.group===city[i].group?[j]:[]):[i]}
 function showSet(){
 for(let helper of outlines){s.remove(helper);helper.geometry.dispose();helper.material.dispose()}
 outlines.length=0
 for(let i of chosen)if(units[i]&&i!==selected){let helper=new T.Box3Helper(new T.Box3().setFromObject(units[i]),0x1469ff);s.add(helper);outlines.push(helper)}
 if($('editSet'))$('editSet').textContent='工具箱 · '+chosen.size+(lock()?' 🔒':'')
 if($('heightRange'))$('heightRange').disabled=lock()
 $('styleBtn').disabled=lock()||chosen.size>1
 }
 window.resetPick=()=>{chosen.clear();showSet()}
 window.selectionChanged=i=>{
 if(i<0){chosen.clear();multi=false}
 else if(!chosen.has(i)){chosen.clear();family(i).forEach(j=>chosen.add(j))}
 showSet()
 }
 window.toolHit=i=>{
 if(multi){
 const remove=chosen.has(i)
 for(const j of family(i))remove?chosen.delete(j):chosen.add(j)
 mark([...chosen].pop()??-1);return true
 }
 if(!chosen.has(i))mark(i)
 return lock()
 }
 const bounded=(n,max=edge)=>Math.max(-max,Math.min(max,n))
 window.dragSet=(a,final)=>{
 const src=city[a.i]
 const dx=a.v.x-src.x,dz=a.v.z-src.z
 if([...chosen].some(j=>Math.abs(city[j].x+dx)>edge||Math.abs(city[j].z+dz)>edge)){
 a.v.x=src.x;a.v.z=src.z;locate(a.g,a.v)
 }
 for(let i of chosen)if(i!==a.i){
 const v={...city[i],x:city[i].x+a.v.x-src.x,z:city[i].z+a.v.z-src.z}
 locate(units[i],v);if(final)city[i]=v
 }
 }
 function edit(fn,record=true){
 if(!chosen.size||lock())return say(lock()?'请先解锁':'先点选模型')
 const items=[...chosen].map(i=>({...city[i]}))
 fn(items)
 if(items.some(v=>Math.abs(v.x)>edge||Math.abs(v.z)>edge||altitude(v)<0||altitude(v)>128||(v.scale||1)>10||(v.scale||1)<.1))return say('到达边界了')
 if(record)remember()
 const indexes=[...chosen];items.forEach((v,n)=>{let i=indexes[n];city[i]=v;locate(units[i],v)})
 mark(selected);commit();awake()
 }
 function shift(axis,n,record=true){
 edit(items=>items.forEach(v=>v[axis]=(axis==='h'?altitude(v):v[axis])+n),record)
 if(axis==='h'&&selected>=0){focus.y=altitude(city[selected]);orbit()}
 }
  window.axisMove=(axis,n,record)=>edit(items=>items.forEach(v=>v[axis]=(axis==='h'?altitude(v):v[axis])+n),record)
 window.chooseMany=ids=>{
 mark(-1)
 for(const i of ids)if(!family(i).some(j=>reserved.has(city[j].uid)))family(i).forEach(j=>chosen.add(j))
 mark([...chosen].pop()??-1)
 }
 window.currentSet=()=>[...chosen]
$('spin').onclick=()=>edit(items=>{
 const {x,z}=city[selected]
 items.forEach(v=>{[v.x,v.z]=[x+v.z-z,z-v.x+x];v.q=(v.q+1)%4})
 })
 $('removeBtn').onclick=()=>{
 if(!chosen.size||lock())return say('请选择未锁定的模型')
 remember();city=city.filter((_,i)=>!chosen.has(i));refresh()
 }
 function resize(f){
 edit(items=>{const a=city[selected]
 for(let v of items){v.scale=(v.scale||1)*f;v.x=a.x+(v.x-a.x)*f;v.z=a.z+(v.z-a.z)*f;v.h=altitude(a)+(altitude(v)-altitude(a))*f}})
 }
 add('smaller','缩小',()=>resize(.8),panel);add('bigger','放大',()=>resize(1.25),panel)
 add('editSet','工具箱',()=>{
 shade.innerHTML='<section><h3>选中 '+chosen.size+' 件</h3></section>'
 const body=shade.firstChild
 function option(id,label,fn){add(id,label,()=>{shade.replaceChildren();fn()},body)}
 if(!visiting&&[...chosen].every(i=>isBrick(city[i].type)))option('saveSet','存为作品',()=>{
 const saved=JSON.parse(readRecord('models')||'[]')
 const blocks=[...chosen].map(i=>{
 const v=city[i],t=brickIndex(v.type)
 return [t,v.x,v.z,v.q,altitude(v),t%6,{scale:v.scale,tint:v.tint,surface:v.surface}]
 })
 const item={id:Date.now(),name:'积木作品 '+(saved.length+1),blocks,material:0}
 if(storeList('models',[...saved,item])){library.push(item);say('已保存到模型库 · 作品')}
 })
 option('rules23','行为',()=>behaviorEditor(edit))
 if(!visiting&&library.find(a=>a.id===city[selected].type)?.blocks?.length)option('blue60','展开蓝图并补地基',()=>blue60(selected))
 if(typeof city[selected].type==='number')option('role58','作品功能',()=>{
 const pane=roomPanel('为选中的作品选择功能')
 for(const role of ['装饰','汽车','飞机','船','房屋','机器人','动物'])button(pane,role,()=>{dismiss();edit(rows=>rows.forEach(v=>{if(typeof v.type==='number')v.role=role}))})
 button(pane,'取消',dismiss)
 })
 if(!online&&['传送门','车站'].includes(city[selected].type))option('link67','连接世界',()=>link67(selected))
 option('layer57','测量与分层',layer57)
 option('advanced56','镜像和阵列',array56)
 if(!online&&!tiles.includes(city[selected].type)&&!lock())option('sign79','贴纸与招牌',()=>sign79(edit))
 option('box23','框选',boxSelect)
 option('repeat23','连续复制',repeatModels)
 if(chosen.size>1)option('align23','一键对齐',()=>alignment(edit))
 option('multiTool',multi?'结束多选':'多选',()=>{multi=!multi;brush='';$('paint').textContent='画笔';say(multi?'点选其他模型，再打开工具箱':'多选已结束')})
 option('copySet','复制',()=>{
 if(lock())return say('请先解锁')
 const map=new Map(),copies=[...chosen].map(i=>{
 let v=city[i];if(v.group&&!map.has(v.group))map.set(v.group,Date.now()+'-'+i)
 return {...v,x:v.x+([...chosen].some(j=>city[j].x+4>edge)?-4:4),group:map.get(v.group)}
 })
 if(copies.some(v=>Math.abs(v.x)>edge))return say('请先移向中央')
 remember();city.push(...copies);refresh();copies.forEach(v=>chosen.add(city.indexOf(v)));mark(city.length-1)
 })
 option('groupSet','组合',()=>{if(chosen.size<2)return say('打开多选，点两件以上');let id=Date.now();edit(items=>items.forEach(v=>v.group=id));multi=false})
 option('splitSet','解组',()=>{edit(items=>items.forEach(v=>delete v.group));let i=selected;chosen.clear();mark(i)})
 option('lockSet',lock()?'解锁':'锁定',()=>{if(visiting)return say('锁定由房主管理');let value=!lock();remember();for(let i of chosen)city[i].locked=value;showSet();commit()})
 option('closeTool','返回',()=>{})
 },panel)
 add('paint','画笔',()=>{
 if(brush){brush='';$('paint').textContent='画笔';return}
 shade.innerHTML='<section><h3>拖动铺设</h3><div></div><p>点击同一位置会替换原地块</p></section>'
 const a=shade.firstChild
 for(let t of [...streets,...landscapes,...tiles.filter(v=>!landscapes.includes(v)&&v!=='地势'&&!streetMap.has(v)&&v!=='公路')])button(a.firstElementChild.nextElementSibling,t,()=>{
 brush=streets.includes(t)?t+'直道':t==='沙滩'?'沙地':t;choice=null;multi=false;mark(-1);$('paint').textContent='结束 · '+t;shade.replaceChildren()
 })
 button(a,'笔宽 '+(radius?3:1),e=>{radius=radius?0:1;e.target.textContent='笔宽 '+(radius?3:1)})
 button(a,'取消',()=>shade.replaceChildren())
 })
 function paint(x,z,q){
 if(brush==='桥梁')return bridge(x,z,q,stamp)
 stamp(x,z,q)
 }
 function stamp(x,z,q){
 for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){
 const X=x+dx*4,Z=z+dz*4,key=X+','+Z
 if(Math.abs(X)>edge||Math.abs(Z)>edge||stroke.keys.has(key))continue
 stroke.keys.add(key)
 const i=city.findIndex(v=>tiles.includes(v.type)&&v.x===X&&v.z===Z&&!altitude(v))
 if(i>=0&&(city[i].locked||city[i].group||reserved.has(city[i].uid)))continue
 let v={x:X,z:Z,q,type:brush}
 if(brush==='桥梁'&&i>=0&&!['水','桥梁'].includes(city[i].type))continue
 if(['隆起','下挖','平整'].includes(brush)){
 v.type='地势';v.level=brush==='平整'?0:T.MathUtils.clamp((city[i]?.level||0)+(brush==='隆起'?1:-1),-8,8)
 }
 const g=model(v);s.add(g)
 if(i<0){city.push(v);units.push(g)}else{dropGroup(units[i]);city[i]=v;units[i]=g}
 }}
 function trace(e){
 let p=project(e);if(!p)return
 let x=Math.round(p.x/4)*4,z=Math.round(p.z/4)*4
 if(Math.abs(x)>edge||Math.abs(z)>edge)return
 if(!stroke.pos){stroke.pos=[x,z];paint(x,z,0);return}
 let [a,b]=stroke.pos
 if(a!==x&&brush==='公路'&&stroke.keys.size===1){stroke.keys.clear();paint(a,b,1)}
 while(a!==x){a+=Math.sign(x-a)*4;paint(a,b,1)}
 while(b!==z){b+=Math.sign(z-b)*4;paint(a,b,0)}
 stroke.pos=[x,z];rebuildLand();updateRoads(stroke.keys)
 }
 window.abortBrush=()=>{if(stroke){stroke=null;city=JSON.parse(past.pop());refresh()}}
 window.toolStart=(e,type)=>{
 if(running)return true
 if(type!=null){brush='';$('paint').textContent='画笔';return false}
 if(!brush)return false
 if(stroke)return true
 remember();stroke={id:e.pointerId,keys:new Set()};el.setPointerCapture(e.pointerId);trace(e);return true
 }
 el.onpointermove=e=>{if(stroke?.id===e.pointerId)trace(e)}
 el.onpointerup=el.onpointercancel=e=>{if(stroke?.id===e.pointerId){
 if(e.type==='pointercancel')return abortBrush()
 updateRoads(stroke.keys)
 stroke=null;commit();chime(380)}}
 let routes=new Map(),cleanupLife
 const run=add('runWorld','▶ 运行',()=>{
 running=!running;if(running){routes=roadRoutes();cleanupLife=prepareLife()}else cleanupLife?.();window.railPaths=routes;mark(-1);clockStart=performance.now()
 document.body.classList.toggle('live',running)
 run.textContent=running?'■ 停止':'▶ 运行'
 if(!running)units.forEach((g,i)=>{delete g.userData.repaired;delete g.userData.carried;locate(g,city[i]);moveParts(g,city[i].type,0,true);g.children.forEach(p=>{if(p.userData.savedLight){p.material.emissive.copy(p.userData.savedLight);delete p.userData.savedLight}})})
 })
 add('helpKid','？',guide)
 function animate(now){
 requestAnimationFrame(animate)
 if(!running||document.hidden)return
 let t=Math.max(0,now-clockStart)/1000;window.worldFrame?.(t);window.crowd62?.(t)
 units.forEach((g,i)=>{
 const v=city[i],type=v.type
 if(window.adventure?.controlled(i))return
 if(!v.locked&&!v.group&&g.children[0]?.userData.motion){
 const motion=g.children[0].userData.motion
 if(motion===1)g.position.y=altitude(v)+.105+Math.abs(Math.sin(t*3))*.9
 if(motion===2)g.rotation.y=v.q*Math.PI/2+t
 if(motion===3){g.position.x=v.x+Math.sin(t*.8)*3;g.position.y=altitude(v)+1.4+Math.sin(t*2)*.6}
 return
 }
 if(!v.locked)moveParts(g,type,t);if(['热气球','直升机','小狗'].includes(type)&&!v.locked&&!v.group)g.position.y=altitude(v)+.105+(type==='小狗'?.22:.65)*Math.abs(Math.sin(t*(type==='小狗'?5:1.3)));let d=type==='人'?1.7:type==='云'?3:type==='飞机'?9:['车',fireID,'宇宙车','船'].includes(type)?5:0
 if(runLife(g,v,i,t,routes.get(i)))return
 else if(d&&!v.locked&&!v.group){
 const a=g.rotation.y+(type===fireID?Math.PI/2:0),u=d*Math.sin(t*(type==='人'?.78:.49))
 g.position.x=bounded(v.x+Math.sin(a)*u);g.position.z=bounded(v.z+Math.cos(a)*u)
 if(type==='人'||type==='船')g.position.y=altitude(v)+.105+.15*Math.abs(Math.sin(t*(type==='人'?7:2)))
 }
 if(!v.locked&&(type===paperID||type==='医院'||type===fireID||typeof type==='number'))for(let p of g.children){
 const mat=p.material
 if(!mat.emissive||!mat.color||mat.color.b<.6&&mat.color.r<.8)continue
 if(!p.userData.savedLight)p.userData.savedLight=mat.emissive.clone()
 if(type===fireID)mat.emissive.copy(mat.color).multiplyScalar(.38*(1+Math.sin(t*10)))
 else mat.emissive.setRGB(.16,.09,.01).multiplyScalar(1+Math.sin(t*2))
 }
 })
 }
 requestAnimationFrame(animate)
 showSet()
}
function roadRoutes(){
 const paths=new Map(),roads=new Map()
 for(const v of city)if(roadKind(v.type)&&altitude(v)===0)roads.set([v.x,v.z].join(),v)
 city.forEach((v,i)=>{
 if(!['车',fireID,'火车','校车','公交车','救护车','警车','自行车','人','小狗'].includes(v.type)||altitude(v)>0||v.locked||v.group)return
 const start=roads.get([Math.round(v.x/4)*4,Math.round(v.z/4)*4].join())
 const allowed=v.type==='火车'?['铁路']:v.type==='自行车'?['骑行道','小路']:['小狗','人'].includes(v.type)?['小路','石板路','跑道']:['高速','公路']
 if(!start||!allowed.includes(roadKind(start.type)))return
 const chain=[start],seen=new Set(chain)
 function extend(left){
 while(true){
 const a=chain[left?0:chain.length-1]
 let found
 for(const [dx,dz] of [[0,4],[4,0],[0,-4],[-4,0]]){
 const next=roads.get([a.x+dx,a.z+dz].join())
 if(next&&roadKind(next.type)===roadKind(a.type)&&!seen.has(next)){found=next;break}
 }
 if(!found)break
 if(left)chain.unshift(found);else chain.push(found)
 seen.add(found)
 }}
 extend(false);extend(true)
 if(chain.length>1)paths.set(i,{chain,start:chain.indexOf(start)})
 })
 return paths
}
function drive(g,route,t,fire){
 const {chain,start}=route,n=chain.length-1
 const loop=n>2&&Math.abs(chain[0].x-chain[n].x)+Math.abs(chain[0].z-chain[n].z)===4;let phase=(start+t*.68)%(loop?n+1:2*n),back=!loop&&phase>=n,u=back?2*n-phase:phase
 const mid=Math.round(u)%chain.length,p=chain[mid]
 const prev=chain[(mid+n)%chain.length],next=chain[(mid+1)%chain.length]
 const f=u-Math.round(u)+.5
 let dx,dz
 if((loop||mid>0&&mid<n)&&prev.x!==next.x&&prev.z!==next.z){
 const a=Math.cos(f*Math.PI/2),b=Math.sin(f*Math.PI/2)
 for(let axis of ['x','z'])g.position[axis]=p[axis]+(prev[axis]-p[axis])*(1-b)*.5+(next[axis]-p[axis])*(1-a)*.5
 dx=(p.x-prev.x)*a+(next.x-p.x)*b;dz=(p.z-prev.z)*a+(next.z-p.z)*b
 }else{
 const j=Math.min(loop?n:n-1,Math.floor(u)),a=chain[j],b=chain[(j+1)%chain.length]
 dx=b.x-a.x;dz=b.z-a.z
 g.position.x=a.x+(u-j)*dx;g.position.z=a.z+(u-j)*dz
 }
 g.rotation.y=Math.atan2(dx,dz)+(back?Math.PI:0)-(fire?Math.PI/2:0)
}
function moveParts(g,type,t,reset=false){
 for(let p of g.children){
 const code=p.userData.behavior
 if(!code)continue
 const start=p.userData.original??={x:p.position.x,y:p.position.y,z:p.rotation.z,ry:p.rotation.y,light:p.material.emissive.getHex()}
 if(reset){p.position.x=start.x;p.position.y=start.y;p.rotation.z=start.z;p.rotation.y=start.ry;p.material.emissive.setHex(start.light);continue}
 if(code==='门')p.position.x=start.x*(1+1.65*(g.userData.openUntil>performance.now()?1:Math.max(0,Math.sin(t*1.2))))
 if(code==='窗')p.material.emissive.setRGB(.34,.2,.02).multiplyScalar(.5+.5*Math.sin(t*1.6+start.x))
 if(code==='灯'&&g.userData.repaired){p.material.emissive.setHex(0xffdd77);continue}
 if(code==='灯')p.material.emissive.copy(p.material.color).multiplyScalar(.6+.6*Math.sin(t*(type==='灯塔'?2:9)+start.x*4))
 if(code==='叶片')p.rotation.z=start.z+t*1.3
 if(code==='旋翼')p.rotation.y=t*17
 if(code==='水珠'){p.position.y=start.y+.78*Math.abs(Math.sin(t*2.8+start.x));p.position.x=start.x*(1+.5*Math.cos(t*2.8))}
 }
}

