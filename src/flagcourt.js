import * as T from 'three'
import {canvas,map,rng,geo,pi,tau} from './kit.js'

// One continuous granite face. Front projection keeps the grain and any
// lettering attached to the rock, including during close passes and orbits.
function granite(){
 const c=canvas(1024,512),img=c.createImageData(1024,512),random=rng(504)
 const grid=Float32Array.from({length:256*256},()=>random()-.5)
 const at=(x,y)=>grid[(x&255)+((y&255)<<8)]
 const mix=(a,b,t)=>a+t*(b-a)
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  return mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),v)
 }
 for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
  const v=y+x*.19+noise(x/171,y/90)*39
  const ochre=noise(x/117,v/33),grain=noise(x/6,y/5)
  const vein=Math.abs(ochre+.37*noise(x/38,v/11)+grain*.16)
  const quartz=random(),fleck=quartz<.045?-61:quartz>.944?46:0
  const tone=ochre*32+noise(x/39,y/25)*26+grain*41+fleck+(random()-.5)*51+Math.max(0,1-vein*19)*23
  const i=4*(y*1024+x)
  img.data[i]=183+tone;img.data[i+1]=145+tone;img.data[i+2]=92+tone-ochre*24;img.data[i+3]=255
 }
 c.putImageData(img,0,0)
 // The same embedded calligraphy subset is used for the plaza and main hall.
 c.font='139px LXBrush';c.textAlign='center';c.textBaseline='middle'
 for(const [i,ch] of [...'弘毅'].entries()){
  const x=427+165*i,y=270-3*i
  c.fillStyle='#f3d499';c.fillText(ch,x+1.7,y+2.7)
  c.fillStyle='#4a2a22';c.fillText(ch,x-1.4,y-1.9)
  c.fillStyle='#9c2b2be0';c.fillText(ch,x,y)
 }
 return map(c)
}
function boulder(k,x,z){
 // Left shoulder is higher. The right side falls in two broad planes.
 const outline=[[-2.38,.04],[-2.53,.32],[-2.46,.565],[-2.07,.948],[-1.39,1.826],
  [-.95,2.154],[-.71,2.172],[-.15,2.139],[.18,2.093],[.48,1.985],
  [1.11,1.81],[1.75,1.76],[2.10,1.574],[2.195,1.327],[2.25,1.04],
  [2.46,.72],[2.51,.264],[2.29,.019],[1.58,-.043],[.3,-.096],[-1.68,-.063]]
 const curve=new T.CatmullRomCurve3(outline.map(([a,b])=>new T.Vector3(a,b,0)),true)
 const pos=[],uv=[],indices=[],colors=[],count=104
 const rings=[[0,.81],[.32,.79],[.62,.753],[.78,.714],[.87,.67],[.936,.534],[.984,.316],[1,.124],[.99,-.16],[.94,-.439],[.81,-.71],[.55,-.797],[.23,-.84],[0,-.864]]
 const rim=curve.getSpacedPoints(count)
 for(let j=0;j<rings.length;j++)for(let i=0;i<count;i++){
  const [r,d]=rings[j],edge=rim[i],a=tau*i/count
  const sx=edge.x*r,sy=.972+(edge.y-.972)*r
  const ridge=Math.sin(7*a+.63*d)+.44*Math.sin(19*a+1.23*d)+.2*Math.sin(31*a+d*4)
  const rough=r*(.013+.016*r**4)*ridge
  const X=sx+rough,Y=sy+.73*rough
  const Z=d+.067*X-.10*(Y-.92)+r*.014*Math.sin(3*X+6*Y)+r**4*(.087*ridge+.056*Math.cos(a*3+d))
  pos.push(X,Y,Z)
  uv.push(.5+(X+Math.sign(X)*Math.min(0,d-.51)*-.21)/5.9, .12+(Y+(Y>.98?-1:1)*Math.min(0,d-.5)*.21)/2.8)
  const b=.70+.30*Math.min(1,Math.max(0,Y*1.93))+rough*1.43
  colors.push(b,b,b)
  if(!j)continue
  const p=(j-1)*count+i,q=(j-1)*count+(i+1)%count
  if(j>1)indices.push(p,q,p+count)
  if(j<rings.length-1)indices.push(q,q+count,p+count)
 }
 const g=geo(pos,indices,uv,colors)
 const rock=new T.Mesh(g,new T.MeshLambertMaterial({map:granite(),vertexColors:true}))
 rock.position.set(x,.46,z);rock.castShadow=rock.receiveShadow=true
 k.scene.add(rock)
}
export function flagCourt(k,X,Z){
 const {box,ao,cyl,orb,put}=k
 const ivory=0xd9d7cf,trim=0xe6e2da,base=0x716f6b
 // Railings run around all four edges, with a rectangular opening in each bay.
 const half=4.12,gap=.99,top=.723
 box(X,.409,Z,half*2,.5,half*2,base)
 box(X,.687,Z,half*2+.09,.088,half*2+.09,0xb5afa6)
 ao(X,Z,14.6,13.7,.181)
 const posts=new Set()
 function post(x,z,y,h=1.06){
  const key=x.toFixed(3)+','+z.toFixed(3)
  if(posts.has(key))return
  posts.add(key)
  box(x,y+h*.49,z,.205,h,.205,ivory)
  box(x,y+.068,z,.246,.151,.246,trim)
  box(x,y+h-.151,z,.235,.058,.235,trim)
  box(x,y+h-.084,z,.206,.059,.206,0xabaaa2)
  box(x,y+h-.016,z,.238,.093,.238,trim)
  box(x,y+h+.067,z,.211,.087,.211,ivory)
  box(x,y+h+.123,z,.167,.031,.167,trim)
 }
 for(let f=0;f<4;f++){
  const a=f*pi/2,dx=Math.cos(a),dz=-Math.sin(a)
  function pt(u,v){return [X+u*dx-v*dz,Z+v*dx+u*dz]}
  function bar(u,v,y,w,h,d,col,tilt=0){const [x,z]=pt(u,v);box(x,y,z,w,h,d,col,a,undefined,true,tilt)}
  const front=half-.125,span=(front-gap)/3
  for(let side of [-1,1]){
   for(let i=0;i<=3;i++){
    post(...pt(side*(gap+span*i),front),top)
    if(i===3)break
    const u=side*(gap+span*(i+.5))
    bar(u,front,top+.805,span,.122,.161,trim)
    bar(u,front,top+.665,span,.152,.112,ivory)
    bar(u,front,top+.108,span,.109,.16,ivory)
    for(const sign of [-1,1]){
     bar(u+sign*span*.312,front,top+.36,.099,.48,.115,ivory)
     bar(u+sign*span*.197,front,top+.375,.064,.315,.086,trim)
    }
    for(const h of [.236,.515])bar(u,front,top+h,.423,.066,.086,trim)
   }
   post(...pt(side*gap,front+1.234),.164,.84)
   for(const y of [.928,1.205])bar(side*gap,front+.615,y,.139,.113,1.411,ivory,.524)
  }
  for(let i=0;i<4;i++){
   bar(0,half+.14+i*.294,.65-.14*i,1.96,.157,.30,i%2?0xc1bbb2:0xb0a9a0)
  }
 }
 for(let j=0;j<3;j++)box(X,.785+j*.145,Z,1.71-j*.36,.163,1.71-j*.36,0x958f85)
 for(let j=0;j<3;j++)cyl(X,1.22+.106*j,Z,.297-j*.063,.107,0xd3d4ce)
 cyl(X+.144,10.62,Z,.012,18.62,0x939694)
 // Rectangular granite-edged island, ahead of the steps on the gate side.
 const z=Z+9.62
 box(X,.319,z,6.1,.32,5.34,0x999b99)
 box(X,.47,z,6.139,.05,5.38,0xc2c1bb)
 box(X,.497,z,5.845,.055,5.09,0x77a23b)
 for(let s of [-1,1]){
  for(let j=-2;j<=2;j++)box(X+j*1.16,.334,z+s*2.674,.013,.271,.015,0x717073)
  for(let j=-2;j<=2;j++)box(X+s*3.052,.334,z+j*1.035,.014,.27,.014,0x777773)
 }
 ao(X,z-.18,6.82,3.89,.537)
 const grass=rng(434),leaf=new T.IcosahedronGeometry(1,0)
 for(let i=0;i<780;i++){
  const a=grass()*5.78-2.89,b=grass()*5.03-2.515
  if(Math.abs(a)<2.1&&Math.abs(b)<.93)continue
  put(leaf,grass()>.5?0x638733:0x96b84a,X+a,.539,z+b,.028,.033+grass()*.045,.021,grass()*pi,.51,0,undefined,false)
 }
 boulder(k,X,z-.32)
 // Radial fronds are visible behind the stone from the teaching wings.
 for(const side of [-1,1]){
  const x=X+side*1.94
  cyl(x,.775,z-1.583,.154,.512,0x64543c)
  for(let i=0;i<19;i++){
   const a=i*2.4,l=.54+.36*grass(),h=.38+.53*grass()
   for(let j=0;j<4;j++){
    const u=(j+.5)/4,p=u*l
    const y=.93+h*(1.74*u-1.11*u*u)
    put(leaf,j%2?0x245b34:0x356638,x+p*Math.sin(a),y,z-1.583+p*Math.cos(a),.103,.052,.225,a,-Math.atan(h*(1.74-2.22*u)/l))
   }
  }
 }
}
