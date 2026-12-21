const realm=Number(localStorage.realm||0),cityKey=['city','skyCity','spaceCity'][realm]
const tiles=['草地','小花草地','公路','水','十字路口','斑马线','人行道','灯控斑马线']
function altitude(v){return v.h??({'飞机':3,'云':4,'太阳':7,'彩虹':2,'宇宙车':realm===2?2:0}[v.type]||0)}
function scenery(){
 if(!realm)return
 let a=document.createElement('canvas');a.width=1600;a.height=960
 let ctx=a.getContext('2d'),g=ctx.createLinearGradient(0,0,0,960)
 g.addColorStop(0,realm===1?'#3988df':'#090c2a');g.addColorStop(1,realm===1?'#d6f8ff':'#493878');ctx.fillStyle=g;ctx.fillRect(0,0,1600,960)
 if(realm===2)for(let i=0;i<680;i++){ctx.fillStyle=['#f9d890','#a6caff','#fff'][i%3];ctx.beginPath();ctx.arc(Math.random()*1600,Math.random()*960,Math.random()*1.65,0,7);ctx.fill()}
 s.background=new T.CanvasTexture(a)
}
function signal(group,box,ball,x,z,axis){
 box(.09,1.65,.09,0x324255,x,.9,z)
 box(.47,1.18,.47,0x263447,x,2,z)
 for(let i=0;i<3;i++){
 let p=ball(.176,[0xff2424,0xffbf00,0x00ee68][i],x,2.36-i*.36,z)
 p.scale.set(1.68,1,1.68);p.userData.light=[axis,i];p.castShadow=false
 }
}
setInterval(()=>{
 if(!town)return
 let phase=Math.floor(Date.now()/1000)%10
 for(let u of (window.previewFrame&&composite?composite.models:units))for(let p of u.children)if(p.userData.light){
 let [axis,i]=p.userData.light,t=(phase+axis*5)%10
 let lit=i===(t<4?2:t===4?1:0)
 p.material.color.setHex(lit?[0xff2525,0xffc000,0x00ec66][i]:0x333942)
 p.material.emissive.setHex(lit?[0xb50000,0xab7100,0x009c30][i]:0)
 }
},350)

