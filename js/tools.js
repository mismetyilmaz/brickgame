import {valid,removable,bounds} from './rules.js'

export class Build {
 board=[]
 past=[]
 future=[]
 edit(before,after){
  if(!before&&!after)return false
  if(before&&!this.board.includes(before))return false
  const rest=before?this.board.filter(p=>p!==before):this.board
  const local=this.scope?this.scope(rest,before||after):rest
  if(after&&!valid(after,local))return false
  if(before&&(!after||before.r!==after.r||before.x!==after.x||before.z!==after.z||before.y!==after.y)){
   if(!removable(null,after?[...local,after]:local))return false
  }
  this.past.push(this.board)
  this.future=[]
  this.board=after?[...rest,after]:rest
  return true
 }
 travel(redo){
  const [from,to]=redo?[this.future,this.past]:[this.past,this.future]
  if(!from.length)return false
  to.push(this.board)
  this.board=from.pop()
  return true
 }
 rotate(p){
  const a=bounds(p),r=(p.r+1)%4
  const shift=(a.X-a.x-a.Z+a.z)/2
  for(const dx of new Set([Math.floor(shift),Math.ceil(shift)])){
   for(const dz of new Set([Math.ceil(-shift),Math.floor(-shift)])){
    const next={...p,r,x:p.x+dx,z:p.z+dz}
    if(this.edit(p,next))return next
   }
  }
 }
}
