const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path')
const dir=fs.mkdtempSync(path.resolve('tests','classes-'))
const inputs=['Room.java','tests/RoomHarness.java']
const code=fs.readFileSync('Room.java','utf8').replace('!InetAddress.getByName(ip).isSiteLocalAddress()', '!ip.equals("127.0.0.1")')
fs.writeFileSync(path.join(dir,'Room.java'),code)
execFileSync('javac',['-d',dir,path.join(dir,'Room.java'),inputs[1]])
fs.unlinkSync(path.join(dir,'Room.java'))
const j=spawn('java',['-cp',dir,'studio.acorn.blocks.RoomHarness'])
const requests=[]
j.stderr.pipe(process.stderr)
require('readline').createInterface({input:j.stdout}).on('line',line=>requests.shift()(Buffer.from(line,'base64').toString()))
function send(i,msg){return new Promise(ok=>{requests.push(ok);j.stdin.write(i+Buffer.from(msg).toString('base64')+'\n')})}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 try{
 const errors=[]
 async function page(i){
 const p=await b.newPage({viewport:{width:970,height:480}})
 p.setDefaultTimeout(11000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 await p.route('http://test.local/**',async r=>{
 const key=new URL(r.request().url()).pathname.slice(1)
 if(key==='api')return r.fulfill({body:await send(i,r.request().postData())})
 if(!/^[\w.-]+$/.test(key)||!fs.existsSync('assets/'+key))return r.abort()
 return r.fulfill({path:'assets/'+key})
 })
 await p.addInitScript(()=>{window.LanTest=m=>{const x=new XMLHttpRequest();x.open('POST','/api',false);x.send(m);return x.responseText}})
 await p.goto('http://test.local/index.html')
 await p.click('#createWorld')
 if(!i){await p.click('#confirmWorld');await p.click('#menu21');await p.getByRole('button',{name:'三人共建',exact:true}).click();await p.click('#hostNow');await p.waitForSelector('#leaveRoom');await p.click('#lanPanel button:first-of-type')}
 else{await p.click('#joinRoom');await p.fill('#ipField','127.0.0.1');await p.fill('#codeField','1234ABCDEF12');await p.click('#joinNow');await p.waitForSelector('#roomBtn')}
 return p
 }
 const h=await page(0),a=await page(1),c=await page(2),all=[h,a,c]
 await send(3,'join 127.0.0.1 1234ABCDEF12')
 await h.waitForTimeout(800);assert.equal(await send(3,'answer'),'FULL');await send(3,'stop')
 await Promise.all(all.map((p,i)=>p.evaluate(n=>{city.push({type:'树',x:4*n,z:0,q:0});refresh()},i)))
 await Promise.all(all.map(p=>p.waitForFunction(()=>city.length===3&&sent===null)))
 console.log('Three concurrent additions and room limit passed')
 await Promise.all([a,c].map((p,i)=>p.evaluate(n=>{city[0].z=n;commit()},2+i)))
 await h.waitForFunction(()=>city[0].z!==0)
 await h.waitForTimeout(2100)
 let states=await Promise.all(all.map(p=>p.evaluate(()=>JSON.stringify(city))))
 assert.equal(new Set(states).size,1)
 assert.equal(await a.evaluate(()=>readRecord(cityKey)),undefined)
 await h.evaluate(()=>{city.push({type:'学校',q:0,x:2,z:8});refresh()})
 await a.waitForFunction(()=>city.length===4)
 await c.waitForFunction(()=>city.length===4)
 await send(0,'pause')
 await a.waitForFunction(()=>roomStatus.includes('重连'))
 await h.evaluate(()=>{
   const shape={id:10,height:1,cells:[[0,0],[1,0]],layered:false}
   designs[3]=shape;registerBrick(shape)
   library.push({id:1111,material:0,blocks:[[10,0,0,0,0,1]]})
   city.push({type:1111,x:7,z:6,q:0});refresh()
 })
 await send(0,'resume')
 await Promise.all([a,c].map(p=>p.waitForFunction(()=>city.length===5&&units[4].children.length===1)))
 console.log('Reconnect and model sync passed')
 await h.evaluate(()=>{city.push({type:'车',x:8,z:4,q:0});refresh()})
 await Promise.all(all.map(p=>p.waitForFunction(()=>city.length===6)))
 await h.click('#runWorld')
 await Promise.all(all.map(p=>p.waitForSelector('#walkLook')))
 await a.click('#rideList');await a.click('#drive5')
 await h.waitForFunction(()=>adventure.controlled(5))
 await a.keyboard.down('w');await a.waitForTimeout(700);await a.keyboard.up('w')
 await c.waitForFunction(()=>units[5].position.z>4.1)
 await c.click('#jump20')
 await h.click('#runWorld')
 await Promise.all(all.map(p=>p.waitForFunction(()=>!running&&!document.body.classList.contains('walking'))))
 console.log('Three-player exploration and driving passed')
 await a.click('#roomBtn');await a.click('#leaveRoom');await a.waitForSelector('#createWorld')
 await h.waitForFunction(()=>roomStatus.includes('2/3'))
 assert.deepEqual(errors,[]);console.log('Conflict, guest isolation, host updates and leave passed')
 }finally{await b.close();j.stdin.end()}
})().catch(e=>{console.error(e);process.exitCode=1})
