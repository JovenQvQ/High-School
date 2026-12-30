import {duration} from './tour.js'
// Keep the formations at the same points in the opening and closing shots.
const studentTime=t=>t-30-(t>=67 ? duration-120 : 0)
import {venues} from "./venues.js"
import * as T from "three"
import {geo,kit,r,pi,tau,C,V,canvas,map} from "./kit.js"
import {architecture} from "./buildings.js"
import {grounds} from "./ground.js"
import {addField} from "./field.js"
import {addStudents} from "./students.js"
function distance(k){
 const {scene,box,put}=k
 let noise=canvas(256,256),img=noise.createImageData(256,256)
 for(let i=0;i<img.data.length;i+=4){let v=r()*255;img.data.set([v,v,v,255],i)}
 noise.putImageData(img,0,0)
 const noiseMap=new T.CanvasTexture(noise.canvas);noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping
 const skyMat=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{noises:{value:noiseMap},clock:{value:0},evening:{value:0}},
  vertexShader:'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
  uniform sampler2D noises;uniform float clock,evening;varying vec3 p;
  float n(vec2 q){return texture2D(noises,q/256.).r;}
  void main(){
    vec3 d=normalize(p);float y=max(d.y,0.);
    vec2 uv=d.xz/(y+.04)*1.5+vec2(clock*.009,18.);
    float f=n(uv)*.48+n(uv*2.3)*.26+n(uv*4.9)*.14+n(uv*10.)*.08+n(uv*19.)*.04;
    float cloud=smoothstep(.49,.68,f)*smoothstep(.015,.18,y);
    vec3 cyan=mix(vec3(.99,.98,.90),vec3(.36,.71,.94),smoothstep(-.10,.28,y));
    cyan=mix(cyan,vec3(.12,.43,.78),smoothstep(.29,1.,y));
    float light=max(0.,dot(d,normalize(vec3(-.72,.23,-1.))));
    vec3 warm=mix(vec3(1.,.79,.54),vec3(.35,.52,.75),smoothstep(-.03,.54,y));
    vec3 sky=mix(cyan,warm,evening);
    vec3 tint=mix(vec3(1.,1.,.98),vec3(1.,.88,.75),evening);
    sky=mix(sky,tint,cloud*.9)+vec3(1.,.9,.64)*(.14+.18*evening)*pow(light,8.);
    sky+=vec3(1.,.87,.43)*pow(light,340.)*.7;
    gl_FragColor=vec4(sky,1.);
  }`})
 const sky=new T.Mesh(new T.SphereGeometry(1900,40,20),skyMat);sky.renderOrder=-50;scene.add(sky)
 const hills=[]
 for(let layer=0;layer<4;layer++){
  let pos=[],cols=[],ix=[],count=860,steps=9
  let tint=[0xb6d1dd,0x98bdcd,0x80afba,0x689b97][layer]
  let seed=r()*200
  for(let i=0;i<=count;i++){
   let a=i*tau/count
   let H=(.8+.24*Math.sin(a*6+seed)+.142*Math.cos(a*15-3*seed)+.09*Math.sin(a*33)+.044*Math.cos(a*73)+.04*r())*[178,128,87,68][layer]
   for(let j=0;j<=steps;j++){
    let u=j/steps,h=H*u-7,R=[1100,945,790,662][layer]-(1-u)*134+27*Math.cos(a*21+u+seed)+r()*9
    pos.push(248+R*Math.cos(a),h,140+R*Math.sin(a))
    const col=new C(tint).lerp(new C(0xd5e6ee),Math.pow(1-u,1.4)*.98).multiplyScalar(.974+.017*Math.sin(a*49+u*4)+r()*.032)
    cols.push(col.r,col.g,col.b)
    let f=i*(steps+1)+j
    if(i&&j)ix.push(f-steps-2,f-1,f,f-steps-2,f,f-steps-1)
   }
  }
  let hill=new T.Mesh(geo(pos,ix,null,cols),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false}));scene.add(hill);hills.push(hill)
 }
 // Distant residential silhouettes
 let ctx=canvas(64,128);ctx.fillStyle='#e1ddd3';ctx.fillRect(0,0,64,128)
 for(let a=0;a<5;a++)for(let b=0;b<12;b++){
   ctx.fillStyle=r()>.55?'#97b0bb':'#8196a1';ctx.fillRect(4+a*12,5+b*10,7,6)
 }
 const town=new T.MeshLambertMaterial({map:map(ctx)})
 for(let i=0;i<218;i++){
  let a=r()*tau,d=330+r()*205,x=213+Math.cos(a)*d,z=124+Math.sin(a)*d
  if((x>-60&&x<607&&z>-120&&z<439)||(x>30&&x<240&&z<0&&r()<.6))continue
  let h=14+Math.pow(r(),2)*37
  box(x,h*.5-3,z,17+r()*19,h,17,0xb7cbd1,0,town,false)
 }
 return (t,glow,camera)=>{
  sky.position.copy(camera.position);skyMat.uniforms.clock.value=t;skyMat.uniforms.evening.value=glow
  for(let h of hills)h.material.color.set(0xffffff).lerp(new C(0xffba9b),glow*.59)
 }
}
export function createWorld(el,touch){
 const renderer=new T.WebGLRenderer({canvas:el,antialias:true,stencil:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.45,2500)
 scene.fog=new T.Fog(0xd2e5ec,188,802)
 const hemi=new T.HemisphereLight(0xfffcff,0xe5dbcc,1.6),sun=new T.DirectionalLight(0xffedd1,2.19)
 sun.target.position.set(220,0,133);sun.position.set(-59,414,370)
 scene.add(hemi,sun,sun.target)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 // Cap the largest textures on touch devices. Leave space for two export
 // canvases and the encoder while keeping the same geometry and timeline.
 const limit=Math.min(renderer.capabilities.maxTextureSize,touch?3072:4096)
 const resolution=limit>=4096?4096:limit>=3072?3072:2048
 sun.castShadow=true;sun.shadow.mapSize.set(resolution,resolution)
 Object.assign(sun.shadow.camera,{left:-342,right:344,top:273,bottom:-237,far:1100,near:120})
 sun.shadow.bias=.00000;sun.shadow.normalBias=.132
 const k=kit(scene)
 architecture(k);venues(k);const flag=grounds(k,resolution)
 const field=new T.Group();field.position.set(484,0,274);scene.add(field);addField(field,resolution)
 const students=addStudents(scene),env=distance(k)
 k.finish()
 const warm=new C(0xffb376),clear=new C(0xfff1da),fog=new C(0xc6dee8),apricot=new C(0xffd7ac)
 // A small flock crossing the distant ridge.
 const wings = new T.BufferGeometry(), flight=new Float32Array(9*4*9)
 const flock = new T.Mesh(wings,new T.MeshBasicMaterial({color:0x284251,side:T.DoubleSide,fog:false}))
 wings.setAttribute('position',new T.BufferAttribute(flight,3))
 scene.add(flock);flock.frustumCulled=false
 function birds(t){
  let at=0
  for(let i=0;i<9;i++){
   const cx=215-i*5.8+t*3.3,cy=84+Math.sin(i*8.1)*4+.5*i+Math.cos(t*.66+i),cz=-48+Math.abs(i-4)*8
   let y=.54*Math.sin(i*6.9+t*4.5)+.28
   for(let s of [-1,1]){
    flight.set([cx,cy,cz-.59,cx-.55,cy,cz+.23,cx-.25,cy+y*.67,cz+s*1.17,
    cx-.55,cy,cz+.23,cx-.25,cy+y*.67,cz+s*1.17,cx-.91,cy+y*.85-.21,cz+s*2.21],at)
    at+=18
   }
  }
  wings.attributes.position.needsUpdate=true
 }
 let baked=false
 function render(t,pose,ar=1){
  const [x,y,z,tx,ty,tz,fov]=pose
  camera.near=y<2.1?.15:Math.max(.48,Math.min(3.8,y*.031));camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix()
  let u=T.MathUtils.smoothstep(t,duration-25,duration-1)
  sun.color.copy(clear).lerp(warm,u);sun.intensity=2.81+u*.08;hemi.intensity=1.46-u*.29
  scene.fog.color.copy(fog).lerp(apricot,u)
  env(t,u,camera);students(studentTime(t));flag(t);birds(t)
  renderer.render(scene,camera)
  if(!baked){renderer.shadowMap.autoUpdate=false;baked=true}
 }
 function size(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 return {renderer,scene,camera,size,render,students,studentTime}
}
