// A compact indexed mask stores the model without retaining the source photo.
function traceDrawing(ctx,n,threshold){
 const rgba=ctx.getImageData(0,0,n,n).data,mask=new Uint8Array(n*n),paper=[]
 for(let i=0;i<mask.length;i++)paper.push((rgba[i*4]+rgba[i*4+1]+rgba[i*4+2])/3)
 paper.sort((a,b)=>a-b)
 const white=paper[Math.floor(paper.length*.88)]
 for(let i=0;i<mask.length;i++){
 const r=rgba[4*i],g=rgba[4*i+1],b=rgba[4*i+2]
 if(Math.max(white-(r+g+b)/3,1.45*(Math.max(r,g,b)-Math.min(r,g,b)))>threshold)
 mask[i]=2+36*Math.round(r/51)+6*Math.round(g/51)+Math.round(b/51)
 }
 // Remove isolated dust, then fill enclosed paper, keeping the exterior transparent.
 const copy=mask.slice(),queue=[]
 let l=n,t=n,r=-1,b=-1
 for(let i=0;i<mask.length;i++){
 const x=i%n,y=Math.floor(i/n)
 if(mask[i]&&![i-1,i+1,i-n,i+n,i-n-1,i-n+1,i+n-1,i+n+1].some(j=>copy[j]))mask[i]=0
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
 const pos=[],colors=[],uv=[],step=5/Math.max(w,h),depth=step*(a.depth||10)/2
 const rgb=new T.Color()
 function face(A,B,C,D){
 for(let p of [A,B,C,A,C,D]){
 pos.push(...p);const shade=A[2]===B[2]&&B[2]===C[2]?1:.52;colors.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);uv.push((p[0]+p[2])*.25,p[1]*.25)
 }
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=x+y*w,k=data.charCodeAt(i);if(!k)continue
 const v=k-2
 rgb.setHex(k===1?0xfff4d9:Math.floor(v/36)*51*65536+Math.floor(v/6)%6*51*256+v%6*51)
 const l=(x-w/2)*step,r=l+step,t=(h-y)*step,b=t-step,f=depth,z=-depth
 const A=[l,b,f],B=[r,b,f],C=[r,t,f],D=[l,t,f],E=[l,b,z],F=[r,b,z],G=[r,t,z],H=[l,t,z]
 face(A,B,C,D);face(F,E,H,G)
 if(!x||!data.charCodeAt(i-1))face(E,A,D,H)
 if(x===w-1||!data.charCodeAt(i+1))face(B,F,G,C)
 if(!data.charCodeAt(i-w))face(D,C,G,H)
 if(!data.charCodeAt(i+w))face(E,F,B,A)
 }
 const geo=new T.BufferGeometry()
 for(let [key,arr,size] of [['position',pos,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 geo.computeVertexNormals()
 const mat=new T.MeshPhongMaterial({vertexColors:true,map:[wood,felt,null,null][a.material],shininess:[12,2,85,42][a.material],specular:a.material===2?0xcccccc:0x333333})
 const part=new T.Mesh(geo,mat);part.castShadow=part.receiveShadow=true;part.userData.motion=a.motion
 return part
}
function drawingStudio(){
 shade.innerHTML=`<section id="drawPane"><div><h3>我的画变立体</h3>
 <p>白纸铺平，画面尽量占满照片</p>
 <input type="file" hidden accept="image/*" capture="environment" id="camera22">
 <input type="file" hidden accept="image/*" id="album22">
 <div id="take22"></div><canvas id="sample22" width="80" height="80"></canvas>
 <label>去背景 <input id="cut22" type="range" min="15" max="155" value="62"></label>
 <label>厚度 <input id="depth22" type="range" min="3" max="32" value="12"></label></div>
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
 const key=new T.DirectionalLight(0xfff7ed,.86);key.position.set(4,7,6);scene.add(key,new T.HemisphereLight(0xffffff,0xffede0,.88))
 let part,item,loaded=false,rotation=-.38
 function release(){if(part){dispose(part);part=null}}
 function update(){
 if(!loaded)return
 release()
 const drawing=traceDrawing(ctx,80,+$('cut22').value)
 save.disabled=!drawing
 $('note22').textContent=drawing?'左右拖动预览 · 运行时播放动作':'没有找到轮廓，试试调低去背景'
 if(!drawing)return
 item={drawing,blocks:[],depth:+$('depth22').value,material:$('mat22').selectedIndex,motion:$('move22').selectedIndex}
 part=drawingMesh(item);scene.add(part);part.position.y=-2.5*drawing.h/Math.max(drawing.w,drawing.h)
 }
 for(let id of ['cut22','depth22','mat22','move22'])$(id).oninput=update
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
 const scale=80/Math.max(bitmap.width,bitmap.height),w=bitmap.width*scale,h=bitmap.height*scale
 ctx.fillStyle='white';ctx.fillRect(0,0,80,80);ctx.drawImage(bitmap,(80-w)/2,(80-h)/2,w,h)
 loaded=true;update()
 }catch{if(pane.isConnected)$('note22').textContent='图片读取失败，请换一张照片'}
 finally{bitmap?.close();if(navigator.userAgent.includes('WonderLAN'))prompt('acorn.photo.done','')}
 }
 }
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
