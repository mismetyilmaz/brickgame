import assert from 'node:assert/strict'
import {recenter,decode} from '../js/storage.js'
import {setSize,valid} from '../js/rules.js'
const p={type:6,x:6,y:0,z:6,color:'#ef775d',r:0}
for(const n of [10,14,22]){
 setSize(n)
 const board=recenter([p],14,n)
 assert(valid(board[0],[]))
 assert.deepEqual(recenter(board,n,14),[p])
 const data={version:1,size:n,board,recent:[p]}
 assert.deepEqual(decode(JSON.stringify(data)),data)
}
assert.equal(recenter([{...p,x:0}],14,10),null)
assert.throws(()=>decode('{}'))
assert.throws(()=>decode('{"version":1,"size":14,"recent":[],"board":[{}]}'))
console.log('Boyut, kenar koruması ve kayıt testleri geçti')
