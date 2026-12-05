const cdn='https://cdn.jsdelivr.net/npm/'
function script(path){
 return new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.onload=resolve;tag.onerror=reject
  tag.src=cdn+path
  document.head.append(tag)
 })
}
export function start(fx,desktop){
 const root=document.documentElement
 const pointer={x:0,y:0}
 document.addEventListener('pointermove',e=>{
  pointer.x=e.clientX/innerWidth-.5
  pointer.y=e.clientY/innerHeight-.5
  if(!fx.cursor)return
  root.classList.toggle('cursor',desktop.matches&&e.pointerType==='mouse')
  for(const id of ['dot','ring'])document.getElementById(id).style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'
 })
 root.onpointerleave=()=>root.classList.remove('cursor')
 document.querySelectorAll('.btn,.card').forEach(el=>{
  el.onpointermove=e=>{
   if(!desktop.matches||e.pointerType!=='mouse')return
   const box=el.getBoundingClientRect()
   const x=e.clientX-box.left,y=e.clientY-box.top
   const a=x/box.width-.5,b=y/box.height-.5
   if(fx.spotlight){
    el.style.setProperty('--x',x+'px')
    el.style.setProperty('--y',y+'px')
   }
   if(fx.magnetic&&el.matches('.btn'))el.style.transform='translate('+a*14+'px,'+b*12+'px)'
   if(fx.tilt&&el.matches('.card:not(form)'))el.style.transform='perspective(950px) rotateX('+(-b*5)+'deg) rotateY('+a*5+'deg)'
  }
  el.onpointerleave=()=>{el.style.transform='';el.style.removeProperty('--x')}
 })
 const warn=()=>console.info('An optional animation is unavailable.')
 setTimeout(()=>{
  if(fx.globe)globe(pointer,desktop).catch(warn)
  if(fx.smooth)script('lenis@1.3.11/dist/lenis.min.js').then(()=>{
   const lenis=new window.Lenis({autoRaf:true,anchors:{offset:-95},lerp:.12})
   lenis.on('scroll',()=>window.ScrollTrigger?.update())
   desktop.addEventListener('change',()=>lenis.destroy(),{once:true})
  }).catch(warn)
  if(fx.parallax)scrollEffects(fx).catch(warn)
 },1100)
}
async function scrollEffects(fx){
 await script('gsap@3.12.5/dist/gsap.min.js')
 await script('gsap@3.12.5/dist/ScrollTrigger.min.js')
 const {gsap,ScrollTrigger}=window
 gsap.registerPlugin(ScrollTrigger)
 gsap.matchMedia().add('(min-width:960px)',()=>{
  if(fx.parallax)gsap.to('.stars',{y:110,scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:true}})
 })
}
async function globe(pointer,desktop){
 const T=await import(cdn+'three@0.160.0/build/three.module.js')
 const host=document.querySelector('#sphere')
 const renderer=new T.WebGLRenderer({powerPreference:'low-power'})
 const response=await fetch(new URL('../assets/field.bin',import.meta.url))
 if(!response.ok)throw Error()
 // Interleaved signed 16-bit xyz positions and RGB intensities
 const raw=new Int16Array(await response.arrayBuffer())
 const values=Float32Array.from(raw,(n,i)=>n/(i%6<3?10000:255))
 const buffer=new T.InterleavedBuffer(values,6)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0))
 geometry.setAttribute('tint',new T.InterleavedBufferAttribute(buffer,3,3))
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1.51,1.51,1.51,-1.51,.1,10)
 camera.position.z=4
 const material=new T.ShaderMaterial({
  uniforms:{size:{value:2},phase:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'attribute vec3 tint;varying vec3 c;uniform float size; uniform float phase; void main(){float wave=sin(position.y*6.+position.x*3.-phase); float sweep=pow(.5+.5*wave,14.); c=tint*(.85+.48*sweep)+vec3(.15)*sweep;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+.058*wave),1.);gl_PointSize=size;}',
  fragmentShader:'varying vec3 c;void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(c,.8*exp(-14.*dot(d,d)));}'
 })
 const cloud=new T.Points(geometry,material)
 scene.add(cloud)
 const canvas=renderer.domElement
 let visible=false,last=0
 function draw(ms){
  if(ms-last<32)return
  last=ms
  material.uniforms.phase.value=ms*.0017
  cloud.rotation.y+=(pointer.x*.65+.58*Math.sin(ms*.00052)-cloud.rotation.y)*.08
  cloud.rotation.x+=(pointer.y*.42-cloud.rotation.x)*.08
  cloud.position.y=.035*Math.sin(ms*.0009)
  renderer.render(scene,camera)
 }
 function resize(){
  const width=Math.min(1200,Math.round(host.clientWidth*Math.min(devicePixelRatio,2)))
  renderer.setSize(width,width,false)
  material.uniforms.size.value=width*.0038
  renderer.render(scene,camera)
 }
 resize()
 host.append(canvas)
 function update(){
  const run=visible&&desktop.matches&&!document.hidden&&!renderer.getContext().isContextLost()
  canvas.hidden=!run
  renderer.setAnimationLoop(run?draw:null)
 }
 new ResizeObserver(resize).observe(host)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(host)
 document.addEventListener('visibilitychange',update)
 desktop.addEventListener('change',update)
 canvas.addEventListener('webglcontextlost',update)
 canvas.addEventListener('webglcontextrestored',update)
}
