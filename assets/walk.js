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
 if(e.code==='Space')adventure.hop();keys.add(e.code)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 function blocked(x,z){
 if(units.some((g,i)=>city[i].type==='自动门'&&!g.userData.open46&&Math.abs(x-g.position.x)<(city[i].q%2?.32:2)&&Math.abs(z-g.position.z)<(city[i].q%2?2:.32)))return true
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
 adventure.resetMotion()
 clear()
 if(!on){
 const pos=free(eye.position.x,eye.position.z)
 if(pos)eye.position.set(pos[0],height,pos[1])
 else on=true
 }
 flight=on;hud.classList.toggle('flying',on);fly.textContent=on?'落地':'飞行'
 }
 function spawn(){
 adventure.leaveHome();adventure.dismount()
 const x=clamp(focus.x+(online?adventure.who*2.3:0),-bound,bound),z=clamp(focus.z+Math.min(12,span*.2),-bound,bound)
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
 const solid=houses.includes(v.type)||v.type===paperID||typeof v.type==='number'&&(!v.role||v.role==='房屋')
 if(solid){const bounds=new T.Box3().setFromObject(units[i]);units[i].userData.entry=bounds;obstacles.push(bounds)}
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
 adventure.clearExplore();adventure.dismount();followSky(null);window.playerPosition=null;active=false;clear();document.body.classList.remove('walking');toggle.textContent='第一人称'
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
 if(eye.position.y>185||flight||!blocked(nx,pos.z))pos.x=nx
 if(eye.position.y>185||flight||!blocked(pos.x,nz))pos.z=nz
 }
 if(flight){
 const dy=[...lift.values()].reduce((a,b)=>a+b,0)+key('KeyE')-key('KeyQ')
 pos.y=clamp(pos.y+dy*dt*(fast?18:8),height,140)
 }
 eye.rotation.set(pitch,yaw,0,'YXZ')
 if(eye.aspect!==innerWidth/innerHeight){eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix()}
 window.playerPosition=eye.position;const camera=adventure.update(dt,x,z);followSky(camera);r.render(s,camera)
 map.drawImage(base,0,0);map.save();map.translate(110+pos.x*206/span,110+pos.z*206/span);map.rotate(-yaw)
 map.fillStyle='#d13224';map.strokeStyle='white';map.lineWidth=3;map.beginPath()
 map.moveTo(0,-15);map.lineTo(10,11);map.lineTo(0,7);map.lineTo(-10,11);map.closePath();map.fill();map.stroke();map.restore()
 return true
 }
function walkExtras(){
 let inside=null,third=false,pet=null,heldItem=null,hero=null
 const follow=eye.clone()
 function character(){
 if(hero)dropGroup(hero)
 hero=model({type:'人',x:0,z:0,q:0});s.add(hero)
 const [skin,shirt,hair]=JSON.parse(localStorage.hero23||'[0,0,0]')
 hero.children[0].material.color.setHex([0xeb603c,0x247ad6,0x60962e,0xe56bbe][shirt])
 for(let i of [1,4,6])hero.children[i].material.color.setHex([0xffcb91,0xbb7851,0x754030][skin])
 const hat=JSON.parse(localStorage.hero23||'[]')[3]
 if(hat){const color=hat===1?0xef9c52:0x429897
 mesh(new T.CylinderGeometry(.42,.48,.26,20),color,0,2.14,0,hero)
 mesh(new T.CylinderGeometry(.58,.58,.06,20),color,0,2,0,hero)}
 const cap=hero.children[2];cap.scale.y=[1,.65,1.32][hair];cap.material.color.setHex([0x492317,0x191731,0xf4b32e][hair])
 if(hair===2)mesh(new T.SphereGeometry(.22,10,8),0xf4b32e,0,2.18,-.14,hero)
 }
 function wardrobe(){
 shade.innerHTML='<section><h3>我的小人</h3></section>'
 const pane=shade.firstChild,style=JSON.parse(localStorage.hero23||'[0,0,0]')
 for(const [i,list] of [['浅肤色','小麦色','深肤色'],['橘红衣','海蓝衣','草绿衣','粉色衣'],['栗色短发','黑色平头','金色丸子头'],['不戴帽','橘子帽','薄荷帽']].entries()){
 const select=document.createElement('select');pane.append(select)
 list.forEach(name=>select.add(new Option(name)));select.selectedIndex=style[i]||0
 select.onchange=()=>style[i]=select.selectedIndex
 }
 button(pane,'穿好啦',()=>{localStorage.hero23=JSON.stringify(style);character();third=true;dismiss()})
 }
 function leaveHome(){
 if(!inside)return
 eye.position.copy(inside.back);dropGroup(inside.room);inside=null;resetMotion()
 }
 function home(){
 const room=new T.Group(),back=eye.position.clone()
 s.add(room);room.position.y=190
 const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,room)
 box(0,-.1,0,12,.2,12,0xe3b27c)
 box(0,3.5,-6,12,7,.16,0x83c5d7);box(0,3.5,6,12,7,.16,0xffe5b4)
 for(const x of [-6,6])box(x,3.5,0,.16,7,12,0xf2cf95)
 box(0,7,0,12,.2,12,0xffecc2)
 box(0,3.39,-4,12,.2,4,0x935a3a)
 for(let i=0;i<10;i++)box(-4,(i+1)*.175,3.7-i*.6,2,(i+1)*.35,.61,0xe28a47)
 const door=box(0,1.42,-5.75,1.8,2.84,.22,0xab513b)
 const win=box(3,1.9,-5.76,2,1.6,.17,0xb7efff)
 const lamp=box(0,3.1,0,1,.28,1,0xffe381)
 const light=new T.PointLight(0xffecc5,1.4,10);light.position.set(0,2.9,0);lamp.add(light)
 const lift=box(4,-.04,2,2.5,.12,2.5,0x2a9385)
 box(0,.49,0,2,.98,1.1,0x57b4b6);box(0,3.9,-4,3,.8,1.4,0xfb8783)
 const house=city[target],key=cityKey+'.room.'+[house.type,house.x,house.z].join()
 inside={room,back,door,win,lamp,light,lift,rise:0,goal:0,key,furniture:[],items:JSON.parse(localStorage[key]||'[]')}
 inside.items.forEach(draw78)
 setFlight(false);eye.position.set(0,190+height,4);yaw=0;pitch=-.12;third=false
 say('左边走楼梯 · 探索菜单可乘电梯、开灯和出门')
 }
 function draw78([name,x,y,z]){
 const parts=[],o=inside
 const B=(w,h,d,c,a,b)=>parts.push(mesh(new T.BoxGeometry(w,h,d),c,x,y+a,z+b,o.room))
 if(name==='床'){B(1.6,.5,2.6,0x8dbfcc,.25,0);B(1,.24,.65,0xfff7dc,.6,-.7)}
 if(name==='椅子'){B(.9,.55,.9,0xd79b68,.28,0);B(.9,.8,.1,0xb97d55,.8,-.4)}
 if(name==='书架'){B(1.8,2,.45,0xa9794f,1,0);for(let n=0;n<3;n++)B(1.6,.32,.16,[0x78abac,0xf0c95b,0xe49376][n],.4+n*.57,.28)}
 o.furniture.push(parts)
 }
 function furnish78(){
 const pane=roomPanel('布置房间')
 explain(pane,'面前放置一件家具，最多 32 件。')
 for(const name of ['床','椅子','书架'])button(pane,name,()=>{
 if(inside.items.length>=32)return
 const item=[name,clamp(eye.position.x-2*Math.sin(yaw),-4.5,4.5),eye.position.y>194?3.5:0,clamp(eye.position.z-2*Math.cos(yaw),-4.5,4.5)]
 inside.items.push(item);draw78(item);localStorage[inside.key]=JSON.stringify(inside.items);dismiss()
 })
 button(pane,'撤回一件',()=>{inside.items.pop();inside.furniture.pop()?.forEach(dispose);localStorage[inside.key]=JSON.stringify(inside.items);dismiss()})
 button(pane,'返回',dismiss)
 }
 function indoorFrame(dt){
 const p=eye.position,o=inside
 p.x=clamp(p.x,-5.6,5.6);p.z=clamp(p.z,-5.6,5.6)
 const lift=Math.abs(p.x-4)<1.3&&Math.abs(p.z-2)<1.3
 o.rise+=clamp(o.goal-o.rise,-dt*2,dt*2);o.lift.position.y=o.rise-.04
 const stair=p.x>=-5.2&&p.x<=-2.8
 let level=lift?o.rise:stair?clamp(Math.ceil((4-p.z)/.6)*.35,0,3.5):p.z<=-2&&p.y>194?3.5:0
 if(!lift&&!stair&&p.y>194&&p.z>-2&&o.rise>3)level=3.5
 p.y=190+height+level
 use.hidden=false;use.textContent='出门'
 return eye
 }
 function exploreMenu(){
 shade.innerHTML='<section id="explore23"><h3>自由探索</h3></section>'
 const pane=shade.firstChild
 function addAction(name,fn){button(pane,name,()=>{dismiss();fn()})}
 if(inside){
 const o=inside
 if(!online)addAction('布置家具',furnish78)
 addAction('楼梯口',()=>eye.position.set(-4,191.58,4))
 addAction(o.goal?'电梯下楼':'电梯上楼',()=>{eye.position.set(4,191.58+o.rise,2);o.goal=o.goal?0:3.5})
 addAction('开关灯',()=>{o.light.visible=!o.light.visible;o.lamp.material.emissive.setHex(o.light.visible?0xffc052:0)})
 addAction('开关门',()=>o.door.rotation.y=o.door.rotation.y?0:1.46)
 addAction('开关窗',()=>o.win.rotation.y=o.win.rotation.y?0:1.15)
 addAction('出门',leaveHome)
 }else if(riding<0&&passenger<0){
 addAction(third?'第一人称':'第三人称',()=>third=!third)
 addAction('装扮小人',wardrobe)
 addAction(pet?'送小狗回家':'小狗跟随',()=>{if(pet){dropGroup(pet);pet=null}else{pet=model({type:'小狗',x:0,z:0,q:0});pet.scale.setScalar(petSize47());s.add(pet);pet.position.copy(eye.position)}})
 addAction(heldItem?'放下':'拿起附近积木',()=>{
 if(heldItem){heldItem.position.y=Math.max(0,elevation(heldItem.position.x,heldItem.position.z))+.105;heldItem=null;return}
 const i=city.findIndex((v,i)=>isBrick(v.type)&&!v.locked&&!v.group&&units[i].position.distanceTo(eye.position)<4)
 if(i<0)return say('请靠近一块积木')
 heldItem=units[i];heldItem.userData.carried=true
 })
 if(pet){
 const key='pet47.'+(localStorage.child50||'main')
 const care=JSON.parse(localStorage[key]||'{"count":0}')
 for(const verb of ['喂小狗','陪它玩'])addAction(verb,()=>{
 if(care.last===verb)return say('换一种陪伴方式吧')
 care.last=verb;care.count++;localStorage[key]=JSON.stringify(care)
 pet.scale.setScalar(1+Math.min(.4,care.count*.04));chime(700);say('小狗很开心 · 亲密度 '+care.count)
 })
 }
 addAction('回家',spawn)
 }
 if(!inside){
 if(online&&riding>=0){
 addAction(coDrive?'自己控制速度':'乘客控制速度',()=>{coDrive=!coDrive;say(coDrive?'司机转向，乘客通过探索菜单控制速度':'恢复自己驾驶')})
 addAction('合作搬运',()=>startCargo74(riding))
 }
 if(passenger>=0)for(const [label,value] of [['前进',1],['刹车',0],['倒车',-1]])addAction(label,()=>{throttle=value})
 addAction('果蔬背包',market64);addAction('游戏玩法',gameMenu)
 addAction('发出警报',()=>{alarmUntil=performance.now()+30000;chime(880);say('警报已发出')})
 }
 addAction('继续',()=>{})
 }
 button(hud,'探索',exploreMenu,'exploreBtn23')
 function explorerCamera(dt){
 const p=eye.position
 if(!hero)character()
 hero.visible=third
 hero.position.copy(p);hero.position.y-=height;hero.rotation.y=yaw+Math.PI
 if(pet){
 pet.visible=true
 pet.position.lerp(new T.Vector3(p.x+1.2,p.y-height,p.z+1),Math.min(1,dt*5));pet.lookAt(p.x,pet.position.y,p.z)
 }
 if(heldItem)heldItem.position.copy(p).add(new T.Vector3(-Math.sin(yaw)*1.8,-.68,-Math.cos(yaw)*1.8))
 if(!third)return eye
 follow.aspect=eye.aspect;follow.updateProjectionMatrix()
 follow.position.copy(p).add(new T.Vector3(Math.sin(yaw)*4,1.55-pitch*3,Math.cos(yaw)*4));follow.lookAt(p);return follow
 }
 function clearExplore(){
 leaveHome()
 if(hero){dropGroup(hero);hero=null}
 if(pet){dropGroup(pet);pet=null}
 heldItem=null
 }
 const chase=eye.clone(),parked=new Set(),held=new Set(),avatars=new Map(),occupied=new Set()
 let riding=-1,heading=0,velocity=0,grounded=true,target=-1,routeTime=0,who=0,lastState='',trainRoute=null
 let jump=button(actions,'跳跃',hop,'jump20')
 const use=button(hud,'互动',interact,'use20')
 const special=button(actions,'鸣笛',()=>{chime(riding>=0&&city[riding].type==='火车'?185:335);setTimeout(()=>chime(470),180)},'honk20')
 const list=button(hud,'选车',vehicleMenu,'rideList')
 const spray=new T.Group();s.add(spray);spray.visible=false
 for(let j=0;j<26;j++)mesh(new T.SphereGeometry(.105,6,5),0x45c8ff,0,0,0,spray)
 let waterUntil=0
 button(actions,'喷水',()=>{waterUntil=performance.now()+2100;chime(840)},'spray20')
 const message=button(hud,'挥手',()=>emote(1),'wave20')
 let waved=0
 function bounce(){waved=performance.now()+1300}
 function hop(){
 if(!active||flight||riding>=0||!grounded)return
 grounded=false;velocity=6.6;chime(345)
 }
 function resetMotion(){velocity=0;grounded=true;seated=false}
 function floorAt(x,z,y){
 let ground=height+elevation(x,z)
 for(let i=0;i<city.length;i++){
 const v=city[i]
 if(!tiles.includes(v.type)||!altitude(v)&&v.type!=='桥梁')continue
 const half=2*(v.scale||1),level=altitude(v)+height+(v.type==='桥梁'?.3:0)
 if(Math.abs(x-v.x)<half&&Math.abs(z-v.z)<half&&level<=y+.35)ground=Math.max(ground,level)
 }
 return ground
 }
 function canDrive(i){const v=city[i];return v&&drivable.has(vehicle59(v))&&!v.locked&&!v.group&&!occupied.has(i)}
 function vehicleMenu(){
 if(inside)return say("先出门再选车")
 shade.innerHTML='<section id="rideChooser"><h3>选一辆车，直接出发</h3><article></article></section>'
 const a=shade.firstChild
 city.forEach((v,i)=>{if(canDrive(i))button(a.querySelector('article'),(v.type===fireID?'消防车':v.role||v.type)+' · '+(i+1),()=>{shade.replaceChildren();board(i)},'drive'+i)})
 if(!a.querySelector('article').children.length)a.querySelector('h3').textContent='请先在世界里放入可驾驶的车辆'
 button(a,'取消',()=>shade.replaceChildren())
 }
 function board(i){
 if(!canDrive(i))return
 leaveHome()
 const t=vehicle59(city[i]),g=units[i]
 if(t==='火车'){
 trainRoute=window.railPaths?.get(i)
 if(!trainRoute){say('请把火车放到至少两格相连的铁路上');return}
 const n=trainRoute.chain.length-1
 let min=Infinity
 for(let k=0;k<=n;k++){
 const pt=trainRoute.chain[k],dist=Math.hypot(pt.x-g.position.x,pt.z-g.position.z)
 if(dist<min){min=dist;routeTime=(k-trainRoute.start+2*n)/.68}
 }
 const first=trainRoute.chain[0],end=trainRoute.chain[n]
 if(n>2&&Math.hypot(first.x-end.x,first.z-end.z)===4)routeTime-=(2*n-(n+1))/.68
 }
 hud.classList.toggle('fire20',t===fireID);clear();riding=i;parked.delete(i);flight=false;resetMotion()
 heading=g.rotation.y+(t===fireID?Math.PI/2:0)
 yaw=heading+Math.PI;pitch=-.23
 hud.classList.add('driving');hud.classList.toggle('flying',['飞机','直升机'].includes(t))
 speed.textContent=fast?'慢速':'加速';use.textContent=t==='飞机'?'下飞机':'下车';use.hidden=false
 $('walkHint').textContent=t==='火车'?'推摇杆沿轨道行驶':'左边转向和前进 · 右边转动镜头'
 $('walkHint').style.visibility='visible';setTimeout(()=>$('walkHint').style.visibility='hidden',3200)
 }
 function dismount(){
 if(passenger>=0){
 passenger=driver=-1;hud.classList.remove('passenger22','driving');use.hidden=true
 eye.position.x=clamp(eye.position.x+2,-bound,bound);setFlight(eye.position.y>height+1)
 resetMotion();clear();return
 }
 if(riding<0)return
 coDrive=false
 let g=units[riding],plane=['飞机','直升机'].includes(vehicle59(city[riding]))
 const x=g.position.x+Math.cos(heading)*2.5,z=g.position.z-Math.sin(heading)*2.5
 parked.add(riding);riding=-1;spray.visible=false;waterUntil=0;hud.classList.remove('fire20');hud.classList.remove('driving');clear()
 eye.position.set(clamp(x,-bound,bound),Math.max(height,g.position.y+height),clamp(z,-bound,bound))
 setFlight(plane&&eye.position.y>height+1);speed.textContent=fast?'慢走':'快跑'
 pitch=-.1;resetMotion();use.hidden=true
 }
 function interact(){
 if(inside)return leaveHome()
 if(riding>=0||passenger>=0){dismount();return}
 if(target<0)return
 if(canDrive(target)){board(target);return}
 const t=city[target].type,g=units[target]
 if(!online&&g&&city[target].destination)return travel67(city[target]);
 if(t==='开关'){g.userData.life.on=!g.userData.life.on;g.children[1].material.emissive.setHex(g.userData.life.on?0x66ff55:0);chime();return}
 if(t==='菜园'&&ripe64(g)){harvest64(g);return}
 if(t==='菜园'){g.userData.life.water=performance.now();chime();say('浇好水啦，看看它怎样长大！');return}
 if(t==='路灯'||t==='红绿灯'){g.visible=!g.visible;chime(510)}
 else if(t==='人'||t==='小狗'){bounce();chime(760);g.rotation.y+=Math.PI}
 else if(t==='长椅'){eye.position.y=1.02;chime(420);seated=true}
 else if(t==='传送门')say("请先在单机工具箱连接世界")
 else{home();chime(620);g.children.filter(p=>p.userData.behavior==='门').forEach(p=>p.position.x=Math.sign(p.position.x)*1.1);g.userData.openUntil=performance.now()+3000;say('欢迎来到'+(t===paperID?'儿童医院':t))}
 }
 let seated=false
 function promptNearby(){
 target=-1;let best=4.5
 city.forEach((v,i)=>{
 if(v.role!=='房屋'&&!canDrive(i)&&!['四合院','传送门','开关','菜园','人','小狗','长椅','路灯','红绿灯',...houses,paperID].includes(v.type))return
 const p=units[i].position,d=units[i].userData.entry?.distanceToPoint(eye.position)??Math.hypot(p.x-eye.position.x,p.z-eye.position.z,p.y+1-eye.position.y)
 if(d<best){best=d;target=i}
 })
 use.hidden=target<0
 if(target>=0){
 const t=city[target].type
 use.textContent=t==='传送门'||!online&&city[target].destination?'前往世界':t==='开关'?'按开关':t==='菜园'?(ripe64(units[target])?'采摘':'浇水'):canDrive(target)?'驾驶'+(city[target].role||(t===fireID?'消防车':t)):t==='人'||t==='小狗'?'打招呼':t==='长椅'?'坐一下':t==='路灯'||t==='红绿灯'?'开关灯':'拜访'
 }
 }
 function update(dt,x,z){
 if(hero)hero.visible=false
 if(pet)pet.visible=false
 if(inside)return indoorFrame(dt)
 if(heldItem&&(riding>=0||passenger>=0))heldItem=null
 if(passenger>=0){
 const g=units[passenger]
 eye.position.copy(g.position);eye.position.y+=height
 chase.aspect=eye.aspect;chase.updateProjectionMatrix()
 chase.position.copy(eye.position).add(new T.Vector3(Math.sin(yaw)*6,2-pitch*4,Math.cos(yaw)*6))
 chase.lookAt(eye.position);return chase
 }
 if(riding<0){
 promptNearby()
 if(!flight){
 if(x||z||!grounded)seated=false
 if(!seated){
 velocity-=15*dt
 const floor=floorAt(eye.position.x,eye.position.z,eye.position.y)
 eye.position.y+=velocity*dt
 grounded=eye.position.y<=floor
 if(grounded){eye.position.y=floor;velocity=0}
 }
 }
 return explorerCamera(dt)
 }
 const g=units[riding],v=city[riding],plane=['飞机','直升机'].includes(vehicle59(v))
 if(coDrive){
 const mate=[...members.values()].find(m=>m.seat===riding)
 if(mate)z=-mate.gas
 }
 const dist=-z*dt*(fast?13:6)*(plane?1.5:1)
 if(v.type==='火车'){
 const n=trainRoute.chain.length-1,first=trainRoute.chain[0],end=trainRoute.chain[n]
 const period=n>2&&Math.hypot(first.x-end.x,first.z-end.z)===4?n+1:2*n
 routeTime=(routeTime+dist/2.72+period/.68)%(period/.68)
 drive(g,trainRoute,routeTime,false);heading=g.rotation.y
 }else{
 heading-=x*dt*1.85
 const X=clamp(g.position.x+Math.sin(heading)*dist,-bound,bound),Z=clamp(g.position.z+Math.cos(heading)*dist,-bound,bound)
 if(plane||!blocked(X,Z)){g.position.x=X;g.position.z=Z}
 g.rotation.y=heading-(v.type===fireID?Math.PI/2:0)
 if(plane)g.position.y=clamp(g.position.y+dt*9*([...lift.values()].reduce((a,b)=>a+b,0)+Number(keys.has('KeyE'))-Number(keys.has('KeyQ'))),.12,140)
 }
 spray.visible=v.type===fireID&&performance.now()<waterUntil
 if(spray.visible){
 spray.position.copy(g.position);spray.rotation.y=heading
 spray.children.forEach((p,i)=>{const f=(performance.now()*.0012+i/26)%1;p.position.set(.14*Math.sin(18*f+i),2.6+3.8*f-6.1*f*f,1+9*f)})
 }
 if(lookId==null){
 const delta=heading+Math.PI-yaw
 yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*6)
 }
 eye.position.copy(g.position);eye.position.y+=height
 const length=(plane?9:6.5)*Math.max(.75,v.scale||1)
 chase.aspect=eye.aspect;chase.updateProjectionMatrix()
 chase.position.copy(eye.position).add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.max(.12,-Math.sin(pitch)+.16),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(length))
 chase.lookAt(eye.position);return chase
 }
 function avatar(id){
 const group=model({type:'人',x:0,z:0,q:0})
 const color=[0xe74735,0x207cca,0x36ad65][id]
 group.children[0].material.color.setHex(color)
 mesh(new T.CylinderGeometry(.44,.45,.18,18),color,0,1.95,0,group)
 mesh(new T.ConeGeometry(.19,.3,6),color,0,2.49,0,group).rotation.z=Math.PI
 s.add(group);avatars.set(id,group);return group
 }
 function removePeers(){
 for(const g of avatars.values())dropGroup(g)
 avatars.clear();occupied.clear()
 }
 const names=['🐻 小熊','🐰 小兔','🐯 小虎','🐧 企鹅','🐼 熊猫','🐱 小猫','🦊 小狐','🐳 蓝鲸']
 const inks=['#c04033','#175bb9','#10734f'],emotes=['','👋','❤️','👏','😄','⭐']
 const members=new Map(),tags=new Map(),highlights=new Map()
 function clearHighlights(){
 for(const box of highlights.values()){s.remove(box);box.geometry.dispose();box.material.dispose()}
 highlights.clear()
 }
 function highlightSelections(){
 const active=new Set()
 if(!running&&reserved.size)city.forEach((v,i)=>{
 if(!reserved.has(v.uid))return
 const owner=[...members].find(([,m])=>m.ids.includes(v.uid))
 if(!owner)return
 active.add(v.uid)
 let box=highlights.get(v.uid)
 if(!box){
 box=new T.Box3Helper(new T.Box3(),inks[owner[0]])
 highlights.set(v.uid,box);s.add(box)
 }
 box.material.color.set(inks[owner[0]])
 box.box.setFromObject(units[i]).expandByScalar(.1)
 })
 for(const [uid,box] of highlights)if(!active.has(uid)){
 s.remove(box);box.geometry.dispose();box.material.dispose();highlights.delete(uid)
 }
 }
 let coDrive=false,throttle=0
 let passenger=-1,driver=-1,emotion=0,until=0
 const profile=()=>names[+localStorage.acornAvatar]?+localStorage.acornAvatar:who
 const label=(id,a)=>names[a]+' · '+(id?id+'号':'房主')
 window.isReserved=uid=>reserved.has(uid)
 window.clearTeam=()=>{relay.stop()
 for(const tag of tags.values())tag.remove()
 clearHighlights();tags.clear();members.clear();reserved.clear();removePeers()
 }
 function emote(i){emotion=i;until=performance.now()+3100;bounce();chime(500+i*65)}
 window.teamMenu=pane=>{
 if(!running&&!visiting)button(pane,'图案竞速',()=>relay.start(5))
 const prize=document.createElement('small');prize.textContent='家庭合作奖杯 × '+(localStorage.wins75||0);pane.append(prize)
 if(!running&&!visiting)button(pane,'双人导航',()=>relay.start(4),'nav73')
 if(!running&&online==='host')button(pane,'盲搭积木',()=>relay.start(2),'blindBtn43')
 if(!running&&online==='host')button(pane,'亲子调度',()=>relay.start(1),'dispatch42')
 const box=document.createElement('div');box.id='team22';pane.append(box)
 const pick=document.createElement('select');pick.id='avatar22'
 names.forEach((name,i)=>pick.add(new Option(name,String(i))))
 pick.selectedIndex=profile();pick.onchange=()=>localStorage.acornAvatar=pick.value
 box.append('我 ',pick)
 for(let i=1;i<emotes.length;i++)button(box,emotes[i],()=>{emote(i);dismiss()},'emo'+i)
 for(let [id,other] of members){
 const row=document.createElement('div');box.append(row)
 row.style.color=inks[id];row.textContent=label(id,other.face)
 button(row,'到身边',()=>{
 const v=members.get(id)
 if(!v)return roomDialog()
 if(game?.id===8)return say('捉迷藏时不能传送')
 if(!running){focus.set(...v.xyz);orbit();awake()}
 else if(v.pose){
 if(!active)enter()
 leaveHome();dismount();clear();resetMotion()
 const [x,y,z]=v.xyz
 eye.position.set(clamp(x+1.8,-bound,bound),Math.max(height,y),clamp(z,-bound,bound))
 setFlight(y>height+1)
 }else return say('伙伴还没进入第一人称')
 dismiss()
 },'goPeer'+id)
 if(other.car>=0)button(row,'一起乘坐',()=>{
 const v=members.get(id)
 if(!running||!v||v.car<0||!units[v.car])return roomDialog()
 if(!active)enter()
 leaveHome();dismount();clear();resetMotion();setFlight(false)
 throttle=0;driver=id;passenger=v.car;yaw=v.pose[3];pitch=-.25
 use.hidden=false;use.textContent='下车';hud.classList.add('driving','passenger22');dismiss()
 },'ridePeer'+id)
 }
 }
 function showTag(id,other,camera){
 let tag=tags.get(id)
 if(!tag){tag=document.createElement('span');tag.className='peer22';tag.style.background=inks[id];document.body.append(tag);tags.set(id,tag)}
 const p=new T.Vector3(...other.xyz)
 p.y+=running?1.6:1
 p.project(camera)
 tag.hidden=p.z>1||p.z< -1||Math.abs(p.x)>1||Math.abs(p.y)>1
 tag.style.left=Math.max(9,Math.min(91,(1+p.x)*50))+'%'
 tag.style.top=Math.max(16,Math.min(89,(1-p.y)*50))+'%'
 let text=label(id,other.face)
 if(!running&&other.ids.length){
 const obj=city.find(v=>v.uid===other.ids[0])
 text+=' ✎ '+(library.find(a=>a.id===obj?.type)?.name||(isBrick(obj?.type)?'积木':obj?.type||''))
 }
 if(other.seat>=0)text+=' · 乘客'
 tag.textContent=text+' '+(emotes[other.emoji]||'')
 }
 function sendPose(){
 const p=eye.position,g=units[riding]
 const pack=v=>v.map(x=>+x.toFixed(3)).join(',')
 const pose=active?pack([p.x,p.y,p.z,yaw,riding,g?.position.x||0,g?.position.y||0,g?.position.z||0,g?.rotation.y||0,performance.now()<waved?1:0]):'-'
 const selection=running||visiting&&viewOnly?[]:currentSet().map(i=>city[i]?.uid).filter(Boolean).slice(0,120)
 const center=active?p:units[selected]?.position||focus
 const row=pose+'|'+pack([profile(),performance.now()<until?emotion:0,passenger,center.x,center.y,center.z,game?.id||0,gameResult,relay.round,relay.answer,passenger>=0?throttle:0])+'|'+selection.join('.')
 const [live,slot,...others]=roomCall('pose '+row).split(' ')
 if(slot==null)return
 who=Number(slot)
 if(visiting&&running!==(live==='1')){
 if(action||sent||busyTouch&&!running)return
 shade.replaceChildren();$('runWorld').click()
 }
 const seen=new Set();occupied.clear();members.clear();reserved.clear()
 for(let pair of others){
 const [n,values]=pair.split(':'),id=Number(n)
 if(id===who||!inks[id]||!values||values==='-')continue
 const [body,meta,claims='']=values.split('|')
 const fields=meta?.split(',').map(Number)
 if(![8,10,11].includes(fields?.length)||!fields.every(Number.isFinite))continue
 const [face,emoji,seat,x,y,z,mode,result]=fields,xyz=[x,y,z]
 const other={gas:Math.sign(fields[10]||0),round:fields[8]||0,answer:fields[9]||0,game:mode,result,face:names[face]?face:id,emoji,seat,xyz,ids:claims.split('.').filter(Boolean),car:-1}
 members.set(id,other)
 if(!running){
 other.ids.forEach(uid=>reserved.add(uid))
 showTag(id,other,cam);continue
 }
 const v=body.split(',').map(Number)
 if(v.length!==10||!v.every(Number.isFinite))continue
 const [X,Y,Z,dir,i,gx,gy,gz,rot,wave]=v
 other.pose=v;seen.add(id)
 const obj=avatars.get(id)||avatar(id)
 obj.visible=i<0&&seat<0;obj.position.set(X,Y-height+(wave?.32:0),Z)
 obj.rotation.y=dir+Math.PI;obj.scale.setScalar(wave?1.24:1)
 if(i>=0&&units[i]&&drivable.has(vehicle59(city[i]))){
 if(i===riding&&id>who)continue
 if(i===riding){dismount();say('这辆车已有驾驶员')}
 if(!occupied.has(i)){
 other.car=i;occupied.add(i);units[i].position.set(gx,gy,gz);units[i].rotation.y=rot;parked.add(i)
 }
 }
 if(seat>=0)other.xyz[1]+=id*.65+.7
 if(game?.id===8){if(tags.has(id))tags.get(id).hidden=true;continue}
 showTag(id,other,active?(riding>=0||passenger>=0?chase:eye):cam)
 }
 relay.sync(members)
 highlightSelections()
 if(visiting&&running&&members.has(0)){
 const mode=members.get(0).game
 if([3,8].includes(mode)&&game?.id!==mode&&city.length===baseState.length)startGame(mode,true)
 if(game?.remote&&game.id!==mode)endGame()
 }
 if(!running&&selection.some(uid=>reserved.has(uid))){
 if(action)finish({pointerId:action.id,type:'pointercancel'})
 mark(-1);say('伙伴正在操作，稍后再试')
 }
 if(passenger>=0&&members.get(driver)?.car!==passenger)dismount()
 for(const [id,tag] of tags)if(!members.has(id)||running&&!seen.has(id)){tag.remove();tags.delete(id)}
 for(let [id,g] of avatars)if(!seen.has(id)){dropGroup(g);avatars.delete(id)}
 }
 setInterval(()=>{if(online)sendPose()},130)
 $('runWorld').addEventListener('click',()=>{
 if(online==='host')roomCall('explore '+Number(running))
 if(running&&online&&!active)enter()
 if(!running){
 if($('rideChooser'))shade.replaceChildren()
 removePeers();parked.clear()
 units.forEach(g=>{g.visible=true;g.userData.openUntil=0})
 }
 })
 return {clearExplore,leaveHome,update,hop,board,resetMotion,dismount,removePeers,controlled:i=>i===riding||parked.has(i)||occupied.has(i),get spraying(){return spray.visible},get vehicle(){return riding},get who(){return who},get passenger(){return passenger},members}
}

 window.adventure=walkExtras()
 const prior=window.previewFrame
 window.previewFrame=()=>render()||prior()
}


function petSize47(){return 1+Math.min(.4,JSON.parse(localStorage['pet47.'+(localStorage.child50||'main')]||'{"count":0}').count*.04)}

function vehicle59(v){return v?.role==='汽车'?'车':v?.role||v?.type}
