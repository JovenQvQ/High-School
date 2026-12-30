// Recreate the 2-minute AAC master from the two original Sound recordings.
// With the checked-in master, neither playback nor bundling requires FFmpeg.
const {execFileSync} = require('node:child_process')
const graph=[
  '[0:a]afade=t=in:d=1.1,afade=t=out:st=58.3:d=1.7,asplit=2[_walk][return]',
  '[_walk]atempo=0.9375,apad,atrim=duration=64[intro]',
  '[intro][return]acrossfade=d=4:c1=qsin:c2=qsin,volume=1.41[score]',
  '[1:a]highpass=f=75,volume=10,asplit=2[outdoor][indoors]',
  '[outdoor]atrim=start=0:end=15,asetpts=PTS-STARTPTS,afade=t=in:d=0.66,afade=t=out:st=14.3:d=0.7,adelay=12000|12000,apad[a]',
  '[indoors]atrim=start=15:end=30,asetpts=PTS-STARTPTS,afade=t=in:d=0.56,afade=t=out:st=14.3:d=0.7,adelay=45000|45000,apad[b]',
  '[score][a][b]amix=inputs=3:duration=first:dropout_transition=0,volume=3,atrim=duration=120[out]'
].join(';')
execFileSync(process.env.FFMPEG || 'ffmpeg',['-y','-v','error','-i','assets/campus-theme.wav','-i','assets/campus-walk.wav',
  '-filter_complex',graph,'-map','[out]','-ar','48000','-ac','2','-c:a','aac','-b:a','192k','-f','adts','assets/theme.aac'])
