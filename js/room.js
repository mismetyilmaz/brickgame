import * as T from 'three'

// The room is painted once per lighting change, behind the real tabletop.
export function room(scene,table,camera){
 const c=document.createElement('canvas')
 c.width=1600;c.height=350
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 scene.background=map
 const edge=new T.Plane(new T.Vector3(0,0,1),12)
 table.material.clippingPlanes=[edge]
 table.castShadow=false
 const eye=new T.Vector3()
 function align(radius){
  camera.getWorldDirection(eye)
  const tilt=Math.hypot(eye.x,eye.z)
  edge.normal.set(-eye.x/tilt,0,-eye.z/tilt)
  edge.constant=radius
  const cutoff=new T.Vector3().copy(edge.normal).multiplyScalar(-radius)
  cutoff.y=-.55
  camera.updateMatrixWorld()
  const y=Math.min(1,Math.max(.02,(1-cutoff.project(camera).y)/2))
  map.repeat.x=Math.min(1,innerWidth/(innerHeight*y*3.5))
  map.offset.x=(1-map.repeat.x)*.5
  map.repeat.y=1/y
  map.offset.y=1-map.repeat.y
 }
 function draw(mode){
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function circle(x,y,r,c){
   ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill()
  }
  function gradient(a,b){
   const g=ctx.createLinearGradient(0,0,0,350)
   g.addColorStop(0,a);g.addColorStop(1,b)
   return g
  }
  const night=mode===2
  rect(0,0,1600,350,gradient(...[['#ae7863','#edc49b'],['#93485b','#e99158'],['#282742','#664256']][mode]))
  rect(408,0,824,315,'#653c32')
  rect(430,0,780,290,gradient(...[['#94bdcb','#ffebc8'],['#bd7997','#ffcb86'],['#1a2449','#6776a0']][mode]))
  let seed=619
  const rng=()=>((seed=seed*16807%2147483647)/2147483647)
  ctx.save()
  ctx.beginPath();ctx.rect(430,0,780,290);ctx.clip()
  for(let i=0;i<78;i++)circle(420+rng()*800,215+rng()*110,18+rng()*60,night?'#111f4599':'#40655c40')
  for(let i=0;i<55;i++)circle(430+rng()*780,130+rng()*155,2+rng()*9,'#ffebacbb')
  for(let i=0;i<330;i++){
   const x=430+rng()*780,y=rng()*300
   ctx.strokeStyle='#ffffff80';ctx.lineWidth=1+rng()*2
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2,y+4+rng()*22);ctx.stroke()
   circle(x,y,2,'#ffffff88')
  }
  ctx.restore()
  for(const x of [586,996])rect(x,0,19,300,'#84523f')
  rect(430,85,780,12,'#905e47')
  rect(382,291,881,22,'#b97e58')
  for(let i=0;i<8;i++){
   const x=1238+i*42,y=40+rng()*90
   rect(x,y,38,348-y,['#835248','#516961','#d4a35e','#973f43'][i%4])
   rect(x,y+25,38,5,'#ffe5aa70')
  }
  const halo=ctx.createRadialGradient(290,166,10,290,166,205)
  halo.addColorStop(0,'#fff6b7');halo.addColorStop(1,'#ffc35c00')
  rect(0,0,510,350,halo)
  rect(279,125,17,218,'#704331')
  rect(205,323,162,17,'#714337')
  circle(287,162,36,'#fff7c9')
  ctx.beginPath();ctx.moveTo(225,23);ctx.lineTo(350,23);ctx.lineTo(398,166);ctx.lineTo(176,166);ctx.closePath()
  ctx.fillStyle=gradient('#eb8551','#fff3a0');ctx.fill()
  for(let i=0;i<13;i++){
   const x=i*131,y=50+Math.sin(i*.7)*35
   if(i){
    ctx.beginPath();ctx.moveTo(x-131,50+Math.sin((i-1)*.7)*35);ctx.lineTo(x,y);ctx.strokeStyle='#584133aa';ctx.stroke()
   }
   ctx.shadowColor='#ffcc52';ctx.shadowBlur=20;circle(x,y,8,'#fff2b4');ctx.shadowBlur=0
  }
  rect(0,337,1600,13,'#512d3188')
  const copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height
  copy.getContext('2d').drawImage(c,0,0)
  ctx.filter='blur(4px)';ctx.drawImage(copy,0,0);ctx.filter='none'
  map.needsUpdate=true
 }
 return {draw,align}
}
