const drivable=new Set(['车',fireID,'火车','飞机','公交车','救护车','警车','校车','船','直升机','挖掘机'])
const thumbCache=new Map()
function openGallery(){
 shade.innerHTML='<section id="gallery20"><div id="tabs20"></div><article id="models20"></article></section>'
 const tabs=$('tabs20'),cards=$('models20')
 const sets={
 '积木':[...basicBricks,...designs.filter(Boolean).map(d=>'brick:'+d.id)],
 '车船':[fireID,'车','火车','飞机','船',...traffic.filter(v=>v!=='火车'),'宇宙车'],
 '建筑':houses,
 '伙伴':['人','恐龙','小狗','树','松树','花坛','风车','帐篷','喷泉','长椅','路灯','站牌','围栏'],
 '中式':['四合院','牌楼','红灯笼'],
 '机械':['传送门','水厂','发电站','齿轮','开关','自动门'],
 '自然':['菜园','蜜蜂','草地','小花草地','水','沙地','雪地','石板','云','彩虹','太阳'],
 '道路':['赛道旗','公路','十字路口','红绿灯','灯控斑马线','斑马线','人行道','停车位',...streetMap.keys()]
 }
 if(!visiting)sets['作品']=library.map(v=>v.id)
 const valid=new Set(Object.values(sets).flat())
 const stars=new Set(JSON.parse(localStorage.stars23||'[]'))
 if(!visiting){
 sets['收藏']=[...stars].filter(t=>valid.has(t))
 sets['最近']=JSON.parse(localStorage.recent23||'[]').filter(t=>valid.has(t))
 }
 let generation=0
 const pages=document.createElement('div')
 $('gallery20').append(pages)
 function renderTab(name,page=0){
 const size=innerWidth<=700?7:9,start=page*size
 pages.replaceChildren()
 if(sets[name].length>size){
 button(pages,'‹ 上一页',()=>renderTab(name,page-1)).disabled=!page
 pages.append((page+1)+' / '+Math.ceil(sets[name].length/size))
 button(pages,'下一页 ›',()=>renderTab(name,page+1)).disabled=start+size>=sets[name].length
 }
 generation++
 const id=generation
 cards.replaceChildren();cards.scrollTop=0
 for(let tab of tabs.children)tab.className=tab.textContent===name?'on':''
 if(!sets[name].length)cards.textContent=name==='收藏'?'点模型右上角的星星收藏':'放置过的模型会出现在这里'
 const todo=[];if(name==='积木'&&!visiting)button(cards,'＋ 造积木',maker,'makeBrick')
 for(let type of sets[name].slice(start,start+size)){
 const item=library.find(v=>v.id===type)
  const b=button(cards,item?.name||brickLabel(type),()=>pickType(type))
 libraryDrag(b,type)
 if(!visiting){
 const star=document.createElement('span');star.className='star23';b.append(star)
 star.setAttribute('role','button');star.tabIndex=0
 function renderStar(){star.textContent=stars.has(type)?'★':'☆';star.setAttribute('aria-label',stars.has(type)?'取消收藏':'收藏模型')}
 renderStar()
 star.onpointerdown=e=>e.stopPropagation()
 star.onclick=e=>{
 e.stopPropagation();stars.has(type)?stars.delete(type):stars.add(type)
 localStorage.stars23=JSON.stringify([...stars]);sets['收藏']=[...stars].filter(t=>valid.has(t))
 renderStar();if(name==='收藏')renderTab(name,0)
 }
 }
const img=new Image();img.draggable=false;b.prepend(img)
 if(thumbCache.has(type))img.src=thumbCache.get(type)
 else todo.push([type,img])
 }
 function draw(){
 if(!todo.length||generation!==id||!cards.isConnected)return
 const [type,img]=todo.shift(),scene=new T.Scene(),obj=model({type,x:0,z:0,q:0})
 const box=new T.Box3().setFromObject(obj),mid=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
 const h=Math.max(.5,size.length()*.49),camera=new T.OrthographicCamera(-h*1.18,h*1.18,h,-h,.01,2000)
 camera.position.set(.45,tiles.includes(type)?2.9:.56,1).normalize().multiplyScalar(600).add(mid);camera.lookAt(mid)
 const light=new T.DirectionalLight(0xfff4dc,.58);light.position.set(6,10,7)
 scene.background=new T.Color(0xe0f1ee);scene.add(obj,light,new T.HemisphereLight(0xffffff,0xffecd7,.76))
 const target=new T.WebGLRenderTarget(144,122),pixels=new Uint8Array(144*122*4)
 r.setRenderTarget(target);r.render(scene,camera);r.readRenderTargetPixels(target,0,0,144,122,pixels);r.setRenderTarget(null);target.dispose()
 const a=document.createElement('canvas');a.width=144;a.height=122
 const ctx=a.getContext('2d'),data=ctx.createImageData(144,122)
 for(let y=0;y<122;y++)data.data.set(pixels.subarray(y*576,(y+1)*576),(121-y)*576)
 ctx.putImageData(data,0,0);img.src=a.toDataURL();if(thumbCache.size>=96)thumbCache.delete(thumbCache.keys().next().value);thumbCache.set(type,img.src)
 dropGroup(obj);requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
 }
 if(!visiting)button(tabs,'画变 3D',drawingStudio,'draw22')
 for(let name of Object.keys(sets))button(tabs,name,()=>renderTab(name))
 button(tabs,'关闭',()=>shade.replaceChildren())
 renderTab('积木')
}
function skyKit(){
 const geometry=new T.SphereGeometry(435,48,24)
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},vertexShader:
 'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec3 dir;uniform float night;
 void main(){
 vec3 n=normalize(dir);
 float h=smoothstep(-.09,.76,n.y);
 vec3 sky=mix(mix(vec3(.99,.93,.76),vec3(.13,.59,.98),h),mix(vec3(.26,.31,.54),vec3(.018,.035,.14),h),night);
 float d=distance(n,normalize(vec3(-.46,.37,-1.)));
 sky+=vec3(1.,.84,.47)*.26*exp(-d*7.);
 vec2 cell=n.xz/max(.1,n.y)*46.;
 float seed=fract(sin(dot(floor(cell),vec2(12.9898,78.233)))*43758.5453);
 sky+=night*step(.93,seed)*step(.2,n.y)*(1.-smoothstep(.01,.072,length(fract(cell)-.5)));
 gl_FragColor=vec4(mix(sky,vec3(1.,.97,.8),1.-smoothstep(.064,.069,d)),1.);
 }`})
 const dome=new T.Mesh(geometry,material);dome.renderOrder=-100;dome.frustumCulled=false;dome.visible=false;s.add(dome)
 const distant=new T.Group();s.add(distant)
 const clouds=new T.Group(),puff=new T.SphereGeometry(1,12,8)
 const soft=new T.MeshBasicMaterial({color:0xfffdf5,fog:false})
 for(let j=0;j<10;j++){
 const a=2*Math.PI*j/10
 for(let k=-2;k<=2;k++){
 const p=new T.Mesh(puff,soft)
 p.position.set(106*Math.sin(a)+k*5,18+8*(j%3)+2*(2-Math.abs(k)),106*Math.cos(a))
 p.scale.set(7,6-1.8*Math.abs(k),6);clouds.add(p)
 }}
 s.add(clouds);clouds.visible=false
 for(let i=0;i<32;i++){
 let a=i*Math.PI/16,rad=span*.81+5
 const peak=mesh(new T.ConeGeometry(span*.18,span*(.23+.08*Math.sin(i*17)),8),i%2?0x6aab98:0x83bca9,Math.sin(a)*rad,-2,Math.cos(a)*rad,distant)
 peak.castShadow=false
 }
 const ground=mesh(new T.CylinderGeometry(span*1.25,span*1.25,.4,48),0x84bb82,0,-.52,0,distant)
 ground.castShadow=false;distant.visible=false
 let night=false
 window.setWorldSky=value=>{night=value>.55;material.uniforms.night.value=value}
 return camera=>{
 dome.visible=distant.visible=!!camera;clouds.visible=!!camera&&!night
 if(camera){
 clouds.position.set(camera.position.x,0,camera.position.z);clouds.rotation.y=performance.now()*.000009;dome.position.copy(camera.position)
 if(!s.fog)s.fog=new T.Fog(0xffeed1,25,Math.max(90,span*1.3))
 s.fog.color.setHex(night?0x343962:0xf9edd1)
 sun.target.position.set(camera.position.x,0,camera.position.z);sun.target.updateMatrixWorld()
 sun.position.copy(sun.target.position).add(new T.Vector3(-7,17,9))
 }else{sun.position.set(-7,17,9);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()}
 }
}
if(town)window.followSky=skyKit()
