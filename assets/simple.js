function settingsPanel(){
 shade.innerHTML='<section><h3>设置</h3></section>'
 const pane=shade.firstChild
 if(!visiting&&!online)button(pane,'家长中心',family.parents,'parents49')
 if(!visiting&&!online)button(pane,'本机备份',backups,'backupBtn')
 button(pane,sound?'关闭音效':'开启音效',()=>{sound=!sound;localStorage.music=sound?'on':'off';settingsPanel()})
 button(pane,'操作帮助',guide)
 button(pane,'完成',()=>shade.replaceChildren())
}
function pickType(type){
 shade.replaceChildren();mark(-1)
 if($('paint').textContent.startsWith('结束'))$('paint').click()
 choice=type;focus.y=altitude({type});orbit()
 say('点一下放置 · 双指移动地图')
}
function libraryDrag(btn,type){
 let start=null,dragging=false
 btn.onpointerdown=e=>{
 if(start)return
 start={x:e.clientX,y:e.clientY,id:e.pointerId};dragging=false
 btn.setPointerCapture(e.pointerId)
 }
 btn.onpointermove=e=>{
 if(start?.id!==e.pointerId)return
 if(!dragging&&Math.hypot(start.x-e.clientX,start.y-e.clientY)>15){
 if($('paint').textContent.startsWith('结束'))$('paint').click()
 mark(-1);choice=null;dragging=true;shade.style.opacity='0'
 focus.y=altitude({type});orbit()
 const v={type,x:0,z:0,q:0},g=model(v)
 s.add(g);action={id:e.pointerId,x:start.x,y:start.y,i:-1,v,g,offset:new T.Vector3(),moved:true}
 }
 if(dragging&&action)point(e)
 }
 btn.onpointerup=btn.onpointercancel=e=>{
 if(start?.id!==e.pointerId)return
 start=null
 if(!dragging)return
 shade.style.opacity='';btn.onclick=null
 if(action)finish(e)
 shade.replaceChildren()
 }
}
function snapBrick(e,a){
 const v=a.v,t=brickIndex(v.type),[w,h,d]=size(t,v.q),scale=v.scale||1
 const snap=(value,n)=>Math.round(value-(n-1)/2)+(n-1)/2
 s.updateMatrixWorld()
 const hit=ray.intersectObjects(units.filter(g=>g!==a.g),true)[0]
 const idx=hit?units.indexOf(hit.object.parent):-1
 if(hit&&idx>=0){
 const base=city[idx]
 v.x=snap(hit.point.x,w);v.z=snap(hit.point.z,d)
 if(t===1&&base.type===v.type&&base.q%2===v.q%2&&scale===1){
 const axis=v.q%2?'z':'x',other=axis==='x'?'z':'x'
 v[axis]=base[axis]+T.MathUtils.clamp(Math.round((hit.point[axis]-base[axis])/.6),-2,2);v[other]=base[other]
 }
 }else{v.x=snap(v.x,w);v.z=snap(v.z,d)}
 // Align centres and faces in world units even when the support is scaled.
 const raw=hit?hit.point:{x:v.x,z:v.z}
 for(const [axis,n] of [['x',w],['z',d]]){
 let best=.34
 for(let i=0;i<city.length;i++){
 const b=city[i]
 if(i===a.i||!isBrick(b.type)||Math.hypot(v.x-b.x,v.z-b.z)>Math.max(w,d)*scale+8)continue
 const extent=size(brickIndex(b.type),b.q)[axis==='x'?0:2]*(b.scale||1)
 for(const offset of [0,(extent-n*scale)/2,(extent+n*scale)/2])for(const sign of [1,-1]){
 const target=b[axis]+offset*sign,distance=Math.abs(raw[axis]-target)
 if(distance<best){best=distance;v[axis]=target}
 }
 }
 }
 let top=Math.max(0,elevation(v.x,v.z))
 v.x=T.MathUtils.clamp(v.x,-edge,edge);v.z=T.MathUtils.clamp(v.z,-edge,edge)
 city.forEach((b,i)=>{
 if(a.i===i)return
 if(isBrick(b.type)){
 const u=brickIndex(b.type),[W,H,D]=size(u,b.q),f=b.scale||1
 if(Math.abs(v.x-b.x)<(w*scale+W*f)/2-.001&&Math.abs(v.z-b.z)<(d*scale+D*f)/2-.001)
 top=Math.max(top,scale===1&&f===1?contact(t,v.q,v.x,v.z,u,b.q,b.x,b.z,altitude(b)):altitude(b)+H*f)
 }else if(i===idx)top=Math.max(top,new T.Box3().setFromObject(units[i]).max.y-.105)
 })
 a.snapped=true;a.tooHigh=top>128;v.h=Math.min(128,Math.max(0,top))
}
function dayCycle(t){
 const hour=(8+t/30)%24
 sun.position.set(Math.cos(hour*Math.PI/12)*12,6+Math.max(0,-Math.cos(hour*Math.PI/12))*12,9)
 const light=T.MathUtils.smoothstep(Math.sin((hour-6)*Math.PI/12),-.21,.23)
 const dusk=1-Math.abs(2*light-1)
 s.background.setHex(0x172856).lerp(new T.Color(0xb5e7ff),light).lerp(new T.Color(0xffac76),dusk*.7)
 sun.intensity=.13+.45*light
 sun.color.setHex(0xffeed7).lerp(new T.Color(0xff9b55),dusk)
 s.children.filter(n=>n.isHemisphereLight).forEach(n=>n.intensity=.31+.36*light)
 setWorldSky(1-light)
 const out=$('time21')
 out.textContent=(light>.5?'☀ ':'☾ ')+String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour*60)%60).padStart(2,'0')
}
function physics21(){
 const sim=new C.World(),moving=[]
 sim.gravity.y=-10;sim.allowSleep=true;sim.solver.iterations=12
 sim.broadphase=new C.SAPBroadphase(sim)
 const ground=new C.Body({mass:0})
 ground.addShape(new C.Box(new C.Vec3(span/2,.5,span/2)));ground.position.y=-.395;sim.addBody(ground)
 city.forEach((v,i)=>{
 const g=units[i]
 if(!isBrick(v.type)){
 if(!tiles.includes(v.type)&&!houses.includes(v.type)&&v.type!==paperID&&typeof v.type!=='number')return
 const bounds=new T.Box3().setFromObject(g),sz=bounds.getSize(new T.Vector3()).multiplyScalar(.5)
 const b=new C.Body({mass:0});b.addShape(new C.Box(new C.Vec3(sz.x,sz.y,sz.z)));b.position.copy(bounds.getCenter(new T.Vector3()));sim.addBody(b);return
 }
 const t=brickIndex(v.type),[w,h,d]=dims[t],f=v.scale||1
 const body=new C.Body({mass:v.locked||v.group?0:w*h*d*f*f*f})
 if(designs[t-7]?.kind==='球体')body.addShape(new C.Sphere(.995*f))
 else if(t>=7)for(let [x,z,y,H] of solidCells(t,0))body.addShape(new C.Box(new C.Vec3(.5*f,H*f/2,.5*f)),new C.Vec3(x*f,(y+(H-h)/2)*f,z*f))
 else body.addShape(new C.Box(new C.Vec3(w*f/2,h*f/2,d*f/2)))
 body.position.copy(g.position);body.position.y+=h*f/2;body.quaternion.copy(g.quaternion)
 sim.addBody(body);if(body.mass)moving.push([body,g,new T.Vector3(0,h*f/2,0)])
 })
 let last=performance.now()
 return ()=>{
 const now=performance.now();if(!moving.length)return
 sim.step(1/60,Math.min(.08,(now-last)/1000),5);last=now
 for(let [b,g,o] of moving){
 if(g.userData.carried)continue
 g.quaternion.copy(b.quaternion);g.position.copy(b.position).sub(o.clone().applyQuaternion(g.quaternion))
 }
 }
}
function worldUI(){
 const tool=$('toolRow'),panel=$('heightBox'),run=$('runWorld')
 const history=[]
 window.forgetRedo=()=>history.length=0
 $('realmBtn').textContent='‹ 返回'
 $('revert').onclick=()=>{if(past.length){history.push(JSON.stringify(city));city=JSON.parse(past.pop());refresh()}}
 const redo=button(bar,'↷ 重做',()=>{if(history.length){past.push(JSON.stringify(city));city=JSON.parse(history.pop());refresh()}},'redo')
 const menu=button(bar,'☰ 菜单',()=>{
 shade.innerHTML='<section><h3>世界菜单</h3></section>'
 const p=shade.firstChild
 function row(label,fn){button(p,label,()=>{shade.replaceChildren();fn()})}
 row('玩法',gameMenu);row('科学实验室',lab68);row('视角',views);row('天气',weatherMenu);row('四季',seasonMenu)
 if(!visiting||!viewOnly)row('框选',boxSelect)
 if(!online){row('双人比赛',()=>$('raceOpen').click());row('清空世界',()=>clearBtn.click())}
 if($('roomBtn'))row(online?'共建房间':'三人共建',roomDialog)
 row(localStorage.kids54?'切到高级模式':'切到儿童模式',toggle54)
 row(localStorage.free55?'开启吸附':'自由摆放',()=>{if(localStorage.free55)delete localStorage.free55;else localStorage.free55='1'})
 if(window.cut57!=null)row('恢复全部楼层',()=>filter57(null))
 row('🐿 果果建议',guide72);if(!online)row('历史与恢复',restore80);row('设置',settingsPanel);row('关闭',()=>{})
 },'menu21')
 function views(){
 shade.innerHTML='<section><h3>视角</h3></section>'
 const p=shade.firstChild
 for(let [label,elevation] of [['俯视',1.565],['平视',.2],['斜视',.82]])button(p,label,()=>{tilt=elevation;orbit();shade.replaceChildren()})
 button(p,'复位',()=>{view.click();shade.replaceChildren()})
 button(p,'返回',()=>shade.replaceChildren())
 }
 const bin=document.createElement('div');bin.hidden=true;document.body.append(bin)
 bin.append($('helpKid'),$('raceOpen'),clearBtn,view)
 if($('roomBtn'))bin.append($('roomBtn'))
 side.hidden=true
 tray.append($('paint'))
 panel.prepend($('spin'),button(panel,'复制',()=>{$('editSet').click();$('copySet')?.click()},'copy21'))
 panel.append($('removeBtn'))
 const dock=document.createElement('div');dock.id='selection21';document.body.append(dock);dock.append(panel)
 function layout(){
 if(running)tool.prepend(run)
 else bar.insertBefore(run,menu)
 }
 const clock=document.createElement('span');clock.id='time21';tool.append(clock)
 let simulate
 run.addEventListener('click',()=>{
 layout();choice=null
 if($('paint').textContent.startsWith('结束'))$('paint').click()
 if(!running||game?.id===5)endGame()
 if(running){filter57(null);simulate=physics21();dayCycle(0)}
 else{simulate=null;dayCycle(0)}
 })
 window.worldFrame=t=>{dayCycle(t);simulate?.()}
 layout()
 if(online&&$('roomBtn'))tool.append($('roomBtn'))
 const observer=new MutationObserver(()=>{
 if(!$('roomBtn'))return
 if(online&&$('roomBtn').parentElement!==tool)tool.append($('roomBtn'))
 if(!online&&$('roomBtn').parentElement===tool)bin.append($('roomBtn'))
 })
 observer.observe(document.body,{attributes:true,attributeFilter:['class']})
 installAxes()
 gestures()
}
function installAxes(){
 const group=document.createElement('div');group.id='gizmo';document.body.append(group)
 const arrows=[]
 for(const [key,name,dir] of [['x','X',[1,0,0]],['h','Y',[0,1,0]],['z','Z',[0,0,1]]]){
 const b=button(group,name,null,'axis'+key);b.setAttribute('aria-label','拖动 '+name+' 轴')
 let axis=null
 b.onpointerdown=e=>{
 if(selected<0)return
 const unit=b.vector
 axis={id:e.pointerId,x:e.clientX,y:e.clientY,unit,last:0}
 b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{
 if(axis?.id!==e.pointerId)return
 const n=Math.round(((e.clientX-axis.x)*axis.unit.x+(e.clientY-axis.y)*axis.unit.y)*4/axis.unit.pixels)/4
 if(n===axis.last)return
 axisMove(key,n-axis.last,!axis.recorded);axis.last=n;axis.recorded=true
 }
 b.onpointerup=b.onpointercancel=()=>axis=null
 arrows.push([b,new T.Vector3(...dir)])
 }
 function update(){
 requestAnimationFrame(update)
 group.hidden=selected<0||running||!!$('race')||!!action||document.hidden
 if(group.hidden)return
 const origin=new T.Box3().setFromObject(units[selected]).getCenter(new T.Vector3())
 const toScreen=p=>{p.project(cam);return new T.Vector2((p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2)}
 const a=toScreen(origin.clone())
 for(const [i,[b,d]] of arrows.entries()){
 const delta=toScreen(origin.clone().add(d)).sub(a)
 if(delta.length()<2)delta.set(i===1?0:1,i===1?-1:0)
 const pixels=Math.max(10,delta.length());delta.normalize()
 b.vector={x:delta.x,y:delta.y,pixels}
 const len=Math.min(78,innerHeight*.16)
 b.style.left=(a.x+len*delta.x)+'px';b.style.top=(a.y+len*delta.y)+'px'
 b.style.setProperty('--dir',Math.atan2(delta.y,delta.x)+'rad')
 b.style.setProperty('--reach',len+'px')
 }
 }
 update()
}
function gestures(){
 const fingers=new Map()
 let pinch=null,last=null,hold=null
 const original=el.onpointerdown
 const metrics=()=>{
 let [a,b]=[...fingers.values()]
 return {clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2,d:Math.max(5,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 }
 el.onpointerdown=e=>{
 if(running)return
 fingers.set(e.pointerId,e);el.setPointerCapture(e.pointerId)
 clearTimeout(hold)
 if(fingers.size>=2){
 if(action)finish({pointerId:action.id,type:'pointercancel'})
 window.abortBrush?.()
 const p=metrics();pinch={zoom,d:p.d,anchor:project(p),focus:focus.clone()};last=null;return
 }
 original(e)
 if(!action||action.i<0)return
 const a=action
 if(last&&last.i===a.i&&performance.now()-last.time<340&&Math.hypot(last.x-e.clientX,last.y-e.clientY)<28){
 action=null;last=null
 const box=new T.Box3().setFromObject(units[a.i]);box.getCenter(focus)
 zoom=T.MathUtils.clamp(14/Math.max(3,box.getSize(new T.Vector3()).length()*.8),.065,5);orbit();return
 }
 hold=setTimeout(()=>{if(action===a&&!a.moved){action=null;last=null;$('editSet').click()}},530)
 }
 el.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return
 fingers.set(e.pointerId,e)
 if(!pinch||fingers.size<2)return
 const p=metrics();zoom=T.MathUtils.clamp(pinch.zoom*p.d/pinch.d,.065,5)
 focus.copy(pinch.focus);orbit()
 const delta=pinch.anchor.clone().sub(project(p))
 focus.x=T.MathUtils.clamp(focus.x+delta.x,-edge,edge);focus.z=T.MathUtils.clamp(focus.z+delta.z,-edge,edge)
 orbit()
 },true)
 function end(e){
 if(!fingers.delete(e.pointerId))return
 clearTimeout(hold)
 if(!pinch&&action?.i>=0&&!action.moved)last={i:action.i,time:performance.now(),x:e.clientX,y:e.clientY}
 if(!fingers.size)pinch=null
 }
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)
 el.addEventListener('wheel',e=>{if(!running){zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.065,5);orbit()}})
}
if(town){worldUI();weather(localStorage[cityKey+'.weather'])}

function toggle54(){
 if(localStorage.kids54)delete localStorage.kids54;else localStorage.kids54='1'
 document.body.classList.toggle('kids54',!!localStorage.kids54)
 say(localStorage.kids54?'儿童模式 · 拖动积木自动搭高':'高级模式 · 使用三轴精细调整')
}
if(town&&localStorage.kids54)document.body.classList.add('kids54')
