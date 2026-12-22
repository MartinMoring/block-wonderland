const rules23=['自动','静止','转圈','跳跃','巡逻','消防救援','接送病人','接送乘客','上学购物','起飞降落','水上航行']
function behaviorEditor(edit){
 const pane=roomPanel('行为编辑器'),v=city[selected]
 const select=(list,n)=>{
 const b=document.createElement('select');pane.append(b)
 list.forEach(name=>b.add(new Option(name)));b.selectedIndex=n||0
 return b
 }
 button(pane,'拼动作',()=>programEditor(edit,v),'program45')
 const when=select(['运行时','白天','夜晚','收到警报'],v.rule?.[0])
 const what=select(rules23,v.rule?.[1])
 const steps=['使用默认行为','停在原地','旋转一周 → 重复','向上跳 → 落地','前进 → 返回','出发 → 房屋喷水 → 返回消防站','去小房子 → 接病人 → 医院','站牌停车 → 学校下车','小房子 → 学校 → 商场 → 回家','跑道 → 飞行 → 降落','水面航行 → 靠岸']
 what.onchange=()=>explain(pane,steps[what.selectedIndex]);what.onchange()
 button(pane,'保存规则',()=>{dismiss();edit(items=>items.forEach(v=>{delete v.program;v.rule=[when.selectedIndex,what.selectedIndex]}))})
 button(pane,'返回',dismiss)
}
let alarmUntil=0
const defaults23={'警车':4,[fireID]:5,'救护车':6,'公交车':7,'校车':7,'人':8,'飞机':9,'船':10}
function prepareLife(){
 const find=(...types)=>city.find(v=>types.includes(v.type))
 const home=find('小房子','楼房','面包店'),hospital=find('医院',paperID),school=find('学校')
 const waters=city.filter(v=>v.type==='水'||v.type==='桥梁')
 const runway=city.filter(v=>roadKind(v.type)==='跑道')
 const stops=city.filter(v=>['车站','站牌','学校'].includes(v.type))
 const signals=city.filter(v=>['红绿灯','十字路口','灯控斑马线'].includes(v.type))
 const places={home:find('小房子','楼房'),school:find('学校'),shop:find('商场'),park:find('喷泉','花坛')}
 const people=[],plants=city.filter(v=>v.type==='发电站'),waterworks=city.filter(v=>v.type==='水厂')
 const nearby=(arr,v)=>arr.some(p=>Math.hypot(p.x-v.x,p.z-v.z)<=16)
 const agents=[],switches=units.filter((g,i)=>city[i].type==='开关')
 for(const [source,actor] of [['学校','人'],['小房子','人'],['商场','人'],['医院','救护车'],['消防站',fireID]]){
 const b=find(source)
 if(!b||actor!=='人'&&find(actor))continue
 const g=model({type:actor,x:b.x,z:b.z+3,q:0})
 agents.push(g);s.add(g)
 if(actor==='人')people.push([g,{...places,home:places.home||b}])
 }
 window.crowd62=t=>people.forEach(([g,p],i)=>resident61(g,p,t,i))
 city.forEach((v,i)=>{
 const g=units[i],code=v.rule?.[1]||defaults23[v.type]||0
 const path=({5:[find('消防站')||v,home],6:[hospital,home],7:[find('站牌'),school],8:[home,school,find('商场')],9:runway.length>1?[runway[0],runway.at(-1)]:[v,{x:Math.min(edge,v.x+14),z:Math.max(-edge,v.z-9)}],10:[...waters]})[code]?.filter(Boolean)
 if(code===10&&path.length>2)path.push(...path.slice(1,-1).reverse())
 const state=g.userData.life={powered:!plants.length||nearby(plants,v),water:v.type==='菜园'&&nearby(waterworks,v)?performance.now():null,places,switches,path,code,time:0,prev:0,stop:null,signals,stops}
 if(code===5||code===6||code===7){
 const extra=new T.Group();s.add(extra);agents.push(extra);state.extra=extra
 if(code===5){
 for(let j=0;j<14;j++)mesh(new T.SphereGeometry(.19,6,5),0x5bcbff,0,0,0,extra)
 for(let j=0;j<3;j++)mesh(new T.ConeGeometry(.55,1.8,7),j===1?0xffbf29:0xf65a30,j-1,1,0,extra)
 }else{
 const person=model({type:'人',x:0,z:0,q:0});extra.add(...[...person.children]);extra.scale.setScalar(.72)
 }
 extra.visible=false
 }
 })
 return ()=>{window.crowd62=null;agents.forEach(dropGroup);units.forEach(g=>{for(const p of g.children)if(p.userData.stem||p.userData.crop||p.userData.leaf){p.scale.setScalar(1);p.position.y=p.userData.stem?.75:p.userData.crop?1.25:1.58}for(const p of g.children)if(p.userData.slide)p.position.x=p.userData.slide*.94
 if(g.userData.life?.on&&g.children[1])g.children[1].material.emissive.setHex(0)
 delete g.userData.life;g.rotation.z=0})}
}
function runLife(g,v,i,t,route){
 const state=g.userData.life
 if(!state||v.locked||v.group)return false
 if(v.role==='动物'&&window.playerPosition&&playerPosition.y<150){if(g.position.distanceTo(playerPosition)>3)g.position.lerp(playerPosition,.02);g.position.y=altitude(v)+.105;return true}
 if(v.role==='机器人'&&!v.program?.length){g.rotation.y=t;return true}
 const dt=Math.min(.15,t-state.prev);state.prev=t
 if(['自动门','齿轮'].includes(v.type)){
 const nearby=state.switches.filter(o=>o.position.distanceTo(g.position)<8)
 const on=nearby.length?nearby.some(o=>o.userData.life?.on):v.type==='齿轮'||window.playerPosition?.distanceTo(g.position)<4
 if(v.type==='齿轮'){if(on)g.rotation.y+=dt*1.8}
 else {g.userData.open46=on;for(const p of g.children)if(p.userData.slide)p.position.x=p.userData.slide*(on?2.94:.94)}
 return true
 }
 if(v.type==='菜园'){
 const size=Math.min(1,.16+Math.max(0,performance.now()-(state.water||Infinity))/7000)
 for(const p of g.children)if(p.userData.stem||p.userData.crop||p.userData.leaf){
 p.scale.setScalar(size);p.position.y=.25+(p.userData.stem?.5:p.userData.crop?1:1.33)*size
 }
 return true
 }
 if(v.type==='蜜蜂'){
 const field=units.find(o=>o.userData.life?.water)||v
 const center=field.position||v
 g.position.lerp(new T.Vector3(center.x+Math.sin(t)*2,1+Math.cos(t*3)*.5,center.z+Math.cos(t)*2),.04)
 return true
 }
 const {code,path,extra,stops,signals}=state

 const night=(8+t/30)%24>=18||(8+t/30)%24<6
 if(extra)extra.visible=false
 if(v.type==='树'||v.type==='松树'){g.rotation.z=.045*Math.sin(t*2+v.x);g.scale.setScalar((v.scale||1)*(.75+.25*Math.min(1,t/45)))}
 if(houses.includes(v.type))for(const p of g.children)if(p.userData.behavior==='窗')p.material.emissive.setHex(night&&state.powered?0xffbb53:0)
 const condition=v.rule?.[0]
 if(condition===1&&night||condition===2&&!night||condition===3&&performance.now()>alarmUntil)return true
 if(v.program?.length){
 if(t>= (state.next||0)){
 const index=state.index||0,action=v.program[index]
 state.index=(index+1)%v.program.length
 state.next=t+(action===3?2:.65)
 if(action===6&&!night||action===7&&!(window.playerPosition?.distanceTo(g.position)<5)||action===8&&!units.some(o=>o.userData.life?.on))state.index=(index+2)%v.program.length
 if(action===9)g.position.y=Math.min(128,g.position.y+1)
 if(action===10)g.position.y=Math.max(.105,g.position.y-1)
 if(action===0){g.position.x=T.MathUtils.clamp(g.position.x+Math.sin(g.rotation.y),-edge,edge);g.position.z=T.MathUtils.clamp(g.position.z+Math.cos(g.rotation.y),-edge,edge)}
 if(action===1)g.rotation.y+=Math.PI/2
 if(action===2)g.rotation.y-=Math.PI/2
 if(action===4&&window.playerPosition?.distanceTo(g.position)<5)chime(550)
 if(action===5)g.position.set(v.x,altitude(v)+.105,v.z)
 }
 return true
 }
 if(v.type==='人'&&!v.rule&&!route&&state.places.home){
 resident61(g,state.places,t,i);return true
 }
 if(code===1)return true
 if(code===2){g.rotation.y=v.q*Math.PI/2+t;return true}
 if(code===3){g.position.y=altitude(v)+.105+Math.abs(Math.sin(t*3));return true}
 if(route&&(!v.rule?.[1]||code===7)&&!([5,6].includes(code)&&path?.length>1)){
 const dx=Math.sin(g.rotation.y),dz=Math.cos(g.rotation.y)
 const near=signals.some(p=>{
 const x=p.x-g.position.x,z=p.z-g.position.z,d=x*dx+z*dz
 return d>.3&&d<3.3&&Math.abs(x*dz-z*dx)<2.3&&(Math.floor(Date.now()/1000)+(Math.abs(dx)>.7&&p.type==='十字路口'?5:0))%10>=4
 })
 const station=(code===7||v.type==='火车')&&stops.find(p=>Math.hypot(p.x-g.position.x,p.z-g.position.z)<4)
 if(!station)state.stop=null
 if(station&&state.stop!==station){state.stop=station;state.until=t+2.5}
 if(extra&&station&&state.until>t){extra.visible=true;extra.position.copy(g.position);extra.position.x+=1+Math.abs(state.until-t-1)}
 if(!near&&!(state.until>t))state.time+=dt
 drive(g,route,state.time*(v.type==='人'?.45:v.type==='火车'?1.4:1),v.type===fireID)
 return true
 }
 if(code===4){
 const angle=v.q*Math.PI/2
 g.position.x=T.MathUtils.clamp(v.x+Math.sin(angle)*5*Math.sin(t),-edge,edge)
 g.position.z=T.MathUtils.clamp(v.z+Math.cos(angle)*5*Math.sin(t),-edge,edge)
 g.rotation.y=angle+(Math.cos(t)<0?Math.PI:0)
 return true
 }
 if(!path||path.length<2)return false
 state.time+=dt
 const clock=state.time/(code===10?2:7),n=Math.floor(clock),phase=clock-n
 const chain=path
 const a=chain[n%chain.length],b=chain[(n+1)%chain.length]
 const f=Math.min(1,phase*1.4),ratio=code===5||code===6||code===7||code===8?.78*f:f
 g.position.x=a.x+(b.x-a.x)*ratio;g.position.z=a.z+(b.z-a.z)*ratio
 g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)-(v.type===fireID?Math.PI/2:0)
 if(code===9)g.position.y=.16+Math.sin(f*Math.PI)*Math.max(6,altitude(v))
 if(code===10)g.position.y=.16+.08*Math.sin(t*3)
 if(extra&&code===5){
 const fire=path[1];extra.visible=n%2===0
 extra.children.forEach((p,j)=>{
 if(j>=14){p.position.set(fire.x+j-15,3,fire.z);p.scale.y=Math.max(.01,1-Math.max(0,phase-.72)*4);return}
 p.visible=f===1
 const u=(t*1.8+j/14)%1;p.position.set(g.position.x+(fire.x-g.position.x)*u,2+3*Math.sin(Math.PI*u),g.position.z+(fire.z-g.position.z)*u)
 })
 }else if(extra){extra.visible=f===1;extra.position.copy(g.position);extra.position.x+=1.2+Math.sin(phase*12)}
 return true
}

function programEditor(edit,v){
 const pane=roomPanel('拼动作 · 循环执行'),ops=[...(v.program||[])]
 const names=['前进一格','左转','右转','等待两秒','靠近时响铃','回原位','夜晚才做下一步','靠近才做下一步','开关开才做下一步','上升','下降']
 const trigger=document.createElement('select')
 ;['开始','白天','夜晚','警报'].forEach(s=>trigger.add(new Option(s)))
 trigger.selectedIndex=v.rule?.[0]||0;pane.append(trigger)
 const preview=()=>explain(pane,ops.map(i=>names[i]).join(' → ')||'点下方积木，最多 16 步')
 names.forEach((name,i)=>button(pane,name,()=>{if(ops.length<16)ops.push(i);preview()}).style.background=i===4||i>=6&&i<=8?'#dfd6f3':'#cbe4f4')
 button(pane,'重复一遍',()=>{if(ops.length<=8)ops.push(...ops);preview()})
 button(pane,'退一步',()=>{ops.pop();preview()})
 button(pane,'保存',()=>{dismiss();edit(items=>items.forEach(o=>{o.program=ops;o.rule=[trigger.selectedIndex,0]}))},'save45')
 button(pane,'取消',dismiss);preview()
}

function resident61(g,p,t,i){
 const hour=(8+t/30)%24
 const goal=(hour<6||hour>=18?p.home:hour<8?p.park:hour<12?p.school:hour<14?p.shop:hour<16?p.school:p.park)||p.home
 const dx=goal.x+(i%3-1)*1.2-g.position.x,dz=goal.z+3-g.position.z
 const d=Math.hypot(dx,dz)
 if(d>.08){g.position.x+=dx/d*.035;g.position.z+=dz/d*.035;g.rotation.y=Math.atan2(dx,dz)}
 g.visible=hour>=6&&hour<21
}
