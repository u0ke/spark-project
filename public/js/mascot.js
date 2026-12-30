const assets = {
  star: ['Spark and twinkles',7], happy: ['Spark · Happy canvas'],
  frame: ['Frame · Look',5], type: ['Type · Look',1],
  pen: ['Pen · Look canvas',3], cursor: ['Cursor · Wink canvas',1,1],
  drop: ['Drop · Calm canvas'], think: ['Drop · Think',1],
  party: ['Celebration artwork',27], smile: ['Pen · Happy canvas']
}
const cache = new Map()
const visible = new Set()
const observer = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    target.classList.toggle('paused',!isIntersecting)
    if (isIntersecting && target.isConnected) visible.add(target)
    else visible.delete(target)
  }
})
export function clearActors(){
  observer.disconnect()
  visible.clear()
}
function group(paths, className){
  const g = document.createElementNS('http://www.w3.org/2000/svg','g')
  paths[0].before(g)
  g.classList.add(className)
  g.append(...paths)
}
async function artwork(name,start,count=2){
  // Only checked-in artwork from this fixed manifest is parsed as SVG.
  const response = await fetch('/assets/'+name+'.svg')
  const svg = new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement
  const paths = [...svg.children]
  if(start) for(let i=0;i<count;i++){
    const eye = paths.slice(start+i*3,start+i*3+3)
    group(eye,'eye')
    group(eye.slice(1),'pupil')
  }
  if(name==='Spark and twinkles'){
    group(paths.slice(0,6),'twinkles')
    paths.at(-1).classList.add('mouth')
  }
  return svg
}
export function actor(id){
  const el = document.createElement('div')
  el.className = 'actor '+id
  el.setAttribute('aria-hidden','true')
  if(!cache.has(id)) cache.set(id,artwork(...assets[id]))
  cache.get(id).then(svg=>{
    if(!el.isConnected) return
    el.append(document.importNode(svg,true))
    observer.observe(el)
  })
  el.onpointerdown = ()=>react(el)
  return el
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export function react(el){
  if(reduced.matches || !el) return
  el.animate([{transform:'scale(1)'},{transform:'scale(1.1,.85)'},{transform:'translateY(-12%) scale(.95,1.1)'},{transform:'scale(1)'}],480)
  el.querySelector('.mouth')?.animate([{transform:'scale(1)'},{transform:'scale(1.45)'},{transform:'scale(1)'}],550)
}
setInterval(()=>{
  if(reduced.matches || document.hidden) return
  for(const el of visible){
    const eyes = el.querySelectorAll('.eye')
    if(Math.random()<.25) continue
    const wink = Math.random()<.23
    eyes.forEach((eye,i)=>{
      if(!wink || i===0) eye.animate([{transform:'scaleY(1)'},{transform:'scaleY(.07)'},{transform:'scaleY(1)'}],wink?360:200)
    })
  }
},2900)
let frame
window.addEventListener('pointermove',event=>{
  if(frame || reduced.matches) return
  frame = requestAnimationFrame(()=>{
    frame = null
    for(const el of visible){
      const rect = el.getBoundingClientRect()
      const x = event.clientX-rect.left-rect.width/2
      const y = event.clientY-rect.top-rect.height/2
      const distance = Math.max(150,Math.hypot(x,y))
      el.querySelectorAll('.pupil').forEach(p=>{
        p.style.transform = 'translate('+(x/distance*1.7)+'px,'+(y/distance*1.7)+'px)'
      })
    }
  })
})
export function confetti(){
  if(reduced.matches) return
  for(let i=0;i<60;i++){
    const piece = document.createElement('i')
    piece.className='confetti'
    piece.style.left=Math.random()*100+'%'
    piece.style.background=['#F9744E','#7296E0','#F68DBB','#A98BF2','#FFB62E'][i%5]
    document.body.append(piece)
    piece.animate([{transform:'translateY(-5vh)'},{transform:'translateY(110vh) rotate(620deg)'}],{duration:1800+Math.random()*1800,delay:Math.random()*550}).onfinish=()=>piece.remove()
  }
}
