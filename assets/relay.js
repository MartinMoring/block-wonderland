
const relay={
 round:0,answer:0,
 start(mode){
 const code=mode*100000+Math.floor(Math.random()*99999)
 this.show(code)
 },
 stop(){this.round=this.answer=0;$('relay42')?.remove()},
 show(code){
 this.stop();dismiss();if(!code)return
 if(action)finish({pointerId:action.id,type:'pointercancel'})
 mark(-1)
 this.round=code;this.winner=null
 const box=document.createElement('div');box.id='relay42';document.body.append(box)
 const head=document.createElement('h2'),note=document.createElement('p')
 box.append(head,note)
 if(!visiting)button(box,'结束',()=>this.stop(),'stop42')
 if(code>=500000){
 const set=['🌻','🍓','🍎','🍀'],goal=Array.from({length:6},(_,i)=>set[Math.floor(code/Math.pow(4,i))%4])
 let cursor=0
 head.textContent='按顺序点图案';note.textContent=goal.join(' ')
 for(const icon of set)button(box,icon,()=>{
 if(this.winner!=null||this.answer===20)return
 if(goal[cursor]===icon)cursor++;else cursor=0
 note.textContent=goal.slice(cursor).join(' ')
 if(cursor===6){this.answer=20;note.textContent='完成！等待结果'}
 })
 if(!visiting)button(box,'再来一轮',()=>this.start(5))
 return
 }
 if(code>=400000){
 const blocks=code%2?[2,5,10]:[1,6,9]
 head.textContent=visiting?'驾驶员 · 听指令点相邻格':'领航员 · 告诉伙伴如何绕开树'
 const grid=document.createElement('div');grid.className='routeBoard';grid.style.width='fit-content';grid.style.margin='auto';box.append(grid)
 this.answer=1
 const draw=pos=>Array.from(grid.children).forEach((b,i)=>b.textContent=i===pos?'🚙':i===15?'🏠':!visiting&&blocks.includes(i)?'🌳':'')
 for(let i=0;i<16;i++)button(grid,'',()=>{
 const j=this.answer-1
 if(!visiting||j===15||Math.abs(i%4-j%4)+Math.abs((i>>2)-(j>>2))!==1)return
 if(blocks.includes(i)){note.textContent='有树！问问领航员。';return}
 this.answer=i+1;draw(i);note.textContent=i===15?'到家了！':'继续前进'
 })
 draw(0);this.draw=draw
 if(!visiting)button(box,'新路线',()=>this.start(4))
 return
 }
 if(code>=200000){
 const reverse=code>=300000,designer=reverse===visiting
 const pattern=['111010000','111101000','111010010','101101111','111110100','111100100'][code%6]
 head.textContent=designer?'设计师 · 描述积木位置':'建造师 · 听描述搭积木'
 note.textContent=designer?'从下往上、从左到右描述。':'点格子放积木，再点一次取下。'
 const grid=document.createElement('div');grid.id='blind43';box.append(grid)
 const cells=[...pattern].map((v,i)=>{
 const cell=button(grid,'',()=>{if(!designer){cell.classList.toggle('filled');this.answer=0}})
 cell.className=designer&&v==='1'?'filled':''
 cell.setAttribute('aria-label','第'+(Math.floor(i/3)+1)+'层第'+(i%3+1)+'列')
 return cell
 })
 if(!designer)button(box,'对比',()=>{
 const hits=cells.filter((c,i)=>c.classList.contains('filled')===(pattern[i]==='1')).length
 this.answer=hits===9?4:5
 note.textContent=hits===9?'完全一样，配合成功！':'还有 '+(9-hits)+' 格不同，再聊一聊。'
 },'compare43')
 if(!visiting)button(box,'交换角色',()=>this.show(code+(reverse?-100000:100000)))
 return
 }
 const missions=['学校需要接送学生','小房子冒烟了，需要消防队','动物园需要运送一箱水果']
 head.textContent=visiting?'选择合适的车辆':'调度员 · 用语言描述任务'
 note.textContent=visiting?'听房主的描述，再选择。':missions[code%3]
 if(visiting)['校车','消防车','货车'].forEach((name,i)=>button(box,name,()=>{
 this.answer=i+1;note.textContent=code%3===i?'配对成功！':'再听听线索，换辆车试试。'
 },'answer42'+i))
 else button(box,'下一题',()=>this.start(1))
 },
 sync(members){
 if(running){this.stop();return}
 const host=members.get(0)
 if(visiting&&host&&host.round!==this.round)this.show(host.round)
 if(this.round>=500000){
 if(!visiting&&this.winner==null){
 const first=[...members].find(([id,m])=>m.answer===20&&m.round===this.round)
 if(this.answer===20||first){this.winner=this.answer===20?0:first[0];this.answer=30+this.winner}
 }
 if(visiting&&host?.answer>=30)this.winner=host.answer-30
 if(this.winner!=null)$('relay42').querySelector('h2').textContent=(this.winner?this.winner+'号':'房主')+'率先完成！'
 return
 }
 if(!visiting&&this.round){
 if(this.round>=400000){
 const car=[...members.values()].find(m=>m.round===this.round)
 if(car)this.draw(car.answer-1)
 if(car?.answer===16)$('relay42').querySelector('h2').textContent='导航成功！'
 return
 }
 const solved=[...members.values()].some(m=>m.round===this.round&&m.answer===(this.round>=200000?4:this.round%3+1))
 if(solved&&!this.winner){localStorage.wins75=Number(localStorage.wins75||0)+1;this.winner=1}
 if(solved)$('relay42').querySelector('h2').textContent='伙伴完成了任务！'
 }
 }
}
