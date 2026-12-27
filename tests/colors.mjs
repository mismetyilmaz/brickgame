import {readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {palette,modelColors,colorName,mark} from '../js/colors.js'
const dir=new URL('../models/',import.meta.url)
const known=new Set([...Object.values(palette),...Object.keys(modelColors)])
const used=new Set()
for(const file of readdirSync(dir).filter(f=>f.endsWith('.json'))){
 const model=JSON.parse(readFileSync(new URL(file,dir)))
 const colors=[...new Set(model.pieces.map(p=>p.color.toLowerCase()))]
 for(const hex of colors){
  used.add(hex)
  assert(known.has(hex),file+' '+hex)
  assert.equal(colorName(hex.toUpperCase()),colorName(hex))
 }
 for(const label of [colorName,mark])assert.equal(new Set(colors.map(label)).size,colors.length,file)
}
assert.equal(colorName('#fff0cd'),'Krem')
console.log(used.size,'renk adı ve sembolü doğrulandı')
