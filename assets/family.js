const family=(()=>{
 const root=document.createElement('div')
 root.id='family';root.hidden=true;document.body.append(root)
 const activities=[]
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 let duo=false,step=0,task,round=[],done=false
 function element(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
 }
 function close(){root.replaceChildren();root.hidden=true;awake()}
 function shell(title,back){
 root.replaceChildren();root.hidden=false
 const top=element(root,'div','','fTop')
 button(top,'‹ '+(back===close?'回世界':'回小镇'),back,'fBack')
 element(top,'strong',title)
 return top
 }
 function home(){
 const top=shell('橡果小镇',close)
 button(top,duo?'亲子接力':'自己玩',()=>{duo=!duo;home()},'fDuo')
 const main=element(root,'div','','fMain')
 element(main,'h2',duo?'大人和孩子轮流来，一起解决小难题':'今天，想去哪里帮忙？')
 const grid=element(main,'div','','fGrid')
 for(const a of activities){
 const card=button(grid,'',()=>start(a),'f'+a.id)
 card.style.background=a.color
 element(card,'span',a.icon)
 element(card,'b',a.title);element(card,'small',a.detail)
 }
 }
 function start(a){task=a;step=0;round=a.create();show()}
 function show(){
 done=false
 const q=round[step],top=shell(task.icon+' '+task.title,home)
 element(top,'b',(step+1)+' / '+round.length)
 const main=element(root,'div','','fPlay')
 element(main,'small',duo?(step%2?'大人操作 · 孩子来解释':'孩子操作 · 大人读题'):'想一想，再动手')
 element(main,'h2',q.title)
 const area=element(main,'div','','fArea'),help=element(main,'div','','fHelp')
 const hint=button(help,'提示',()=>{message.textContent=q.hint},'fHint')
 const message=element(help,'div',q.tip||'')
 function reply(ok,txt){
 if(done)return
 message.textContent=txt||(ok?q.why:q.hint)
 if(!ok)return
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
 const top=shell('完成任务',home)
 const main=element(root,'div','','fEnd')
 element(main,'span','⭐')
 element(main,'h2',task.title+' · 成功！')
 element(main,'p',task.praise)
 button(main,'换个任务',home,'fAgain').className='fPrimary'
 }
 function quiz(title,options,hint,why){return {title,options,answer:options[0],hint,why}}
 activities.push({id:'Fire',icon:'🚒',title:'消防小队',detail:'找图形 · 选路线',color:'#ffdfd1',praise:'你给消防员送到了合适的装备。',create:()=>[
 quiz('给消防车装上轮子，选哪种形状？',['● 圆形','▲ 三角形','■ 正方形'],'找没有角、能平稳滚动的形状。','圆形没有角，车轮能平稳滚动。'),
 quiz('两条路都畅通，哪条路更短？',['3 格','5 格','7 格'],'数一数，哪条路经过的格子最少？','3 比 5 和 7 都小。'),
 quiz('消防员需要两对手套。共几只？',['4 只','2 只','6 只'],'一对有两只，再加一对。','两对就是 2 + 2 = 4 只。')
 ]})

 function pipes(){
 return {title:'修好水管，让水流到花园',hint:'点一下弯管就能旋转。先接左边，再接右边。',why:'管道接通了，花园又有水啦！',draw(area,reply){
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
 row.insertBefore(b,flower);b.setAttribute('aria-label',i?'右边弯管':'左边弯管')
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
 const a=pick([2,3,4]),b=pick([1,2,3]),n=a+b
 return [quiz('有 '+a+' 盒彩笔，又装了 '+b+' 盒，现在有几盒？',[n+' 盒',n+1+' 盒',n-1+' 盒'],'从 '+a+' 开始再往后数 '+b+' 个数。',a+' + '+b+' = '+n),route('🚚','🏫'),quiz('小雨忘了带笔，怎么帮她？',['借她一支','藏起铅笔','拿走作业'],'想一想她现在需要什么。','送到文具也分享文具，你真细心。')]
 }})

 function parkingBay(){
 const n=pick([2,4,6,8,10,12])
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
 return {home}
})()
if(town){
 const link=button(bar,'小镇任务',family.home,'familyBtn')
 bar.insertBefore(link,$('runWorld'))
}
