// A compact indexed mask stores the model without retaining the source photo.
function traceDrawing(ctx,n,threshold,rect={x:0,y:0,w:n,h:n}){
 const rgba=ctx.getImageData(0,0,n,n).data,mask=new Uint8Array(n*n)
 const light=Array.from(mask,(_,i)=>(rgba[4*i]+rgba[4*i+1]+rgba[4*i+2])/3)
 const left=Math.round(rect.x),top=Math.round(rect.y),right=Math.round(rect.x+rect.w),bottom=Math.round(rect.y+rect.h)
 const inside=(x,y)=>x>=left&&x<right&&y>=top&&y<bottom
 const paper=[]
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)paper.push(light[y*n+x])
 paper.sort((a,b)=>a-b)
 const white=paper[Math.floor(paper.length*.88)]
 const tint=[0,0,0]
 let count=0
 for(let i=0;i<light.length;i++)if(inside(i%n,Math.floor(i/n))&&light[i]>=white){
 for(let c=0;c<3;c++)tint[c]+=rgba[i*4+c]-light[i]
 count++
 }
 // Exclude dark surfaces connected to the photo edge, without cutting enclosed ink.
 const outside=new Uint8Array(n*n),queue=[]
 function visit(x,y){
 const i=x+y*n
 if(inside(x,y)&&!outside[i]&&light[i]<white*.54){outside[i]=1;queue.push(i)}
 }
 for(let x=left;x<right;x++){visit(x,top);visit(x,bottom-1)}
 for(let y=top;y<bottom;y++){visit(left,y);visit(right-1,y)}
 for(const i of queue){const x=i%n,y=Math.floor(i/n);visit(x-1,y);visit(x+1,y);visit(x,y-1);visit(x,y+1)}
 for(const i of queue)for(const j of [i-1,i+1,i-n,i+n])if(!outside[j])outside[j]=2
 queue.length=0
 // Sample nearby bright paper to compensate for warm lighting and gradual shadows.
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
 const i=y*n+x
 if(outside[i])continue
 const samples=[]
 for(let v=y-6;v<=y+6;v+=2)for(let u=x-6;u<=x+6;u+=2)
 if(inside(u,v)&&!outside[v*n+u])samples.push(v*n+u)
 samples.sort((a,b)=>light[b]-light[a])
 const ref=samples[Math.floor(samples.length*.15)]
 const correction=Math.max(0,Math.min(1,(light[ref]/white-.55)*5))
 const diff=[0,1,2].map(c=>white+(light[ref]-white)*correction+tint[c]/count-rgba[4*i+c])
 const contrast=Math.max(...diff)-Math.min(...diff)
 if(Math.max(diff.reduce((a,b)=>a+b)/3,contrast*1.4)>threshold){
 const [r,g,b]=diff.map(d=>Math.round(Math.min(255,Math.max(0,white-d))/51))
 mask[i]=2+36*r+6*g+b
 }
 }
 // Remove tiny disconnected specks while preserving thin strokes.
 const seen=new Uint8Array(mask.length)
 for(let i=0;i<mask.length;i++)if(mask[i]&&!seen[i]){
 const group=[i];seen[i]=1
 for(const j of group)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
 const k=j+dy*n+dx
 if(j%n+dx>=0&&j%n+dx<n&&mask[k]&&!seen[k]){seen[k]=1;group.push(k)}
 }
 if(group.length<4)for(const j of group)mask[j]=0
 }
 let l=n,t=n,r=-1,b=-1
 for(let i=0;i<mask.length;i++){
 const x=i%n,y=Math.floor(i/n)
 if(mask[i]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 else if(!x||!y||x===n-1||y===n-1){queue.push(i);mask[i]=255}
 }
 if(r-l<2||b-t<2)return null
 for(let i of queue)for(let j of [i-1,i+1,i-n,i+n])if(mask[j]===0){mask[j]=255;queue.push(j)}
 let bytes=''
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
 const v=mask[x+y*n];bytes+=String.fromCharCode(v===255?0:v||1)
 }
 return {w:r-l+1,h:b-t+1,pixels:btoa(bytes)}
}
function drawingMesh(a){
 const {w,h,pixels}=a.drawing,data=atob(pixels)
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>96||h>96||data.length!==w*h)throw Error('无效画稿')
 const pos=[],colors=[],uv=[],step=5/Math.max(w,h),depth=(a.rounded?5/80:step)*(a.depth||10)/2
 // All adjacent faces share the same rounded corner positions, including the back.
 const occupied=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&data.charCodeAt(y*w+x)>0
 const corners=new Map()
 function corner(x,y,sign){
 const id=y*(w+1)+x
 if(!corners.has(id)){
 let dx=0,dy=0,count=0
 if(a.rounded)for(const u of [-1,1])for(const v of [-1,1])if(occupied(x+(u-1)/2,y+(v-1)/2)){dx+=u;dy+=v;count++}
 const shift=count===1?.31:count===3?.19:0
 const bevel=count&&count<4?Math.min(step*.82,depth*.45):0
 corners.set(id,[(x+dx*shift-w/2)*step,(h-y-dy*shift)*step,depth-bevel])
 }
 const [u,v,d]=corners.get(id);return [u,v,d*sign]
 }
 const rgb=new T.Color(),trim=new T.Color(0xffe6bf)
 // A single trim colour prevents edge noise from stretching into long stripes.
 const histogram=new Uint16Array(218)
 let dominant=1
 for(let i=0;i<data.length;i++){
 const k=data.charCodeAt(i)
 if(k>1&&++histogram[k]>histogram[dominant])dominant=k
 }
 function color(k){
 const v=k-2
 return k===1?0xfff4d9:Math.floor(v/36)*51*65536+Math.floor(v/6)%6*51*256+v%6*51
 }
 trim.lerp(new T.Color(color(dominant)),.74)
 function face(A,B,C,D,shade=1){
 for(let p of [A,B,C,A,C,D]){
 pos.push(...p);colors.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);uv.push((p[0]+p[2])*.25,p[1]*.25)
 }
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=x+y*w,k=data.charCodeAt(i);if(!k)continue
 rgb.setHex(color(k))
 const A=corner(x,y+1,1),B=corner(x+1,y+1,1),C=corner(x+1,y,1),D=corner(x,y,1)
 const E=corner(x,y+1,-1),F=corner(x+1,y+1,-1),G=corner(x+1,y,-1),H=corner(x,y,-1)
 face(A,B,C,D);face(F,E,H,G)
 if(a.rounded)rgb.copy(trim)
 const side=a.rounded?.86:.52
 if(!occupied(x-1,y))face(E,A,D,H,side)
 if(!occupied(x+1,y))face(B,F,G,C,side)
 if(!occupied(x,y-1))face(D,C,G,H,side)
 if(!occupied(x,y+1))face(E,F,B,A,side)
 }
 const geo=new T.BufferGeometry()
 for(let [key,arr,size] of [['position',pos,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 geo.computeVertexNormals()
 const mat=new T.MeshPhongMaterial({vertexColors:true,map:[wood,felt,null,null][a.material],shininess:[12,2,85,42][a.material],specular:a.material===2?0xcccccc:0x171717})
 const part=new T.Mesh(geo,mat);part.castShadow=part.receiveShadow=true;part.userData.motion=a.motion
 return part
}
function drawingStudio(){
 shade.innerHTML=`<section id="drawPane"><div><h3>我的画变立体</h3>
 <p>在照片上拖框，只留下你的画</p>
 <input type="file" hidden accept="image/*" capture="environment" id="camera22">
 <input type="file" hidden accept="image/*" id="album22">
 <div id="take22"></div><canvas id="sample22" width="384" height="384"></canvas>
 <label>去背景 <input id="cut22" type="range" min="15" max="155" value="40"></label>
 <label>厚度 <input id="depth22" type="range" min="3" max="44" value="12"></label></div>
 <div><input maxlength="14" id="name22" placeholder="给作品起个名字"><div id="stage22"></div>
 <p id="note22">拍照或选择一张画</p>
 <select id="mat22"><option>实木</option><option>毛毡</option><option>金属</option><option>塑料</option></select>
 <select id="move22"><option>静止</option><option>蹦蹦跳</option><option>转圈圈</option><option>飞来飞去</option></select>
 <div id="save22"></div></div></section>`
 const pane=$('drawPane'),ctx=$('sample22').getContext('2d',{willReadFrequently:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3.5,-3.5,.1,50)
 camera.position.set(0,3,10);camera.lookAt(0,0,0)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setSize(320,280,false)
 $('stage22').append(renderer.domElement)
 const key=new T.DirectionalLight(0xfff7ed,.58);key.position.set(4,7,6);scene.add(key,new T.HemisphereLight(0xffffff,0xffede0,.55))
 const photo=document.createElement('canvas'),small=document.createElement('canvas')
 photo.width=photo.height=384;small.width=small.height=96
 const mini=small.getContext('2d',{willReadFrequently:true}),view=ctx.canvas
 let full,crop,start
 function show(rect){
 ctx.drawImage(photo,0,0)
 if(rect!==full){
 ctx.fillStyle='#12373899';ctx.fillRect(0,0,384,384)
 ctx.drawImage(photo,rect.x,rect.y,rect.w,rect.h,rect.x,rect.y,rect.w,rect.h)
 ctx.strokeStyle='#22edb4';ctx.lineWidth=4;ctx.strokeRect(rect.x,rect.y,rect.w,rect.h)
 }
 }
 function point(e){
 const box=view.getBoundingClientRect()
 return [Math.max(full.x,Math.min(full.x+full.w,(e.clientX-box.left)*384/box.width)),Math.max(full.y,Math.min(full.y+full.h,(e.clientY-box.top)*384/box.height))]
 }
 function selection(e){
 const [x,y]=point(e),[a,b]=start
 return {x:Math.min(a,x),y:Math.min(b,y),w:Math.abs(a-x),h:Math.abs(b-y)}
 }
 view.onpointerdown=e=>{if(loaded&&!start){start=point(e);view.setPointerCapture(e.pointerId)}}
 view.onpointermove=e=>{if(start&&view.hasPointerCapture(e.pointerId))show(selection(e))}
 view.onpointerup=e=>{
 if(!start||!view.hasPointerCapture(e.pointerId))return
 const r=selection(e);start=null
 if(r.w>=20&&r.h>=20)crop=r
 show(crop);update()
 }
 view.onpointercancel=()=>{start=null;if(loaded)show(crop)}
 let part,item,loaded=false,rotation=-.38
 function release(){if(part){dispose(part);part=null}}
 let drawing
 function update(retrace=true){
 if(!loaded)return
 release()
 if(retrace){
 const scale=96/Math.max(crop.w,crop.h),w=crop.w*scale,h=crop.h*scale
 mini.fillStyle='white';mini.fillRect(0,0,96,96)
 mini.drawImage(photo,crop.x,crop.y,crop.w,crop.h,0,0,w,h)
 drawing=traceDrawing(mini,96,+$('cut22').value,{x:0,y:0,w,h})
 }
 save.disabled=!drawing
 $('note22').textContent=drawing?'左右拖动预览 · 运行时播放动作':'没有找到轮廓，试试调低去背景'
 if(!drawing)return
 item={rounded:true,drawing,blocks:[],depth:+$('depth22').value,material:$('mat22').selectedIndex,motion:$('move22').selectedIndex}
 part=drawingMesh(item);scene.add(part);part.position.y=-2.5*drawing.h/Math.max(drawing.w,drawing.h)
 }
 for(let id of ['cut22','depth22','mat22','move22'])$(id).oninput=()=>update(id==='cut22')
 for(let [id,label] of [['camera22','拍照'],['album22','相册']]){
 const input=$(id)
 button($('take22'),label,()=>input.click())
 input.onchange=async()=>{
 const file=input.files[0];if(!file)return
 input.value=''
 let bitmap
 try{
 bitmap=await createImageBitmap(file,{resizeWidth:640,resizeQuality:'high'})
 if(!pane.isConnected)return
 const scale=384/Math.max(bitmap.width,bitmap.height),w=bitmap.width*scale,h=bitmap.height*scale
 const src=photo.getContext('2d')
 src.fillStyle='white';src.fillRect(0,0,384,384);src.drawImage(bitmap,(384-w)/2,(384-h)/2,w,h)
 crop=full={x:(384-w)/2,y:(384-h)/2,w,h};show(full)
 loaded=true;update()
 }catch{if(pane.isConnected)$('note22').textContent='图片读取失败，请换一张照片'}
 finally{bitmap?.close();if(navigator.userAgent.includes('WonderLAN'))prompt('acorn.photo.done','')}
 }
 }
 button($('take22'),'重置框选',()=>{if(loaded){crop=full;show(full);update()}})
 button($('save22'),'返回',openGallery)
 const save=button($('save22'),'放入世界',()=>{
 if(!part)return
 const saved=JSON.parse(readRecord('models')||'[]')
 item.id=Date.now();item.name=$('name22').value.trim()||'我的画 '+(saved.length+1)
 if(storeList('models',[...saved,item])){library.push(item);pickType(item.id)}
 },'place22');save.disabled=true
 const canvas=renderer.domElement
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))rotation+=e.movementX*.018}
 function draw(t){
 if(!pane.isConnected){release();renderer.dispose();renderer.forceContextLoss();return}
 if(part){
 part.rotation.y=rotation+(item.motion===2?t*.001:0)
 part.position.x=item.motion===3?Math.sin(t*.002)*.7:0
 part.position.y=-2.5*item.drawing.h/Math.max(item.drawing.w,item.drawing.h)+(item.motion===1||item.motion===3?.5*Math.abs(Math.sin(t*.003)):0)
 }
 renderer.render(scene,camera);requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
