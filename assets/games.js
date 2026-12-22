let game=null,gameResult=0
const games=['消防救援','公交司机','赛车比赛','寻宝游戏','建造挑战','火车旅行','大富翁','捉迷藏','恐龙乐园']
const quests=new Map()
function quest(name,steps,vehicle){
 const id=games.push(name)
 quests.set(id,{steps,vehicle})
}
function checkpoint(q,complete){
 const [type,verb,title,right,other,hint]=q
 const panel=roomPanel(verb)
 explain(panel,title)
 const choices=[right,...other]
 const rotate=Math.floor(Math.random()*choices.length)
 for(const choice of choices.slice(rotate).concat(choices.slice(0,rotate)))button(panel,choice,()=>{
 if(choice!==right){explain(panel,title+' · '+hint);return}
 if(verb==='修复灯光'){
 const g=units[city.findIndex(v=>v.type===type)]
 if(g){g.visible=true;g.userData.repaired=true}
 }
 dismiss();chime(800);complete()
 })
 button(panel,'读题',()=>read36(title))
 button(panel,'退出任务',()=>{dismiss();endGame()})
}
quest('小镇向导',[['树','寻找大树','两棵树又种三棵，共几棵？','5',['4','6'],'从二往后数三次'],['小房子','拜访邻居','哪一个字表示家？','家',['云','草'],'宝盖头下有个豕']])
function gameMenu(){
 const pane=roomPanel('选择玩法')
 const sections=[
 ['小镇帮手',[10,11,12,13,14,15],'走到标记旁解决问题。推荐世界「亲子探索营」。'],
 ['驾驶救援',[1,2,3,6],'赛车按旗门顺序通过，联机时由房主发起。'],
 ['发现自然',[16,17,18,9],'去探索营认识植物、恐龙和机械。'],
 ['益智游戏',[4,5,7,8],'捉迷藏需要联机，棋盘比赛由两人轮流操作。']]
 const tabs=document.createElement('div'),grid=document.createElement('div')
 tabs.id='questTabs';grid.id='questCards';pane.append(tabs,grid)
 function choose(index){
 const [,ids,tip]=sections[index]
 explain(pane,tip);grid.replaceChildren()
 Array.from(tabs.children).forEach((b,i)=>b.classList.toggle('selected53',i===index))
 for(const id of ids)button(grid,games[id-1],()=>startGame(id),'game'+id)
 }
 sections.forEach(([label],i)=>button(tabs,label,()=>choose(i)))
 choose(0)
 if(game)button(pane,'结束游戏',()=>{endGame();dismiss()})
 button(pane,'返回',dismiss)
}
function endGame(){
 if(!game)return
 clearInterval(game.timer);if(game.marker)dropGroup(game.marker)
 game.ui.remove();game=null;gameResult=0
}
function startGame(id,remote=false){
 const list=(...types)=>city.filter(v=>types.includes(v.type))
 const problem=msg=>{const pane=roomPanel(games[id-1]);explain(pane,msg);button(pane,'知道了',dismiss)}
 if(id===7){
 if(online||running)return problem('请在单机建造时进入双人棋盘比赛')
 dismiss();endGame();$('raceOpen').click();return
 }
 if(id===5){
 if(running||viewOnly&&visiting)return problem('请在可建造的世界里开始搭建')
 dismiss();endGame()
 const ui=button(document.body,'',endGame,'mission23')
 ui.innerHTML='<svg width="64" height="48" viewBox="0 0 64 48"><path d="M4 22L32 2L60 22Z" fill="#f7673e"/><path fill="#fdb839" d="M8 23h23v23H8zM33 23h23v23H33z"/></svg> 两个方块并排，上面放屋顶 · 退出'
 const timer=setInterval(()=>{
 const blocks=list('brick:0')
 if(list('brick:4').some(r=>[-.5,.5].every(d=>blocks.some(v=>v.x===r.x+(r.q%2?0:d)&&v.z===r.z+(r.q%2?d:0)&&Math.abs(altitude(v)+1-altitude(r))<.03)))){
 clearInterval(timer);ui.textContent='小房子搭好啦！点此完成';chime(800)
 }
 },500)
 game={id,ui,timer};return
 }
 if(visiting&&!remote&&(!running||[3,8].includes(id)))return problem('请让房主发起游戏')
 if(id===8&&!online)return problem('请先创建三人共建房间，再和伙伴一起玩')
 let car=-1,goals=[],verbs=[]
 const findCar=(...types)=>city.findIndex(v=>types.includes(v.type)&&!v.locked&&!v.group)
 const spec=quests.get(id)
 if(spec){
 goals=spec.steps.map(([type])=>list(type)[0])
 verbs=spec.steps.map(q=>q[1])
 if(spec.vehicle)car=findCar(spec.vehicle)
 if(goals.includes(undefined)||spec.vehicle&&car<0)return problem('请先摆放：'+[...new Set([...spec.steps.map(q=>q[0]),spec.vehicle].filter(Boolean))].join('、'))
 }
 if(id===1){
 car=findCar(fireID);goals=[list('小房子','楼房','商场')[0],list('消防站')[0]];verbs=['靠近火苗，按喷水','返回消防站']
 if(car<0||goals.includes(undefined))return problem('请放消防车、消防站和一座小房子、楼房或商场')
 }
 if(id===2){
 car=findCar('公交车','校车');goals=[list('站牌')[0],list('学校')[0]];verbs=['到站牌接小朋友','送到学校']
 if(car<0||goals.includes(undefined))return problem('请放公交车、站牌和学校')
 }
 if(id===3){
 goals=list('赛道旗')
 if(goals.length<2)return problem('在模型库 → 道路中选择赛道旗，按顺序放至少两面旗')
 const cars=list('车','警车','校车').filter(v=>!v.locked&&!v.group)
 if(!cars.length||online&&cars.length<3)return problem('请放小汽车。联机比赛请准备 3 辆，每位玩家一辆')
 car=city.indexOf(cars[online?adventure.who:0])
 }
 if(id===4){
 const spots=list('树','花坛','小房子','站牌').filter(v=>Math.abs(v.x)<edge&&Math.abs(v.z)<edge)
 for(let i=spots.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]]}
 goals=Array.from({length:3},(_,n)=>spots[n]||{x:[-6,6,0][n],z:[-5,4,-9][n]})
 }
 if(id===6){
 car=findCar('火车');goals=list('车站')
 if(car<0||goals.length<2||!roadRoutes().get(car))return problem('请铺连通的铁路，把火车放上去，并在轨道旁摆两座车站')
 }
 if(id===9){
 goals=list('恐龙')
 if(!goals.length)return problem('在模型库 → 伙伴放入恐龙，用围栏和草地建一个乐园，再来喂食')
 }
 dismiss();endGame()
 if(!running)$('runWorld').click()
 if(!document.body.classList.contains('walking'))$('walkBtn').click()
 adventure.leaveHome();adventure.dismount()
 if(car>=0)adventure.board(car)
 const ui=button(document.body,'准备出发 · 退出',()=>{if(!remote)endGame()},'mission23')
 const marker=new T.Group();s.add(marker)
 const pin=mesh(id===1?new T.ConeGeometry(.7,2,9):new T.OctahedronGeometry(.66),id===1?0xff5420:0xffc300,0,0,0,marker)
 pin.material.emissive.setHex(0x854000)
 const began=performance.now(),found=new Set()
 let equipped=false,waiting=false,stage=0,stopped=0,previous=null
 const timer=setInterval(()=>{
 if(!running)return endGame()
 if(waiting||shade.children.length)return
 const p=window.playerPosition;if(!p)return
 const time=(performance.now()-began)/1000
 const finish=message=>{if(!message.includes("率先"))family.reward(id);ui.textContent=message+' · '+time.toFixed(1)+'秒';clearInterval(timer);marker.visible=false;chime(880);gameResult=1}
 if(id===8){
 marker.visible=false
 if(time<12){ui.textContent=(visiting?'快藏起来 ':'倒数 ')+Math.ceil(12-time);return}
 if(visiting){ui.textContent=adventure.members.get(0)?.result?'伙伴们都找到了！':'躲好，等房主来找你';return}
 for(const [slot,v] of adventure.members)if(v.pose&&Math.hypot(p.x-v.xyz[0],p.z-v.xyz[2])<3)found.add(slot)
 ui.textContent='已找到 '+found.size+' / '+adventure.members.size+' · 退出'
 if(adventure.members.size&&found.size>=adventure.members.size)finish('找到所有伙伴了')
 return
 }
 const v=goals[stage],d=Math.hypot(v.x-p.x,v.z-p.z)
 const slow=!previous||p.distanceTo(previous)<.05;previous=p.clone()
 marker.position.set(v.x,altitude(v)+2.2+.35*Math.sin(time*4),v.z)
 marker.rotation.y=time;marker.visible=id!==4||d<5
 if(id===3&&online&&[...adventure.members.values()].some(m=>m.result&&m.game===3))return finish('伙伴率先到达终点')
 let task=verbs[stage]||({3:'通过旗门',4:'找宝石',6:'进站停靠',9:'靠近恐龙喂食'})[id]
 if(car>=0&&adventure.vehicle!==car){ui.textContent='请重新上车 · 退出';return}
 if(id===9&&d<3){
 ui.textContent='点这里喂恐龙 '+(stage+1)+' / '+goals.length
 ui.onclick=()=>{if(!gameResult){const animal=units[city.indexOf(v)];animal.scale.multiplyScalar(1.12);stage++;chime(720);if(stage===goals.length)finish('恐龙吃饱啦');ui.onclick=endGame}else endGame()}
 return
 }
 ui.onclick=remote?()=>{}:endGame
 const angle=Math.atan2(v.x-p.x,v.z-p.z)
 const direction=['南','东南','东','东北','北','西北','西','西南'][(Math.round(angle*4/Math.PI)+8)%8]
 ui.textContent=task+' '+(stage+1)+'/'+goals.length+' · '+direction+' '+Math.ceil(d)+'米'+(remote?'':' · 退出')
 if(id===1&&stage===0&&d<=5&&!equipped){
 waiting=true
 checkpoint(['','消防装备','训练水管要接到 8 米，已有 3 米，还差几米？','5 米',['4 米','6 米'],'从 3 数到 8'],()=>{equipped=true;waiting=false})
 return
 }
 if(d>(id===3?2.8:id===4?2:5)||id===9||id===1&&!stage&&!adventure.spraying){stopped=0;return}
 if([2,6].includes(id)&&(!slow||++stopped<6)){if(!slow)stopped=0;ui.textContent='停稳一秒';return}
 if(spec?.vehicle&&(!slow||d>1.55)){ui.textContent='驶入车位并停稳 · '+d.toFixed(1)+' 米';return}
 if(spec){
 waiting=true
 checkpoint(spec.steps[stage],()=>{
 waiting=false;stage++
 if(stage===goals.length)finish('挑战成功！')
 })
 return
 }
 stage++;stopped=0;chime(740)
 if(stage===goals.length)finish('挑战成功！')
 },160)
 game={ui,timer,id,marker,remote}
}

quest('找回小狗',[['小狗','找到小狗','狗牌画着一棵树，去哪里找线索？','树下',['海里','天空'],'找绿色树叶'],['树','读留言','主人住在小房子。找哪个字？','房',['船','车'],'户字下面有方'],['小房子','送回家','门牌是 6 的下一位','7',['5','8'],'加一']])
quest('路灯维修',[['路灯','检查灯罩','灯罩缺少一个有四个直角的零件','长方形',['三角形','圆形'],'像一本书的封面'],['路灯','修复灯光','按规律补灯：亮 暗 暗 亮 暗 ？','暗',['亮','闪烁'],'每三次一组']])

quest('超市购物',[['商场','购买水果','苹果 4 元，梨 3 元，合计多少？','7 元',['6 元','8 元'],'把两个价格相加'],['商场','收银台','交给收银员 10 元，应找回多少？','3 元',['2 元','4 元'],'10 减掉 7']])
quest('校园送货',[['商场','领取包裹','地址写着学校，选出正确的字','校',['桥','树'],'木字旁加交'],['学校','分发文具','12 支笔平均分给 3 个班，每班几支？','4 支',['3 支','6 支'],'三个相同的数加起来等于 12']])
quest('精准停车',[['停车位','开到停车位','车位序号 2、4、6，下一位？','8',['7','9'],'每次加 2']],'车')

quest('自然侦探',[['菜园','观察果实','植物从哪里吸收土壤中的水？','根',['花','果实'],'在土里寻找'],['花坛','观察传粉','谁会把花粉带到另一朵花？','蜜蜂',['小鱼','海豚'],'会飞的小动物'],['树','寻找树荫','树荫怎么形成？','树冠挡光',['风吹出来','树根冒烟'],'观察光线']])
quest('恐龙考古',[['恐龙','发现脚印','三排脚印每排四个，共多少个？','12',['7','10'],'4 加 4 再加 4'],['帐篷','整理化石','研究古代生物可以看什么？','化石',['路灯','汽车'],'在岩石里保存的遗迹']])
quest('机械探险',[['齿轮','观察转动','两颗直接咬合的外齿轮转向怎样？','相反',['相同','都不动'],'观察接触处的轮齿'],['自动门','寻找开关','想给附近设备发送开和关两种信号，用什么？','开关',['车轮','树木'],'可以用手按下']])

function startCargo74(i){
 if(game||!city.some(v=>v.type==='商场')||!city.some(v=>v.type==='学校'))return say('结束其他任务并准备商场和学校')
 const ui=button(document.body,'等待乘客',endGame,'mission23')
 let loaded=false
 const timer=setInterval(()=>{
 if(!running||adventure.vehicle!==i)return endGame()
 if(![...adventure.members.values()].some(m=>m.seat===i)){ui.textContent='请伙伴上车 · 退出';return}
 const target=city.find(v=>v.type===(loaded?'学校':'商场')),p=units[i].position,d=Math.hypot(target.x-p.x,target.z-p.z)
 ui.textContent=(loaded?'送到学校':'去商场装货')+' · '+Math.ceil(d)+' 米'
 if(d<5){if(!loaded){loaded=true;chime()}else{ui.textContent='合作送达！';clearInterval(timer);family.reward(2)}}
 },250)
 game={timer,ui,id:74}
}
