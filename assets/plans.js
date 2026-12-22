const plans=[
 ['晨光校园','校车、操场和放学小路'],
 ['山谷小火车','环线铁路、车站和松林'],
 ['城市救援队','医院、消防站和警车巡逻'],
 ['海湾假日','灯塔、帆船和海边营地'],
 ['风车花园','自行车、花田和旋转风车'],
 ['星光商业街','商场、喷泉和高速环线'],
 ['恐龙赛车岛','三辆赛车、四道旗门和恐龙乐园'],
 ['亲子探索营','农场、机械、考古和小镇任务']
]
function planWorld(index){
 const items=[]
 function put(type,x,z,q=0,scale=1,h=0){items.push({type,x,z,q,scale,h})}
 function line(t,x,z,X,Z){
 const n=(Math.abs(x-X)+Math.abs(z-Z))/4
 for(let j=0;j<=n;j++){
 const a=x+4*j*Math.sign(X-x),b=z+4*j*Math.sign(Z-z)
 if(!items.some(v=>v.x===a&&v.z===b&&streetMap.has(v.type)))put(t+'直道',a,b)
 }}
 function ring(t,x,z){line(t,-x,-z,x,-z);line(t,x,-z,x,z);line(t,x,z,-x,z);line(t,-x,z,-x,-z)}
 function row(t,z,...xx){xx.forEach(x=>put(t,x,z))}
 switch(index){
 case 0:
 line('公路',-16,4,16,4);line('小路',-4,-4,-4,0);ringField()
 function ringField(){for(let x of [4,8,12])for(let z of [-12,-8,-4])if(x!==8||z!==-8)put('跑道直道',x,z)}
 put('商场',-14,-6);put('学校',-5,-9,0,1.4);put('校车',-8,4,1);put('站牌',-8,1);put('人',-4,0);put('人',4,-7)
 put('小房子',9,10);put('小房子',-8,10);row('花坛',0,-12,1,9);row('围栏',-1,4,6.4,8.8,11.2);break
 case 1:
 ring('铁路',12,8);put('车站',-3,4);put('车站',-3,-4);put('火车',-4,8,1);put('人',1,5);put('站牌',4,5)
 put('风车',6,-3);put('小房子',5,3);row('长椅',5,-7,7);row('松树',-3,-9,0,2);row('松树',12,-9,-5,6,9);break
 case 2:
 line('公路',-16,0,16,0);line('公路',0,-12,0,12)
 put('医院',-8,-7,0,.97);put('消防站',7,-7);put('警局',7,6,2);put('楼房',-7,7)
 put('救护车',-8,0,1);put('警车',0,8);put(fireID,7,-3,0,.8);put('直升机',-4,5,0,1,6)
 put('红绿灯',2.25,2.25);put('红绿灯',-2.25,-2.25);row('路灯',2.5,-12,13);break
 case 3:
 for(let x=-16;x<=16;x+=4)for(let z of [0,4,8,12])put(z===0?'沙地':'水',x,z)
 line('石板路',-16,-4,16,-4);put('灯塔',-11,-9);put('小房子',-4,-9);put('面包店',3,-9);put('帐篷',10,-8)
 put('船',-6,8,1);put('船',9,8,3);put('小狗',4,0);put('人',1,0);row('长椅',-1,-9,10);break
 case 4:
 ring('骑行道',12,8);put('自行车',4,8,1);put('风车',-6,-3);put('风车',6,-3)
 put('喷泉',0,0);put('小狗',-2,4);put('人',2,4);row('小花草地',4,-8,-4,4,8);row('长椅',-4,-2,2);row('花坛',-12,-8,0,8);put('热气球',7,4,0,1,5);break
 case 7:
 ring('公路',16,12)
 row('树',-9,-12,10);put('菜园',-8,-6);put('蜜蜂',-6,-5);put('花坛',-4,-6)
 put('恐龙',6,-6);put('帐篷',11,-6);put('路灯',-10,1)
 put('齿轮',4,0);put('开关',7,0);put('自动门',10,0)
 put('小房子',-12,7);put('商场',-4,7);put('学校',5,7)
 put('停车位',12,7);put('车',12,1);put('小狗',0,0)
 break
 case 6:
 ring('高速',16,12)
 for(let x of [-8,-12,-16])put('车',x,12,1)
 for(const [x,z] of [[10,12],[16,-8],[-12,-12],[-16,8]])put('赛道旗',x,z)
 for(let x of [-8,-4,0,4,8])for(let z of [-4,0,4])put(x===0?(z===0?'桥梁':'水'):x<0?'花草':'草地',x,z,x===0?1:0)
 for(const z of [-6,6])row('围栏',z,-9,-6,-3,3,6,9)
 put('恐龙',-5,0);put('恐龙',6,-2,2);put('恐龙',4,4,1,.7)
 put('森林',-12,-4);put('森林',12,4);put('热气球',7,-7,0,1,6);break
 case 5:
 ring('高速',16,12);line('高速',0,-12,0,12)
 put('楼房',-11,-6);put('商场',-6,2);put('面包店',7,4);put('楼房',11,-6);put('喷泉',6,-3)
 put('公交车',8,12,1);put('车',-16,-4);row('路灯',8,-12,-6,6,12);row('花坛',-7,-5,5)
 put('人',-6,6);put('小狗',-4,6);put('停车位',11,5);break
 }
 for(let x=-18;x<=18;x+=4)put(index===1?'松树':'树',x,-16,0,.8+(x+18)%3*.12)
 for(let z=-11;z<=9;z+=5)if(index!==3||z<0){put('松树',-20,z);put('树',20,z)}
 connectRoads(items)
 return items
}
function templates(pane,back,open){
 pane.innerHTML='<h2>选一个世界，接着搭</h2><article id="plans"></article>'
 plans.forEach(([name,info],i)=>{
 const b=button($('plans'),'',async()=>{
 if(b.disabled)return
 pane.querySelectorAll('button').forEach(v=>v.disabled=true)
 let title=name,n=2;while(catalog.some(w=>w.name===title))title=name+' '+n++
 let entry={name:title,id:Date.now().toString(36),size:64,template:i}
 try{
 writeRecord('world.'+entry.id,JSON.stringify(planWorld(i)));await pending
 if(!saveError&&indexWrite([...catalog,entry]))return open(entry)
 }catch{alert('无法保存新世界')}
 back()
 },'plan'+i)
 const img=new Image();img.src='plan'+i+'.jpg';img.draggable=false
 const text=document.createElement('small');text.textContent=info
 b.append(img,name,text)
 })
 button(pane,'返回',back)
}
