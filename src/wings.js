import * as T from 'three'
import {canvas,map,geo,pi,rng} from './kit.js'
export const schoolNames=[
 [['至真楼','ZHI ZHEN LOU'],['至善楼','ZHI SHAN LOU'],['至美楼','ZHI MEI LOU']],
 [['启智楼','QI ZHI LOU'],['明智楼','MING ZHI LOU'],['睿智楼','RUI ZHI LOU']]
]
export const schoolFront=(department,i)=>[165+(department===0?-1:1)*46,22.35,165-38*i]
export function arcGeometry(){
 const p=[],ix=[]
 for(let j=0;j<=24;j++){
  let x=j/24-.5,y=1-4*x*x,n=p.length/3
  p.push(x,y,0,x,1.35,0)
  if(j>0)ix.push(n-2,n-1,n,n-1,n+1,n)
 }
 return geo(p,ix)
}
export function schoolWings(k,roof,bays){
 const {box,face,put,cyl,ao,sign,slab}=k
 const sand=0xead5af,white=0xfff9e9,cream=0xe0cdb4,brick=0xbd6244,base=0x655f59,slate=0x526571
 const random=rng(8312)
 // Fine-grained finishes shared by every repeated bay. Keep joints and tile
 // borders in the texture so no thin marking competes with the paved surface.
 function surface(w,h,draw,rx=1,ry=1){
  const c=canvas(w,h)
  draw(c)
  const tex=map(c);tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.repeat.set(rx,ry);tex.anisotropy=16
  return new T.MeshLambertMaterial({map:tex})
 }
 const flagstones=(across,along)=>surface(512,512,c=>{
  c.fillStyle='#9b9b92';c.fillRect(0,0,512,512)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   let b=(i===0||i===7?154:216)-Math.floor(random()*11)
   c.fillStyle='rgb('+b+','+(b-1)+','+(b-6)+')';c.fillRect(i*64+1,j*64+1,63,63)
  }
  for(let n=0;n<30000;n++){
   c.fillStyle=n%2?'#64473721':'#ffffff38'
   c.fillRect(random()*512,random()*512,1.35,1.35)
  }
 },across,along)
 const longFloor=flagstones(1,19),walkFloor=flagstones(1,24),rearFloor=flagstones(1,23)
 const masonry=surface(512,512,c=>{
  c.fillStyle='#d7a08a';c.fillRect(0,0,512,512)
  for(let row=0;row<32;row++)for(let i=-1;i<16;i++){
   c.fillStyle=['#ad563e','#b55e42','#bd694e','#b56148','#b76349'][Math.floor(random()*5)]
   c.fillRect(i*32+16*(row%2),row*16,30.75,14.72)
  }
 },1.34,1.12)
 const display=surface(960,480,c=>{
  c.fillStyle='#f3e6c9';c.fillRect(0,0,960,480)
  c.fillStyle='#487771';c.fillRect(0,0,960,105)
  c.font='bold 58px "PingFang SC",sans-serif';c.fillStyle='#fff9dc';c.fillText('书 香 校 园',40,74)
  for(let i=0;i<3;i++){
   const x=28+308*i
   c.fillStyle='#fffaf0';c.fillRect(x,124,286,330)
   c.fillStyle=['#bf7752','#579795','#5f7e96'][i]
   c.fillRect(x+15,143,255,80)
   c.font='bold 35px "PingFang SC",sans-serif';c.fillStyle='#fffaf0'
   c.fillText(['濂溪书吧','白鹿讲坛','荷韵之作'][i],x+67,197)
   for(let l=0;l<10;l++){
    c.fillStyle='#858775';c.fillRect(x+24,253+17*l,145+random()*90,5)
   }
  }
 })
 // Each arch has a deep soffit and a narrow projecting band on both faces.
 function segmentArch(trim){
  const points=[],uv=[],index=[]
  for(let i=0;i<=28;i++){
   const u=i/28, rise=2.6*u*(1-u)
   const top=trim?rise+.116:1.15,depth=trim?.437:.398
   for(const [y,d] of [[rise,-depth],[top,-depth],[top,depth],[rise,depth]]){
    points.push(4.75*(u-.5),y+(trim?-.03:0),d);uv.push(u,y*.24)
   }
   if(i>0)for(let j=0;j<4;j++){
    const n=i*4+j,next=i*4+(j+1)%4
    index.push(n-4,next-4,n,n,next-4,next)
   }
  }
  const g=geo(points,index,uv).toNonIndexed()
  g.computeVertexNormals()
  return g
 }
 const arch=segmentArch(false),rim=segmentArch(true)
 const trimMat=new T.MeshLambertMaterial({side:T.DoubleSide})
 const stoneMat=masonry.clone();stoneMat.side=T.DoubleSide
 const lit=new T.MeshBasicMaterial({color:0xfff5d7})
 function pillar(x,z,h){
  cyl(x,(h+.32)/2,z,.355,h-.32,sand)
  cyl(x,.276,z,.48,.27,base);cyl(x,.433,z,.413,.069,0x9a9085)
  for(let [u,r,t] of [[.28,.404,.12],[.17,.453,.104],[.049,.485,.145]])cyl(x,h-u,z,r,t,sand)
  box(x,h+.088,z,.85,.17,.85,white)
 }
 const glaze=canvas(192,200),g=glaze.createLinearGradient(0,0,0,200)
 g.addColorStop(0,'#142a39');g.addColorStop(.7,'#4d7582');g.addColorStop(1,'#a0bec6')
 glaze.fillStyle=g;glaze.fillRect(0,0,192,200);glaze.fillStyle='#e1e6ee42';glaze.fillRect(84,0,96,200)
 for(let j of [0,48,96,144,188]){glaze.fillStyle='#22343f';glaze.fillRect(j,0,4,200)}
 for(let i of [0,62,155,196])glaze.fillRect(0,i,192,4)
 const glass=new T.MeshLambertMaterial({map:map(glaze)})
 for(let department=0;department<2;department++){
  const dir=department===0?1:-1,X=165-dir*54.6,ang=dir*pi/2
  const fx=(v)=>X+v*dir
  function bar(v,y,z,d,h,w,c){box(fx(v),y,z,d,h,w,c)}
  function pane(v,y,z,w,h,m){face(fx(v),y,z,w,h,m,ang)}
  const mx=u=>dir===1?u:330-u
  // Walkable outer return linking the three classroom blocks.
  slab(mx(36.1),.19,127.8,4.2,98.8,rearFloor)
  box(mx(36.1),3.92,127.8,4.65,.28,98.8,white)
  box(mx(36.1),4.106,127.8,4.55,.11,98.78,slate)
  for(let j=0;j<=22;j++){
   const zz=78.4+j*98.8/22
   for(const x of [34.34,37.83]){
    if(x>37&&[99.35,137.35,175.35].some(a=>Math.abs(zz-a)<1.92))continue
    box(mx(x),2,zz,.33,3.72,.33,cream)
    box(mx(x),.515,zz,.45,.67,.45,base)
   }
  }
  slab(fx(9.8),.19,127,5.4,99.75,longFloor)
  for(const span of [7.18,12.42])bar(span,.084,127,.16,.18,99.75,base)
  for(const z of [108,146]){
   for(const off of [-6.5,-2.84,2.84,6.5])pillar(fx(7.53),z+off,4.13)
   bar(7.57,5.23,z,.76,2.12,18.4,brick)
   bar(7.57,4.21,z,.9,.16,18.4,white)
   bar(7.57,5.69,z,.92,.12,18.4,cream)
   for(let edge of [-1,1]){
    face(fx(7.57+edge*.39),4.72,z,18.2,.9,masonry,edge*ang)
   }
   for(let j=-3;j<=3;j++){
    bar(7.57,5.4,z+2.45*j,.793,.396,2.26,white)
    for(let side of [-1,1])face(fx(7.57+side*.41),5.4,z+2.45*j,2.14,.301,glass,side*ang)
   }
  }
  for(let i=0;i<3;i++){
   const z=165-38*i, [name,latin]=schoolNames[department][i]
   // Each stair tower has a red sign panel on the upper storey and a two-tier cornice.
   bar(0,14.42,z,16,20.96,19.8,brick)
   bar(-.52,2.04,z-.74,14.96,4.04,18.32,brick)
   for(let s of [-1,1])bays(X,14.36,z+s*9.96,15.84,20.64,5,5,1,s>0?0:pi)
   bays(fx(-.55),2.01,z-9.96,14.9,3.92,4,1,1,pi)
   bar(8.05,14.37,z,.26,20.54,13.63,brick)
   for(let h of [11.46,16.54,19.79,24.21])bar(8.08,h,z,.75,.23,15,white)
   for(let side of [-1,1]){
    bar(8.28,22.04,z+side*4.35,.65,4.53,.56,white)
    bar(8.55,20.17,z+side*4.35,.63,.51,.79,cream)
    bar(7.95,17.98,z+side*7.68,.62,13.68,.56,white)
    for(let j=0;j<2;j++){
     bar(8.23,21.97,z+side*(5.1+j*2.12),.38,3.95,2.28,white)
     pane(8.52,21.97,z+side*(5.1+j*2.12),1.7,3.33,glass)
    }
   }
   for(let j=-2;j<=2;j++){
    bar(8.31,15.01,z+3*j,.45,3.1,2.64,white)
    pane(8.59,15.01,z+3*j,2.1,2.52,glass)
   }
   bar(8.24,22.02,z,.43,4.12,8.12,0xbd6344)
   sign(name,fx(8.54),22.58,z,6.46,2.57,'#fff3d7',false,null,ang)
   sign(latin,fx(8.56),20.97,z,6.05,.8,'#fffff2',false,null,ang)
   for(let j=-5;j<=5;j++)bar(8.28,24.34,z+1.52*j,1.48,.63,.32,cream)
   roof(X,25.32,z,16.4,20.15,2.33)
   // Flush entrance to the stair hall, with window reveals, paired doors,
   // notice cases and stone wainscot. The through route stays level at .19.
   for(const side of [-1,1]){
    pane(6.98,2.04,z+side*5.39,5.86,3.88,masonry)
    bar(7.03,.619,z+side*5.48,.16,.91,6.06,base)
    bar(7.08,1.1,z+side*5.5,.18,.085,5.97,cream)
    bar(7.08,2.09,z+side*5.68,.18,1.66,3.25,0x394e50)
    pane(7.193,2.09,z+side*5.68,3.08,1.52,side<0?display:glass)
    bar(7.14,2.95,z+side*5.68,.32,.095,3.42,white)
    bar(7.095,2.05,z+side*2.61,.33,3.82,.35,cream)
   }
   bar(7.01,1.97,z,.19,3.74,4.99,0x28404a)
   bar(7.00,.158,z,.204,.061,4.98,base)
   for(let side of [-1,1]){
    pane(7.153,1.68,z+side*1.177,2.21,2.92,glass)
    bar(7.21,.39,z+side*1.177,.14,.39,2.29,0x44575a)
    bar(7.219,1.38,z+side*.22,.116,.72,.057,cream)
    bar(7.197,1.42,z+side*1.177,.07,.089,2.22,0xacb3ac)
   }
   bar(7.1,3.48,z,.23,.625,4.91,0x82382e)
   sign(name,fx(7.233),3.49,z,1.65,.52,'#ffdf9f',false,null,ang)
   ao(fx(9.6),z,6,17,.203)

   // Six open-air classroom galleries and the covered return into the arcade.
   const south=z+8.5
   slab(mx(77.85),.19,south+1.815,3.63,79.3,walkFloor,0xffffff,pi/2)
   bays(mx(70.3),13.55,south+.048,64.04,18.87,16,5,0)
   bays(mx(110),2.01,south+.031,14.7,3.78,4,1,1)
   for(let j=0;j<8;j++){
    const cx=42.23+8.01*j
    face(mx(cx),2.025,south+.031,8.01,3.856,masonry)
    for(let d of [-1.05,1.368]){
     const x=mx(cx+d)
     box(x,2.11,south+.092,2.29,2.14,.134,white)
     face(x,2.125,south+.173,2.11,1.946,glass)
     box(x,1.04,south+.165,2.42,.133,.39,cream)
     box(x,2.83,south+.186,2.12,.046,.061,0x657579)
    }
    const door=mx(cx-3.074)
    box(door,1.697,south+.086,1.407,3.021,.201,cream)
    box(door,1.62,south+.201,1.215,2.856,.07,0x3c605d)
    face(door,2.095,south+.254,.962,1.236,glass)
    box(door+dir*.46,1.175,south+.278,.185,.047,.078,white)
    box(mx(cx+3.03),2.178,south+.14,.624,.375,.13,0x437470)
    box(mx(cx+3.03),2.188,south+.22,.397,.06,.042,cream)
    box(mx(cx),.456,south+.06,8,.51,.11,base)
    box(mx(cx),3.693,south+1.58,1.71,.094,.26,white,0,lit,false)
   }
   for(let floor=1;floor<=6;floor++){
    const y=.08+floor*3.795
    box(mx(70.30),y,south+1.79,64.52,.272,3.786,white)
    box(mx(70.30),y+.13,south+3.626,64.53,.147,.268,cream)
    if(floor===6)continue
    box(mx(70.3),y+.625,south+3.455,64.3,.98,.22,0xe1d7c4)
    box(mx(70.3),y+1.154,south+3.46,64.46,.118,.323,white)
    box(mx(70.3),y+1.348,south+3.46,64.41,.071,.091,0x6a7a7c)
    for(let j=0;j<8;j++){
     box(mx(39.21+j*8.015),y+1.83,south+.105,1.298,3.464,.163,0x485854)
    }
   }
   for(let j=0;j<=16;j++){
    const x=mx(38.44+3.982*j)
    box(x,11.593,south+3.472,.404,22.86,.416,white)
    box(x,.621,south+3.472,.503,.881,.507,base)
    box(x,3.382,south+3.472,.562,.268,.579,cream)
    box(x,3.576,south+1.822,.297,.339,3.628,white)
   }
   for(let j=0;j<4;j++){
    const x=mx(105.006+3.806*j)
    box(x,2.06,south+3.44,.41,3.8,.431,white)
    box(x,.601,south+3.44,.518,.852,.551,base)
   }
   box(mx(109.95),3.89,south+1.833,15.12,.255,3.72,white)
   for(let side of [-1,1]){
    const x=mx(38.51+31.57*(1+side))
    box(x,11.48,south+3.78,.161,22.46,.155,0xb1b6ab)
   }
  }
  // Continuous covered arcade. Arches use an actual curved opening and a second
  // skin for the light stone trim, with a glazed gallery above.
  const n=21,dz=4.75,Z=127
  bar(9.86,6.49,Z,5.22,.52,n*dz,white)
  bar(9.74,8.7,Z,4.13,4.06,n*dz,brick)
  bar(10.09,10.93,Z,5.23,.48,n*dz,white)
  bar(10.63,7.16,Z,4.7,.45,n*dz,cream)
  bar(10.1,11.29,Z,5.39,.24,n*dz+.34,cream)
  box(fx(12.41),6.92,Z,1.64,.16,n*dz,slate,0,undefined,true,0,-dir*.26)
  for(let j=0;j<=n;j++){
   const z=Z+(j-n/2)*dz,x=fx(11.9)
   pillar(x,z,4.685)
   bar(9.74,5.913,z,4.472,.707,.38,cream)
   bar(9.74,5.58,z,4.41,.112,.438,white)
   bar(12.37,6.492,z,.95,.386,.249,white)
   bar(11.89,8.66,z,.33,2.92,.74,white)
   bar(12.26,6.21,z,1.4,.31,.55,cream)
   if(j===n)break
   const center=z+dz/2
   put(arch,0xffffff,fx(11.9),4.754,center,1,1,1,ang,0,0,stoneMat)
   put(rim,white,fx(11.9),4.754,center,1,1,1,ang,0,0,trimMat)
   bar(11.9,6.071,center,.888,.387,dz,white)
   bar(9.6,6.131,center,.489,.217,1.83,0x8c908a)
   box(fx(9.6),6.007,center,.414,.067,1.714,white,0,lit,false)
   if(j%8===2){
    bar(9.708,4.115,center,3.31,.2,.091,cream)
    for(const side of [-1,1]){
     bar(9.708+side*1.46,5.185,center,.036,2.126,.036,0x414847)
    }
    bar(9.708,3.836,center,3.33,.432,.122,0x4b7775)
    const label=schoolNames[department][2-(j-2)/8][0]
    sign(label,fx(9.708),3.836,center+.075,1.51,.36,'#fff4dc')
    sign(label,fx(9.708),3.836,center-.075,1.51,.36,'#fff4dc',false,null,pi)
   }
   for(let side of [-1,1]){
    const zz=center+side*1.054
    bar(11.84,8.64,zz,.2,2.61,2.21,white)
    pane(12.01,8.7,zz,1.73,2.27,glass)
    if(Math.min(Math.abs(zz-108),Math.abs(zz-146))<8.2){
     bar(7.623,8.64,zz,.178,2.61,2.027,white)
     face(fx(7.5),8.7,zz,1.73,2.27,glass,-ang)
    }
   }
   bar(12.09,7.66,center,.43,.3,3.72,base)
   for(let l=0;l<5;l++)bar(12.1,7.87,center-1.37+l*.7,.36,.31,.54,l%2?0x629547:0x7d9b42)
  }
  const z=186
  bar(0,6.13,z,19.84,12.22,15,brick)
  bar(0,.49,z,20.14,.79,15.3,base)
  bar(0,11.97,z,21.64,.67,16.4,white)
  bar(0,8.33,z,20.95,.52,16.05,white)
  for(let j=-3;j<=3;j++){
   face(X+2.57*j,4.45,z+7.61,2.1,6.52,glass)
   face(X+2.57*j,10.16,z+7.61,1.91,2.3,glass)
  }
  for(let s of [-1,1])for(let l=0;l<2;l++){
   const xx=X+s*(6+.96*l)
   cyl(xx,10.17,z+7.75,.345,3.3,white)
   cyl(xx,11.64,z+7.75,.48,.34,cream)
  }
  for(let j=-2;j<=2;j++)pane(10.04,4.57,z+j*2.88,2.21,6.53,glass)
  roof(X,12.94,z,20.63,16.4,1.85)
  if(department===1){
   box(X,6.53,195.16,12.65,6.6,.68,0x38444a)
   for(let j of [-1,1])cyl(X+3.6*j,1.87,195.16,.35,3.6,cream)
   const led=canvas(800,400),bg=led.createLinearGradient(0,0,750,400)
   bg.addColorStop(0,'#265c76');bg.addColorStop(1,'#539f99')
   led.fillStyle=bg;led.fillRect(0,0,800,400)
   led.fillStyle='#fff9eb';led.textAlign='center';led.font='90px LXBrush';led.fillText('濂溪区第一中学',400,175)
   led.font='40px LXBrush';led.fillText('责立自我，任当天下',400,280)
   face(X,6.52,195.54,12.08,6.11,new T.MeshBasicMaterial({map:map(led)}))
  }else{
   box(X,5.26,193.83,12.18,3.17,.48,white)
   sign('正德为本　弘毅致远',X,5.26,194.13,11.78,2.83,'#ffe5ab',false,'#9a3128')
  }
 }
}
