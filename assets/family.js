const family=(()=>{
 const root=document.createElement('div')
 root.id='family';root.hidden=true;document.body.append(root)
 const activities=[]
 const child=localStorage.child50||'main'
 const profiles=JSON.parse(localStorage.profiles50||'{"main":"小伙伴"}')
 const key50=child==='main'?'acornTasks':'acornTasks.'+child
 const progress=JSON.parse(localStorage[key50]||'{"stars":{},"last":{},"level":0}')
 function save(){localStorage[key50]=JSON.stringify(progress)}
 function pick(a){
 const index=Math.floor(Math.random()*a.length)
 if(a.length<2||a.length>30)return a[index]
 const key=JSON.stringify(a)
 if(key.length>9000)return a[index]
 const id=String([...key].reduce((acc,c)=>(Math.imul(acc,31)+c.codePointAt(0))|0,0))
 const n=progress.last[id]===index?(index+1)%a.length:index
 if(Object.keys(progress.last).length>90)progress.last={}
 progress.last[id]=n
 return a[n]
 }
 function album(){
 const top=shell('我的星星册',home)
 const main=element(root,'div','','fMain')
 button(top,'职业与兑换',careers,'jobs41')
 const finished=activities.filter(a=>progress.stars[a.id]).length
 element(main,'h2','已点亮 '+finished+' / '+activities.length+' 枚徽章')
 const grid=element(main,'div','','fGrid')
 for(const a of activities){
 const n=progress.stars[a.id]||0,card=button(grid,'',()=>start(a))
 card.style.background=n?a.color:'#f7f6ed'
 element(card,'span',n?a.icon:'☆')
 element(card,'b',a.title)
 element(card,'small',n?'⭐ × '+n:'点我试试')
 }
 }
 let duo=!!progress.duo,step=0,task,round=[],done=false
 function element(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
 }
 function close(){read36("");root.replaceChildren();root.hidden=true;awake()}
 function shell(title,back){
 root.scrollTop=0
 read36("");root.replaceChildren();root.hidden=false
 const top=element(root,'div','','fTop')
 button(top,'‹ '+(back===close?'回世界':'回小镇'),back,'fBack')
 element(top,'strong',title)
 return top
 }
 function home(){
 root.scrollTop=0
 const top=shell(child==='main'?'橡果小镇':profiles[child],close)
 const tools=element(top,'div','','fTools')
 button(tools,progress.auto?'自动难度 ⇄':progress.level?'挑战版 ⇄':'轻松版 ⇄',()=>{if(progress.auto){progress.auto=false;progress.level=0}else if(progress.level)progress.auto=true;else progress.level=1;save();home()},'fLevel')
 button(tools,duo?'亲子接力 ⇄':'自己玩 ⇄',()=>{duo=!duo;progress.duo=duo;save();home()},'fDuo')
 button(tools,'⭐ '+Object.values(progress.stars).reduce((a,b)=>a+b,0),album,'fStars')
 const main=element(root,'div','','fMain')
 element(main,'h2',duo?'大人和孩子轮流来，一起解决小难题':'今天，想去哪里帮忙？')
 const grid=element(main,'div','','fGrid')
 for(const a of activities){
 const card=button(grid,'',()=>start(a),'f'+a.id)
 card.style.background=a.color
 if(progress.stars[a.id])element(card,'i','★')
 element(card,'span',a.icon)
 element(card,'b',a.title);element(card,'small',a.detail)
 }
 }
 function start(a){
 task=a;step=0
 const level=progress.level
 progress.skills??={}
 if(progress.auto)progress.level=Number((progress.skills[a.id]||0)>=2)
 round=a.create();progress.level=level;round.helped=false
 if(a.id==='Fire'&&progress.stars.Fire){
 const n=pick(progress.level?[5,6,7,8]:[2,3,4])
 const d=pick([2,3,4,5])
 round[0]=pick([round[0],quiz('消防站的窗有四条一样长的边和四个直角，是什么形状？',['正方形','圆形','三角形'],'先数一数边的数量。','正方形的四条边一样长，四个角都是直角。')])
 round[1]=quiz('路都畅通，选最短的路。',[d+' 格',d+2+' 格',d+4+' 格'],'格子越少，路越短。',d+' 格是最短的。')
 round[2]=quiz('消防员需要 '+n+' 对手套，共几只？',[n*2+' 只',n+' 只',n*2+2+' 只'],'每对两只，两个两个地数。',n+' + '+n+' = '+n*2+'。')
 }
 show()
}
 function show(){
 done=false
 const q=round[step],top=shell(task.icon+' '+task.title,home)
 button(top,'🔊 读题',()=>read36(q.title),'read36')
 element(top,'b',(step+1)+' / '+round.length)
 const main=element(root,'div','','fPlay')
 element(main,'small',duo?(task.id==='Secret'?(step%2?'孩子看图描述 · 大人猜':'大人看图描述 · 孩子猜'):step%2?'大人操作 · 孩子指挥':'孩子操作 · 大人读题'):'想一想，再动手')
 element(main,'h2',q.title)
 const area=element(main,'div','','fArea'),help=element(main,'div','','fHelp')
 const hint=button(help,'提示',()=>{progress.hints??={};progress.hints[task.id]=(progress.hints[task.id]||0)+1;save();round.helped=true;message.textContent=q.hint;read36(q.hint)},'fHint')
 const message=element(help,'div',q.tip||'')
 function reply(ok,txt){
 if(done)return
 message.textContent=txt||(ok?q.why:q.hint)
 if(!ok){if(!q.draw)round.helped=true;return}
 done=true;chime(730);hint.remove();area.classList.add('solved')
 button(help,step+1===round.length?'领星星':'下一步',()=>{step++;if(step===round.length)finish();else show()},'fNext').className='fPrimary'
 }
 if(q.draw)q.draw(area,reply)
 else{
 const answers=element(area,'div','','fAnswers')
 const choices=[...q.options]
 for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
 for(const value of choices){
 const b=button(answers,value,()=>{
 if(done)return
 const ok=value===q.answer
 b.className=ok?'good':'retry';reply(ok)
 })
 }
 }
 }
 function finish(){
 progress.skills[task.id]=Math.max(0,Math.min(3,(progress.skills[task.id]||0)+(round.helped?-1:1)))
 progress.stars[task.id]=(progress.stars[task.id]||0)+1
 save()
 chime(620);setTimeout(()=>chime(820),150);const top=shell('完成任务',home)
 const main=element(root,'div','','fEnd')
 element(main,'span','⭐')
 element(main,'h2',task.title+' · 第 '+progress.stars[task.id]+' 颗星！')
 element(main,'p',task.praise)
 if(task.link)button(main,'去世界试玩',()=>{close();startGame(task.link)})
 button(main,'看徽章',album,'fMedals')
 button(main,'换个任务',home,'fAgain').className='fPrimary'
 }
 function quiz(title,options,hint,why){return {title,options,answer:options[0],hint,why}}
 activities.push({id:'Fire',link:1,icon:'🚒',title:'消防小队',detail:'找图形 · 选路线',color:'#ffdfd1',praise:'你给消防员送到了合适的装备。',create:()=>[
 quiz('给消防车装上轮子，选哪种形状？',['● 圆形','▲ 三角形','■ 正方形'],'找没有角、能平稳滚动的形状。','圆形没有角，车轮能平稳滚动。'),
 quiz('两条路都畅通，哪条路更短？',['3 格','5 格','7 格'],'数一数，哪条路经过的格子最少？','3 比 5 和 7 都小。'),
 quiz('消防员需要两对手套。共几只？',['4 只','2 只','6 只'],'一对有两只，再加一对。','两对就是 2 + 2 = 4 只。')
 ]})

 function pipes(){
 return {title:'修好水管，让水流到花园',hint:'点一下弯管就能旋转。让上管连到左边的水龙头，下管连到右边的小苗。',why:'管道接通了，花园又有水啦！',draw(area,reply){
 const angles=[pick([1,2,3]),pick([1,2,3])]
 const row=element(area,'div','','pipeRow')
 element(row,'span','🚰')
 const flower=element(row,'span','🌱')
 angles.forEach((n,i)=>{
 const b=button(row,'',()=>{
 if(done)return
 angles[i]=(angles[i]+1)%4;render()
 if(angles.every(n=>!n)){flower.textContent='🌷';reply(true)}
 },'pipe'+i)
 row.insertBefore(b,flower);b.setAttribute('aria-label',i?'下面的弯管':'上面的弯管')
 b.innerHTML='<svg viewBox="0 0 100 100"><path d="'+(i?'M50 0V30Q50 50 70 50H100':'M0 50H30Q50 50 50 70V100')+'" fill="none" stroke-width="20" stroke-linecap="round"/></svg>'
 function render(){b.firstChild.style.transform='rotate('+angles[i]*90+'deg)';b.firstChild.style.stroke=angles[i]?'#78888e':'#1688ba';b.classList.toggle('connectedPipe',!angles[i])}
 render()
 })
 }}
 }
 activities.push({id:'Fix',icon:'🔧',title:'修理工坊',detail:'认形状 · 转水管',color:'#d4e8fa',praise:'你靠观察和旋转修好了喷水器。',create:()=>[
 pick([quiz('缺了一颗六边形螺帽，选哪块？',['⬡','△','□'],'沿着边数，找出有六条边的。','六边形有六条边、六个角。'),quiz('要一块有三个角的零件。',['△','○','□'],'从顶端开始数角。','三角形有三个角。')]),
 pipes(),quiz('齿轮依次转动，下一颗是什么颜色？ 🟠 🟢 🟠 🟢',['🟠 橙色','🟢 绿色','🔵 蓝色'],'每两颗重复一次。','橙、绿为一组，下一组从橙色开始。')
 ]})

 function route(icon,end,parking=false){
 const blocks=pick([[2,5,10],[1,6,9],[5,7,8]])
 return {title:parking?'避开路障，开进停车位':'绕过树，把包裹送到学校',hint:'点车子旁边的格子。每次只能上、下、左、右走一格。',why:parking?'停稳啦！':'包裹送到了！',tip:'点相邻的空格前进',draw(area,reply){
 const board=element(area,'div','','routeBoard')
 let car=0
 const cells=Array.from({length:16},(_,i)=>button(board,'',()=>{
 if(done)return
 const dist=Math.abs(car%4-i%4)+Math.abs(Math.floor(car/4)-Math.floor(i/4))
 if(dist!==1||blocks.includes(i))return reply(false,dist!==1?'一次只走一格，不能斜走。':'前面有障碍，换条路吧。')
 car=i;draw()
 if(i===15)reply(true)
 else area.nextSibling.querySelector('div').textContent='继续向目标前进'
 },'road'+i))
 function draw(){cells.forEach((b,i)=>{
 b.textContent=i===car?icon:i===15?end:blocks.includes(i)?parking?'🚧':'🌳':''
 b.setAttribute('aria-label','第'+(Math.floor(i/4)+1)+'行，第'+(i%4+1)+'列 '+b.textContent)
 b.className=i===car?'car':blocks.includes(i)?'block':i===15?'goal':''
 })}
 draw()
 }}
 }
 activities.push({id:'Send',icon:'📦',title:'快乐送货',detail:'数一数 · 走迷宫',color:'#f6e5b6',praise:'学校收到文具了。你能讲讲刚才怎样绕过树的吗？',create:()=>{
 const a=pick(progress.level?[7,8,9,11]:[2,3,4]),b=pick(progress.level?[4,6,7]:[1,2,3]),n=a+b
 return [quiz('有 '+a+' 盒彩笔，又装了 '+b+' 盒，现在有几盒？',[n+' 盒',n+1+' 盒',n-1+' 盒'],'从 '+a+' 开始再往后数 '+b+' 个数。',a+' + '+b+' = '+n),route('🚚','🏫'),quiz('小雨忘了带笔，怎么帮她？',['借她一支','藏起铅笔','拿走作业'],'想一想她现在需要什么。','送到文具也分享文具，你真细心。')]
 }})

 function parkingBay(){
 const n=pick(progress.level?[12,14,16,18,20]:[2,4,6,8,10])
 return quiz('车牌上的数比 '+(n-1)+' 多 1，停哪一位？',[n+' 号',n+1+' 号',n-1+' 号'],'找紧挨着 '+(n-1)+' 的下一个数。',(n-1)+' + 1 = '+n)
 }
 activities.push({id:'Park',icon:'🚗',title:'停车达人',detail:'看车牌 · 找车位',color:'#d6ead8',praise:'你会读线索，也会规划路线了。',create:()=>[
 parkingBay(),route('🚗','🅿️',true),pick([quiz('停车场有 8 辆车，开走 3 辆，还剩几辆？',['5 辆','4 辆','6 辆'],'从 8 开始，往回数 3 下。','8 − 3 = 5。'),quiz('小车在第 2 层，再上两层，到哪一层？',['4 层','3 层','5 层'],'先到第 3 层，再上一层。','2 + 2 = 4。')])
 ]},{id:'Help',icon:'🐾',title:'伙伴救援',detail:'听线索 · 帮动物',color:'#f8dbde',praise:'你找到了迷路的小动物，还把它送回家了。',create:()=>{
 const animal=pick([['🐰','长耳朵，短尾巴','兔子'],['🐱','留胡须，喵喵叫','小猫'],['🐥','黄绒毛，叽叽叫','小鸡']])
 return [quiz('谁迷路了？'+animal[1],[animal[0],...['🐰','🐱','🐥'].filter(v=>v!==animal[0])],'想一想它的耳朵和叫声。','找到了，是'+animal[2]+'！'),
 quiz('它住在蓝房子旁边，门牌是双数。',['🔵 6','🔵 3','🟡 4'],'先看颜色，再找能两两配对的数字。','6 能分成 3 对。'),
 {...route(animal[0],'🏠'),title:'帮'+animal[2]+'绕过树，找到家',why:'谢谢你送我回家！'}]
 }})

 const strokes={
 A:'10,90 50,10 90,90|28,55 72,55',B:'20,10 20,90|20,10 60,10 76,19 76,40 60,49 20,49|20,49 65,49 81,60 81,80 65,90 20,90',
 C:'83,23 66,10 36,10 17,30 17,70 36,90 66,90 83,77',D:'20,10 20,90|20,10 55,10 80,32 80,68 55,90 20,90',
 E:'80,10 20,10 20,90 80,90|20,50 70,50',F:'80,10 20,10 20,90|20,50 68,50',G:'82,23 66,10 36,10 17,30 17,70 36,90 66,90 83,77 83,53 55,53',
 H:'20,10 20,90|80,10 80,90|20,50 80,50',I:'25,10 75,10|50,10 50,90|25,90 75,90',J:'25,10 80,10|66,10 66,75 54,90 31,90 18,74',
 K:'20,10 20,90|80,10 20,54 80,90',L:'20,10 20,90 80,90',M:'12,90 12,10 50,60 88,10 88,90',N:'20,90 20,10 80,90 80,10',
 O:'50,10 28,14 16,35 16,65 28,86 50,90 72,86 84,65 84,35 72,14 50,10',
 P:'20,90 20,10 65,10 80,23 80,41 65,55 20,55',R:'20,90 20,10 65,10 80,23 80,41 65,55 20,55|50,55 82,90',
 S:'80,22 64,10 35,10 20,23 20,37 36,48 65,52 80,63 80,78 64,90 35,90 20,78',
 T:'12,10 88,10|50,10 50,90',U:'18,10 18,70 30,88 50,90 70,88 82,70 82,10',V:'12,10 50,90 88,10',W:'9,10 28,90 50,38 72,90 91,10',
 X:'15,10 85,90|85,10 15,90',Y:'14,10 50,50 86,10|50,50 50,90',Z:'15,10 85,10 15,90 85,90'
 }
 strokes.Q=strokes.O+'|60,64 88,92'
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
 function tracing(letter,pattern=strokes[letter]){
 return {title:'沿着浅色线描一描 '+letter,hint:'从绿色圆点开始，松手可以接着画。',why:'线条都连起来了！',draw(area,reply){
 const canvas=element(area,'canvas','','tracePad')
 canvas.dataset.pattern=pattern;canvas.width=canvas.height=400
 const ctx=canvas.getContext('2d');ctx.scale(4,4);ctx.lineCap=ctx.lineJoin='round'
 const samples=[]
 ctx.strokeStyle='#c1d8dd';ctx.lineWidth=11
 for(const line of pattern.split('|')){
 const coords=line.split(' ').map(pt=>pt.split(',').map(Number))
 ctx.beginPath()
 coords.forEach(([x,y],i)=>{
 ctx.lineTo(x,y)
 if(i){const [a,b]=coords[i-1],n=Math.ceil(Math.hypot(x-a,y-b)/3)
 for(let j=0;j<=n;j++)samples.push([a+(x-a)*j/n,b+(y-b)*j/n])}
 })
 ctx.stroke()
 }
 let last=null,hit=new Set()
 const meter=element(area,'div','0%','traceScore')
 const reset=button(meter,'重画',()=>{if(!done)show()})
 ctx.strokeStyle='#187e72';ctx.lineWidth=5
 ctx.beginPath();ctx.arc(...samples[0],3,0,7);ctx.stroke()
 function ink(e){
 if(done||!canvas.hasPointerCapture(e.pointerId))return
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*100/r.width,y=(e.clientY-r.top)*100/r.height
 const [a,b]=last||[x,y],n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/2))
 ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()
 for(let k=0;k<=n;k++)samples.forEach(([u,v],i)=>{if(Math.hypot(u-a-(x-a)*k/n,v-b-(y-b)*k/n)<7)hit.add(i)})
 last=[x,y];meter.firstChild.nodeValue=Math.round(hit.size*100/samples.length)+'%'
 }
 canvas.onpointerdown=e=>{last=null;canvas.setPointerCapture(e.pointerId);ink(e)}
 canvas.onpointermove=ink
 canvas.onpointerup=e=>{ink(e);last=null;if(hit.size/samples.length>=.86){reset.disabled=true;reply(true)}else reply(false,'再描一描还没覆盖的浅色线。')}
 }}
 }
 function options(pool,answer){
 if(progress.level&&pool.length>4){
 const rest=[...pool];rest.splice(rest.indexOf(answer),1)
 const result=[answer]
 while(result.length<4)result.push(...rest.splice(Math.floor(Math.random()*rest.length),1))
 return result
 }
 const rest=pool.filter(c=>c!==answer),a=pick(rest)
 return [answer,a,pick(rest.filter(c=>c!==a))]
 }
 activities.push({id:'ABC',icon:'✏️',title:'字母画室',detail:'认字母 · 描一描',color:'#e2ddf8',praise:'试试用手指在空中再写一遍。',create:()=>{
 const l=pick(alphabet),lower=l.toLowerCase()
 return [quiz('找出和 '+l+' 一样的字母',options(alphabet,l),'看清楚每一条线的方向。','这是大写字母 '+l+'。'),tracing(l),quiz(l+' 的小写是哪一个？',options(alphabet,l).map(c=>c.toLowerCase()),'找一找 '+lower+'。',l+' 和 '+lower+' 是一对。')]
 }})

 const words=[
 ['🐱','猫','CAT'],['🐶','狗','DOG'],['🐷','猪','PIG'],['🐟','鱼','FISH'],['🐦','鸟','BIRD'],['🐴','马','HORSE'],['🐮','牛','COW'],['🐑','羊','SHEEP'],
 ['🌙','月','MOON'],['☀️','日','SUN'],['🌳','树','TREE'],['🌸','花','FLOWER'],['🌧️','雨','RAIN'],['🔥','火','FIRE'],['💧','水','WATER'],['⛰️','山','HILL'],
 ['🚗','车','CAR'],['🚢','船','SHIP'],['📖','书','BOOK'],['✋','手','HAND'],['👁️','眼','EYE'],['👄','口','MOUTH'],['👂','耳','EAR'],['🚪','门','DOOR']]
 function arrange(title,word,hint,why){
 return {title,hint,why,draw(area,reply){
 const rack=element(area,'div','','rack')
 const out=element(rack,'b','＿'.repeat(word.length))
 const tiles=element(rack,'div','','fAnswers')
 let count=0
 const letters=[...word]
 letters.push(letters.shift())
 for(const l of letters){
 const b=button(tiles,l,()=>{
 if(done)return
 if(word[count]!==l)return reply(false,'再看看第 '+(count+1)+' 个位置。'+hint)
 b.disabled=true;count++;chime(340+count*60)
 out.textContent=word.slice(0,count)+'＿'.repeat(word.length-count)
 reply(count===word.length,count===word.length?why:'拼对了，接着来。')
 })
 }
 }}
 }
 activities.push({id:'Word',icon:'🔤',title:'单词快递',detail:'看图 · 拼单词',color:'#f9e4bd',praise:'单词包裹送达！和家人轮流读一遍。',create:()=>{
 const [icon,cn,en]=pick(words.filter(w=>progress.level?w[2].length>=4:w[2].length<=4))
 return [quiz(icon+' 选出对应的英文单词',options(words.map(w=>w[2]),en),'首字母是 '+en[0]+'，完整单词是 '+en+'。',icon+' '+cn+' 的英文是 '+en.toLowerCase()+'。'),
 arrange(icon+' 按顺序拼出 '+en,en,'顺序是 '+[...en].join(' · '),'拼好了！'+en+' 和 '+en.toLowerCase()+' 是同一个词。'),
 quiz('哪个图表示 '+en.toLowerCase()+'？',options(words.map(w=>w[0]),icon),'回想刚才包裹上的图案。',icon+' '+en.toLowerCase()+'，你记住了！')]
 }})

 const phrases=['小猫','小狗','小猪','金鱼','小鸟','白马','水牛','山羊','月亮','日出','大树','花朵','下雨','火车','河水','高山','汽车','小船','书本','双手','眼睛','开口','耳朵','开门']
 const riddles=[
 ['日和月站在一起，组成哪个字？','明','日月一起照，光明的明。'],
 ['两个木并排，组成哪个字？','林','两棵树木组成树林的林。'],
 ['上面一个木，下面两个木。','森','许多树，变森林。'],
 ['一个人靠在树旁。','休','人靠着树，休息的休。'],
 ['小字在上，大字在下。','尖','上面小，下面大，顶端尖。'],
 ['一口咬掉牛尾巴。','告','牛字下方的竖缩短，下面添一个口。']]
 activities.push({id:'Hanzi',icon:'📚',title:'识字书屋',detail:'看图识字 · 猜字谜',color:'#cce9e7',praise:'试着用今天的词说一句话，请家人接下一句。',create:()=>{
 const item=pick(words),[icon,cn]=item,phrase=phrases[words.indexOf(item)]
 const [title,answer,why]=pick(riddles)
 return [quiz(icon+' 找一找，哪个字和图片相配？',options(words.map(w=>w[1]),cn),'它藏在“'+phrase+'”里面。',icon+' '+cn+'，可以组成“'+phrase+'”。'),
 arrange('点字组词 '+phrase,phrase,'先选“'+phrase[0]+'”。','一起读一读：'+phrase+'。'),
 quiz(title,options(riddles.map(r=>r[1]),answer),why,'谜底是“'+answer+'”。'+why)]
 }})

 const facts=[
 ['哪种动物有八条腕？','章鱼','小猫','企鹅','章鱼有八条腕，腕上有吸盘。'],
 ['蝴蝶小时候是什么样子？','毛毛虫','蝌蚪','小鱼','毛毛虫长大后化成蛹，最后变成蝴蝶。'],
 ['哪种动物用鳃呼吸？','金鱼','兔子','海豚','金鱼用鳃从水里获得氧气。海豚用肺呼吸。'],
 ['白天的影子是怎么来的？','物体挡住光','风吹出来','地面冒出来','物体挡住光时，背光的一面就有了影子。'],
 ['哪种动物会在腹部的袋子里养宝宝？','袋鼠','山羊','长颈鹿','小袋鼠出生后会爬进妈妈的育儿袋。'],
 ['把冰块放在温暖的房间，会发生什么？','变成水','长出叶子','变成石头','冰吸收热量，会慢慢融化成水。'],
 ['为什么星星白天很难看见？','天空太亮','星星睡觉','星星消失','白天明亮的天空盖过了微弱的星光。']]
 const art=[
 ['小房子','12,46 50,12 88,46 12,46|22,46 22,88 78,88 78,46|43,88 43,66 57,66 57,88'],
 ['小帆船','10,65 90,65 72,86 27,86 10,65|50,65 50,10 80,56 50,56|42,25 16,56 42,56 42,25'],
 ['小鱼','10,50 43,22 72,50 43,78 10,50|72,50 90,30 90,70 72,50']]
 activities.push({id:'Think',link:5,icon:'🎨',title:'脑力画坊',detail:'推理 · 画图 · 趣闻',color:'#d7eafa',praise:'把画里的形状找出来，再试着用积木搭一搭。',create:()=>{
 const [question,correct,a,b,why]=pick([...facts,...knowledge37])
 const logic=pick([
 quiz('小鹿比小兔高，小兔比小猫高。谁最矮？',['小猫','小兔','小鹿'],'按从高到矮的顺序排一排。','从高到矮是小鹿、小兔、小猫。'),
 quiz('红车先到，蓝车最后到。绿车是第几名？',['第二','第一','第三'],'一共只有三辆车。','中间的位置留给了绿车。'),
 quiz('按规律接着画。▲ ● ● ▲ ● ● ？',['▲','●','■'],'每三个图形是一组。','又该从三角形开始了。')])
 return [logic,tracing(...pick(art)),quiz(question,[correct,a,b],why,why)]
 }})
 function memory(n){
 const symbols=['🍎','🌙','🌸','🚗','🐳','🍀']
 const deck=[...symbols],target=[]
 while(target.length<n)target.push(...deck.splice(Math.floor(Math.random()*deck.length),1))
 return {title:duo?'秘密线索 · 看图的人先拿手机':'记住从左到右的图案',hint:duo?'说出每张图的特点，不要直接说名字。':'试着把这些图编成一个小故事。',why:'顺序完全正确！',draw(area,reply){
 const rack=element(area,'div','','rack')
 const out=element(rack,'b',target.join('  '),'sequence')
 const control=element(rack,'div','','fAnswers')
 let count=0
 function reveal(){
 count=0;control.replaceChildren();out.textContent=target.join('  ')
 area.parentNode.querySelector('h2').textContent=duo?'看图的人记住顺序，再把手机交给伙伴':'记住从左到右的图案'
 button(control,duo?'藏好，交给伙伴':'我记住了',guess,'hideClue')
 }
 function guess(){
 control.replaceChildren()
 out.textContent='□ '.repeat(n)
 area.parentNode.querySelector('h2').textContent=duo?'听伙伴的描述，依次点图案':'按刚才的顺序点图案'
 for(const icon of symbols){
 const b=button(control,icon,()=>{
 if(done)return
 if(icon!==target[count])return reply(false,duo?'请伙伴再给一个提示。':'再想一想，也可以点重看。')
 b.disabled=true;count++
 out.textContent=target.slice(0,count).join(' ')+' □'.repeat(n-count)
 if(count===n)reply(true)
 else reply(false,'找到了！继续下一张。')
 })
 }
 button(control,'重看',()=>{if(!done)reveal()})
 }
 reveal()
 }}
 }
 activities.push({id:'Secret',icon:'🎁',title:'秘密线索',detail:'说特征 · 练记忆',color:'#f4d9cf',praise:'说说哪个提示最有用。再来一轮，换人描述！',create:()=>[memory(2),memory(progress.level?4:3),memory(progress.level?5:3)]})
 function careers(){
 const top=shell('职业与兑换',album)
 const main=element(root,'div','','fMain')
 const jobs=progress.jobs||{},owned=progress.owned||[]
 const total=Object.values(progress.stars).reduce((a,b)=>a+b,0)+Object.values(jobs).reduce((a,b)=>a+b,0)
 element(main,'h2','可用星星 '+(total-owned.length*2)+' · 每件 2 星')
 for(const role of ['救援员','驾驶员','探险家'])element(main,'p',role+' · '+(jobs[role]||0)+' 次 · '+(1+Math.floor((jobs[role]||0)/3))+' 级')
 for(const type of ['星星奖杯','彩虹奖牌','金色橡果']){
 const has=owned.includes(type)
 button(main,(has?'摆放 ':'兑换 ')+type,()=>{
 if(!has){owned.push(type);progress.owned=owned;save()}
 close();pickType(type)
 }).disabled=!has&&total-owned.length*2<2
 }
 }
 function reward(id){
 const role=[1,11,12].includes(id)?'救援员':[2,3,6,15].includes(id)?'驾驶员':'探险家'
 progress.jobs??={};progress.jobs[role]=(progress.jobs[role]||0)+1;save()
 }
 const customKey='custom50.'+child
 const custom=JSON.parse(localStorage[customKey]||'[]')
 function refreshCustom(){
 const index=activities.findIndex(a=>a.id==='Custom')
 if(index>=0)activities.splice(index,1)
 if(custom.length)activities.push({id:'Custom',icon:'💌',color:'#eedffa',title:'家人出题',detail:'一起想一想',praise:'讲一讲你的思路。',create:()=>custom.slice(-3).map(([q,a,b,c,h])=>quiz(q,[a,b,c],h,'答案是 '+a))})
 }
 refreshCustom()
 function author(){
 const pane=roomPanel('家人出题 · 最近三题组成一轮')
 const fields=['题目','正确答案','其他选项一','其他选项二','提示'].map((label,i)=>{
 const input=element(pane,'input');input.placeholder=label;input.maxLength=i===0||i===4?40:10;return input
 })
 button(pane,'保存题目',()=>{
 const row=fields.map(input=>input.value.trim())
 if(row.includes('')||new Set(row.slice(1,4)).size!==3)return explain(pane,'请填完整，三个选项要不同')
 custom.push(row);localStorage[customKey]=JSON.stringify(custom);refreshCustom();parents()
 },'save50')
 if(custom.length)button(pane,'移除最新题',()=>{if(confirm('移除最新一道题？')){custom.pop();localStorage[customKey]=JSON.stringify(custom);refreshCustom();author()}})
 button(pane,'取消',parents)
 }
 function parents(){
 const pane=roomPanel('家长中心 · '+profiles[child])
 const people=element(pane,'select')
 for(const [id,name] of Object.entries(profiles))people.add(new Option(name,id))
 people.value=child
 async function switchTo(id){await pending;if(!saveError){localStorage.child50=id;location.reload()}}
 people.onchange=()=>switchTo(people.value)
 button(pane,'新建档案',()=>{
 const name=prompt('输入昵称，不需要真实姓名')?.trim().slice(0,8)
 if(!name)return
 const id=String(Date.now());profiles[id]=name;localStorage.profiles50=JSON.stringify(profiles);switchTo(id)
 })
 button(pane,'亲子出题',author,'author50')
 const list=element(pane,'article','','report49')
 const sorted=activities.filter(a=>progress.stars[a.id]).sort((a,b)=>progress.stars[b.id]-progress.stars[a.id])
 explain(pane,sorted.length?'最近常玩的主题：'+sorted[0].title:'完成一次小镇任务，就能看到学习记录。')
 for(const a of sorted)element(list,'p',a.title+' · '+a.detail+' · 完成 '+progress.stars[a.id]+' 轮 · 提示 '+(progress.hints?.[a.id]||0)+' 次')
 element(pane,'small','记录仅用于交流，不代表能力评分。')
 const rest=element(pane,'select')
 for(const n of [0,10,20,30])rest.add(new Option(n?n+' 分钟后提醒休息':'关闭休息提醒',n))
 rest.value=localStorage.rest49||'0';rest.onchange=()=>{localStorage.rest49=rest.value;elapsed=0}
 button(pane,'返回',settingsPanel)
 }
 let elapsed=0
 setInterval(()=>{
 if(!document.hidden&&town&&+localStorage.rest49>0&&++elapsed>=+localStorage.rest49*60){
 elapsed=0
 const note=button(document.body,'休息一下吧 · 点我收起',()=>note.remove())
 note.style.cssText='position:fixed;bottom:12%;left:30%;z-index:50'
 setTimeout(()=>note.remove(),12000)
 }
 },1000)
 return {home,reward,parents}
})()
if(town){
 const link=button(bar,'小镇任务',()=>{
 if(action||running||online)return
 choice=null
 if($('paint').textContent.startsWith('结束'))$('paint').click()
 mark(-1);family.home()
 },'familyBtn')
 bar.insertBefore(link,$('runWorld'))
}

function captureWorld(){
 if(!db)return
 const c=document.createElement('canvas');c.width=288;c.height=150
 r.render(s,cam);c.getContext('2d').drawImage(el,0,0,288,150)
 writeRecord('cover.'+activeWorld.id,c.toDataURL('image/jpeg',.78))
}
if(town&&!visiting){
 const go=sessionStorage.entry34;delete sessionStorage.entry34
 if(go==='games')gameMenu()
 if(go==='family')family.home()
 if(go==='art')openGallery()
}

function read36(text){
 if(navigator.userAgent.includes('WonderLAN'))prompt('acorn.read',text)
 else if(window.speechSynthesis){speechSynthesis.cancel();if(text){const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=.86;speechSynthesis.speak(u)}}
}
