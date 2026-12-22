const landscapes=['隆起','下挖','平整','森林','花草','沙滩','桥梁']
tiles.push('地势','桥梁','森林','花草')
traffic.push('挖掘机')
fixtures.push('四合院','牌楼','红灯笼','传送门','水厂','发电站','齿轮','开关','自动门','菜园','蜜蜂')
fixtures.push('恐龙','赛道旗')
let floorMesh,lines23,heights=new Map()
function elevation(x,z){
 const i=Math.round(x/4),j=Math.round(z/4)
 return (heights.get(i+','+j)||0)*Math.min(1,2-Math.abs(x-4*i),2-Math.abs(z-4*j))
}
function rebuildLand(){
 if(!floorMesh)return
 const next=new Map(city.filter(v=>v.type==='地势').map(v=>[v.x/4+','+v.z/4,v.level||0]))
 if(next.size===heights.size&&[...next].every(([key,h])=>heights.get(key)===h))return
 heights=next
 const geo=floorMesh.geometry,pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,elevation(pos.getX(i),pos.getZ(i)))
 pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 lines23.visible=!next.size
}
function landscapeModel(item,group,B,S){
 const {type,x,z}=item
 if(type==='地势'){B(2,.04,2,item.level<0?0xb99864:0x85c36b,0,(item.level||0)+.012,0);return true}
 if(type==='桥梁'){
 B(4,.09,4,0x57badd,0,.045,0)
 for(let j=-4;j<=4;j++)B(3.4,.21,.43,0xc9874e,0,.19,j*.44)
 for(let d of [-1,1]){
 B(.13,.12,4,0xffc675,d*1.62,.8,0)
 for(let z of [-1.8,0,1.8])B(.14,.78,.14,0x92492d,d*1.62,.43,z)
 }
 return true
 }
 if(type==='森林'||type==='花草'){
 let seed=(x*547+z*401+1489)>>>0
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 B(4,.07,4,0x92ce61,0,.035,0)
 for(let i=0;i<(type==='森林'?5:15);i++){
 const X=(rnd()-.5)*3.3,Z=(rnd()-.5)*3.3,H=.8+rnd()*1.6
 if(type==='森林'){
 B(.22,H,.22,0x92512d,X,H/2,Z)
 S(.56+rnd()*.28,[0x1c9850,0x50b640,0x187b5c][i%3],X,H,Z)
 }else{
 B(.05,.23,.05,0x299542,X,.19,Z);S(.145,[0xff6384,0xfff3da,0xffbd15,0xb074ed][i%4],X,.34,Z)
 }
 }
 return true
 }
 if(['星星奖杯','彩虹奖牌','金色橡果'].includes(type)){
 B(1.3,.3,1,0x7d5748,0,.15,0);B(.25,.85,.25,0xffbc45,0,.65,0)
 if(type==='星星奖杯')for(let n=0;n<5;n++)B(.3,1.42,.32,0xffc341,0,1.42,0).rotation.z=n*Math.PI/5
 if(type==='彩虹奖牌')[0xef9079,0xf1cc61,0x86c392,0x79bce0].forEach((c,i)=>S(.67-.13*i,c,0,1.35,.16*i))
 if(type==='金色橡果'){S(.57,0xf6b941,0,1.12,0);B(1.22,.28,1.2,0x965a39,0,1.55,0);B(.16,.33,.16,0x664031,0,1.8,0)}
 return true
 }
 if(['四合院','牌楼','红灯笼'].includes(type)){
 const red=0xbd4436,roof=0x3b5866
 if(type==='红灯笼'){
 B(.12,3,.12,roof,0,1.5,0);B(1.3,.12,.12,roof,.5,3,0)
 S(.5,red,.94,2.35,0).scale.y=1.2
 B(.12,.48,.12,0xffc84c,.94,1.6,0);return true
 }
 const wall=(x,z,w)=>{
 if(type==='四合院')B(w,2.3,1.7,0xffefce,x,1.15,z)
 for(const side of [-1,1]){
 B(.24,2.65,.24,red,x+side*(w/2-.25),1.32,z+.9)
 B(w+1,.18,1.55,roof,x,2.83,z+side*.65).rotation.x=side*.37
 B(.55,.22,2.55,roof,x+side*(w/2+.44),2.86,z).rotation.z=side*.36
 }
 B(w+.6,.22,.22,roof,x,3.18,z)
 B(1.82,.58,.14,red,x,2.14,z+1)
 }
 if(type==='牌楼')wall(0,0,5)
 else{wall(0,-2.6,7);for(const d of [-1,1]){wall(d*2.7,2.4,2);B(1.6,2,4,0xfff0da,d*3,1,0);B(2,.25,4,roof,d*3,2.1,0)}}
 return true
 }
 if(type==='传送门'){
 for(let x of [-1.5,1.5])B(.42,4,.6,0x8977c6,x,2,0)
 B(3.42,.5,.64,0xf8d587,0,4,0);S(.36,0x74decb,0,4.5,0);return true
 }
 if(type==='水厂'||type==='发电站'){
 const c=type==='水厂'?0x579fd1:0xe4ae49
 B(3,2,3,0xfff1ce,0,1.05,0);B(3.3,.3,3.3,c,0,2.15,0)
 B(.9,1.5,.2,c,0,.8,1.55)
 if(type==='水厂')S(.9,c,0,2.7,0)
 else for(const x of [-.76,.76])B(1.38,.14,2,0x304567,x,2.7,0).rotation.x=.36
 return true
 }
 if(type==='齿轮'){
 for(let i=0;i<8;i++)B(.28,.4,2.1,0xf4b85a,0,.42,0).rotation.y=i*Math.PI/8
 S(.5,0x52748a,0,.58,0);return true
 }
 if(type==='开关'){B(1,.5,1,0x456780,0,.25,0);S(.35,0xe67552,0,.56,0);return true}
 if(type==='自动门'){
 for(const d of [-1,1]){B(.28,3,.32,0x4d7589,d*2,1.5,0);B(1.85,2.8,.2,0x75bea6,d*.94,1.4,0).userData.slide=d}
 B(4.4,.28,.38,0xf0af50,0,3,0);return true
 }
 if(type==='菜园'){
 B(3,.28,3,0xab7246,0,.14,0)
 for(const X of [-.8,.8])for(const Z of [-.8,.8]){
 B(.14,1,.14,0x488550,X,.75,Z).userData.stem=true
 S(.39,0xef7653,X,1.25,Z).userData.crop=true
 S(.18,0x85b952,X,1.58,Z).userData.leaf=true
 }
 return true
 }
 if(type==='蜜蜂'){
 S(.4,0xf5b739,0,1,0);S(.28,0x493c36,0,1,.31)
 for(const d of [-1,1])S(.24,0xb5e7ff,d*.31,1.29,0)
 return true
 }
 if(type==='赛道旗'){
 B(.14,3,.14,0xfdf5da,0,1.5,0)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)B(.4,.4,.08,(i+j)%2?0x223351:0xffffff,.22+i*.4,2.8-j*.4,0)
 return true
 }
 if(type==='恐龙'){
 const c=0x3bbd87
 S(.86,c,0,1,0);S(.65,c,0,1.8,.72);S(.45,0xfcdf85,0,1.65,1.08)
 for(const d of [-1,1]){S(.09,0x172234,d*.38,2.02,1.18);B(.42,.7,.52,c,d*.48,.35,0)}
 for(let i=0;i<5;i++)S(.36-i*.05,c,0,1,-.77-i*.24)
 for(let i=0;i<5;i++)S(.18,0xff9741,0,1.86-i*.14,-i*.25)
 return true
 }
 if(type==='挖掘机'){
 const c=0xffb62a
 for(const d of [-1,1])B(.48,.55,2.7,0x283542,d*.86,.32,0)
 B(2.2,.56,2.3,c,0,.84,0);B(1.2,1.24,1.52,0x356080,-.38,1.58,-.2);B(1.32,.18,1.7,c,-.38,2.27,-.2)
 B(.34,.35,2.5,c,.56,1.8,1.36).rotation.x=-.65;B(.32,2.24,.34,c,.56,1.55,2.57).rotation.x=-.28;B(1.18,.62,.8,0x454e62,.56,.44,3)
 return true
 }
 return false
}
function bridge(x,z,q,paint){
 const water=(a,b)=>city.some(v=>v.x===a&&v.z===b&&['水','桥梁'].includes(v.type))
 const spans=[0,1].map(axis=>{
 const cells=[[x,z]]
 for(const sign of [-1,1])for(let n=1;n<span/4;n++){
 const a=x+axis*4*n*sign,b=z+(1-axis)*4*n*sign
 if(!water(a,b))break
 cells.push([a,b])
 }
 return cells
 })
 if(spans[0].length!==spans[1].length)q=Number(spans[1].length<spans[0].length)
 for(const [a,b] of spans[q])paint(a,b,q)
}
let skyEffect
function weatherMenu(){
 shade.innerHTML='<section><h3>今天的天气</h3></section>'
 for(const name of ['晴天','下雨','下雪','彩虹'])button(shade.firstChild,name,()=>{dismiss();localStorage[cityKey+'.weather']=name;weather(name)})
 button(shade.firstChild,'返回',dismiss)
}
function weather(name){
 if(skyEffect){dropGroup(skyEffect);skyEffect=null}
 if(!name||name==='晴天')return
 if(name==='彩虹'){skyEffect=model({type:'彩虹',x:focus.x,z:focus.z-6,h:7,q:0});s.add(skyEffect);return}
 const snow=name==='下雪',data=new Float32Array(2400)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*48
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(data,3))
 const group=skyEffect=new T.Group();s.add(group)
 const flakes=new T.Points(geo,new T.PointsMaterial({color:snow?0xffffff:0x49a7ff,size:snow?4:2,sizeAttenuation:false,transparent:true,opacity:.86}))
 group.add(flakes)
 function fall(t){
 if(group!==skyEffect)return
 group.position.copy(window.playerPosition||focus)
 group.position.y+=12-(t*.001*(snow?2:14))%24
 group.position.x+=Math.sin(t*.001)*2
 requestAnimationFrame(fall)
 }
 requestAnimationFrame(fall)
}

function seasonMenu(){
 const pane=roomPanel('四季')
 ;['春','夏','秋','冬'].forEach((label,i)=>button(pane,label,()=>{localStorage[cityKey+'.season']=i;season77(i);dismiss()}))
 button(pane,'关闭',dismiss)
}
function season77(n){
 floorMesh.material.color.setHex([0xc6df9b,0xadd49d,0xe3bc78,0xe1effd][n])
 units.forEach((g,i)=>{
 if(['树','松树','森林'].includes(city[i].type))for(const p of g.children){
 if(!p.userData.foliage&&p.material.color.g>p.material.color.r)p.userData.foliage=p.material.color.getHex()
 if(p.userData.foliage)p.material.color.setHex([0x84c669,p.userData.foliage,0xe69248,0xbddbd6][n])
 }
 })
 awake()
}
