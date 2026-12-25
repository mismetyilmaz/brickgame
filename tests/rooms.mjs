// Run with the Firebase Auth and RTDB emulators for demo-pitpit.
import assert from 'node:assert/strict'
const users=await Promise.all(Array.from({length:5},async(_,i)=>{
 const res=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo',{
  method:'POST',headers:{'Content-Type':'application/json'},body:'{"returnSecureToken":true}'
 })
 const {localId:uid,idToken}=await res.json()
 assert(uid&&idToken)
 return {seat:{uid,name:'Test '+i,color:'#1288cc',ready:true},idToken}
}))
const code=Math.floor(100000+Math.random()*900000)
async function request(i,path,value,allowed=true,method=value===undefined?'GET':'PUT'){
 const url='http://127.0.0.1:9000/rooms/'+code+path+'.json?ns=demo-pitpit-default-rtdb'+(i<0?'':'&auth='+users[i].idToken)
 const res=await fetch(url,{method,body:JSON.stringify(value)})
 const data=await res.json()
 assert.equal(res.ok,allowed,[method,path,i,res.status,JSON.stringify(data)].join(' '))
 return data
}
const uid=i=>users[i].seat.uid
await request(0,'',{seats:{a:users[0].seat},owner:uid(0),settings:{file:'free',env:0},board:{rev:0}})
await request(-1,'/seats',undefined,false)
await request(4,'/board',undefined,false)
for(let i=1;i<4;i++)await request(i,'/seats/'+'abcd'[i],users[i].seat)
await request(4,'/seats/e',users[4].seat,false)
await request(4,'/seats/b',users[4].seat,false)
await request(1,'/seats/a/ready',false,false)
await request(1,'/seats/b/name','x'.repeat(21),false)
await request(1,'/owner',uid(1),false)
const start={file:'free',env:0,layout:'[]'}
await request(1,'/start',start,false)
await request(2,'/seats/c/ready',false)
await request(0,'/start',start,false)
await request(2,'/seats/c/ready',true)
await request(0,'/start',start)
const chatPath='/messages/-1234567890123456789'
const msg={uid:uid(1),name:'Test 1',color:'#1288cc',seat:'b',text:'Selam!',time:{'.sv':'timestamp'}}
await request(4,chatPath,msg,false)
await request(0,chatPath,msg,false)
await request(1,chatPath,{...msg,name:'Test 0'},false)
await request(1,chatPath,{...msg,text:'x'.repeat(241)},false)
await request(1,chatPath,{...msg,text:'   '},false)
await request(1,chatPath,msg)
assert.equal((await request(0,chatPath)).text,'Selam!')
await request(4,chatPath,undefined,false)
await request(1,chatPath,{...msg,text:'edit'},false)
await request(0,chatPath,null,false)
console.log('Sohbet üyeliği, kimlik, uzunluk ve değiştirilemezlik geçti')
await request(4,'/locks/p1',uid(4),false)
await request(0,'/locks/p1',uid(0))
await request(1,'/locks/p1',uid(1),false)
await request(1,'/locks/p1',null,false)
await request(1,'/locks/p2',uid(1))
const p={id:'p1',type:1,x:4,z:4,y:0,color:'#eeeeee',r:0,stamp:'a'}
const update=(i,rev,v,ok)=>request(i,'/board',{rev,['pieces/'+v.id]:v},ok,'PATCH')
await update(1,1,p,false)
await update(0,1,{...p,x:'4'},false)
await update(0,1,{...p,extra:'field'},false)
await update(0,1,p,true)
await update(1,1,{...p,id:'p2'},false)
await request(1,'',null,false)
for(let i=3;i>0;i--)await request(i,'/seats/'+'abcd'[i],null)
await request(0,'',null)
assert.equal(await request(0,'/seats'),null)
console.log('Üyelik, dört oyuncu, yetki, veri doğrulama, kilit ve sürüm testleri geçti')
await request(0,'',{seats:{a:users[0].seat},owner:uid(0),settings:{file:'vapur.json',env:0},board:{rev:0}})
await request(0,'/start',{file:'vapur.json',env:0,layout:'[]'})
await request(0,'/locks/p1109',uid(0))
await update(0,1,{...p,id:'p1109'},true)
await request(0,'',null)
console.log('Dört basamaklı model parçası geçti')
