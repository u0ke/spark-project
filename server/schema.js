import {z} from 'zod'
import {categories,levels,styles,fonts} from '../public/js/catalog.js'

export const preferences=z.strictObject({
  category:z.enum(categories),level:z.enum(levels),style:z.enum(styles),
  duration:z.number().int().min(5).max(120)
})
const line=z.string().trim().min(1).max(240)
const items=z.array(line).min(1).max(6)
export const challenge=z.strictObject({
  title:line.max(85),client:line.max(70),brief:line.max(650),
  requirements:items,constraints:items,objectives:items,tasks:items.min(2),
  direction:line,layout:line,bonus:line.nullable(),
  fonts:z.array(z.enum(fonts)).length(2),
  palette:z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).min(3).max(6),
  level:preferences.shape.level,duration:preferences.shape.duration
})
export function validate(result,options){
  const job=challenge.parse(result)
  if(job.level!==options.level || job.duration!==options.duration ||
    job.fonts[0]===job.fonts[1] || new Set(job.palette.map(c=>c.toUpperCase())).size!==job.palette.length){
    throw Error('Inconsistent challenge')
  }
  return job
}
