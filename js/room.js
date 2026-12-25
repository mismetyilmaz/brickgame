import * as T from 'three'

// A fixed pool of light on the table. Camera motion never changes its aspect ratio.
export function room(table){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=768
 const ctx=canvas.getContext('2d')
 const pattern=new T.CanvasTexture(canvas)
 pattern.generateMipmaps=false
 pattern.minFilter=T.LinearFilter
 const viewport=new T.Vector2()
 table.castShadow=false
 table.material.onBeforeCompile=shader=>{
  shader.uniforms.lightPattern={value:pattern}
  shader.uniforms.screenSize={value:viewport}
  shader.fragmentShader='uniform sampler2D lightPattern; uniform vec2 screenSize;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 lightUV = gl_FragCoord.xy/screenSize;
   vec3 tint = texture2D(lightPattern, lightUV).rgb;
   outgoingLight *= tint * 1.48;
   #include <opaque_fragment>
  `)
 }
 let style=0
 function draw(mode=style){
  style=mode
  const w=innerWidth,h=innerHeight
  const scale=768/Math.max(w,h)
  canvas.width=Math.max(1,Math.round(w*scale))
  canvas.height=Math.max(1,Math.round(h*scale))
  ctx.setTransform(scale,0,0,scale,0,0)
  const side=Math.min(w,h)
  const glow=ctx.createRadialGradient(w*.48,h*.48,side*.16,w*.5,h*.5,Math.hypot(w,h)*.56)
  glow.addColorStop(0,'#b4b2ad')
  glow.addColorStop(.6,'#afa69f')
  glow.addColorStop(1,['#88665b','#815769','#534968'][mode])
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
  // A single feathered light keeps the tabletop free of hard diagonal bands.
  const light=ctx.createRadialGradient(w*.21,h*.17,0,w*.21,h*.17,Math.hypot(w,h)*.65)
  const tint=['#ffe7b8','#ffc37f','#b3c7ff'][mode]
  light.addColorStop(0,tint+'32')
  light.addColorStop(1,tint+'00')
  ctx.fillStyle=light
  ctx.fillRect(0,0,w,h)
  pattern.needsUpdate=true
 }
 return {draw,align(renderer){renderer.getDrawingBufferSize(viewport)}}
}
