// Each chapter has one high-resolution stop and a sequence of in-between camera views.
(() => {
  const stage = document.querySelector('#stage')
  const canvas = document.querySelector('#camera')
  const poster = document.querySelector('#poster')
  const context = canvas.getContext('2d')
  const frames = new Map([[0,poster]])
  const ready = n => frames.get(n)?.naturalWidth > 0
  const lowData = navigator.connection?.saveData
  const limit = value => Math.max(0, Math.min(1,value))
  let previous = -1, requested = 0, pending = false
  function load(n) {
    if (n<0 || n>80 || frames.has(n)) return
    const img = new Image()
    frames.set(n,img)
    img.decoding='async'
    img.onload=()=>{if(Math.abs(requested-n)<3 || n%20===0) schedule()}
    img.src='tour/'+n+'.webp'
  }
  function schedule() {
    if (!pending) { pending=true; requestAnimationFrame(draw) }
  }
  function draw() {
    pending=false
    let t=window.tour||0
    let local=t%1
    let n=(motion.matches || lowData) ? Math.round(t)*20 :
      (Math.floor(t)+local*local*(3-2*local))*20
    requested=n
    let a=Math.floor(n),b=Math.ceil(n)
    load(a);load(b)
    if (!ready(a) || !ready(b)) {
      let best=Infinity
      for (const key of frames.keys()) {
        if(ready(key) && Math.abs(n-key)<best){best=Math.abs(n-key);a=b=key}
      }
      if(!ready(a))return
    }
    const mix=a===b?0:n-a
    const id=a+mix
    if(previous===id)return
    previous=id
    stage.style.setProperty('--inside',limit(id/15))
    if (id===0) {
      canvas.style.visibility='hidden'
      poster.style.visibility='visible'
      return
    }
    let size=Math.max(frames.get(a).naturalWidth,frames.get(b).naturalWidth)
    if(canvas.width!==size)canvas.width=canvas.height=size
    context.clearRect(0,0,size,size)
    context.drawImage(frames.get(a),0,0,size,size)
    if(mix>0){
      context.globalAlpha=mix
      context.drawImage(frames.get(b),0,0,size,size)
      context.globalAlpha=1
    }
    canvas.style.visibility='visible'
    poster.style.visibility='hidden'
  }
  function prime(){
    for(let i=20;i<=80;i+=20)load(i)
    if (motion.matches || lowData) return
    let next=1
    function batch(){
      for(let i=0;i<4;i++)load(next++)
      if(next<=80)setTimeout(batch,115)
    }
    batch()
  }
  if(poster.complete)prime()
  else poster.addEventListener('load',prime,{once:true})
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  motion.addEventListener('change',()=>{prime();schedule()})
  schedule()
})()
