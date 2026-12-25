// The host reserves a normal piece lock. A matching visit lock tells all
// clients which loose mesh to animate. Guests can signal a pet for that visit.
export function catPlay(room,change){
 let visit=null,pending=false,finished=false,requested=false
 function show(next){
  if(visit?.tag===next?.tag)return
  requested=false
  visit=next
  change(next?.id??null)
 }
 function pet(){
  if(!visit)return
  if(pending){requested=true;return}
  if(!room){show(null);return}
  const {tag,id}=visit
  pending=true
  const request=room.owner===room.uid?room.returnPiece(id,tag):room.take('pPet_'+tag)
  request.catch(()=>{}).finally(()=>{pending=false})
 }
 function locks(data){
  if(!room||finished)return
  const tag=Object.keys(data).find(k=>/^pCat_\d{1,4}_\d+$/.test(k)&&data[k]===room.owner&&data['p'+k.split('_')[1]]===data[k])
  show(tag?{tag,id:Number(tag.split('_')[1])}:null)
  if(tag&&room.uid===room.owner&&data['pPet_'+tag])pet()
  for(const k of Object.keys(data)){
   if(k.startsWith('pPet_pCat_')&&data[k]===room.uid&&!data[k.slice(5)])room.drop(k).catch(()=>{})
  }
 }
 async function wake(id){
  if(pending||finished||visit||id==null)return
  if(!room){show({tag:'solo',id});return}
  if(room.owner!==room.uid||!room.connected)return
  pending=true
  const tag='pCat_'+id+'_'+crypto.getRandomValues(new Uint32Array(1))[0]
  try{await room.borrowPiece(id,tag)}
  catch{ /* A player may already have picked it up. */ }
  finally{
   pending=false
   if(requested&&visit)pet()
  }
 }
 return {wake,pet,locks,close(){finished=true;visit=null}}
}
