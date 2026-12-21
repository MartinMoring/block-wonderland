const designs=visiting?[]:JSON.parse(readRecord('brickDesigns')||'[]')
if(visiting)for(const d of incoming.designs)designs[d.id-7]=d
function registerBrick(d){
 const xs=d.cells.map(p=>p[0]),zs=d.cells.map(p=>p[1])
 dims[d.id]=[Math.max(...xs)-Math.min(...xs)+1,d.height,Math.max(...zs)-Math.min(...zs)+1]
}

function footprint(t,q){
 const [w,h,d]=dims[t],custom=designs[t-7]
 const list=custom?custom.cells:Array.from({length:w*d},(_,i)=>[i%w,Math.floor(i/w)])
 return list.map(([x,z])=>{
 x-=(w-1)/2;z-=(d-1)/2
 for(let i=0;i<q;i++)[x,z]=[z,-x]
 return [x,z]
 })
}
function solidCells(t,q){
 const d=designs[t-7],height=d?.layered?1:dims[t][1]
 return footprint(t,q).map(([x,z],i)=>[x,z,d?.cells[i][2]||0,height])
}
function contact(t,q,x,z,a,u,b,j,y){
 const below=solidCells(a,u)
 let top=0
 for(let [dx,dz,dy] of solidCells(t,q))for(let [i,l,k,h] of below){
 if(Math.abs(x+dx-b-i)<.99&&Math.abs(z+dz-j-l)<.99)top=Math.max(top,y+k+h-dy)
 }
 return top
}
function brickGeometry(t){
 const type=designs[t-7].kind
 if(type==='球体')return new T.SphereGeometry(.995,24,16)
 if(type==='圆锥')return new T.ConeGeometry(.995,2,24)
 if(type==='六角柱')return new T.CylinderGeometry(.99,.99,2,6)
 const pieces=solidCells(t,0).map(([x,z,y,h])=>new RoundedBoxGeometry(.994,h-.008,.994,1,.035).translate(x,y+(h-dims[t][1])/2,z))
 const g=new T.BufferGeometry()
 for(let attr of ['position','normal','uv']){
 const first=pieces[0].attributes[attr],buf=new Float32Array(first.array.length*pieces.length)
 pieces.forEach((piece,i)=>buf.set(piece.attributes[attr].array,first.array.length*i))
 g.setAttribute(attr,new T.BufferAttribute(buf,first.itemSize))
 }
 pieces.forEach(p=>p.dispose());return g
}
function maker(){
 shade.innerHTML='<section id="maker"><div><b>逐层造积木</b><div id="cells"></div><div id="hint">浅绿色是下一层的轮廓</div></div><div><canvas width="240" height="240" id="voxel"></canvas>立体预览</div><div><b>我的积木</b><article id="collection"></article><div id="presets"></div><div id="layers"></div><div id="tools"></div></div></section>'
 let layer=0,chosen=new Set([6,11,16,17,18]),kind=''
 const grid=$('cells')
 function renderGrid(){voxelPreview(voxel,chosen,layer)
 ;[...grid.children].forEach((b,i)=>b.className=chosen.has(i+layer*25)?'on':chosen.has(i+(layer-1)*25)?'under':'')
 $('layerNum').textContent='第 '+(layer+1)+' 层'
 $('hint').textContent=kind||'浅绿色是下一层的轮廓'
 }
 for(let i=0;i<25;i++)button(grid,'',()=>{
 kind='';let n=i+layer*25
 if(chosen.has(n))chosen.delete(n);else chosen.add(n);renderGrid()
 })
 function use(d){
 shade.replaceChildren();k=d.id;rot=0
 ;[...shapes.children,move,erase].forEach(b=>b.className='')
 $('makeBrick').className='on';say('已选择'+(d.kind||'自制积木')+' · 点空地放下')
 }
 for(let d of [...designs].reverse()){
 const b=button($('collection'),'',()=>use(d))
 const icon=document.createElement('canvas');icon.width=icon.height=56
 const ctx=icon.getContext('2d')
 d.cells.forEach(([x,z,y=0])=>{ctx.fillStyle='hsl('+(175+y*18)+',62%,40%)';ctx.fillRect(x*11,z*11,10,10)})
 b.append(icon,d.kind||'高 '+d.height)
 }
 function saveDesign(){
 if(!chosen.size){$('hint').textContent='先点格子画出形状';return}
 const seen=new Set([[...chosen][0]])
 for(let n of seen)for(let m of [n-1,n+1,n-5,n+5,n-25,n+25]){
 if(!chosen.has(m))continue
 if(Math.abs(n-m)===25||(Math.floor(m/25)===Math.floor(n/25)&&(Math.abs(n-m)===5||Math.floor(m/5)===Math.floor(n/5))))seen.add(m)
 }
 if(seen.size!==chosen.size){$('hint').textContent='每一块都要连在一起哦';return}
 const cells=[...chosen].sort((a,b)=>a-b).map(n=>[n%5,Math.floor(n/5)%5,Math.floor(n/25)])
 for(let i=0;i<3;i++){
 const min=Math.min(...cells.map(p=>p[i]));cells.forEach(p=>p[i]-=min)
 }
 const height=1+Math.max(...cells.map(p=>p[2]))
 const old=designs.find(d=>d.kind===kind&&JSON.stringify(d.cells)===JSON.stringify(cells))
 if(old)return use(old)
 const d={id:7+designs.length,height,cells,kind,layered:true}
 if(storeList('brickDesigns',[...designs,d])){designs.push(d);registerBrick(d);use(d)}
 }
 for(let shape of ['球体','圆锥','六角柱','拱门','阶梯','空心框']){
 button($('presets'),shape,()=>{
 chosen.clear();layer=0;kind=shape
 for(let y=0;y<5;y++)for(let z=0;z<5;z++)for(let x=0;x<5;x++){
 let on=shape==='拱门'?z===2&&y<4&&(x===0||x===4||y===3):shape==='阶梯'?z<2&&x>=y:shape==='空心框'?y===0&&(x===0||x===4||z===0||z===4):x<2&&z<2&&y<2
 if(on)chosen.add(y*25+z*5+x)
 }
 if(['球体','圆锥','六角柱'].includes(shape))saveDesign();else renderGrid()
 })
 }
 const layers=$('layers')
 button(layers,'−',()=>{layer=Math.max(0,layer-1);renderGrid()})
 const label=document.createElement('b');label.id='layerNum';layers.append(label)
 button(layers,'＋',()=>{layer=Math.min(15,layer+1);renderGrid()},'layerUp')
 button(layers,'向上复制',()=>{if(layer===15)return;kind='';for(let n=0;n<25;n++)if(chosen.has(layer*25+n))chosen.add((layer+1)*25+n);layer++;renderGrid()},'copyLayer')
 button($('tools'),'取消',()=>shade.replaceChildren())
 button($('tools'),'重画',()=>{chosen.clear();layer=0;kind='';renderGrid()})
 button($('tools'),'保存并使用',saveDesign,'createBrick').className='on'
 renderGrid()
}
function voxelPreview(canvas,chosen,layer){
 const ctx=canvas.getContext('2d')
 ctx.clearRect(0,0,240,240)
 const high=Math.floor(Math.max(...chosen,0)/25)
 const u=Math.min(22,211/(6+high))
 ctx.save();ctx.translate(120,118+(high-4)*u/2);ctx.scale(u,u)
 function face(points,color){
 ctx.beginPath();for(let [x,y] of points)ctx.lineTo(x,y);ctx.closePath()
 ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#ffffffa0';ctx.lineWidth=.04;ctx.stroke()
 }
 for(let n of [...chosen].sort((a,b)=>a-b)){
 const x=n%5,z=Math.floor(n/5)%5,y=Math.floor(n/25),hot=layer===y
 ctx.save();ctx.translate(x-z,(x+z)*.5-y)
 face([[-1,0],[0,.5],[0,1.5],[-1,1]],hot?'#f48c37':'#167c90')
 face([[1,0],[0,.5],[0,1.5],[1,1]],hot?'#d35623':'#135476')
 face([[0,-.5],[1,0],[0,.5],[-1,0]],hot?'#ffce52':'#69e2c3')
 ctx.restore()
 }
 ctx.restore()
}

