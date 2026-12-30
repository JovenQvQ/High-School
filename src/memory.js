import * as T from 'three'
import {pi,tau,geo} from './kit.js'

// Local +Z faces the dining hall. The camera looks from the dining hall
// towards the auditorium. Bake the small uniform and sculpture details once.
export function plazaFigures(k,X,Z){
 const pos=[],norm=[],colors=[],indices=[]
 const skin=0xefaf84,blush=0xd8906c,navy=0x23232d,ink=0x25202a,hair=0x271f26
 const white=0xf5f4ee,orange=0xff7c41,sole=0xd1c9bc,bronze=0x354442
 const v=p=>new T.Vector3(...p),up=new T.Vector3(0,1,0)
 let origin=new T.Matrix4()
 function add(g,col,p,rot=new T.Quaternion()){
  g.applyMatrix4(new T.Matrix4().compose(v(p),rot,new T.Vector3(1,1,1)).premultiply(origin))
  const c=new T.Color(col),start=pos.length/3
  pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array)
  for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b)
  for(let i of g.index.array)indices.push(i+start)
  g.dispose()
 }
 const turn=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 const oval=(p,w,h,d,c,...r)=>add(new T.SphereGeometry(1,18,12).scale(w,h,d),c,p,turn(...r))
 function limb(p,q,a,b,c){
  const dir=v(q).sub(v(p)),mid=v(p).lerp(v(q),.5)
  add(new T.CylinderGeometry(b,a,dir.length(),14),c,mid.toArray(),new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
 }
 function cord(pts,r,c){
  const path=new T.CatmullRomCurve3(pts.map(v))
  add(new T.TubeGeometry(path,pts.length*4,r,7),c,[0,0,0])
 }
 function joint(p,q,r,s,c){
  limb(p,q,r,s,c);oval(p,r,r,r,c);oval(q,s,s,s,c)
 }
 function loft(rows,c){
  const p=[],idx=[]
  rows.forEach(([y,x,z,w,d],i)=>{
   for(let j=0;j<32;j++){
    const a=tau*j/32
    p.push(x+w*Math.sin(a),y,z+d*Math.cos(a))
    if(i){const b=(i-1)*32+j,j2=(i-1)*32+(j+1)%32;idx.push(b,j2,b+32,j2,j2+32,b+32)}
   }
  })
  add(geo(p,idx),c,[0,0,0])
 }
 const base=new T.Matrix4().makeTranslation(0,.084,1.019)
 origin=base
 // Seated with a bent right elbow on the knee, the other hand on her waist.
 const hip=[0,.536,0],knee=[-.343,.521,.299],other=[.208,.487,.419]
 const ankles=[[-.478,.122,.464],[.158,.126,.688]]
 oval(hip,.215,.12,.157,navy)
 for(let i=0;i<2;i++){
  const s=i?1:-1,kn=i?other:knee,an=ankles[i],a=[s*.094,.536,0]
  joint(a,kn,.114,.087,navy);limb(kn,an,.087,.072,navy)
  const bottom=v(an).lerp(v(kn),.119).toArray()
  limb(bottom,an,.078,.074,navy)
  cord([[s*.19,.574,.008],[s*.207,.566,.112],[kn[0]+s*.084,kn[1]+.003,kn[2]],[an[0]+s*.071,an[1]+.004,an[2]-.01]],.0075,orange)
  const yaw=i?.095:-.66
  origin=base.clone().multiply(new T.Matrix4().makeTranslation(an[0],0,an[2])).multiply(new T.Matrix4().makeRotationY(yaw))
  oval([0,.103,0],.048,.067,.054,white)
  oval([0,.029,.058],.064,.028,.132,sole)
  oval([0,.057,.058],.061,.041,.128,0xe0dcd6)
  oval([0,.079,.016],.061,.047,.081,0xefece4)
  for(let n=0;n<5;n++){
   const z=.049+n*.014,y=.121-.0065*n
   limb([-.03,y,z],[.03,y,z+.005],.0033,.0033,0xa49e96)
  }
  for(const side of [-1,1])cord([[side*.052,.079,-.023],[side*.062,.056,.034],[side*.053,.06,.127]],.005,0xb9b4aa)
  origin=base
 }
 // Collared black and white sports shirt, orange side panels and piping.
 loft([[.515,.01,.013,.18,.116],[.558,.015,.012,.209,.14],[.616,.005,.023,.182,.13],
  [.71,-.008,.04,.16,.119],[.8,-.037,.056,.176,.132],[.927,-.074,.077,.207,.124],
  [.979,-.085,.084,.195,.1],[1.008,-.09,.093,.077,.08]],white)
 for(const s of [-1,1]){
  cord([[.009+s*.19,.561,.054],[s*.169,.637,.074],[-.024+s*.153,.783,.095],[-.05+s*.174,.87,.118]],.023,orange)
  limb([-.087,1,.092],[-.062+s*.178,.937,.084],.069,.089,navy)
  cord([[-.09,1.003,.17],[-.098+s*.092,1.012,.1],[-.091+s*.077,1.02,.041]],.017,navy)
  limb([-.084+s*.077,1.008,.151],[-.095+s*.03,.925,.204],.03,.013,navy)
 }
 limb([-.092,.976,.096],[-.133,1.096,.151],.075,.068,skin)
 cord([[-.084,.935,.198],[-.065,.866,.209],[-.055,.807,.193]],.008,0xd8d6cb)
 for(let i=0;i<2;i++)oval([-.079+i*.014,.903-i*.036,.211],.005,.005,.004,0x999992)
 oval([.028,.859,.19],.026,.033,.007,0x29364a,.1,.32)
 oval([.028,.86,.197],.015,.018,.004,0x899aa2)
 const temple=[-.326,1.093,.328],elbow=[-.353,.643,.3]
 joint([-.286,.817,.185],elbow,.054,.043,skin)
 joint(elbow,[-.397,.944,.344],.044,.038,skin)
 limb([-.397,.923,.344],[-.382,1.027,.345],.041,.028,skin)
 joint([-.382,1.026,.345],temple,.032,.038,skin)
 for(let i=0;i<4;i++){
  const z=.305+i*.012
  cord([[-.352,1.074,z],[-.322,1.112,z],[-.292,1.111-i*.005,z-.007]],.009,skin)
 }
 joint([.251,.89,.072],[.354,.831,.019],.059,.048,skin)
 joint([.354,.831,.019],[.246,.663,.089],.049,.035,skin)
 limb([.273,.696,.077],[.256,.672,.087],.041,.041,0x422e2a)
 oval([.287,.695,.102],.028,.025,.013,0xbc955e,.4,.58)
 oval([.291,.697,.111],.02,.019,.01,0x202531)
 joint([.246,.663,.089],[.161,.665,.126],.035,.036,skin)
 for(let i=0;i<4;i++)cord([[.18,.688-i*.013,.119],[.142,.688-i*.014,.136],[.103,.689-i*.014,.152]],.008,skin)
 for(const [a,b] of [[[-.211,.935,.1],[-.308,.795,.19]],[[.062,.938,.079],[.249,.873,.059]]]){
  joint(a,v(a).lerp(v(b),.31).toArray(),.079,.08,navy)
  limb(a,b,.08,.086,navy)
  const m=v(a).lerp(v(b),.95).toArray()
  limb(m,b,.089,.089,0x30303b)
 }
 cord([[-.15,1.01,.12],[-.243,.999,.123],[-.311,.908,.179],[-.36,.831,.205]],.006,orange)
 cord([[-.013,1.013,.121],[.081,1.019,.105],[.163,.986,.097],[.264,.954,.08]],.006,orange)
 // Head and glasses share one local frame, so the rims stay aligned in profile.
 origin=base.clone().multiply(new T.Matrix4().compose(v([-.202,1.12,.199]),turn(.365,-.78,.31),v([1,1,1])))
 loft([[-.151,0,.042,.014,.02],[-.125,0,.035,.074,.074],[-.053,0,.01,.112,.117],
  [.032,0,-.003,.12,.131],[.096,0,-.014,.102,.114],[.13,0,-.012,.054,.068],[.139,0,0,.003,.003]],skin)
 oval([0,.046,-.048],.138,.139,.15,ink,.34)
 oval([0,.105,-.017],.131,.087,.123,hair,.17)
 oval([0,.108,-.167],.066,.063,.065,0x141620)
 cord([[0,.136,-.183],[.002,.139,-.231],[.018,.066,-.299],[.022,-.079,-.369]],.045,hair)
 limb([.022,-.079,-.369],[.035,-.178,-.399],.045,.014,ink)
 for(const s of [-1,1]){
  oval([s*.113,-.023,-.009],.025,.041,.028,skin)
  oval([s*.128,-.021,-.003],.013,.022,.016,blush)
  cord([[s*.02,.103,.084],[s*.091,.074,.061],[s*.118,.032,.043],[s*.109,-.068,.044],[s*.086,-.117,.052]],.0054,hair)
  cord([[s*.025,.004,.127],[s*.057,.011,.116],[s*.085,.011,.094]],.005,ink)
  cord([[s*.03,-.029,.123],[s*.057,-.034,.117],[s*.08,-.023,.098]],.0034,ink)
  add(new T.TorusGeometry(.046,.0035,6,28).scale(1,.864,1),0xb88853,[s*.056,-.036,.14],turn(.02,s*.23))
  cord([[s*.101,-.03,.126],[s*.119,-.004,.043],[s*.124,.002,-.022]],.0036,0xb88853)
 }
 limb([-.012,-.028,.153],[.012,-.028,.153],.003,.003,0xbc8c59)
 oval([0,-.058,.127],.016,.016,.016,skin)
 cord([[-.029,-.088,.113],[.002,-.094,.118],[.025,-.089,.114]],.003,0x9b5641)

 // Small figures cast in bronze on and around the football plinth.
 function runner(x,y,z,yaw,size,kick=0){
  origin=new T.Matrix4().compose(v([x,y,z]),turn(0,yaw),v([size,size,size]))
  const a=[0,.565,0]
  joint(a,[0,.91,.072],.119,.135,bronze)
  limb([0,.89,.064],[0,1.032,.103],.062,.05,bronze)
  oval([0,1.11,.105],.106,.134,.117,bronze,.124)
  oval([0,1.163,.085],.115,.102,.132,0x263533)
  oval([0,1.086,.217],.017,.02,.029,bronze)
  for(const s of [-1,1]){
   oval([.098*s,1.09,.091],.018,.029,.022,bronze)
   const shoulder=[.116*s,.88,.061],arm=[.179*s,.81,s*.18+.097],hand=[.206*s,.78+s*.134,.112+s*.355]
   joint(shoulder,arm,.052,.036,bronze);joint(arm,hand,.037,.028,bronze)
   oval(hand,.033,.031,.052,bronze)
   const thigh=[.067*s,.547,0],knee=[.079*s,.341+(s<0?kick:0),-.186*s],foot=s===1?[.083,.196,-.444]:[-.086,.071+kick*1.33,.223+kick]
   const mid=v(thigh).lerp(v(knee),.67).toArray()
   limb(thigh,mid,.097,.084,bronze);joint(mid,knee,.062,.052,bronze)
   joint(knee,foot,.051,.038,bronze);oval([foot[0],foot[1]-.02,foot[2]+.04],.053,.049,.106,bronze,s===1?-.93:0)
  }
 }
 runner(-4.66,.091,1.07,1.44,1.09)
 runner(4.93,.085,1.36,-1.9,.97,.061)
 runner(-2.35,.085,-3.56,1.8,.94)
 runner(.187,3.105,-.075,-1.01,.84,.104)
 const g=geo(pos,indices,null,colors)
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 const people=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
 people.rotation.y=pi;people.position.set(X,0,Z)
 people.castShadow=people.receiveShadow=true;k.scene.add(people)
}
