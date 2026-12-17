const sections=[...document.querySelectorAll('section')]
const rail=document.querySelector('#rail')
const jump=document.querySelector('#scroll')
const light=document.querySelector('#light')
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const navigation=[...document.querySelectorAll('nav a')]
navigation.forEach(a=>{
  const b=a.cloneNode()
  b.setAttribute('aria-label',a.textContent)
  rail.append(b)
})
let current=-1
function update(){
  const t=window.tour=Math.min(4,Math.max(0,scrollY/sections[0].offsetHeight))
  const k=Math.round(t)
  if(current!==k){
    current=k
    navigation.forEach((a,i)=>{
      for(const link of [a,rail.children[i]]){
        link.classList.toggle('active',i===k)
        if(i===k)link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      }
    })
    jump.href='#'+sections[(k+1)%5].id
    jump.lastChild.textContent=k===4?'Back to top':'Scroll to explore'
  }
  sections.forEach((s,i)=>{
    s.style.opacity=motion.matches?1:Math.min(1,Math.max(0,(.63-Math.abs(i-t))*3.7))
  })
}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
motion.addEventListener('change',update)
update()

let mode=0
light.onclick=()=>{
  mode=(mode+1)%4
  document.querySelector('#world').style.filter='hue-rotate('+[0,75,158,285][mode]+'deg)'
  document.documentElement.style.setProperty('--ice',['#76edff','#e4a3ff','#ffb98c','#97ffb7'][mode])
  light.setAttribute('aria-label','Change PC lighting. Current color '+['cyan','purple','orange','green'][mode])
}
document.querySelector('.links button').onclick=async function(){
  const a=document.querySelector('.mail')
  try{
    await navigator.clipboard.writeText(a.textContent)
    this.textContent='Copied!'
  }catch{
    getSelection().selectAllChildren(a)
    this.textContent='Selected'
  }
  setTimeout(()=>this.textContent='Copy email',2000)
}
document.querySelectorAll('a[href^="https"]').forEach(a=>{
  a.target='_blank'
  a.rel='noopener'
})
