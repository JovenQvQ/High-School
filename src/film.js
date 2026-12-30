import {pairs} from './residences.js'
import {ArrayBufferTarget,StreamTarget,Muxer} from 'mp4-muxer'
import {scenes,poseAt,indexAt,walkStops,walkEdit,sourceTime,shortDuration,duration,endOf,cuts,inserts,blendAt,outro as finale} from './tour.js'
import {canvas} from './kit.js'
const clamp=t=>Math.min(1,Math.max(0,t))
const smooth=x=>{let t=clamp(x);return t*t*(3-2*t)}
export const dedication='献给那些回不去，却从未忘记的日子。'
const creator='JovenQvQ'
export const byline='Created by '+creator
const rights='© 2026 '+creator+'  ·  All Rights Reserved'
const mapCredit='地图数据 © OpenStreetMap contributors  ·  openstreetmap.org/copyright'
const font='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
function text(c,label,x,y,size,face=font,spacing=2,col='#fff',weight=500){
 c.font=weight+' '+size+'px '+face;c.fillStyle=col
 c.letterSpacing=spacing+'px';c.fillText(label,x,y);c.letterSpacing='0px'
}
// Render once at the export resolution. The mark is independent of subtitles
// and belongs only to the encoded film, never the interactive WebGL canvas.
function authorMark(width){
 const scale=width/1920
 const c=canvas(210*scale,60*scale)
 c.scale(scale,scale)
 c.textAlign='right'
 c.font='600 30px Arial,sans-serif'
 c.letterSpacing='1px'
 c.shadowColor='rgba(3,17,31,.7)'
 c.shadowBlur=4*scale
 c.shadowOffsetY=1.5*scale
 c.strokeStyle='rgba(3,17,31,.23)'
 c.lineWidth=2
 c.strokeText(creator,201,41)
 c.shadowColor='transparent'
 c.fillStyle='rgba(255,255,255,.54)'
 c.fillText(creator,201,41)
 return context=>context.drawImage(c.canvas,1650*scale,966*scale)
}
// Credits are part of the closing shot even in an export without tour labels.
// The encoder fades the entire picture to black at the end.
function closingShot(c,local,titles,short){
 c.save()
 c.scale(c.canvas.width/1920,c.canvas.height/1080)
 c.textAlign='center'
 const shade=c.createLinearGradient(0,340,0,1080)
 shade.addColorStop(0,'rgba(6,22,38,0)')
 shade.addColorStop(.43,'rgba(6,22,38,.49)')
 shade.addColorStop(1,'rgba(3,16,31,.91)')
 // The track shot in the short edit has already faded its caption shade.
 c.globalAlpha=titles&&!short ? .73+.27*smooth(local/.55) : smooth(local/.55)
 c.fillStyle=shade
 c.fillRect(0,340,1920,740)
 c.shadowColor='#041628a0';c.shadowBlur=9;c.shadowOffsetY=3
 if(titles){
  const enter=smooth((local-.16)/.85)
  c.globalAlpha=enter
  text(c,dedication,960,653+16*(1-enter),76,'LXBrush',3,'#fff9ec')
  c.globalAlpha=smooth((local-.4)/.78)
  text(c,'濂溪区第一中学  ·  学府校区',960,727,31,font,6)
 }
 const rise=smooth((local-.78)/.78)
 c.globalAlpha=rise
 const y=835+10*(1-rise)
 text(c,byline,960,y,47,'Georgia,"Times New Roman",serif',1.6,'#ffe2aa',400)
 const half=c.measureText(byline).width/2+48
 c.fillStyle='#f5d395'
 for(const side of [-1,1])c.fillRect(960+side*half,y-15,side*74*rise,2)
 c.globalAlpha=smooth((local-1.04)/.66)
 text(c,rights,960,896,25,font,1,'#fff9ed',400)
 c.globalAlpha=smooth((local-.54)/.65)
 text(c,'个人纪念作品  ·  AI 辅助创作     /     '+mapCredit,960,1006,23,font,.6,'#e0ebef',400)
 c.restore()
}
export function captions(c,t,titles=true,short=false){
 if(t>=finale)return closingShot(c,t-finale,titles,short)
 if(!titles)return
 const i=indexAt(t),s=scenes[i],start=s.start
 let end=scenes[i+1]?.start||finale
 const local=t-start
 // Leave the approach to the doorway unobstructed for the last few steps.
 if(s.walk)end=Math.min(end,start+4.9)
 if(s.memory)end=endOf(s)
 if(s.monument)end=Math.min(end,start+5.15)
 let fade=smooth(local/.65)*smooth((end-t)/.59)
 c.save()
 c.scale(c.canvas.width/1920,c.canvas.height/1080)
 // A walk ends with the shade fully clear. Bring it back with the next
 // dissolve instead of darkening the lower half in a single frame.
 const rise=smooth(local/.45)
 const top=i===0?462:i===1?462+108*rise:570
 const shade=c.createLinearGradient(0,top,0,1080)
 shade.addColorStop(0,'rgba(4,21,36,0)');shade.addColorStop(1,'rgba(5,19,34,.67)')
 if(short||scenes[i-1]?.walk||scenes[i-1]?.monument||scenes[i-1]?.memory)c.globalAlpha=rise
 if(s.walk||s.monument||s.memory)c.globalAlpha*=smooth((end+.23-t)/.88)
 c.fillStyle=shade;c.fillRect(0,460,1920,620)
 c.globalAlpha=fade
 c.shadowColor='#09152877';c.shadowBlur=12;c.shadowOffsetY=3
 c.translate(0,18*(1-smooth(local/1.45)))
 if(i===0){
  text(c,'江西  ·  九江     /     学府校区',120,746,32,font,4,'#fff2d7')
  text(c,'濂溪区第一中学',109,901,137,'LXBrush',4)
  text(c,'校史始于 1961 年     ·     2013 年迁入南山公园片区',122,988,32,font,3)
 }else{
  let n=String((short?walkStops.indexOf(s):i)+1).padStart(2,'0')
  c.fillStyle='#ffce84';c.fillRect(114,829,57,3)
  text(c,n,191,840,32,'Georgia',3,'#ffe1aa')
  if(s.walk)text(c,'学生视角',260,840,25,font,2,'#fff4da')
  if(s.dorm)text(c,'校友回忆  ·  方位示意',260,840,25,font,2,'#fff4da')
  if(s.name==='三味堂')text(c,'学生食堂  ·  校友记忆',260,840,25,font,2,'#fff4da')
  if(s.name==='乒乓球场')text(c,'看台背后  ·  数量示意',260,840,25,font,2,'#fff4da')
  text(c,s.name,111,929,86,'LXBrush',4)
  const shot=s.dorm&&inserts.find(v=>v.pair!==undefined&&t>=v.start&&t<v.end)
  const pair=shot&&pairs[shot.pair]
  const line=pair?pair.group+'　·　'+pair.halls.map(([name])=>name).join('、'):s.caption
  text(c,line,118,1000,35,font,2.5)
 }
 c.restore()
}
// The local master is AAC-LC at 48 kHz. Rewrap its ADTS frames without re-encoding.
export function soundtrack(short=false){
 const length=short?shortDuration:duration
 const bin=atob(document.querySelector(short?'#walkTrack':'#track').textContent.trim()),data=Uint8Array.from(bin,s=>s.charCodeAt(0))
 const chunks=[]
 for(let offset=0;offset<data.length;){
  const frameBytes=((data[offset+3]&3)<<11)|(data[offset+4]<<3)|(data[offset+5]>>5)
  if(frameBytes<=7||offset+frameBytes>data.length)throw Error('配乐文件不完整')
  if(offset>0)chunks.push(data.subarray(offset+7,offset+frameBytes))
  offset+=frameBytes
 }
 function feed(mux){
  let us=0
  for(let i=0;i<chunks.length&&us<length*1e6;i++){
   let to=Math.min(length*1e6,Math.round((i+1)*1024e6/48000))
   mux.addAudioChunkRaw(chunks[i],'key',us,to-us,i?undefined:{decoderConfig:{codec:'mp4a.40.2',numberOfChannels:2,sampleRate:48000,description:new Uint8Array([0x11,0x90])}})
   us=to
  }
 }
 let aac={codec:'aac',numberOfChannels:2,sampleRate:48000}
 const mux=new Muxer({target:new ArrayBufferTarget(),audio:aac,fastStart:'in-memory'})
 feed(mux);mux.finalize()
 return {url:URL.createObjectURL(new Blob([mux.target.buffer],{type:'audio/mp4'})),feed,aac,count:chunks.length}
}
// Keep encoded samples out of the JS heap. MP4 writes the index back to
// the start at finalization. A block can therefore receive several writes.
function movieFile(){
 const chunkSize=1024*1024,parts=[]
 const target=new StreamTarget({chunked:true,chunkSize,onData(data,position){
  const i=Math.floor(position/chunkSize),offset=position%chunkSize
  const prev=parts[i]||new Blob()
  const gap=offset>prev.size?new Uint8Array(offset-prev.size):new Uint8Array()
  parts[i]=new Blob([prev.slice(0,offset),gap,data,prev.slice(offset+data.length)])
 }})
 return {target,finish:()=>new Blob(parts,{type:'video/mp4'})}
}
const encoders=new Map()
export function encoderFor(width){
 if(!encoders.has(width))encoders.set(width,probe(width))
 return encoders.get(width)
}
async function probe(width){
 if(!window.VideoEncoder?.isConfigSupported||!window.VideoFrame)return null
 const level=width===1920?'28':'1f'
 for(const profile of ['6400','4d40','42e0']){
  const cfg={codec:'avc1.'+profile+level,width,height:width*9/16,framerate:30,
   bitrate:width===1920?14500000:4700000,latencyMode:'realtime',avc:{format:'avc'}}
  try{if((await VideoEncoder.isConfigSupported(cfg)).supported)return cfg}catch{}
 }
 return null
}
export async function produce(world,audio,{width=1920,music=true,titles=true,short=false,progress,signal}){
 const length=short?shortDuration:duration
 const edits=short?walkEdit.slice(1).map(a=>a.start):cuts
 const source=short?sourceTime:t=>t
 const height=width*9/16,fps=30,frames=length*fps
 const cfg=await encoderFor(width)
 if(!cfg)throw Error('当前设备不支持所选清晰度的 H.264 编码。')
 const file=movieFile()
 const mux=new Muxer({target:file.target,video:{codec:'avc',width,height,frameRate:fps},audio:music?audio.aac:undefined,
  fastStart:{expectedVideoChunks:frames,expectedAudioChunks:music?audio.count:0}})
 if(music)audio.feed(mux)
 let failed,encoded=0
 const enc=new VideoEncoder({output:(chunk,meta)=>{
  try{mux.addVideoChunk(chunk,meta);encoded++}catch(e){failed=e}
 },error:e=>failed=e})
 const c=canvas(width,height),prev=canvas(width,height),src=world.renderer.domElement
 const stamp=authorMark(width)
 let prevTime=-1
 try{
  enc.configure(cfg)
  world.size(width,height)
  for(let n=0;n<frames;n++){
   if(signal.aborted)throw new DOMException('取消生成','AbortError')
   if(failed)throw failed
   const time=n/fps,t=source(time),cut=edits.findLast(k=>k<=time)
   const blend=cut?blendAt(source(cut)):0
   if(cut&&time-cut<blend){
    if(prevTime!==cut){
     prevTime=cut
     const last=source(cut-1/fps)
     world.render(last,poseAt(last))
     prev.drawImage(src,0,0)
    }
   }
   world.render(t,poseAt(t));c.drawImage(src,0,0)
   if(cut&&time-cut<blend){
    c.globalAlpha=1-smooth((time-cut+1/fps)/blend);c.drawImage(prev.canvas,0,0);c.globalAlpha=1
   }
   captions(c,t,titles,short)
   stamp(c)
   if(time<.56||time>length-1.15){
    c.fillStyle='rgba(9,21,32,'+(1-smooth(Math.min(time/.56,(length-time)/1.15)))+')';c.fillRect(0,0,width,height)
   }
   let timestamp=Math.round(n*1e6/fps)
   const frame=new VideoFrame(c.canvas,{timestamp,duration:Math.round((n+1)*1e6/fps)-timestamp})
   try{enc.encode(frame,{keyFrame:n%60===0})}finally{frame.close()}
   if(n%6===0||enc.encodeQueueSize>7){
    progress((n+1)/(frames+1))
    do{await new Promise(res=>setTimeout(res,0))}while(enc.encodeQueueSize>7&&!failed&&!signal.aborted)
   }
  }
  await enc.flush();if(failed)throw failed
  if(signal.aborted)throw new DOMException('取消生成','AbortError')
  if(encoded!==frames)throw Error('设备未能编码全部画面，请降低分辨率或下载成片。')
  mux.finalize();progress(1)
  return file.finish()
 }finally{
  if(enc.state!=='closed')enc.close()
  c.canvas.width=prev.canvas.width=1
 }
}
