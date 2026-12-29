// Work in studs. A new 20-stud section extends the same loop by ten trays.
export function animateCandy(key,pivot,time,sections){
 const home=pivot.userData.home
 if(key.startsWith('bonbon')){
  const id=Number(key.slice(6)),j=id%10
  const width=20*sections-4,loop=2*(width+8)
  const d=(id*loop/(10*sections)+time*3)%loop
  const x=d<width?d:d<width+8?width:d<2*width+8?2*width+8-d:0
  const z=d<width?0:d<width+8?d-width:d<2*width+8?8:loop-d
  pivot.position.x=-30+x-4*(j%5)
  pivot.position.z=z-(j<5?0:8)
 }else if(key.startsWith('piston')){
  // The top of each sliding shaft stays attached to the overhead rail.
  const front=key.endsWith('_16')
  const lift=4+2.6*(1+Math.cos(time*3+Number(key[6])*2+(front?Math.PI:0)))
  pivot.position.z=home.z-(front?7:11)
  pivot.position.y=home.y+lift*.32
  pivot.scale.y=(28-lift)/24
 }else if(key.startsWith('cart')){
  pivot.position.x=home.x+3.9*Math.sin(time*.72+Number(key[4]))
 }else if(key.startsWith('mix')||key==='spinner'){
  pivot.rotation.y=time*(key==='mix1'?-.95:1.25)
 }
}
