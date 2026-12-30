// Exercise the production UI with real mouse/touch input. No changes to the film clock.
const {chromium,webkit,devices}=require('playwright-core')
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const [profile='desktop',target='local',mode]=process.argv.slice(2)
const mobile=profile!=='desktop',apple=profile==='iphone'
const options={
 desktop:{viewport:{width:1440,height:900}},
 android:devices['Pixel 7'],
 iphone:devices['iPhone 13'],
 small:{...devices['Pixel 5'],viewport:{width:320,height:568}}
}[profile]
assert(options,'Choose desktop, android, iphone or small')
const address=new URL(target==='local'?pathToFileURL(path.resolve('index.html')):target)
address.searchParams.set('inspect','')
const dir=path.resolve(process.env.OUTPUT||'output',profile)
fs.mkdirSync(dir,{recursive:true})
async function run(){
 const b=apple?await webkit.launch():await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-gpu','--disable-background-timer-throttling']})
 try{
  const p=await b.newPage({...options,acceptDownloads:true})
  p.setDefaultTimeout(12000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,320))})
  p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
  if(mode==='fallback')await p.addInitScript(()=>Object.defineProperty(window,'VideoEncoder',{value:undefined}))
  const hit=s=>p.locator(s)[mobile?'tap':'click']()
  const shot=async name=>{await p.waitForTimeout(540);await p.screenshot({path:path.join(dir,name+'.jpg'),scale:'css',quality:92})}
  const title=()=>p.innerText('#title')
  const pose=()=>p.evaluate(()=>window.pose())
  const started=Date.now()
  await p.goto(address.href,{timeout:60000})
  await p.waitForFunction(()=>window.ready,null,{timeout:35000})
  console.log(profile,b.version(),Date.now()-started,'ms',await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,typeof VideoEncoder,matchMedia('(pointer:coarse)').matches]))
  await shot('home')
  await hit('#info');await hit('#aboutWork')
  assert.match(await p.innerText('#copyright'),/© 2026 JovenQvQ/)
  await shot('copyright')
  await hit('#copyright .close');await hit('#about .close')
  assert.equal(await p.locator('#stops button').count(),25)
  assert((await p.locator('#stops button').first().boundingBox()).height>=44,'thumbnail touch target')
  const inView=async s=>{
   const rect=await p.locator(s).boundingBox()
   assert(rect&&rect.x>=0&&rect.y>=0&&rect.x+rect.width<=p.viewportSize().width+1&&rect.y+rect.height<=p.viewportSize().height+1,s+' '+JSON.stringify(rect))
  }
  for(const s of ['#export','#walk','#play','#directory'])await inView(s)
  await hit('#play')
  await p.waitForFunction(()=>document.getElementById('now').textContent==='00:01')
  assert(await p.isHidden('#creditLink'))
  assert(await p.isHidden('#farewell'))
  await hit('#play')
  await hit('#directory');await hit('#list button:has-text("弘毅广场")')
  assert.equal(await title(),'弘毅广场')
  await shot('square')
  assert(await p.isVisible('#buildings button:first-child'))
  await hit('#buildings button:first-child');await shot('stone')
  assert.equal(await p.getAttribute('#buildings button:first-child','aria-pressed'),'true')
  await hit('#buildings button:first-child')
  for(const [name,file] of [['弘毅石','boulder'],['升旗台','stage'],['池边校训','pond']]){
   const button='#buildings button:has-text("'+name+'")'
   await hit(button);await shot(file)
   assert.equal(await p.getAttribute(button,'aria-pressed'),'true')
   await hit(button)
  }
  const distance=async()=>{const [x,y,z,X,Y,Z]=await pose();return Math.hypot(x-X,y-Y,z-Z)}
  const d=await distance()
  await hit('#zoomIn');await p.waitForTimeout(150);assert(await distance()<d)
  await hit('#north')
  await hit('#walk')
  await shot('walk')
  assert.equal(await title(),'走进校门')
  assert.equal(await p.getAttribute('#walk','aria-pressed'),'true')
  const {width,height}=p.viewportSize()
  if(!apple){
   const yaw=async()=>{const [x,,z,X,,Z]=await pose();return Math.atan2(X-x,z-Z)}
   const angle=await yaw(),x=Math.round(width*.57),y=Math.round(height*.51)
   if(mobile){
    const session=await p.context().newCDPSession(p)
    const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
    await touch('touchStart',[{x,y}])
    for(let n=1;n<=6;n++)await touch('touchMove',[{x:x-n*15,y}])
    await touch('touchEnd',[])
    const f=(await pose())[6]
    await touch('touchStart',[{x:x-25,y,id:1},{x:x+25,y,id:2}])
    await touch('touchMove',[{x:x-55,y,id:1},{x:x+55,y,id:2}])
    await touch('touchEnd',[]);await p.waitForTimeout(150)
    assert((await pose())[6]<f,'two-finger zoom')
   }else{
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-90,y,{steps:6});await p.mouse.up()
   }
   await p.waitForTimeout(120)
   assert(Math.abs(await yaw()-angle)>.2,'turn while walking')
   assert.equal(await p.getAttribute('#play','aria-pressed'),'true')
  }
  await hit('#walkPrev')
  assert.equal(await title(),'跑道内侧')
  assert.match(await p.innerText('#walkCount'),/10 \/ 10/)
  await hit('#walkNext')
  assert.equal(await title(),'走进校门')
  await hit('#walk');assert.equal(await title(),'弘毅广场')
  assert.equal(await p.innerText('#now'),'00:27')
  await hit('#directory');await hit('#list button:has-text("教学连廊")')
  assert.equal(await title(),'教学连廊')
  if(mobile){
   await p.setViewportSize({width:height,height:width})
   await shot('landscape')
   for(const s of ['#export','#walk','#play'])await inView(s)
   await hit('#walk');await hit('#north');await hit('#walk');assert.equal(await title(),'教学连廊')
   await hit('#export');await shot('wide-dialog')
   if(mode!=='fallback')await inView('#render')
   await hit('#make .close')
   await p.setViewportSize({width,height})
  }
  await hit('#export');await shot('options')
  console.log('Navigation OK. Default size',await p.inputValue('[name=size]:checked'))
  if(mode==='fallback'){
   assert.equal(await p.locator('#premade a').count(),3)
   assert(await p.isHidden('#render'))
  }else{
   assert.equal(await p.inputValue('[name=size]:checked'),mobile?'1280':'1920')
   await hit('label:has([value="1280"])');await hit('#render')
   await p.waitForFunction(()=>document.querySelector('progress').value>0||document.querySelector('#warning').textContent)
   assert.equal(await p.innerText('#warning'),'')
   await hit('#stop');await p.waitForSelector('#options:visible')
   console.log('Cancellation OK')
   if(mode==='1080'||mode==='720'||mode==='student'){
    if(mode==='student'){await hit('#shortFilm');assert.equal(await p.textContent('#cutTime'),'01:17')}
    if(mode==='1080')await hit('label:has([value="1920"])')
    const start=Date.now()
    await hit('#render')
    await p.waitForFunction(()=>document.querySelector('#save[href]')||document.querySelector('#warning').textContent,null,{timeout:600000})
    assert.equal(await p.innerText('#warning'),'')
    console.log(await p.innerText('#stats'),(Date.now()-start)/1000,'s')
    await shot('done')
    const downloaded=p.waitForEvent('download',{timeout:30000})
    await hit('#save');await (await downloaded).saveAs(path.join(dir,mode==='student'?'student.mp4':mode+'p.mp4'))
   }
  }
  await hit('#make .close');await hit(mobile?'#stops button:nth-child(9)':'#next');assert.equal(await title(),'楼间庭院')
  if(mode==='walk'){
   await hit('#walk')
   for(const label of ['走进校门','树荫小径','教学连廊','楼间庭院','睿智楼窗边','公寓拱廊','草坪边上','竹林小路','球台之间','跑道内侧']){
    await p.waitForFunction(s=>document.getElementById('title').textContent===s,label)
    await shot('walk-'+label)
   }
   await p.waitForSelector('#walk[aria-pressed=false]')
   assert.equal(await p.innerText('#now'),'02:30')
   console.log('All ten first-person shots OK')
  }
  await hit('#directory');await hit('#list button:has-text("学生公寓")')
  await shot('dorm')
  for(const [i,name] of ['志洁楼','行芳楼','宁静楼','致远楼'].entries()){
   const button='#buildings button:nth-child('+(i+1)+')'
   await inView(button);await hit(button)
   assert.equal(await title(),name)
   await shot('hall-'+i)
   await hit(button);assert.equal(await title(),'学生公寓')
  }
  const detail='#buildings button:first-child'
  await hit('#directory');await hit('#list button:has-text("文化广场")')
  assert.equal(await title(),'文化广场');await shot('culture')
  const [bx,by]=await p.evaluate(()=>{
   const [x,y]=window.project(340,2.34,167.55),c=document.querySelector('#campus')
   return [x*innerWidth/c.width,y*innerHeight/c.height]
  })
  if(mobile)await p.touchscreen.tap(bx,by)
  else await p.mouse.click(bx,by)
  await shot('thinker')
  assert.equal(await title(),'思考者')
  await inView(detail)
  await hit('#zoomIn');await p.waitForTimeout(120);assert(await distance()<3)
  await hit(detail);assert.equal(await title(),'文化广场')
  await hit(detail);assert.equal(await title(),'思考者')
  await hit('#north');assert.equal(await title(),'文化广场')
  for(const [name,file] of [['林间木亭','pavilion'],['篮球场','basketball'],['乒乓球场','pingpong']]){
   await hit('#directory');await hit('#list button:has-text("'+name+'")')
   assert.equal(await title(),name)
   await shot(file)
   if(file==='basketball'){
    await hit('#buildings button:nth-child(2)');await shot('north-court')
    await hit('#buildings button:nth-child(2)')
   }
   await hit(detail);assert.equal(await p.getAttribute(detail,'aria-pressed'),'true')
   await shot(file+'-close')
   await hit(detail);assert.equal(await p.getAttribute(detail,'aria-pressed'),'false')
  }
  console.log('Sculpture tap and courts OK')
  const deepLink=new URL(address)
  deepLink.searchParams.delete('inspect')
  deepLink.hash='plaza'
  await p.goto(deepLink.href,{timeout:60000})
  await p.waitForFunction(()=>window.ready,null,{timeout:35000})
  assert.equal(await title(),'弘毅广场')
  assert.equal(await p.getAttribute('#buildings button:first-child','aria-pressed'),'true')
  await shot('plaza')
  deepLink.hash='stone';await p.goto(deepLink.href)
  await p.waitForSelector('#buildings button:nth-child(2)[aria-pressed=true]')
  await shot('inscription')
  deepLink.hash='pond';await p.goto(deepLink.href)
  await p.waitForSelector('#buildings button:nth-child(4)[aria-pressed=true]')
  await shot('motto')
  deepLink.hash='copyright';await p.goto(deepLink.href)
  await p.waitForSelector('#copyright[open]')
  assert.match(await p.getAttribute('.fullNotice','href'),/JovenQvQ\/High-School\/blob\/main\/COPYRIGHT.md$/)
  await hit('#copyright .close')
  for(const [place,name] of [['pavilion','林间木亭'],['garden','林间木亭'],['pingpong','乒乓球场'],['culture','文化广场'],['thinker','思考者']]){
   deepLink.hash=place;await p.goto(deepLink.href)
   await p.waitForFunction(s=>document.getElementById('title').textContent===s,name)
   if(place==='garden')await p.waitForSelector('#buildings button[aria-pressed=true]')
  }
  for(const [place,name] of [['dorm','学生公寓'],['ningjing','宁静楼'],['zhiyuan','致远楼'],['zhijie','志洁楼'],['xingfang','行芳楼'],['window','睿智楼窗边'],['arcade','公寓拱廊'],['walk','走进校门']]){
   deepLink.hash=place;await p.goto(deepLink.href)
   await p.waitForFunction(s=>document.getElementById('title').textContent===s,name)
  }
  await hit('#play')
  await hit('#walkPrev')
  assert.equal(await title(),'跑道内侧')
  await hit('#walk')
  assert.equal(await title(),'公寓拱廊')
  assert.deepEqual(errors,[])
  console.log(profile,'PASS')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
