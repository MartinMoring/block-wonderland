const tileCache=new Map()
const $=id=>document.getElementById(id),town=visiting||(!selecting&&location.hash==='#town')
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
function switchMode(){navigateTo(town?'#build':'#town')}
function storeList(key,list){try{writeRecord(key,JSON.stringify(list));return true}catch(e){say('空间不足，未保存');return false}}
function archive(){
 if(!data.length)return say('先搭一个作品吧')
 let canvas=document.createElement('canvas');canvas.width=120;canvas.height=84
 r.render(s,cam);canvas.getContext('2d').drawImage(el,0,0,120,84)
 let item={id:Date.now(),name:'作品 '+(library.length+1),blocks:data,material:m,img:canvas.toDataURL('image/jpeg',.78)}
 if(storeList('models',[item,...library])){library=JSON.parse(readRecord('models'));say('已保存到作品库 · '+item.name)}
}
function card(parent,item,fn){
 let b=button(parent,item.name,fn);let img=new Image();img.src=item.img;img.draggable=false;b.prepend(img);return b
}
function browse(){
 
 shade.innerHTML='<section><h3>我的作品</h3><article></article></section>'
 card(shade.querySelector("article"),paperItem,()=>displayPaper());card(shade.querySelector("article"),fireItem,()=>displayPaper(true));for(let item of library)card(shade.querySelector('article'),item,()=>ask('打开'+item.name+'？当前搭建可撤销',()=>{checkpoint();data=JSON.parse(JSON.stringify(item.blocks));m=item.material;redraw()}))
 button(shade.firstChild,'关闭',()=>shade.replaceChildren())
}
clearBtn.onclick=()=>ask(town?'清空世界里的所有模型？':'清空正在搭建的积木？',()=>{
 if(town){remember();city=[];refresh()}else{checkpoint();data=[];redraw()}
 say('已清空，可点撤销找回')
})
if(selecting)picker();else if(!town){
 for(let b of [button(bar,'造积木',maker,'makeBrick'),button(bar,'保存',archive,'saveBtn'),button(bar,'作品库',browse,'gallery'),button(bar,'世界',switchMode,'enter')])bar.insertBefore(b,go)
}else initTown()
function model(item){
 const shared=tiles.includes(item.type)&&!item.tint&&item.surface==null&&!['十字路口','灯控斑马线'].includes(item.type)
 if(shared&&tileCache.has(item.type)){
 const clone=tileCache.get(item.type).clone();locate(clone,item);return clone
 }

 let group=new T.Group()
 const box=(w,h,d,color,x,y,z)=>mesh(new RoundedBoxGeometry(w,h,d,1,Math.min(.09,h/4)),color,x,y,z,group)
 const ball=(rad,col,x,y,z)=>mesh(new T.SphereGeometry(rad,14,10),col,x,y,z,group)
 if(!townKit(item.type,group,box,ball))switch(item.type){case '草地':case '小花草地':lawn(group,item.type==='小花草地');break;case fireID:fireTruck(group);break;case paperID:paperHouse(group);break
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
 let a=library.find(v=>v.id===item.type),old=m;m=a.material
 for(let row of a.blocks)group.add(block(row));m=old
 let bounds=new T.Box3().setFromObject(group),center=bounds.getCenter(new T.Vector3());center.y=bounds.min.y
 group.children.forEach(p=>p.position.sub(center))
 }
 paintModel(group,item)
 if(shared){
 group.children.forEach(p=>p.userData.reusable=true)
 tileCache.set(item.type,group.clone())
 }
 locate(group,item);return group
}
function locate(g,v){g.position.set(v.x,altitude(v)+(tiles.includes(v.type)?0:.105),v.z);g.rotation.y=v.q*Math.PI/2;g.scale.setScalar(v.scale||1)}
function remember(){past.push(JSON.stringify(city));if(past.length>30)past.shift()}
function commit(){window.lanCommit?.();if(!visiting)storeList(cityKey,city)}
function dropGroup(g){while(g.children.length)dispose(g.children[0]);s.remove(g)}
function refresh(){window.resetPick?.();units.forEach(dropGroup);units=city.map(model);units.forEach(g=>s.add(g));mark(-1);commit()}

function mark(i){selected=i;window.selectionChanged?.(i)
 if($('heightBox')){
 $('heightBox').hidden=i<0
 if(i>=0){$('level').textContent=$('heightRange').value=altitude(city[i])}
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
 let a=action,v=a.v;if(a.i<0&&altitude(v)){let pt=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-altitude(v)),new T.Vector3());if(pt)p=pt}
 let step=tiles.includes(v.type)?4:.5
 for(let key of ['x','z'])v[key]=Math.max(-edge,Math.min(edge,Math.round((p[key]-a.offset[key])/step)*step))
 locate(a.g,v);if(a.i>=0){window.dragSet?.(a,false);mark(a.i)}
}
function begin(e,type,b){
 if(window.toolStart?.(e,type))return
 if(action)return
 let p=project(e);if(!p)return
 let a=action={id:e.pointerId,x:e.clientX,y:e.clientY,start:p,center:focus.clone(),angle,tilt,i:-1,offset:new T.Vector3(),b}
 if(type!=null){focus.y=altitude({type});orbit();a.v={type,x:0,z:0,q:0};a.g=model(a.v);a.g.visible=false;s.add(a.g)}
 else{
 s.updateMatrixWorld();let hit=ray.intersectObjects(units,true)[0],i=hit?units.indexOf(hit.object.parent):-1
 if(i>=0&&choice==null&&mode!=='平移'&&window.toolHit?.(i)){action=null;return}
 if(i>=0&&choice==null&&mode!=='平移'){a.i=i;mark(i);a.v={...city[i]};a.g=units[i];a.offset.set(p.x-a.v.x,0,p.z-a.v.z)}
 else if(choice!=null&&mode!=='平移'){a.v={type:choice,x:0,z:0,q:0};a.g=model(a.v);s.add(a.g);point(e)}
 else mark(-1)
 }
 e.currentTarget.setPointerCapture(e.pointerId)
}
function motion(e){
 let a=action;if(!a||a.id!==e.pointerId)return
 let dx=e.clientX-a.x,dy=e.clientY-a.y
 if(!a.moved&&Math.hypot(dx,dy)<5)return;a.moved=true
 if(a.g){a.g.visible=true;point(e)}
 else if(mode==='平移'){focus.copy(a.center);orbit();let p=project(e);if(p)focus.add(a.start.clone().sub(p)).clampScalar(-edge,edge);orbit()}
 else{angle=a.angle-dx*.009;tilt=Math.max(.15,Math.min(1.565,a.tilt+dy*.007));orbit()}
}
function finish(e){
 let a=action;if(!a||a.id!==e.pointerId)return
 action=null;if(!a.g)return
 let cancel=e.type==='pointercancel'||(a.b&&(!a.moved||e.clientY>tray.getBoundingClientRect().top))
 if(cancel){dropGroup(a.g);if(a.b&&!a.moved&&e.type!=='pointercancel'){choice=a.v.type;say('点空地放置，再拖动调整');a.b.classList.add('on')}else if(a.i>=0){units[a.i]=model(city[a.i]);s.add(units[a.i]);mark(a.i)}return}
 if(a.i>=0){if(a.moved){remember();window.dragSet?.(a,true);city[a.i]=a.v;commit()}return}
 remember();city.push(a.v);units.push(a.g);mark(city.length-1);commit();choice=null;tray.querySelectorAll('.on:not([id])').forEach(b=>b.classList.remove('on'))
}
function initTown(){library=[paperItem,fireItem,...library]
 window.outline=new T.Box3Helper(new T.Box3(),0xff7117);outline.visible=false;s.add(outline);s.add(land);document.body.className='town';bar.replaceChildren();tray.replaceChildren();side.replaceChildren(plus,minus,view,clearBtn)
 s.background=new T.Color(0xb5e7ff)
 mesh(new T.BoxGeometry(span,.5,span),0x98cf72,0,-.25,0)
 let grid=new T.GridHelper(span,span/2,0x8ac56b,0x8ac56b);grid.position.y=.005;s.add(grid)
 button(bar,'‹ 搭建',switchMode,'backBtn');button(bar,'↶ 撤销',()=>{if(past.length){city=JSON.parse(past.pop());refresh()}},'revert')
 button(bar,'转向',()=>{if(selected<0)return say('先点一个模型');remember();let v=city[selected];v.q=(v.q+1)%4;locate(units[selected],v);mark(selected);commit()},'spin')
 button(bar,'移除',()=>{if(selected<0)return say('先点一个模型');remember();city.splice(selected,1);refresh()},'removeBtn')
 button(bar,'平移',e=>{mode=mode==='平移'?'旋转':'平移';e.target.textContent=mode==='平移'?'恢复旋转':'平移';choice=null;say(mode==='平移'?'拖动地面平移视角':'拖动空地旋转视角')},'panBtn')
 button(bar,'俯视',()=>{tilt=1.565;orbit()})
 button(bar,'保存世界',()=>{if(!visiting&&storeList(cityKey,city))say('世界已保存')},'saveWorld')
 function bind(b,type){b.onpointerdown=e=>{tray.querySelectorAll('.on:not([id])').forEach(b=>b.classList.remove('on'));choice=null;mode='旋转';$('panBtn').textContent='平移';begin(e,type,b)}}
 const worlds=button(bar,'切换世界 ▾',()=>{if(storeList(cityKey,city))navigateTo('')},'realmBtn')
 bar.insertBefore(worlds,$('revert'))
 const heightBox=document.createElement('div');heightBox.id='heightBox';heightBox.hidden=true
 heightBox.innerHTML='<label>高度 <output id="level"></output></label><input type="range" id="heightRange" min="0" max="128" step=".25">'
 document.body.append(heightBox);button(heightBox,'改色 · 材质',styleDialog,'styleBtn')
 function raise(h){
 if(selected<0)return say('先选一个模型')
 let v=city[selected];v.h=Math.max(0,Math.min(128,h));locate(units[selected],v);mark(selected);commit()
 focus.y=v.h;orbit()
 }
 $('heightRange').onpointerdown=()=>remember()
 $('heightRange').oninput=e=>raise(Number(e.target.value))
 for(let dir of [1,-1])button(bar,dir>0?'升高':'降低',()=>{
 if(selected<0)return say('先选一个模型')
 remember();raise(altitude(city[selected])+dir)
 },dir>0?'upBtn':'downBtn')
 const sets=[['公路','十字路口','灯控斑马线','红绿灯','斑马线','人行道'],['水','船','树','人','车','草地','小花草地'],['飞机','云','彩虹','太阳','宇宙车']]
 let cat=0,sub=0
 const groups=[['路网',...streets],['城镇','建筑','交通','公园'],['天空宇宙']]
 sets[0]=['公路','十字路口','灯控斑马线','红绿灯','斑马线','人行道']
 function more(){
 shade.innerHTML='<section><h3>模型分类</h3></section>'
 for(const [i,list] of groups.entries()){
 let row=document.createElement('div');shade.firstChild.append(row)
 list.forEach((label,j)=>button(row,label,()=>{cat=i;sub=j;shade.replaceChildren();page()},'kit'+i+'_'+j))
 }
 button(shade.firstChild,'取消',()=>shade.replaceChildren())
 }
 function page(n=0){
 tray.replaceChildren();choice=null
 for(let [i,t] of ['道路','城镇','天空宇宙','作品库'].entries()){
 let b=button(tray,t,()=>pageCat(i),'cat'+i);b.className=i===cat?'on':'tab'
 }
 function pageCat(i){cat=i;sub=0;page()}
 button(tray,'模型图鉴',()=>openGallery(),'moreKit')
 const list=sub===0?sets[cat]:cat===0?joints.map(j=>streets[sub-1]+j):[null,houses,traffic,fixtures][sub]
 if(cat<3){
 const max=7
 if(list.length>max)button(tray,'‹',()=>page(n?0:1),'kitPrev')
 for(let t of list.slice(n*max,n*max+max))bind(button(tray,t),t)
 if(list.length>max)button(tray,'›',()=>page(n?0:1),'kitNext')
 }
 else{
 if(!library.length)button(tray,'回搭建保存作品',switchMode)
 if(library.length>4)button(tray,'‹',()=>page((n+Math.ceil(library.length/4)-1)%Math.ceil(library.length/4)))
 for(let item of library.slice(n*4,n*4+4))bind(card(tray,item),item.id)
 if(library.length>4)button(tray,'›',()=>page((n+1)%Math.ceil(library.length/4)))
 }
 }
 page();refresh();if(!visiting&&sessionStorage.paperPlace){let f=sessionStorage.paperPlace===fireID;sessionStorage.removeItem("paperPlace");cat=3;page();choice=f?fireID:paperID;setTimeout(()=>say("点空地放下"+(f?fireItem:paperItem).name),150)}onresize=()=>{r.setSize(innerWidth,innerHeight);orbit()};onresize()
 plus.onclick=()=>{zoom=Math.min(5,zoom*1.25);orbit()};minus.onclick=()=>{zoom=Math.max(.065,zoom/1.25);orbit()}
 view.onclick=()=>{
 angle=.52;tilt=.64
 const top=Math.max(0,...city.map(altitude))
 focus.set(0,top/2,0);zoom=activeWorld.template!=null?.65:14/(14+top*.46);orbit()
 };view.onclick()
 el.onpointerdown=e=>begin(e);el.onpointermove=el.onpointerup=el.onpointercancel=null
 window.addEventListener('pointermove',motion);window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish)
 say(activeWorld.name+' · 拖动空地旋转视角')
}




