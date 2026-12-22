const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:860,height:400},hasTouch:true}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 p.setDefaultTimeout(3000)
 const click=id=>p.click('#'+id)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
 for(let id of ['createWorld','confirmWorld','familyBtn','fDuo','fFire'])await click(id)
 const answer=async text=>{await p.getByRole('button',{name:text,exact:true}).click();await click('fNext')}
 await click('fHint');await answer('● 圆形');await answer('3 格');await answer('4 只');await click('fAgain')

 await click('fFix')
 const solve=async()=>{for(const b of await p.locator('.fAnswers button').all()){await b.click();if(await p.locator('#fNext').count())break}await click('fNext')}
 await solve()
 for(let i=0;i<2;i++)while(!(await p.locator('#pipe'+i).getAttribute('class'))?.includes('connectedPipe'))await click('pipe'+i)
 await click('fNext');await solve();await click('fAgain')

 const drive=async()=>{
 const obstacles=await p.locator('.routeBoard button').evaluateAll(bs=>bs.map(b=>b.className==='block'))
 const queue=[[0]],seen=new Set([0])
 for(const path of queue){
 const i=path.at(-1)
 if(i===15){for(const n of path.slice(1))await click('road'+n);break}
 for(const j of [i-4,i+4,i-1,i+1])if(j>=0&&j<16&&Math.abs(i%4-j%4)<=1&&!seen.has(j)&&!obstacles[j]){queue.push([...path,j]);seen.add(j)}
 }
 await click('fNext')
 }
 await click('fSend');await solve();await drive();await solve();await click('fAgain')

 await click('fPark');await solve();await drive();await solve();await click('fAgain')
 await click('fHelp');await solve();await solve();await drive();await click('fAgain')

 await click('fABC');await solve()
 const trace=async()=>{
 const pad=p.locator('.tracePad'),r=await pad.boundingBox()
 const pattern=await pad.getAttribute('data-pattern')
 for(const line of pattern.split('|')){
 const points=line.split(' ').map(pt=>pt.split(',').map(Number))
 for(let i=0;i<points.length;i++){
 const [x,y]=points[i];await p.mouse.move(r.x+x*r.width/100,r.y+y*r.height/100)
 if(!i)await p.mouse.down()
 }
 await p.mouse.up()
 }
 await click('fNext')
 }
 await trace();await solve();await click('fAgain')

 const spell=async()=>{
 const word=(await p.locator('.fPlay h2').innerText()).split(' ').at(-1)
 for(const ch of word)await p.locator('.rack button:enabled').filter({hasText:ch}).first().click()
 await click('fNext')
 }
 await click('fWord');await solve();await spell();await solve();await click('fAgain')

 await click('fHanzi');await solve();await spell();await solve();await click('fAgain')

 await click('fThink');await solve();await trace();await solve();await click('fAgain')
 await click('fStars');assert.equal(await p.locator('.fGrid small').filter({hasText:'× 1'}).count(),9)
 await click('fBack');await click('fLevel');await click('fWord')
 assert.equal(await p.locator('.fAnswers button').count(),4)
 await click('fBack')
 require('fs').mkdirSync('work',{recursive:true});await p.screenshot({path:'work/hub.png'})
 await click('fBack')
 assert.equal(await p.evaluate(()=>city.length),0)
 assert.deepEqual(errors,[]);console.log('family PASS',process.argv[2])
 }finally{await b.close()}
})()
