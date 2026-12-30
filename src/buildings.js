import {schoolWings,arcGeometry} from './wings.js'
import * as T from 'three'
import {r,pi,tau,canvas,map,geo,C} from './kit.js'
const ivory=0xfff9e9,cream=0xeadcc5,russet=0xbc6244,dark=0x31434b,slate=0x526678,stone=0xcdc5b4
// Repeated masonry and window bays have separate reveals, sky reflections, blinds, sills and mullions.
function makeBays(tint,kind){
 let c=canvas(2048,1024), n=8,m=4
 const rect=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  c.save();c.translate(i*256,j*256)
  rect(0,0,256,256,tint)
  for(let k=0;k<36;k++)for(let l=-1;l<11;l++){
   rect(l*26+(k%2)*13,k*7.15,25,6.3,'rgba(105,28,7,'+(r()*.17+.10)+')')
  }
  const ww=kind===2?198:kind===1?140:168, hh=kind===2?204:151
  let left=128-ww/2,top=kind===2?28:38
  rect(left-6,top-6,ww+12,hh+16,'#823f31')
  rect(left-8,top-8,ww+16,hh+16,'#fff6e3')
  rect(left-3,top-3,ww+6,hh+6,'#b5aaa2')
  const sky=c.createLinearGradient(0,top,0,top+hh)
  sky.addColorStop(0,'#20303c');sky.addColorStop(.25,'#314754');sky.addColorStop(1,['#6192ae','#849fa6','#96b3be','#507691'][Math.floor(r()*4)])
  rect(left,top,ww,hh,sky)
  if(r()<.64)rect(left+2,top+2,r()*ww*.64,hh-5,'#eaeed848')
  if(r()<.45)rect(left+ww*.68,top+3,ww*.3,hh-5,'#c3e1fa51')
  rect(left,top,ww,14,'#1418274a')
  for(let k=1;k<4;k++)rect(left+ww*k/4-1.6,top,3.2,hh,'#c9cecb')
  rect(left,top+hh*.32,ww,4,'#bdc9ca')
  rect(left-10,top+hh+6,ww+20,6,'#e0d3be')
  let g=c.createLinearGradient(0,0,0,45)
  g.addColorStop(0,'#39251f4a');g.addColorStop(1,'#331c1400');rect(0,0,256,45,g)
  c.restore()
 }
 let tex=map(c);tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
export function architecture(k){
 const {box,cyl,face,sign,put,ao,orb,slab}=k
 const variants=[makeBays('#dc8c66',0),makeBays('#cf7854',1),makeBays('#df926f',2)]
 const bayCache=new Map()
 function bays(x,y,z,w,h,count,rows,style,rot=0){
  const key=[count,rows,style].join()
  if(!bayCache.has(key)){
   let tex=variants[style].clone();tex.repeat.set(count/8,rows/4);tex.offset.y=1-rows/4;tex.needsUpdate=true
   bayCache.set(key,new T.MeshLambertMaterial({map:tex}))
  }
  face(x,y,z,w,h,bayCache.get(key),rot)
 }
 // Hipped roofs with a short ridge and white projecting eaves.
 let p=[],uv=[]
 const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.34,1,0],f=[.34,1,0]
 for(const q of [[a,b,f],[a,f,e],[b,c,f],[c,d,e],[c,e,f],[d,a,e]])for(const v of q){p.push(...v);uv.push(v[0]+v[2]*.5+.5,v[1])}
 const top=geo(p,null,uv),tile=canvas(256,256)
 tile.fillStyle='#ffffff';tile.fillRect(0,0,256,256)
 for(let i=0;i<256;i+=8){tile.fillStyle='#1b2a4063';tile.fillRect(i,0,4,256);tile.fillStyle='#1727401e';tile.fillRect(0,i,256,1)}
 const sheet=map(tile);sheet.wrapS=T.RepeatWrapping;sheet.repeat.x=4
 const tiles=new T.MeshLambertMaterial({map:sheet,side:T.DoubleSide})
 function roof(x,y,z,w,d,h=2.3,col=slate){
  let side=d>w,ang=side?pi/2:0,l=Math.max(w,d),t=Math.min(w,d)
  box(x,y-.45,z,w+.72,.75,d+.72,ivory)
  box(x,y-.12,z,w+2.05,.42,d+2.05,ivory)
  box(x,y+.16,z,w+2.52,.21,d+2.52,cream)
  put(top,col,x,y+.24,z,l+2.26,h,t+2.26,ang,0,0,tiles)
  box(x,y+h+.29,z,l*.693,.24,.42,0xc1c6bd,ang)
  for(const u of [-1,1])for(const v of [-1,1]){
   const dx=u*(l*.16+1.13),dz=v*(t*.5+1.13),dist=Math.hypot(dx,dz)
   const mx=u*l*.34+dx/2,mz=dz/2
   box(x+(side?mz:mx),y+h/2+.32,z+(side?-mx:mz),Math.hypot(dist,h),.18,.22,0x85919a,ang-Math.atan2(dz,dx),undefined,false,0,-Math.atan2(h,dist))
  }
  for(let s of [-1,1])box(x+s*(side?0:l*.344),y+h+.4,z+s*(side?l*.344:0),.41,.45,.39,cream)
 }
 function block(x,z,w,d,floors=6,step=3.85,style=0,pitched=true){
  let h=step*floors+.7
  box(x,h/2,z,w,h,d,russet);ao(x,z,w+19,d+16)
  for(let s of [-1,1]){
   bays(x,h/2+.18,z+s*(d/2+.03),w-.24,h-.54,Math.round(w/4.2),floors,style,s>0?0:pi)
   bays(x+s*(w/2+.03),h/2+.18,z,d-.24,h-.54,Math.round(d/4),floors,style,s*pi/2)
  }
  for(let ys of [.58,h-step-.05,h-.4])box(x,ys,z,w+.6,.45,d+.6,ys<1?stone:ivory)
  for(let s of [-1,1])for(let j of [-1,1])box(x+s*(w/2-.15),h/2,z+j*(d/2-.15),.44,h,.44,cream)
  if(pitched)roof(x,h,z,w,d,Math.min(3,d*.13))
  else box(x,h,z,w+.8,.55,d+.8,ivory)
  return h
 }
 // Recessed stairs and twin end bays in the 2019 view of the residences.
 function residence(x){
  const front=x-36.56,arc=arcGeometry(),archMat=new T.MeshLambertMaterial({side:T.DoubleSide})
  for(const z of [21,58]){
   const X=x-29
   block(x+5.4,z,57.2,16,7,3.54,1)
   box(X,13.3,z,15.12,26.6,17.8,russet)
   for(const sign of [-1,1]){
    bays(X,13.3,z+sign*8.95,14.83,26.45,5,7,1,sign>0?0:pi)
    // Projecting brick jambs with paired narrow stairwell windows.
    box(front-.64,13.33,z+sign*6.53,1.47,26.6,4.75,russet)
    for(const edge of [4.07,8.81])box(front-1.39,13.3,z+sign*edge,.22,26.6,.27,ivory)
    for(let j=0;j<7;j++)for(const u of [5.58,7.18]){
     const Z=z+sign*u,y=2.04+j*3.76
     box(front-1.41,y,Z,.12,2.41,1.19,ivory)
     box(front-1.49,y,Z,.09,2.19,.95,dark)
     box(front-1.55,y,Z,.07,2.2,.049,0xb9c4bc)
    }
    box(front-1.37,13.28,z+sign*3.92,.94,26.54,1.29,ivory)
    // External utility ledges along the sides.
    for(let row=0;row<6;row++)for(let i=0;i<6;i++){
     const a=x-17+i*8.12,y=1.42+row*3.54
     box(a,y,z+sign*8.34,1.07,.62,.55,0xd6d4c9)
     box(a,y-.36,z+sign*8.35,1.26,.11,.76,0x737979)
     box(a-.17,y,z+sign*8.646,.54,.51,.067,0x758083)
    }
   }
   box(front-.06,13.32,z,.17,26.28,6.89,0x60352f)
   for(let j=0;j<7;j++){
    const y=j*3.76
    box(front-.86,y+.32,z,1.86,.69,6.9,ivory)
    box(front-.15,y+1.74,z+1,.21,2.38,1.32,0x324857)
    box(front-1.61,y+1.52,z,.09,.097,6.83,0xcfd0c4)
    box(front-1.61,y+1.01,z,.07,.065,6.83,0xaba697)
    for(let i=-7;i<=7;i++)box(front-1.6,y+1.04,z+i*.44,.058,.96,.053,0xb4ada0)
   }
   put(arc,ivory,front-1.56,25.34,z,6.85,.81,1,-pi/2,0,0,archMat)
   box(X-.81,22.66,z,17.32,.72,18.24,ivory)
   for(let i=-5;i<=5;i++)box(front-1.56,25.97,z+i*1.64,1.48,.76,.31,cream)
   roof(X-.84,26.56,z,17.26,18.47,2.15)
   ao(X,z,25,25)
  }
  // Glazed bridge over a five-bay arcade.
  const X=front+2.7,Z=39.5
  box(X,4.88,Z,7.22,.52,19.5,ivory)
  box(X,6.17,Z,5.71,2.35,19.42,russet)
  roof(X,7.49,Z,6.1,19.42,1.14)
  for(let sign of [-1,1]){
   box(X+sign*3.15,4.78,Z,1.47,.16,19.33,slate,0,undefined,true,0,-sign*.31)
   for(let i=0;i<=5;i++){
    const u=Z+(i-2.5)*3.88
    cyl(X+sign*3,2.16,u,.26,4.27,cream)
    cyl(X+sign*3,.48,u,.35,.93,stone)
    cyl(X+sign*3,3.8,u,.37,.34,ivory)
    if(i===5)break
    const pos=u+1.94
    put(arc,ivory,X+sign*3,3.84,pos,3.88,.64,1,sign*pi/2,0,0,archMat)
    put(arc,russet,X+sign*3.06,4,pos,3.88,.64,1,sign*pi/2,0,0,archMat)
    box(X+sign*2.87,6.16,pos,.18,1.46,3.79,ivory)
    box(X+sign*3,6.16,pos,.11,1.17,3.38,dark)
    for(let i=-1;i<2;i++)box(X+sign*3.09,6.16,pos+i*.86,.08,1.23,.068,cream)
   }
  }
  for(let j=0;j<3;j++)box(front-1.63-.28*j,.33-.10*j,Z,1.15,.17,17.8+j*.51,stone)
  box(X,.216,Z,7.84,.34,19.24,cream)
  for(const sign of [-1,1]){
   box(front-3.54,1.42,Z+sign*7.6,.13,2.84,.13,0x4a5951)
   orb(front-3.54,2.96,Z+sign*7.6,.28,.35,.28,0xfff6d1)
  }
 }
 function bridge(x,z,len,ang,h=6.4){
  const A=Math.cos(ang),B=Math.sin(ang)
  const bar=(u,y,v,w,t,d,col)=>box(x+u*A+v*B,y,z+v*A-u*B,w,t,d,col,ang)
  bar(0,h-.42,0,len,1.3,6.7,ivory);bar(0,h+.42,0,len,.57,6.3,russet);bar(0,h+.94,0,len,.5,7.5,ivory)
  let num=Math.round(len/4.6)
  for(let s of [-1,1]){
   for(let i=0;i<=num;i++){
    let u=(i/num-.5)*len
    bar(u,h/2,s*2.5,.5,h,.58,cream)
    bar(u,h-1.13,s*2.5,.95,.43,.91,ivory)
    bar(u,h-1.45,s*2.5,.74,.28,.75,ivory)
    bar(u,.5,s*2.5,.81,1,.88,stone)
    bar(u,h+.4,s*3,.42,.84,.4,ivory)
   }
  }
 }
 function main(){
  let x=165
  block(x,37,96,28,8,4.12,0)
  for(let s of [-1,1]){
   block(x+s*58,40,23,39,5,4.08,1)
   block(x+s*39.5,54,34,10,3,3.78,2)
   for(let i=0;i<8;i++)cyl(x+s*(24+i*4.45),4.25,60,.52,8.5,ivory)
   box(x+s*40,8.65,60,34,.64,3.25,ivory)
   box(x+s*40,12,60,34,.42,3.5,ivory)
   // Light surrounds frame the uppermost ribbon of windows.
   box(x+s*34.67,31.12,51.24,26.47,3.88,.27,ivory)
   for(let j=0;j<12;j++){
    const u=x+s*(22.51+j*2.2)
    box(u,31.14,51.45,1.59,2.48,.22,dark)
    box(u,31.12,51.59,.06,2.5,.075,0xb0b2ab)
    box(u,31.51,51.59,1.64,.084,.089,0xb0b2ab)
   }
   box(x+s*34,29.25,51.35,28,.38,.57,ivory)
  }
  box(x,18.86,42,42,37.72,34,russet)
  for(let s of [-1,1])bays(x+s*21.06,19,41.8,33,36.5,8,9,1,s*pi/2)
  bays(x,19,24.95,41,36,10,9,1,pi)
  box(x,21.9,59.3,37.5,19.8,.6,0x2a475b)
  for(let j=0;j<8;j++)box(x,12.3+j*2.69,59.66,37,.22,.12,0x202f40)
  for(let i=-8;i<=8;i++){
   let u=x+i*2.12
   box(u,22,59.75,.47,20.65,.58,cream)
   box(u-.23,22,60.02,.085,20.65,.055,ivory)
   box(u,33.9,59.78,.56,4.4,.92,ivory)
   box(u,35.6,60.02,.85,.4,.94,ivory)
   box(u,36,60.15,1.1,.49,1.01,ivory)
   if(i<8){box(u+1.06,34,59.26,1.71,4,.12,0x345066);box(u+1.06,33.68,59.43,1.82,.12,.15,0x9eabae)}
  }
  for(let side of [-1,1]){
   box(x+side*18.25,23,59.8,1.21,24,.92,ivory)
   box(x+side*19.35,7.1,60.45,4.6,13.4,4.7,ivory)
   box(x+side*19.35,7.1,62.84,3.81,12,.18,russet)
   // Recessed stone reliefs and the grey, tiered planters at the portico.
   const px=x+side*19.35
   box(px,7.15,62.99,2.35,9.86,.108,0xffecc9)
   box(px,7.15,63.065,2.02,9.46,.058,0xba9f7e)
   for(let i=0;i<15;i++){
    const u=px+.39*Math.sin(.85*i)
    box(u,3.11+i*.56,63.12,.065,.692,.074,0xe1ca9f,0,undefined,false,0,-.54*Math.cos(.85*i))
    orb(u+side*(i%2?.26:-.26),3.13+i*.56,63.138,.33,.089,.061,0xd0b58b,0,0,side*(i%2?.56:-.52))
   }
   for(let j=0;j<2;j++){
    const x1=px+side*j*1.57,z1=64.18+j*2.86,h=1.65-j*.48
    box(x1,h/2,z1,5.9,h,3.21,0x646568)
    box(x1,h+.048,z1,6.04,.146,3.34,0xdcd7c7)
    for(let b=0;b<4;b++)box(x1,.295+b*.218,z1+1.616,5.89,.047,.04,0x797a7d)
    cyl(x1,h+.72,z1,.103,1.47,0x614535)
    for(let n=0;n<5;n++)orb(x1+Math.sin(n*4.4)*.37,h+.47+n*.268,z1+Math.sin(n*.61)*.24,.86-n*.108,.283,.78-n*.09,n%2?0x3d6b3a:0x285233)
   }
   box(x+side*19.35,13.71,60.57,5.8,.74,6.3,cream)
   box(x+side*19.35,14.14,60.6,6.25,.28,6.54,ivory)
  }
  for(let h of [31.93,36.4,37.1])box(x,h,42.5,43.4,.48,36.1,ivory)
  roof(x,37.7,42,42.7,36.1,3.05)
  // Portico, paired columns and wide steps
  box(x,5,59.25,34,8,.75,0x20384b)
  for(let i=-9;i<=9;i++)box(x+i*1.8,5,59.7,.1,7.45,.12,0x8796a0)
  box(x,5.65,59.83,34,.13,.22,0x8296a0)
  for(let s of [-1,1])for(let j=0;j<2;j++){
   let u=x+s*(7.26+j*3.38)
   cyl(u,5.5,61.37,.88,8.44,0xfff2cc)
   for(let y of [1.43,8.93])cyl(u,y,61.37,1.11,.42,ivory)
  }
  box(x,9.37,61.4,34,.52,5.2,ivory)
  box(x,10.88,61.32,34,2.65,4.41,0xad553a)
  box(x,12.35,61.34,35.07,.41,5.76,ivory)
  sign("弘毅楼",x,11.02,63.58,7.81,2.31,'#ffebc8',true)
  sign("HONG YI LOU",x,9.98,63.62,6.6,.44,'#ffebcc')
  for(let i=0;i<8;i++)box(x,.265+i*.153,63.1-i*.35,36.8-i*.1,.23,11.3-i*.69,0xaaa7a0)
 }
 main()
 schoolWings(k,roof,bays)
 // The classroom blocks stop at the end towers. Their south façades are
 // recessed behind open galleries, leaving the ground-floor path continuous.
 for(let dir of [-1,1])for(let z of [89,127,165]){
  const x=165+dir*94.7
  box(x,11.625,z,64.14,23.25,17,russet)
  bays(x,11.65,z-8.545,64,22.96,16,6,0,pi)
  bays(x+dir*32.12,11.65,z,16.82,22.89,4,6,1,dir*pi/2)
  for(const h of [.56,19.0,22.84]){
   box(x,h,z-8.54,64.24,.36,.42,h<1?stone:ivory)
   box(x+dir*32.1,h,z,.36,.36,17,h<1?stone:ivory)
  }
  for(let j=-4;j<=4;j++)box(x+j*7.99,11.69,z-8.56,.26,22.87,.34,cream)
  roof(x,23.43,z+1.55,64.78,20.25,2.44)
  ao(x,z,67,22,.152)
 }
 for(let z of [18,55])block(46,z,56,16,6,3.81,1)
 for(const x of [345,427])residence(x)
 // The retractable gates stay partly open at the two pedestrian entrances.
 for(const s of [-1,1]){
  const grey=0xaab1b4,iron=0x3a5156
  for(let j=0;j<9;j++){
   const x=165+s*(28.83-.32*j)
   box(x,1.05,211.65,.092,1.78,.12,grey)
   box(x,.285,211.65,.206,.235,.224,iron)
   if(j===8)break
   for(const k of [-1,1])box(x-s*.16,1.04,211.65+k*.07,.052,1.43,.058,grey,0,undefined,true,0,k*.225)
  }
  const x=165+s*26.23
  box(x,1.13,211.65,.56,1.94,.54,iron)
  box(x,1.45,211.94,.41,.7,.064,0xccd1c8)
  box(x,2.07,211.65,.56,.15,.56,grey)
 }
 // Southern porter's lodges and inscribed stone
 for(let s of [-1,1]){
  bridge(165+s*69,211,61,0,4.05)
  for(let x of [165+s*35,165+s*102]){
   block(x,211,11,9,1,4.32,2)
   for(let side of [-1,1]){
    box(x+side*4.92,2.56,215.62,.9,5.12,.66,ivory)
    box(x+side*4.92,2.51,216,.64,4.44,.1,russet)
   }
   for(let i=0;i<9;i++)box(x-4+i,4.51,215.83,.28,.51,.91,cream)
  }
 }
 box(165,.48,212,41,.8,2.8,0x79746c)
 box(165,1.89,212,40,2.58,1.86,0xe1d9c3)
 box(165,3.19,212,40.21,.18,1.97,0xf6efdb)
 sign('九江市濂溪区第一中学',165,1.97,212.96,35.9,2.32,'#ce8b23',true)
 for(let i=0;i<16;i++)orb(136+i*3.8,.52,236,.42,.42,.42,0xd7d3c9)
 for(let s of [-1,1])for(let j=0;j<5;j++)orb(165+s*(30-j*.595),.52,232-j*3.25,.42,.42,.42,0xd7d4ce)
}
