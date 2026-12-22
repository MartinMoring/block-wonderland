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
 return {home}
})()
if(town){
 const link=button(bar,'小镇任务',family.home,'familyBtn')
 bar.insertBefore(link,$('runWorld'))
}
