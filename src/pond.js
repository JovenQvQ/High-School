import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {canvas,geo,map,pi,rng} from './kit.js'

// Local coordinates point towards the gate along +Z. The back of the
// basin bows away from the visitor and the two panels face the water.
function outline(inset=0){
 const path=new T.Shape(),right=9.15-inset,front=2.36-inset
 path.moveTo(-7,-front)
 path.lineTo(7,-front)
 path.bezierCurveTo(right-1,-front,right,-front+.48,right,-.58)
 path.bezierCurveTo(right,.33,right-.54,1.19-inset,7.82,1.52-inset)
 path.bezierCurveTo(3.54,3.04-inset,-3.54,3.04-inset,-7.82,1.52-inset)
 path.bezierCurveTo(-right+.54,1.19-inset,-right,.33,-right,-.58)
 path.bezierCurveTo(-right,-front+.48,-right+1,-front,-7,-front)
 return path
}
function stoneText(words){
 const c=canvas(1408,256),random=rng(279),img=c.createImageData(1408,256)
 for(let y=0;y<256;y++)for(let x=0;x<1408;x++){
  const v=y+12*Math.sin(x*.011)+8*Math.sin(.032*x+.024*y)
  const grain=17*(random()-.5)+5*Math.sin(v*.14)+4*Math.sin(v*.35+x*.008)
  const edge=Math.min(1,x/32,(1408-x)/32,y/24,(256-y)/24)
  const shade=grain-28*(1-edge)-16*y/256
  const i=(y*1408+x)*4
  img.data.set([241+shade,218+shade,171+shade,255],i)
 }
 c.putImageData(img,0,0)
 if(words){
  c.textAlign='center';c.textBaseline='middle';c.font='190px LXBrush'
  for(let i=0;i<words.length;i++){
   const x=185+346*i
   c.fillStyle='#ffe9ab';c.fillText(words[i],x+2,138)
   c.fillStyle='#543315';c.fillText(words[i],x-1,133)
   c.fillStyle='#875022';c.fillText(words[i],x,135)
  }
 }
 return new T.MeshLambertMaterial({map:map(c),side:T.DoubleSide})
}
export function addPond(k,X,Z){
 const {box,scene}=k
 function stone(shape,y,h,col){
  const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:24})
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:col}))
  mesh.rotation.x=-pi/2;mesh.position.set(X,y,Z);mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
 }
 const rim=outline(),coping=outline(-.031)
 rim.holes.push(outline(.22));coping.holes.push(outline(.242))
 stone(rim,.156,.329,0x444342);stone(coping,.485,.082,0x84817c)
 const plain=new T.MeshLambertMaterial({color:0xd6c39a,side:T.DoubleSide})
 const white=new T.MeshLambertMaterial({color:0xe9e6db,side:T.DoubleSide})
 const brass=new T.MeshLambertMaterial({color:0x957247,side:T.DoubleSide})
 function strip(x0,x1,height,offset,H,D,mat){
  const points=[],uv=[],idx=[],n=42
  for(let i=0;i<=n;i++){
   const u=i/n,x=x0+(x1-x0)*u,z=-2.11+.043*x*x
   points.push(x,height,z+offset,x,H,z+D);uv.push(u,0,u,1)
   if(i){const a=i*2;idx.push(a-2,a,a+1,a-2,a+1,a-1)}
  }
  const m=new T.Mesh(geo(points,idx,uv),mat)
  m.position.set(X,0,Z);m.castShadow=m.receiveShadow=true
  scene.add(m)
 }
 // Low ivory sill runs beneath the break between the two inscriptions.
 strip(-8.04,8.04,.425,.34,.675,.34,plain)
 strip(-8.04,8.04,.675,-.27,.675,.34,white)
 strip(-8.04,8.04,.425,-.27,.675,-.27,plain)
 for(const side of [-1,1]){
  const [a,b]=side<0?[-8.03,-1.81]:[1.81,8.03]
  strip(a,b,.675,.092,1.80,.092,stoneText(side<0?'责立自我':'任当天下'))
  strip(a,b,.675,-.113,1.80,-.113,plain)
  strip(a,b,1.8,-.113,1.8,.092,brass)
  strip(a,b,1.759,.095,1.8,.095,brass)
  for(const x of [a,b]){
   box(X+x,1.237,Z-2.11+.043*x*x,.108,1.14,.237,0xc1a16a)
   box(X+x,1.808,Z-2.11+.043*x*x,.131,.037,.256,0x977442)
  }
  box(X+side*4.27,.471,Z+2.35,2.39,.602,.288,0xdcdcd8)
  box(X+side*4.27,.786,Z+2.35,2.438,.044,.315,0xf3f1ea)
 }
 // Render the reflected campus only for nearby viewpoints. Sample the
 // reflection in projected coordinates and perturb it in metres.
 const shader={
  uniforms:{...Reflector.ReflectorShader.uniforms,t:{value:0},weight:{value:0}},
  vertexShader:`
   uniform mat4 textureMatrix;
   varying vec4 reflection;
   varying vec2 point;
   void main(){
    point=position.xy;
    reflection=textureMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float t,weight;
   uniform sampler2D tDiffuse;
   varying vec4 reflection;
   varying vec2 point;
   void main(){
    vec2 p=point;
    float a=sin(18.*p.y+2.7*p.x+1.8*t+.7*sin(3.*p.x+1.4*t));
    float b=sin(39.*p.y-3.6*p.x-1.7*t+1.5*sin(4.2*p.x+.6*t));
    float ripple=a+.54*b+.28*sin(74.*p.y+2.9*t);
    vec2 uv=reflection.xy/max(reflection.w,.001)+vec2(.00086*b,.0022*ripple);
    vec3 reflected=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
    vec3 pool=vec3(.043,.095,.068)+vec3(.015,.02,.012)*ripple;
    vec3 tone=mix(pool,reflected*vec3(.79,.90,.74),.48*weight);
    gl_FragColor=vec4(tone+vec3(.1*pow(max(.0,ripple*.54),8.)),1.);
    #include <colorspace_fragment>
   }`
 }
 const water=new Reflector(new T.ShapeGeometry(outline(.19),32),{textureWidth:768,textureHeight:432,clipBias:.001,multisample:0,shader})
 water.getRenderTarget().texture.type=T.UnsignedByteType
 water.rotation.x=-pi/2;water.position.set(X,.443,Z)
 const reflect=water.onBeforeRender
 water.onBeforeRender=function(renderer,scene,camera){
  const dist=camera.position.distanceTo(this.position)
  const weight=1-T.MathUtils.smoothstep(dist,34,55)
  this.material.uniforms.weight.value=weight
  if(weight>0)reflect.call(this,renderer,scene,camera)
 }
 scene.add(water)
 return t=>{water.material.uniforms.t.value=t}
}
