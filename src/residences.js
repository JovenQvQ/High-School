// Relative placement is illustrative. See the alumni recollection in the tour.
// Each pair shares one arcade. Keep the mesh, camera and captions in sync.
export const pairs=[
 {x:345,group:'女生宿舍',halls:[['志洁楼','zhijie','ZHI JIE LOU'],['行芳楼','xingfang','XING FANG LOU']]},
 {x:427,group:'男生宿舍',halls:[['宁静楼','ningjing','NING JING LOU'],['致远楼','zhiyuan','ZHI YUAN LOU']]}
]
export const halls=pairs.flatMap(({x,group,halls})=>halls.map(([name,slug,latin],i)=>({
 name,slug,latin,group,x,z:i?58:21,front:x-36.56
})))
export const courtZ=39.5
export const bridgeX=x=>x-36.56+2.7
export function onResidence(x,z){
 return pairs.some(p=>{
  const dx=Math.abs(x-bridgeX(p.x))
  return (dx<4.2&&Math.abs(z-courtZ)<10.2)||
   (x>p.x-42&&x<p.x+35&&Math.abs(Math.abs(z-courtZ)-18.5)<9.6)
 })
}
export function dormView(i,aspect){
 const {front,z}=halls[i]
 // Stay southwest of the white return so the vertical inscription is legible.
 const east=front>350
 const distance=east?10.3:21
 return [front-distance,13.3,z+(east?20:18),front-2.8,aspect<1?17.3:13.6,z+3,Math.min(95,(east?61:48)+Math.max(0,1.36-aspect)*39)]
}
