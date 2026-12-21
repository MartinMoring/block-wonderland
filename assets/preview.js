let composite=null
if(town){
 const open=button(bar,'合成预览',showComposite,'previewBtn')
 bar.insertBefore(open,$('upBtn'))
}
function showComposite(){
 if(composite||action)return
 const records=['city','skyCity','spaceCity'].map((key,i)=>i===realm?city:JSON.parse(localStorage[key]||'[]'))
 const stage=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.1,1500)
 stage.add(new T.HemisphereLight(0xfffaff,0xffdfbb,.75))
 const light=new T.DirectionalLight(0xffeed7,.64);light.position.set(-7,17,9);light.castShadow=true
 Object.assign(light.shadow.camera,{left:-42,right:42,top:42,bottom:-42,far:150});light.position.multiplyScalar(3);light.shadow.normalBias=.035;light.shadow.mapSize.set(1024,1024);stage.add(light)
 const bg=document.createElement('canvas');bg.width=1500;bg.height=900
 const ctx=bg.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,900)
 ;['#0b102d','#363574','#518fdd','#a2dffa','#f8edce'].forEach((col,i)=>grad.addColorStop(i/4,col))
 ctx.fillStyle=grad;ctx.fillRect(0,0,1500,900)
 for(let i=0;i<420;i++){let y=Math.random()*415;ctx.fillStyle='rgba(255,250,217,'+(1-y/420)+')';ctx.beginPath();ctx.arc(Math.random()*1500,y,Math.random()*1.8,0,7);ctx.fill()}
 stage.background=new T.CanvasTexture(bg)
 mesh(new RoundedBoxGeometry(64,1,64,2,.4),0x92cc71,0,-.5,0,stage)
 let base=0,all=new T.Box3(),boxes=[],models=[]
 records.forEach((list,i)=>{
  let bounds=new T.Box3()
  for(let v of list){
   let g=model({...v,h:v.h??(v.type==='宇宙车'?(i===2?2:0):altitude(v))})
   g.position.y+=base;stage.add(g);models.push(g);bounds.expandByObject(g)
  }
  if(!list.length)bounds.setFromCenterAndSize(new T.Vector3(0,base,0),new T.Vector3(6,1,6))
  boxes.push(bounds);all.union(bounds);base=Math.max(base+13,bounds.max.y+5)
 })
 all.expandByPoint(new T.Vector3(0,0,0))
 const top=document.createElement('nav'),bottom=document.createElement('footer')
 top.id='previewTop';bottom.id='previewBottom';document.body.append(top,bottom)
 document.body.classList.add('preview')
 let az=.42,pitch=.24,scale=1,center=new T.Vector3(),range=20,active=-1,grab=null,spin=false,last=0
 function cameraFrame(){
  let t=performance.now();if(spin)az+=Math.min(60,t-last)*.00022;last=t
  let h=range/scale,w=h*innerWidth/innerHeight
  Object.assign(eye,{left:-w,right:w,top:h,bottom:-h})
  eye.position.set(Math.sin(az)*Math.cos(pitch),Math.sin(pitch),Math.cos(az)*Math.cos(pitch)).multiplyScalar(600).add(center)
  eye.lookAt(center);eye.updateProjectionMatrix();r.render(stage,eye)
 }
 function fit(i){
  active=i;let b=i<0?all:boxes[i];b.getCenter(center)
  let d=b.getSize(new T.Vector3()),width=Math.hypot(d.x,d.z)
  pitch=i<0?.24:.55;scale=1
  range=Math.max(i<0?16:7,(d.y+width*Math.sin(pitch))*.82,width*innerHeight/innerWidth*.64)
  for(let [j,btn] of [...bottom.children].entries())btn.classList.toggle('on',j===i+1)
 }
 function exit(){
  composite=null;top.remove();bottom.remove();document.body.classList.remove('preview')
  stage.traverse(p=>{if(p.isMesh){p.geometry.dispose();p.material.dispose()}})
  stage.background.dispose();light.shadow.map?.dispose();el.onpointerdown=old;el.onpointermove=el.onpointerup=el.onpointercancel=null
  el.removeEventListener('wheel',wheel);orbit()
 }
 button(top,'‹ 返回编辑',exit,'exitPreview')
 button(top,'自动环绕',e=>{spin=!spin;e.target.classList.toggle('on',spin)},'autoSpin')
 button(top,'－',()=>scale=Math.max(.3,scale/1.25))
 button(top,'＋',()=>scale=Math.min(10,scale*1.25))
 button(top,'复位',()=>{az=.42;fit(-1)})
 ;['全景','地面','天空','宇宙'].forEach((label,i)=>button(bottom,label+(i?' · '+records[i-1].length:''),()=>fit(i-1)))
 const old=el.onpointerdown
 el.onpointerdown=e=>{if(grab)return;spin=false;$('autoSpin').classList.remove('on');grab={x:e.clientX,y:e.clientY,az,pitch,id:e.pointerId};el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(grab&&grab.id===e.pointerId){az=grab.az-(e.clientX-grab.x)*.009;pitch=Math.max(.025,Math.min(1.56,grab.pitch+(e.clientY-grab.y)*.006))}}
 el.onpointerup=el.onpointercancel=e=>{if(grab&&grab.id===e.pointerId)grab=null}
 function wheel(e){scale=Math.min(10,Math.max(.3,scale*Math.exp(-e.deltaY*.001)))}
 el.addEventListener('wheel',wheel)
 fit(-1);composite={cameraFrame,models,boxes}
 say(models.length?'拖动旋转 · 点击下方世界名称拉近查看':'三个世界还是空的，先回去摆放模型吧')
}
window.previewFrame=()=>{if(!composite)return false;composite.cameraFrame();return true}
