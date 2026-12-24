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
  ctx.save()
  ctx.filter='blur(9px)'
  ctx.translate(w*.18,0)
  ctx.rotate(.52)
  for(let j=-1;j<3;j++){
   ctx.fillStyle=['#ffe7b845','#ffc37f55','#b3c7ff28'][mode]
   ctx.fillRect(j*side*.24,-h,side*.18,h*2)
  }
  ctx.restore()
  ctx.filter='blur(5px)'
  ctx.fillStyle='#34273559'
  for(const [x,y,angle] of [[0,h*.45,-1.14],[w,h*.35,-2.25],[w,h*.77,2.18]]){
   ctx.save()
   ctx.translate(x,y);ctx.rotate(angle)
   for(let i=0;i<7;i++){
    const f=i/7
    ctx.beginPath()
    ctx.ellipse(f*side*.45,Math.sin(i*1.4)*side*.065,side*(.105-f*.04),side*.03,(i%2?1:-1)*.64,0,Math.PI*2)
    ctx.fill()
   }
   ctx.restore()
  }
  ctx.filter='none'
  pattern.needsUpdate=true
 }
 return {draw,align(renderer){renderer.getDrawingBufferSize(viewport)}}
}
