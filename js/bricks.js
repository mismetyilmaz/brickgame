import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {parts,size} from './rules.js'
export const unit=.32
const cache=new Map(), paints=new Map()
export function paint(color){
 if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.34}))
 return paints.get(color)
}
// Stud bases sit inside the supporting plastic. Only the wall, bevel and cap show.
export function stud(radius,height){
 return new T.LatheGeometry([[radius,0],[radius,height-.02],[radius-.012,height],[0,height]].map(p=>new T.Vector2(...p)),16).toNonIndexed()
}
export function cylinder(radius,height){
 const points=[[0,0],[radius,0],[radius,height-.025],[radius-.008,height-.008],[radius-.025,height],[0,height]]
 return new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),20).toNonIndexed()
}
const profiles={0:['flame','Alev'],2:['log','Kütük'],4:['bough','Yapraklı dal'],3:['pane','Pencere çerçevesi'],20:['pillow','Minder'],21:['book','Açık kitap'],23:['vinyl','Plak'],24:['leaf','Yaprak'],1:['wheels','Tekerlek çifti'],18:['flower','Çiçek'],19:['grille','Izgara'],35:['column','Sütun'],36:['drum','Kazan']}
let styles={}
export function modelParts(map={}){
 styles=map
}
const japaneseParts={0:['bamboo','Bambu'],2:['sticks','Yemek çubuğu'],19:['sushi','Suşi'],22:['tile','Kavisli kiremit'],23:['bowl','Kâse'],25:['koi','Koi balığı'],26:['umbrella','Şemsiye'],35:['lantern','Kâğıt fener']}
const candyParts={0:['stick','Şeker çubuğu'],2:['wafer','Gofret'],18:['bean','Kakao çekirdeği'],19:['sweet','Pralin'],22:['bar','Çikolata barı'],23:['tablet','Tablet çikolata'],25:['cookie','Kurabiye'],35:['pop','Lolipop']}
const wizardParts={0:['candle','Mum'],3:['arch','Kemerli pencere'],23:['gear','Dişli'],25:['mushroom','Mantar şapkası'],26:['wing','Kanat'],35:['flask','İksir şişesi']}
export function profile(type){
 const magic=wizardParts[type]
 if(magic&&styles[type]===magic[0])return magic
 const candy=candyParts[type]
 if(candy&&styles[type]===candy[0])return candy
 const special=japaneseParts[type]
 if(special&&styles[type]===special[0])return special
 if(type===2&&styles[type]==='croissant')return ['croissant','Kruvasan']
 if(type===4&&styles[type]==='bike')return ['bike','Bisiklet']
 if(type===35&&styles[type]==='cup')return ['cup','Fincan']
 const entry=profiles[type]
 return entry&&styles[type]===entry[0]?entry:null
}
export const partName=type=>profile(type)?.[1]||parts[type].kind
export function geometry(type,covered=false){
 const variant=profile(type)?.[0],key=(size===64?'rail-':'')+(variant||type)+(covered?"-covered":"")
 if(cache.has(key))return cache.get(key)
 const {kind,w,d,h}=parts[type],height=h*unit-.023
 let body=new RoundedBoxGeometry(w-.04,height,d-.04,size===64?1:2,.065).translate(0,height/2,0)
 if(kind==='Yuvarlak')body=cylinder(w/2-.02,height)
 if(kind==='Eğim'){
  const pos=body.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)*(1-.76*Math.max(0,pos.getX(i)+w/2-1)/(w-1)))
  body.computeVertexNormals()
 }
 const shapes=[body]
 if(variant==='column'||variant==='drum'){
  const radius=w/2-.025
  shapes[0]=cylinder(radius-.075,height)
  for(const y of [0,height-.14])shapes.push(cylinder(radius,.14).translate(0,y,0))
  if(variant==='column')for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   shapes.push(cylinder(.063,height-.24).translate(.41*Math.cos(a),.12,.41*Math.sin(a)))
  }
 }
 if(variant==='flask'||variant==='candle'){
  const path=variant==='flask'?[[0,0],[.39,0],[.45,.12],[.2,.58],[.14,.63],[.14,.78],[.2,.8],[.2,.92],[0,.92]]:[[0,0],[.23,0],[.23,.6],[.08,.61],[.16,.76],[0,1.08]]
  shapes[0]=new T.LatheGeometry(path.map(p=>new T.Vector2(...p)),16).toNonIndexed()
 }
 if(variant==='arch'){
  shapes.length=0
  for(const x of [-1.88,0,1.88])shapes.push(new RoundedBoxGeometry(.2,height,.8,1,.05).translate(x,height/2,0))
  for(const x of [-.94,.94])shapes.push(new T.TorusGeometry(.89,.1,6,16,Math.PI).toNonIndexed().scale(1,.76,3).translate(x,.16,0))
  shapes.push(new RoundedBoxGeometry(3.96,.16,.96,1,.04).translate(0,.08,0))
 }
 if(variant==='gear'){
  shapes[0]=cylinder(.8,.22)
  shapes.push(cylinder(.32,.3))
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   shapes.push(new RoundedBoxGeometry(.27,.21,.2,1,.03).rotateY(-a).translate(.86*Math.cos(a),.11,.86*Math.sin(a)))
  }
 }
 if(variant==='mushroom'){
  shapes[0]=new T.SphereGeometry(1,16,8).toNonIndexed().scale(1.95,.18,.96).translate(0,.18,0)
  for(let i=-1;i<=1;i++)shapes.push(cylinder(.18,.09).translate(i,.29,0))
 }
 if(variant==='wing'){
  const wing=new T.Shape()
  wing.moveTo(-2.95,-.94);wing.lineTo(2.96,-.94)
  wing.quadraticCurveTo(.5,.2,2,.96);wing.lineTo(-2.95,.96);wing.closePath()
  shapes[0]=new T.ExtrudeGeometry(wing,{depth:.2,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,.03,0)
 }
 if(variant==='stick')shapes[0]=cylinder(.32,height)
 if(variant==='wafer'){
  shapes.length=0
  for(let i=0;i<5;i++)shapes.push(new RoundedBoxGeometry(i%2?2.8:2.96,.18,.94,1,.04).translate(0,.1+i*.185,0))
 }
 if(variant==='bar'||variant==='tablet'){
  shapes[0]=new RoundedBoxGeometry(w-.04,.105,d-.04,1,.035).translate(0,.055,0)
  for(let i=0;i<w;i++)for(let j=0;j<d;j++)shapes.push(new RoundedBoxGeometry(.89,.22,.88,2,.085).translate(i-(w-1)/2,.2,j-(d-1)/2))
 }
 if(variant==='bean'||variant==='sweet'){
  shapes.length=0
  for(const side of [-1,1])shapes.push(new T.SphereGeometry(1,12,8).toNonIndexed().scale(w*.46,.18,.24).translate(0,.18,side*.21))
 }
 if(variant==='cookie'){
  shapes[0]=new RoundedBoxGeometry(3.93,.25,1.94,3,.12).translate(0,.13,0)
  for(let i=0;i<9;i++)shapes.push(cylinder(.13,.085).translate(Math.sin(i*2.1)*1.45,.24,(i%3-1)*.55))
 }
 if(variant==='pop'){
  shapes[0]=cylinder(.11,.48)
  shapes.push(cylinder(.43,.28).rotateX(Math.PI/2).translate(0,.62,-.14))
  for(const r of [.15,.31])shapes.push(new T.TorusGeometry(r,.045,5,18).toNonIndexed().translate(0,.62,.14))
 }
 if(variant==='bamboo'||variant==='lantern'){
  const lamp=variant==='lantern'
  shapes[0]=lamp?new T.SphereGeometry(.48,12,8).toNonIndexed().translate(0,.47,0):cylinder(.28,height)
  for(const y of [.02,.83])shapes.push(cylinder(.355,.09).translate(0,y,0))
  if(lamp)for(const y of [.25,.47,.69])shapes.push(cylinder(y===.47?.49:.44,.045).translate(0,y,0))
 }
 if(variant==='sticks'){
  shapes.length=0
  for(const sign of [-1,1])shapes.push(cylinder(.097,2.91).rotateZ(Math.PI/2).translate(1.455,.1,0).rotateY(sign*.095).translate(0,0,sign*.25))
 }
 if(variant==='bowl'){
  const outline=[[0,0],[.43,0],[.46,.12],[.72,.31],[.96,.74],[.96,.82],[.83,.82],[.62,.43],[.3,.23],[0,.23]]
  shapes[0]=new T.LatheGeometry(outline.map(p=>new T.Vector2(...p)),20).toNonIndexed()
  for(const x of [-.34,0,.34])shapes.push(new T.TorusGeometry(.27,.053,6,14).toNonIndexed().rotateX(1.57).translate(x,.54,0))
 }
 if(variant==='sushi'){
  shapes[0]=new RoundedBoxGeometry(1.48,.34,.83,3,.16).translate(0,.17,0)
  shapes.push(new RoundedBoxGeometry(1.86,.22,.9,3,.1).translate(0,.4,0))
  for(let x=-.6;x<.7;x+=.4)shapes.push(new RoundedBoxGeometry(.06,.06,.8,1,.02).rotateY(.3).translate(x,.515,0))
 }
 if(variant==='tile'){
  shapes.length=0
  for(let x=-2.5;x<3;x++)shapes.push(cylinder(.485,.92).rotateX(Math.PI/2).translate(x,0,-.46))
 }
 if(variant==='koi'){
  shapes[0]=new T.SphereGeometry(1,14,8).toNonIndexed().scale(1.38,.4,.58).translate(.46,.4,0)
  for(const sign of [-1,1]){
   shapes.push(new T.SphereGeometry(1,10,6).toNonIndexed().scale(.71,.14,.31).rotateY(-sign*.63).translate(-1.3,.34,sign*.32))
   shapes.push(cylinder(.09,.11).translate(1.29,.64,sign*.26))
  }
 }
 if(variant==='umbrella'){
  shapes[0]=new T.ConeGeometry(1,.92,12).toNonIndexed().scale(2.92,1,.98).translate(0,.46,0)
  shapes.push(cylinder(.12,1.08))
 }
 if(variant==='croissant'){
  shapes.length=0
  for(let i=-3;i<=3;i++){
   const r=.46-.072*Math.abs(i)
   shapes.push(new T.SphereGeometry(1,12,8).toNonIndexed().scale(.35,r,r*.83).rotateY(-i*.13).translate(i*.376,r,i*i*.059-.17))
  }
 }
 if(variant==='bike'){
  shapes.length=0
  for(const x of [-1.9,1.9])shapes.push(new T.TorusGeometry(.89,.12,6,24).toNonIndexed().translate(x,1,0))
  function bar(x,y,a,b){
   shapes.push(new RoundedBoxGeometry(Math.hypot(a-x,b-y)+.12,.15,.24,1,.04).rotateZ(Math.atan2(b-y,a-x)).translate((x+a)/2,(y+b)/2,0))
  }
  bar(-1.9,1,-.68,2);bar(-1.9,1,0,1);bar(0,1,-.82,2.35);bar(-1.2,2.38,-.52,2.38)
  bar(-.68,2,1.42,2);bar(0,1,1.42,2);bar(1.9,1,1.25,2.52);bar(1.2,2.5,1.8,2.5)
 }
 if(variant==='wheels'){
  shapes[0]=new RoundedBoxGeometry(1.96,height,.61,2,.05).translate(0,height/2,0)
  for(const x of [-.5,.5]){
   shapes.push(cylinder(.46,.82).rotateX(Math.PI/2).translate(x,height/2,-.41))
   shapes.push(cylinder(.20,.96).rotateX(Math.PI/2).translate(x,height/2,-.48))
   for(const z of [-.408,.408])shapes.push(new T.TorusGeometry(.368,.034,6,24).toNonIndexed().translate(x,height/2,z))
  }
 }
 if(variant==='flower'){
  shapes[0]=cylinder(.17,height)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   shapes.push(cylinder(.146,height-.06).translate(.314*Math.cos(a),0,.314*Math.sin(a)))
  }
 }
 if(variant==='grille'){
  shapes[0]=new RoundedBoxGeometry(1.96,.16,.96,1,.045).translate(0,.08,0)
  for(let i=-3;i<=3;i++)shapes.push(new RoundedBoxGeometry(.16,.15,.88,1,.04).translate(i*.28,.22,0))
 }
 if(variant==='flame'){
  shapes.length=0
  for(const side of [-1,0,1]){
   const h=height*(side?.64:1)
   shapes.push(new T.ConeGeometry(side?.19:.29,h,10).toNonIndexed().rotateZ(-side*.21).translate(side*.2,h/2,0))
  }
 }
 if(variant==='bough'){
  shapes[0]=new RoundedBoxGeometry(5.92,.43,.48,1,.16).translate(0,.4,0)
  for(let j=0;j<6;j++){
   const x=j-2.5
   shapes.push(cylinder(.34,height).translate(x,0,0))
   for(const s of [-1,1])shapes.push(new T.SphereGeometry(1,9,6).toNonIndexed().scale(.47,.21,.17).rotateZ(s*.52).translate(x,.49,s*.29))
  }
 }
 if(variant==='log'){
  shapes[0]=cylinder(.455,2.94).rotateZ(-Math.PI/2).translate(-1.47,height/2,0)
  for(const x of [-1.4,1.31])shapes.push(cylinder(.478,.09).rotateZ(-Math.PI/2).translate(x,height/2,0))
 }
 if(variant==='pane'){
  shapes.length=0
  for(const x of [-1.88,0,1.88])shapes.push(new RoundedBoxGeometry(.19,height,.83,1,.04).translate(x,height/2,0))
  for(const y of [.085,height-.085])shapes.push(new RoundedBoxGeometry(3.96,.17,.93,1,.04).translate(0,y,0))
 }
 if(variant==='cup'){
  const points=[[0,0],[.27,0],[.34,.76],[.34,.88],[.27,.88],[.24,.14],[0,.14]]
  shapes[0]=new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),18).toNonIndexed()
  shapes.push(new T.TorusGeometry(.17,.054,6,14).toNonIndexed().translate(.27,.49,0))
 }
 if(variant==='vinyl'){
  shapes[0]=cylinder(.966,.18)
  for(const radius of [.32,.47,.61,.78,.91])shapes.push(new T.TorusGeometry(radius,.022,5,32).toNonIndexed().rotateX(Math.PI/2).translate(0,.18,0))
  shapes.push(cylinder(.23,.23),new RoundedBoxGeometry(.43,.06,.1,1,.02).translate(.51,.22,0))
 }
 if(variant==='pillow')shapes[0]=new RoundedBoxGeometry(2.93,.29,.94,4,.144).translate(0,.145,0)
 if(variant==='book'){
  shapes.length=0
  for(const side of [-1,1]){
   shapes.push(new RoundedBoxGeometry(1.95,.17,.97,2,.078).rotateZ(side*.058).translate(side*.99,.16,0))
   for(let j=-1;j<=1;j++)shapes.push(new RoundedBoxGeometry(1.32,.04,.055,1,.02).rotateZ(side*.058).translate(side*.99,.25,j*.2))
  }
 }
 if(variant==='leaf'){
  shapes.length=0
  for(const s of [-1,1])for(const v of [-1,1]){
   shapes.push(new T.SphereGeometry(1,12,8).toNonIndexed().scale(.9,.13,.45).rotateY(-s*v*.41).translate(s*.59,.145,v*.35))
  }
  shapes.push(new RoundedBoxGeometry(2.8,.22,.15,1,.045).translate(0,.13,0))
 }
 if(!covered&&kind!=='Karo'&&variant!=='flame'&&variant!=='cup'&&variant!=='bike'&&variant!=='croissant'&&variant!=='sticks'&&variant!=='pop'&&variant!=='wafer'&&variant!=='candle'&&variant!=='flask')for(let x=0;x<w;x++)for(let z=0;z<d;z++){
  if(kind==='Eğim'&&x)continue
  shapes.push((size===64?new T.CylinderGeometry(.276,.29,.175,12,1,false).toNonIndexed().translate(0,.0875,0):stud(.29,.175)).translate(x-(w-1)/2,height,z-(d-1)/2))
 }
 const g=mergeGeometries(shapes)
 cache.set(key,g)
 return g
}
export function position(mesh,p){
 const {w,d}=parts[p.type]
 mesh.position.set(p.x+((p.r%2?d:w)-size)/2,p.y*unit,p.z+((p.r%2?w:d)-size)/2)
 mesh.rotation.y=p.r*Math.PI/2
}
