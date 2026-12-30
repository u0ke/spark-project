import {actor} from './mascot.js'
export function node(tag,cls='',...children){
  const element=document.createElement(tag)
  element.className=cls
  element.append(...children)
  return element
}
export const div=(cls,...children)=>node('div',cls,...children)
export const p=text=>node('p','',text)
export const heading=text=>node('h1','',text)
export function button(label,action,cls='primary'){
  const el=node('button',cls,label)
  el.type='button'
  el.onclick=action
  return el
}
export function illustration(id){
  const box=div('art '+id+'-scene',actor(id))
  return box
}
export function list(title,items){
  return div('grouping',node('h3','',title),node('ul','',...items.map(item=>node('li','',item))))
}
export function field(title,type,value){
  const input=node('input')
  Object.assign(input,{type,required:true,value,placeholder:type==='text'?'Your first name':'Your age'})
  if(type==='number') Object.assign(input,{min:1,max:120,step:1})
  else Object.assign(input,{maxLength:40,pattern:'.*\\S.*',autocomplete:'given-name'})
  return node('label','field',title,input)
}
export function dots(current,total){
  const row=div('dots flex items-center gap-2')
  row.setAttribute('aria-label','Step '+current+' of '+total)
  for(let i=1;i<=total;i++) row.append(div(i===current?'active':''))
  return row
}

