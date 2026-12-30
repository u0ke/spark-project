import {actor, clearActors, react, confetti} from './mascot.js'
import {button, div, dots, field, heading, illustration, node, p} from './ui.js'
import {levels} from './catalog.js'
import {preview, workspace, creativeKit} from './challenge.js'

const main=document.querySelector('main')
const theme=document.querySelector('select')
theme.value=document.documentElement.dataset.theme
theme.onchange=()=>{
  document.documentElement.dataset.theme=theme.value
  try { localStorage.setItem('theme',theme.value) } catch { notify('Theme applies to this visit only.') }
}
let data={level:'Beginner',styles:[],categories:[],duration:10,jobs:[]}
try { Object.assign(data, JSON.parse(localStorage.getItem('spark-v1'))) } catch {}
let interval,controller,toast
function notify(message){
  const status=document.querySelector('#status')
  status.textContent=message
  clearTimeout(toast)
  toast=setTimeout(()=>status.textContent='',3200)
}
function save(){
  try { localStorage.setItem('spark-v1',JSON.stringify(data)) }
  catch { notify('Browser storage unavailable. Progress is temporary.') }
}
function show(badge,cls,...content){
  clearInterval(interval)
  controller?.abort()
  clearActors()
  document.querySelector('#badge').textContent=badge
  main.replaceChildren(node('section',cls,...content))
  main.focus({preventScroll:true})
  window.scrollTo(0,0)
}
document.querySelector('#brand').onclick=()=>data.name?home():intro(1)

function intro(step){
  const titles=['Spark','Hello,\ncreative mind!','Let’s find your\ncreative spark.']
  const copy=['Small challenges that make you a better designer.',
    'Meet Spark, your design playground. Try short AI challenges and build your skills one small win at a time.',
    'Answer three quick questions to get a design challenge that fits your interests and your schedule.']
  const left=div('intro stack',node('strong','eyebrow',['Design practice','Design playground','Personalized challenges'][step]),
    heading(titles[step]),p(copy[step]),dots(step+1,3))
  const art=illustration('star')
  if(!step){
    art.append(...['type','cursor','drop','smile','frame','happy','think'].map(actor))
  } else left.append(button(step===1?'Next  →':'Let’s Go!  ✦',()=>step===1?intro(2):profile()))
  show('',step?'split welcome':'split welcome splash',left,art)
  if(!step) interval=setTimeout(()=>intro(1),2500)
}
function steps(n,back){
  const arrow=button('←',back,'plain')
  arrow.setAttribute('aria-label','Back')
  return div('steps flex items-center gap-2',arrow,...[1,2,3].map(i=>div(i<=n?'filled':'')),n+' of 3')
}
function profile(edit=false){
  const name=field('Name','text',data.name||'')
  const age=field('Age','number',data.age||'')
  const form=node('form','card stack',steps(1,edit?home:()=>intro(2)),heading('First, let’s meet you!'),
    p('Tell Spark a little about yourself.'),name,age,node('button','primary','Continue'))
  form.onsubmit=e=>{
    e.preventDefault()
    data.name=name.lastChild.value.trim()
    data.age=age.lastChild.value
    save()
    preferences()
  }
  show('Profile setup','split profile',form,illustration('star'))
}
function preferences(){
  const next=button('Continue',()=>{save();duration()})
  const hint=node('span','hint')
  function update(){
    next.disabled=!data.styles.length || !data.categories.length
    hint.textContent=next.disabled?'Choose at least one style and one category.':''
  }
  function card(key,title,index){
    const single=key==='level'
    const selected=()=>single?data.level===title:data[key].includes(title)
    const item=button(title,()=>{
      if(single) data.level=title
      else if(selected()) data[key]=data[key].filter(v=>v!==title)
      else data[key].push(title)
      if(single) for(const sibling of item.parentElement.children) sibling.setAttribute('aria-pressed','false')
      item.setAttribute('aria-pressed',selected())
      react(item.lastChild)
      update()
    },'option')
    item.setAttribute('aria-pressed',selected())
    if(single){
      item.append(node('small','',['I’m just starting out','I’ve made a few designs','I design all the time'][index]),actor(['drop','pen','happy'][index]))
    } else {
      const image=node('img')
      image.alt=''
      image.src='/assets/'+title+'.svg'
      item.append(image)
    }
    return item
  }
  const row=(key,values)=>div(key,...values.map((v,i)=>card(key,v,i)))
  update()
  show('Profile setup','prefs stack',steps(2,()=>profile()),heading('Hey '+data.name+', what do you love designing?'),
    div('choices',div('card',node('h2','','Choose your level'),row('level',levels)),
      div('card',node('h2','','Pick your style'),row('styles',['Minimal','Bold','Retro','Elegant','Geometric','Playful']),
        node('h2','','What do you want to design?'),row('categories',['Posters','Logos','Mobile apps','Websites']))),
    div('actions justify-end',hint,next))
}
function duration(){
  const slider=node('input')
  Object.assign(slider,{type:'range',min:5,max:120,step:1})
  slider.setAttribute('aria-label','Duration in minutes')
  const value=node('output')
  const minus=button('−',()=>set(data.duration-1),'round')
  const plus=button('+',()=>set(data.duration+1),'round')
  const presets=[5,10,15,30,45,60].map(n=>button(String(n),()=>set(n),'plain'))
  const clock=div('clock')
  function set(n){
    data.duration=n
    value.textContent=n
    slider.value=n
    minus.disabled=n<=5
    plus.disabled=n>=120
    clock.style.setProperty('--hand',n*6+'deg')
    presets.forEach(b=>b.setAttribute('aria-pressed',Number(b.textContent)===n))
  }
  slider.oninput=()=>set(Number(slider.value))
  set(data.duration)
  show('Profile setup','split duration',div('stack',steps(3,preferences),heading('How much time do you have?'),p('Drag the slider or use − and + for one minute.')),
    div('card stack',clock,div('readout flex items-center justify-between',minus,div('flex items-center gap-3',value,'min'),plus),slider,
      div('flex justify-between','5 min',node('span','','120 min')),div('presets grid grid-cols-6 gap-1',...presets),
      button('Generate My Challenge  ✦',generate)))
}
const pick=items=>items[Math.floor(Math.random()*items.length)]
async function generate(){
  save()
  const messages=['Finding your creative spark…','Picking the perfect fonts…','Mixing some colors…','Preparing your challenge…']
  const title=heading(messages[0])
  title.setAttribute('aria-live','polite')
  show('Generating challenge','loading stack',actor('star'),title,dots(1,3),button('Cancel',duration,'secondary'))
  let index=0
  interval=setInterval(()=>title.textContent=messages[++index%messages.length],1950)
  const request=new AbortController()
  controller=request
  const options={level:data.level,category:pick(data.categories),style:pick(data.styles),duration:data.duration}
  let message='Spark couldn’t prepare a challenge. Please try again.'
  try {
    const res=await fetch('/api/challenges/generate',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(options),signal:AbortSignal.any([request.signal,AbortSignal.timeout(40000)])})
    const result=await res.json()
    if(!res.ok){message=result.error||message; throw Error()}
    if(request.signal.aborted) return
    const job={...result,...options,done:[],remaining:options.duration*60000}
    show('Challenge preview','split preview',...preview(job,()=>{
      data.jobs.unshift(job)
      save()
      openJob(job)
    },generate,preferences))
  } catch {
    if(!request.signal.aborted) show('Generation error','loading stack',actor('think'),heading('Let’s try again'),p(message),
      button('Retry',generate),button('Change preferences',preferences,'secondary'))
  }
}
function openJob(job){
  const kit=()=>show('Resources','stack kit',...creativeKit(job,()=>openJob(job),notify))
  const finish=()=>{
    job.finished=Date.now()
    job.end=null
    save()
    show('Challenge complete','split complete',illustration('party'),div('stack',node('strong','eyebrow','Challenge complete'),
      heading('You did it, '+data.name+'!'),p(job.title+' for '+job.client),
      div('card',job.done.length+' of '+job.tasks.length+' tasks complete · '+job.duration+' min challenge'),
      div('actions',button('New challenge',preferences),button('Home',home,'secondary'))))
    confetti()
  }
  const {content,tick}=workspace(job,save,kit,finish,home)
  show(job.finished?'Challenge history':'Design workspace','stack workspace',...content)
  if(!job.finished) interval=setInterval(tick,250)
}
function home(){
  const left=div('stack',node('strong','eyebrow','Design playground'),heading('Welcome back, '+data.name+'!'),
    p('Ready for a little design practice?'),div('actions',button('New challenge',preferences),button('Edit profile',()=>profile(true),'secondary')))
  for(const finished of [false,true]){
    const jobs=data.jobs.filter(j=>Boolean(j.finished)===finished)
    if(!jobs.length) continue
    left.append(node('h2','',finished?'Challenge history':'In progress'))
    for(const j of jobs) left.append(button((finished?'View ':'Resume ')+j.title+' · '+j.done.length+'/'+j.tasks.length,()=>openJob(j),'plain'))
  }
  show('My playground','split home',left,illustration('star'))
}
if(data.name) home()
else intro(matchMedia('(prefers-reduced-motion: reduce)').matches?1:0)
