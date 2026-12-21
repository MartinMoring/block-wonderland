const paperID='paper-house-01',paperItem={id:paperID,name:'彩窗儿童医院',img:'hospital.png'}
function paperHouse(group){
 const white=0xfff7e3,blue=0x1767a6,navy=0x173e67,glass=0x57c5ec,mint=0x24ac86,red=0xf03346,gold=0xffb833
 function box(w,h,d,x,y,z,c,r=.04){
 return mesh(new RoundedBoxGeometry(w,h,d,1,Math.min(w/3,h/3,d/3,r)),c,x,y,z,group)}
 function disk(rad,len,x,y,z,c){let p=mesh(new T.CylinderGeometry(rad,rad,len,32),c,x,y,z,group);p.rotation.x=Math.PI/2;return p}
 function cross(x,y,z,l){box(l,l*.32,.13,x,y,z,red);box(l*.32,l,.14,x,y,z,red)}
 box(10.7,.18,5.9,0,.09,.47,0xa8c8d4,.1)
 box(10,4.54,4,0,2.43,0,white,.22)
 for(let [y,c] of [[.35,blue],[1.82,mint],[3.23,blue],[4.69,blue]])box(10.18,.16,4.16,0,y,0,c,.075)
 box(10.3,.15,4.28,0,4.84,0,0xbde9eb)
 for(let j of [-1,1]){
 for(let i=-3;i<=3;i++){
 let x=i*1.36
 for(let y of [1.08,3.97]){
 if(j===1&&y<2&&Math.abs(i)<2)continue
 box(1.13,1.03,.11,x,y,j*2.035,blue,.07)
 box(.97,.84,.09,x,y,j*2.105,glass)
 box(.06,.89,.065,x,y,j*2.17,white)
 box(1.18,.09,.24,x,y-.51,j*2.08,0x97dce7)
 box(.32,.07,.035,x-.23,y+.2,j*2.163,0xd8ffff).rotation.z=.78
 }
 if(Math.abs(i)<2&&j===1)continue
 disk(.54,.13,x,2.54,j*2.035,mint);disk(.425,.09,x,2.54,j*2.12,0x95e5dc)
 box(.83,.055,.05,x,2.54,j*2.18,white);box(.055,.83,.05,x,2.54,j*2.18,white)
 }
 for(let z of [-1.14,0,1.14])for(let y of [1.08,2.54,3.97]){
 box(.13,.97,.94,j*5,y,z,y===2.54?mint:blue);box(.09,.78,.78,j*5.08,y,z,glass);box(.05,.81,.055,j*5.15,y,z,white)
 }
 }
 box(3.3,1.65,2.45,0,5.67,-.1,white,.17)
 box(3.5,.19,2.66,0,6.51,-.1,mint,.09)
 for(let j of [-1,1]){
 cross(0,5.68,j*1.28-.1,1.34)
 for(let x of [-1.16,1.16])box(.17,.86,.13,x,5.68,j*1.25-.1,0x79dbd0)
 box(1.36,.49,1.17,j*3.32,5.14,-.56,0x87b7ce)
 for(let n=-2;n<=2;n++)box(.09,.05,.93,j*3.32+n*.21,5.4,-.56,navy)
 }
 box(3.48,1.74,.34,0,1.04,2.07,navy)
 for(let j of [-1,1]){
 box(1.46,1.52,.085,j*.775,.97,2.28,glass)
 box(1.48,.14,.06,j*.775,.87,2.35,0xbafff2)
 box(.075,.45,.1,j*.16,.94,2.4,gold)
 box(.15,1.64,.15,j*1.67,1,3.09,mint)
 }
 box(4.04,.21,1.41,0,1.87,2.65,0x087f89,.09)
 box(4.14,.115,1.48,0,2.015,2.65,gold)
 box(3.25,.09,.93,0,.215,2.86,white)
 let a=document.createElement('canvas');a.width=768;a.height=160;let ctx=a.getContext('2d');ctx.fillStyle='#125488';ctx.fillRect(0,0,768,160);ctx.fillStyle='white';ctx.font='bold 102px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('儿童医院',384,84)
 box(2.89,.78,.24,0,2.53,2.18,white)
 const sign=mesh(new T.PlaneGeometry(2.78,.68),0xffffff,0,2.53,2.31,group,new T.CanvasTexture(a));sign.material.color.setScalar(.88)
 for(let j of [-1,1]){
 box(1.15,.36,.83,j*4.25,.37,2.71,0xf6a55d)
 for(let k of [-1,0,1])mesh(new T.SphereGeometry(k===0?.43:.31,12,9),k===0?0x44ac67:0x98da57,j*4.25+k*.32,.75,2.71,group)
 }
 // Batch the solid parts by colour for world rendering.
 batchSolid(group,sign)
}
function batchSolid(group,sign){
 const batches=new Map()
 for(let p of [...group.children]){
 if(p===sign)continue
 p.updateMatrix();let g=p.geometry.index?p.geometry.toNonIndexed():p.geometry
 g.applyMatrix4(p.matrix);let color=p.material.color.getHex()
 if(!batches.has(color))batches.set(color,[])
 batches.get(color).push(g);dispose(p)
 }
 for(let [color,parts] of batches){
 let g=new T.BufferGeometry()
 for(let key of ['position','normal']){
 let arrays=parts.map(v=>v.attributes[key].array),buf=new Float32Array(arrays.reduce((n,v)=>n+v.length,0)),off=0
 for(let arr of arrays){buf.set(arr,off);off+=arr.length}
 g.setAttribute(key,new T.BufferAttribute(buf,3))
 }
 mesh(g,color,0,0,0,group)
 }
}
const fireID='fire-truck-01',fireItem={id:fireID,name:'小勇士消防车',img:'fire.png'}
function fireTruck(g){
 const red=0xe62731,dark=0x243249,cream=0xfff5dd,sky=0x69c9ef,yellow=0xffbd21,silver=0xb6ceda
 function b(w,h,d,x,y,z,c,r=.055){return mesh(new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.4,h*.4,d*.4)),c,x,y,z,g)}
 function wheel(r,d,x,y,z,c){let p=mesh(new T.CylinderGeometry(r,r,d,28),c,x,y,z,g);p.rotation.x=Math.PI/2;return p}
 b(4.72,.35,1.76,0,.61,0,dark)
 b(4.85,.59,1.87,0,.98,0,red,.12)
 b(2.93,1.46,1.8,-.91,1.92,0,red,.14)
 b(1.68,1.88,1.91,1.54,1.72,0,red,.15)
 b(1.75,.16,2,1.54,2.65,0,cream)
 b(.1,.89,1.65,2.38,2.03,0,dark)
 b(.08,.73,1.51,2.44,2.03,0,sky)
 b(.07,.78,.06,2.49,2.03,0,dark)
 b(.19,.26,2,2.46,.68,0,silver)
 b(.08,.47,.93,2.44,1.14,0,dark)
 for(let j=-1;j<=1;j++)b(.05,.045,.77,2.5,1.14+.13*j,0,silver)
 b(.47,.1,1.62,1.54,2.78,0,dark)
 for(let s of [-1,1]){
 b(.41,.31,.65,1.54,2.96,s*.42,s>0?0x168bff:0xff1835,.1)
 b(.11,.31,.36,2.45,1.15,s*.7,yellow)
 b(.06,.2,.23,2.52,1.15,s*.7,0xfff8a5)
 b(1.26,.88,.09,1.54,2.03,s*.955,dark)
 b(1.11,.73,.07,1.54,2.03,s*1.01,sky)
 b(.38,.07,.04,1.35,2.1,s*1.055,cream).rotation.z=.85
 b(.3,.09,.08,1.13,1.48,s*.98,dark)
 b(.12,.09,.36,2.15,1.87,s*1.12,dark);b(.17,.36,.17,2.15,1.98,s*1.27,yellow)
 b(2.65,1.25,.09,-.92,1.94,s*.91,cream)
 for(let y of [2.04,2.45])b(2.51,.09,.1,-.92,y,s*.99,red)
 for(let i=0;i<7;i++)b(.078,.46,.09,-2.11+i*.397,2.24,s*.99,red)
 for(let [r,d,c] of [[.35,.11,red],[.26,.16,0x9e2435],[.19,.2,red],[.085,.23,cream]])wheel(r,d,-.43,1.6,s*.99,c)
 for(let x of [-1.57,1.56]){
 for(let [r,z,d,c] of [[.54,.88,.38,dark],[.35,1.09,.08,cream],[.21,1.14,.08,red],[.085,1.19,.04,silver]])wheel(r,d,x,.54,s*z,c)
 }
 b(4.75,.12,.06,0,1.18,s*.955,yellow)
 b(2.64,.09,.1,-.9,2.74,s*.4,silver)
 }
 for(let i=0;i<7;i++)b(.09,.08,.82,-2.1+i*.4,2.74,0,silver)
 b(.18,.24,1.95,-2.44,.69,0,silver)
 batchSolid(g)
}
function lawn(g,flowers){
 mesh(new T.BoxGeometry(4,.1,4),0x77c959,0,.05,0,g)
 for(let i=0;i<16;i++){
 let x=(i%4)-1.5+.18*Math.sin(i*7),z=Math.floor(i/4)-1.5+.17*Math.cos(i*5)
 for(let j of [-1,1])mesh(new T.ConeGeometry(.064,.22,4),i%2?0x42994b:0xadde54,x+j*.055,.185,z,g).rotation.z=-j*.42
 if(flowers&&i%3!==1){
 mesh(new T.CylinderGeometry(.022,.025,.31,5),0x359948,x,.255,z,g)
 for(let k=0;k<5;k++){let t=k*1.257;mesh(new T.SphereGeometry(.086,7,5),[0xfff9df,0xff729a,0xffbe23,0xba89ff][i%4],x+.112*Math.cos(t),.4,z+.112*Math.sin(t),g)}
 mesh(new T.SphereGeometry(.084,8,6),0xff9515,x,.454,z,g)
 }}
 batchSolid(g)
}

function displayPaper(fire=false){
 shade.replaceChildren()
 const stage=new T.Scene(),eye=new T.OrthographicCamera(-9,9,5,-5,.1,100),piece=new T.Group()
 stage.background=new T.Color(0xffeac8);stage.add(piece,new T.HemisphereLight(0xffffff,0xffeac2,.79))
 const light=new T.DirectionalLight(0xfff5eb,.28);light.position.set(6,10,5);stage.add(light)
 if(fire){fireTruck(piece);piece.scale.setScalar(1.93);piece.position.y=.22}else paperHouse(piece)
 let az=.38,pitch=.24,grab=null
 let panel=document.createElement('div');panel.id='paperPanel';document.body.append(panel)
 panel.innerHTML='<strong>'+(fire?fireItem:paperItem).name+'</strong>'
 button(panel,'正面',()=>{az=fire?Math.PI/2:0;pitch=0})
 button(panel,'放入世界',()=>{sessionStorage.paperPlace=fire?fireID:paperID;switchMode()},'placePaper')
 const original=window.previewFrame,handlers=[el.onpointerdown,el.onpointermove,el.onpointerup,el.onpointercancel]
 button(panel,'返回',()=>{
 window.previewFrame=original;panel.remove();document.body.classList.remove('paperShow')
 ;[el.onpointerdown,el.onpointermove,el.onpointerup,el.onpointercancel]=handlers
 while(piece.children.length)dispose(piece.children[0])
 },'closePaper')
 document.body.classList.add('paperShow')
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY,az,pitch]}
 el.onpointermove=e=>{if(grab){az=grab[2]-(e.clientX-grab[0])*.01;pitch=Math.max(0,Math.min(1.45,grab[3]+(e.clientY-grab[1])*.007))}}
 el.onpointerup=el.onpointercancel=()=>grab=null
 window.previewFrame=()=>{
 let h=Math.max(4.85,6.2*innerHeight/innerWidth),w=h*innerWidth/innerHeight
 Object.assign(eye,{left:-w,right:w,top:h+.42,bottom:-h+.42});eye.updateProjectionMatrix()
 eye.position.set(25*Math.sin(az)*Math.cos(pitch),3.25+25*Math.sin(pitch),25*Math.cos(az)*Math.cos(pitch));eye.lookAt(0,3.25,0);r.render(stage,eye);return true
 }
}




