import * as T from 'three'
import {canvas, map, pi, rng, geo} from './kit.js'

const brick=0xb8664c, clay=0xa95339, ivory=0xfffaeb, cream=0xe7d9be
const granite=0xbeb7a9, slate=0x516477, steel=0x94a4ab, glass=0x34566c

// Modular brick bays. The high arched windows belong to the stair towers.
function glazing(kind){
 const c=canvas(384,768), rand=rng(72), arch=kind==='arch', doors=kind==='door'
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 rect(0,0,384,768,'#d38a69')
 for(let y=0;y<768;y+=8)for(let x=-24+(y%16?12:0);x<384;x+=24)
  rect(x,y,23,7,'rgba(113,32,10,'+(.15+.19*rand())+')')
 function opening(l,t,w,h,round=false){
  c.save()
  c.beginPath();c.roundRect(l,t,w,h,round?[w/2,w/2,0,0]:0)
  c.lineWidth=24;c.strokeStyle='#ffefd6';c.stroke()
  c.lineWidth=8;c.strokeStyle='#776f67';c.stroke()
  c.clip()
  const g=c.createLinearGradient(0,t,0,t+h)
  g.addColorStop(0,'#203144');g.addColorStop(.55,'#66869a')
  g.addColorStop(.72,'#91b1bf');g.addColorStop(1,'#414f5a')
  rect(l,t,w,h,g)
  for(let i=0;i<4;i++){
   rect(l+w*i/4,t,w*.22,h,i%3===0?'#d8f3fb30':'#09161f15')
   rect(l+w*i/4,t,5,h,'#293943')
  }
  for(const v of (round?[.24,.48,.73]:[.31,.69]))rect(l,t+h*v,w,6,'#293943')
  if(doors){
   rect(0,440,384,17,'#678caa')
   for(const x of [86,105,278,297])rect(x,419,4,113,'#d5d1be')
  }
  c.restore()
  rect(l-16,t+h+10,w+32,7,'#813f35')
 }
 if(arch)opening(93,80,198,624,true)
 else if(doors)opening(8,20,368,738)
 else if(kind==='sports'){
  opening(42,45,300,452)
  opening(60,572,264,151)
 }else{
  opening(43,56,298,259)
  opening(43,445,298,255)
 }
 const shadow=c.createLinearGradient(0,0,0,90)
 shadow.addColorStop(0,'#281d2470');shadow.addColorStop(1,'#281d2400')
 rect(0,0,384,90,shadow)
 return new T.MeshLambertMaterial({map:map(c)})
}

export function venues(k){
 const {box,face,cyl,sign,ao,put}=k
 const arch=glazing('arch'),bay=glazing('bay'),door=glazing('door'),sports=glazing('sports')

 // Double-height recessed lobby, projecting colonnade and granite stairs.
 function entrance(z,dir,width,height,label){
  const a=dir===1?0:pi, x=340, front=z+dir*3.58
  const line=(u,y,v,w,h,d,color)=>box(x+u,y,z+dir*v,w,h,d,color)
  const step=width/6
  for(let i=-3;i<3;i++){
   const u=(i+.5)*step
   line(u,5.6,.07,step-.13,9.9,.19,glass)
   face(x+u,3.01,z+dir*.21,step-.23,4.5,door,a)
   line(u,5.32,.23,step,.32,.33,cream)
   for(let j=-1;j<=1;j++)line(u+j*step/3,7.64,.2,.11,4.4,.13,0x9ca5a3)
   line(u,7.18,.23,step,.12,.12,steel)
  }
  for(let i=-3;i<=3;i++){
   let u=i*step
   line(u,5.26,.26,.36,9.84,.51,ivory)
   if(dir<0&&Math.abs(i)!==1)continue
   cyl(x+u,5.16,front,.48,8.82,0xfff0d0)
   for(const y of [1,9.31]){
    cyl(x+u,y,front,.65,.34,ivory)
    cyl(x+u,y+(y>5?-.24:.24),front,.555,.17,cream)
   }
   line(u,.72,3.58,1.36,.34,1.36,granite)
  }
  line(0,9.78,2.04,width+2.7,.58,5.06,ivory)
  if(dir<0){
   const points=[],idx=[]
   for(let i=0;i<=48;i++){
    const u=i/24-1
    points.push(u*17.8,9.26+3.67*u*u,195.18,u*17.8,13.11,195.18)
    if(i){const j=2*i;idx.push(j-2,j-1,j,j,j-1,j+1)}
   }
   put(geo(points,idx),ivory,340,0,0,1,1,1,0,0,0,new T.MeshLambertMaterial({side:T.DoubleSide}))
   sign('武韵馆',340,11.54,195.128,7.36,2.16,'#b99145',false,null,pi)
   sign('WU YUN GUAN',340,10.20,195.129,6.7,.627,'#a88442',false,null,pi)
   line(0,10.97,.35,32.91,2.54,.68,clay)
   line(0,14.74,1.18,12.3,3.61,2.51,ivory)
   for(let j=0;j<5;j++)put(new T.TorusGeometry(.655,.076,7,36),[0x27799c,0xe1a02f,0x373b42,0x398254,0xbc4335][j],341.58-j*.79,15.326-j%2*.67,197.334,1,1,1)
   for(const s of [-1,1]){
    line(s*14.83,6.37,1.48,4.8,12.74,3.74,brick)
    line(s*14.83,7.46,3.43,3.435,7.07,.173,ivory)
    line(s*14.83,7.46,3.54,3.133,6.79,.102,0xc3b7a7)
    for(let j=0;j<3;j++){
     const xx=s*14.83+Math.sin(j*4.26)*.49,y=5.1+j*1.79
     cyl(x+xx,y+.748,196.175,.183,.326,0xe4d9c4)
     for(let d of [-1,1]){
      box(x+xx+.27*d,y+.372,196.17,.8,.105,.114,cream,0,undefined,true,0,-.41*d)
      box(x+xx+.195*d,y-.31,196.17,.122,.842,.13,cream,0,undefined,true,0,.52*d)
     }
     box(x+xx,y+.162,196.17,.342,.657,.13,cream,0,undefined,true,0,.21*s)
    }
   }
  }else{
  line(0,11.14,1.98,width+1.92,2.21,4.23,clay)
  line(0,12.23,2.02,width+2.8,.37,4.98,cream)
  line(0,12.5,1.96,width+3.4,.22,5.45,ivory)
  line(0,12.71,1.93,width+3.16,.2,5.33,slate)
  // Raised gold lettering reads correctly from the two opposite approaches.
  sign(label,x,11.16,z+dir*4.16,label.length*2.4,2.12,'#ffe3a1',true,null,a)
  }
  for(let i=0;i<5;i++)line(0,.165+.148*i,3.45-.215*i,width+3.8-i*.18,.23,7.57-i*.43,granite)
  for(let s of [-1,1]){
   line(s*(width*.5+1),5.03,1.63,1.42,9.81,3.35,brick)
   line(s*(width*.5+1),.66,4.78,1.5,.86,4.85,granite)
   line(s*(width*.5+1),1.13,4.78,1.6,.15,4.95,ivory)
  }
  if(height>13){
   line(0,(height+12.85)/2,.09,width+.1,height-12.85,.24,glass)
   for(let i=-12;i<=12;i++)line(i*width/24,(height+12.85)/2,.25,.14,height-12.85,.22,ivory)
  }
 }

 // Dining hall. The south wall is half a drum with a shallow annular tiled roof.
 const count=20, angle=pi/count, mid=118, radius=30
 const semi=new T.CylinderGeometry(1,1,1,count,1,false,-pi/2,pi)
 const dome=new T.CylinderGeometry(.74,1,1,count,1,false,-pi/2,pi)
 const arc=(shape,y,h,r,color)=>put(shape,color,340,y,mid,r,h,r)
 const ring=(y,h,r,color)=>{
  arc(semi,y,h,r,color)
  box(340,y,(mid+86)/2,r*2,h,mid-86,color)
 }
 ring(5.45,10.9,radius,brick)
 ring(.51,.81,30.23,granite)
 ring(5.48,.24,30.25,ivory)
 ring(10.69,.54,30.45,ivory)
 ring(11.03,.23,31.25,cream)
 arc(dome,12.21,2.21,31.13,slate)
 arc(semi,13.36,.19,23.14,0xe7e7dd)
 const paneR=radius*Math.cos(angle/2)+.046
 for(let i=0;i<count;i++){
  const a=-pi/2+(i+.5)*angle, s=Math.sin(a), c=Math.cos(a)
  if(Math.abs(a)>.45)face(340+paneR*s,5.62,mid+paneR*c,2*radius*Math.sin(angle/2)-.04,9.86,bay,a)
  for(let r of [29.8,27.24,24.7]){
   let y=11.105+(31.13-r)*2.21/(.26*31.13)
   box(340+r*s,y,mid+r*c,2*r*Math.tan(angle/2),.115,.12,0x718397,a)
  }
 }
 for(let i=0;i<=count;i++){
  const a=-pi/2+i*angle, s=Math.sin(a), c=Math.cos(a)
  box(340+27.09*s,12.23,mid+27.09*c,.17,.18,8.48,0x8f9ea5,a,undefined,false,.266)
  if(Math.abs(a)>.45)box(340+30.02*s,5.65,mid+30.02*c,.31,9.54,.28,cream,a)
 }
 box(340,11.34,102,60.66,.54,32.02,slate)
 box(340,12.39,103,46,1.87,30.22,0xe0e0d5)
 for(let j=0;j<12;j++)face(312.5+j*5,5.62,85.95,4.94,9.86,bay,pi)
 for(const s of [-1,1]){
  for(let j=0;j<5;j++)face(340+s*30.05,5.62,88.36+j*4.75,4.71,9.86,bay,s*pi/2)
  const xx=340+s*27.29
  box(xx,6.69,110.6,7.51,13.38,8.18,brick)
  face(xx+s*3.81,6.65,110.6,7.98,12.24,arch,s*pi/2)
  for(const d of [-1,1])face(xx,6.65,110.6+d*4.14,7.41,12.24,arch,d===1?0:pi)
  for(const [y,w,h,color] of [[.55,7.88,.61,granite],[12.76,7.91,.25,cream],[13.3,8.14,.68,ivory],[13.83,8.88,.4,cream],[14.11,9.12,.19,ivory]])
   box(xx,y,110.6,w,h,w+.67,color)
  for(let j=0;j<=5;j++)box(xx+s*4.13,13.28,107.22+1.36*j,.5,.52,.22,cream)
 }
 // A skylight sits inside the curved roof's upper lip.
 box(340,13.5,118,11.6,.48,9.27,cream)
 box(340,13.79,118,11.23,.21,8.98,0x65889c)
 for(let i=-4;i<=4;i++)box(340+i*1.34,13.96,118,.095,.17,9.04,ivory)
 for(let i=-3;i<=3;i++)box(340,13.94,118+1.47*i,11.25,.17,.1,steel)
 box(340,5.33,147.04,26.18,10.66,8.76,brick)
 for(let s of [-1,1])for(let j=0;j<2;j++)face(340+s*13.14,5.52,145.36+3.98*j,3.94,9.53,bay,s*pi/2)
 entrance(151.42,1,23.5,12.8,'三味堂')
 ao(340,114,86,83)
 ao(340,148,49,25)

 // Wuyun Hall has a broad, gently bowed standing-seam roof. Bend each
 // roof strip to its exact chord, including the exposed soffit and fascia.
 const center=230.5, roof=z=>20.86-3.3*(z/26)**2
 box(340,8.65,center,79.94,17.3,49,brick)
 for(const [y,h,color] of [[.59,.82,granite],[5.47,.31,ivory],[16.94,.45,cream]])
  box(340,y,center,80.44,h,49.56,color)
 for(const s of [-1,1]){
  for(let j=0;j<16;j++){
   const u=(j-7.5)*5
   if(s===-1&&Math.abs(u)<19)continue
   face(340+u,8.73,center+s*24.55,4.91,15.77,sports,s===1?0:pi)
   box(340+u+s*2.44,9.18,center+s*24.57,.32,15.83,.34,cream)
  }
  for(let j=0;j<8;j++){
   let z=center+(j-3.5)*6.1
   face(340+s*40.02,8.73,z,6.03,15.75,sports,s*pi/2)
   box(340+s*40.06,8.61,z+3.05,.37,16.27,.27,ivory)
  }
 }
 for(let i=-8;i<8;i++){
  const dz=26/8, z=(i+.5)*dz, y=(roof(z-dz/2)+roof(z+dz/2))/2
  const slope=Math.atan((roof(z-dz/2)-roof(z+dz/2))/dz)
  const length=dz/Math.cos(slope)
  const strip=(x,dy,w,h,color)=>box(x,y+dy,center+z,w,h,length+.026,color,0,undefined,true,slope)
  strip(340,-1.9,79.91,3.42,0x424e58)
  strip(340,-.05,86,.51,0x609dce)
  for(let s of [-1,1]){
   strip(340+s*42.98,-.055,.33,.65,0xbcc7cc)
   strip(340+s*39.7,-.49,.81,.34,0xb8c5c6)
  }
 }
 // Standing seams across the span and knee braces below both projecting ends.
 for(let i=-8;i<=8;i++){
  const z=i*3.25, y=roof(z)
  box(340,y+.23,center+z,85.96,.107,.125,0x83b4d5)
  for(const s of [-1,1]){
   box(340+s*41.37,y-1.48,center+z,3.8,.32,.24,ivory,0,undefined,true,0,s*.598)
   box(340+s*40.21,y-1.49,center+z,.32,2.62,.28,steel)
  }
 }
 for(let i=-1;i<=1;i++){
  const x=340+i*8.49
  box(x,21.03,center,8.42,.61,4.62,0x586b79)
  box(x,21.4,center,8.22,.16,4.44,0x7194aa)
  for(let j=-3;j<=3;j++)box(x+j*1.34,21.51,center,.12,.15,4.5,0xcdd4d2)
  for(let j=-1;j<=1;j++)box(x,21.54,center+j*2.14,8.32,.11,.15,0xcdd4d2)
 }
 // North lobby opens directly toward the dining hall across the lawn.
 box(340,8.59,203.13,39.93,17.18,6.49,brick)
 for(let s of [-1,1]){
  face(340+s*20.02,8.61,203,6.05,15.66,arch,s*pi/2)
  box(340+s*18.8,8.57,199.8,2.12,17.14,1.81,brick)
  for(let y of [1,12.55,16.93])box(340+s*18.8,y,199.8,2.83,.48,2.46,cream)
 }
 box(340,17.3,202.93,41.21,.56,8.18,ivory)
 box(340,17.72,202.87,41.72,.32,8.77,slate)
 entrance(199.885,-1,33,16.94,'武韵馆')
 ao(340,center,109,79)
 ao(340,202,53,30)
}
