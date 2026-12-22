const catalog=JSON.parse(localStorage.worldIndex||'null')||[]
function indexWrite(items){
 try{localStorage.worldIndex=JSON.stringify(items);return true}
 catch{alert('存储空间不足，请释放空间后重试');return false}
}
if(localStorage.worldIndex==null){
 const old=['city','skyCity','spaceCity'].flatMap((key,i)=>JSON.parse(localStorage[key]||'[]').map(v=>({...v,h:i*13+(v.h??({'飞机':3,'云':4,'太阳':7,'彩虹':2,'宇宙车':i===2?2:0}[v.type]||0))})))
 if(old.length||localStorage.racePath){
 try{
 localStorage['world.legacy']=JSON.stringify(old)
 if(localStorage.racePath)localStorage['world.legacy.route']=localStorage.racePath
 const first={id:'legacy',name:'我的世界'}
 if(indexWrite([first]))catalog.push(first)
 }catch{alert('旧世界保留在本机，空间不足，无法合并')}
 }else indexWrite([])
}
const activeWorld=visiting?{id:'visitor',name:'伙伴共建',size:incoming.size}:catalog.find(w=>w.id===sessionStorage.worldId)
const span=activeWorld?.size||64,edge=span/2-2
const selecting=!visiting&&(!activeWorld||location.hash!=='#town')
const cityKey='world.'+activeWorld?.id,routeKey=cityKey+'.route'
async function navigateTo(hash){await pending;if(saveError)return;location.hash=hash;location.reload()}
function picker(){
 document.body.className='choosing'
 const pane=document.createElement('div');pane.id='picker';document.body.append(pane)
 function render(){
 pane.replaceChildren()
 if(catalog.length){
 const title=document.createElement('h1');title.textContent='我的世界';pane.append(title)
 button(pane,'设置',()=>settingsPanel(),'settingsBtn');const recent=catalog.find(w=>w.id===localStorage.lastWorld)||catalog[0]
 button(pane,'▶ 继续游戏',()=>open(recent),'continue34').className='on'
 for(let [title,key] of [['冒险任务','games'],['亲子乐园','family'],['创意工坊','art']])button(pane,title,()=>{sessionStorage.entry34=key;open(recent)})
 const list=document.createElement('article');pane.append(list)
 for(const entry of catalog){
 const card=button(list,'',()=>open(entry))
 const name=document.createElement('b');name.textContent=(localStorage["protect."+entry.id]?"🔒 ":"")+entry.name
 const count=JSON.parse(readRecord('world.'+entry.id)||'[]').length
 const src=readRecord('cover.'+entry.id)||(entry.template!=null?'plan'+entry.template+'.jpg':'')
 if(src){let img=new Image();img.src=src;card.append(img)}
 card.append(name,document.createElement('br'),count+' 个模型')
 }}
 button(pane,'＋ 新建世界',create,'createWorld')
 if(catalog.length&&lanCapable)button(pane,'加入共建',()=>joinDialog(),'joinRoom')
 if(catalog.length)button(pane,'世界模板',()=>templates(pane,render,open),'templates')
 }
 function open(entry){
 if(localStorage['protect.'+entry.id]){
 if(!confirm('原世界已保护。创建一个可以编辑的副本？')){delete sessionStorage.entry34;return}
 const copy={...entry,id:'edit'+Date.now(),name:entry.name+' · 副本'}
 for(const suffix of ['','.route']){
 const data=readRecord('world.'+entry.id+suffix)
 if(data!=null)writeRecord('world.'+copy.id+suffix,data)
 }
 if(!indexWrite([...catalog,copy]))return
 entry=copy
 }
 localStorage.lastWorld=entry.id;sessionStorage.worldId=entry.id;navigateTo('#town')}
 function create(){
 pane.innerHTML='<h2>新建世界</h2><input id="worldName" maxlength="14" autocomplete="off" placeholder="给世界起个名字"><br><select id="worldSize"><option>64</option><option selected>128</option><option>256</option></select> 格宽<p></p>'
 let n=catalog.length+1;while(catalog.some(w=>w.name==='世界 '+n))n++
 const input=$('worldName');input.value='世界 '+n
 function submit(){
 const name=input.value.trim()
 if(!name||catalog.some(w=>w.name===name)){pane.querySelector('p').textContent='换一个没有用过的名字吧';return}
 const entry={id:Date.now().toString(36),name,size:Number($('worldSize').value)}
 if(indexWrite([...catalog,entry]))open(entry)
 }
 input.onkeydown=e=>{if(e.key==='Enter')submit()}
 if(lanCapable)button(pane,'加入共建',()=>joinDialog(),'joinRoom');button(pane,'世界模板',()=>templates(pane,render,open),'templates');button(pane,'取消',render);button(pane,'创建并进入',submit,'confirmWorld')
 input.focus();input.select()
 }
 render()
}

function paintModel(group,item){
 if(!item.tint&&item.surface==null)return
 for(const p of group.children){
 const mat=p.material
 if(!mat||p.userData.light||mat.map&&mat.map!==wood&&mat.map!==felt)continue
 if(item.tint){
 const rgb=mat.color,light=Math.max(rgb.r,rgb.g,rgb.b)
 if(light>.28){
 const amount=light-Math.min(rgb.r,rgb.g,rgb.b)>.14?.86:.55
 rgb.lerp(new T.Color(item.tint).multiplyScalar(.45+.55*light),amount)
 if(mat.emissive?.getHex())mat.emissive.copy(rgb).multiplyScalar(.35)
 }}
 if(item.surface!=null&&mat.isMeshPhongMaterial){
 const n=item.surface
 mat.map=[wood,felt,null,null][n]
 mat.shininess=[9,1,76,35][n];mat.specular.setHex([0x252019,0,0xffffff,0x777777][n])
 if(n===2)mat.color.lerp(new T.Color(0x98a7bb),.26)
 mat.needsUpdate=true
 }
 }
}
function styleDialog(){
 if(selected<0||action)return
 const i=selected,draft={...city[i]}
 shade.innerHTML='<section id="paletteDialog"><b>选择颜色</b><div id="swatches"></div><label>自选颜色 <input id="customTint" type="color"></label><div id="surfaces"></div></section>'
 const panel=$('paletteDialog')
 function previewStyle(){
 dropGroup(units[i]);units[i]=model(draft);s.add(units[i]);mark(i)
 for(let b of $('swatches').children)b.classList.toggle('picked',b.dataset.color===(draft.tint||''))
 for(let [n,b] of [...$('surfaces').children].entries())b.classList.toggle('on',n===(draft.surface??-1)+1)
 }
 for(const color of ['','#ed4242','#ff8c24','#ffda38','#70cc42','#0fb78f','#19b8ef','#3465ef','#9354dd','#f16ba9','#914f38','#ffffff','#293249']){
 let b=button($('swatches'),color?'':'原色',()=>{draft.tint=color;if(color)$('customTint').value=color;previewStyle()})
 b.dataset.color=color;if(color)b.style.background=color
 }
 $('customTint').value=draft.tint||'#e95632'
 $('customTint').oninput=e=>{draft.tint=e.target.value;previewStyle()}
 ;['原材质',...names].forEach((label,n)=>button($('surfaces'),label,()=>{draft.surface=n===0?null:n-1;previewStyle()}))
 button(panel,'取消',()=>{dropGroup(units[i]);units[i]=model(city[i]);s.add(units[i]);mark(i);shade.replaceChildren()})
 button(panel,'应用',()=>{remember();city[i]=draft;commit();shade.replaceChildren()},'applyStyle').className='on'
 previewStyle()
}
