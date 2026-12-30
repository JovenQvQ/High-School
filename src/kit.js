import * as T from 'three'
export const pi=Math.PI, tau=pi*2, V=T.Vector3, C=T.Color
export function rng(seed=2417){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
export const r=rng()
export function canvas(w,h){let c=document.createElement("canvas");c.width=w;c.height=h;return c.getContext("2d")}
export function map(ctx){let tex=new T.CanvasTexture(ctx.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex}
export function geo(points,indices,uv,colors){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 if(indices)g.setIndex(indices)
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();return g
}
export function kit(scene){
 const unit=new T.BoxGeometry(), ball=new T.SphereGeometry(1,14,10), column=new T.CylinderGeometry(1,1,1,14), flat=new T.PlaneGeometry()
 const base=new T.MeshLambertMaterial(), groups=new Map(), temp=new T.Object3D()
 function put(g,col,x,y,z,w,h,d,ay=0,ax=0,az=0,m=base,sh=true,recv=true){
   let key=g.uuid+m.uuid+sh+recv
   if(!groups.has(key))groups.set(key,{g,m,list:[],sh,recv})
   temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(ax,ay,az,'YXZ');temp.updateMatrix()
   groups.get(key).list.push([temp.matrix.clone(),new C(col)])
 }
 function finish(){
   for(const {g,m,list,sh,recv} of groups.values()){
    const mesh=new T.InstancedMesh(g,m,list.length)
    for(let i=0;i<list.length;i++){mesh.setMatrixAt(i,list[i][0]);mesh.setColorAt(i,list[i][1])}
    mesh.castShadow=sh;mesh.receiveShadow=recv;scene.add(mesh)
   }
   groups.clear()
 }
 function box(x,y,z,w,h,d,col,ay=0,m=base,shadow=true,ax=0,az=0){put(unit,col,x,y,z,w,h,d,ay,ax,az,m,shadow)}
 function slab(x,y,z,w,d,m,col=0xffffff,a=0){put(flat,col,x,y,z,w,d,1,a,-pi/2,0,m,false)}
 function face(x,y,z,w,h,m,a=0,col=0xffffff){put(flat,col,x,y,z,w,h,1,a,0,0,m,false)}
 function cyl(x,y,z,rad,h,col,sh=true){put(column,col,x,y,z,rad,h,rad,0,0,0,base,sh)}
 function orb(x,y,z,w,h,d,col,ay=0,ax=0,az=0){put(ball,col,x,y,z,w,h,d,ay,ax,az)}
 function sign(txt,x,y,z,w,h,col,brush=false,back=null,a=0){
  let ctx=canvas(Math.ceil(156*w/h),156)
  if(back){ctx.fillStyle=back;ctx.fillRect(0,0,ctx.canvas.width,156)}
  ctx.font=brush?'121px LXBrush':'600 108px "PingFang SC","Microsoft YaHei",sans-serif';ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.fillStyle=col;ctx.shadowColor='rgba(38,27,16,.75)';ctx.shadowOffsetY=4;ctx.shadowBlur=3
  Array.from(txt).forEach((l,i)=>ctx.fillText(l,ctx.canvas.width*(i+.5)/txt.length,81))
  face(x,y,z,w,h,new T.MeshLambertMaterial({map:map(ctx),transparent:true,depthWrite:false}),a)
 }
 function noiseTex(size,amount){
  const ctx=canvas(size,size),pixels=ctx.createImageData(size,size)
  for(let i=0;i<pixels.data.length;i+=4){
    let b=255-r()*amount;pixels.data.set([b,b,b,255],i)
  }ctx.putImageData(pixels,0,0);return ctx
 }
 const soft=canvas(128,128), grad=soft.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#1a2a34c0');grad.addColorStop(.5,'#192d3685');grad.addColorStop(1,'#25343500')
 soft.fillStyle=grad;soft.fillRect(0,0,128,128)
 const aoMat=new T.MeshBasicMaterial({map:map(soft),transparent:true,depthWrite:false,opacity:.48})
 function ao(x,z,w,d,y=.205){slab(x,y,z,w,d,aoMat)}
 return {put,box,orb,slab,face,cyl,sign,finish,ao,noiseTex,base,scene}
}
