// Reuse the same shot boundaries for previews, seeking, the web tour and MP4.
export const duration=120, outro=114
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
 {name:'学生公寓',start:67,at:69,anchor:[310,24,37],caption:'沿着树下的小路，走回那两栋熟悉的宿舍楼。',story:'教学区东北侧是学生生活区。穿过楼前的小径，能看见两栋楼间的拱廊。红砖外墙、白色挑檐和灰瓦屋顶延续了教学楼的样式。这里有男生宿舍和女生宿舍。',note:'2019 年校方供稿的公寓照片中，左边楼牌疑为“志洁楼”，右边疑为“行芳楼”。原图较小，住校生大会和宿舍演练报道也未列楼名。两处题字和男女生分配仍待核实。',a:[251,21,70,311,12.5,41,41],b:[253,13.5,49,310,12.7,39.5,41]},
 {name:'三味堂',start:73,at:74.3,anchor:[340,14,136],caption:'下课铃响，一楼、二楼的取餐窗口陆续热闹起来。',story:'食堂一、二楼都设有餐厅。学校实行错峰就餐，学生参与文明用餐劝导和餐具回收。门前的石球和小花园连接着两侧步道。',note:'“三味堂”沿用校友回忆。校方报道确认了食堂的用途和楼层，未找到清晰的外墙题名。',a:[363,12,188,340,6.8,146,42],b:[337,9.6,184,340,6,147,43]},
 {name:'武韵馆',start:79,at:80,anchor:[340,20,219],caption:'二楼的成人礼、台上的演讲，还有校园歌手的歌声。',story:'跨过食堂前的小路，就能看见大跨度弧形屋顶。武韵馆承办校园演出、演讲与典礼，高三成人礼和校园十佳歌手大赛都曾在这里举行。',a:[308,19,157,340,8,212,45],b:[347,10,161,340,8.6,206,44]},
 {name:'篮球场',start:85,at:85.8,anchor:[412,3,148],caption:'课间的篮球场，运球声一阵接一阵。',story:'田径场北侧和看台背后都分布着球场。来看看篮架下的运球练习。学校也举办过“濂中杯”校园篮球联赛。',a:[452,37,174,414,1,148,49],b:[441,27,162,413,2,148,48]},
 {name:'乒乓球场',start:92,at:92.6,anchor:[416,1,105],caption:'两支球拍，一颗白球。下一局，换谁上场？',story:'顺着林荫步道来到乒乓球台，台边留着红黑两支球拍。放低视角，可以看清球台中线、球网和球拍。',note:'根据校友回忆补入，球台位置和数量为场景示意。',a:[407,6.2,115,416,1,105,45],b:[411,4,114,416,1,106,43]},
 {name:'足球场',start:98,at:99.1,anchor:[484,.18,274],caption:'红色跑道围着绿茵场，同学们正绕着中圈带球。',story:'足球场位于环形跑道内侧，中线、禁区、球门和四角的角旗清晰可见。西侧看台的白色顶棚遮住中央主席台。',a:[587,90,393,484,2,274,50],b:[558,69,380,480,2,268,49]},
 {name:'集体跑操',start:106,at:110,anchor:[521,.18,253],caption:'一二、一二。听见口令，脚步就齐了。',story:'两支队伍沿红色跑道跑操，转弯时保持横排，进入直道后再同步向前。学府校区举办过跑操与活力操展示。',a:[550,28,232,521,2,276,43],b:[532,13.3,236,522,1.8,270,44]},
]
export const inserts=[
 {start:29.6,end:32.4,a:[158.5,3.1,178,164,3.91,160,40],b:[162.7,4.35,174.1,164.7,3.73,160,42]},
 {start:32.4,end:34.8,a:[165.87,1.94,122.22,165,1.89,112.3,34],b:[162.72,2.66,121.42,165,2.04,112.3,37]},
 {start:88,end:92,a:[424,4.3,153,412,1.7,146,38],b:[421,3.1,155,412.6,1.6,146,40]},
 {start:94.7,end:98,a:[413,2.1,113.3,416,.94,110,37],b:[415.2,1.62,113,416,.86,110,42]},
 {start:102,end:106,a:[513,14,289,483,2,274,42],b:[501,6.8,288,484,1.55,274,41]},
 {start:108.8,end:114,a:[531,4.9,247.8,523.5,1.55,265.8,40],b:[531,2.8,238.5,523.5,1.33,250.5,39]},
 {start:outro,end:duration,a:[155,46,263,166,23,103,45],b:[119,84,341,168,32,110,44]}
]
export const cuts=[...scenes.slice(1),...inserts].map(s=>s.start).sort((a,b)=>a-b)
export function indexAt(t){return scenes.findLastIndex(s=>s.start<=t)}
// Yaw relative to north. Head motion stays within a few centimetres, with
// the horizon stabilised so that walking remains comfortable on a large screen.
export const walkStops=scenes.filter(s=>s.walk)
export const endOf=s=>cuts.find(t=>t>s.start)??duration
export function blendAt(t){
 if(t===29.6||t===32.4)return .32
 if(inserts.some(a=>a.start===t&&a.start!==outro))return .22
 return scenes.find(a=>a.start===t)?.walk ? .32 : .42
}
function pedestrian(s,u,bob){
 const [x0,z0,x1,z1]=s.path,[a,p,b,q]=s.aim
 const blend=u*u*(3-2*u)
 const stride=Math.hypot(x1-x0,z1-z0)*u/.79
 const phase=Math.PI*stride
 const sway=bob ? .032*Math.sin(phase):0
 const yaw=a+(b-a)*blend+(bob ? .003*Math.sin(phase+.3):0)
 const pitch=p+(q-p)*blend+(bob ? .0014*Math.sin(2*phase):0)
 const x=x0+(x1-x0)*u+sway*Math.cos(yaw),z=z0+(z1-z0)*u+sway*Math.sin(yaw)
 const y=s.level+1.59+(bob ? .019*Math.sin(2*phase-.8):0)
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
