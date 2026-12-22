
const relay={
 round:0,answer:0,
 start(mode){
 const code=mode*100000+Math.floor(Math.random()*99999)
 this.show(code)
 },
 stop(){this.round=this.answer=0;$('relay42')?.remove()},
 show(code){
 this.stop();dismiss();if(!code)return
 this.round=code
 const box=document.createElement('div');box.id='relay42';document.body.append(box)
 const head=document.createElement('h2'),note=document.createElement('p')
 box.append(head,note)
 if(!visiting)button(box,'结束',()=>this.stop(),'stop42')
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
 if(!visiting&&this.round){
 const solved=[...members.values()].some(m=>m.round===this.round&&m.answer===this.round%3+1)
 if(solved)$('relay42').querySelector('h2').textContent='伙伴完成了任务！'
 }
 }
}
