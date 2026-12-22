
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

const svg69=inner=>'<svg viewBox="0 0 320 105">'+inner+'</svg>'
labs.push(
 ['重力','高度（米）','重力加速度','同一地点，忽略空气阻力，从更高处落下需要？',['更久','更短'],0,(a,b)=>[a,b,'自由落体时间约 '+Math.sqrt(2*a/b).toFixed(2)+' 秒。增加重力加速度会缩短时间。',0,svg69('<path d="M10 100H310" stroke="green"/><circle cx="160" r="8" fill="coral"><animate attributeName="cy" values="'+Array.from({length:21},(_,i)=>92-a*8*(1-i*i/400)).join(';')+'" dur="'+Math.sqrt(2*a/b)+'s" repeatCount="indefinite"/></circle>')]],
 ['杠杆','左力臂','右力臂','两端一样重，哪边下沉？',['短臂','长臂'],1,(a,b)=>[a,b,a===b?'两边平衡。':'力相同，力臂越长力矩越大。',0,svg69('<path fill="#588" d="M160 55l-18 42h36z"/><g transform="rotate('+Math.sign(b-a)*15+' 160 55)"><path stroke="#966" stroke-width="6" d="M'+(160-a*13)+' 55H'+(160+b*13)+'"/>'+[-a,b].map(n=>'<circle cx="'+(160+n*13)+'" cy="43" r="10" fill="#ed8d61"/>').join('')+'</g>')]],
 ['齿轮','左轮齿数','右轮齿数','两个外齿轮啮合，转向如何？',['相反','相同'],0,(a,b)=>[a*4,b*4,'左轮转一圈，右轮反向转 '+(a/b).toFixed(2)+' 圈。',0,svg69([a,b].map((n,i)=>'<g transform="translate('+(160+(i?1:-1)*n*4)+' 52)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="'+(i?-360:360)+'" dur="'+n*.4+'s" repeatCount="indefinite"/><circle r="'+n*4+'" stroke="#287875" stroke-width="6" stroke-dasharray="3.14 3.14" fill="#bbe4de"/><path d="M0 0h'+n*4+'" stroke="#c64" stroke-width="3"/></g></g>').join(''))]]
)

labs.push(
 ['浮沉','物体密度','液体密度','物体密度较小时会怎样？',['浮起','下沉'],0,(a,b)=>[a,b,a===b?'完全浸没时悬浮。':a<b?'有 '+Math.round(a/b*100)+'% 的体积浸入液体。':'物体密度大，沉到底。',0,svg69('<rect y="43" width="320" height="62" fill="#7dd2ea"/><rect x="140" y="'+(a>b?65:a===b?55:3+40*a/b)+'" width="40" height="40" fill="#c97140"/>')]],
 ['磁铁','左磁极','右磁极','相同磁极靠近时？',['排斥','吸引'],0,(a,b)=>{
 const same=(a>5)===(b>5)
 return [a>5?'N':'S',b>5?'N':'S',same?'同极相斥。':'异极相吸。',0,svg69([a,b].map((x,j)=>'<g transform="translate('+(160+(j?1:-1)*(same?96:42))+' 55)"><rect x="-40" y="-20" width="80" height="40" rx="6" fill="'+(x>5?'#dc6861':'#468bcb')+'"/><text y="7" fill="white">'+(x>5?'N':'S')+'</text></g>').join(''))]
 }],
 ['电路','开关甲','开关乙','两个开关串联，什么时候亮？',['都闭合','任意一个闭合'],0,(a,b)=>[a>5?'闭合':'断开',b>5?'闭合':'断开','两个滑块都推到右半边，电流才有完整通路。',0,svg69('<path fill="none" stroke="#345" stroke-width="4" d="M40 85V35H85l40 '+(a>5?0:-23)+'M125 35H155l40 '+(b>5?0:-23)+'M195 35H275V85H40"/><circle cx="275" cy="60" r="20" stroke="#456" fill="'+(a>5&&b>5?'gold':'#aaa')+'"/><rect x="110" y="72" width="100" height="26" fill="#6aa"/><text x="123" y="91">− 电池 +</text>')]]
)
