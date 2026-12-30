// Reuse the two original Sound recordings for the full and first-person edits. Each range
// points to the source ambience (0–15 outdoor, 15–30 sheltered).
const {execFileSync} = require('node:child_process')
async function mix(short){
 const {duration,walkStops,endOf,shortDuration,walkTime}=await import('../src/tour.js')
 const ranges=[
  [12,15,0],[45,15,15],[81.5,8,19],[98.9,7.5,2.3],
  [111,6.5,8.4],[129.9,7,5.1],[144,7,.8]
 ]
 const steps=walkStops.filter(s=>s.slug!=='window')
 for(const s of steps){
  if(!ranges.some(([t,len])=>t<=s.start&&t+len>=endOf(s)))throw Error('未对齐的脚步声 '+s.name)
 }
 const length=short?shortDuration:duration
 const score=short?[
  '[0:a]asplit=2[first][return]',
  '[first]atrim=duration='+(length-56)+',afade=t=in:d=1.1[day]',
 ]:[
  '[0:a]afade=t=in:d=1.1,afade=t=out:st=58.3:d=1.7,asplit=3[first][middle][return]',
  '[first]atempo=0.9375,apad,atrim=duration=64[intro]',
  '[middle]atrim=start=6:duration='+(duration-116)+',asetpts=PTS-STARTPTS[bridge]',
  '[intro][bridge]acrossfade=d=4:c1=qsin:c2=qsin[day]',
 ]
 const graph=[
  ...score,
  '[day][return]acrossfade=d=4:c1=qsin:c2=qsin,afade=t=out:st='+(length-1.6)+':d=1.6,volume=1.41[score]',
  '[1:a]highpass=f=75,volume=10,asplit='+ranges.length+ranges.map((_,i)=>'[in'+i+']').join(''),
  ...ranges.map(([t,len,from],i)=>{
   const delay=Math.round((short?walkTime(t):t)*1000)
   return '[in'+i+']atrim=start='+from+':duration='+len+',asetpts=PTS-STARTPTS,afade=t=in:d=0.56,afade=t=out:st='+(len-.7)+':d=0.7,adelay='+delay+'|'+delay+',apad[step'+i+']'
  }),
  '[score]'+ranges.map((_,i)=>'[step'+i+']').join('')+'amix=inputs='+(ranges.length+1)+':duration=first:dropout_transition=0,volume='+(ranges.length+1)+',atrim=duration='+length+'[out]'
 ].join(';')
 execFileSync(process.env.FFMPEG || 'ffmpeg',['-y','-v','error','-i','assets/campus-theme.wav','-i','assets/campus-walk.wav',
  '-filter_complex',graph,'-map','[out]','-ar','48000','-ac','2','-c:a','aac','-b:a','192k','-f','adts',short?'assets/student.aac':'assets/theme.aac'])
}
mix(false).then(()=>mix(true)).catch(e=>{console.error(e);process.exitCode=1})
