// Tank coordinates in studs. Each species has a separate swimming depth.
export function pose(id,t){
 const i=Number(id.slice(-1))||0
 if(id.startsWith('fish')){
  const a=t*.29+i*Math.PI/3
  return [20*Math.sin(a),31+1.25*Math.sin(2*a+t),-11+10*Math.cos(a),Math.atan2(10*Math.sin(a),20*Math.cos(a))]
 }
 if(id.startsWith('turtle')){
  const a=t*.146+i*Math.PI
  return [17*Math.sin(a),39+Math.sin(t*.6+i),-11+9*Math.cos(a),Math.atan2(9*Math.sin(a),17*Math.cos(a))]
 }
 if(id.startsWith('jelly'))return [(i-1)*17+1.5*Math.cos(t*.45+i),21+1.5*Math.sin(t*1.4+i),1+Math.sin(t*.7+i),0]
 return [6*Math.sin(t*.155),50+1.6*Math.cos(t*.38),-10+5*Math.sin(t*.17),.23*Math.sin(t*.3)]
}
