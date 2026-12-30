import * as T from 'three'
import {canvas,map,pi,tau,rng} from './kit.js'
import {plazaFigures} from './memory.js'

export function cultureCourt(k){
 const {box,put,slab,ao,orb,cyl}=k,X=340,Z=167.55
 const turf=canvas(1536,768),rand=rng(4699)
 const pixels=turf.createImageData(1536,768)
 for(let i=0;i<pixels.data.length;i+=4){
  const v=(rand()-.48)*36+4*Math.sin(i/4%1536*.032)
  pixels.data[i]=82+v;pixels.data[i+1]=130+v;pixels.data[i+2]=65+v;pixels.data[i+3]=255
 }
 turf.putImageData(pixels,0,0)
 turf.translate(768,384);turf.scale(64,64)
 turf.strokeStyle='#e5e9ce';turf.lineWidth=.085
 turf.strokeRect(-11,-5.35,22,10.7)
 turf.beginPath();turf.moveTo(0,-5.35);turf.lineTo(0,5.35);turf.stroke()
 turf.beginPath();turf.arc(0,0,2.19,0,tau);turf.stroke()
 for(let s of [-1,1]){
  turf.strokeRect(s*11,-3.18,s*-3.64,6.36)
  turf.strokeRect(s*11,-1.83,s*-1.49,3.66)
  for(let t of [-1,1]){
   box(X+s*12.18,.037,Z+t*3,.36,.102,6,0xb2afa4)
   box(X+t*6,.037,Z+s*6.18,12,.102,.36,0xbbb8ab)
  }
 }
 slab(X,.084,Z,24,12,new T.MeshLambertMaterial({map:map(turf)}))
 const light=0xe2dfd7,stone=0xd5d2ca
 const disk=new T.CylinderGeometry(1,1,1,80)
 const layer=(y,r,h,col)=>put(disk,col,X,y,Z,r,h,r)
 ao(X,Z,4.35,4.35,.092)
 layer(.181,1.313,.194,0xbab8b1);layer(.286,1.326,.038,0xd4cfc5)
 layer(.394,1.052,.18,0xc7c2bb);layer(.49,1.074,.038,light)
 const profile=[[.006,.503],[.778,.506],[.786,.543],[.746,.571],[.653,.592],
  [.494,.616],[.353,.692],[.314,.815],[.31,.897],[.425,.969],[.429,1.12],
  [.481,1.246],[.607,1.459],[.743,1.55],[.772,1.664],[.832,1.689],
  [.856,1.739],[.837,1.799],[.786,1.829],[.002,1.83]]
 const vase=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),80)
 put(vase,light,X,0,Z,1,1,1)
 for(let i=0;i<32;i++){
  const a=tau*i/32
  const petal=(y,r,w,h,d,tilt)=>orb(X+r*Math.sin(a),y,Z+r*Math.cos(a),w,h,d,stone,a,tilt)
  petal(1.017,.417,.071,.122,.065,.21)
  petal(1.166,.446,.046,.049,.042,0)
  petal(1.37,.564,.083,.211,.046,.537)
  petal(1.587,.724,.085,.083,.063,.325)
 }
 layer(1.135,.468,.017,0xbcb7aa)
 // A raised grid on the dark globe, seated in a fluted stone bowl.
 const globe=canvas(1536,768)
 globe.fillStyle='#353e43';globe.fillRect(0,0,1536,768)
 for(let j=0;j<12;j++)for(let i=0;i<24;i++){
  const x=i*64,y=j*64
  globe.fillStyle='#748087';globe.fillRect(x+2,y+2,60,60)
  globe.fillStyle='#222b30';globe.fillRect(x+2,y+2,58,58)
  globe.fillStyle='#515d63';globe.fillRect(x+4,y+4,56,56)
 }
 put(new T.SphereGeometry(1,64,40),0xffffff,X,2.338,Z,.879,.879,.879,0,0,0,new T.MeshLambertMaterial({map:map(globe)}))
 for(const [x,z] of [[-4.66,1.07],[4.93,1.36],[-2.35,-3.56]])ao(X-x,Z-z,1.42,.72,.094)
 ao(X+.376,Z-1.56,1.35,.725,.096)
 ao(X-.17,Z-1.79,.44,.67,.097)
 plazaFigures(k,X,Z)
}
