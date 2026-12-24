import assert from 'node:assert/strict'
import {Build} from '../js/tools.js'
const build=new Build()
const a={x:5,z:5,y:0,r:0,type:1,color:'#ffaa22'}
const b={...a,y:3}
assert(build.edit(null,a))
assert(!build.edit(null,{...a}))
assert(build.edit(null,b))
assert(!build.edit(a,null))
assert(!build.edit(a,{...a,x:10}))
assert(build.edit(b,{...b,color:'#005522'}))
assert(build.travel(false))
assert.equal(build.board[1],b)
assert(build.travel(true))
assert(build.edit(build.board[1],null))
const rotated=build.rotate(a)
assert.equal(rotated.r,1)
assert(build.travel(false))
assert(build.edit(a,{...a,x:10}))
assert(!build.travel(true))
assert(build.travel(false))
assert.deepEqual(build.board,[a])
console.log('Taşıma, boyama, sökme, döndürme ve geçmiş kontrolleri geçti')
