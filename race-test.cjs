require('node:fs').mkdirSync('work',{recursive:true})
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:960,height:540}})
 p.setDefaultTimeout(7000)
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
 await p.evaluate(()=>localStorage['world.test']=JSON.stringify(['paper-house-01','fire-truck-01','树','车'].map((type,i)=>({type,x:i*6-8,z:i%2*4,q:0}))))
 const click=id=>p.click('#'+id)
 await p.evaluate(()=>{localStorage.worldIndex=JSON.stringify([{id:'test',name:'Test'}])});await p.reload();await p.click('article button');await click('menu21');await p.getByRole('button',{name:'双人比赛',exact:true}).click();await click('roll')
 await p.screenshot({path:'work/race.png'})
 await p.evaluate(()=>{let t=window.setTimeout;window.setTimeout=(f,n)=>t(f,0);Math.random=()=>.99})
 for(let i=0;i<15;i++){
 await p.click('#roll');await p.waitForSelector('#roll:enabled,#restartRace')
 if(await p.locator('#restartRace').count())break
 }
 await click('restartRace');await click('raceExit');await p.click('#quitRace button:last-child')
 await click('menu21');await p.getByRole('button',{name:'双人比赛',exact:true}).click();await click('editRoute');await p.waitForTimeout(250)
 for(let i=0;i<8;i++)await p.mouse.click(480+(i-3.5)*3*540/33.4,270)
 await click('finishRoute');await click('roll')
 assert.equal(await p.evaluate(()=>JSON.parse(readRecord(routeKey)).length),8)
 assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})()

