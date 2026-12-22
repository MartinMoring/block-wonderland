
const labs=[
 ['混色','红光强度','绿光强度','等量红光和绿光相加是什么颜色？',['黄','蓝'],0,(a,b)=>[a,b,'光的叠加不同于颜料。红光与绿光等强时呈黄色。',0]]
]
function lab68(){
 const p=roomPanel('科学实验室');explain(p,'先猜一猜，再调滑块观察变化。')
 labs.forEach((l,i)=>button(p,l[0],()=>experiment(i),'lab'+i))
 button(p,'返回',dismiss)
}
function experiment(i){
 const [name,A,B,q,answers,right,result]=labs[i],p=roomPanel(name)
 explain(p,q)
 answers.forEach((x,j)=>button(p,x,()=>{
 const root=roomPanel(name)
 root.id='experiment'
 const display=document.createElement('div');root.append(display)
 const sliders=[A,B].map(s=>{
 const label=document.createElement('label'),r=document.createElement('input')
 label.textContent=s;r.type='range';r.min=1;r.max=10;r.value=5
 label.append(r);root.append(label);r.oninput=draw;return r
 })
 function draw(){
 const [a,b]=sliders.map(r=>+r.value)
 const [left,rightVal,why,tilt,special]=result(a,b)
 display.innerHTML=special||'<svg viewBox="0 0 300 90"><circle cx="150" cy="44" r="40" fill="rgb('+a*25+','+b*25+',0)"/></svg>'
 explain(root,(j===right?'猜对了！':'再观察一下。')+why)
 root.querySelector('b').textContent=A+' '+left+'　'+B+' '+rightVal
 }
 root.append(document.createElement('b'),document.createElement('br'));draw()
 button(root,'换实验',lab68);button(root,'完成',dismiss)
 }))
 button(p,'返回',lab68)
}
