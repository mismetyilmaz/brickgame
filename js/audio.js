import {prefs} from './preferences.js'
import {parts} from './rules.js'
let ctx,noise,beat=0,clock
const buses={}
function bus(name,parent){
 const g=ctx.createGain()
 g.gain.value=0
 g.connect(parent)
 buses[name]=g
}
let rainLoading=false
async function startRain(){
 rainLoading=true
 try{
  const response=await fetch(new URL('../assets/sounds/rain.mp3',import.meta.url))
  if(!response.ok)throw Error('Yağmur sesi yüklenemedi')
  const source=ctx.createBufferSource()
  source.buffer=await ctx.decodeAudioData(await response.arrayBuffer())
  source.loop=true
  source.connect(buses.rain)
  source.start()
 }catch(error){
  rainLoading=false
  console.warn('Yağmur sesi açılamadı',error)
 }
}
export function mix(){
 if(!ctx)return
 if(prefs.rain&&!rainLoading)startRain()
 for(const k of Object.keys(buses)){
  const value=Number(prefs[k])
  buses[k].gain.setTargetAtTime(value*(k==='rain'?.84:k==='fire'?.55:1),ctx.currentTime,.045)
 }
}
function hiss(parent,filter,frequency,length=0,volume=1,when=ctx.currentTime){
 const source=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),g=ctx.createGain()
 source.buffer=noise
 eq.type=filter
 eq.frequency.value=frequency
 source.connect(eq).connect(g).connect(parent)
 g.gain.value=volume
 source.loop=!length
 if(length){
  g.gain.setValueAtTime(volume,when)
  g.gain.exponentialRampToValueAtTime(.0001,when+length)

 }
 source.start(when,Math.random()*3)
 if(length)source.stop(when+length+.005)
}
function note(parent,freq,amp,duration,delay=0,end=freq,attack=.002){
 const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 osc.frequency.setValueAtTime(freq,t)
 osc.frequency.exponentialRampToValueAtTime(end,t+duration*.65)
 g.gain.setValueAtTime(.00001,t)
 g.gain.linearRampToValueAtTime(amp,t+attack)
 g.gain.exponentialRampToValueAtTime(.00001,t+duration)
 osc.connect(g).connect(parent)
 osc.start(t);osc.stop(t+duration+.01)
}
function playBeat(){
 if(prefs.fire&&Math.random()<.62)hiss(buses.fire,'bandpass',450+Math.random()*2000,.06+Math.random()*.16,.08+Math.random()*.23)
 if(!prefs.lofi)return
 const chord=[[130.81,164.81,196,246.94],[110,130.81,164.81,196],[87.31,130.81,164.81,220],[98,146.83,174.61,220]][Math.floor(beat/8)%4]
 if(beat%8===0)chord.forEach((f,i)=>note(buses.music,f,.10,4.2,i*.042,f*.998,.09))
 if(beat%4===0)note(buses.music,112,.13,.34,0,48)
 if(beat%4===2)hiss(buses.music,'bandpass',1400,.22,.075)
 if(beat%2)hiss(buses.music,'highpass',5600,.075,.029,.026+ctx.currentTime)
 if([1,4,6].includes(beat%8))note(buses.music,2*chord[[1,2,3,2][beat%4]],.057,1.35,.025,2*chord[[1,2,3,2][beat%4]],.025)
 beat++
}
export function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext()
  const limiter=ctx.createDynamicsCompressor()
  limiter.connect(ctx.destination)
  for(const k of ['effects','music','ambient'])bus(k,limiter)
  for(const k of ['rain','fire'])bus(k,buses.ambient)
  noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate)
  const a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  hiss(buses.fire,'lowpass',155)
  mix()
  clock=setInterval(playBeat,410)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
for(const event of ['pointerdown','keydown','click'])addEventListener(event,unlock,{capture:true,once:true})
document.addEventListener('visibilitychange',()=>{
 if(!ctx)return
 if(document.hidden){clearInterval(clock);ctx.suspend()}
 else{unlock();clearInterval(clock);clock=setInterval(playBeat,410)}
})
export function sound(event,piece){
 if(event==='snap'&&prefs.haptics&&navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(9)
 if(!ctx||!prefs.effects)return
 const p=parts[piece?.type]||parts[0]
 const k=(.95+Math.random()*.10)/(1+.068*(p.w*p.d-1)),v=.84+Math.random()*.27
 const voices={
  snap:[[920,.17,.058,0,560],[1830,.115,.045,.017,1170],[345,.14,.115,.018,280]],
  lift:[[460,.097,.076,0,730],[990,.05,.08,.018,1270]],
  turn:[[1220,.061,.05,0,890],[1510,.057,.053,.031,1270]],
  remove:[[630,.135,.097,0,1080],[1820,.08,.045,.013,2360]],
  touch:[[740,.06,.056,0,620],[1430,.035,.044,.009,960]]
 }
 for(const [f,a,d,t,end] of voices[event])note(buses.effects,f*k,v*a,d,t,end*k)
 hiss(buses.effects,'bandpass',2400*k,event==='turn'?.09:.042,event==='snap'?.22*v:.07*v)
}
export function melody(){
 if(ctx)[392,493.88,587.33,783.99,987.77].forEach((f,i)=>note(buses.music,f,.12,2,i*.23,f,.035))
}

// A gently changing pulse train excites two soft resonances with a breathy noise floor.
let purrBuffer
export function purr(){
 if(!prefs.effects)return
 unlock()
 if(!ctx)return
 if(!purrBuffer){
  const rate=ctx.sampleRate
  purrBuffer=ctx.createBuffer(1,Math.floor(rate*1.85),rate)
  const samples=purrBuffer.getChannelData(0)
  let phase=0,air=0
  for(let i=0;i<samples.length;i++){
   const t=i/rate,breath=Math.sin(Math.PI*t/1.85)
   phase+=2*Math.PI*(25+1.6*Math.sin(3.5*t)+.4*Math.sin(14*t))/rate
   air+=.045*(Math.random()*2-1-air)
   const pulse=(.5+.5*Math.cos(phase))**3
   const voice=.08*Math.sin(4*phase)+.046*Math.sin(7*phase+.5)+.035*Math.sin(9*phase)
   samples[i]=Math.sqrt(breath)*(.65+.35*Math.sin(6*t))*(.26+pulse)*(voice+.5*air)
  }
 }
 const src=ctx.createBufferSource()
 src.buffer=purrBuffer
 src.playbackRate.value=.96+.08*Math.random()
 src.connect(buses.effects)
 src.start()
}
