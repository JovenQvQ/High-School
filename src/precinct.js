import {cultureCourt} from './culture.js'
import {pavilion} from './pavilion.js'
import * as T from 'three'
import {canvas,map,pi,tau,rng,geo} from './kit.js'

// All grass, asphalt and road markings share one surface. No road can compete
// with the depth of the track, and intersections do not consist of stacked quads.
export function sitePlan(k,resolution){
 const {slab}=k, c=canvas(resolution,resolution*.75),random=rng(174)
 const x0=-192,z0=-128
 c.scale(resolution/1024,resolution/1024);c.translate(-x0,-z0)
 function line(points,w,col){
  c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath()
  for(const p of points)c.lineTo(...p)
  c.stroke()
 }
 const rect=(x,z,w,d,col)=>{c.fillStyle=col;c.fillRect(x-w/2,z-d/2,w,d)}
 rect(320,256,1024,768,'#7ca05d')
 c.beginPath()
 for(const p of [[3,0],[455,0],[585,296],[460,400],[390,330],[218,254],[4,233]])c.lineTo(...p)
 c.closePath();c.fillStyle='#98b95e';c.fill()
 for(let i=0;i<24000;i++){
  let x=random()*765-60,z=random()*595-80,r=random()*4
  c.fillStyle=random()>.45?'#eaf3860d':'#305e360e'
  c.beginPath();c.ellipse(x,z,r,r*.65,0,0,tau);c.fill()
 }
 const south=[[-250,251],[85,254],[133,257],[170,264],[239,286],[301,305],[373,339],[414,368],[484,440],[768,736]]
 const lines=[south,[[-14,-260],[-13,695]]]
 for(const width of [32,27])for(const pts of lines)line(pts,width,width>27?'#c5c4b8':'#717d81')
 for(const pts of lines){
  line(pts,.43,'#eac375')
  for(const off of [-12.3,-5.9,5.9,12.3]){
   const strip=pts.map(([x,z],i)=>{
    const a=pts[Math.max(i-1,0)],b=pts[Math.min(i+1,pts.length-1)],ang=Math.atan2(b[1]-a[1],b[0]-a[0])
    return [x-off*Math.sin(ang),z+off*Math.cos(ang)]
   })
   if(Math.abs(off)<8)c.setLineDash([4.2,5.8])
   line(strip,.24,'#f6f2db');c.setLineDash([])
  }
 }
 line([[144,234],[198,234],[198,259],[144,249],[144,234]],12,'#d2cfc0')
 for(let j=0;j<12;j++)rect(214-.61*j,264+j*1.88,5,.84,'#eae6d4')
 const paths=[
  [[12,6],[469,6],[469,68],[458,76],[297,76]],
  [[11,6],[16,196],[24,202],[125,202],[131,197]],
  [[27,74],[27,183],[32,187],[102,187]],
  [[16,72],[131,72]],[[84,6],[84,72]],
  [[131,71],[131,201]],[[199,71],[199,201]],
  [[199,72],[299,72],[299,196],[289,202],[205,202],[199,197]],
  [[228,184],[294,184]],[[16,34],[80,34]],
  [[297,6],[297,77]],[[297,77],[378,77],[378,174]],[[299,173],[309,173],[317,178],[363,178],[378,173],[416,177],[416,210],[412,215],[383,215]],
  [[297,200],[297,254],[302,262],[377,262],[381,256],[381,180]],
  [[380,211],[380,312],[399,316],[415,316],[418,311]],
  [[398,211],[418,211],[418,310]],
  [[385,7],[385,77]],[[378,40],[297,40]],[[461,40],[385,40]],
  [[450,124],[517,124],[530,136],[536,206]],
  [[383,175],[470,175],[504,175],[534,189]],
  [[417,209],[432,209]],[[416,316],[431,316]],
  [[456,123],[459,110]]
 ]
 for(const w of [7,5.65])for(const points of paths)line(points,w,w>6?'#e3d9bf':'#858b8a')
 // Residence paths connect up to the main walk and meander by the trees.
 for(let s of [-1,1]){
  const side=s<0?21:58
  for(let w of [3.1,2.46]){
   c.beginPath();c.moveTo(296,40);c.bezierCurveTo(275,40+s*3,295,side,279,side)
   c.bezierCurveTo(265,side,271,40+s*7,248,40)
   c.lineWidth=w;c.strokeStyle=w>3?'#f0e8d1':'#cfbf9d';c.stroke()
  }
  rect(302.4,side,3.8,22,'#d6ccad')
  rect(302.4,side+s*10,6.4,3.8,'#d6ccad')
  for(let z of [89,127,165]){rect(165+s*89,z+10.5,79,5,'#dbd0bc')}
  for(let z of [108,146])rect(165+s*91,z,81,4,'#ded9c7')
  rect(165+s*87,181,72,6,'#ded9c7')
 }
 // Paths from the library axis to the dining hall, gymnasium and residences.
 rect(340,156.5,68,33,'#e3dac5');rect(340,189.8,65,19.4,'#e2d8c7')
 rect(340,192,79,7,'#d8cbb8')
 rect(340,255,62,7,'#d1c8b6')
 // The central path connects the two residential arcades.
 for(let x of [303,385])for(let z of [21,58])rect(x,z,5,5.6,'#e2d6bf')
 rect(379,39.5,154,5.8,'#d8cdb7')
 for(let x of [317,349,383,399,431,457])rect(x,39.5,4,17,'#e4d8bf')
 for(let x of [340,424])rect(x,67.7,74,5,'#d8cdb7')
 for(let x of [311,369])rect(x,129,6,55,'#dfd3bf')
 for(let x of [341,428])for(let z of [31,49])rect(x,z,67,5,'#e4d8bf')
 for(let z of [108,146,180])for(let i=0;i<6;i++)rect(296.5+i,z,.55,4,'#e9e3cd')
 for(let x of [307,340,373])for(let i=0;i<6;i++)rect(x,(x===340?175.6:170.6)+i,4,.56,'#e9e5d4')
 for(let i=0;i<15;i++)rect(75+i,72,.46,4.8,'#e6e3cb')
 // The garden between the residences and courts has two paths around a lawn.
 c.beginPath();c.ellipse(458,108,11.8,10.7,.36,0,tau);c.fillStyle='#ddcfb6';c.fill()
 for(const w of [2.37,1.92]){
  c.lineWidth=w;c.strokeStyle=w>2?'#c2b99d':'#f4ead1'
  c.beginPath();c.moveTo(378,107);c.quadraticCurveTo(389,109,396,108)
  c.bezierCurveTo(407,116,416,119,428,118);c.quadraticCurveTo(436,117,445,111)
  c.lineTo(456,108);c.stroke()
  c.beginPath();c.moveTo(396,108);c.quadraticCurveTo(407,107,416,103)
  c.bezierCurveTo(430,97,437,102,445,111);c.stroke()
  c.beginPath();c.moveTo(425,118);c.quadraticCurveTo(432,121,433,135);c.stroke()
  c.beginPath();c.moveTo(445,111);c.bezierCurveTo(456,107,439,91,451,76);c.stroke()
 }
 rect(400,266,33,89,'#96b4a1')
 const sprinkles=canvas(256,256),pix=sprinkles.createImageData(256,256)
 for(let i=0;i<pix.data.length;i+=4){
  const v=random()<.49?255:0;pix.data.set([v,v,v,random()*15],i)
 }
 sprinkles.putImageData(pix,0,0);c.resetTransform();c.fillStyle=c.createPattern(sprinkles.canvas,'repeat');c.fillRect(0,0,c.canvas.width,c.canvas.height)
 const ground=new T.MeshLambertMaterial({map:map(c)})
 slab(320,0,256,1024,768,ground)
}
export function landscape(k,tree,bush,paving){
 const {box,slab,orb,cyl,ao,put,face,sign}=k,random=rng(77)
 const rail=0x466862,stone=0xbdb5a6,ivory=0xf5eedc
 // Richer detailing near paths at pedestrian eye height.
 function garden(x,z,w,d){
  box(x,.22,z,w,.42,d,stone)
  box(x,.49,z,w-.56,.22,d-.59,0x87b754)
  for(let i=0;i<2;i++)for(let j of [-1,1]){
   box(x+(i?j*(w/2-.48):0),.8,z+(i?0:j*(d/2-.53)),i?.65:w-.95,.55,i?d-.6:.75,0x639a38)
  }
  for(let i=0;i<16;i++)bush(x+(random()-.5)*(w-2),z+(random()-.5)*(d-2),.73,.6+random()*.42,.81)
 }
 const seed=new T.IcosahedronGeometry(.16,0)
 function flowerWall(x,z,w){
  for(let j=0;j<Math.ceil(w*5);j++)put(seed,j%3?0xf3ad21:0xf45842,x+w*(random()-.5),1.12+.1*random(),z+random()*.5,1,.92,1)
 }
 // Granite courts between the teaching wings. Three planted pockets per
 // court leave the centre line and both covered return walks unobstructed.
 const courtPaving=paving(12,3), forecourt=paving(11,3),footpath=paving(1,18)
 const roadGrain=k.noiseTex(512,25)
 const bitumen=map(roadGrain)
 bitumen.wrapT=T.RepeatWrapping;bitumen.repeat.y=18
 const asphalt=new T.MeshLambertMaterial({map:bitumen})
 function island(x,z,w,d,h,tint){
  box(x,.286,z,w,.302,d,0x918c80)
  box(x,.456,z,w+.09,.105,d+.09,0xd1cabb)
  box(x,.51,z,w-.43,.06,d-.43,0x748643)
  tree(x,z,h,0,tint)
  for(let i=0;i<12;i++){
   const a=tau*i/12
   bush(x+(w*.5-.8)*Math.cos(a),z+(d*.5-.8)*Math.sin(a),.72,.66+random()*.24,.63,i%4?0x668438:0x97a749)
  }
 }
 // The darker stone bands repeat the spacing of the arcade columns.
 const band=(x,z,w,d,y=.16,color=0x776f68)=>box(x,y,z,w,.014,d,color,0,undefined,false)
 const graphite=0x4e5959
 for(const side of [-1,1]){
  const X=x=>side===-1?x:330-x
  for(const z of [108,146]){
   slab(X(73.75),.148,z,87.5,20.48,courtPaving,0xe0ded4)
   for(let u of [-1,1])band(X(78.1),z+2.66*u,78.8,.22,.16,0x958f83)
   for(let j=0;j<10;j++)band(X(39.32+8.08*j),z+1.02,.198,15.61,.166,0x999389)
   // Planted quadrangles are deliberately staggered like those in the aerial view.
   const shift=(side===1?6:0)+(z===108?5:0)
   island(X(50+shift),z+5.38,6.35,4.31,7.4,0x60953a)
   island(X(68+shift),z-4.58,7.73,3.41,6.27,0x749744)
   island(X(91+shift),z+5.18,6.18,4.58,7.81,0x427e3e)
   // Continuous, low foundation planting under the north-facing windows.
   for(const [mid,width] of [[55,29],[82,20],[104,21]]){
    const x=X(mid)
    box(x,.247,z+8.37,width,.355,1.61,0xb3a697)
    box(x,.46,z+8.37,width-.24,.22,1.36,0x6e8f43)
    for(let l=-width/2+.88;l<width/2-.42;l+=1.35){
     const col=random()>.72?0x8e733a:random()>.46?0x79933d:0x50783e
     bush(X(mid+l),z+8.21,.92,.78+random()*.34,.71,col)
    }
   }
   // Small stone seats tucked into recesses, outside the through route.
   for(let u of [46,86,108]){
    const x=X(u), zz=z-4.34
    for(let i of [-1,1])box(x+i*1.11,.37,zz,.24,.43,.51,0x989387)
    box(x,.603,zz,3.07,.14,.58,0xd0c7b5)
    ao(x,zz,5.32,1.73,.182)
   }
   // Drain covers along the outer edge, with the slats above the paving.
   for(let u of [48,77,105]){
    const x=X(u)
    box(x,.161,z+6.9,.78,.02,.36,graphite)
    for(let l=-3;l<=3;l++)box(x+l*.094,.179,z+6.9,.044,.013,.3,0x8e9288)
   }
  }
  // A forecourt at the southern end, between the outer walk and the corner pavilion.
  slab(X(67.2),.143,187.2,66.6,20.58,forecourt,0xe1dfd5)
  for(let x of [41,94])island(X(x),185,7.63,6.84,8.1,0x689735)
  for(let x of [56,70,84]){
   box(X(x),.226,184,2.64,.18,2.64,0xb4ab9c)
   box(X(x),.333,184,2.25,.073,2.25,0x778e41)
   tree(X(x),184,4.62+random(),2)
  }
  // The side drives run from the Hongyi forecourt to the south gate.
  slab(X(130.8),.035,136.5,6.4,133,asphalt,0x8a8d8a)
  slab(X(125.2),.118,137.32,4.8,132.42,footpath,0xe5e2d8)
  for(let z of [89,108,127,146,165,184]){
   for(let offset of [-3.15,3.15])band(X(125.2),z+offset,4.72,.29,.134,0x77756e)
   box(X(133.45),.055,z+4.19,.45,.043,.76,graphite)
   for(let i=-3;i<=3;i++)box(X(133.45),.086,z+4.19+i*.09,.4,.023,.035,0x99978d)
  }
  for(let x of [127.47,134.1])box(X(x),.075,136.5,.22,.163,131.81,0xb2ab9f)
  // Rounded shrubs at the two ends of the arcade, clear of its piers.
  for(let z of [75,189])for(let u of [123.88,125.43]){
   bush(X(u),z,1.1,1.13,1.24,0x518541)
   bush(X(u),z+1.45,.95,.71,.84,0x868937)
  }
  for(let z of [128,160]){
   // Shallow granite risers at the entrances through the central hedges.
   for(let j=0;j<3;j++)box(X(139.63+.376*j),.181+j*.031,z,.385,.057,5.83,0xb5aba0)
   const bx=X(140.17),bz=z+6
   box(bx,.64,bz,.77,.96,2.17,0x535e5c)
   box(bx,1.15,bz,.87,.11,2.25,0xa09e92)
   for(let j=0;j<4;j++){
    box(bx,.514,bz-.81+j*.54,.801,.553,.476,[0x316989,0x396d54,0x9c483b,0x6d787a][j])
    box(bx,.929,bz-.81+j*.54,.813,.187,.398,0x293c3c)
   }
  }
 }
 // Flower beds on the south side of the dining hall, open sightline to the stage entrance.
 for(let s of [-1,1]){
  garden(340+s*19,167,9.3,12);flowerWall(340+s*19,172.6,8.8)
  for(let j of [16.4,21.5])tree(340+s*j,164,4.1+random(),0)
  garden(340+s*25,184,6.5,12)
  for(let z of [181,187])tree(340+s*25,z,7.4,0)
  for(let z of [159.9,189])for(let j=0;j<4;j++){
   const x=340+s*(4.1+j*2.25)
   cyl(x,.115,z,.435,.215,stone);orb(x,.52,z,.395,.395,.395,0xd8cdbb)
  }
  for(let i=0;i<7;i++)tree(340+s*35,87+11*i,7.5+random()*2,2)
  for(let i=0;i<4;i++){
   let x=340+s*30.1,z=156+11.8*i
   cyl(x,2.26,z,.075,4.38,rail);orb(x,4.47,z,.29,.42,.29,0xfff9d8)
  }
 }
 // Nest the pair of stair towers among trees and keep the sightline through the arch.
 for(const z of [21,58]){
  for(const [x,dz,h] of [[263,-1,8],[278,7,7],[281,-6,6.3],[293,1,8.7],[303,-4,6.3],[268,4,7]]){
   tree(x,z+dz,h,0)
   for(let j=0;j<6;j++)bush(x+2*Math.sin(j),z+dz+1.3*Math.cos(j),1,.83+random()*.37,.97)
  }
  garden(291,z+(z===21?8:-8),5,4.5)
  for(const dz of [-7,7]){
   cyl(300.6,2.39,z+dz,.075,4.8,0x496264)
   box(300.22,4.81,z+dz,.95,.14,.24,0x496264)
   box(299.81,4.67,z+dz,.48,.16,.29,ivory)
  }
 }
 for(let j=0;j<=3;j++)tree(274+3*j,36+Math.sin(j)*3,4.1+random()*2,0)
 // Shade and seating around the athletic complex.
 for(let i=0;i<14;i++){
  if(i!==5)tree(385+9.5*i,128,5.5+random()*2,1)
  if(i>6)tree(385+9.5*i,170.6,4.4+random()*1.7,1)
 }
 for(let i=0;i<=12;i++){
  tree(542.4,177+13*i,(i>=4&&i<=8?5.2:8.1)+random()*3.5,1)
  if(i<2)tree(421.45,220+7.6*i,4.8+random()*2.3,2)
 }
 for(let i=0;i<16;i++){
  const a=.14+i/15*(pi-.28)
  tree(484+56*Math.cos(a),316.2+56*Math.sin(a),6+random()*4,1)
 }
 for(let i=0;i<8;i++){
  const z=85+random()*6
  tree(386+14*i,z,7+random()*6,1)
  if(i<3)tree(479+9*i,107+random()*8,6+random()*4,1)
 }
 for(let i=0;i<16;i++)if(i!==8)tree(305+10*i,70.7,6.4+random()*3.5,2)
 for(let s of [-1,1])for(let x of [345,427])for(let z of [34,46]){
  garden(x+s*14.5,z,15.5,4.8)
  tree(x+s*14.5,z,6.6,0)
 }
 for(const x of [345,427]){
  garden(x-26,68.55,24,2.85)
  garden(x+16,68.2,29,2.86)
  for(let j=0;j<4;j++)bush(x-36+j*4,68.1,1.56,1.2,1.13)
  for(let z of [21,58]){
   for(const side of [-1,1])bush(x-41.66,z+side*3.33,.81,.91,.86)
  }
 }
 // Shade beside the blue courts, with clear paths behind the stand.
 for(let j=0;j<10;j++){
  tree(384,234+j*7.8,5.46+random()*1.76,2)
  tree(417.5,237+j*7.8,5.66+random()*2,2)
 }
 for(let j=0;j<9;j++){
  tree(301+j*8.4,270,8+random()*2,0)
  if(j===0||j===8)tree(303+j*9,187,6.4+random()*2,0)
  if(j<4)tree(390+j*6.22,187,6.8+random()*2,0)
 }
 // Two rows of outdoor table-tennis tables with enamel tops and mesh nets.
 const paint=canvas(512,1024)
 paint.fillStyle='#246794';paint.fillRect(0,0,512,1024)
 paint.lineWidth=6;paint.strokeStyle='#fffdf2';paint.strokeRect(4,4,504,1016)
 paint.fillStyle='#faf6e6';paint.fillRect(255,0,2,1024)
 const ping=new T.MeshLambertMaterial({map:map(paint)})
 const cloth=canvas(512,64);cloth.strokeStyle='#eef2f1';cloth.lineWidth=1.45
 for(let j=1;j<512;j+=5){cloth.beginPath();cloth.moveTo(j,0);cloth.lineTo(j,64);cloth.stroke()}
 for(let j=1;j<64;j+=5){cloth.beginPath();cloth.moveTo(0,j);cloth.lineTo(512,j);cloth.stroke()}
 cloth.fillStyle='#ffffff';cloth.fillRect(0,0,512,5)
 const mesh=new T.MeshLambertMaterial({map:map(cloth),transparent:true,depthWrite:false,side:T.DoubleSide})
 const rubber=new T.CylinderGeometry(1,1,1,22)
 cultureCourt(k)
 pavilion(k,tree,bush)
 // The table zone and the smaller blue courts are on the west side of the stand.
 slab(400,.054,240,28,17.5,paving(6,4),0x78af9d)
 for(let row=0;row<2;row++)for(let i=0;i<4;i++){
  const x=391+6*i,z=236+8*row
  slab(x,.825,z,1.525,2.74,ping);box(x,.763,z,1.526,.114,2.742,0x184363);ao(x,z,3.2,5,.07)
  face(x,.905,z,1.83,.153,mesh)
  for(let side of [-1,1]){
   box(x+.9*side,.855,z,.025,.264,.028,0x214451)
   box(x+.81*side,.736,z,.22,.032,.035,0x263946)
   box(x,.37,z+.79*side,.86,.097,.086,0x35564c)
   box(x,.124,z+side*.79,1.29,.14,.226,0x266254)
   box(x,.67,z+side*.79,1.29,.1,.123,0x346358)
   for(let j of [-1,1])box(x+j*.41,.422,z+.79*side,.105,.612,.115,0x347361,0,undefined,true,0,-j*.45)
  }
  if(i===2&&row===1){
   for(const side of [-1,1]){
    put(rubber,side===1?0xce382b:0x28343e,x+.27*side,.842,z+side*.91,.079,.014,.091,0)
    box(x+.27*side,.842,z+1.045*side,.031,.02,.124,0xd39f64)
   }
   orb(x+.08,.846,z+.78,.02,.02,.02,0xffe3ac)
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<7;i++){
   const x=400+s*16.43,z=231+i*12.7
   tree(x,z,5.5+random()*1.8,2)
   if(i>1)continue
   const seat=400+s*13.28
   for(let j=0;j<4;j++)box(seat+.138*j*s,.503,z+4,.13,.08,3.22,0x996344)
   for(let j of [-1,1])box(seat+s*.21,.254,z+4+j*1.27,.47,.49,.16,rail)
  }
  garden(400+s*10.62,224.8,8.4,5.8)
  for(let j=0;j<3;j++)bush(400+s*(8+j*2.38),224.66,1.53,1.04,1.69)
 }
}
