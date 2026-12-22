const streets=['公路','铁路','小路','高速','骑行道','石板路','跑道']
const joints=['直道','弯道','十字','丁字','尽头']
const houses=['小房子','楼房','医院','警局','学校','商场','消防站','车站','面包店','灯塔']
const traffic=['火车','校车','公交车','警车','救护车','自行车','直升机','热气球']
const fixtures=['路灯','站牌','长椅','喷泉','风车','松树','围栏','停车位','帐篷','小狗','花坛']
const streetMap=new Map(),maps=new Map()
for(let road of streets)for(let part of joints){
 const type=road+part
 streetMap.set(type,[road,part]);tiles.push(type)
}
function roadKind(type){
 if(type==='桥梁')return '公路'
 return streetMap.get(type)?.[0]||(['公路','十字路口','灯控斑马线','斑马线'].includes(type)?'公路':null)
}
function roadTexture(road,part){
 const key=road+part
 if(maps.has(key))return maps.get(key)
 const a=document.createElement('canvas');a.width=a.height=256
 const c=a.getContext('2d'),rail=road==='铁路',fast=road==='高速',foot=road==='小路',bike=road==='骑行道'
 const w=fast?240:rail?130:foot?108:bike?132:196
 c.fillStyle='#97cd73';c.fillRect(0,0,256,256)
 function stroke(width,color,offset=0,dash=[]){
 c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath()
 if(part==='弯道')c.arc(256,0,128+offset,Math.PI/2,Math.PI)
 else{
 c.moveTo(128+offset,-2);c.lineTo(128+offset,part==='尽头'?138:258)
 if(part==='十字'||part==='丁字'){c.moveTo(part==='十字'?-2:128,128+offset);c.lineTo(258,128+offset)}
 }
 c.stroke()
 }
 stroke(w+12,rail?'#bdac94':'#e7dbb9')
 stroke(w,['#526279','#796752','#e7bb76','#37445b','#24ad94','#a7b4c0','#d55a49'][streets.indexOf(road)])
 if(rail){
 stroke(104,'#c99157',0,[12,13])
 for(let sign of [-1,1]){stroke(12,'#323c50',sign*30);stroke(6,'#ebf1ef',sign*30)}
 }else if(foot||road==='石板路'){
 stroke(w-12,foot?'#f4cf92':'#c5d1d9',0,[30,4])
 }else{
 for(let sign of [-1,1]){
 stroke(4,'#fff9de',sign*(w/2-9))
 if(fast)stroke(4,'white',sign*56,[22,14])
 }
 stroke(fast?8:5,fast?'#ffb942':'#fff7cf',0,fast?[]:[27,16])
 }
 if(part==='尽头'){c.fillStyle='#f8cc5c';c.fillRect(128-w/2,132,w,12)}
 const texture=new T.CanvasTexture(a);texture.anisotropy=4;maps.set(key,texture);return texture
}
function connectRoads(list,keys){
 const network=new Map()
 for(const v of list)if(roadKind(v.type)&&!altitude(v))network.set(v.x+','+v.z,v)
 const changed=[]
 for(const [id,v] of network){
 if(v.locked||v.group||window.isReserved?.(v.uid)||!streetMap.has(v.type))continue
 let [road]=streetMap.get(v.type)
 const neighbors=[[0,-4],[4,0],[0,4],[-4,0]].map(([x,z])=>(v.x+x)+','+(v.z+z))
 if(keys&&!keys.has(id)&&!neighbors.some(k=>keys.has(k)))continue
 const mask=neighbors.reduce((m,k,i)=>m|(roadKind(network.get(k)?.type)===road?1<<i:0),0)
 if(!mask)continue
 const options=[[15,'十字'],[7,'丁字'],[3,'弯道'],[5,'直道'],[1,'直道']]
 for(const [bits,shape] of options){
 let q=[0,1,2,3].find(q=>((bits>>q|bits<<(4-q))&15)===mask)
 if(q==null)continue
 if(shape==='直道')q%=2
 if(v.type!==road+shape||v.q!==q){v.type=road+shape;v.q=q;changed.push(v)}
 break
 }
 }
 return changed
}
function townKit(type,g,B,S){
 const white=0xfff5dc,red=0xe84738,blue=0x2267a7,glass=0x7cd4ee,ink=0x263d59,gold=0xffb422,green=0x239973,wood=0xae6042
 const box=(x,y,z,w,h,d,c)=>B(w,h,d,c,x,y,z)
 const ball=(x,y,z,r,c)=>S(r,c,x,y,z)
 function cyl(x,y,z,r,h,c,top=r,n=16){return mesh(new T.CylinderGeometry(top,r,h,n),c,x,y,z,g)}
 function badge(text,y,z,w,color){
 let key=text+color
 if(!maps.has(key)){
 const a=document.createElement('canvas');a.width=384;a.height=112;const c=a.getContext('2d')
 c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(0,0,384,112);c.fillStyle='white';c.font='bold 76px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,192,56)
 maps.set(key,new T.CanvasTexture(a))
 }
 mesh(new T.PlaneGeometry(w,.56),white,0,y,z,g,maps.get(key))
 }
 const motion=(p,kind)=>{p.userData.behavior=kind;return p}
 if(streetMap.has(type)){
 box(0,.038,0,4,.076,4,0x92c96b)
 const p=mesh(new T.PlaneGeometry(4,4),0xffffff,0,.082,0,g,roadTexture(...streetMap.get(type)))
 p.rotation.x=-Math.PI/2;p.castShadow=false
 return true
 }
 if(type==='医院'){paperHouse(g);return true}
 if(type==='灯塔'){
 cyl(0,2,0,1,4,white,.57);cyl(0,2.45,0,.81,.68,red,.75)
 cyl(0,4,0,.98,.22,ink);motion(cyl(0,4.5,0,.61,.82,gold),'灯')
 cyl(0,5.25,0,.95,.74,red,0);box(0,.69,.89,.7,1.32,.14,blue);return true
 }
 if(houses.includes(type)){
 let [w,h,d,c]=({'小房子':[4,2.5,3.4,red],'楼房':[4.4,7.9,4,green],'警局':[5,3.6,4,blue],'学校':[7,4.1,4,0xe99829],'商场':[7,4.7,5,0x9056bf],'消防站':[6,3.6,4,red],'车站':[6,2.9,3,green],'面包店':[4,2.7,3,0xd66441]})[type]
 const home=type==='小房子',fire=type==='消防站',tower=type==='楼房'
 box(0,h/2,0,w,h,d,home?0xffd889:white)
 box(0,.15,0,w+.18,.3,d+.18,c)
 box(0,h,0,w+.36,.22,d+.4,c)
 if(home||type==='学校'||type==='车站'){
 let roof=cyl(0,h+.6,0,1,1.23,c,0,4);roof.rotation.y=Math.PI/4;roof.scale.set((w+.52)/1.414,1,(d+.52)/1.414)
 if(home)box(1.15,h+.66,-.5,.54,1.6,.51,wood)
 }else{box(0,h+.15,0,w-.24,.16,d-.24,0xabc6d4);box(-w*.25,h+.49,-.48,1.2,.55,1.28,0x738ca2)}
 for(let s of [-1,1]){
 for(let y=1;y<h-.3;y+=1.32){
 for(let x=-w/2+.72;x<w/2-.4;x+=1.22){
 if(s>0&&(fire||Math.abs(x)<1.14&&y<2.9))continue
 box(x,y,s*(d/2+.04),.92,.86,.09,c)
 motion(box(x,y,s*(d/2+.105),.74,.68,.065,glass),'窗')
 }
 for(let z=-d/2+.7;z<d/2-.4;z+=1.17)box(s*(w/2+.02),y,z,.08,.76,.74,glass)
 }}
 if(fire){
 for(let s of [-1,1]){box(s*1.4,1.27,2.06,2.4,2.6,.13,ink);for(let j=0;j<7;j++)box(s*1.4,.24+j*.345,2.18,2.19,.31,.16,red)}
 }else{
 box(0,.95,d/2+.03,1.57,1.91,.12,ink)
 for(let s of [-1,1])motion(box(s*.36,.92,d/2+.17,.67,1.78,.12,glass),'门')
 box(0,1.93,d/2+.33,2.15,.17,.85,c)
 }
 if(!home&&!tower)badge(type,fire?3.08:2.4,d/2+.21,2.05,c)
 if(type==='学校'){cyl(0,4.28,2.29,.6,.15,ink).rotation.x=Math.PI/2;cyl(0,4.28,2.4,.5,.14,white).rotation.x=Math.PI/2;box(0,4.43,2.5,.06,.3,.04,ink);box(.12,4.28,2.5,.25,.06,.04,ink)}
 if(type==='商场'||type==='面包店')for(let i=0;i<10;i++)box((i-4.5)*w/10,1.91,d/2+.48,w/10,.21,1,i%2?white:c)
 if(type==='警局'||fire)for(let j of [-1,1])motion(box(j*.45,h+.44,.56,.82,.3,.46,j>0?red:blue),'灯')
 return true
 }
 if(type==='热气球'){ball(0,2.9,0,1.38,red);cyl(0,2.9,0,1.4,.44,gold);box(0,.39,0,1,.72,1,wood);for(let s of [-1,1])box(s*.46,1.26,0,.06,1.3,.06,ink);return true}
 if(type==='直升机'){
 ball(0,1,0,.87,red);ball(0,1.16,.42,.69,glass);box(0,1,-1.36,.3,.36,2.4,red);box(0,1.4,-2.46,.21,1,.37,gold)
 cyl(0,1.96,0,.09,.6,ink);motion(box(0,2.25,0,4.6,.07,.22,ink),'旋翼')
 for(let s of [-1,1])box(s*.54,.15,0,.13,.14,1.98,ink);return true
 }
 if(type==='自行车'){
 for(let z of [-.68,.68])mesh(new T.TorusGeometry(.42,.07,8,22),ink,0,.47,z,g).rotation.y=Math.PI/2
 box(0,.8,0,.11,.12,1.5,gold);box(0,1,.68,.1,1,.1,red);box(0,1.49,.68,.73,.1,.1,ink);box(0,1,-.47,.3,.22,.42,ink);return true
 }
 if(traffic.includes(type)){
 const train=type==='火车',c=[red,gold,green,blue,white][traffic.indexOf(type)],l=train?3.8:3.22
 box(0,.78,0,1.74,1.1,l,c);box(0,1.64,0,1.65,.98,l-.06,c)
 box(0,2.17,0,1.8,.19,l,train?ink:white)
 box(0,1.67,l/2,1.46,.7,.08,glass)
 for(let s of [-1,1]){
 for(let z of [-1,0,1])box(.83*s,1.66,z,.09,.65,.8,glass)
 for(let z of [-1.02,1.02])cyl(.82*s,.4,z,.38,.29,ink).rotation.z=Math.PI/2
 box(.56*s,.84,l/2,.32,.29,.09,gold);box(.88*s,1.08,0,.07,.17,l,white)
 if(type==='救护车'||type==='警车')motion(box(.38*s,2.38,0,.7,.24,.44,s>0?red:blue),'灯')
 }
 if(train){cyl(0,2.5,1,.22,.62,ink,.33);box(0,.33,1.94,1.85,.29,.26,gold)}
 if(type==='救护车')for(let s of [-1,1]){box(s*.9,1.58,0,.06,.58,.18,red);box(s*.91,1.58,0,.06,.18,.57,red)}
 return true
 }
 switch(type){
 case '站牌':case '路灯':cyl(0,1.45,0,.085,2.9,ink);if(type==='路灯'){box(0,2.89,.34,.17,.14,.86,ink);motion(ball(0,2.69,.71,.28,gold),'灯')}else{box(0,2.5,0,1.28,.76,.14,blue);badge('公交',2.5,.081,1.14,blue)}break
 case '长椅':case '围栏':for(let s of [-1,1])box(.88*s,.58,0,.16,1.16,.2,wood);for(let y of [.72,1.05])box(0,y,0,2.4,.21,.12,wood);if(type==='长椅')box(0,.52,.31,2.45,.15,.78,gold);break
 case '喷泉':cyl(0,.28,0,1.75,.56,white);cyl(0,.55,0,1.59,.1,glass);cyl(0,1,0,.2,1.6,white);cyl(0,1.55,0,.4,.36,blue,.91);for(let j=0;j<8;j++)motion(ball(Math.sin(j*.785)*.84,1.82,Math.cos(j*.785)*.84,.125,glass),'水珠');break
 case '松树':cyl(0,.64,0,.23,1.28,wood);for(let j=0;j<3;j++)cyl(0,1.5+j*.71,0,1.14-j*.19,1.76,[green,0x43aa6b,0x82cb58][j],0,8);break
 case '风车':cyl(0,1.65,0,1.14,3.3,white,.72);cyl(0,3.85,0,1.2,1.28,red,0);for(let j=0;j<2;j++)motion(box(0,2.96,1,4.66,.33,.11,j?gold:red),'叶片').rotation.z=j*Math.PI/2;ball(0,2.96,1.14,.27,blue);break
 case '停车位':box(0,.04,0,4,.08,4,ink);for(let j of [-1,1])box(1.4*j,.1,0,.09,.03,3.9,white);break
 case '帐篷':cyl(0,1,0,2.25,2,gold,0,4).rotation.y=Math.PI/4;box(0,.49,1,.86,1,.18,wood);break
 case '小狗':ball(0,.6,0,.48,wood);ball(0,.98,.39,.43,gold);for(let s of [-1,1]){ball(s*.35,1.2,.34,.19,wood);ball(s*.15,1,.8,.055,ink);for(let z of [-.22,.22])box(s*.22,.23,z,.18,.45,.18,wood)}ball(0,.87,.84,.09,ink);break
 case '花坛':cyl(0,.26,0,1,.52,wood);for(let i=0;i<7;i++)ball(.59*Math.cos(i),.65,.59*Math.sin(i),.31,[red,white,gold][i%3]);break
 default:return false
 }
 return true
}
