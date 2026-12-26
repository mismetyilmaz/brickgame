import assert from 'node:assert/strict'
import {tracks,step} from '../js/playlist.js'
assert.equal(tracks.length,8)
assert.equal(new Set(tracks.map(t=>t.drums)).size,8)
for(const t of tracks){
 assert.equal(t.keys.length,t.drums.length)
 let notes=0,hits=0
 for(let i=0;i<32*t.drums.length;i++){
  step(t,i,(...params)=>{
   assert(params.every(Number.isFinite))
   notes++
  },(filter,...params)=>{
   assert(params.every(Number.isFinite))
   hits++
  })
 }
 assert(notes>128&&hits>0)
 console.log(t.name,t.bpm,notes,hits)
}
