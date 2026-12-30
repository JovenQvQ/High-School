import * as T from 'three'
import {rng,pi,tau,geo} from './kit.js'

// Four-post garden shelter. Local +Z is the open side, facing the path.
export function pavilion(k,tree,bush){
 const {box,put,ao,base}=k,rand=rng(1427)
 const X=404,Z=96.6
 const wood=0x5d4031,oak=0x764e34,shadow=0x382c25
 const block=(x,y,z,w,h,d,c,a=0)=>box(X+x,y,Z+z,w,h,d,c,a)
 const stick=new T.CylinderGeometry(1,1,1,7)
 function rod(p,q,r,c){
  const a=new T.Vector3(...p),b=new T.Vector3(...q),dir=b.clone().sub(a)
  const l=dir.length(),m=a.lerp(b,.5),rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()),'YXZ')
  put(stick,c,X+m.x,m.y,Z+m.z,r,l,r,rot.y,rot.x,rot.z)
 }
 ao(X,Z,13,11,.034)
 block(0,.221,0,8.35,.45,6.66,0x52565a)
 const slate=[0x676d70,0x51585c,0x8d8d83,0x757775,0x83786b,0x424e53,0x696762]
 for(let y=0;y<3;y++)for(let s of [-1,1]){
  for(let j=0;j<13;j++)block((j-6)*.643,.081+.145*y,s*3.35,.629,.136,.068,slate[Math.floor(rand()*7)])
  for(let j=0;j<10;j++)block(s*4.184,.081+.145*y,(j-4.5)*.668,.064,.136,.653,slate[Math.floor(rand()*7)])
 }
 block(0,.483,0,8.54,.09,6.82,0xb9b6a8)
 for(let i=-2;i<=2;i++)block(i*1.69,.54,0,1.682,.031,6.77,0xc9c5b7)
 for(let j=0;j<2;j++)block(0,.108+j*.095,4.056-j*.467,1.82,.214+j*.169,.47,0xd8d2c0)
 for(let i=0;i<7;i++)for(let s of [-1,1]){
  const z=4.73+i*.846,x=.46*s+Math.max(0,i-3)**2*.127
  block(x,.029,z,.836,.09,.707,rand()>.5?0xd9d6c9:0xcac6b6,i>3?(i-3)*.14:0)
 }
 for(let s of [-1,1])for(let t of [-1,1]){
  block(2.69*s,1.986,2.23*t,.237,2.88,.237,wood)
  block(2.69*s,.625,2.23*t,.253,.15,.253,shadow)
  for(let y of [1.475,3.016,3.275])block(2.69*s,y,2.23*t,.288,.08,.288,oak)
  rod([2.69*s,2.788,2.23*t],[2.15*s,3.257,2.23*t],.065,wood)
  rod([2.69*s,2.788,2.23*t],[2.69*s,3.257,1.67*t],.065,wood)
 }
 for(let s of [-1,1]){
  block(s*2.69,3.26,0,.182,.198,5.86,wood)
  block(0,3.26,s*2.23,6.64,.198,.18,wood)
  block(s*3.315,3.32,0,.096,.215,5.87,shadow)
  block(0,3.32,s*2.89,6.68,.215,.092,shadow)
 }
 for(let i=-7;i<=7;i++)block(i*.432,3.33,0,.086,.102,5.68,oak)
 // Slatted bench backs bend outwards towards the handrail.
 for(let wall=0;wall<3;wall++){
  const a=(wall-1)*pi/2,l=wall===1?5.39:4.44
  const at=(x,y,z)=>{
   const d=z-(wall===1?2.24:2.69)
   return [x*Math.cos(a)+d*Math.sin(a),y,d*Math.cos(a)-x*Math.sin(a)]
  }
  const seat=(x,y,z,w,h,d,c)=>block(...at(x,y,z),w,h,d,c,a)
  for(let j=-2;j<=2;j++)seat(j*l/5,.768,.155,.145,.46,.39,wood)
  for(let j=0;j<4;j++)seat(0,1,.35-j*.124,l,.079,.114,j%2?wood:oak)
  seat(0,1.483,-.14,l,.077,.124,oak)
  const n=Math.floor(l/.195)
  for(let i=1;i<n;i++){
   const x=l*(i/n-.5)
   rod(at(x,1,.103),at(x,1.225,-.063),.03,wood)
   rod(at(x,1.225,-.063),at(x,1.463,-.133),.03,wood)
  }
 }
 const points=[],idx=[]
 for(let i=0;i<4;i++){
  const x=i===0||i===3?-3.37:3.37,z=i<2?-2.964:2.964
  const end=x*.142
  points.push(x,3.42,z,end,4.383,0)
  const a=2*i,b=(a+2)%8
  idx.push(a,a+1,b,b,a+1,b+1)
  rod([x,3.472,z],[end,4.427,0],.07,0x40464c)
 }
 const roof=geo(points,idx)
 put(roof,0x39434a,X,0,Z,1,1,1,0,0,0,new T.MeshLambertMaterial({side:T.DoubleSide}))
 block(0,4.418,0,1.11,.134,.157,0x313639)
 for(const s of [-1,1]){
  block(s*.492,4.523,0,.131,.136,.139,0x56463a)
  for(let j=-11;j<=11;j++){
   const t=j/11
   rod([3.345*t,3.44,2.95*s],[.475*t,4.406,0],.014,0x535b5f)
   rod([3.35*s,3.44,2.95*t],[.48*s,4.406,0],.014,0x535b5f)
  }
 }
 // Bamboo grove with segmented culms and narrow pointed leaves.
 const leaf=new T.OctahedronGeometry()
 for(let i=0;i<96;i++){
  const x=rand()*16-8,z=-4.12-rand()*3.43,h=3.53+rand()*4.28,dx=rand()*1.31-.65
  rod([x,0,z],[x+dx,h,z],.038,0x687939)
  for(let j=0;j<10;j++){
   const p=(j+.6)/10,y=h*p,u=x+p*dx
   block(u,y,z,.089,.044,.089,0x536431)
   if(j<3)continue
   const a=j*2.4+i*.53
   rod([u,y,z],[u+Math.cos(a)*.7,y+.25,z+Math.sin(a)*.74],.014,0x586931)
   for(let n=0;n<4;n++){
    const t=.28+.13*n
    put(leaf,n%2?0x63842e:0x446e32,X+u+t*Math.cos(a),y+t*.37,Z+z+t*Math.sin(a),.074,.037,.327,pi/2-a+rand()-.5,.15+rand()*.46,0,base,false)
   }
  }
 }
 // Keep the centre of the loop open, with trees dense along the building edge.
 const copse=(x,z,h)=>{
  tree(x,z,h,0)
  bush(x-1.1,z+.86,1.48,.83,1.26)
  bush(x+1.34,z-.82,1.33,.61,1.42)
 }
 for(let j=0;j<14;j++)copse(386+5.28*j,86+rand()*3,8+rand()*4)
 for(let j=0;j<8;j++)copse(387+3.9*j,118+rand()*1.3,6.2+rand()*3)
 for(const [x,z,h] of [[387,97,9],[392,98,7],[394,101,8],[394,114,7],
  [412,93,8],[417,94,8],[438,96,9],[444,101,7],[442,117,7],[437,119,8],
  [424,109,4.3],[431,112,3.66],[462,93,8],[469,97,7],[473,108,8],[475,116,10]])copse(x,z,h)
 for(const [x,z] of [[398,104],[398,99],[410,98],[411,103],[418,112],[421,108],[431,107],[433,111]])
  bush(x,z,.92,.61,.89,0x78923c)
 for(let s of [-1,1]){
  for(let j=0;j<22;j++){
   const a=tau*rand(),x=s*(3.52+rand()*1.1),z=-3.6+rand()*7
   put(leaf,j%2?0x679043:0x86ad45,X+x,.147,Z+z,.094,.233,.073,a,.64,0)
  }
 }
}
