// The visitor owns a perspective camera. The editor camera and model data stay untouched.
if(town)installWalk()
function installWalk(){
 const eye=new T.PerspectiveCamera(66,innerWidth/innerHeight,.055,500)
 eye.rotation.order='YXZ'
 const height=1.58,bound=span/2-.32,clamp=T.MathUtils.clamp
 let active=false,yaw=0,pitch=-.09,flight=false,fast=false,previous=0,obstacles=[],gridState=[],oldFog
 const keys=new Set(),lift=new Map(),stick=new T.Vector2()
 let moveId=null,lookId=null,lastX=0,lastY=0
 const hud=document.createElement('div')
 hud.id='walkHud'
 hud.innerHTML='<div id="walkLook"></div><div id="stickPad"><div id="stickKnob"></div></div><div id="walkHint">左手移动 · 右手转头</div><div id="walkActions"></div><canvas id="walkMap" width="220" height="220"></canvas>'
 document.body.append(hud)
 const toggle=button($('toolRow'),'第一人称',()=>active?exit():enter(),'walkBtn')
 const pad=$('stickPad'),look=$('walkLook'),knob=$('stickKnob'),actions=$('walkActions')
 const map=$('walkMap').getContext('2d'),base=document.createElement('canvas')
 base.width=base.height=220
 function resetStick(){
 moveId=null;stick.set(0,0);knob.style.transform=''
 }
 function clear(){
 resetStick();lookId=null;keys.clear();lift.clear()
 }
 function joy(e){
 const box=pad.getBoundingClientRect(),r=box.width*.34
 stick.set((e.clientX-box.left-box.width/2)/r,(e.clientY-box.top-box.height/2)/r).clampLength(0,1)
 knob.style.transform='translate('+stick.x*r+'px,'+stick.y*r+'px)'
 }
 pad.onpointerdown=e=>{if(moveId!=null)return;moveId=e.pointerId;pad.setPointerCapture(moveId);joy(e)}
 pad.onpointermove=e=>{if(moveId===e.pointerId)joy(e)}
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(moveId===e.pointerId)resetStick()}
 look.onpointerdown=e=>{if(lookId!=null)return;lookId=e.pointerId;look.setPointerCapture(lookId);lastX=e.clientX;lastY=e.clientY}
 look.onpointermove=e=>{
 if(lookId!==e.pointerId)return
 yaw-=(e.clientX-lastX)*5/innerWidth
 pitch=clamp(pitch-(e.clientY-lastY)*2.35/innerHeight,-1.5,1.5)
 lastX=e.clientX;lastY=e.clientY
 }
 look.onlostpointercapture=look.onpointercancel=look.onpointerup=e=>{if(e.pointerId===lookId)lookId=null}
 const speed=button(actions,'快跑',()=>{fast=!fast;speed.classList.toggle('on',fast);speed.textContent=fast?'慢走':'快跑'},'walkSpeed')
 const fly=button(actions,'飞行',()=>setFlight(!flight),'walkFly')
 for(const dir of [1,-1]){
 const b=button(actions,dir>0?'升高':'降低',null,dir>0?'walkUp':'walkDown')
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);lift.set(e.pointerId,dir)}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>lift.delete(e.pointerId)
 }
 button(actions,'回起点',spawn,'walkHome')
 window.addEventListener('blur',clear)
 document.addEventListener('visibilitychange',()=>{clear();previous=performance.now()})
 window.addEventListener('keydown',e=>{
 if(!active)return
 if(e.code==='Escape'){exit();return}
 keys.add(e.code)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 function blocked(x,z){
 return obstacles.some(b=>x>b.min.x-.25&&x<b.max.x+.25&&z>b.min.z-.25&&z<b.max.z+.25)
 }
 function free(x,z){
 for(let r=0;r<=span;r++){
 for(let j=0;j<Math.max(1,8*r);j++){
 let a=j*2*Math.PI/(8*r||1),X=clamp(x+r*Math.sin(a),-bound,bound),Z=clamp(z+r*Math.cos(a),-bound,bound)
 if(!blocked(X,Z))return [X,Z]
 }}
 }
 function setFlight(on){
 clear()
 if(!on){
 const pos=free(eye.position.x,eye.position.z)
 if(pos)eye.position.set(pos[0],height,pos[1])
 else on=true
 }
 flight=on;hud.classList.toggle('flying',on);fly.textContent=on?'落地':'飞行'
 }
 function spawn(){
 const x=clamp(focus.x,-bound,bound),z=clamp(focus.z+Math.min(12,span*.2),-bound,bound)
 const safe=(X,Z)=>!blocked(X,Z)&&!city.some(v=>altitude(v)<height&&Math.abs(v.x-X)<2.25&&Math.abs(v.z-Z)<2.25&&(roadKind(v.type)||v.type==='水'||!tiles.includes(v.type)))
let start=[x,z]
outer:for(const dz of [0,3,-3,6,-6])for(const dx of [0,3,-3,5,-5,8,-8]){
 const X=clamp(x+dx,-bound,bound),Z=clamp(z+dz,-bound,bound)
 if(safe(X,Z)){start=[X,Z];break outer}
}
eye.position.set(start[0],height,start[1]);setFlight(false)
 if(flight)eye.position.y=12
 yaw=Math.atan2(eye.position.x-focus.x,eye.position.z-focus.z);pitch=-.09
 }
 function enter(){
 if(!running)return
 active=true;previous=performance.now()
 document.body.classList.add('walking');toggle.textContent='返回全景'
 oldFog=s.fog;gridState=s.children.filter(p=>p.type==='GridHelper'||p instanceof T.GridHelper).map(p=>[p,p.visible])
 gridState.forEach(([p])=>p.visible=false)
 obstacles=[]
 const ctx=base.getContext('2d'),ratio=206/span
 ctx.fillStyle='#91ce89';ctx.fillRect(0,0,220,220)
 for(let i=0;i<city.length;i++){
 const v=city[i]
 if(altitude(v)>height)continue
 const solid=houses.includes(v.type)||v.type===paperID||typeof v.type==='number'
 if(solid)obstacles.push(new T.Box3().setFromObject(units[i]))
 ctx.fillStyle=solid?'#f6a76f':v.type==='水'?'#44a5ec':roadKind(v.type)?'#fef8dc':'#549967'
 const w=Math.max(3,ratio*(solid?4:tiles.includes(v.type)?4:1))
 ctx.fillRect(110+v.x*ratio-w/2,110+v.z*ratio-w/2,w,w)
 }
 spawn()
 $('walkHint').style.visibility='visible'
 setTimeout(()=>$('walkHint').style.visibility='hidden',4300)
 }
 function exit(){
 if(!active)return
 active=false;clear();document.body.classList.remove('walking');toggle.textContent='第一人称'
 gridState.forEach(([p,visible])=>p.visible=visible);s.fog=oldFog;awake()
 }
 $('runWorld').addEventListener('click',()=>{if(!running)exit()})
 function render(){
 if(!active)return false
 const now=performance.now(),dt=clamp((now-previous)/1000,0,.085);previous=now
 const key=k=>keys.has(k)?1:0
 const x=stick.x+key('KeyD')-key('KeyA'),z=stick.y+key('KeyS')-key('KeyW')
 const step=(fast?10:4)*dt/Math.max(1,Math.hypot(x,z))
 yaw+=dt*1.9*(key('ArrowLeft')-key('ArrowRight'))
 pitch=clamp(pitch+dt*1.5*(key('ArrowUp')-key('ArrowDown')),-1.5,1.5)
 const pos=eye.position,dx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*step,dz=(Math.cos(yaw)*z-Math.sin(yaw)*x)*step
 const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.18)||1
 for(let i=0;i<n;i++){
 const nx=clamp(pos.x+dx/n,-bound,bound),nz=clamp(pos.z+dz/n,-bound,bound)
 if(flight||!blocked(nx,pos.z))pos.x=nx
 if(flight||!blocked(pos.x,nz))pos.z=nz
 }
 if(flight){
 const dy=[...lift.values()].reduce((a,b)=>a+b,0)+key('KeyE')-key('KeyQ')
 pos.y=clamp(pos.y+dy*dt*(fast?18:8),height,140)
 }
 eye.rotation.set(pitch,yaw,0,'YXZ')
 if(eye.aspect!==innerWidth/innerHeight){eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix()}
 r.render(s,eye)
 map.drawImage(base,0,0);map.save();map.translate(110+pos.x*206/span,110+pos.z*206/span);map.rotate(-yaw)
 map.fillStyle='#d13224';map.strokeStyle='white';map.lineWidth=3;map.beginPath()
 map.moveTo(0,-15);map.lineTo(10,11);map.lineTo(0,7);map.lineTo(-10,11);map.closePath();map.fill();map.stroke();map.restore()
 return true
 }
 const prior=window.previewFrame
 window.previewFrame=()=>render()||prior()
}

