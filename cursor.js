// Use an OS-rendered SVG pointer so the tip stays accurate even during a slow redraw.
(() => {
 const fine = matchMedia('(pointer:fine) and (hover:hover)')
 const world = document.querySelector('#stage')
 const focus = document.createElement('div')
 focus.id='focus'
 focus.setAttribute('aria-hidden','true')
 document.body.append(focus)
 const root = document.documentElement
 let x=0,y=0,px=0,py=0,tick=0,last=0
 const render=(time)=>{
   const ease=1-Math.pow(.73,Math.min(5,(time-last)/16.67))
   last=time
   px+=(x-px)*ease;py+=(y-py)*ease
   focus.style.transform='translate3d('+px+'px,'+py+'px,0)'
   world.style.translate=((px/innerWidth-.5)*-12)+'px '+((py/innerHeight-.5)*-8)+'px'
   tick=Math.abs(x-px)+Math.abs(y-py)>.1?requestAnimationFrame(render):0
 }
 function hide(){
   focus.className=''
   world.style.translate=''
   cancelAnimationFrame(tick)
   tick=0
 }
 function enable(){
   hide()
   root.classList.toggle('precision',fine.matches && !motion.matches)
 }
 document.addEventListener('pointermove',e=>{
   if(!root.classList.contains('precision')||e.pointerType==='touch')return
   x=e.clientX;y=e.clientY
   if(!focus.className){px=x;py=y}
   focus.className=e.target.closest('a,button')?'visible target':'visible'
   if(!tick)tick=requestAnimationFrame(render)
 },{passive:true})
 document.addEventListener('pointerdown',()=>focus.classList.add('press'))
 document.addEventListener('pointerup',()=>focus.classList.remove('press'))
 document.documentElement.addEventListener('pointerleave',hide)
 window.addEventListener('blur',hide)
 document.addEventListener('keydown',e=>{if(e.key==='Tab')hide()})
 fine.addEventListener('change',enable)
 motion.addEventListener('change',enable)
 enable()
})()
