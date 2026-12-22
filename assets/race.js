// The board is a separate scene. World records are read only.
if(town)button(bar,'双人比赛',startRace,'raceOpen')
function startRace(){
 if(action||document.getElementById('race'))return
 const ui=document.createElement('div')
 ui.id='race'
 ui.innerHTML='<header></header><main></main>'
 document.body.append(ui);document.body.classList.add('racing')
 const head=ui.firstChild,foot=ui.lastChild
 const scene=new T.Scene(),eye=new T.OrthographicCamera(-20,20,15,-15,.1,200)
 scene.background=new T.Color(0xbce4d6)
 scene.add(new T.HemisphereLight(0xffffff,0xffe3c7,.86))
 const light=new T.DirectionalLight(0xfff6ed,.44);light.position.set(-5,12,7);scene.add(light)
 const board=new T.Group(),townGroup=new T.Group()
 scene.add(board,townGroup)
 const terrain=mesh(new RoundedBoxGeometry(24,.7,24,2,.3),0x84c770,0,-.4,0,scene)
 const mini=city.map(v=>model(v))
 mini.forEach(g=>townGroup.add(g))
 const bounds=new T.Box3().setFromObject(townGroup),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 const scale=Math.min(1,16/Math.max(1,size.x,size.z),6/Math.max(1,size.y))
 townGroup.scale.setScalar(scale);townGroup.position.set(-center.x*scale,0,-center.z*scale)
 townGroup.updateMatrixWorld(true)
 const names=['消防车','蓝色小车'],cars=[model({type:fireID,x:0,z:0,q:0}),model({type:'车',x:0,z:0,q:0})]
 cars[0].scale.setScalar(.48);cars[1].scale.setScalar(.87);cars[1].rotation.y=Math.PI/2
 cars[1].traverse(p=>{if(p.material&&p.material.color.getHex()===0xf14037)p.material.color.setHex(0x2678ef)})
 cars.forEach(g=>scene.add(g))
 const effects={boost:['+2',0x2489ce,'前进两格',2],rescue:['+3',0x1889ad,'前进三格',3],back:['−2',0xe36a48,'后退两格',-2],again:['再摇',0xf4af25,'再摇一次'],double:['×2',0x905fcc,'下次步数翻倍'],stop:['暂停',0xcc547b,'下轮休息']}
 const rules={ '医院':['医院','boost'],'学校':['学校','again'],'车站':['车站','double'],'消防站':['消防站','rescue'],'风车':['风车','again'],'商场':['商场','boost'],'警局':['警局','boost'],[fireID]:['消防车','rescue'],[paperID]:['儿童医院','boost'],'红绿灯':['红绿灯','stop'],'十字路口':['路口','stop'],'灯控斑马线':['斑马线','stop'],'小花草地':['花园','again'],'车':['小汽车','double'],'水':['水塘','back'],'树':['大树','boost'],'船':['小船','boost']}
 const point=([x,z])=>new T.Vector3((x-3.5)*3,.26,(z-3.5)*3)
 function ring(){
 const path=[]
 for(let i=0;i<7;i++)path.push([i,7])
 for(let i=7;i>0;i--)path.push([7,i])
 for(let i=7;i>0;i--)path.push([i,0])
 for(let i=0;i<7;i++)path.push([0,i])
 return path
 }
 let path=JSON.parse(readRecord(routeKey)||'null')||ring(),events=[],editing=false,playing=false,busy=false,over=false,closed=false,turn=0,players=[],az=0,pitch=1.04,zoom=1,grab=null
 function assign(){
 events=[]
 const available=path.map((_,i)=>i).slice(1,-1)
 for(let i=0;i<city.length&&available.length&&available.length>path.length*.55;i++){
 let rule=rules[city[i].type];if(!rule)continue
 let pos=mini[i].getWorldPosition(new T.Vector3())
 available.sort((a,b)=>pos.distanceTo(point(path[a]))-pos.distanceTo(point(path[b])))
 events[available.shift()]=[rule[1],rule[0],i]
 }
 let n=0
 for(let i=2;i<path.length-1;i+=3)if(!events[i])events[i]=[['boost','again','back','double','stop','rescue','boost','again','double'][n++%9],'幸运格']
 }
 function clean(g){
 g.traverse(p=>{if(p.isMesh&&!p.userData.reusable){if(!p.geometry.userData?.pooled)p.geometry.dispose();if(p.userData.ownMap)p.material.map.dispose();p.material.dispose()}})
 }
 function draw(){
 clean(board);board.clear();assign()
 townGroup.visible=!editing
 // Keep interior route tiles visible over a miniature world.
 const interior=path.some(([x,z])=>x>0&&x<7&&z>0&&z<7)
 townGroup.scale.y=scale
 townGroup.position.y=0
 let offset=interior?Math.min(6,size.y*scale)+.15:0
 board.position.y=editing?0:offset
 
 terrain.position.y=-.4
 townGroup.updateMatrixWorld(true)
 cars.forEach(g=>g.visible=playing)
 for(let z=0;z<8;z++)for(let x=0;x<8;x++){
 let i=path.findIndex(v=>v[0]===x&&v[1]===z)
 if(i<0&&!editing)continue
 let pos=point([x,z]),effect=events[i]&&effects[events[i][0]]
 let color=i<0?0xcceaa6:i===0?0x135d79:i===path.length-1?0xc94437:effect?effect[1]:0x238f76
 mesh(new RoundedBoxGeometry(2.88,.32,2.88,1,.12),color,pos.x,.1,pos.z,board)
 if(i<0)continue
 let a=document.createElement('canvas');a.width=a.height=160
 let c=a.getContext('2d');c.fillStyle='white';c.textAlign='center';c.font='bold 45px sans-serif'
 c.fillText(i===0?'起点':i===path.length-1?'终点':effect?effect[0]:String(i),80,effect?72:96)
 if(effect){c.font='bold 26px sans-serif';c.fillText(events[i][1],80,116)}
 if(i<path.length-1){let [u,v]=path[i+1];c.font='bold 32px sans-serif';c.fillText(u>x?'→':u<x?'←':v>z?'↓':'↑',80,149)}
 let tile=mesh(new T.PlaneGeometry(2.82,2.82),0xffffff,pos.x,.268,pos.z,board)
 tile.rotation.x=-Math.PI/2;tile.material.map=new T.CanvasTexture(a);tile.material.transparent=true;tile.userData.ownMap=true
 }
 }
 const previous=window.previewFrame
 function render(){
 let aspect=innerWidth/innerHeight,h=Math.max(16.7,17/aspect)/zoom
 Object.assign(eye,{left:-h*aspect,right:h*aspect,top:h,bottom:-h})
 eye.position.set(60*Math.sin(az)*Math.cos(pitch),60*Math.sin(pitch),60*Math.cos(az)*Math.cos(pitch));eye.lookAt(0,0,0);eye.updateProjectionMatrix();eye.updateMatrixWorld()
 r.render(scene,eye);return true
 }
 window.previewFrame=render
 function exit(){closed=true;window.previewFrame=previous;clean(scene);ui.remove();document.body.classList.remove('racing')}
 function top(){
 head.replaceChildren();button(head,'‹ 退出',()=>{if(playing&&!over){if($('quitRace'))return;let q=document.createElement('section');q.id='quitRace';q.className='result';q.textContent='结束这场比赛？';button(q,'继续',()=>q.remove());button(q,'退出',exit);ui.append(q)}else exit()},'raceExit')
 if(playing)players.forEach((p,i)=>{let label=document.createElement('span');label.className=i?'blue':'red';label.textContent=(turn===i?'▶ ':'')+names[i]+' '+p.pos+'/'+(path.length-1)+(p.skip?' 休息':'')+(p.twice?' ×2':'');head.append(label)})
 else{let t=document.createElement('b');t.textContent=editing?'点相邻格铺路 · '+path.length+'/36':'积木世界大冒险 · '+path.length+' 格';head.append(t)}
 if(!editing){button(head,'－',()=>zoom=Math.max(.7,zoom/1.2));button(head,'＋',()=>zoom=Math.min(1.6,zoom*1.2));button(head,'复位',()=>{zoom=1;az=0;pitch=1.04})}
 }
 function setup(){
 editing=playing=busy=over=false;az=0;pitch=1.04;zoom=1;top();draw();foot.replaceChildren()
 button(foot,'自动路线',()=>{path=ring();setup()})
 button(foot,'自己铺路',()=>{editing=true;path=[];pitch=1.569;az=0;zoom=1;top();draw();foot.replaceChildren()
 button(foot,'取消',()=>{path=JSON.parse(readRecord(routeKey)||'null')||ring();setup()})
 button(foot,'撤销',()=>{path.pop();draw();top()})
 button(foot,'完成（至少 8 格）',()=>{if(path.length>=8){storeList(routeKey,path);setup()}},'finishRoute')
 },'editRoute')
 button(foot,'双人出发',beginGame,'roll')
 }
 ui.onpointerdown=e=>{if(e.target!==ui)return
 if(editing){
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},eye)
 let v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.26),new T.Vector3())
 let x=Math.round(v.x/3+3.5),z=Math.round(v.z/3+3.5),last=path[path.length-1]
 if(x<0||z<0||x>7||z>7||path.length>=36||path.some(p=>p[0]===x&&p[1]===z)||last&&Math.abs(last[0]-x)+Math.abs(last[1]-z)!==1)return
 path.push([x,z]);draw();top();return
 }
 grab=[e.clientX,e.clientY,az,pitch];ui.setPointerCapture(e.pointerId)}
 ui.onpointermove=e=>{if(grab){az=grab[2]-(e.clientX-grab[0])*.009;pitch=Math.max(.38,Math.min(1.569,grab[3]+(e.clientY-grab[1])*.007))}}
 ui.onpointerup=ui.onpointercancel=()=>grab=null
 const pause=ms=>new Promise(done=>setTimeout(done,ms))
 function spot(i,n){let p=point(path[n]);p.y=.32+board.position.y;p.z+=i?.61:-.61;return p}
 let status,die,roll,spins=0
 const faces=[[0,0],[0,90],[90,0],[-90,0],[0,-90],[0,180]]
 function beginGame(){
 storeList(routeKey,path);playing=true;busy=over=false;turn=0;players=[{pos:0},{pos:0}]
 draw();top();cars.forEach((g,i)=>g.position.copy(spot(i,0)))
 foot.innerHTML='<b id="status"></b><div id="die"></div>';status=$('status');die=$('die')
 faces.forEach(([x,y],i)=>{let a=document.createElement('i');for(let v of [[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][i]){
 let dot=document.createElement('b');dot.style.cssText='position:absolute;border-radius:50%;width:19%;height:19%;background:#173e67;left:'+(12+29*(v%3))+'%;top:'+(12+29*Math.floor(v/3))+'%';a.append(dot)
 }a.style.transform='rotateX('+x+'deg) rotateY('+y+'deg) translateZ(4vh)';die.append(a)})
 roll=button(foot,'摇骰子',play,'roll');ready()
 }
 function ready(){busy=false;roll.disabled=false;status.textContent='轮到'+names[turn]+(players[turn].shield?' · 护盾':'')+(players[turn].twice?' · 双倍':'')}
 async function walk(n){
 const player=players[turn],end=Math.min(path.length-1,Math.max(0,player.pos+n))
 while(player.pos!==end&&!closed){
 let a=spot(turn,player.pos);player.pos+=Math.sign(end-player.pos);let b=spot(turn,player.pos)
 for(let k=1;k<=8;k++){if(closed)return;let v=cars[turn].position.lerpVectors(a,b,k/8);v.y+=Math.sin(k*Math.PI/8)*.72;await pause(29)}
 top()
 }
 }
 async function play(){
 if(busy||over||closed)return
 busy=true;roll.disabled=true
 let p=players[turn],n=1+Math.floor(Math.random()*6),[x,y]=faces[n-1]
 spins++;die.style.transform='rotateY('+(spins*720-y)+'deg) rotateX('+(spins*720-x)+'deg)'
 status.textContent='摇一摇…';await pause(730);if(closed)return
 status.textContent=names[turn]+' · '+n+' 点'+(p.twice?' ×2':'')
 await walk(n*(p.twice?2:1));p.twice=false;if(closed)return
 let event=events[p.pos],again=false
 if(event){
 let [code,label,idx]=event
 if(label==='幸运格'){code=['boost','again','double','rescue','back'][Math.floor(Math.random()*5)]}
 if(code==='rescue'){p.shield=true;label+=' · 获得护盾'}
 if(p.shield&&['stop','back'].includes(code)){p.shield=false;code='boost';label='护盾保护'}
 let eff=effects[code]
 status.textContent=label+' · '+eff[2]
 if(idx!=null)mini[idx].scale.setScalar(1.2)
 await pause(1050);if(closed)return
 if(idx!=null)mini[idx].scale.setScalar(1)
 if(eff[3])await walk(eff[3])
 if(code==='double')p.twice=true
 if(code==='stop')p.skip=true
 again=code==='again'
 }
 if(closed)return
 if(p.pos===path.length-1){
 over=true;top();foot.replaceChildren();foot.textContent='🏆 '+names[turn]+' 获胜！';button(foot,'再来一局',beginGame,'restartRace');button(foot,'选路线',setup);return
 }
 if(!again)turn=1-turn
 while(players[turn].skip){players[turn].skip=false;status.textContent=names[turn]+' 休息一轮';await pause(950);if(closed)return;turn=1-turn}
 top();ready()
 }
 setup()
}
