import OpenAI from 'openai'
import {zodTextFormat} from 'openai/helpers/zod'
import {randomInt} from 'node:crypto'
import {challenge} from './schema.js'

const sectors=['wildlife rescue','community radio','urban gardens','independent cinema','cycling','ceramics','space education','street food','dance','marine research']
const pick=values=>values[randomInt(values.length)]
export async function generate(options,signal){
  const client=new OpenAI({timeout:32000,maxRetries:0})
  const response=await client.responses.parse({
    model:process.env.OPENAI_MODEL||'gpt-4.1-mini',store:false,max_output_tokens:1600,
    instructions:'Create one original design exercise in English for a fictional client. Use plain text without links. Match the exact level, duration in minutes, category and style. Keep the work achievable in that time. For 15 minutes or less ask for one rough detail only. Give 2 to 5 concrete checklist tasks with minute budgets totaling the duration. Include two distinct fonts (heading then body), unique HEX colors, creative direction, a layout idea and visual reference, and a nullable stretch task outside the time budget.',
    input:JSON.stringify({...options,sector:pick(sectors)}),
    text:{format:zodTextFormat(challenge,'design_challenge')}
  },{signal})
  return response.output_parsed
}

const projects={
  'Mobile apps':['a mobile signup screen','Place a single action within thumb reach.','Stack a title, benefit and button on a narrow grid.'],
  Websites:['a landing page hero','Keep the primary link above the fold.','Pair a short headline with one visual and a link.'],
  Logos:['a symbol and wordmark','Keep the symbol recognizable at 32 pixels.','Align the symbol with the cap height of the name.'],
  Posters:['an event poster','Make the date legible from a distance.','Anchor the date below an oversized title.']
}
const directions={
  Minimal:'Use generous margins and a single accent like a gallery label.',
  Playful:'Try bouncing shapes and friendly type inspired by paper cutouts.',
  Bold:'Push scale and contrast like a street billboard.',
  Retro:'Borrow offset shapes and warm inks from vintage prints.',
  Elegant:'Use restrained type and fine rules like a fashion editorial.',
  Geometric:'Build a repeatable motif from circles and squares like tiled murals.'
}
export function practice({level,category,style,duration}){
  const [project,goal,layout]=projects[category]
  const client=pick(['Juniper','Echo','Flux','Indigo','Lumen','Ripple'])+' '+pick(['House','Club','Lab','Works','Collective'])
  const subject=pick(sectors)
  const scope=duration<=15?'Sketch the main visual for ':duration<45?'Draft ':'Design and refine '
  const a=Math.ceil(duration*.2), b=Math.ceil(duration*.6)
  return {level,duration,client,title:scope.toLowerCase().replace(/^./,c=>c.toUpperCase())+project,
    brief:client+' is hosting a free '+subject+' workshop. '+scope+project+' in a '+style.toLowerCase()+' style that welcomes first-time visitors.',
    requirements:[goal,'Include the name '+client+'.'],
    constraints:[{Beginner:'Use only one type size and one accent.',Intermediate:'Use two type sizes and no photos.',Advanced:'Keep the hierarchy clear even in grayscale.'}[level]],
    tasks:['Choose one motif for '+subject+' ('+a+' min)',scope.toLowerCase().trim()+' '+project+' ('+b+' min)','Check legibility at a glance ('+(duration-a-b)+' min)'],
    palette:pick([['#222132','#FAB858','#FFE3DF','#8667CF'],['#0E3937','#65DEC7','#FFF2CC','#F77353']]),
    fonts:[style==='Elegant'||style==='Retro'?'Fraunces':'Nunito','DM Sans'],
    objectives:['Practice visual hierarchy.','Express a '+style.toLowerCase()+' style through spacing and color.'],
    layout,direction:directions[style],bonus:'Try a second version with the light and dark colors swapped.'}
}
