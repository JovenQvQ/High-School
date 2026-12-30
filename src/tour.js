// Reuse the same shot boundaries for previews, seeking, the web tour and MP4.
import {bridgeX,pairs} from './residences.js'
export const duration=165, outro=159
export const scenes=[
 {name:'校园全景',start:0,at:1,anchor:null,caption:'九江的风，吹过记忆里的红砖白檐。',story:'2013 年 9 月，三校合并，迁入南山公园片区。走进学府校区，广场两侧是教学楼，继续向东能看到生活区和运动场。',a:[241,69,321,161,23,112,43],b:[186,48,283,164,16,99,44]},
 {name:'学校正门',start:7,at:8.6,anchor:[165,4,212],caption:'学府路九十九号，还是那一行熟悉的金字。',story:'从学府路走向校门，两侧的门房、拱廊和中间的校名石墙围合出入口。面向弘毅楼，左边是初中部，右边是高中部。',a:[152,5.3,260,165,5,211,39],b:[165,6.25,248,165,4.55,209,43]},
 {name:'走进校门',start:12,at:15.6,walk:true,caption:'从校名石墙左边走进去，弘毅楼就在前方。',story:'从学府路跨进校园，右手边是镌着校名的石墙，左手边是门房和伸缩门。沿着入校通道抬头，能看见弘毅楼。',path:[142,219,142,206.8],aim:[.37,.07,.16,.08],level:.16,lens:60},
 {name:'树荫小径',start:20,at:23.1,walk:true,caption:'沿着树荫往前走，花坛和旗杆渐渐近了。',story:'走在广场西边的石板路上，右侧是圆形花坛与广场，左侧的常绿乔木沿步道排列。抬头能望见旗杆与弘毅楼。',path:[151.6,181,151.8,170.7],aim:[.68,.055,.19,.115],level:.16,lens:57},
 {name:'弘毅广场',monument:true,start:27,at:29,anchor:[165,6.1,160],caption:'从池边的八字校训，走到花坛和弘毅石。',story:'广场沿校门和弘毅楼之间的中轴线展开。从校门向北，先看见池边的两段校训“责立自我，任当天下”，池后是圆形花坛环绕的白色雕像。再往前，草坪上的黄褐色景石刻着“弘毅”二字，石后是白石栏杆围起的升旗台。读书月的主题晨会、升旗和朗诵，都曾在这里举行。',a:[161.84,5.86,202,164.62,1.85,182,38],b:[163.66,3.56,198.3,165,1.43,182,41.7]},
 {name:'弘毅楼',start:34.8,at:36,anchor:[165,40,45],caption:'抬头望向十楼，那里是学校的学术报告厅。',story:'高大的浅色立柱托起门廊，深色窗格一直延伸到白色挑檐。楼内设有录播室和十楼学术报告厅。',a:[151,12,129,167,17,55,43],b:[144,25,114,165,20,52,45]},
 {name:'初中部',dept:0,start:39.25,at:41,anchor:[83,25,145],caption:'进校门向左，依次是至真楼、至善楼、至美楼。',story:'沿西侧连廊从南往北，经过至真楼、至善楼、至美楼。米色立柱托起一排浅拱，连廊里的窗格对着广场。各年级使用的教室会随学年调整。',a:[185,31,170,109,13,127,50],b:[188,24,122,108,13,127,46]},
 {name:'教学连廊',start:45,at:48,walk:true,caption:'沿着至真楼前的长廊走，阳光从拱门间落下来。',story:'从至真楼向至善楼走，浅黄色圆柱撑起二层连廊。近看可以找到柱脚的深色石材和砖墙边的白色拱线。穿过柱间的开口，就能进到两楼之间的庭院。',path:[120.55,159.5,120.55,147.4],aim:[.17,.12,-.43,.07],level:.19,lens:65},
 {name:'楼间庭院',start:53,at:55.7,walk:true,caption:'转进两栋楼之间，树池旁就是通往教室的小路。',story:'至真楼和至善楼之间是开敞的庭院。沿着分格石板路往里走，两侧的长廊、花池和教室窗户逐渐展开。',path:[118.6,146,108.1,146],aim:[-1.38,.1,-1.19,.13],level:.16,lens:61},
 {name:'高中部',dept:1,start:60,at:61.5,anchor:[243,26,143],caption:'进校门向右，依次是启智楼、明智楼、睿智楼。',story:'东侧三栋教学楼沿广场排列。从校门走来，先能看见电子屏附近的启智楼，中间是明智楼，北面是睿智楼。启智楼三楼曾设有日语教室。',a:[144,31,169,221,13,128,49],b:[140,24,130,221,13,126,46]},
 {name:'睿智楼窗边',slug:'window',start:67,at:69.5,walk:true,caption:'课间望向窗外，树梢后面露出了行芳楼。',story:'从睿智楼方向望向生活区，近处是行芳楼，远处是志洁楼。白色转角墙上竖着楼名，阳台上还晾着衣服。',note:'视线参考校友照片，拍摄楼层和窗口位置为估算。',path:[284.6,79.17,286.45,79.17],aim:[.72,.019,.834,-.072],level:11.7,lens:43},
 {name:'学生公寓',slug:'dorm',dorm:true,start:72,at:73.8,anchor:[345,26,42],caption:'两排红砖楼，两条连廊，四栋熟悉的学生公寓。',story:'从睿智楼望去，靠教学区的一组是志洁楼、行芳楼。再往东是宁静楼、致远楼。按校友回忆，前一组住女生，后一组住男生。每组两栋楼之间都有一条带拱门的连廊。点楼名可以近看转角处的竖排楼牌。',note:'楼名与住宿分配按校友回忆标注。近照能读到“芳楼”，左上方的字被树遮住。楼栋排列参考近照和航拍，位置为示意，住宿安排可能随学年变化。',a:[245,84,162,380,8,37,42],b:[262,78,170,380,9,38,42]},
 {name:'公寓拱廊',slug:'arcade',start:81.5,at:84,walk:true,caption:'踏上三级石阶，从志洁楼和行芳楼之间穿过去。',story:'走上石阶，穿过五个拱门中间的那一扇。两侧是通向宿舍的门廊，前方的树荫小路通往另一组公寓。',path:[303.3,39.5,315.9,39.5],aim:[1.48,.12,1.72,.026],level:.01,steps:true,lens:65},
 {name:'三味堂',start:89.5,at:91.3,anchor:[340,14,136],caption:'下课铃响，一楼、二楼的取餐窗口陆续热闹起来。',story:'食堂一、二楼都设有餐厅。学校实行错峰就餐，学生参与文明用餐劝导和餐具回收。出了食堂，沿石球旁的步道往南走，穿过文化广场就到了武韵馆。',note:'“三味堂”沿用校友回忆。校方报道确认了食堂的用途和楼层，未找到清晰的外墙题名。',a:[363,12,188,340,6.8,146,42],b:[337,9.6,184,340,6,147,43]},
 {name:'文化广场',slug:'culture',memory:true,detail:'草坪上的足球',start:93.8,at:95,anchor:[340,4.2,167.55],caption:'三味堂和武韵馆之间，草坪上有一群追球的孩子。',story:'从三味堂出来，武韵馆前有一小块画着白线的草坪。跑动的铜像围着一座球形雕塑。点一下中间的球，看看谁坐在石座上。',note:'按校友照片与回忆重建。草坪尺寸、铜像数量和相对位置为示意。',a:[336.48,2.33,157.72,340,2.09,167.77,44],b:[338.21,1.56,159.9,340,2.01,167.49,46]},
 {name:'草坪边上',slug:'lawn',start:98.9,at:102,walk:true,caption:'绕过石座上的足球，抬头就能看见武韵馆。',story:'三味堂门前的草坪上，白线弯过石座，几个追球的孩子定格在半路。从铜像之间穿过，就是武韵馆前的小路。',path:[337.55,161.8,337.55,173.15],aim:[2.58,-.04,3.1,.14],level:.084,lens:64},
 {name:'武韵馆',slug:'wuyun',start:106.4,at:108.5,anchor:[340,20,219],caption:'二楼的成人礼、台上的演讲，还有校园歌手的歌声。',story:'站在草坪上，能看见白色弧形雨篷上的金色馆名和两侧的运动浮雕。武韵馆承办校园演出、演讲与典礼，高三成人礼和校园十佳歌手大赛都曾在这里举行。',a:[312,20,157,340,8,212,45],b:[344,9.8,165,340,8.6,206,44]},
 {name:'竹林小路',slug:'bamboo',start:111,at:114,walk:true,caption:'沿着弯弯的石板路，走到木亭前。',story:'从篮球场往宿舍走，浅色小路在草地边拐了个弯。沿着一对一对的方石板向前，竹林边的小亭就在眼前。',path:[409.6,109,404,101.05],bend:[404,106.3],aim:[-.68,-.105,-.03,.035],level:.065,lens:61},
 {name:'林间木亭',slug:'pavilion',detail:'空中看位置',view:[466,41,160,411,3.2,108,43],start:117.5,at:119,anchor:[404,4.7,96.6],caption:'踩着草地上的石板，去竹林边的木亭坐一会儿。',story:'宿舍与篮球场之间有一片绿地，浅色小路绕过草坪。沿石板路往三味堂方向走，就能看见四柱木亭。两级石阶上是深色木梁和带弧形靠背的长凳，亭后围着一片竹林。',note:'亭子的外形参考校友照片，位置参考校友标注的航拍画面，按比例估算。',a:[412,2.52,107.2,404,1.65,96.6,37],b:[408,1.72,105.6,404,1.79,96.6,40]},
 {name:'篮球场',slug:'basketball',detail:'看台后的小球场',alternate:['北侧篮球场',[425,5.6,156,412,1.66,146,42]],start:121,at:122.2,anchor:[412,3,148],caption:'从北边的大球场，到看台后的小球场。',story:'田径场北边是一排红色篮球场。足球场西侧看台背后，另有一小片篮球场，紧挨乒乓球台。学校举办过“濂中杯”校园篮球联赛。',a:[557,79,341,402,4,254,37],b:[544,74,331,408,3,243,39]},
 {name:'乒乓球场',slug:'pingpong',detail:'近看球台',start:125.4,at:126.6,anchor:[400,1.2,240],caption:'看台背后，球拍和白球还在等下一局。',story:'绕到足球场西侧看台背后，北边是两排乒乓球台，南边紧挨着小篮球场。走近球台，就能看到球网、红黑两支球拍和一颗白球。',note:'看台背后的球场分布参考卫星图和校友回忆，球台、篮架数量及间距为示意。',a:[391,15,218,404,2,252,48],b:[395,12,220.5,403,1.35,248,46]},
 {name:'球台之间',slug:'tables',start:129.9,at:133.5,walk:true,caption:'沿看台背后走，两排球台之间还空着一条小道。',story:'穿过蓝色球台之间的空隙，低头看看球网旁的球拍。再往前走，紧挨着的就是小篮球场。',path:[406,233.5,406,244.1],aim:[3.39,-.15,4.05,-.22],level:.054,lens:64},
 {name:'足球场',start:136.9,at:138,anchor:[484,.18,274],caption:'红色跑道围着绿茵场，同学们正绕着中圈带球。',story:'足球场位于环形跑道内侧，中线、禁区、球门和四角的角旗清晰可见。西侧看台的白色顶棚遮住中央主席台。',a:[587,90,393,484,2,274,50],b:[558,69,380,480,2,268,49]},
 {name:'跑道内侧',slug:'track',start:144,at:147.5,walk:true,caption:'跟着前面的队伍慢跑，左手边就是足球场。',story:'从东侧直道向北，左边是绿茵场，右边是跑操的队伍。沿着跑道内沿慢跑，抬头能看见前方的弯道。',path:[520.97,299,520.97,280],aim:[-.48,.01,.27,-.033],level:.08,lens:66,jog:true},
 {name:'集体跑操',start:151,at:155,anchor:[521,.18,253],caption:'一二、一二。听见口令，脚步就齐了。',story:'两支队伍沿红色跑道跑操，转弯时保持横排，进入直道后再同步向前。学府校区举办过跑操与活力操展示。',a:[550,28,232,521,2,276,43],b:[532,13.3,236,522,1.8,270,44]},
]
export const inserts=[
 {start:29.6,end:32.4,a:[158.5,3.1,178,164,3.91,160,40],b:[162.7,4.35,174.1,164.7,3.73,160,42]},
 {start:32.4,end:34.8,a:[165.87,1.94,122.22,165,1.89,112.3,34],b:[162.72,2.66,121.42,165,2.04,112.3,37]},
 {start:74.5,end:77.5,pair:0,a:[261,20,80,307,13.25,42,42],b:[264,15,74,307,13.6,42,43]},
 {start:77.5,end:81.5,pair:1,a:[381,31,96,391,13,52,44],b:[378,20,88,391,13.8,53,43]},
 {start:96.5,end:98.9,a:[338.26,1.2,163.41,340.08,.755,166.2,33],b:[338.89,1.072,163.49,340.06,.746,166.26,33]},
 {start:123.4,end:125.4,a:[393,4.56,278,405,1.39,265.6,39],b:[395,3.31,275,405,1.45,265.5,40]},
 {start:127.7,end:129.9,a:[404.35,1.72,247.8,403,.89,244,39],b:[403.69,1.52,247.48,403,.875,244,41]},
 {start:140,end:144,a:[513,14,289,483,2,274,42],b:[501,6.8,288,484,1.55,274,41]},
 {start:153.8,end:159,a:[531,4.9,247.8,523.5,1.55,265.8,40],b:[531,2.8,238.5,523.5,1.33,250.5,39]},
 {start:outro,end:duration,a:[155,46,263,166,23,103,45],b:[119,84,341,168,32,110,44]}
]
export const cuts=[...scenes.slice(1),...inserts].map(s=>s.start).sort((a,b)=>a-b)
export function indexAt(t){return scenes.findLastIndex(s=>s.start<=t)}
// Yaw relative to north. Head motion stays within a few centimetres, with
// the horizon stabilised so that walking remains comfortable on a large screen.
export const walkStops=scenes.filter(s=>s.walk)
export const endOf=s=>cuts.find(t=>t>s.start)??duration
// The short edit reuses the same poses, animations and lighting as the
// full film. Round to the nearest millisecond at shot boundaries.
export const walkEdit=[]
let cursor=0
for(const s of walkStops){
 walkEdit.push({start:cursor,source:s.start})
 cursor=Math.round((cursor+endOf(s)-s.start)*1000)/1000
}
export const walkDuration=cursor, shortDuration=walkDuration+(duration-outro)
walkEdit.push({start:walkDuration,source:outro})
export const walkTime=t=>{
 const shot=walkEdit.findLast(a=>t>=a.source)
 return shot?shot.start+(t-shot.source):0
}
export const sourceTime=t=>{
 const shot=walkEdit.findLast(a=>t>=a.start)
 return shot.source+(t-shot.start)
}
export function blendAt(t){
 if(t===29.6||t===32.4)return .32
 if(inserts.some(a=>a.start===t&&a.start!==outro))return .22
 return scenes.find(a=>a.start===t)?.walk ? .32 : .42
}
function pedestrian(s,u,bob){
 const [x0,z0,x1,z1]=s.path,[a,p,b,q]=s.aim
 const blend=u*u*(3-2*u)
 const stride=Math.hypot(x1-x0,z1-z0)*u/(s.jog ? .98:.79)
 const phase=Math.PI*stride
 const sway=bob ? .032*Math.sin(phase):0
 const yaw=a+(b-a)*blend+(bob ? .003*Math.sin(phase+.3):0)
 const pitch=p+(q-p)*blend+(bob ? .0014*Math.sin(2*phase):0)
 const curve=(a,b,i)=>a+(b-a)*u+(s.bend?u*(1-u)*(2*s.bend[i]-a-b):0)
 const x=curve(x0,x1,0)+sway*Math.cos(yaw),z=curve(z0,z1,1)+sway*Math.sin(yaw)
 // Ease over both sets of stone steps without a one-frame jump in eye height.
 const edge=Math.min(1,Math.max(0,(5.09-Math.abs(x-bridgeX(pairs[0].x)))/1.35))
 const climb=s.steps ? .38*edge*edge*(3-2*edge):0
 const y=s.level+climb+1.59+(bob ? (s.jog ? .028:.019)*Math.sin(2*phase-.8):0)
 return [x,y,z,x+12*Math.sin(yaw),y+12*Math.tan(pitch),z-12*Math.cos(yaw),s.lens]
}
export function poseAt(t,bob=true){
 const i=indexAt(t),stage=scenes[i]
 const s=inserts.find(a=>a.start<=t&&a.end>=t&&a.start>=stage.start&&t<(a.end===duration?Infinity:a.end))||stage
 const end=s.end||endOf(s)
 const u=(t-s.start)/(end-s.start)
 if(s.walk)return pedestrian(s,u,bob)
 const smooth=u*.63+u*u*(3-2*u)*.37
 return s.a.map((a,j)=>a+(s.b[j]-a)*smooth)
}
