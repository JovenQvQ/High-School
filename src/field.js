import * as T from 'three';

// Local ground plan in metres. Positive Z runs down the canvas.
const STRAIGHT = 42.195;
const R = 36.5;
const LANE = 1.22;
const RED = '#cf5843';
const CREAM = '#fff6e5';
const BRICK = '#cb714d';
const METAL = '#a1b1b3';
const GREEN = '#27725a';
const DARK = '#354d50';
const TAU = Math.PI * 2;
const OUTSIDE = 48.76;
const SPRINT_END = 60.65;

// A single continuous surface, including the extra strip for the 100 m dash.
// Using the actual silhouette keeps the four corners clear of campus paths.
function outline(path,r,z) {
  const angle=Math.asin((z-STRAIGHT)/r);
  path.moveTo(r,-STRAIGHT);
  path.lineTo(r,STRAIGHT);
  path.arc(0,STRAIGHT,r,0,Math.PI-angle);
  path.lineTo(-r,z);
  path.lineTo(-r,-z);
  path.lineTo(-r*Math.cos(angle),-z);
  path.arc(0,-STRAIGHT,r,Math.PI+angle,TAU);
  path.closePath();
}

function fieldGeometry(){
  const shape=new T.Shape();
  outline({
    moveTo:(...a)=>shape.moveTo(...a), lineTo:(...a)=>shape.lineTo(...a),
    arc:(...a)=>shape.absarc(...a), closePath:()=>shape.closePath()
  },OUTSIDE,SPRINT_END);
  // absarc may emit an extra connector only a few floating point ULPs long.
  // Trim it before triangulation so the curb and apron share clean endpoints.
  const perimeter=shape.getPoints(96).filter((p,i,list)=>
    !i || p.distanceToSquared(list[i-1])>1e-10);
  if(perimeter.at(-1).distanceToSquared(perimeter[0])<1e-10)perimeter.pop();
  const floor=new T.ShapeGeometry(new T.Shape(perimeter));
  const pos=floor.attributes.position, uv=floor.attributes.uv;
  for(let j=0;j<pos.count;j++)uv.setXY(j,.5+pos.getX(j)/100,.5+pos.getY(j)/182);
  return floor;
}

function makeCanvas(w,h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d');
}

function texture(ctx) {
  const map = new T.CanvasTexture(ctx.canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 16;
  map.minFilter = T.LinearMipmapLinearFilter;
  return map;
}

function surface(size) {
  const c = makeCanvas(size/2,size);
  c.translate(size/4,size/2);
  c.scale(size/200,size/182);
  function oval(r,fill,stroke,weight=.085) {
    c.beginPath();
    c.arc(0,-STRAIGHT,r,Math.PI,TAU);
    c.arc(0,STRAIGHT,r,0,Math.PI);
    c.closePath();
    if(fill) { c.fillStyle=fill; c.fill(); }
    if(stroke) { c.lineWidth=weight; c.strokeStyle=stroke; c.stroke(); }
  }
  function rect(x,z,w,h,col) {
    c.fillStyle=col;
    c.fillRect(x,z,w,h);
  }
  function circle(x,z,r,fill,from=0,to=TAU) {
    c.beginPath();
    c.arc(x,z,r,from,to);
    if (fill) c.fill(); else c.stroke();
  }

  function border(r,z,fill,stroke,lw){
    c.beginPath();
    outline(c,r,z);
    c.fillStyle=fill;
    c.fill();
    c.strokeStyle=stroke;
    c.lineWidth=lw;
    c.stroke();
  }
  rect(-50,-91,100,182,'#e1d7bd');
  border(48.48,60.38,'#659385','#aaad9d',.14);
  border(47.06,60.16,'#d4c8af','#446657',.13);
  border(46.8,60,RED,'#a14b39',.11);
  oval(R,'#65945c','#913e31',.29);
  c.save();
  c.clip();
  for(let n=-6; n<6; n++) {
    rect(n*6.1,-82,6.1,164,n%2 ? '#6ea554' : '#81b558');
    rect(n*6.1,-82,.14,164,'#5a894c35');
  }
  const sunlight=c.createLinearGradient(-35,-50,36,55);
  sunlight.addColorStop(0,'#fff5a916');
  sunlight.addColorStop(1,'#0263451c');
  rect(-37,-81,74,162,sunlight);
  // The two ends of the infield include sand pits and approach runways.
  for (let k=0;k<2;k++) {
    c.rotate(Math.PI);
    rect(-25,63,50,18,'#578e69');
    rect(-23.5,64,45,1.62,'#e0d0ae');
    rect(-23.5,64.14,45,1.34,'#c47250');
    rect(11.5,64.14,.28,1.34,CREAM);
    rect(13,63.25,8.3,3.2,'#eddbb9');
    rect(13.2,63.45,7.9,2.8,'#dbb17e');
    rect(-16,70,31,1.6,'#d6caad');
    rect(-16,70.12,31,1.36,'#c47250');
  }
  c.restore();

  c.strokeStyle = c.fillStyle = '#fffbe9';
  c.lineWidth=.17;
  c.strokeRect(-34,-52.5,68,105);
  rect(-34,-.09,68,.18,'#fffbe9');
  circle(0,0,9.15);
  circle(0,0,.25,true);
  for(let i=0;i<2;i++){
    c.rotate(Math.PI);
    c.strokeRect(-20.16,-52.5,40.32,16.5);
    c.strokeRect(-9.16,-52.5,18.32,5.5);
    circle(0,-41.5,.23,true);
    const a=Math.asin(5.5/9.15);
    circle(0,-41.5,9.15,false,a,Math.PI-a);
    circle(-34,-52.5,1.1,false,0,Math.PI/2);
    circle(34,-52.5,1.1,false,Math.PI/2,Math.PI);
  }
  // A flush drainage slot and white raised edging separate turf from lanes.
  oval(R-.32,null,'#496c47',.115);
  oval(R-.19,null,'#c0beac',.12);
  c.setLineDash([.045,.17]);
  oval(R-.19,null,'#677566',.095);
  c.setLineDash([]);
  for(let j=0;j<=8;j++){
    const r=R+j*LANE;
    const width=j===0||j===8 ? .125 : .08;
    oval(r,null,'#fff5e7',width);
    rect(-r-width/2,-60,width,60-STRAIGHT,'#fff5e7');
    rect(-r-width/2,STRAIGHT,width,60-STRAIGHT,'#fff5e7');
  }
  c.textAlign='center';
  c.textBaseline='middle';
  c.font='bold 64px Arial, sans-serif';
  for(let i=0;i<2;i++){
    c.rotate(Math.PI);
    rect(-46.3,STRAIGHT-.1,9.8,.2,'#fffef6');
    for(let j=0;j<8;j++){
      const r=R+LANE*(j+.5);
      c.save();
      c.translate(-r,STRAIGHT-1.72);
      c.scale(-.021,-.032);
      c.fillStyle='#fffbed';
      c.fillText(String(j+1),0,0);
      c.restore();
      if(j!==0){
        c.save();
        c.translate(0,STRAIGHT);
        // One bend of stagger on the far straight, two bends on the home one.
        c.rotate(-(i===0 ? Math.PI : TAU)*(j*LANE-.1)/(r-LANE/2+.2));
        rect(-r-LANE/2,-.075,LANE,.15,'#fffbed');
        c.restore();
      }
      for(let z=-38;z<37;z+=10){
        rect(-r-.6,z,.4,.14,j%2 ? '#ffd972' : '#fffbee');
      }
    }
  }
  rect(-46.3,STRAIGHT-100,9.8,.125,'#fffbed');
  // Seeded flecks give the synthetic running surface and turf fine grain.
  let seed = 8721;
  const random = () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
  const tile = makeCanvas(192,192);
  const pixels = tile.createImageData(192,192);
  for(let i=0;i<pixels.data.length;i+=4){
    const tone = random()<.5 ? 255 : 0;
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=tone;
    pixels.data[i+3]=Math.floor(random()*19);
  }
  tile.putImageData(pixels,0,0);
  c.resetTransform();
  c.fillStyle=c.createPattern(tile.canvas,'repeat');
  c.fillRect(0,0,size/2,size);
  return texture(c);
}

export function addField(scene,size) {
  const floor = new T.Mesh(fieldGeometry(),new T.MeshLambertMaterial({ map:surface(size) }));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=.08;
  floor.receiveShadow=true;
  scene.add(floor);

  // One connected apron downstand, with no second ground plane or decals.
  // The inner kerb has its own vertical faces so it reads at eye level.
  function kerb(contour,outerScale,bottom,top,col){
    const p=[],indices=[];
    for(const point of contour){
      const x=point.x,z=point.y;
      const center=Math.max(-STRAIGHT, Math.min(STRAIGHT,z));
      const ox=x*outerScale,oz=center+(z-center)*outerScale;
      p.push(x,bottom,z,x,top,z,ox,top,oz,ox,bottom,oz);
    }
    for(let i=0;i<contour.length;i++){
      const a=i*4,b=(i+1)%contour.length*4;
      for(let k=0;k<3;k++)indices.push(a+k,b+k,b+k+1,a+k,b+k+1,a+k+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(indices);
    const flat=g.toNonIndexed();
    flat.computeVertexNormals();
    const edge=new T.Mesh(flat,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}));
    edge.receiveShadow=true;
    scene.add(edge);
  }
  const borderPoints=[];
  const pos=floor.geometry.attributes.position;
  for(let j=0;j<pos.count;j++)borderPoints.push(new T.Vector2(pos.getX(j),-pos.getY(j)));
  kerb(borderPoints,1.0035,-.15,.122,'#d6cfbd');
  const curb=[];
  for(let s of [1,-1])for(let j=0;j<=128;j++){
    const a=j*Math.PI/128;
    curb.push(new T.Vector2(s*(R-.09)*Math.cos(a),s*(STRAIGHT+(R-.09)*Math.sin(a))));
  }
  kerb(curb,R/(R-.09),.065,.132,'#faf1db');

  const matrix=new T.Matrix4();
  const q=new T.Quaternion(), up=new T.Vector3(0,1,0);
  const boxes=[], rods=[];
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  function box(x,y,z,w,h,d,col) {
    boxes.push([new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),col]);
  }
  function rod(a,b,r,col=CREAM) {
    const dir=b.clone().sub(a),len=dir.length();
    q.setFromUnitVectors(up,dir.normalize());
    rods.push([matrix.compose(a.clone().lerp(b,.5),q,v(r,len,r)).clone(),col]);
  }
  function batch(items,geom){
    const mesh = new T.InstancedMesh(geom,new T.MeshLambertMaterial(),items.length);
    const color = new T.Color();
    items.forEach(([m,c],i)=>{
      mesh.setMatrixAt(i,m);
      mesh.setColorAt(i,color.set(c));
    });
    mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
  }

  // Filter the goal net in texture space. A fixed-width line would thicken
  // and shimmer as the camera moves from the track to the aerial view.
  const netPoints=[],netUV=[],netIndices=[];
  function goalPanel(a,b,c,d){
    const start=netPoints.length/3;
    for(const p of [a,b,c,d])netPoints.push(p.x,p.y,p.z);
    const top=b.distanceTo(c),bottom=a.distanceTo(d),height=a.distanceTo(b);
    netUV.push(0,0,0,height,top,height,bottom,0);
    netIndices.push(start,start+1,start+2,start,start+2,start+3);
  }
  // Goal frames and netting. The top and side nets slope away from the pitch.
  for(const s of [-1,1]){
    const z=s*52.5;
    box(0,2.54,z,7.44,.135,.135,CREAM);
    box(0,.13,z+s*2,7.44,.085,.085,CREAM);
    for(const x of [-3.66,3.66]){
      box(x,1.31,z,.14,2.48,.14,CREAM);
      rod(v(x,2.5,z),v(x,2.5,z+s*.9),.05);
      rod(v(x,2.5,z+s*.9),v(x,.13,z+s*2),.045);
      goalPanel(v(x,.13,z),v(x,2.5,z),v(x,2.5,z+s*.9),v(x,.13,z+s*2));
    }
    goalPanel(v(-3.66,.13,z+s*2),v(-3.66,2.5,z+s*.9),
      v(3.66,2.5,z+s*.9),v(3.66,.13,z+s*2));
    goalPanel(v(-3.66,2.5,z),v(-3.66,2.5,z+s*.9),v(3.66,2.5,z+s*.9),v(3.66,2.5,z));
    rod(v(-3.66,2.5,z+s*.9),v(3.66,2.5,z+s*.9),.037);
    for(const x of [-34,34]){
      box(x,.87,z,.055,1.58,.055,CREAM);
      box(x+.206,1.504,z,.36,.26,.04,'#f7b930');
    }
  }
  const net=new T.BufferGeometry();
  net.setAttribute('position',new T.Float32BufferAttribute(netPoints,3));
  net.setAttribute('uv',new T.Float32BufferAttribute(netUV,2));
  net.setIndex(netIndices);
  const netTile=makeCanvas(128,128);
  netTile.fillStyle='#ffffff';
  for(let j=0;j<128;j+=32){
    netTile.fillRect(j,0,3.25,128);
    netTile.fillRect(0,j,128,3.25);
  }
  const meshMap=texture(netTile);
  meshMap.wrapS=meshMap.wrapT=T.RepeatWrapping;
  meshMap.repeat.set(1.5,1.5);
  const netMat=new T.MeshBasicMaterial({color:CREAM,map:meshMap,side:T.DoubleSide,
    transparent:true,opacity:.87,depthWrite:false});
  netMat.forceSinglePass=true;
  scene.add(new T.Mesh(net,netMat));

  // Running track grandstand. A lower brick volume supports stepped terraces.
  box(-57.55,1.55,0,13.9,3,82,BRICK);
  box(-57.55,2.98,0,14.16,.18,82.35,CREAM);
  box(-57.55,.19,0,14.12,.25,82.35,'#a79a85');
  box(-49.82,.002,0,1.79,.18,83.15,'#d2c6ad');
  for(let i=-9;i<=9;i++){
    const z=i*4.25;
    const door=Math.abs(i)===4 || Math.abs(i)===9;
    const h=door?2.46:1.15,y=door?1.32:1.77;
    box(-50.57,y,z,.18,h+.25,3.03,CREAM);
    box(-50.46,y,z,.10,h,2.78,DARK);
    box(-50.39,y,z,.04,h-.12,2.65,'#4f7078');
    box(-50.34,y,z,.07,h,.09,METAL);
    box(-50.33,y+h*.24,z,.057,.07,2.7,METAL);
    if(door){
      for(const side of [-1,1])box(-50.31,1.25,z+.145*side,.067,.4,.057,CREAM);
    }else{
      box(-50.42,y-.635,z,.34,.085,3.11,'#ede5d2');
      for(const side of [-1,1])box(-50.345,y,z+.92*side,.043,h-.06,.05,METAL);
    }
  }
  for(let j=0;j<=82;j++)box(-50.52,3.52,j-41,.065,1.1,.07,METAL);
  for(let h of [3.28,4.04])box(-50.52,h,0,.08,.08,82.1,METAL);
  for(const s of [-1,1]){
    for(let j=0;j<12;j++) {
      const h=(j+1)*.375;
      const x=-52.64-j*.9;
      box(x,3+h/2,s*27,.9,h,27.9,GREEN);
      for(let k=0;k<3;k++){
        const z=s*(18+9*k);
        box(x+.32,3+h,z,.23,.055,7.75,'#87b899');
        box(x-.07,3+h+.045,z,.49,.11,7.8,j%2?'#479a75':'#3a8a6b');
        box(x-.31,3+h+.15,z,.07,.26,7.74,'#2a7659');
        for(let cushion=-6;cushion<=6;cushion++){
          box(x-.058,3+h+.103,z+cushion*.59,.414,.066,.554,
            (j+k+cushion+8)%4===0?'#419e75':'#32865f');
        }
      }
      for(let k=0;k<=3;k++){
        const z=s*(13.5+9*k);
        box(x+.215,3+h+.055,z,.45,.14,1.015,BRICK);
        box(x-.228,3+h+.148,z,.438,.275,1.05,'#e38e64');
      }
    }
    for(let z of [13.5,22.5,31.5,40.5]){
      rod(v(-52.27,4.27,s*z),v(-62.98,8.72,s*z),.055,METAL);
      for(let j=0;j<6;j++)box(-52.67-j*1.8,3.93+j*.75,z*s,.07,1,.07,METAL);
    }
    box(-63.78,5.27,s*27,1.47,4.55,27.96,BRICK);
    box(-63.79,7.53,s*27,1.5,.12,28.19,CREAM);
    box(-63.8,8.38,s*27,.09,.09,28,METAL);
    for(let j=0;j<=14;j++)box(-63.8,7.93,s*(13+2*j),.07,.86,.07,METAL);
  }
  for(let j=0;j<6;j++)box(-52.45-j*.46,3.1+j*.073,0,.46,.25+j*.146,26.06,GREEN);
  box(-59.77,3.48,0,9.55,.98,26.13,'#d3c6b4');
  box(-62.07,6.02,0,4.83,4.14,26.15,CREAM);
  box(-62.07,8.12,0,5.05,.23,26.55,'#dfdace');
  for(const s of [-1,1]){
    box(-59.63,5.23,10*s,.26,2.55,2.2,DARK);
    box(-59.48,5.23,10*s,.06,2.3,1.98,'#67848c');
    box(-59.39,5.23,10*s,.06,2.4,.09,METAL);
    for(const z of [4.8,11.92]){
      box(-59.5,6.53,z*s,.42,.19,.57,DARK);
      box(-59.29,6.51,z*s,.09,.115,.43,CREAM);
    }
    rod(v(-59.21,8.55,12.44*s),v(-59.21,9.47,12.44*s),.051,METAL);
    box(-59.21,8.73,12.44*s,.51,.88,.52,DARK);
    box(-59.54,5.38,s*4.33,.37,3.28,.46,'#efeadb');
  }
  box(-56.6,4.39,0,1.03,.81,8.9,'#b6412f');
  box(-56.6,4.844,0,1.08,.11,9.04,'#9e342b');
  for(let j=-3;j<=3;j++){
    box(-57.52,4.57,j*1.17,.145,.95,.65,'#74362d');
    box(-56.27,4.96,j*1.17,.055,.14,.32,'#f5dac0');
  }
  box(-59.48,7.73,0,.32,1.52,26.02,'#373538');
  const led=makeCanvas(2048,112);
  led.fillStyle='#332725';led.fillRect(0,0,2048,112);
  led.font='bold 82px sans-serif';led.fillStyle='#ff553c';led.textAlign='center';
  led.fillText('濂 溪 区 第 一 中 学　 ·　 田 径 运 动 场',1024,85,1960);
  const billboard=new T.Mesh(new T.PlaneGeometry(25.96,1.42),new T.MeshBasicMaterial({map:texture(led)}));
  billboard.rotation.y=Math.PI/2;
  billboard.position.set(-59.285,7.73,0);
  scene.add(billboard);

  // Five tensile fabric bays above the central podium with raised arch ribs.
  const positions=[],indices=[];
  for(let bay=0;bay<5;bay++){
    const z=-13.5+bay*5.4;
    const point=(u,t)=>v(-64.7+15*u,10.12+.68*u+.9*Math.sin(Math.PI*t)-.81*Math.sin(Math.PI*u),z+5.4*t);
    const base=positions.length/3;
    for(let j=0;j<=12;j++){
      for(let i=0;i<=14;i++){
        const p=point(i/14,j/12);
        positions.push(p.x,p.y,p.z);
        if(i&&j){
          const a=base+j*15+i;
          indices.push(a-16,a-1,a,a-16,a,a-15);
        }
      }
      if(j)for(const u of [0,1])rod(point(u,(j-1)/12),point(u,j/12),.075);
    }
    if(bay===4)box(-61.2,8.52,z+5.4,.39,2.92,.39,CREAM);
    box(-61.2,8.52,z,.39,2.92,.39,CREAM);
    for(const t of bay===4?[0,1]:[0]){
      for(let i=0;i<7;i++)rod(point(i/7,t),point((i+1)/7,t),.095);
      rod(v(-61.2,8.1,z+5.4*t),point(.89,t),.095);
      rod(v(-61.2,8.1,z+5.4*t),point(0,t),.095);
    }
  }
  const roofGeo=new T.BufferGeometry();
  roofGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  roofGeo.setIndex(indices);roofGeo.computeVertexNormals();
  const roof=new T.Mesh(roofGeo,new T.MeshLambertMaterial({color:CREAM,side:T.DoubleSide}));
  roof.receiveShadow=roof.castShadow=true;
  scene.add(roof);

  // Continuous mesh infill uses one mipmapped alpha texture, avoiding a row
  // of individually rasterised, sub-pixel wires in distant moving shots.
  const meshPos=[],meshUV=[],meshIdx=[];
  function netPanel(a,b,height){
    const n=meshPos.length/3;
    const width=a.distanceTo(b);
    meshPos.push(a.x,a.y,a.z,b.x,b.y,b.z,b.x,b.y+height,b.z,a.x,a.y+height,a.z);
    meshUV.push(0,0,width,0,width,height,0,height);
    meshIdx.push(n,n+1,n+2,n,n+2,n+3);
  }
  const meshTile=makeCanvas(256,256);
  meshTile.strokeStyle='#eef8ed';
  meshTile.beginPath();
  for(let j=-256;j<=256;j+=32){
    meshTile.moveTo(0,j);meshTile.lineTo(256,j+256);
    meshTile.moveTo(0,256+j);meshTile.lineTo(256,j);
  }
  meshTile.lineWidth=2.6;
  meshTile.stroke();
  const wireTexture=texture(meshTile);
  wireTexture.wrapS=wireTexture.wrapT=T.RepeatWrapping;
  const railing='#357d68',baseGreen='#225a4d';
  const perimeter=49.12;
  const corner=Math.PI-Math.asin((SPRINT_END+.45-STRAIGHT)/perimeter);
  function enclosure(points){
    points.forEach((a,i)=>{
      const h=a.y;
      const z=a.z;
      const x=a.x;
      rod(v(x,.01,z),v(x,h+.08,z),.076,railing);
      box(x,.21,z,.225,.37,.235,baseGreen);
      box(x,h+.092,z,.17,.079,.16,'#b8cfc0');
      if(i===0)return;
      const prev=points[i-1],height=Math.min(h,prev.y);
      for(const level of [.19,height*.54,height]){
        rod(v(prev.x,level,prev.z),v(x,level,z),.041,railing);
      }
      netPanel(v(prev.x,.19,prev.z),v(x,.19,z),height-.19);
    });
  }
  for(const s of [-1,1]){
    const nodes=[];
    // East gate and straight fence continue onto the curved ball stop.
    for(let j=0;j<10;j++)nodes.push(v(perimeter,2.68,s*(3+j*(STRAIGHT-3)/10)));
    for(let j=0;j<=34;j++){
      const a=j*corner/34;
      const x=perimeter*Math.cos(a), z=STRAIGHT+perimeter*Math.sin(a);
      nodes.push(v(x,Math.abs(x)<18?4.58:2.68,s*z));
    }
    nodes.push(v(-perimeter,2.68,s*(SPRINT_END+.45)));
    for(let j=1;j<=4;j++)nodes.push(v(-perimeter,2.68,s*(SPRINT_END+.45-3.42*j)));
    enclosure(nodes);
    // The hinged leaves sit open against the fixed sections.
    box(perimeter,1.56,s*3,.38,3.12,.38,GREEN);
    box(perimeter,3.17,s*3,.43,.15,.43,CREAM);
    box(perimeter-.228,1.48,s*6.1,.093,2.4,.089,baseGreen);
    for(const h of [.28,1.21,2.66]){
      box(perimeter-.228,h,s*4.55,.082,.084,3.11,baseGreen);
    }
    rod(v(perimeter-.23,.31,s*3.04),v(perimeter-.23,2.61,s*6.09),.038,baseGreen);
    netPanel(v(-50.52,3.28,41*s),v(-50.52,3.28,0),.76);
  }
  const screen=new T.BufferGeometry();
  screen.setAttribute('position',new T.Float32BufferAttribute(meshPos,3));
  screen.setAttribute('uv',new T.Float32BufferAttribute(meshUV,2));
  screen.setIndex(meshIdx);
  screen.computeVertexNormals();
  const meshMat=new T.MeshLambertMaterial({
    map:wireTexture,color:'#327355',side:T.DoubleSide,
    transparent:true,opacity:.81,depthWrite:false
  });
  meshMat.forceSinglePass=true;
  scene.add(new T.Mesh(screen,meshMat));

  // Flood lights are aimed towards the infield. A gusseted head frame holds
  // two banks of tilted housings with recessed pale lenses and rain visors.
  for(const s of [-1,1])for(const side of [-1,1]){
    const x=side*43.85,z=s*67.7;
    const yaw=Math.atan2(-x,-z);
    const base=new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z);
    const world=(u,h,d)=>v(u,h,d).applyMatrix4(base);
    function fixture(u,h,d,w,t,l,col,tilt=0){
      const m=new T.Matrix4().makeRotationX(tilt);
      m.scale(v(w,t,l)).setPosition(u,h,d);
      boxes.push([m.premultiply(base),col]);
    }
    box(x,.34,z,1.19,.69,1.19,'#b4b4a8');
    box(x,.712,z,1.06,.1,1.06,'#dfdbc9');
    for(const a of [-1,1])for(const b of [-1,1]){
      box(x+a*.355,.8,z+b*.355,.074,.115,.074,DARK);
    }
    rod(v(x,.74,z),v(x,2.45,z),.288,DARK);
    rod(v(x,2.4,z),v(x,10.72,z),.199,METAL);
    rod(v(x,10.68,z),v(x,18.74,z),.155,'#b1bfc0');
    for(const h of [2.44,10.69,16.68])rod(v(x,h-.06,z),v(x,h+.07,z),.24,'#687b7d');
    fixture(0,1.46,.28,.43,.72,.25,'#758587');
    fixture(0,1.48,.42,.32,.52,.047,'#bcc5be');
    fixture(0,16.99,-.13,3.47,.111,.78,'#71858a');
    for(const a of [-1,1]){
      rod(world(0,15.84,0),world(a*1.56,16.97,-.11),.062,DARK);
      fixture(a*1.35,17.8,-.13,.1,1.56,.11,DARK);
      fixture(a*1.6,17.32,-.49,.064,.68,.064,METAL);
    }
    fixture(0,17.68,-.49,3.31,.066,.068,METAL);
    for(let b=0;b<2;b++){
      const y=17.65+b*.72;
      fixture(0,y,.019,3.85,.148,.19,DARK);
      for(let a=-2;a<=2;a++){
        const u=a*.768;
        fixture(u,y,.256,.713,.596,.333,'#556a70',.28);
        fixture(u,y-.057,.44,.613,.494,.057,'#fff5d7',.28);
        fixture(u,y+.243,.453,.744,.048,.245,'#85989e',.28);
      }
    }
  }
  batch(boxes,new T.BoxGeometry());
  batch(rods,new T.CylinderGeometry(1,1,1,8));
}
