// Centre line in board studs. Both the track meshes and the rolling balls use it.
export const times=[8.4,3.1,2.65,1.8,3.65,2.9,5.4,5.9]
export const keys=[0,1,2,3,4,5,6].map(i=>14+4*i)
export function route(n,u,branch=0){
 const pi=Math.PI
 switch(n){
  case 1:{
   const a=pi*(.5+5*u)
   return [12+6*Math.cos(a),5.8+34.2*u,12+6*Math.sin(a)]
  }
  case 2:return [12+36*u,40-7*u,6]
  case 3:return [48+(branch?5:10)*Math.sin(pi*u),33-4.5*u,16-10*Math.cos(pi*u)]
  case 4:return [48-22*u,28.5-5*u,26]
  case 5:{
   // Two straight runs with a half-circle through the western arch.
   const d=u*(14+12*pi)
   if(d<=14)return [26-d,23.5-d*2/14,26]
   const a=(d-14)/12
   return [12-8*Math.sin(a),21.5-3.2*a/pi,38-12*Math.cos(a)]
  }
  case 6:return [12+28*u,18.3-1.9*u,50]
  case 7:{
   if(u<.14)return [40+10*u/.14,16.4-.6*u/.14,50]
   const t=(u-.14)/.86
   if(t>.9){
    const f=(t-.9)*10
    return [50+1.4*(1-f),10.1-2.5*f,41]
   }
   const f=t/.9,r=9-7.6*f,a=pi*(.5-4.5*f)
   return [50+r*Math.cos(a),10.1+.75*(r-1.4),41+r*Math.sin(a)]
  }
  case 8:{
   const d=u*(28+11*pi),y=7.6-1.8*u
   if(d<5*pi)return [40+10*Math.cos(d/10),y,41-4.5*Math.sin(d/10)]
   if(d<5*pi+22)return [40-(d-5*pi),y,36.5]
   if(d<8*pi+22){
    const a=(d-5*pi-22)/6
    return [18-6*Math.sin(a),y,29+7.5*Math.cos(a)]
   }
   if(d<8*pi+28)return [12,y,29-(d-8*pi-22)]
   const f=(d-8*pi-28)/(3*pi)
   return [12-12*f*f*(1-f),y,18+(1-f)**2*(5+4*f)]
  }
 }
}
