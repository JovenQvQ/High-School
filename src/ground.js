import {landscape,sitePlan} from './precinct.js'
import {courts} from './courts.js'
import * as T from 'three'
import {r,tau,pi,V,C,canvas,map,geo} from './kit.js'
function leaves(detailed){
 const points=[],indices=[],colors=[]
 function puff(x,y,z,s,detail){
  let g=new T.IcosahedronGeometry(1,detail),v=g.attributes.position
  const shift=.86+r()*.2
  for(let i=0;i<v.count;i++){
   const a=v.getX(i),b=v.getY(i),c=v.getZ(i),m=1+.16*Math.sin(37*a+15*c+13*b)
   const Y=y+b*s*m
   points.push(x+a*s*m,Y,z+c*s*m)
   let u=Math.min(1.26,Math.max(.18,.58+b*.24+Y*.61+c*.045-a*.022))*shift
   colors.push(u*(1+Y*.18),u,u*(1-Y*.22))
  }
 }
 puff(0,0,0,.76,1)
 let count=detailed?16:6
 for(let j=0;j<count;j++){
  const a=2.4*j,h=1-j/count*1.65,R=Math.sqrt(1-h*h)*.67
  puff(R*Math.cos(a),h*.62,R*Math.sin(a),.36+r()*.19,detailed?1:0)
 }
 let g=geo(points,null,null,colors)
 const normals=g.attributes.normal,p=g.attributes.position
 for(let j=0;j<p.count;j++){
  let v=new V().fromBufferAttribute(normals,j).lerp(new V().fromBufferAttribute(p,j).normalize(),.59).normalize()
  normals.setXYZ(j,v.x,v.y,v.z)
 }
 return g
}
export function grounds(k){
 const {scene,box,slab,face,put,cyl,ao,orb,sign,noiseTex,base}=k
 function repeated(c,nx,nz){
  let tex=map(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(nx,nz)
  return new T.MeshLambertMaterial({map:tex})
 }
 const paving=noiseTex(512,11)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  let a=i*64,b=j*64
  paving.fillStyle='rgba(120,100,80,'+r()*.11+')';paving.fillRect(a,b,64,64)
  paving.strokeStyle='#bdbdb3';paving.lineWidth=1.2;paving.strokeRect(a,b,64,64)
 }
 paving.strokeStyle='#adaea7';paving.lineWidth=4;paving.strokeRect(0,0,512,512)
 const park=noiseTex(512,45)
 for(let j=0;j<9000;j++){park.fillStyle='rgba(88,140,45,'+(.05+r()*.15)+')';park.fillRect(r()*512,r()*512,r()*13,r()*10)}
 slab(220,-1,130,2900,2900,repeated(park,120,120),0x7d9e58)
 sitePlan(k)
 // In front of the classroom arcades, the paved plaza is separated from
 // the buildings by two asphalt drives. Keep the south gate approach open.
 slab(165,.16,134,62,148,repeated(paving,8,19),0xeee8dc)
 slab(165,.14,226,76,36,repeated(paving,10,5),0xece6da)
 for(let s of [-1,1]){
  slab(165+s*69.5,.12,214,63,19,repeated(paving,8,2),0xe4dfd3)
  for(let a of [12,25.15])for(let dx of [0,.65])
   box(165+s*(a+dx),.167,137,.26,.018,144,0xaea89d,0,base,false)
  for(let z of [88,128,160,190])
   box(165+s*21.4,.169,z,18.9,.02,.33,0xaaa89d,0,base,false)
 }
 const crown=[leaves(true),leaves(false)],mat=new T.MeshLambertMaterial({vertexColors:true}),trunk=0x674b33
 const greens=[0x68a144,0x7ca943,0x54883d,0x9bbb42,0x558a41,0x669b39,0x86ad46,0x357647,0x5f994e,0x90b445,0x85ad35]
 const tone=()=>greens[Math.floor(r()*greens.length)]
 function tree(x,z,h,style=0,col=tone()){
  let rad=h*(style===2?.182:.29+r()*.10),height=h*(style===2?.445:.36),y=h-height*.93
  cyl(x,y*.45,z,h*.022,y*.92,trunk)
  if(style!==1)for(let side of [-1,1])box(x+side*h*.084,h*.364,z,h*.025,h*.33,h*.025,trunk,r()*.7,base,true,0,-side*.62)
  put(crown[style===1?1:0],col,x,y,z,rad,height,rad,r()*tau,0,0,mat)
  if(style!==1)ao(x,z,rad*3,rad*3,.207)
 }
 function bush(x,z,w,h,d,col=tone()){put(crown[1],col,x,h*.73+.22,z,w,h,d,0,0,0,mat)}
 const flowers=new T.IcosahedronGeometry(1,0)
 // Camphors, red-tip hedges and granite curbs flank the central promenade.
 // Gaps align with the crosswalks between opposite teaching wings.
 for(let s of [-1,1]){
  const x=165+s*19.6
  for(const [z,d] of [[108,27],[144,24],[175.5,22]]){
   box(x,.275,z,8.48,.42,d,0xb7b1a6)
   box(x,.51,z,8.55,.1,d+.08,0xd4cebd)
   box(x,.55,z,8.06,.12,d-.42,0x83ac51)
   for(const side of [-1,1]){
    const xx=x+side*3.63
    box(xx,.855,z,.84,.58,d-.63,0x638633)
    box(x,.86,z+side*(d/2-.68),7.2,.59,.91,0x678a36)
    for(let j=0;j<d-1;j+=1.35){
     let zz=z-d/2+.8+j
     bush(xx,zz,.6,.82+r()*.1,.85,r()>.68?0x8b9941:0x659639)
     if(side===s&&r()<.68)bush(xx,zz+.18,.52,.89,.71,r()<.43?0xaa5b35:0x8f6c31)
    }
   }
   for(let j=-1;j<=1;j++){
    let zz=z+j*(d/2-4.1),X=x+s*(j===0?.62:-.21)
    tree(X,zz,7.7+r()*2.2,0)
    bush(X+1.3,zz+1,1.8,1.23,1.7)
    bush(X-1.4,zz-.95,1.51,1.11,1.68)
   }
   for(let j=0;j<44;j++)put(flowers,r()<.34?0xffbd16:0xed4b28,165+s*(16.61+r()*1.5),.82,z+(r()-.5)*(d-2.2),.24,.28,.25)
  }
  // Five lanterns on a white standard, set into a round planter.
  for(let Z of [100,119,136,151,169,184]){
   const X=165+s*25.32
   cyl(X,.36,Z,1.15,.41,0xa7a093)
   cyl(X,.595,Z,1.19,.12,0xc8bba1)
   cyl(X,.735,Z,1.05,.23,0x648838)
   for(let j=0;j<7;j++)bush(X+.71*Math.cos(j*.9),Z+.71*Math.sin(j*.9),.42,.61,.41,0x70903a)
   cyl(X,3.22,Z,.095,5.93,0xf2e7d4);cyl(X,1.03,Z,.2,.91,0xd4c6a9)
   for(let h of [1.49,5.29,5.41,5.75,6.02])cyl(X,h,Z,.15,.081,0x9e835d)
   orb(X,6.4,Z,.235,.6,.235,0xffe499)
   for(let j=0;j<4;j++){
    const a=pi/2*j,dx=Math.sin(a),dz=Math.cos(a)
    const rod=(p,y,depth,thick,tilt)=>box(X+dx*p,y,Z+dz*p,.084,thick,depth,0x9c845d,a,base,true,tilt)
    rod(.305,5.42,.65,.093,-.12);rod(.73,5.61,.47,.1,-.86)
    cyl(X+.865*dx,5.84,Z+.865*dz,.136,.145,0x88734c)
    orb(X+.885*dx,6.13,Z+.885*dz,.186,.44,.184,0xffe8a1,a,-.21)
   }
  }
  for(let j=0;j<18;j++)tree(165+s*(55+r()*69),222+6*r(),6+r()*7.5)
 }
 for(let z=86;z<197;z+=7)for(let x of [21,304.1])if((x===21||z<169)&&![108,146,184].some(center=>Math.abs(center-z)<4))tree(x+r()*.45,z,5.7+3*r(),2)
 for(let j=0;j<47;j++){
  tree(4+j*9.6,1,8+7*r(),1)
  if(j<31&&(j<15||j>21)&&j!==26)tree(4+j*9.6,66,5+5*r(),1)
 }
 landscape(k,tree,bush,(x,z)=>repeated(paving,x,z))
 courts(k)
 for(let i=0;i<44;i++){
  const x=i*5.7+170,z=266+(x-165)*.395
  tree(x,z+24,6+r()*6,1)
  if(x>227&&x<408)tree(x,z-25,6+r()*4,1)
 }
 // Dense trees at the city edge and rows of cool shade along the perimeter.
 for(let j=0;j<7;j++)for(let i=0;i<50;i++){
  let x=-154+i*15+10*r(),z=-12-r()*198
  tree(x,z,15+r()*21,1)
 }
 for(let i=0;i<38;i++)tree(562+r()*10,32+i*10,9+10*r(),1)
 for(let j=0;j<330;j++){
  let x=r()*1050-294,z=r()*800-295
  if(x<-48||z<-10||z>478||x>610||(x<328&&z>300))tree(x,z,10+r()*21,1)
 }
 // Plaza, seasonal flower beds, stone figure and flag
 slab(165,.15,246.5,84,5,repeated(paving,9,1),0xe5ddca)
 for(let s of [-1,1]){
  for(let j=1;j<10;j++){
   const X=165+s*(j===1?45.6:47+j*8.5)
   if(j>1)tree(X,194+r()*3,6+4*r())
   tree(X,233+r()*2,6+3*r(),2)
  }
  for(let j=0;j<38;j++)bush(165+s*(47+2.2*j),229,1.9,1.27,1.27)
 }
 const X=165,Z=160
 cyl(X,.35,Z,9,.39,0xd1c8b5);cyl(X,.57,Z,8.7,.13,0x61843a);cyl(X,.65,Z,5.76,.16,0xebe4d8)
 for(let i=0;i<1340;i++){
  let a=r()*tau,R=5.83+r()*2.83
  if(Math.abs(Math.cos(a))<.164)continue
  put(flowers,R>7.82?(r()<.4?0xff9e05:0xffcb18):(r()<.5?0xe22d12:0xfc391d),X+Math.cos(a)*R,.77+r()*.18,Z+Math.sin(a)*R,.26,.29,.22)
 }
 for(let s of [-1,1])box(X,.605,Z+s*7.1,2.45,.19,4.2,0xe8e1d7)
 box(X,.93,Z,3.9,.52,3.25,0xd6cfc5);box(X,1.34,Z,3.29,.4,2.68,0xeae6df)
 const marble=0xfff9eb
 const g=new T.LatheGeometry([[.01,.04],[.97,.05],[.74,.65],[.79,1.22],[.71,2.35],[.8,3.13],[.65,3.46],[.32,3.71],[.01,3.74]].map(([x,y])=>new T.Vector2(x,y)),24)
 put(g,marble,X,1.45,Z,1,1,.81)
 for(let s of [-1,1]){
  orb(X+s*.74,4.1,Z+.12,.38,1.04,.43,marble,0,-.25,s*.084)
  orb(X+s*.47,4.21,Z+.56,.38,.34,.61,marble,s*.95,.13)
  orb(X+s*.31,2.7,Z+.48,.16,1.15,.087,marble,0,-.09,.2)
 }
 orb(X,5.34,Z+.11,.393,.52,.42,marble)
 orb(X,5.84,Z-.05,.292,.16,.29,marble)
 orb(X,5.03,Z+.43,.245,.58,.147,marble,0,-.14)
 orb(X,5.33,Z+.51,.068,.1,.092,marble)
 for(let j=0;j<3;j++)box(X,.29+j*.19,103,6-.54*j,.21,4.6-j*.5,0xc7c0b5)
 cyl(X,10.42,103,.11,20,0xcbc8bb);orb(X,20.5,103,.156,.156,.156,0xf7c349)
 const f=canvas(600,400);f.fillStyle='#ee1712';f.fillRect(0,0,600,400);f.fillStyle='#ffdf00'
 for(let [x,y,R,A] of [[100,100,60,0],[200,40,20,0],[240,80,20,0],[240,140,20,0],[200,180,20,0]]){
  if(R===20)A=Math.atan2(100-y,100-x)+pi/2
  f.beginPath()
  for(let i=0;i<10;i++){let a=i*pi/5+A,h=i%2?R*.382:R;f.lineTo(x+h*Math.sin(a),y-h*Math.cos(a))}f.closePath();f.fill()
 }
 const cloth=new T.PlaneGeometry(5.7,3.8,35,7)
 const flag=new T.Mesh(cloth,new T.MeshLambertMaterial({map:map(f),side:T.DoubleSide}))
 flag.position.set(165,18.35,103);scene.add(flag)
 return (t)=>{
  let p=cloth.attributes.position,uv=cloth.attributes.uv
  for(let i=0;i<p.count;i++){
   let u=uv.getX(i),v=uv.getY(i),a=8*u-4.1*t+v*.9
   p.setXYZ(i,u*5.46+.09,(v-.5)*3.8-.61*u+.23*u*Math.cos(a),u*(.66*Math.sin(a)+.26*Math.cos(1.93*a))+u*.47)
  }
  p.needsUpdate=true;cloth.computeVertexNormals()
 }
}
