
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
const wood=texture(false),felt=texture(true),palette=['#eebf8b','#ee9b80','#ffbf26','#34b995','#79b8dc','#b4a1df'],dims=[[1,1,1],[3,1,1],[2,.5,2],[1,2,1],[2,1,1]],names=['实木','毛毡','金属','塑料']
designs.forEach(registerBrick)
let data=[],out=0,m=0,k=0,c=1,rot=0,angle=.52,zoom=1,historyList=[],world,parts=[],land=new T.Group(),floor,limit,ghost,drag,timer
try{[data,out,m]=JSON.parse(readRecord('acorn'))}catch(e){data=[[0,-1,0,0,0,1],[0,1,0,0,0,4],[1,0,0,0,1,2],[4,0,0,0,2,1]]}
function say(t){tip.textContent=t;tip.style.display='flex';clearTimeout(timer);timer=setTimeout(()=>tip.style.display='none',3200)}
function mesh(g,color,x,y,z,parent=land,map=null){let p=new T.Mesh(g,new T.MeshPhongMaterial({color,map,shininess:9}));p.position.set(x,y,z);p.receiveShadow=p.castShadow=true;parent.add(p);return p}
function dispose(p){p.parent.remove(p);if(p.userData.reusable)return;if(p.userData.ownMap)p.material.map?.dispose();p.material.dispose();if(!p.geometry.userData?.pooled)p.geometry.dispose()}
function size(t,q){let [w,h,d]=dims[t];return q%2?[d,h,w]:[w,h,d]}
function block([t,x,z,q,y,col]){
let [w,h,d]=dims[t],g=t>=7?brickGeometry(t):t===3?new T.CylinderGeometry(.49,.49,h,32):t===4?new T.CylinderGeometry(.69,.69,1,3):new RoundedBoxGeometry(w-.012,h-.008,d-.012,2,.065)
if(t===4){g.rotateX(Math.PI/2);g.scale(2/1.195,1/1.035,1);g.translate(0,.166,0);g.rotateZ(Math.PI)}
let p=mesh(g,palette[col],x,y+h/2,z,s,m===0?wood:m===1?felt:null)
p.rotation.y=q*Math.PI/2;let a=p.material;a.shininess=[12,2,75,45][m];a.specular.setHex([0x222222,0,0xffffff,0x666666][m]);if(m===2){a.color.lerp(new T.Color(0xb0bdca),.52);a.map=null}
return p}
let ray=new T.Raycaster()
function loop(){requestAnimationFrame(loop);if(window.skipFrame?.()||window.previewFrame?.())return;if(window.render82&&window.adventure)render82(cam);else r.render(s,cam)}
loop()
function isBrick(t){return typeof t==='string'&&/^brick:[0-9]+$/.test(t)}
function brickIndex(t){return Number(t.slice(6))}
const basicBricks=[0,1,2,3,4].map(n=>'brick:'+n)
function brickLabel(t){if(!isBrick(t))return t;let i=brickIndex(t);return ['方块','长条','平台','圆柱','屋顶'][i]||designs[i-7]?.kind||'自制积木 '+(i-6)}
