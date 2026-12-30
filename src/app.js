import {halls,dormView,onResidence} from './residences.js'
import {Vector3, MathUtils} from 'three'
import {createWorld} from './world.js'
import {schoolNames,schoolFront} from './wings.js'
import {duration,scenes,poseAt,indexAt,cuts,outro,walkStops,walkTime,walkEdit,walkDuration,shortDuration,sourceTime,endOf,blendAt} from './tour.js'
import {produce,soundtrack,encoderFor,dedication,byline} from './film.js'
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)]
const icons={
 walk:'<circle cx="13" cy="4" r="2"/><path d="m5 12 2-3 4.5-2 3 4 4 1M12 8l-2 6 4 2.5L16 22m-6-8-2 5-4 2"/>',
 directory:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.25"/>',
 music:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="5.7" cy="17.5" rx="3.3" ry="2.7"/><ellipse cx="16.7" cy="15.5" rx="3.3" ry="2.7"/>',
 muted:'<path d="M3 3l18 18M9 17v-6m0-6 11-2v11M13 8l7-1"/><ellipse cx="5.7" cy="17.5" rx="3.3" ry="2.7"/><path d="M17 18c-4 1-5-2-2-4"/>',
 export:'<path d="M12 3v12m-5-5 5 5 5-5M4 14v4q0 2 2 2h12q2 0 2-2v-4"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 tag:'<path d="M19 9c0 4-7 11-7 11S5 13 5 9a7 7 0 1 1 14 0Zm-8-1a1.5 1.5 0 1 0 2 0 1.5 1.5 0 0 0-2 0ZM4 18q-6 4 8 4t8-4"/>',
 home:'<path d="m2 11 10-8 10 8M5 9v11h5v-6h4v6h5V9"/>',
 plus:'<path d="M4 12h16m-8-8v16"/>',minus:'<path d="M4 12h16"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 4.3q0-2 1.8-1L21 11q1.55 1 0 2L7.8 20.7Q6 21.8 6 19.7Z"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 replay:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
 full:'<path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5"/>',
 exit:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 touch:'<path d="M7 13V5a2 2 0 0 1 4 0v6l6 1q3 .5 2 5l-2 5H9l-6-7q-1-4 4-2Z"/>'
}
const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>'
function icon(id,name,label){let b=$(id);b.innerHTML=svg(name);b.title=label;b.setAttribute('aria-label',label)}
all('[data-icon]').forEach(b=>b.innerHTML=svg(b.dataset.icon))
all('#refs a,#copyright a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})
$('farewell').firstElementChild.textContent=dedication
$('farewell').lastElementChild.textContent=byline
$('copyright').querySelector('.memoryLine').textContent=dedication
const el=$('campus'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const pad=n=>String(Math.floor(n)).padStart(2,'0'),time=t=>pad(t/60)+':'+pad(t%60)
const {clamp,lerp}=MathUtils
async function boot(){
 await document.fonts.load('54px LXBrush')
 const touch=matchMedia('(pointer:coarse)').matches
 const w=createWorld(el,touch),track=soundtrack(),fullMusic=new Audio(track.url)
 let music=fullMusic,studentTrack,studentMusic
 function shortTrack(){return studentTrack??=soundtrack(true)}
 let sec=0,current=-1,playing=false,anchor=0,epoch=0,custom=false,dirty=true,labels=true,enabled=true,exporting=false,ac=null
 let selectedDetail=-1,pose=poseAt(0),detailMode=false,pausedAuto=false
 let walkingOnly=false,returnTime=0,heading=0,elevation=0,zoom=1
 const stops=[],markers=[],P=new Vector3()
 if(touch){$('hint').textContent='滑动旋转视角　·　双指缩放';document.querySelector('.help span').innerHTML=svg('touch')}
 function updateHint(){
  const compact=touch||innerWidth<720
  $('hint').textContent=scenes[current]?.walk ? (compact?'滑动转头　·　双指缩放':'拖动转头　·　指南针回正') : (compact?'滑动旋转视角　·　双指缩放':'拖动旋转视角　·　滚轮缩放')
 }
 function resize(){
  if(exporting)return
  updateHint()
  document.querySelector('.help span').innerHTML=svg(touch||innerWidth<720?'touch':'mouse')
  const ratio=Math.min(devicePixelRatio,1.75,Math.sqrt((touch?1350000:3500000)/(innerWidth*innerHeight)))
  w.size(Math.floor(innerWidth*ratio),Math.floor(innerHeight*ratio))
  if(selectedDetail>=0){
   const s=scenes[current]
   if(s.dorm)pose=dormView(selectedDetail,w.camera.aspect)
   if(s.monument)pose[6]=monumentView(selectedDetail)[6]
   if(s.detail)pose=insertView(s,selectedDetail)
  }
  dirty=true
 }
 w.size(432,238)
 for(let i=0;i<scenes.length;i++){
  const s=scenes[i],btn=document.createElement('button')
  w.render(s.at,poseAt(s.at));btn.className='stop'
  btn.innerHTML='<img draggable="false" alt="" src="'+el.toDataURL('image/jpeg',.9)+'"><em>'+pad(i+1)+'</em><span>'+s.name+'</span>'
  btn.setAttribute('aria-label',s.name);btn.onclick=()=>jump(i)
  stops.push(btn);$('stops').append(btn)
  if(i>0){
   if(s.walk){btn.classList.add('walkStop');continue}
   let m=document.createElement('button');m.className='pin';m.innerHTML=svg('pin')+s.name;m.style.setProperty('--stalk','32px')
   m.onclick=()=>jump(i);m.hidden=true;$('markers').append(m);markers.push({m,i})
  }
 }
 function timeline(short){
  all('#rail .tick').forEach(el=>el.remove())
  const total=short?walkDuration:duration
  $('seek').max=total;$('total').textContent=time(total)
  for(const s of (short?walkEdit:scenes)){
   if(!s.start||s.start>=total)continue
   const tick=document.createElement('i');tick.className='tick';tick.style.left=100*s.start/total+'%';$('rail').prepend(tick)
  }
 }
 timeline(false)
 const directoryGroups=[[0,6,'校门与广场'],[6,11,'教学区'],[11,19,'校园生活'],[19,scenes.length,'体育运动']]
 for(const [lo,hi,name] of directoryGroups){
  let g=document.createElement('section')
  g.innerHTML='<h3>'+name+'</h3>'
  for(let i=lo;i<hi;i++){
   const b=document.createElement('button'),s=scenes[i]
   b.innerHTML='<img alt="" src="'+stops[i].querySelector('img').src+'"><span>'+s.name+'<small>'+(['校园鸟瞰','学府路 99 号','学生视角 · 入校','学生视角 · 步道','升旗与晨会','学术报告厅','至真、至善、至美','学生视角 · 廊下','学生视角 · 庭院','启智、明智、睿智','学生视角 · 窗边','四栋宿舍楼','学生视角 · 拱廊','学生食堂','足球与铜像','学生视角 · 草坪','演出与典礼','学生视角 · 林间','竹林与石板路','北侧与看台后方','看台后的球台','学生视角 · 球台','绿茵场与看台','学生视角 · 慢跑','环形跑道'][i])+'</small></span>'
   b.onclick=()=>{$('places').close();jump(i)}
   g.append(b)
  }
  $('list').append(g)
 }
 const plazaDetails=[['近看雕像','plaza'],['弘毅石','stone'],['升旗台','flag'],['池边校训','pond']]
 function fitPond(view){
  // Keep both ends of the curved inscription wall inside the frame.
  const lens=360/Math.PI*Math.atan(10.1/((view[2]-184.35)*w.camera.aspect))
  view[6]=clamp(lens,view[6],125)
  return view
 }
 function monumentView(index){
  const lens=clamp(43+18*(1.32-w.camera.aspect),innerHeight<530?51:43,58)
  if(index===3)return fitPond([164.92,4.52,198.5,165,1.53,182,40])
  if(index===1)return [165.78,1.94,121.45,165,1.63,112.3,clamp(34+32*(1.35-w.camera.aspect),34,78)]
  if(index===2)return [151.62,3.65,110.76,165,1.86,103,clamp(43+31*(1.35-w.camera.aspect),43,84)]
  return [162.9,3.58,171.18,165,3.52,160,lens]
 }
 // The optional close-ups share the film's second shot at each stop.
 function insertView(s,index){
  if(index===1)return adapted(s.alternate[1])
  const p=s.view||poseAt(endOf(s)+1)
  if(!s.memory)return adapted(p)
  // Leave space for the title and playback controls around the seated figure.
  const ar=w.camera.aspect
  p[3]+=clamp((ar-.72)*.36,0,.42)
  p[4]=.63
  p[6]=clamp(42+(1.38-ar)*23,42,69)
  return p
 }
 function memoryLabel(active){
  const s=scenes[current]
  $('title').textContent=active?'思考者':s.name
  $('story').textContent=active?'课间十分钟，她在想什么？':s.caption
  $('buildings').firstChild.textContent=active?'返回文化广场':s.detail
  document.body.classList.toggle('sculpture',active)
 }
 function focusDetail(index){
  pause()
  if(index===selectedDetail){dissolve();restoreDetail();draw();return}
  dissolve()
  if(scenes[current].monument){
   document.body.classList.add('sculpture')
   pose=monumentView(index)
  }else if(scenes[current].dorm){
   const h=halls[index]
   pose=dormView(index,w.camera.aspect)
   $('title').textContent=h.name
   $('story').textContent=h.group+' · 校友回忆，方位示意'
   document.body.classList.add('dormFocus')
  }else if(scenes[current].detail){
   pose=insertView(scenes[current],index)
   if(scenes[current].memory)memoryLabel(true)
  }else{
   const d=scenes[current].dept,[X,,Z]=schoolFront(d,index),sg=d?-1:1
   const offset=index===0?6:index===1?1:-5
   pose=adapted([X+sg*42,17.7,Z+offset,X,14.9,Z,42])
  }
  custom=true;selectedDetail=index
  all('#buildings button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
 }
 function restoreDetail(){
  if(selectedDetail>=0&&scenes[current]?.memory)memoryLabel(false)
  if(selectedDetail>=0&&scenes[current]?.dorm){
   $('title').textContent=scenes[current].name
   $('story').textContent=scenes[current].caption
   document.body.classList.remove('dormFocus')
  }
  selectedDetail=-1;custom=false;dirty=true
  document.body.classList.remove('sculpture')
  all('#buildings button').forEach(b=>b.setAttribute('aria-pressed','false'))
 }
 resize();window.addEventListener('resize',resize)
 function showPins(){
  const seen=[]
  for(let {m,i} of markers){
   if(!labels||playing||selectedDetail>=0||(!custom&&current!==0)||i===current||(!custom&&i>9)){m.hidden=true;continue}
   const loc=scenes[i].anchor;P.set(...loc).project(w.camera)
   let x=(1+P.x)*innerWidth/2,y=(1-P.y)*innerHeight/2
   const line=innerWidth<700?22:clamp(innerHeight*.042,25,44)
   const hide=(innerWidth<510&&x>innerWidth-100&&y>.33*innerHeight)||P.z>1||P.z<0||x<60||x>innerWidth-74||y<line+90||y>innerHeight-(innerHeight<525?112:innerWidth<700?176:innerHeight*.25)||seen.some(([a,b])=>Math.abs(a-x)<112&&Math.abs(b-y)<76)
   m.hidden=hide
   if(hide)continue
   m.style.left=x+'px';m.style.top=y-line+'px';m.style.setProperty('--stalk',line+'px');seen.push([x,y])
  }
 }
 function layout(){
  const i=indexAt(sec),s=scenes[i],isEnd=sec>=outro
  if(i!==current||detailMode!==isEnd){
   current=i;detailMode=isEnd
   resetHead()
   document.body.classList.toggle('walking',!!s.walk)
   $('walkTag').hidden=!s.walk
   if(s.walk)$('walkCount').textContent='学生视角　'+pad(walkStops.indexOf(s)+1)+' / '+pad(walkStops.length)
   updateHint()
   document.body.classList.toggle('inside',i>0&&!isEnd)
   $('title').textContent=i===0||isEnd?'濂溪区第一中学':s.name
   $('farewell').hidden=!isEnd
   $('where').hidden=isEnd
   $('story').textContent=s.caption
   $('photoProof').hidden=s.name!=='学生公寓'
   $('note').hidden=!s.note;$('note').textContent=s.note||''
   const details=s.dorm?halls.map(h=>[h.name]):s.monument?plazaDetails:schoolNames[s.dept]||[]
   if(s.detail)details.push([s.detail])
   if(s.alternate)details.push(s.alternate)
   $('buildings').hidden=!details.length
   $('buildings').replaceChildren()
   details.forEach(([name],j)=>{
    const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed','false')
    b.onclick=()=>focusDetail(j);$('buildings').append(b)
   })
   all('#list button').forEach((b,j)=>b.setAttribute('aria-current',String(i===j)))
   $('detailTitle').textContent=isEnd?'学府校区':s.name
   $('detail').textContent=i===0||isEnd?'穿过校门，沿弘毅广场向北是弘毅楼，两侧分布着教学楼。田径场位于校园东南侧。':s.story
   stops.forEach((btn,j)=>btn.setAttribute('aria-current',String(j===i)))
   const strip=$('stops')
   strip.scrollTo({left:stops[i].offsetLeft+stops[i].offsetWidth/2-strip.clientWidth/2,behavior:reduce?'instant':'smooth'})
  }
  const local=clockTime()
  $('now').textContent=time(local)
  $('seek').value=local;$('seek').setAttribute('aria-valuetext',time(local))
  $('passed').style.width=100*local/(walkingOnly?walkDuration:duration)+'%'
 }
 function adapted(p){
  const ar=w.camera.aspect
  let a=p.slice()
  if(scenes[current].monument&&sec<29.6)return fitPond(a)
  if(ar<1.32){
   a[6]=Math.min(87,2*Math.atan(Math.tan(p[6]*Math.PI/360)*Math.min(2.65,1.32/ar))*180/Math.PI)
   if(current===0||sec>=outro){a[0]=lerp(165,a[0],Math.min(1,ar/1.1));a[4]-=(1.32-ar)*13}
   if((scenes[current].dept!==undefined)&&ar<.98&&Math.abs(p[0]-p[3])>60)a[0]=165+(scenes[current].dept===0?1:-1)*27
   if(current===1&&ar<.9)a[2]+=(.9-ar)*45
  }else if(ar>2.2)a[6]*=clamp(2.2/ar,.79,1)
  return a
 }
 function draw(){
  layout()
  if(scenes[current].walk){
   const a=adapted(poseAt(sec,!reduce)),[x,y,z,X,Y,Z,f]=a
   const yaw=Math.atan2(X-x,z-Z)+heading
   const tilt=clamp(Math.atan2(Y-y,Math.hypot(X-x,Z-z))+elevation,-1.12,1.18)
   pose=[x,y,z,x+12*Math.sin(yaw),y+12*Math.tan(tilt),z-12*Math.cos(yaw),clamp(f*zoom,30,96)]
  }else if(!custom)pose=adapted(poseAt(sec))
  document.body.classList.toggle('pond',!!scenes[current].monument&&(selectedDetail===3||selectedDetail<0&&sec<29.6))
  w.render(sec,pose);showPins()
  const angle=Math.atan2(pose[0]-pose[3],pose[2]-pose[5])*180/Math.PI
  $('needle').style.rotate=angle+'deg';dirty=false
 }
 function clockTime(){return walkingOnly?walkTime(sec):sec}
 function playback(){
  const end=sec>=duration
  $('creditLink').hidden=playing
  icon('play',playing?'pause':end?'replay':'play',playing?'暂停漫游':end?'重新播放':'播放漫游')
  $('play').setAttribute('aria-pressed',String(playing))
  if(!playing||!enabled){music.pause();return}
  music.currentTime=clockTime()
  music.play().catch(e=>{if(e.name!=='AbortError'){enabled=false;icon('sound','muted','开启配乐')}})
 }
 function pause(){
  playing=false;dirty=true;playback()
 }
 function start(){
  if(sec>=duration){sec=0}
  restoreDetail();playing=true;epoch=performance.now();anchor=clockTime();playback();dirty=true
 }
 function toggle(){if(playing)pause();else start()}
 function dissolve(milliseconds=440){
  if(reduce||exporting)return
  const layer=$('fade')
  layer.style.background='center / cover url('+el.toDataURL('image/jpeg',.87)+')'
  layer.getAnimations().forEach(a=>a.cancel())
  layer.animate([{opacity:1},{opacity:0}],{duration:milliseconds,easing:'ease-in-out'})
 }
 function resetHead(){heading=0;elevation=0;zoom=1}
 function walkMode(active){
  if(active===walkingOnly)return
  music.pause()
  walkingOnly=active
  music=active?(studentMusic??=new Audio(shortTrack().url)):fullMusic
  timeline(active)
  $('walk').setAttribute('aria-pressed',String(active))
  $('walk').setAttribute('aria-label',active?'退出步行':'学生视角')
  $('walk').title=active?'退出学生视角':'连续播放十段学生视角'
  $('walk').querySelector('b').textContent=active?'退出步行':'学生视角'
 }
 // Jump within the first-person cut without losing the return point.
 function walkBy(delta){
  if(exporting||!scenes[current].walk)return
  const entering=!walkingOnly
  if(entering)returnTime=sec
  const i=(walkStops.indexOf(scenes[current])+delta+walkStops.length)%walkStops.length
  walkMode(true);dissolve();seek(walkStops[i].start)
  if(entering&&playing)playback()
 }
 $('walkPrev').onclick=()=>walkBy(-1)
 $('walkNext').onclick=()=>walkBy(1)
 $('walk').onclick=()=>{
  if(walkingOnly){walkMode(false);pause();dissolve();seek(returnTime);return}
  returnTime=sec
  jump(scenes.indexOf(walkStops[0]));walkMode(true);draw();start()
 }
 function jump(i){
  if(exporting)return
  walkMode(false);resetHead()
  dissolve();pause();restoreDetail();sec=scenes[(i+scenes.length)%scenes.length].start;draw();playback()
 }
 function seek(t){
  restoreDetail();sec=clamp(t,0,duration);anchor=clockTime();epoch=performance.now();dirty=true
  if(sec>=duration)pause()
  if(playing&&enabled)music.currentTime=clockTime()
  if(!playing)playback()
  draw()
 }
 function tick(t){
  requestAnimationFrame(tick)
  if(exporting||document.hidden)return
  if(playing){
   const before=sec,elapsed=anchor+Math.max(0,t-epoch)/1000
   if(walkingOnly){
    sec=sourceTime(Math.min(walkDuration-.04,elapsed))
    if(elapsed>=walkDuration){pause();walkMode(false)}
   }else sec=Math.min(duration,elapsed)
   const cut=cuts.findLast(x=>x>before&&x<=sec)
   if(cut)dissolve(1000*blendAt(cut))
   if(sec>=duration)pause()
   if(enabled&&music.readyState>=2&&!music.paused&&Math.abs(music.currentTime-clockTime())>.33)music.currentTime=clockTime()
   dirty=true
  }
  if(dirty){draw()}
 }
 function orbit(dx=0,dy=0,scale=1){
  if(exporting)return
  if(scenes[current]?.walk){
   heading-=dx*.004
   elevation=clamp(elevation+dy*.003,-1.1,1.05)
   zoom=clamp(zoom*scale,.55,1.4);dirty=true;return
  }
  if(playing)pause()
  const [x,y,z,X,Y,Z,f]=pose,dist=Math.hypot(x-X,y-Y,z-Z)
  const s=scenes[current],insert=s.detail&&!s.view&&(selectedDetail>=0||sec>=endOf(s))
  const portrait=insert&&s.memory
  let yaw=Math.atan2(x-X,z-Z)-dx*.005
  if(portrait)yaw=Math.PI+clamp(Math.atan2(-Math.sin(yaw),-Math.cos(yaw)),-1.23,1.23)
  const pitch=clamp(Math.asin((y-Y)/dist)+dy*.004,-.1,portrait ? .72 : 1.415)
  let minRadius=8
  if(s.monument)minRadius=selectedDetail===2?7:selectedDetail===3?5:4
  else if(insert)minRadius=2.1
  else if(s.memory)minRadius=4
  else if(s.view&&selectedDetail===0)minRadius=32
  const radius=clamp(dist*scale,minRadius,portrait?8:560)
  const px=X+Math.sin(yaw)*Math.cos(pitch)*radius,pz=Z+Math.cos(yaw)*Math.cos(pitch)*radius
  const minHeight=portrait ? .55 : (s.monument||s.detail) ? 1.25 : 2.6
  let py=Math.max(minHeight,Y+Math.sin(pitch)*radius)
  const inWing=(px>31&&px<122||px>208&&px<293)&&pz>78&&pz<192
  const inMain=px>94&&px<237&&pz>20&&pz<62
  const inDorm=onResidence(px,pz)
  const inDining=px>309&&px<372&&pz>85&&pz<156
  const inHall=px>298&&px<381&&pz>195&&pz<256
  // A narrow alley separates the two pairs. Stop at the wall when
  // orbiting a name plaque rather than teleporting to a rooftop.
  if(s.dorm&&selectedDetail>=0&&py<31&&(inDorm||inWing))return
  if(inWing||inMain||inDorm||inDining||inHall)py=Math.max(py,inMain?44:inDining?18:inHall?25:31)
  pose=[px,py,pz,X,Y,Z,f];custom=dirty=true
 }
 const touches=new Map()
 function delta(){
  let [a,b]=touches.values()
  return a&&b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):0
 }
 let tap
 el.onpointerdown=e=>{
  if(exporting)return
  tap=!touches.size&&scenes[current].memory&&selectedDetail<0?[e.clientX,e.clientY]:null
  el.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 el.onpointermove=e=>{
  let prev=touches.get(e.pointerId)
  if(!prev)return
  if(tap){
   if(Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<7)return
   tap=null
  }
  const d=delta(),x=e.clientX,y=e.clientY;touches.set(e.pointerId,{x,y})
  if(touches.size===1)orbit(x-prev.x,y-prev.y)
  else orbit(0,0,d/delta())
 }
 el.onpointercancel=el.onlostpointercapture=e=>{touches.delete(e.pointerId);tap=null}
 el.onpointerup=e=>{
  touches.delete(e.pointerId)
  if(!tap||exporting||!scenes[current].memory||selectedDetail>=0)return
  tap=null
  const rect=el.getBoundingClientRect(),cam=w.camera
  // Use projected radii so the sculpture remains tappable after zooming.
  for(const [y,z,r] of [[2.34,167.55,.88],[1.31,167.55,.68],[.77,166.35,.7]]){
   P.set(340,y,z)
   const radius=r*rect.height/(2*P.distanceTo(cam.position)*Math.tan(cam.fov*Math.PI/360))
   P.project(cam)
   const dx=e.clientX-rect.left-(1+P.x)*rect.width/2,dy=e.clientY-rect.top-(1-P.y)*rect.height/2
   if(P.z<1&&Math.hypot(dx,dy)<=Math.max(24,radius)){focusDetail(0);draw();return}
  }
 }
 el.addEventListener('wheel',e=>{e.preventDefault();orbit(0,0,Math.exp(clamp(e.deltaY*.0018,-.3,.3)))},{passive:false})
 $('zoomIn').onclick=()=>orbit(0,0,.8);$('zoomOut').onclick=()=>orbit(0,0,1.25)
 $('pins').onclick=()=>{
  labels=!labels;$('pins').setAttribute('aria-pressed',String(labels));icon('pins','tag',labels?'隐藏地标':'显示地标')
  if(labels&&playing)pause()
  if(labels&&current>0)custom=true
  dirty=true
 }
 $('north').onclick=()=>{dissolve();resetHead();restoreDetail()}
 $('brand').onclick=$('reset').onclick=()=>jump(0)
 const moveBy=delta=>walkingOnly?walkBy(delta):jump(current+delta)
 $('prev').onclick=()=>moveBy(-1);$('next').onclick=()=>moveBy(1)
 $('seek').oninput=e=>seek(walkingOnly?sourceTime(Math.min(walkDuration-.04,+e.target.value)):+e.target.value)
 $('play').onclick=toggle
 $('seek').onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}}
 $('sound').onclick=()=>{enabled=!enabled;icon('sound',enabled?'music':'muted',enabled?'关闭配乐':'开启配乐');playback()}
 $('full').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{document.body.classList.toggle('clean');icon('full',document.body.classList.contains('clean')?'exit':'full','切换纯净画面')}
 }
 document.onfullscreenchange=()=>icon('full',document.fullscreenElement?'exit':'full',document.fullscreenElement?'退出全屏':'全屏')
 function open(id){pause();$(id).showModal()}
 $('directory').onclick=()=>open('places')
 $('info').onclick=$('story').onclick=()=>open('about')
 function showCredits(){
  if(exporting||$('copyright').open)return
  $('licenses').open=false
  open('copyright')
  $('copyright').scrollTop=0
 }
 $('creditLink').onclick=$('aboutWork').onclick=showCredits
 $('shortFilm').onchange=()=>$('cutTime').textContent=time($('shortFilm').checked?shortDuration:duration)
 $('export').onclick=()=>{
  if(exporting)return
  $('score').checked=enabled
  if(!$('options').hidden){
   $('shortFilm').checked=walkingOnly
   $('shortFilm').onchange()
  }
  open('make')
  $('make').scrollTop=0
 }
 all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close()
  d.onclose=()=>{if(exporting)ac?.abort()}
  d.onclick=e=>{const b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close()}
 })
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||exporting||e.target.matches('input'))return
  if(e.code==='Space'){e.preventDefault();toggle()}
  else if(e.code==='ArrowLeft')moveBy(-1)
  else if(e.code==='ArrowRight')moveBy(1)
  else if(e.code==='Escape')document.body.classList.remove('clean')
 })
 document.onvisibilitychange=()=>{
  if(document.hidden&&playing){pause();pausedAuto=true}
  else if(!document.hidden&&pausedAuto){pausedAuto=false;start()}
 }
 const resolutions=all('[name=size]')
 // Wait for both encoders before offering the choice. A late probe must
 // never override a resolution the user has already selected.
 resolutions.forEach(el=>el.disabled=true)
 $('render').disabled=true
 Promise.all(resolutions.map(el=>encoderFor(+el.value))).then(configs=>{
  resolutions.forEach((el,i)=>el.disabled=!configs[i])
  const choice=touch||innerWidth<720?1:0
  const supported=configs.some(Boolean)
  if(supported)resolutions[configs[choice]?choice:1-choice].checked=true
  $('render').disabled=!supported
  $('compat').hidden=supported
  $('options').hidden=!supported
 })
 let downloadUrl,shareFile
 function state(id){
  for(let name of ['options','working','done'])$(name).hidden=name!==id
  $('premade').hidden=id!=='options'
  $('make').scrollTop=0
 }
 $('again').onclick=()=>{
  if(downloadUrl)URL.revokeObjectURL(downloadUrl)
  downloadUrl=shareFile=null
  $('save').removeAttribute('href')
  $('warning').textContent=''
  state('options')
 }
 $('share').onclick=async()=>{
  try{await navigator.share({files:[shareFile]})}
  catch(err){if(err.name!=='AbortError')$('warning').textContent='无法分享，请点「保存到本地」。'}
 }
 $('stop').onclick=()=>ac?.abort()
 $('render').onclick=async()=>{
  if(exporting||$('render').disabled)return
  let width=+document.querySelector('[name=size]:checked').value,music=$('score').checked,titles=$('captions').checked
  $('warning').textContent='';state('working')
  pause();ac=new AbortController();exporting=true
  function progress(n){
   document.querySelector('progress').value=n;$('status').textContent='正在生成影片 '+Math.round(n*100)+'%　请保持页面打开'
  }
  progress(0)
  try{
   const short=$('shortFilm').checked
   const video=await produce(w,short&&music?shortTrack():track,{width,music,titles,short,progress,signal:ac.signal})
   if(downloadUrl)URL.revokeObjectURL(downloadUrl)
   downloadUrl=URL.createObjectURL(video)
   $('save').href=downloadUrl;$('save').download='濂溪区第一中学·学府校区-'+(short?'学生视角-':'')+width*9/16+'p.mp4'
   $('share').hidden=true
   if(navigator.canShare&&navigator.share){
    shareFile=new File([video],$('save').download,{type:'video/mp4'})
    try{$('share').hidden=!navigator.canShare({files:[shareFile]})}catch{}
   }
   $('stats').textContent=width+' × '+width*9/16+'　·　'+(video.size/1048576).toFixed(1)+' MB　·　'+time(short?shortDuration:duration)+'　·　'+(music?'含配乐':'静音')
   state('done')
  }catch(err){
   if(err.name!=='AbortError')$('warning').textContent='生成失败。'+err.message
   state('options')
  }finally{exporting=false;resize();draw()}
 }
 draw()
 function openPlace(){
  if(exporting)return
  const hash=location.hash.slice(1),egg=hash==='thinker'
  if(hash==='copyright'){showCredits();return}
  if($('copyright').open)$('copyright').close()
  if(hash==='walk'){
   returnTime=sec
   jump(scenes.indexOf(walkStops[0]));walkMode(true);draw()
   return
  }
  const hall=halls.findIndex(h=>h.slug===hash)
  if(hall>=0){jump(scenes.findIndex(s=>s.dorm));focusDetail(hall);draw();return}
  const i=scenes.findIndex(s=>s.slug===(egg?'culture':hash==='garden'?'pavilion':hash))
  if(i>=0){
   jump(i)
   if(egg||hash==='garden'){focusDetail(0);draw()}
   return
  }
  const which=plazaDetails.findIndex(([,hash])=>location.hash==='#'+hash)
  if(which<0)return
  jump(scenes.findIndex(s=>s.monument));focusDetail(which);draw()
 }
 openPlace()
 window.addEventListener('hashchange',openPlace)
 requestAnimationFrame(tick)
 $('boot').style.opacity=0;$('boot').style.pointerEvents='none';setTimeout(()=>$('boot').hidden=true,480)
 window.ready=true
 if(new URLSearchParams(location.search).has('inspect')){window.show=(t,p)=>w.render(t,p||poseAt(t));window.testAudio=music;window.pose=()=>pose.slice();window.tour={scenes,cuts,poseAt,duration}
  window.walkCheck=()=>walkStops.map(s=>{
   let min=Infinity,closest,frames=0
   for(let n=Math.round(s.start*30);n<Math.round(endOf(s)*30);n++){
    const t=n/30,[x,,z]=poseAt(t)
    w.students(w.studentTime(t));frames++
    for(const pt of w.students.centres){
     const dist=Math.hypot(x-pt.x,z-pt.z)
     if(dist<min){min=dist;closest=t}
    }
   }
   dirty=true
   return {station:s.name,frames,min,closest}
  })
  window.project=(x,y,z)=>{
   const v=new Vector3(x,y,z).project(w.camera)
   return [(1+v.x)*el.width/2,(1-v.y)*el.height/2]
  }
 }
}
boot().catch(e=>{
 console.error(e)
 $('boot').querySelector('p').textContent='请启用 WebGL 2 和图形加速后重新加载，也可以直接下载影片。'
 $('boot').append($('premade'))
})
