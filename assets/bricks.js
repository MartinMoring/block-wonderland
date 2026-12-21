const designs=JSON.parse(localStorage.brickDesigns||'[]')
function registerBrick(d){
 const xs=d.cells.map(p=>p[0]),zs=d.cells.map(p=>p[1])
 dims[d.id]=[Math.max(...xs)-Math.min(...xs)+1,d.height,Math.max(...zs)-Math.min(...zs)+1]
}

function footprint(t,q){
 const [w,h,d]=dims[t],custom=designs.find(v=>v.id===t)
 const list=custom?custom.cells:Array.from({length:w*d},(_,i)=>[i%w,Math.floor(i/w)])
 return list.map(([x,z])=>{
 x-=(w-1)/2;z-=(d-1)/2
 for(let i=0;i<q;i++)[x,z]=[z,-x]
 return [x,z]
 })
}
function overlap(t,q,x,z,a,u,b,j){
 const other=footprint(a,u)
 return footprint(t,q).some(([dx,dz])=>other.some(([i,l])=>Math.abs(x+dx-b-i)<.99&&Math.abs(z+dz-j-l)<.99))
}
function brickGeometry(t){
 const pieces=footprint(t,0).map(([x,z])=>new RoundedBoxGeometry(.994,dims[t][1]-.008,.994,1,.035).translate(x,0,z))
 const g=new T.BufferGeometry()
 for(let attr of ['position','normal','uv']){
 let first=pieces[0].attributes[attr],buf=new Float32Array(first.array.length*pieces.length)
 pieces.forEach((piece,i)=>buf.set(piece.attributes[attr].array,first.array.length*i))
 g.setAttribute(attr,new T.BufferAttribute(buf,first.itemSize))
 }
 pieces.forEach(p=>p.dispose());return g
}
function maker(){
 shade.innerHTML='<section id="maker"><div><b>点格子画出积木</b><div id="cells"></div><div id="hint">方格要上下或左右相连</div></div><div><b>我的积木</b><article id="collection"></article><div id="heights">高度 </div><div id="tools"></div></div></section>'
 const chosen=new Set([6,11,16,17,18]);let height=1
 function refreshGrid(){[...$('cells').children].forEach((b,i)=>b.className=chosen.has(i)?'on':'')}
 for(let i=0;i<25;i++)button($('cells'),'',()=>{if(chosen.has(i))chosen.delete(i);else chosen.add(i);refreshGrid()})
 refreshGrid()
 function use(d){
 shade.replaceChildren();k=d.id;rot=0
 ;[...shapes.children,move,erase].forEach(b=>b.className='')
 $('makeBrick').className='on';say('已选自制积木 · 点空地放下')
 }
 for(let d of designs){
 const b=button($('collection'),'',()=>use(d))
 const icon=document.createElement('canvas');icon.width=icon.height=56
 const ctx=icon.getContext('2d');ctx.fillStyle='#168573'
 d.cells.forEach(([x,z])=>ctx.fillRect(x*11,z*11,10,10))
 b.append(icon,'高 '+d.height)
 }
 for(let h of [.5,1,2,3]){
 let b=button($('heights'),h,()=>{height=h;for(let t of $('heights').children)t.className=t===b?'on':''})
 if(h===1)b.className='on'
 }
 button($('tools'),'取消',()=>shade.replaceChildren())
 button($('tools'),'重画',()=>{chosen.clear();refreshGrid()})
 button($('tools'),'保存并使用',()=>{
 if(!chosen.size){$('hint').textContent='先画几个格子吧';return}
 const seen=new Set([[...chosen][0]])
 for(let n of seen)for(let m of [n-1,n+1,n-5,n+5])if(chosen.has(m)&&(Math.abs(n-m)===5||Math.floor(n/5)===Math.floor(m/5)))seen.add(m)
 if(seen.size!==chosen.size){$('hint').textContent='请把分开的格子连起来';return}
 const cells=[...chosen].sort((a,b)=>a-b).map(n=>[n%5,Math.floor(n/5)])
 const minX=Math.min(...cells.map(p=>p[0])),minZ=Math.min(...cells.map(p=>p[1]))
 cells.forEach(p=>{p[0]-=minX;p[1]-=minZ})
 const old=designs.find(d=>d.height===height&&JSON.stringify(d.cells)===JSON.stringify(cells))
 if(old)return use(old)
 const d={id:7+designs.length,height,cells}
 if(storeList('brickDesigns',[...designs,d])){designs.push(d);registerBrick(d);use(d)}
 },'createBrick').className='on'
}
