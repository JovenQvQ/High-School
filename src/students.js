import * as T from 'three';
import {addSportDrills} from './sports.js';

const TAU = Math.PI*2;
const NAVY = '#25446a', PANTS = '#1d3455', PALE = '#f5fbfa';
const SKIN = '#f5bb91', BLUE = '#69bee8', CUFF = '#3786ba';

// Bake the rigid parts together once. Each moving joint then needs only one
// matrix per student, including the clothes, trim and small facial features.
function part(build) {
  const vertices=[], normals=[], colors=[], indices=[];
  const transform=new T.Matrix4(), q=new T.Quaternion(), col=new T.Color();
  function add(g,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    q.setFromEuler(new T.Euler(rx,ry,rz));
    transform.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));
    const shape=g.clone().applyMatrix4(transform);
    const start=vertices.length/3;
    vertices.push(...shape.attributes.position.array);
    normals.push(...shape.attributes.normal.array);
    col.set(color);
    for(let i=0;i<shape.attributes.position.count;i++) colors.push(col.r,col.g,col.b);
    for(const n of shape.index.array) indices.push(n+start);
    shape.dispose();
  }
  const cube=new T.BoxGeometry();
  const oval=new T.SphereGeometry(1,7,5);
  const small=new T.SphereGeometry(1,5,4);
  const tube=new T.CylinderGeometry(1,1,1,7);
  build(add,cube,oval,small,tube);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);
  return g;
}

function torso(style, sports=false, bib=null) {
  const hair=['#272535','#292633','#443133','#352a33','#1f2636'][style];
  const bag=['#255780','#cd7350','#58948d','#dbad4b','#345278'][style];
  return part((add,cube,oval,small,tube)=>{
    const jersey=sports?BLUE:PALE;
    add(oval,0,.016,0,.187,.101,.128,PANTS);
    add(new T.CylinderGeometry(1.12,.95,1,9),0,.218,0,.19,.391,.131,jersey);
    add(oval,0,.395,0,.219,.069,.146,jersey);
    add(tube,0,.031,0,.186,.032,.132,CUFF);
    add(tube,0,.475,0,.075,.115,.072,SKIN);
    add(tube,0,.445,0,.117,.032,.099,PALE);
    for(const side of [-1,1]){
      add(cube,.04*side,.403,.133,.047,.092,.018,PALE,.15,0,-side*.61);
    }
    add(small,-.09,.347,.127,.024,.025,.013,'#f9f4da');
    add(small,-.09,.347,.133,.015,.016,.012,CUFF);

    if(bib){
      add(new T.CylinderGeometry(1.12,.96,1,9),0,.219,0,.198,.35,.143,bib);
      for(const s of [-1,1])add(cube,.11*s,.39,0,.054,.11,.193,bib);
      add(cube,0,.234,.145,.046,.11,.011,PALE);
    }
    // Backpack straps and a zipped front compartment. One style travels light.
    if(style!==4&&!sports){
      add(oval,0,.247,-.149,.185,.238,.119,bag);
      add(cube,0,.23,-.166,.301,.306,.159,bag);
      add(oval,0,.153,-.235,.141,.105,.063,NAVY);
      add(cube,0,.205,-.29,.158,.012,.012,PALE);
      add(cube,-.069,.183,-.3,.015,.039,.012,'#edc271');
      for(const s of [-1,1]){
        add(cube,.151*s,.307,.084,.035,.276,.033,NAVY,.04,0,s*.069);
        add(cube,.141*s,.437,-.011,.042,.039,.222,NAVY,.023);
      }
    }

    // Rounded head, ear tips, two eyes, smile and a shaped fringe.
    add(oval,0,.664,.024,.177,.194,.164,SKIN);
    add(oval,0,.731,-.003,.194,.171,.185,hair);
    add(oval,0,.682,-.064,.185,.161,.135,hair);
    for(const s of [-1,1]){
      add(small,s*.162,.64,.022,.034,.043,.031,SKIN);
      add(small,s*.067,.656,.172,.014,.024,.012,'#292132');
      add(small,s*.095,.619,.156,.026,.013,.009,'#e98e75');
      add(cube,s*.015,.599,.176,.034,.008,.009,'#944e48',0,0,s*.21);
      add(small,s*.154,.725,.082,.029,.07,.035,hair);
    }
    if(style===1 || style===3){
      add(oval,.031,.775,-.178,.093,.094,.099,hair);
      add(oval,.032,.652,-.233,.074,.164,.073,hair,.28);
      add(small,.031,.73,-.223,.083,.021,.079,bag);
    } else if(style===2){
      add(oval,0,.622,-.11,.195,.137,.117,hair);
      for(const s of [-1,1]) add(oval,s*.159,.625,.004,.042,.127,.094,hair);
    }
    add(oval,-.06,.781,.117,.113,.059,.065,hair,.05,.2,style%2 ? .33 : -.24);
    add(small,.076,.78,.12,.086,.058,.047,hair,.15,-.3,-.34);
  });
}

function makeJoints(){
  const arm=part((add,cube,oval,small,tube)=>{
    add(tube,0,-.133,0,.049,.217,.049,SKIN);
    add(oval,0,-.044,0,.078,.099,.086,BLUE);
    add(tube,0,-.087,0,.075,.119,.082,BLUE);
    add(tube,0,-.148,0,.075,.028,.083,PALE);
    add(tube,0,-.157,0,.076,.014,.084,CUFF);
    add(small,0,-.236,0,.05,.049,.052,SKIN);
  });
  const forearm=part((add,cube,oval,small,tube)=>{
    add(tube,0,-.104,0,.041,.216,.044,SKIN);
    add(small,0,-.235,0,.052,.066,.054,SKIN);
  });
  const thigh=part((add,cube,oval,small,tube)=>{
    add(tube,0,-.169,0,.083,.371,.102,PANTS);
    add(small,0,-.365,0,.078,.077,.086,PANTS);
  });
  const calf=part((add,cube,oval,small,tube)=>{
    add(new T.CylinderGeometry(1.09,.85,1,7),0,-.154,0,.069,.33,.079,NAVY);
    add(tube,0,-.315,0,.066,.041,.067,PANTS);
    add(tube,0,-.35,0,.053,.059,.051,PALE);
  });
  const shoe=part((add,cube,oval,small)=>{
    add(oval,0,-.028,.042,.078,.065,.127,PALE);
    add(cube,0,-.076,.044,.14,.036,.233,'#fffcf0');
    add(cube,0,-.014,-.046,.133,.033,.037,CUFF);
  });
  return [arm,forearm,thigh,calf,shoe];
}

// One analytic path serves both the running lanes and out-and-back walks.
// Distance, measured from the beginning of the left straight, wraps smoothly.
function route(distance,r,half,path){
  const line=half*2;
  const arc=Math.PI*r;
  const length=2*(line+arc);
  let d=(distance%length+length)%length;
  if(d<line) path.set(-r,d-half,0);
  else if((d-=line)<arc) {
    const angle=d/r;
    path.set(-r*Math.cos(angle),half+r*Math.sin(angle),angle);
  } else if((d-=arc)<line) path.set(r,half-d,Math.PI);
  else {
    const angle=(d-line)/r;
    path.set(r*Math.cos(angle),-half-r*Math.sin(angle),Math.PI+angle);
  }
}

function cast(){
  const people=[];
  function person(x,z,half,r,distance,speed,turn,running=false) {
    const n=people.length;
    people.push({
      x,z,half,r,distance,speed,turn,running,
      style:(n*3+Math.floor(n/4))%5+(running?5:0),
      size:.956+((n*13+7)%17)*.0058,
      phase:(n*.381966)%1
    });
  }
  // One common arc-length clock for the full formation. Offset along
  // the local normal, so adjacent lanes stay abreast through both bends.
  const midRadius=39.55, drillSpeed=2.72;
  const onEastStraight=3*42.195+Math.PI*midRadius+14;
  for(let team=0;team<2;team++)for(let row=-3;row<=3;row++){
    const distance=onEastStraight-80.5*drillSpeed-row*1.65-team*22;
    for(let lane=-1;lane<=1;lane++){
      person(484,274,42.195,midRadius,distance,drillSpeed,0,true);
      const p=people[people.length-1];
      p.lateral=1.22*lane;
      p.phase=.193+team*.17+.049*Math.sin(people.length*14.9);
    }
  }

  // Shared lap duration keeps friends together around turns. Offsets along
  // the path break up parallel rows without making anyone walk backwards.
  function promenade(x,z,half,r,turn,speed,groups){
    const lap=4*half+TAU*r;
    for(const [start,count] of groups){
      for(let i=0;i<count;i++){
        const n=people.length;
        const offset=(i-(count-1)*.5)*.81;
        const radius=r+offset;
        const k=(4*half+TAU*radius)/lap;
        const drift=i===0?0:(i===1 ? .32+.45*Math.sin(n) : -1.04);
        person(x,z,half,radius,(start*lap+drift)*k,speed*k,turn);
      }
    }
  }
  promenade(136,151.5,45,1.15,0,1.13,[[.04,2],[.28,3],[.57,2],[.79,2]]);
  promenade(194.5,151.5,45,.97,0,1.02,[[.14,2],[.38,2],[.61,2],[.88,2]]);
  promenade(141.9,212,16,1.60,0,1.18,[[.32,2],[.018,2]]);
  promenade(188.3,212,16,1.39,0,1.07,[[.35,2],[.67,2]]);
  promenade(165,83,9.5,4.25,Math.PI/2,1.01,[[.09,3],[.39,2],[.72,3]]);
  const residential=people.length;
  promenade(297,40,23,1.45,0,1.13,[[.03,2],[.30,2],[.68,2]]);
  promenade(340,178,24,1.24,Math.PI/2,1.21,[[.975,3],[.41,2],[.59,2]]);
  for(const p of people.slice(residential))p.floor=.009;
  // Foot traffic stays in the arcade and the central aisle of each court.
  // Offset the loops so classmates pass the camera without stepping into it.
  function walk(x,z,len,r,angle,groups,floor,speed=1.18){
    const first=people.length;
    promenade(x,z,len,r,angle,speed,groups);
    for(const p of people.slice(first))p.floor=floor;
  }
  walk(120.36,127,46,.89,0,[[.21,1],[.539,1],[.75,1],[.975,1]],.19);
  walk(209.64,127,46,.89,0,[[.13,1],[.43,1],[.67,1],[.924,1]],.19);
  for(const z of [108,146]){
    walk(78,z,34,1.28,Math.PI/2,[[.213,2],[.58,2],[.893,1]],.148);
    walk(252,z,34,1.28,Math.PI/2,[[.055,2],[.346,2],[.76,2]],.148);
  }
  walk(151.38,157,33,1.34,0,[[.16,1],[.705,2],[.885,2]],.16);
  return people;
}

export function addStudents(scene){
  const people=cast();
  const school=new T.Group();
  school.name='课间与晨跑';
  scene.add(school);

  const drills=addSportDrills(school,people);
  const uniform=new T.MeshLambertMaterial({vertexColors:true});
  function batch(geometry,count,material=uniform){
    const mesh=new T.InstancedMesh(geometry,material,count);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingSphere=new T.Sphere(new T.Vector3(330,1,218),268);
    school.add(mesh);
    return mesh;
  }
  const bodies=Array.from({length:12},(_,style)=>{
    const members=people.filter(p=>p.style===style);
    members.forEach((p,i)=>p.slot=i);
    return batch(torso(style%5,style>=5,[0xe36437,0x2d69ce][style-10]),members.length);
  });
  const [arm,forearm,thigh,calf,shoe]=makeJoints().map(g=>batch(g,2*people.length));
  const shadow=batch(new T.CircleGeometry(1,16).rotateX(-Math.PI/2),people.length,
    new T.MeshBasicMaterial({color:'#283a3d',opacity:.24,transparent:true,depthWrite:false}));
  // Shadows follow each group at the exact level of its own path.
  const castShadow=new T.ShaderMaterial({
    // Cover each sample only once, even when the projected limbs overlap.
    transparent:true,depthWrite:false,depthFunc:T.LessDepth,
    stencilWrite:true,stencilRef:0,stencilFunc:T.EqualStencilFunc,stencilZPass:T.IncrementStencilOp,
    vertexShader:`
      attribute float floorLevel;
      varying float density;
      void main(){
        vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);
        float y=q.y-floorLevel;
        density=floorLevel>.18?.15:.29;
        q.xz+=vec2(.675,-.57)*y;
        q.y=floorLevel+.015;
        gl_Position=projectionMatrix*viewMatrix*q;
      }`,
    fragmentShader:'varying float density;void main(){gl_FragColor=vec4(.11,.13,.19,density);}'
  })
  // Shadow proxies share the athlete transforms. Project just the body
  // envelope, without reprojection of buttons, eyes and other small parts.
  const silhouette=part((add,cube,oval,small,tube)=>{
    add(tube,0,.21,0,.203,.49,.148,PALE);
    add(small,0,.684,.011,.195,.22,.193,PALE);
  });
  const proxies=[
    ...bodies.map(mesh=>[mesh,silhouette.clone()]),
    [arm,new T.CylinderGeometry(.072,.048,.29,5).translate(0,-.11,0)],
    [forearm,new T.CylinderGeometry(.045,.046,.28,5).translate(0,-.129,0)],
    [thigh,new T.CylinderGeometry(.094,.078,.425,5).translate(0,-.181,0)],
    [calf,new T.CylinderGeometry(.074,.051,.38,5).translate(0,-.18,0)],
    [shoe,new T.BoxGeometry(.144,.114,.238).translate(0,-.035,.042)]
  ];
  const floorOf=p=>p.game&&!p.footballer ? .125 : (p.running||p.footballer) ? .08 : (p.floor??.16);
  for(const [mesh,geometry] of proxies){
    const i=bodies.indexOf(mesh)
    const levels=i<0?people.flatMap(p=>[floorOf(p),floorOf(p)]):people.filter(p=>p.style===i).map(floorOf)
    geometry.setAttribute('floorLevel',new T.InstancedBufferAttribute(Float32Array.from(levels),1))
    const m=new T.InstancedMesh(geometry,castShadow,mesh.count);
    m.instanceMatrix=mesh.instanceMatrix;
    m.boundingSphere=new T.Sphere(new T.Vector3(315,1,196),355);
    school.add(m);
  }
  const path=new T.Vector3();
  const base=new T.Matrix4(),body=new T.Matrix4(),joint=new T.Matrix4();
  const m=new T.Matrix4(),rotation=new T.Matrix4(),move=new T.Matrix4();
  function hinge(parent,x,y,z,angle) {
    return joint.copy(parent).multiply(move.makeTranslation(x,y,z)).multiply(rotation.makeRotationX(angle));
  }

  const animated=[...bodies,arm,forearm,thigh,calf,shoe,shadow];
  const centres=people.map(()=>new T.Vector3());
  function update(t){
    for(let i=0;i<people.length;i++){
      const p=people[i];
      const {speed,size,running}=p;
      if(p.guard)path.set(0,0,p.look+.14*Math.sin(1.8*t+p.phase));
      else route(p.distance+t*speed,p.r,p.half,path);
      if(p.lateral){
        path.x-=p.lateral*Math.cos(path.z);
        path.y+=p.lateral*Math.sin(path.z);
      }
      const yaw=path.z+p.turn;
      const x=p.x+path.x*Math.cos(p.turn)+path.y*Math.sin(p.turn);
      const z=p.z+path.y*Math.cos(p.turn)-path.x*Math.sin(p.turn);
      const y=floorOf(p);centres[i].set(x,y,z);
      const period=p.game ? .736*size : running ? .72 : 1.021*size;
      const phase=((p.phase+t/period)%1+1)%1;
      const stride=speed*period/size;
      const duty=running ? Math.min(.34,.64/Math.max(stride,.1)) : .59;
      const beat=TAU*(phase-duty*.5);
      const hip=p.guard ? .691+.019*Math.cos(beat) : running ? .737-.039*Math.cos(2*beat) : .772+.021*Math.cos(2*beat);
      const turn=.024*Math.sin(beat);
      base.makeRotationY(yaw).multiply(m.makeScale(size,size,size)).setPosition(x,y,z);
      const bounce=p.game?((t/.632+p.phase)%1+1)%1:0;
      if(p.ball>=0)drills.placeBall(p,base,t,bounce,phase,beat);
      shadow.setMatrixAt(i,m.copy(base).multiply(move.makeTranslation(0,.012,.02))
        .multiply(rotation.makeScale(.234,1,running ? .39 : .297)));
      body.copy(base).multiply(move.makeTranslation(0,hip,0))
        .multiply(rotation.makeRotationX(running ? .195 : .033))
        .multiply(rotation.makeRotationY((running ? .12 : .055)*Math.sin(beat)))
        .multiply(rotation.makeRotationZ(turn));
      bodies[p.style].setMatrixAt(p.slot,body);
      for(let side=0;side<2;side++){
        const slot=i*2+side, sign=side?1:-1;
        const u=(phase+side*.5)%1;
        const swing=Math.sin(TAU*(u-duty*.5));
        const dribble=side===1 && (p.ball===0||p.ball===1);
        const reach=dribble ? Math.cos(TAU*bounce) : 0;
        const shoulder=p.guard ? -.33+.13*swing : dribble ? -.29+.18*reach : (running ? .59 : .16)-(running ? .70 : .36)*swing;
        hinge(body,sign*.211,.39,0,shoulder);
        joint.multiply(rotation.makeRotationZ(sign*(p.guard ? 1.12 : running ? .23 : .125)));
        arm.setMatrixAt(slot,joint);
        m.copy(joint).multiply(move.makeTranslation(0,-.235,0))
          .multiply(rotation.makeRotationX(p.guard ? -.84 : dribble ? -.91+.24*reach : running ? -1.33 : -.32-.14*swing));
        forearm.setMatrixAt(slot,m);

        // Feet move backward at ground speed in the stance phase, then lift
        // under the body. Solve the knee for the target ankle position.
        const lift=p.guard ? 0 : Math.max(0,(u-duty)/(1-duty));
        const footZ=p.guard ? sign*.137 : u<duty ?stride*(duty*.5-u)
          :-stride*duty*.5*Math.cos(lift*Math.PI)-(running ? .144 : .058)*Math.sin(lift*TAU);
        const footY=.094+(running ? .29 : .087)*Math.sin(lift*Math.PI)**2;
        const dist=Math.min(.7399,Math.hypot(hip-footY,footZ));
        const bend=Math.acos(dist/.74);
        const axis=-Math.atan2(footZ,hip-footY);
        const angle=axis-bend;
        const legX=sign*(p.guard ? .149 : .09);
        thigh.setMatrixAt(slot,hinge(base,legX,hip,0,angle));
        calf.setMatrixAt(slot,hinge(base,legX,hip-.37*Math.cos(angle),-.37*Math.sin(angle),axis+bend));
        shoe.setMatrixAt(slot,hinge(base,legX,footY,footZ,(running ? .7 : .2)*Math.sin(lift*TAU)));
      }
    }
    for(const mesh of animated)mesh.instanceMatrix.needsUpdate=true;
    drills.finish();
  }
  update.centres=centres;
  update(0);
  return update;
}
