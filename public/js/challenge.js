import {button,div,node,p,heading,list} from './ui.js'
import {actor,react} from './mascot.js'
import {fonts} from './catalog.js'

const tags=j=>div('actions',...[j.level,j.category,j.style,j.duration+' min',j.source==='local'?'Local practice':'AI challenge'].map(t=>node('span','tag',t)))
const requirements=j=>div('card stack',list('Requirements',j.requirements),list('Creative constraints',j.constraints))
export function preview(j,accept,again,edit){
  return [div('blue stack',actor('frame'),node('strong','eyebrow',j.client),heading(j.title),tags(j),p(j.brief)),
    div('stack',requirements(j),div('actions',button('Accept challenge',accept),button('Generate another',again,'secondary')),button('Edit preferences',edit,'plain'))]
}

function timer(j,save){
  const time=node('output')
  time.setAttribute('role','timer')
  const remaining=()=>j.end?Math.max(0,j.end-Date.now()):j.remaining
  const toggle=button('Start',()=>{
    if(j.end){
      j.remaining=remaining()
      j.end=null
    } else j.end=Date.now()+j.remaining
    tick()
    save()
  })
  const reset=button('Reset',()=>{
    j.remaining=j.duration*60000
    j.end=null
    tick()
    save()
  },'plain')
  function tick(){
    const seconds=Math.ceil(remaining()/1000)
    if(!seconds && j.end){
      j.remaining=0
      j.end=null
      save()
    }
    const label=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
    if(time.textContent!==label) time.textContent=label
    const action=j.end?'Pause':'Start'
    if(toggle.textContent!==action) toggle.textContent=action
    toggle.disabled=!seconds
  }
  tick()
  return {tick,panel:div('blue actions justify-between',time,div('actions',toggle,reset))}
}

export function workspace(j,save,kit,finish,home){
  const progress=node('progress')
  progress.max=j.tasks.length
  const count=node('strong')
  const complete=button('Finish challenge',finish)
  function update(){
    progress.value=j.done.length
    count.textContent=j.done.length+' of '+j.tasks.length+' tasks'
    progress.setAttribute('aria-label',count.textContent)
    complete.disabled=j.done.length!==j.tasks.length
  }
  const tasks=j.tasks.map((task,i)=>{
    const input=node('input')
    Object.assign(input,{type:'checkbox',checked:j.done.includes(i),disabled:Boolean(j.finished)})
    input.onchange=()=>{
      j.done=input.checked?[...j.done,i]:j.done.filter(n=>n!==i)
      update()
      save()
      react(document.querySelector('.workspace .actor'))
    }
    return node('label','task',input,task)
  })
  update()
  const {tick,panel}=timer(j,save)
  const summary=node('details','card',node('summary','','View requirements and constraints'),requirements(j))
  return {tick,content:[
    div('actions justify-between',node('strong','eyebrow',j.client),button('Home',home,'plain')),
    heading(j.title),tags(j),p(j.brief),
    div('columns',div('stack',div('card stack',count,progress,...tasks),summary),
      div('stack',j.finished?div('blue','Completed '+new Date(j.finished).toLocaleDateString()):panel,
        div('card actions justify-between',actor('smile'),button('Creative kit',kit,'secondary')),
        ...(j.finished?[]:[complete])))]}
}

export function creativeKit(j,back,notify){
  const colors=j.palette.map(hex=>{
    const swatch=div('swatch')
    if(/^#[a-f0-9]{6}$/i.test(hex)) swatch.style.backgroundColor=hex
    const copy=button(hex,async()=>{
      try { await navigator.clipboard.writeText(hex); notify(hex+' copied') }
      catch { notify('Copy unavailable. Select the code to copy it manually.') }
    },'color')
    copy.prepend(swatch)
    return copy
  })
  const samples=j.fonts.filter(font=>fonts.includes(font)).map((font,i)=>{
    const sample=node(i?'p':'h2','',i?j.brief:j.title)
    sample.style.fontFamily=font
    return div('',node('strong','eyebrow',font),sample)
  })
  return [div('actions justify-between',heading('Your creative kit'),button('Back to challenge',back)),
    div('card stack',node('h2','','Color palette'),div('palette',...colors)),
    div('kitGrid',div('card stack',node('h2','','Typography'),...samples),
      div('card stack',node('h2','','Creative direction'),p(j.direction),node('h3','','Layout & inspiration'),p(j.layout)),
      div('card stack',list('Learning objectives',j.objectives),...(j.bonus?[node('h3','','Bonus task'),p(j.bonus)]:[])))]
}
