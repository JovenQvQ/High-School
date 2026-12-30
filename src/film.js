import {ArrayBufferTarget,Muxer} from 'mp4-muxer'
import {scenes,poseAt,indexAt,duration,cuts,blendAt,outro as finale} from './tour.js'
import {canvas} from './kit.js'
const clamp=t=>Math.min(1,Math.max(0,t))
const smooth=x=>{let t=clamp(x);return t*t*(3-2*t)}
const credits='3D 艺术还原    ·    地图数据 © OpenStreetMap contributors    ·    openstreetmap.org/copyright'
const font='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
function text(c,label,x,y,size,face=font,spacing=2,col='#fff',weight=500){
 c.font=weight+' '+size+'px '+face;c.fillStyle=col
 c.letterSpacing=spacing+'px';c.fillText(label,x,y);c.letterSpacing='0px'
}
export function captions(c,t){
 let i=indexAt(t),s=scenes[i],start=s.start,end=scenes[i+1]?.start||finale,outro=t>=finale
 if(outro)start=finale,end=duration
 const local=t-start
 // Leave the approach to the doorway unobstructed for the last few steps.
 if(s.walk)end=Math.min(end,start+4.9)
 let fade=smooth(local/.65)*smooth((end-t)/.59)
 c.save()
 c.scale(c.canvas.width/1920,c.canvas.height/1080)
 const shade=c.createLinearGradient(0,i===0?462:570,0,1080)
 shade.addColorStop(0,'rgba(4,21,36,0)');shade.addColorStop(1,'rgba(5,19,34,'+(outro ? .78 : .67)+')')
 if(s.walk)c.globalAlpha=smooth((end+.23-t)/.88)
 c.fillStyle=shade;c.fillRect(0,460,1920,620)
 c.globalAlpha=fade
 c.shadowColor='#09152877';c.shadowBlur=12;c.shadowOffsetY=3
 c.translate(0,18*(1-smooth(local/1.45)))
 if(outro){
  c.textAlign='center'
  text(c,'责立自我，任当天下',960,842,94,'LXBrush',7)
  text(c,'九江市濂溪区第一中学  ·  学府校区',960,916,31,font,7)
  text(c,credits,960,1033,18,font,1,'#e5e8eb',400)
 }else if(i===0){
  text(c,'江西  ·  九江     /     学府校区',120,746,32,font,4,'#fff2d7')
  text(c,'濂溪区第一中学',109,901,137,'LXBrush',4)
  text(c,'校史始于 1961 年     ·     2013 年迁入南山公园片区',122,988,32,font,3)
 }else{
  let n=String(i+1).padStart(2,'0')
  c.fillStyle='#ffce84';c.fillRect(114,829,57,3)
  text(c,n,191,840,32,'Georgia',3,'#ffe1aa')
  if(s.walk)text(c,'学生视角',260,840,25,font,2,'#fff4da')
  if(s.name==='学生公寓')text(c,'男生宿舍  ·  女生宿舍',260,840,25,font,2,'#fff4da')
  if(s.name==='三味堂')text(c,'学生食堂  ·  校友记忆',260,840,25,font,2,'#fff4da')
  if(s.name==='乒乓球场')text(c,'场地示意',260,840,25,font,2,'#fff4da')
  text(c,s.name,111,929,86,'LXBrush',4)
  text(c,s.caption,118,1000,35,font,2.5)
 }
 c.restore()
}
// The local master is AAC-LC at 48 kHz. Rewrap its ADTS frames without re-encoding.
export function soundtrack(){
 const bin=atob(document.querySelector('#track').textContent.trim()),data=Uint8Array.from(bin,s=>s.charCodeAt(0))
 const chunks=[]
 for(let offset=0;offset<data.length;){
  const length=((data[offset+3]&3)<<11)|(data[offset+4]<<3)|(data[offset+5]>>5)
  if(length<=7||offset+length>data.length)throw Error('配乐文件不完整')
  if(offset>0)chunks.push(data.subarray(offset+7,offset+length))
  offset+=length
 }
 function feed(mux){
  let us=0
  for(let i=0;i<chunks.length&&us<duration*1e6;i++){
   let to=Math.min(duration*1e6,Math.round((i+1)*1024e6/48000))
   mux.addAudioChunkRaw(chunks[i],'key',us,to-us,i?undefined:{decoderConfig:{codec:'mp4a.40.2',numberOfChannels:2,sampleRate:48000,description:new Uint8Array([0x11,0x90])}})
   us=to
  }
 }
 let aac={codec:'aac',numberOfChannels:2,sampleRate:48000}
 const mux=new Muxer({target:new ArrayBufferTarget(),audio:aac,fastStart:'in-memory'})
 feed(mux);mux.finalize()
 return {url:URL.createObjectURL(new Blob([mux.target.buffer],{type:'audio/mp4'})),feed,aac}
}
export async function produce(world,audio,{width=1920,music=true,titles=true,progress,signal}){
 if(!window.VideoEncoder)throw Error('此浏览器无法编码 MP4。请用最新版 Chrome 打开本地网页。')
 const height=width*9/16,fps=30,frames=duration*fps
 const cfg={codec:'avc1.640028',width,height,framerate:fps,bitrate:width===1920?14500000:7500000,latencyMode:'realtime',avc:{format:'avc'}}
 if(!(await VideoEncoder.isConfigSupported(cfg)).supported)throw Error('当前设备不支持此分辨率的 H.264 编码，请切换到 Chrome 或 720p。')
 const mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width,height,frameRate:fps},audio:music?audio.aac:undefined,fastStart:'in-memory'})
 if(music)audio.feed(mux)
 let failed
 const enc=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:e=>failed=e})
 enc.configure(cfg)
 world.size(width,height)
 const c=canvas(width,height),prev=canvas(width,height),src=world.renderer.domElement
 let prevTime=-1

 try{
  for(let n=0;n<frames;n++){
   if(signal.aborted)throw new DOMException('取消生成','AbortError')
   if(failed)throw failed
   const t=n/fps,cut=cuts.findLast(k=>k<=t),blend=blendAt(cut)
   if(cut&&t-cut<blend){
    if(prevTime!==cut){
     prevTime=cut
     world.render(cut-1/fps,poseAt(cut-1/fps))
     prev.drawImage(src,0,0)
    }
   }
   world.render(t,poseAt(t));c.drawImage(src,0,0)
   if(cut&&t-cut<blend){
    c.globalAlpha=1-smooth((t-cut)/blend);c.drawImage(prev.canvas,0,0);c.globalAlpha=1
   }
   if(titles)captions(c,t)
   else if(t>=finale+.45){
    c.save();c.scale(width/1920,height/1080);c.textAlign='center';c.shadowColor='black';c.shadowBlur=4;text(c,credits,960,1048,20);c.restore()
   }
   if(t<.56||t>duration-1.15){
    c.fillStyle='rgba(9,21,32,'+(1-smooth(Math.min(t/.56,(duration-t)/1.15)))+')';c.fillRect(0,0,width,height)
   }
   let timestamp=Math.round(n*1e6/fps)
   const frame=new VideoFrame(c.canvas,{timestamp,duration:Math.round((n+1)*1e6/fps)-timestamp})
   enc.encode(frame,{keyFrame:n%60===0});frame.close()
   if(n%6===0||enc.encodeQueueSize>7){
    progress((n+1)/frames)
    do{await new Promise(res=>setTimeout(res,0))}while(enc.encodeQueueSize>7&&!failed&&!signal.aborted)
   }
  }
  await enc.flush();if(failed)throw failed
  mux.finalize();progress(1)
  return new Blob([mux.target.buffer],{type:'video/mp4'})
 }finally{if(enc.state!=='closed')enc.close()}
}
