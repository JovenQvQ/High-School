import * as T from 'three'
import { canvas, map, rng } from './kit.js'

const PI = Math.PI
const DECK = .125
const WHITE = '#fff7df'
const STEEL = '#278267'
const FENCE = '#315c4d'

// Paint lines into the playing surface itself. There are no floating decals
// or stacked floors to compete for depth once the camera rises above the site.
function paint(length, width, draw) {
  const ctx = canvas(Math.round(40*length), Math.round(40*width))
  ctx.translate(ctx.canvas.width/2,ctx.canvas.height/2)
  ctx.scale(40,40)
  ctx.strokeStyle = WHITE
  ctx.lineWidth = .086
  draw(ctx)
  const rand = rng(3317)
  for(let i=0; i<length*width*1.3; i++){
    const x = (rand()-.5)*length, z = (rand()-.5)*width
    ctx.fillStyle = i%2 ? 'rgba(253,219,175,.056)' : 'rgba(53,52,37,.048)'
    for(let j=0;j<4;j++)ctx.fillRect(x+rand()*.13,z+rand()*.12,rand()*.33,rand()*.13)
  }
  const tex = map(ctx)
  tex.anisotropy = 16
  return new T.MeshLambertMaterial({map:tex})
}

function paintedHoops(length,width,outer,court,key){
  return paint(length,width,c=>{
    c.fillStyle=outer
    c.fillRect(-length/2,-width/2,length,width)
    c.fillStyle=court
    c.fillRect(-14,-7.5,28,15)
    function circle(x,r,start=-PI,end=PI,fill=false){
      c.beginPath()
      c.arc(x,0,r,start,end)
      if(fill)c.fill()
      c.stroke()
    }
    c.fillStyle=key
    circle(0,1.8,-PI,PI,true)
    c.beginPath()
    c.moveTo(0,-7.5); c.lineTo(0,7.5)
    c.stroke()
    for(let i=0;i<2;i++){
      c.rotate(PI)
      c.fillStyle=key
      c.fillRect(-14,-2.45,5.8,4.9)
      c.strokeRect(-14,-2.45,5.8,4.9)
      circle(-8.2,1.8,-PI/2,PI/2)
      c.setLineDash([.3,.25])
      circle(-8.2,1.8,PI/2,3*PI/2)
      c.setLineDash([])
      circle(-12.425,1.30,-PI/2,PI/2)
      const a=Math.asin(6.6/6.75)
      c.beginPath()
      c.moveTo(-14,-6.6)
      c.arc(-12.425,0,6.75,-a,a)
      c.lineTo(-14,6.6)
      c.stroke()
      for(const s of [-1,1]){
        c.fillStyle=WHITE
        for(let j=0;j<4;j++)c.fillRect(-11.98+j*.88,2.46*s,.085,.23*s)
        c.fillRect(-5.73,s*7.48,.09,.35*s)
      }
    }
    c.strokeRect(-14,-7.5,28,15)
  })
}

export function courts(k){
  const { slab,box,face,cyl,put,base } = k
  const hoop = new T.TorusGeometry(.228,.026,5,20)
  const hoopNet = new T.CylinderGeometry(.219,.137,.412,12,1,true)
  const glass = new T.MeshLambertMaterial({
    color:'#bbdfeb',transparent:true,opacity:.31,side:T.DoubleSide,depthWrite:false
  })
  glass.forceSinglePass=true

  function meshMaterial(color,repeatX,repeatY,thickness,opacity){
    const ctx=canvas(128,128)
    ctx.strokeStyle='#ffffff'
    ctx.lineWidth=thickness
    ctx.beginPath()
    for(let j=-128;j<=128;j+=32){
      ctx.moveTo(0,j);ctx.lineTo(128,j+128)
      ctx.moveTo(0,128+j);ctx.lineTo(128,j)
    }
    ctx.stroke()
    const tex=map(ctx)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.repeat.set(repeatX,repeatY)
    const mat=new T.MeshBasicMaterial({
      color,map:tex,transparent:true,opacity,depthWrite:false,side:T.DoubleSide
    })
    mat.forceSinglePass=true
    return mat
  }
  const cord=meshMaterial('#fffbed',3,1.15,4.5,.93)
  const mesh=meshMaterial(FENCE,7,7,2.5,.81)
  const shortNet=meshMaterial('#303d47',16,2,3.4,.86)

  // Local X is the long axis. The same hardware fits both court orientations.
  function court(cx,cz,length,width,mat,yaw=0){
    const co=Math.cos(yaw),si=Math.sin(yaw)
    const X=(x,z)=>cx+x*co+z*si, Z=(x,z)=>cz-x*si+z*co
    slab(cx,DECK,cz,length,width,mat,0xffffff,yaw)
    function block(x,h,z,w,t,d,color,tilt=0){
      box(X(x,z),DECK+h,Z(x,z),w,t,d,color,yaw,base,true,0,tilt)
    }
    for(const s of [-1,1]){
      const board=s*12.81, rim=s*12.425
      // Green mobile bases with triangular braces, matching the school photos.
      block(s*14.545,.17,0,1.28,.34,1.02,STEEL)
      block(s*14.52,.357,0,1.15,.055,.89,'#4b9f79')
      block(s*14.28,1.55,0,.2,2.92,.218,STEEL)
      block(s*13.617,3.177,0,1.66,.167,.202,STEEL,-s*.354)
      block(s*14.64,.969,0,.103,1.48,.104,STEEL,s*.52)
      block(s*13.51,2.982,0,1.41,.073,.08,'#296d58',-s*.18)
      face(X(board,0),DECK+3.45,Z(board,0),1.80,1.05,glass,yaw+PI/2)
      for(const side of [-1,1]){
        block(board,3.45,side*.9,.059,1.08,.055,WHITE)
        block(board-s*.033,3.275,side*.293,.033,.47,.038,WHITE)
        block(board-s*.033,3.275+side*.225,0,.03,.038,.6,WHITE)
      }
      block(board,3.98,0,.06,.046,1.85,WHITE)
      block(board,2.928,0,.105,.105,1.85,'#58b1a2')
      block(s*12.716,3.05,0,.204,.053,.117,'#e34e28')
      put(hoop,'#ea4e25',X(rim,0),DECK+3.05,Z(rim,0),1,1,1,0,PI/2)
      put(hoopNet,'#ffffff',X(rim,0),DECK+2.833,Z(rim,0),1,1,1,0,0,0,cord,false,false)
    }
  }

  function fence(x,z,l,h,vertical=false){
    const count=Math.ceil(l/3.5), step=l/count
    for(let j=0;j<count;j++){
      const offset=(j+.5)*step-l/2
      face(x+(vertical?0:offset),DECK+h/2,z+(vertical?offset:0),
           step,h-.08,mesh,vertical?PI/2:0)
    }
    for(let j=0;j<=count;j++){
      const offset=j*step-l/2
      const px=x+(vertical?0:offset),pz=z+(vertical?offset:0)
      cyl(px,h*.5+.074,pz,.053,h+.18,FENCE)
      cyl(px,.179,pz,.091,.27,'#526458')
    }
    for(const y of [.177,DECK+h-.045]){
      box(x,y,z,vertical?.065:l,.064,vertical?l:.065,FENCE)
    }
  }

  function perimeter(x,z,w,d,h){
    for(const s of [-1,1]){
      fence(x,z+s*d/2,w,h)
      // Split the sides, leaving open gates partway along each run.
      for(const side of [-1,1]){
        fence(x+s*w/2,z+side*(d/4+.53),d/2-1.46,h,true)
      }
    }
  }

  // Seal the deck edges down to the grass. The edge pieces butt against the
  // painted courts instead of placing a second slab underneath the markings.
  function edging(x,z,w,d){
    const t=.13, col='#bebba6'
    for(const sign of [-1,1]){
      box(x+sign*(w+t)/2,.035,z,t,.18,d,col,0,base,false)
      box(x,.035,z+sign*(d+t)/2,w+2*t,.18,t,col,0,base,false)
    }
  }

  const red=paintedHoops(33,18,'#ba6a54','#84a18b','#c55d4d')
  for(const x of [395,413,431])court(x,151.5,33,18,red,PI/2)
  edging(413,151.5,54,33)
  perimeter(413,151.5,54.36,33.46,3.05)

  const blue=paintedHoops(31,17.6,'#4f89b9','#4278ab','#27558a')
  for(let i=0;i<3;i++)court(400,265+i*17.6,31,17.6,blue)
  edging(400,282.6,31,52.8)
  perimeter(400,282.6,31.48,53.24,3.18)

  const badminton=paint(18,13,c=>{
    c.fillStyle='#cc8265'
    c.fillRect(-9,-6.5,18,13)
    c.fillStyle='#547ca3'
    c.fillRect(-6.7,-3.05,13.4,6.1)
    c.strokeRect(-6.7,-3.05,13.4,6.1)
    c.strokeRect(-6.7,-2.59,13.4,5.18)
    c.fillStyle=WHITE
    for(const s of [-1,1]){
      c.fillRect(s*5.94-.035,-3.05,.07,6.1)
      c.fillRect(s*1.98-.035,-3.05,.07,6.1)
      c.fillRect(s*1.98,-.035,s*4.72,.07)
    }
  })
  const volleyball=paint(12,26,c=>{
    c.fillStyle='#cc8265'
    c.fillRect(-6,-13,12,26)
    c.fillStyle='#537ba4'
    c.fillRect(-4.5,-9,9,18)
    c.strokeRect(-4.5,-9,9,18)
    for(const z of [-3,0,3]){
      c.fillStyle=WHITE
      c.fillRect(-4.5,z-.04,9,.08)
    }
  })
  function net(x,z,span,top,deep,alongZ){
    for(const s of [-1,1]){
      const px=x+(alongZ?0:s*span/2),pz=z+(alongZ?s*span/2:0)
      cyl(px,DECK+top/2,pz,.055,top+.09,STEEL)
      cyl(px,DECK+.125,pz,.16,.25,'#446962')
    }
    face(x,DECK+top-deep/2,z,span,deep,shortNet,alongZ?PI/2:0)
    box(x,DECK+top,z,alongZ?.055:span,.063,alongZ?span:.055,WHITE)
  }
  for(const x of [450,468,486])for(const z of [145,158]){
    slab(x,DECK,z,18,13,badminton)
    net(x,z,6.24,1.55,.76,true)
  }
  slab(501,DECK,151.5,12,26,volleyball)
  net(501,151.5,10.1,2.36,1,false)
  edging(474,151.5,66,26)
  perimeter(474,151.5,66.36,26.55,2.68)
}
