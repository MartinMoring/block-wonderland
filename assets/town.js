function captureWorld(){
 if(!db)return
 const c=document.createElement('canvas');c.width=288;c.height=150
 r.render(s,cam);c.getContext('2d').drawImage(el,0,0,288,150)
 writeRecord('cover.'+activeWorld.id,c.toDataURL('image/jpeg',.78))
}
const tileCache=new Map(),shapePool=new Map()
function shape52(key,make){
 if(shapePool.has(key))return shapePool.get(key)
 const shape=make()
 if(shapePool.size<320){shape.userData.pooled=true;shapePool.set(key,shape)}
 return shape
}
const $=id=>document.getElementById(id),town=visiting||(!selecting&&location.hash==='#town')
var chunks82
let library=visiting?incoming.models:JSON.parse(readRecord('models')||'[]'),city=visiting?incoming.items:JSON.parse(readRecord(cityKey)||'[]'),past=[],units=[],selected=-1,choice=null,action=null,tilt=.78,focus=new T.Vector3(),mode='旋转'
function button(parent,label,fn,id){
 let b=document.createElement('button');b.textContent=label;b.onclick=fn;if(id)b.id=id;parent.append(b);return b
}
const bar=document.querySelector('nav'),tray=document.querySelector('footer'),side=document.querySelector('aside')
const shade=document.createElement('div');shade.id='shade';document.body.append(shade)
function ask(msg,fn){
 shade.innerHTML='<section><h3>'+msg+'</h3></section>';let a=shade.firstChild
 button(a,'取消',()=>shade.replaceChildren());button(a,'确定',()=>{shade.replaceChildren();fn()},'yes')
}
function storeList(key,list){try{writeRecord(key,JSON.stringify(list));return true}catch(e){say('空间不足，未保存');return false}}
clearBtn.onclick=()=>ask('清空世界里的所有模型？',()=>{remember();city=[];refresh();say('已清空，可撤销')})
if(selecting)picker();else initTown()
function model(item){
 const shared=!['地势','森林','花草'].includes(item.type)&&tiles.includes(item.type)&&!item.tint&&item.surface==null&&!['十字路口','灯控斑马线'].includes(item.type)
 if(shared&&tileCache.has(item.type)){
 const clone=tileCache.get(item.type).clone();locate(clone,item);return clone
 }

 let group=new T.Group()
 const box=(w,h,d,color,x,y,z)=>mesh(shape52([w,h,d].join(),()=>new RoundedBoxGeometry(w,h,d,1,Math.min(.09,h/4))),color,x,y,z,group)
 const ball=(rad,col,x,y,z)=>mesh(shape52("ball"+rad,()=>new T.SphereGeometry(rad,14,10)),col,x,y,z,group)
 if(landscapeModel(item,group,box,ball)){}else if(isBrick(item.type)){
 const t=brickIndex(item.type),prev=m;m=item.surface??0
 group.add(block([t,0,0,0,0,t%6]));m=prev
 }else if(!townKit(item.type,group,box,ball))switch(item.type){case '草地':case '小花草地':lawn(group,item.type==='小花草地');break;case fireID:fireTruck(group);break;case paperID:paperHouse(group);break
 case '十字路口': case '斑马线': case '灯控斑马线':{
 let cross=item.type==='十字路口'
 box(4,.08,4,0x525f71,0,.04,0)
 for(let j=-3;j<=3;j++){
 if(cross)for(let sign of [-1,1]){
 box(.22,.025,.54,0xfff7dc,j*.38,.098,sign*1.59)
 box(.54,.025,.22,0xfff7dc,sign*1.59,.098,j*.38)
 }else box(.29,.025,1.55,0xffffff,j*.46,.098,0)
 }
 for(let sign of [-1,1]){
 if(cross){signal(group,box,ball,sign*1.78,1.78,sign>0?0:1);signal(group,box,ball,sign*1.78,-1.78,sign>0?1:0)}
 else{box(.12,.02,.76,0xffdf82,0,.1,1.54*sign);if(item.type==='灯控斑马线')signal(group,box,ball,sign*1.8,sign*.93,0)}
 }break}
 case '红绿灯':signal(group,box,ball,0,0,0);break
 case '人行道':
 box(4,.08,4,0xb99881,0,.04,0)
 for(let j=0;j<4;j++)for(let h=0;h<4;h++)box(.975,.05,.975,(j+h)%2?0xead0ad:0xf8e2bf,j-1.5,.08,h-1.5);break
 case '船':
 box(1.55,.52,3.1,0x236cd1,0,.3,0);box(1.7,.18,3.25,0xfc6041,0,.63,0)
 box(.08,2.8,.08,0x825038,0,2,0)
 for(let j=0;j<10;j++){let w=(10-j)*.147;box(.07,.225,w,0xfff7d8,0,1+j*.22,-w/2)}
 box(.08,.3,.66,0xf22e36,0,3.25,.35);break
 case '飞机':{
 let p=ball(1,0xfff2d9,0,.72,0);p.scale.set(.61,.6,2.43)
 box(5.9,.18,1,0xf75739,0,.68,0);box(2.28,.18,.64,0xffae12,0,.87,-1.79)
 box(.18,1,.72,0xf75739,0,1.16,-1.8)
 ball(.46,0x2586bd,0,.99,1.21)
 for(let sign of [-1,1])mesh(new T.CylinderGeometry(.32,.32,1.24,16),0x2988c1,sign*1.62,.36,.12,group).rotation.x=Math.PI/2
 break}
 case '云':
 for(let [x,y,r] of [[-1.5,.72,.72],[1.38,.86,.86],[0,1.23,1.23],[-.62,.79,.78],[.59,.81,.81]])ball(r,0xfffaff,x,y,0);break
 case '彩虹':
 ;[0xff5342,0xff9822,0xffdb18,0x57cf69,0x3496df,0x7950c6].forEach((col,i)=>mesh(new T.TorusGeometry(3.6-i*.31,.164,10,48,Math.PI),col,0,.15,0,group))
 for(let j of [-1,1])ball(.67,0xffffff,j*2.83,.48,0);break
 case '太阳':
 ball(1.52,0xffc620,0,2.4,0).material.emissive.setHex(0xb64a00)
 for(let i=0;i<12;i++){let a=i*Math.PI/6;box(.23,.64,.25,0xff9d16,2.02*Math.sin(a),2.4+2.02*Math.cos(a),0).rotation.z=-a}
 for(let j of [-1,1])ball(.112,0x633817,j*.5,2.6,1.44)
 mesh(new T.TorusGeometry(.35,.045,8,16,Math.PI),0x863415,0,2.25,1.49,group).rotation.z=Math.PI;break
 case '宇宙车':
 box(1.9,.69,2.65,0xe8eafb,0,.88,0);box(2,.19,2.68,0x973add,0,.74,0)
 ball(.81,0x31c7ff,0,1.25,.33);box(.08,1.28,.08,0xbcd8fd,.68,1.76,-.96);ball(.18,0xff4829,.68,2.42,-.96)
 for(let j of [-1,1]){box(.43,.18,.13,0xffe535,j*.54,.99,1.36);for(let z of [-.94,0,.94]){
 mesh(new T.CylinderGeometry(.43,.43,.39,16),0x302f56,1.02*j,.43,z,group).rotation.z=Math.PI/2
 mesh(new T.CylinderGeometry(.24,.24,.42,16),0x46e6e9,1.02*j,.43,z,group).rotation.z=Math.PI/2}}
 break
 case '沙地':case '石板':case '雪地':
 box(4,.09,4,{'沙地':0xf5ce84,'石板':0x91a3b9,'雪地':0xf3fbff}[item.type],0,.045,0);break
 case '公路':
 box(4,.08,4,0x535e70,0,.04,0)
 for(let j of [-1,1]){box(.1,.02,4,0xffffff,j*1.82,.09,0);box(.13,.02,1.12,0xffdf82,0,.09,j)}break
 case '水':
 box(4,.09,4,0x38bced,0,.045,0);for(let i=-1;i<=1;i++)box(.95,.02,.09,0xabf5ff,i*.64,.1,i);break
 case '树':
 box(.46,2,.46,0x965a39,0,1,0);ball(1,0x258756,0,2,0);ball(.78,0x77bf40,0,2.86,0);ball(.56,0x51af46,.62,2.35,.3);break
 case '人':
 box(.62,.72,.39,0xfca528,0,.92,0);ball(.4,0xffcc96,0,1.6,0);ball(.39,0x613d32,0,1.76,-.06)
 for(let j of [-1,1]){box(.24,.55,.3,0x326298,j*.17,.31,0);box(.18,.59,.25,0xef6831,j*.41,.93,0);ball(.044,0x382421,j*.14,1.6,.37)}break
 case '车':
 box(1.42,.58,2.6,0xf14037,0,.61,0);box(1.27,.61,1.52,0x85dafa,0,1.12,-.1);box(1.36,.13,1.6,0xffeece,0,1.44,-.1)
 for(let j of [-1,1]){box(.3,.19,.1,0xffec98,j*.43,.68,1.3);for(let l of [-1,1])mesh(new T.CylinderGeometry(.32,.32,.23,16),0x293143,j*.68,.33,l*.81,group).rotation.z=Math.PI/2}break
 default:
 let a=library.find(v=>v.id===item.type),old=m;if(a.drawing){group.add(drawingMesh(a));break}m=a.material
 for(let row of a.blocks){
 const part=block(row),style=row[6]
 if(style&&typeof style==='object'){
 part.scale.setScalar(style.scale||1)
 part.position.y=row[4]+(part.position.y-row[4])*part.scale.y
 paintModel({children:[part]},style)
 }
 group.add(part)
 }
 m=old
 let bounds=new T.Box3().setFromObject(group),center=bounds.getCenter(new T.Vector3());center.y=bounds.min.y
 group.children.forEach(p=>p.position.sub(center))
 }
 paintModel(group,item)
 if(item.sign)label79(group,item.sign)
 if(shared){
 group.children.forEach(p=>p.userData.reusable=true)
 tileCache.set(item.type,group.clone())
 }
 locate(group,item);return group
}
function locate(g,v){g.position.set(v.x,altitude(v)+(tiles.includes(v.type)?0:.105),v.z);g.rotation.set(0,v.q*Math.PI/2,0);g.scale.setScalar(v.scale||1)}
function remember(){window.forgetRedo?.();past.push(JSON.stringify(city));if(past.length>30)past.shift()}
function commit(){chunks82=null;rebuildLand();window.lanCommit?.();if(!visiting){history80();storeList(cityKey,city)}}
function dropGroup(g){while(g.children.length)dispose(g.children[0]);s.remove(g)}
function refresh(){window.filter57?.(null);window.resetPick?.();units.forEach(dropGroup);units=city.map(model);units.forEach(g=>s.add(g));mark(-1);commit()}

function mark(i){selected=i;window.selectionChanged?.(i)
 if($('heightBox')){
 $('heightBox').hidden=i<0
  }
if(!window.outline)return;outline.visible=i>=0;if(i>=0)outline.box.setFromObject(units[i]).expandByScalar(.05)}
function orbit(){
 let h=14/zoom,w=h*innerWidth/innerHeight,dist=400*Math.cos(tilt)
 Object.assign(cam,{left:-w,right:w,top:h,bottom:-h,far:900})
 cam.position.set(dist*Math.sin(angle),400*Math.sin(tilt),dist*Math.cos(angle)).add(focus);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function project(e){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
}
function point(e){
 let p=project(e);if(!p)return
 let a=action,v=a.v;if(a.i<0&&altitude({type:v.type})){let pt=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-altitude(v)),new T.Vector3());if(pt)p=pt}
 let step=tiles.includes(v.type)?4:localStorage.free55?.1:.5
 for(let key of ['x','z'])v[key]=Math.max(-edge,Math.min(edge,Math.round((p[key]-a.offset[key])/step)*step))
 if(a.i<0&&!tiles.includes(v.type)&&!altitude({type:v.type}))v.h=Math.max(0,elevation(v.x,v.z))
 if(!localStorage.free55&&isBrick(v.type)&&!v.group&&(a.i<0||currentSet().length===1))snapBrick(e,a);locate(a.g,v);if(a.i>=0){window.dragSet?.(a,false);mark(a.i)}
 previewPlacement(a)
}
function begin(e){
 if(visiting&&viewOnly){
 action={id:e.pointerId,x:e.clientX,y:e.clientY,angle,tilt,i:-1};return
 }
 if(window.toolStart?.(e))return
 if(action)return
 let p=project(e);if(!p)return
 let a=action={id:e.pointerId,x:e.clientX,y:e.clientY,start:p,center:focus.clone(),angle,tilt,i:-1,offset:new T.Vector3()}
 s.updateMatrixWorld();let hit=ray.intersectObjects(units.filter(g=>!g.userData.upper),true)[0],i=hit?units.indexOf(hit.object.parent):-1
 if(i>=0&&choice==null&&online&&city.some((v,j)=>(j===i||v.group&&v.group===city[i].group)&&reserved.has(v.uid))){
 action=null;say('伙伴正在操作这个模型');return
 }
 if(i>=0&&choice==null&&window.toolHit?.(i)){action=null;return}
 if(choice!=null){a.v={type:choice,x:0,z:0,q:0};a.g=model(a.v);s.add(a.g);point(e)}
 else if(i>=0){a.i=i;mark(i);a.v={...city[i]};a.g=units[i];a.offset.set(p.x-a.v.x,0,p.z-a.v.z)}
 else mark(-1)
 el.setPointerCapture(e.pointerId)
}
function motion(e){
 let a=action;if(!a||a.id!==e.pointerId)return
 let dx=e.clientX-a.x,dy=e.clientY-a.y
 if(!a.moved&&Math.hypot(dx,dy)<(e.pointerType==="touch"?13:8))return;a.moved=true
 if(a.g){a.g.visible=true;point(e)}
 else{angle=a.angle-dx*.009;tilt=Math.max(.15,Math.min(1.565,a.tilt+dy*.007));orbit()}
}
function finish(e){
 let a=action;if(!a||a.id!==e.pointerId)return
 action=null;if(!a.g)return
 endPlacement(a)
 if(a.invalid&&e.type!=='pointercancel')say('红色区域放不下，换个位置试试')
 if(a.invalid||e.type==='pointercancel'){
 if(a.i<0)dropGroup(a.g);else units.forEach((g,i)=>locate(g,city[i]))
 mark(-1);return
 }
if(a.i>=0){if(a.moved){remember();window.dragSet?.(a,true);const old=city[a.i];city[a.i]=a.v
 if(roadKind(a.v.type))updateRoads(new Set([old.x+','+old.z,a.v.x+','+a.v.z]))
 commit()}return}
 remember();city.push(a.v);units.push(a.g);chime(420);useModel(a.v.type);if(roadKind(a.v.type))updateRoads(new Set([a.v.x+","+a.v.z]));mark(city.length-1);commit();choice=null;tip.style.display='none';tray.querySelectorAll('.on:not([id])').forEach(b=>b.classList.remove('on'))
}
function initTown(){library=[paperItem,fireItem,...library]
 window.outline=new T.Box3Helper(new T.Box3(),0xff7117);outline.visible=false;s.add(outline);s.add(land);document.body.className='town';bar.replaceChildren();tray.replaceChildren();side.replaceChildren(plus,minus,view,clearBtn)
 s.background=new T.Color(0xb5e7ff)
 floorMesh=mesh(new T.PlaneGeometry(span,span,span,span).rotateX(-Math.PI/2),0xadd49d,0,0,0)
 let grid=new T.GridHelper(span,span/2,0x9ac58f,0x9ac58f);grid.position.y=.005;s.add(grid);lines23=grid
 button(bar,'↶ 撤销',()=>{if(past.length){city=JSON.parse(past.pop());refresh()}},'revert')
 button(bar,'转向',()=>{if(selected<0)return say('先点一个模型');remember();let v=city[selected];v.q=(v.q+1)%4;locate(units[selected],v);mark(selected);commit()},'spin')
 button(bar,'移除',()=>{if(selected<0)return say('先点一个模型');remember();city.splice(selected,1);refresh()},'removeBtn')
 const worlds=button(bar,'切换世界 ▾',()=>{if(!visiting)try{captureWorld()}catch{console.warn('无法生成封面')}
 if(storeList(cityKey,city))navigateTo('')},'realmBtn')
 bar.insertBefore(worlds,$('revert'))
 const heightBox=document.createElement('div');heightBox.id='heightBox';heightBox.hidden=true
  document.body.append(heightBox);button(heightBox,'改色',styleDialog,'styleBtn')
 tray.replaceChildren()
 button(tray,'＋ 模型库',()=>openGallery(),'moreKit')
 refresh();onresize=()=>{r.setSize(innerWidth,innerHeight);orbit()};onresize()
plus.onclick=()=>{zoom=Math.min(5,zoom*1.25);orbit()};minus.onclick=()=>{zoom=Math.max(.065,zoom/1.25);orbit()}
 view.onclick=()=>{
 angle=.52;tilt=.64
 const top=Math.max(0,...city.map(altitude))
 focus.set(0,top/2,0);zoom=activeWorld.template!=null?.65:14/(14+top*.46);orbit()
 };view.onclick()
 el.onpointerdown=e=>begin(e);el.onpointermove=el.onpointerup=el.onpointercancel=null
 window.addEventListener('pointermove',motion);window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish)
 say(activeWorld.name+' · 双指平移缩放，双击聚焦')
}





function label79(group,text){
 const c=document.createElement('canvas');c.width=384;c.height=96
 const ctx=c.getContext('2d');ctx.fillStyle='#fff1ce';ctx.fillRect(0,0,384,96)
 ctx.font='bold 48px sans-serif';ctx.fillStyle='#294653';ctx.textAlign='center';ctx.fillText(String(text),192,64,355)
 const b=new T.Box3().setFromObject(group)
 const p=mesh(new T.PlaneGeometry(3,.75),0xffffff,0,b.max.y+.5,0,group,new T.CanvasTexture(c))
 p.material.side=T.DoubleSide;p.userData.ownMap=true
}
function sign79(edit){
 const pane=roomPanel('制作招牌'),input=document.createElement('input')
 input.maxLength=12;input.placeholder='写下名字';input.value=city[selected].sign||'';pane.append(input)
 for(const icon of ['🌻','⭐','🚀','🏠','🐿️','❤️'])button(pane,icon,()=>input.value=icon)
 button(pane,'应用',()=>{dismiss();edit(items=>items.forEach(v=>v.sign=input.value.trim()));refresh()})
 button(pane,'取消',dismiss)
}

function render82(camera){
 if(units.length<250||action||!running){r.render(s,camera);return}
 if(!chunks82){
 chunks82=new Map()
 city.forEach((v,i)=>{
 if(v.rule||v.program||!(tiles.includes(v.type)||houses.includes(v.type)||['树','松树','围栏'].includes(v.type)))return
 const id=Math.floor(v.x/16)+','+Math.floor(v.z/16)
 if(!chunks82.has(id))chunks82.set(id,{bounds:new T.Box3(),nodes:[]})
 const group=chunks82.get(id)
 group.bounds.expandByObject(units[i]);group.nodes.push(units[i])
 })
 for(const g of chunks82.values())g.bounds.expandByScalar(3)
 }
 camera.updateMatrixWorld()
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const hidden=[]
 for(const g of chunks82.values())if(!frustum.intersectsBox(g.bounds))for(const o of g.nodes)if(o.visible){hidden.push(o);o.visible=false}
 try{r.render(s,camera)}finally{for(const g of hidden)g.visible=true}
}
