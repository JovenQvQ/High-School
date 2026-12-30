import * as T from 'three';

const TAU=Math.PI*2;

// Sample a spherical colour pattern once, so the seams rotate with each ball.
function ballSkin(football){
  const width=192,height=96,data=new Uint8Array(width*height*4);
  const phi=(1+Math.sqrt(5))/2;
  const long=phi/Math.hypot(1,phi),short=long/phi;
  for(let j=0;j<height;j++){
    const latitude=Math.PI*((j+.5)/height-.5);
    const y=Math.abs(Math.sin(latitude)),r=Math.cos(latitude);
    for(let i=0;i<width;i++){
      const a=TAU*(i+.5)/width;
      const x=Math.abs(r*Math.cos(a)),z=Math.abs(r*Math.sin(a));
      let ink;
      if(football){
        // Twelve patches distributed at the vertices of an icosahedron.
        ink=Math.max(x*short+y*long,y*short+z*long,z*short+x*long)>.95;
      }else{
        ink=Math.min(x,y,Math.abs(z-.5-.22*(x*x-y*y)))<.043;
      }
      const pixel=ink?0x252f42:football?0xfff7df:0xeb651c;
      const k=(j*width+i)*4;
      data[k]=pixel>>16;
      data[k+1]=(pixel>>8)&255;
      data[k+2]=pixel&255;
      data[k+3]=255;
    }
  }
  const tex=new T.DataTexture(data,width,height);
  tex.colorSpace=T.SRGBColorSpace;
  tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return new T.MeshLambertMaterial({map:tex});
}

export function addSportDrills(group,people){
  const basketball=new T.InstancedMesh(new T.SphereGeometry(.12,14,9),ballSkin(false),2);
  const football=new T.Mesh(new T.SphereGeometry(.112,14,9),ballSkin(true));
  const shade=new T.InstancedMesh(new T.CircleGeometry(.124,12).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:'#1e2c32',transparent:true,depthWrite:false,opacity:.34}),3);
  basketball.frustumCulled=shade.frustumCulled=false;
  group.add(basketball,football,shade);
  const ballMatrix=new T.Matrix4(),shadowMatrix=new T.Matrix4();
  function athlete(x,z,r,speed,start,team,ball=-1,footballer=false){
    const n=people.length;
    people.push({
      x,z,r,speed,start,ball,footballer,half:0,distance:r*start,turn:0,
      style:10+team,running:true,game:true,phase:(n*.371)%1,
      size:.955+.009*((n*13)%11)
    });
  }
  // Two groups practising ball handling on the middle courts. The defender
  // follows the outer lane. Receivers flank the drill without crossing it.
  for(let court=0;court<2;court++){
    const north=court===0;
    const x=north?413:405.8,z=north?145.7:265;
    const rate=north ? .61 : .53;
    const a=north ? .31 : 2.42;
    athlete(x,z,2.67,2.67*rate,a,0,court);
    athlete(x,z,4.26,4.26*rate,a+.21,1);
    for(const s of [-1,1]){
      athlete(x+(north?s*5.7:0),z+(north?0:s*5.7),0,0,0,s===1?1:0);
      const guard=people[people.length-1];
      guard.guard=true;
      guard.look=north ? -s*Math.PI/2 : s===1 ? Math.PI : 0;
    }
  }
  // A six-person possession exercise near the centre circle.
  for(const [r,start,team,ball] of [
    [8.35,.34,0,2],[10.5,.27,1,-1],[5.9,1.01,1,-1],
    [9.2,1.55,0,-1],[9.5,4.6,1,-1],[15.3,5.4,0,-1]
  ])athlete(484,274,r,r*.248,start,team,ball,true);

  function placeBall(player,base,t,step,phase,beat){
    const slot=player.ball;
    const size=player.size;
    const bx=slot===2 ? .09*Math.sin(phase*TAU):.325;
    const bz=slot===2 ? .706+.086*Math.sin(phase*TAU*2):.307;
    const h=slot===2 ? .112+.028*Math.abs(Math.sin(phase*TAU*2)):.12+(.583-.035*Math.cos(2*beat))*4*step*(1-step);
    const x=base.elements[12]+base.elements[0]*bx+base.elements[8]*bz;
    const z=base.elements[14]+base.elements[2]*bx+base.elements[10]*bz;
    const floor=slot===2 ? .08:.125;
    if(slot===2){
      football.position.set(x,floor+h,z);
      football.rotation.set(t*player.speed/.112,t*.248,0,'YXZ');
    }else{
      basketball.setMatrixAt(slot,ballMatrix.makeRotationZ(t*3.5).setPosition(x,floor+.12+(h-.12)*size,z));
    }
    const scale=1.08-.3*h;
    shade.setMatrixAt(slot,shadowMatrix.makeScale(scale,1,scale).setPosition(x,floor+.014,z));
  }
  function finish(){
    basketball.instanceMatrix.needsUpdate=true;
    shade.instanceMatrix.needsUpdate=true;
  }
  return {placeBall,finish};
}
