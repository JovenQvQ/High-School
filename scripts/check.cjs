const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url'),path=require('path')
const action=process.argv[2],out=process.env.OUTPUT||path.resolve('output')
fs.mkdirSync(out,{recursive:true})
async function main(){
 let b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-gpu','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true})
 p.on('console',e=>console.log(e.text().slice(0,400)));p.on('pageerror',e=>console.error(e))
 if(['movie','silent','student'].includes(action))await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype
  const {fillText,drawImage}=proto
  const marked=new WeakSet()
  window.authorCheck={frames:0,credits:0,wrongPosition:0}
  proto.fillText=function(label,...args){
   if(label==='JovenQvQ')marked.add(this.canvas)
   if(label==='Created by JovenQvQ')window.authorCheck.credits++
   return fillText.call(this,label,...args)
  }
  proto.drawImage=function(source,...args){
   if(marked.has(source)){
    const [x,y]=args,{width,height}=this.canvas
    window.authorCheck.frames++
    if(x<width*.8||y<height*.8||x+source.width>width||y+source.height>height)window.authorCheck.wrongPosition++
   }
   return drawImage.call(this,source,...args)
  }
 })
 await p.goto(url.pathToFileURL(path.resolve('index.html')).href+'?inspect')
 await p.waitForFunction(()=>window.ready,{},{timeout:16000})
 if(action==='credits'||action==='verify'){
   const assert=require('node:assert/strict')
   assert.equal(await p.getAttribute('meta[name=author]','content'),'JovenQvQ')
   await p.click('#creditLink')
   assert.ok(await p.isVisible('#copyright'))
   assert.match(await p.innerText('.copyrightLine'),/© 2026 JovenQvQ/)
   await p.click('#licenses summary')
   const notices=await p.innerText('#licenses pre')
   for(const label of ['Three.js','mp4-muxer','SIL OPEN FONT LICENSE'])assert.ok(notices.includes(label))
   await p.click('#copyright .close')
   await p.click('#info');await p.click('#aboutWork')
   await p.screenshot({path:out+'/rights.jpg',quality:94})
   await p.keyboard.press('Escape')
   assert.ok(await p.isVisible('#about'))
   await p.click('#about .close')
   const seek=t=>p.locator('#seek').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},t)
   await seek(158.9);assert.ok(await p.isHidden('#farewell'))
   await seek(161);await p.waitForTimeout(1100)
   assert.match(await p.innerText('#farewell'),/Created by JovenQvQ/)
   await p.screenshot({path:out+'/ending.jpg',quality:94})
   await seek(0);assert.ok(await p.isHidden('#farewell'))
   console.log('网页署名、许可原文和片尾切换检查通过')
 }
 if(action==='walk'||action==='verify'){
   const assert=require('node:assert/strict')
   const samples=await p.evaluate(()=>window.walkCheck())
   console.log('步行距离复核', samples)
   assert.equal(samples.reduce((n,x)=>n+x.frames,0),2130)
   assert.ok(samples.every(x=>x.min>.74))
   await p.click('#walk')
   await p.waitForTimeout(700)
   assert.equal(await p.innerText('#title'),'走进校门')
   const yaw=()=>p.evaluate(()=>{const [x,y,z,X,Y,Z]=window.pose();return Math.atan2(X-x,z-Z)})
   const old=await yaw()
   await p.mouse.move(600,421);await p.mouse.down();await p.mouse.move(490,421,{steps:5});await p.mouse.up()
   assert.ok(Math.abs(await yaw()-old)>.2)
   assert.equal(await p.getAttribute('#play','aria-pressed'),'true')
   await p.click('#north')
   assert.equal(await p.innerText('#total'),'01:11')
   await p.locator('#seek').evaluate(el=>{el.value=30.1;el.dispatchEvent(new Event('input'))})
   assert.equal(await p.innerText('#title'),'睿智楼窗边')
   await p.click('#export')
   assert.ok(await p.isChecked('#shortFilm'))
   assert.equal(await p.innerText('#cutTime'),'01:17')
   await p.click('#make .close')
   await p.click('#walk')
   assert.equal(await p.innerText('#total'),'02:45')
   assert.equal(await p.innerText('#now'),'00:00')
   for(const [num,name] of [[3,'entry'],[4,'path'],[8,'passage'],[9,'court']]){
    await p.click('#stops button:nth-child('+num+')')
    await p.waitForTimeout(620);await p.screenshot({path:out+'/'+name+'.jpg',quality:91})
   }
   await p.click('#reset')
  }
 if(action==='ui'||action==='verify'){
   async function shot(name){await p.waitForTimeout(620);await p.screenshot({path:out+'/'+name+'.jpg',quality:93})}
   await shot('home')
   await p.click('#stops button:nth-child(5)')
   await shot('square')
   await p.click('#reset')
   await p.setViewportSize({width:390,height:844});await shot('mobile')
   await p.setViewportSize({width:1366,height:768});await shot('laptop')
 }
 if(action==='verify'){
  const assert=require('node:assert/strict')
  const shot=async name=>{await p.waitForTimeout(580);await p.screenshot({path:out+'/'+name+'.jpg',quality:90})}
  const time=()=>p.innerText('#now'), title=()=>p.innerText('#title')
  await p.click('#markers button:has-text("弘毅楼")')
  assert.equal(await time(),'00:34');assert.equal(await title(),'弘毅楼')
  await p.click('#prev');assert.equal(await title(),'弘毅广场')
  await p.click('#next');assert.equal(await title(),'弘毅楼')
  await p.click('#play')
  await p.waitForTimeout(1300)
  assert.equal(await time(),'00:36')
  console.log('音频',await p.evaluate(()=>[window.testAudio?.currentTime,window.testAudio?.readyState,window.testAudio?.duration,window.testAudio?.error?.message]))
  await p.click('#sound');await p.click('#sound')
  await p.mouse.move(500,400);await p.mouse.down();await p.mouse.move(567,455,{steps:8});await p.mouse.up()
  assert.equal(await p.getAttribute('#play','aria-pressed'),'false')
  await p.click('#zoomIn');await p.click('#zoomOut')
  await p.click('#north')
  await p.click('#directory');await shot('places')
  assert.equal(await p.locator('#list button').count(),25)
  await p.click('#list button:has-text("初中部")')
  for(let i=0;i<2;i++){
   const names=[['至真楼','至善楼','至美楼'],['启智楼','明智楼','睿智楼']][i]
   assert.deepEqual(await p.locator('#buildings button').allTextContents(),names)
   for(const name of names){
    const btn=p.getByRole('button',{name,exact:true})
    await btn.click()
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    if(name===names[0])await shot('tower'+i)
   }
   if(i===0){await p.click('#directory');await p.click('#list button:has-text("高中部")')}else await p.click('#next')
  }
  assert.equal(await title(),'睿智楼窗边')
  await p.click('#next')
  assert.equal(await title(),'学生公寓')
  const halls=['志洁楼','行芳楼','宁静楼','致远楼']
  assert.deepEqual(await p.locator('#buildings button').allTextContents(),halls)
  for(const name of halls){
   const button=p.getByRole('button',{name,exact:true})
   await button.click()
   assert.equal(await title(),name)
   assert.match(await p.innerText('#story'),halls.indexOf(name)<2?/女生宿舍/:/男生宿舍/)
   await shot('dorm-'+halls.indexOf(name))
   await button.click()
   assert.equal(await title(),'学生公寓')
  }
  await p.click('#info');assert.ok(await p.isVisible('#photoProof'));assert.equal(await p.locator('#photoProof a').count(),2)
  await p.click('#about summary');await shot('read')
  await p.keyboard.press('Escape')
  await p.locator('#seek').evaluate(el=>{el.value=155;el.dispatchEvent(new Event('input'))})
  assert.equal(await title(),'集体跑操');await shot('field')
  await p.click('#full');await p.waitForTimeout(120);await p.click('#full')
  await p.click('#export');await shot('settings')
  await p.click('#render');await p.click('#stop')
  await p.waitForSelector('#render:visible');console.log('取消后',await p.innerText('#warning'))
  await p.click('#make .close')
  await p.locator('#seek').evaluate(el=>{el.value=164.7;el.dispatchEvent(new Event('input'))})
  await p.click('#play');await p.waitForTimeout(660);assert.equal(await time(),'02:45')
  await p.click('#play');await p.waitForTimeout(300);assert.equal(await time(),'00:00')
  await p.click('#play');await p.click('#reset')
  await p.setViewportSize({width:350,height:700})
  await p.click('#stops button:nth-child(2)');await shot('compact')
  await p.setViewportSize({width:844,height:390});await shot('wide')
  console.log('播放、进度、拖动、缩放、地标、场景、全屏、资料、取消、重播检查通过')
 }
 if(action==='follow'){
  const assert=require('node:assert/strict')
  await p.setViewportSize({width:390,height:844})
  await p.click('#walk')
  const visited=[]
  for(let n=0;n<170;n++){
   await p.waitForTimeout(500)
   const name=await p.innerText('#title')
   if(name!==visited.at(-1)){
    visited.push(name)
    await p.screenshot({path:out+'/following-'+visited.length+'.jpg',quality:93})
   }
   if(await p.getAttribute('#walk','aria-pressed')==='false')break
  }
  console.log(visited,await p.innerText('#now'))
  assert.deepEqual(visited,['走进校门','树荫小径','教学连廊','楼间庭院','睿智楼窗边','公寓拱廊','草坪边上','竹林小路','球台之间','跑道内侧'])
  assert.equal(await p.getAttribute('#play','aria-pressed'),'false')
  assert.equal(await p.innerText('#now'),'02:30')
 }
 if(action==='track'||action==='verify'){
  await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(120)
  const result=await p.evaluate(()=>{
   const c=document.createElement('canvas'),source=document.querySelector('#campus')
   c.width=source.width;c.height=source.height
   const ctx=c.getContext('2d',{willReadFrequently:true})
   const pts=[]
   for(let j=5;j<=7;j++){
    const r=36.5+1.22*(j+.5)
    for(let z=237.5;z<311;z+=4.5)pts.push([484-r,.08,z])
    for(let a=.05;a<.94;a+=.1)pts.push([484-r*Math.cos(a),.08,316.195+r*Math.sin(a)])
   }
   let tested=0,missing=0,first=null
   for(let i=0;i<120;i++){
    const a=i*Math.PI/60
    window.show(100+i/30,[464+19*Math.cos(a),70+12*Math.cos(a),288+17*Math.sin(a),445,0,295,95])
    ctx.drawImage(source,0,0)
    const data=ctx.getImageData(0,0,c.width,c.height).data
    for(const pt of pts){
     const [x,y]=window.project(...pt),n=(Math.floor(y)*c.width+Math.floor(x))*4
     if(x<0||y<0||x>=c.width||y>=c.height)continue
     tested++
     if(!(data[n]>1.3*data[n+1]&&data[n]>1.35*data[n+2])){
      missing++
      if(!first)first=[i,pt,...data.slice(n,n+3)]
     }
    }
   }
   return {width:c.width,height:c.height,frames:120,tested,missing,first}
  })
  console.log('西侧直道和西南弯道采样',result)
  require('node:assert/strict').ok(result.tested>8400&&result.missing===0)
 }
 if(['movie','silent','student'].includes(action)){
  const download=p.waitForEvent('download',{timeout:300000})
  await p.click('#export')
  await p.waitForSelector('#render:enabled')
  if(action==='student'){
   await p.check('#shortFilm')
   require('node:assert/strict').equal(await p.innerText('#cutTime'),'01:17')
  }
  if(action==='silent'){await p.click('label:has([value="1280"])');await p.uncheck('#score');await p.uncheck('#captions')}
  require('node:assert/strict').equal(await p.inputValue('[name=size]:checked'),action==='silent'?'1280':'1920')
  await p.click('#render')
  await p.waitForSelector('#save[href]',{timeout:240000})
  const check=await p.evaluate(()=>window.authorCheck)
  console.log('右下角水印和片尾署名',check)
  require('node:assert/strict').deepEqual(check,{frames:action==='student'?2310:4950,credits:180,wrongPosition:0})
  console.log(await p.locator('#stats').innerText())
  require('node:assert/strict').match(await p.innerText('#stats'),action==='silent'?/1280 × 720.*静音/:/1920 × 1080.*含配乐/)
  await p.click('#save')
  await (await download).saveAs(out+'/'+(action==='movie'?'tour':action)+'.mp4')
 }
 if(action==='preview'){
  await p.setViewportSize({width:1440,height:810});await p.waitForTimeout(90)
  const times=JSON.parse(process.argv[3]||'[0,8,15,23,28,31,34,36,41,49,57,64,69,73,76,79,85,91,95,98,102,108,114,119,122,124,126,129,134,138,142,148,152,155,162]')
  for(const t of times){
   const jpg=await p.evaluate(t=>{window.show(...(typeof t=='number'?[t]:t));return document.querySelector('canvas').toDataURL('image/jpeg',.93).split(',')[1]},t)
   fs.writeFileSync(out+'/s'+(typeof t==='number'?t:t[0])+'.jpg',Buffer.from(jpg,'base64'))
  }
 }
 } finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exit(1)})
