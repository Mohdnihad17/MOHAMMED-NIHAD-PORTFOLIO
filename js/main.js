import {profile as p, effects as fx} from './config.js'
const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const root = document.documentElement
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
function read(key){try{return localStorage.getItem(key)}catch{}}
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const desktop = matchMedia('(min-width:960px) and (hover:hover) and (pointer:fine)')
const moving = !reduced.matches && read('paused')!=='true'
const rich = moving && desktop.matches && !navigator.connection?.saveData && (navigator.hardwareConcurrency||6)>4 && (navigator.deviceMemory||8)>4
root.classList.toggle('still',!moving)
root.classList.toggle('running',moving && fx.marquee)
root.classList.toggle('aurora',rich && fx.aurora)
$('#motion').textContent = reduced.matches?'Reduced motion':moving?'Pause motion':'Enable motion'
$('#motion').disabled=reduced.matches
$('#motion').onclick=()=>{save('paused',moving);location.reload()}
reduced.onchange=()=>location.reload()
function theme(light){
 root.classList.toggle('light',light)
 $('#theme').setAttribute('aria-pressed',light)
 save('light',light)
}
theme(read('light')==='true')
$('#theme').onclick=()=>theme(!root.classList.contains('light'))
const menu=$('#menu'), links=$('nav')
function toggle(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>toggle(!links.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}})
const sections=all('section'), anchors=all('nav a')
function scrollState(){
 const ratio=scrollY/(root.scrollHeight-innerHeight)
 if(fx.progress) $('#progress').style.transform='scaleX('+ratio+')'
 const current=ratio>.999?sections.at(-1):sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.35).at(-1)
 anchors.forEach(a=>a.classList.toggle('active',a.hash==='#'+(current?.id||'home')))
}
addEventListener('scroll',scrollState,{passive:true})
scrollState()
const time=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})
function clock(){$('#clock').textContent=time.format(new Date())}
clock();setInterval(clock,15000)
$('#year').textContent=new Date().getFullYear()

const track=$('#track')
function browse(dir){track.scrollBy({left:dir*(track.firstElementChild.offsetWidth+20),behavior:moving?'smooth':'instant'})}
$('#prev').onclick=()=>browse(-1)
$('#next').onclick=()=>browse(1)
function edges(){
 $('#prev').disabled=track.scrollLeft<2
 $('#next').disabled=track.scrollWidth-track.clientWidth-track.scrollLeft<2
}
track.onscroll=edges
new ResizeObserver(edges).observe(track)
for(const [id,url] of Object.entries(p.projects)){
 if(url.startsWith('https://')){const a=$('#'+id);a.href=url;a.textContent='View project ↗'}
}
for(const {name,url} of p.clients){
 if(!url.startsWith('https://'))continue
 const a=document.createElement('a')
 a.href=url;a.textContent=name+' ↗';a.className='link';$('#clients').append(a)
}
const valid=n=>Number.isInteger(n)&&n>=0
all('.lab').forEach((el,i)=>{if(valid(p.labs[i])) el.textContent=p.labs[i]+' completed'})
if(p.labs.length===3&&p.labs.every(valid)){
 $('#labs').textContent=p.labs.reduce((a,b)=>a+b,0)
 $('#metric').textContent='Labs solved'
}
all('[href^="mailto:"]').forEach(a=>a.href='mailto:'+p.email)
$('#email').textContent=p.email
const form=$('form'),send=$('#send'),out=$('output')
if(p.formspree)send.textContent='Send message ↗'
form.onsubmit=async e=>{
 e.preventDefault()
 const data=new FormData(form)
 if(!p.formspree){
  const body=data.get('message')+'\n\n'+data.get('name')+' · '+data.get('email')
  location.href='mailto:'+p.email+'?subject=Portfolio%20inquiry&body='+encodeURIComponent(body)
  out.textContent='Send the draft in your email app. If it didn’t open, email '+p.email+' directly.'
  return
 }
 send.disabled=true;out.textContent='Sending…'
 try{
  const res=await fetch('https://formspree.io/f/'+p.formspree,{method:'POST',body:data,headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)})
  if(!res.ok)throw Error()
  form.reset();out.textContent='✓ Thanks! Your message was submitted.'
 }catch{out.textContent='Couldn’t confirm delivery. Try again or email '+p.email+'.'}
 finally{
  send.disabled=false
  if(moving)out.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],350)
 }
}
const modal=$('dialog'), input=$('#command'), log=$('pre')
modal.setAttribute('aria-label','Portfolio terminal')
$('#terminal').onclick=()=>{modal.showModal();input.focus()}
$('#close').onclick=()=>modal.close()
const answers=new Map(Object.entries({
 help:'whoami · education · skills · experience · projects · contact · clear · exit',
 whoami:'Mohammed Nihad / Final-year B.Tech Cybersecurity student / Kochi, Kerala, India\nPentester | SOC Analyst | Web Developer',
  education:'B.Tech CSE (Cybersecurity), 2023–2027\nRoyal College of Engineering and Technology, Malappuram, Kerala.',
  skills:all('#skills .chips').map(group=>Array.from(group.children, el=>el.textContent).join(', ')).join('\n'),
  experience:all('.timeline article').map(el=>el.querySelector('h3').textContent+' — '+el.querySelector('small').textContent).join('\n'),
 projects:all('#track h3').map(h=>h.textContent).join('\n'),
 contact:p.email+'\ngithub.com/Mohdnihad17\nlinkedin.com/in/mohammednihadi'
}))
input.onkeydown=e=>{
 if(e.key!=='Enter')return
 const key=input.value.trim().toLowerCase()
 input.value=''
 if(key==='exit')return modal.close()
 log.textContent=key==='clear'?'':log.textContent.slice(-8000)+'\n> '+key+'\n'+(answers.get(key)||'Unknown command. Try help.')
 log.scrollTop=log.scrollHeight
}

function animate(ms,draw){
 const start=performance.now()
 function frame(now){
  const t=Math.max(0,Math.min(1,(now-start)/ms))
  draw(t)
  if(t<1)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
if(moving&&!location.hash){
 const boot=$('#boot')
 if(fx.boot){
  boot.hidden=false;boot.textContent='> initializing...'
  setTimeout(()=>boot.textContent='> access granted ✓',340)
  setTimeout(()=>boot.hidden=true,980)
 }
 setTimeout(()=>{
  if(fx.decode)for(const el of all('h1 span,h1 em')){
   const name=el.textContent
   animate(860,t=>el.textContent=[...name].map((c,i)=>i<name.length*t?c:'01/+'[Math.random()*4|0]).join(''))
  }
  if(fx.typing){
   const el=$('#roles'),line=el.textContent
   animate(1300,t=>el.textContent=line.slice(0,t*line.length))
  }
 },fx.boot?880:120)
}
if(moving&&fx.counters){
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   observer.unobserve(target)
   const total=Number(target.textContent)
   animate(940,t=>target.textContent=Math.round(total*t))
  }
 })
 all('[data-count]').forEach(el=>observer.observe(el))
}
if(rich)import('./desktop.js').then(m=>m.start(fx,desktop))

// Motion is independent of the optional desktop libraries.
if (moving) {
 const ease = 'cubic-bezier(.16,1,.3,1)'
 function arrive(el, delay, distance=34, crop=false) {
  const first = {opacity:0,translate:'0 '+distance+'px'}
  const last = {opacity:1,translate:'0 0'}
  if(crop){
   first.clipPath='inset(0 0 100% 0)'
   last.clipPath='inset(-12% -4% -12% -4%)'
  }
  el.animate([first,last],{duration:790,delay,easing:ease,fill:'backwards'})
 }
 if(fx.entrance && !location.hash && scrollY<50){
  const delay=fx.boot?670:0
  const lines=['.status','h1 span','h1 em','h1 strong','.roles','.intro p','.actions','.intro .social']
  lines.forEach((s,i)=>arrive($(s),delay+i*83,i===1||i===2?55:20,i===1||i===2))
  $('#scene').animate([{opacity:0,scale:'.64'},{opacity:1,scale:'1'}],
   {duration:1450,delay,easing:ease,fill:'backwards'})
 }
 if(fx.orbit) {
  const scene=$('#scene')
  scene.classList.add('kinetic')
  // Comet tails follow the exact ellipse of each orbit.
  all('.orbit').forEach(el=>{
   el.innerHTML='<svg viewBox="0 0 600 252"><path pathLength="100" d="M0 126a300 126 0 1 1 600 0a300 126 0 1 1 -600 0"/><path pathLength="100" d="M0 126a300 126 0 1 1 600 0a300 126 0 1 1 -600 0"/></svg>'
  })
  const home=$('#home')
  home.addEventListener('pointerdown',e=>{
   if(e.target.closest('a,button'))return
   const box=scene.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return
   scene.animate([{scale:'1'},{scale:'.91',offset:.22},{scale:'1.04',offset:.55},{scale:'1'}],{duration:830,easing:'ease-out'})
   const pulse=document.createElement('div')
   pulse.className='pulse'
   scene.append(pulse)
   pulse.animate([{scale:'.35',opacity:1},{scale:'1',opacity:0}],{duration:1000,easing:'ease-out'}).onfinish=()=>pulse.remove()
  })
 }
 const visible=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) target.classList.toggle('in-view',isIntersecting)
 })
 visible.observe($('#scene'))
 if(fx.shimmer)visible.observe($('.intro'))
 if(fx.reveal){
  const reveals=new IntersectionObserver(entries=>{
   let step=0
   for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue
    reveals.unobserve(target)
    arrive(target,Math.min(step++*88,264),38,target.matches('h2'))
    if(target.matches('.timeline article'))target.classList.add('connected')
   }
  },{rootMargin:'0px 0px -3% 0px'})
  all('section h2,.grid > .card,.timeline article').forEach(el=>reveals.observe(el))
 }
 if(fx.showcase){
  const cards=all('#track article')
  for(const el of cards){
   const img=el.querySelector('img')
   const art=document.createElement('div')
   art.className='art'
   img.before(art)
   art.append(img)
  }
  const focus=new IntersectionObserver(entries=>{
   for(const {target,intersectionRatio} of entries)
    target.classList.toggle('featured',intersectionRatio>=.45)
  },{threshold:[0,.45]})
  all('.art').forEach(el=>focus.observe(el))
  const rail=document.createElement('div')
  rail.className='rail'
  rail.innerHTML='<i></i>'
  track.after(rail)
  function advance(){
   const ratio=track.clientWidth/track.scrollWidth
   rail.firstChild.style.transform='translateX('+100*track.scrollLeft/track.scrollWidth+'%) scaleX('+ratio+')'
  }
  track.addEventListener('scroll',advance,{passive:true})
  new ResizeObserver(advance).observe(track)
 }
}
