
const T=THREE,C=CANNON,s=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,180),r=new T.WebGLRenderer({antialias:true}),el=r.domElement
document.body.append(el);r.setPixelRatio(Math.min(devicePixelRatio,1.7));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xffeed7,.58);sun.position.set(-7,17,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,far:60});sun.shadow.normalBias=.025
s.add(sun,new T.HemisphereLight(0xfffaff,0xffdfbb,.67))
function texture(felt){
let a=document.createElement('canvas');a.width=a.height=256;let g=a.getContext('2d')
g.fillStyle='#fff';g.fillRect(0,0,256,256)
for(let i=0;i<(felt?30000:180);i++){g.beginPath();let y=Math.random()*256,x=Math.random()*256;g.strokeStyle='rgba(87,48,24,'+Math.random()*(felt?.35:.17)+')';g.lineWidth=Math.random()*2
if(felt){g.moveTo(x,y);g.lineTo(x+Math.random()*6-3,y+Math.random()*6-3)}
else{g.moveTo(0,y);g.bezierCurveTo(90,y+11,130,y-13,256,y)}
g.stroke()}return new T.CanvasTexture(a)}
const wood=texture(false),felt=texture(true),palette=['#efb776','#e95a47','#ffbf26','#34b995','#469be7','#ae79d6'],dims=[[1,1,1],[3,1,1],[2,.5,2],[1,2,1],[2,1,1]],names=['实木','毛毡','金属','塑料']
designs.forEach(registerBrick)
let data=[],out=0,m=0,k=0,c=1,rot=0,angle=.52,zoom=1,historyList=[],world,parts=[],land=new T.Group(),floor,limit,ghost,drag,timer
try{[data,out,m]=JSON.parse(readRecord('acorn'))}catch(e){data=[[0,-1,0,0,0,1],[0,1,0,0,0,4],[1,0,0,0,1,2],[4,0,0,0,2,1]]}
function say(t){tip.textContent=t;tip.style.display='flex';clearTimeout(timer);timer=setTimeout(()=>tip.style.display='none',3200)}
function save(){try{writeRecord('acorn',JSON.stringify([data,out,m]))}catch(e){say('本次无法保存')}}
function checkpoint(){historyList.push(JSON.stringify(data));if(historyList.length>40)historyList.shift()}
function camera(){let h=(out?12:7)/zoom,w=h*innerWidth/innerHeight;Object.assign(cam,{left:-w,right:w,top:h,bottom:-h});cam.position.set(40*Math.sin(angle),34,40*Math.cos(angle));cam.lookAt(0,1,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();r.setSize(innerWidth,innerHeight)}
onresize=camera
function mesh(g,color,x,y,z,parent=land,map=null){let p=new T.Mesh(g,new T.MeshPhongMaterial({color,map,shininess:9}));p.position.set(x,y,z);p.receiveShadow=p.castShadow=true;parent.add(p);return p}
function dispose(p){p.parent.remove(p);if(p.userData.reusable)return;p.material.dispose();p.geometry.dispose()}
function environment(){
while(land.children.length)dispose(land.children[0]);s.add(land);limit=out?14:6
s.background=new T.Color(out?0xb7e8ff:0xf3d6bf)
floor=mesh(new RoundedBoxGeometry(out?31:14,.7,out?31:14,2,.3),out?0xb2da79:0xf3c48c,0,-.35,0,land,out?felt:wood)
mesh(new T.BoxGeometry(150,.2,150),out?0x83c892:0xc18a70,0,-1.7,0)
for(let i=0;i<36;i++){let a=i*2.4,d=(out?19:12)+i%5,x=d*Math.sin(a),z=d*Math.cos(a)
if(out){mesh(new T.CylinderGeometry(.35,.46,3),0xac7040,x,0,z);mesh(new T.SphereGeometry(1.4+i%3*.32,12,10),[0x409f70,0x78be55,0x23967e][i%3],x,2,z)}
else mesh(new RoundedBoxGeometry(2,1+i%3,2,2,.2),palette[i%6],x,-.9,z,land,wood)}
sceneBtn.textContent=out?'🌳 草地':'🏠 木桌';camera()}
function size(t,q){let [w,h,d]=dims[t];return q%2?[d,h,w]:[w,h,d]}
function block([t,x,z,q,y,col]){
let [w,h,d]=dims[t],g=t>=7?brickGeometry(t):t===3?new T.CylinderGeometry(.49,.49,h,32):t===4?new T.CylinderGeometry(.69,.69,1,3):new RoundedBoxGeometry(w-.012,h-.008,d-.012,2,.065)
if(t===4){g.rotateX(Math.PI/2);g.scale(2/1.195,1/1.035,1);g.translate(0,.166,0);g.rotateZ(Math.PI)}
let p=mesh(g,palette[col],x,y+h/2,z,s,m===0?wood:m===1?felt:null)
p.rotation.y=q*Math.PI/2;let a=p.material;a.shininess=[12,2,75,45][m];a.specular.setHex([0x222222,0,0xffffff,0x666666][m]);if(m===2){a.color.lerp(new T.Color(0xb0bdca),.52);a.map=null}
return p}
function redraw(){parts.forEach(dispose);parts=data.map(block);mat.textContent='◈ '+names[m];save()}
function select(n){if(document.getElementById('makeBrick'))document.getElementById('makeBrick').className='';k=n;[...shapes.children,move,erase].forEach((b,i)=>b.className=i===n?'on':'');say(['点一下放方块','点长条最外端压一格，往中间点压两格或三格','点一下放平台','点一下放圆柱','点一下放屋顶','拖动积木到新位置','点一下拿走积木'][n])}
;['■','▬','▰','▮','▲'].forEach((v,i)=>{let b=document.createElement('button');b.textContent=v;b.onclick=()=>select(i);shapes.append(b)})
palette.forEach((v,i)=>{let b=document.createElement('button');b.style.background=v;b.onclick=()=>{c=i;[...colors.children].forEach((a,j)=>a.className=i===j?'on':'');if(k===5||k===6)select(0)};colors.append(b)})
move.onclick=()=>select(5);erase.onclick=()=>select(6)
let ray=new T.Raycaster()
function hit(e){s.updateMatrixWorld();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);return ray.intersectObjects([...parts.filter(p=>p.visible),floor])[0]}
function preview(e){
let f=hit(e);if(ghost)dispose(ghost);ghost=null;drag.next=null;if(!f)return
let [t,,,q,,col]=drag.item,[w,h,d]=size(t,q)
let snap=(v,l)=>Math.max(-limit+(l-1)/2,Math.min(limit-(l-1)/2,Math.round(v-(l-1)/2)+(l-1)/2))
let x=snap(f.point.x,w),z=snap(f.point.z,d),y=0
let base=data[parts.indexOf(f.object)]
if(t===1){
 const axis=q?'z':'x'
 const setAlong=value=>{if(q)z=snap(value,3);else x=snap(value,3)}
 if(base&&base[0]===1&&base[3]===q){
  const origin=base[q?2:1],offset=f.point[axis]-origin
  // Five wide targets on the supporting beam, from -2 to +2.
  setAlong(origin+Math.max(-2,Math.min(2,Math.round(offset/.6))))
  if(q)x=base[1];else z=base[2]
  drag.support=base
 }else if(drag.support&&f.object===floor){
  const b=drag.support,pt=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-b[4]-1),new T.Vector3())
  if(pt&&Math.abs(pt[axis]-b[q?2:1])<2.55&&Math.abs(pt[q?'x':'z']-b[q?1:2])<.68){
   setAlong(b[q?2:1]+2*Math.sign(pt[axis]-b[q?2:1]))
   if(q)x=b[1];else z=b[2]
  }else drag.support=null
 }else drag.support=null
}
data.forEach(([a,b,j,u,v],i)=>{
 let [W,H,D]=size(a,u)
 if(i!==drag.index&&Math.abs(x-b)<(w+W)/2&&Math.abs(z-j)<(d+D)/2)y=Math.max(y,t<7&&a<7?v+H:contact(t,q,x,z,a,u,b,j,v))
})
if(t===1&&drag.support&&y===drag.support[4]+1)say("压住 "+(3-Math.abs(q?z-drag.support[2]:x-drag.support[1]))+" 格");drag.next=[t,x,z,q,y,col];ghost=block(drag.next);ghost.material.transparent=true;ghost.material.opacity=.7}
document.addEventListener("pointerdown",e=>{if(drag&&e.target!==el)e.stopPropagation()},true);el.onpointerdown=e=>{if(world||drag)return;let f=hit(e);if(!f)return;let i=parts.indexOf(f.object)
if(k===6){if(i>=0){checkpoint();data.splice(i,1);redraw()}return}
if(k===5&&i<0)return
drag={id:e.pointerId,index:k===5?i:-1,item:k===5?data[i]:[k,0,0,k>=7?rot:rot%2,0,c]};el.setPointerCapture(e.pointerId);if(k===5)parts[i].visible=false;preview(e)}
el.onpointermove=e=>{if(drag&&drag.id===e.pointerId)preview(e)}
el.onpointerup=el.onpointercancel=e=>{if(!drag||drag.id!==e.pointerId)return;if(ghost)dispose(ghost);ghost=null
if(drag.next&&e.type==='pointerup'){checkpoint();if(drag.index<0)data.push(drag.next);else data[drag.index]=drag.next}drag=null;redraw()}
turn.onclick=()=>{rot=k>=7?(rot+1)%4:(rot+1)%2;say('已转向')}
undo.onclick=()=>{if(historyList.length){data=JSON.parse(historyList.pop());redraw()}else say('还没有操作哦')}
clearBtn.onclick=()=>{checkpoint();data=[];redraw();say('点撤销可以找回来')}
sceneBtn.onclick=()=>{out=1-out;zoom=1;environment();save();say(out?'大草地 · 点＋放大':'木桌 · 外围积木也会保留')}
mat.onclick=()=>{m=(m+1)%4;redraw();say('全部换成了'+names[m])}
plus.onclick=()=>{zoom=Math.min(2.5,zoom*1.25);camera()};minus.onclick=()=>{zoom=Math.max(.42,zoom/1.25);camera()};view.onclick=()=>{angle+=Math.PI/4;camera()}
go.onclick=()=>{if(drag)return;if(world){world=null;document.body.className='';go.textContent='▶ 试一试';redraw();return}
document.body.className='play';go.textContent='↶ 还原';say('轻推一下，看看会怎样！')
world=new C.World();world.allowSleep=true;world.gravity.y=-10;world.solver.iterations=16;world.defaultContactMaterial.friction=.7
let base=new C.Body({mass:0});base.addShape(new C.Box(new C.Vec3(limit+1,.35,limit+1)));base.position.y=-.35;world.addBody(base)
parts.forEach((p,i)=>{let [t]=data[i],[w,h,d]=dims[t],b=new C.Body({mass:t>=7?solidCells(t,0).reduce((n,p)=>n+p[3],0):w*h*d});if(designs[t-7]?.kind==='球体')b.addShape(new C.Sphere(.995))
else if(t>=7){for(let [x,z,y,H] of solidCells(t,0))b.addShape(new C.Box(new C.Vec3(.5,H/2,.5)),new C.Vec3(x,y+(H-h)/2,z))}else b.addShape(new C.Box(new C.Vec3(w/2,h/2,d/2)));b.position.copy(p.position);b.quaternion.copy(p.quaternion);b.velocity.x=1.5*p.position.y;world.addBody(b);p.body=b})}
function loop(){requestAnimationFrame(loop);if(window.skipFrame?.())return;if(window.previewFrame?.()){return}if(world){world.step(1/60);parts.forEach(p=>{p.position.copy(p.body.position);p.quaternion.copy(p.body.quaternion)})}r.render(s,cam)}
if(location.hash==='#build'){environment();redraw();colors.children[c].click();select(0);say('点空地放积木，点积木往上搭')}loop()
