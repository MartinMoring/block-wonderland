function useModel(type){
 if(visiting)return
 const recent=JSON.parse(localStorage.recent23||'[]')
 localStorage.recent23=JSON.stringify([type,...recent.filter(t=>t!==type)].slice(0,18))
}
function boxSelect(){
 if(visiting&&viewOnly)return
 choice=null
 if($('paint').textContent.startsWith('结束'))$('paint').click()
 say('拖出方框，圈住想一起操作的模型')
 const pad=document.createElement('div'),box=document.createElement('div')
 pad.id='marquee';pad.append(box);document.body.append(pad)
 button(pad,'取消框选',()=>pad.remove())
 pad.onpointerdown=e=>{
 if(e.target!==pad)return
 const x=e.clientX,y=e.clientY
 pad.setPointerCapture(e.pointerId)
 pad.onpointermove=p=>{
 Object.assign(box.style,{left:Math.min(x,p.clientX)+'px',top:Math.min(y,p.clientY)+'px',width:Math.abs(x-p.clientX)+'px',height:Math.abs(y-p.clientY)+'px'})
 }
 pad.onpointercancel=()=>pad.remove()
 pad.onpointerup=p=>{
 pad.onpointermove(p)
 const rect=box.getBoundingClientRect()
 pad.remove();tip.style.display='none'
 const indexes=[]
 units.forEach((g,i)=>{
 const v=new T.Box3().setFromObject(g).getCenter(new T.Vector3()).project(cam)
 const X=(1+v.x)*innerWidth/2,Y=(1-v.y)*innerHeight/2
 if(X>=rect.left&&X<=rect.right&&Y>=rect.top&&Y<=rect.bottom&&!reserved.has(city[i].uid))indexes.push(i)
 })
 chooseMany(indexes)
 }
 }
}
function previewPlacement(a){
 const ids=a.i<0?[]:currentSet()
 if(!a.preview){
 const parts=[]
 for(const g of a.i<0?[a.g]:ids.map(i=>units[i]))for(const p of g.children){
 const old=p.material
 if(!old?.color)continue
 p.material=old.clone();p.material.transparent=true;p.material.opacity=.62
 parts.push([p,old])
 }
 const frame=new T.Box3Helper(new T.Box3(),0x009953);s.add(frame)
 const guide=new T.AxesHelper(5);s.add(guide)
 a.preview={guide,frame,parts,bounds:new Map()}
 }
 const {frame,parts}=a.preview
 a.preview.guide.position.copy(a.g.position);frame.box.makeEmpty();a.invalid=false
 const targets=a.i<0?[[a.v,a.g]]:ids.map(i=>[i===a.i?a.v:city[i],units[i]])
 for(const [v,g] of targets){
 const bounds=new T.Box3().setFromObject(g)
 frame.box.union(bounds)
 if(Math.abs(g.position.x)>edge||Math.abs(g.position.z)>edge||bounds.max.y>160||a.tooHigh)a.invalid=true
 for(let i=0;i<city.length&&!a.invalid;i++){
 if(ids.includes(i))continue
 const other=city[i]
 if(tiles.includes(v.type)||tiles.includes(other.type)){
 if(tiles.includes(v.type)&&tiles.includes(other.type)&&other.x===g.position.x&&other.z===g.position.z&&Math.abs(altitude(other)-altitude(v))<.05)a.invalid=true
 continue
 }
 if(isBrick(v.type)&&isBrick(other.type)&&!v.group&&ids.length<=1&&a.snapped)continue
 let b=a.preview.bounds.get(i)
 if(!b){b=new T.Box3().setFromObject(units[i]);a.preview.bounds.set(i,b)}
 if(bounds.clone().intersect(b).getSize(new T.Vector3()).toArray().every(d=>d>.06))a.invalid=true
 }
 }
 const color=a.invalid?0xec3434:0x0ac46c
 frame.box.expandByScalar(.05);frame.material.color.setHex(color)
 for(const [p,old] of parts)p.material.color.copy(old.color).lerp(frame.material.color,.48)
}
function endPlacement(a){
 if(!a.preview)return
 const {parts,frame}=a.preview
 for(const [p,old] of parts){p.material.dispose();p.material=old}
 dispose(a.preview.guide);dispose(frame)
}
function updateRoads(keys){
 for(const v of connectRoads(city,keys)){
 const i=city.indexOf(v);dropGroup(units[i]);units[i]=model(v);s.add(units[i])
 }
}
function repeatModels(){
 const ids=currentSet(),box=new T.Box3()
 ids.forEach(i=>box.expandByObject(units[i]))
 shade.innerHTML='<section><h3>连续复制</h3><p>份数 <select id="copies23"></select> 间隔 <select id="gap23"></select></p></section>'
 const pane=shade.firstChild
 for(let i=1;i<=20;i++)$('copies23').add(new Option(i,i))
 $('copies23').value='4'
 for(let i=0;i<=5;i++)$('gap23').add(new Option(i,i))
 for(const [axis,dir] of [['x',1],['x',-1],['z',1],['z',-1],['h',1]]){
 button(pane,(dir>0?'+':'−')+(axis==='h'?'Y':axis.toUpperCase()),()=>{
 const copies=[],k=axis==='h'?'y':axis,delta=(Math.ceil((box.max[k]-box.min[k]-.001)*4)/4+Number($('gap23').value))*dir
 for(let n=1;n<=Number($('copies23').value);n++){
 const groups=new Map()
 for(const i of ids){
 const v={...city[i]};delete v.uid
 if(v.group){if(!groups.has(v.group))groups.set(v.group,roomID());v.group=groups.get(v.group)}
 v[axis]=(axis==='h'?altitude(v):v[axis])+delta*n
 if(Math.abs(v.x)>edge||Math.abs(v.z)>edge||altitude(v)>128)return say('超出世界，请减少份数')
 if(city.some(b=>b.x===v.x&&b.z===v.z&&altitude(b)===altitude(v)&&tiles.includes(v.type)===tiles.includes(b.type)))return say('这里有模型，请换方向')
 copies.push(v)
 }
 }
 dismiss();remember();city.push(...copies);refresh();chooseMany(copies.map(v=>city.indexOf(v)))
 },'repeat'+axis+(dir>0?'Plus':'Minus'))
 }
 button(pane,'取消',dismiss)
}
function alignment(edit){
 const ids=currentSet()
 if(ids.length<2)return say('请先框选两个以上的模型')
 shade.innerHTML='<section><h3>一键对齐</h3></section>'
 const pane=shade.firstChild
 for(const [name,key,space] of [['横排','z'],['竖排','x'],['同高','h'],['横向等距','x',1],['纵向等距','z',1]]){
 button(pane,name,()=>{
 dismiss()
 edit(items=>{
 const read=v=>key==='h'?altitude(v):v[key]
 const ordered=[...items].sort((a,b)=>read(a)-read(b)),start=read(ordered[0]),end=read(ordered.at(-1)),anchor=read(city[selected])
 ordered.forEach((v,i)=>v[key]=space?start+(end-start)*i/(ordered.length-1):anchor)
 })
 })
 }
 button(pane,'取消',dismiss)
}

function array56(){
 const ids=currentSet(),pane=roomPanel('镜像和阵列')
 explain(pane,'以选中物为起点，设置数量和间距。圆形使用间距作为半径。')
 const field=values=>{const e=document.createElement('select');for(const n of values)e.add(new Option(n,n));pane.append(e);return e}
 const count=field([3,4,5,6,8]),gap=field([4,1,2,3,6,8,12])
 function make(mode){
 const n=+count.value,d=+gap.value,base=city[selected],out=[]
 for(let j=1;j<(mode===0?2:mode===1?n*n:n);j++){
 const angle=j*2*Math.PI/n,groups=new Map()
 for(const i of ids){
 const v={...city[i]};delete v.uid
 if(v.group){if(!groups.has(v.group))groups.set(v.group,roomID());v.group=groups.get(v.group)}
 if(!mode){v.x=2*base.x+d-v.x;v.q=(4-v.q)%4}
 if(mode===1){v.x+=j%n*d;v.z+=Math.floor(j/n)*d}
 if(mode===2){v.x+=d*Math.sin(angle);v.z+=d*(1-Math.cos(angle))}
 if(Math.abs(v.x)>edge||Math.abs(v.z)>edge)return explain(pane,'超出边界，请减小间距')
 out.push(v)
 }}
 dismiss();remember();city.push(...out);refresh();chooseMany(out.map(v=>city.indexOf(v)))
 }
 ;['左右镜像','方阵','圆环'].forEach((s,i)=>button(pane,s,()=>make(i)))
 button(pane,'返回',dismiss)
}

function filter57(h){
 window.cut57=h
 units.forEach((g,i)=>{
 g.userData.upper=h!=null&&altitude(city[i])>h
 for(const p of g.children){
 if(p.original57){p.material.dispose();p.material=p.original57;delete p.original57}
 if(g.userData.upper){p.original57=p.material;p.material=p.material.clone();p.material.transparent=true;p.material.opacity=.14;p.material.depthWrite=false}
 }
 })
 awake()
}
function layer57(){
 const pane=roomPanel('测量与分层'),bounds=new T.Box3()
 currentSet().forEach(i=>bounds.expandByObject(units[i]))
 explain(pane,'宽 × 高 × 深  '+bounds.getSize(new T.Vector3()).toArray().map(n=>n.toFixed(2)).join(' × '))
 button(pane,'淡化上层',()=>{filter57(altitude(city[selected]));dismiss()})
 button(pane,'恢复全部',()=>{filter57(null);dismiss()})
 button(pane,'关闭',dismiss)
}

function blue60(i){
 const v=city[i],a=library.find(m=>m.id===v.type)
 if(!a?.blocks.length||v.group||v.locked||reserved.has(v.uid))return say('请选未锁定的独立作品')
 const rows=a.blocks.map(([n,x,z,q,h,c,style])=>({type:'brick:'+n,x,z,q,h,surface:a.material,...style}))
 const box=new T.Box3()
 rows.forEach(o=>{const g=model(o);box.expandByObject(g);dropGroup(g)})
 const center=box.getCenter(new T.Vector3()),angle=v.q*Math.PI/2,f=v.scale||1
 let base=altitude(v)
 for(const o of rows){
 const x=o.x-center.x,z=o.z-center.z
 o.x=v.x+f*(x*Math.cos(angle)+z*Math.sin(angle));o.z=v.z+f*(z*Math.cos(angle)-x*Math.sin(angle))
 o.q=(o.q+v.q)%4;o.scale=(o.scale||1)*f
 o.h=Math.max(0,(o.h-box.min.y+.105)*f)
 base=Math.max(base,elevation(o.x,o.z)-o.h)
 }
 if(rows.some(o=>Math.max(Math.abs(o.x),Math.abs(o.z))>edge||base+o.h>128))return say('请移到空旷位置')
 const supports=[]
 for(const o of rows){
 o.h+=base
 if(o.h>base+.02)continue
 for(let y=base-1;y>=0&&y>=elevation(o.x,o.z);y--)supports.push({type:'brick:0',q:0,x:o.x,z:o.z,h:y})
 }
 remember();city.splice(i,1,...supports,...rows);refresh();chooseMany(rows.map(r=>city.indexOf(r)))
}
