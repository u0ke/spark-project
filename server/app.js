import express from 'express'
import helmet from 'helmet'
import {rateLimit} from 'express-rate-limit'
import {preferences,validate} from './schema.js'
import {generate,practice} from './generate.js'

export function createApp({provider,limit=15,production=process.env.NODE_ENV==='production'}={}){
  const app=express()
  const local=!provider && !production && !process.env.OPENAI_API_KEY && process.env.LOCAL_PRACTICE!=='false'
  const generateJob=provider || (local?practice:generate)
  if(production) app.set('trust proxy','loopback')
  app.use(helmet({
    strictTransportSecurity:production?undefined:false,
    contentSecurityPolicy:{directives:{
      defaultSrc:["'self'"],styleSrc:["'self'"],scriptSrc:["'self'"],connectSrc:["'self'"],
      imgSrc:["'self'"],fontSrc:["'self'"],frameAncestors:["'none'"],objectSrc:["'none'"],
      baseUri:["'none'"],upgradeInsecureRequests:production?[]:null
    }}
  }))
  app.use((req,res,next)=>{
    if(production && !req.secure) return res.status(400).json({error:'HTTPS required.'})
    next()
  })
  app.use('/api',rateLimit({windowMs:15*60*1000,limit,standardHeaders:'draft-8',legacyHeaders:false,
    message:{error:'Too many requests. Wait up to 15 minutes before trying again.'}}))
  app.post('/api/challenges/generate',express.json({limit:'2kb',inflate:false}),async(req,res)=>{
    const origin=req.get('origin')
    if((origin && origin!==req.protocol+'://'+req.get('host')) || (req.get('sec-fetch-site') && !['same-origin','none'].includes(req.get('sec-fetch-site')))){
      return res.status(403).json({error:'Same-origin requests only.'})
    }
    const parsed=preferences.safeParse(req.body)
    if(!parsed.success) return res.status(400).json({error:'Check your level, category, style and duration.'})
    if(!provider && !local && !process.env.OPENAI_API_KEY) return res.status(500).json({error:'Challenge generation is not configured.'})
    const abort=new AbortController()
    res.on('close',()=>abort.abort())
    try{
      const result=await generateJob(parsed.data,AbortSignal.any([abort.signal,AbortSignal.timeout(35000)]))
      const job=validate(result,parsed.data)
      res.set('Cache-Control','no-store').json({...job,source:local?'local':'ai'})
    }catch{
      if(!res.destroyed) res.status(502).json({error:'The challenge service could not prepare a valid brief. Please try again.'})
    }
  })
  app.use('/api',(_req,res)=>res.status(404).json({error:'Unknown API route.'}))
  for(const name of ['dm-sans','nunito','fraunces']){
    app.get('/fonts/'+name+'.woff2',(_req,res)=>res.sendFile(name+'-latin-wght-normal.woff2',{root:'node_modules/@fontsource-variable/'+name+'/files'}))
  }
  app.use(express.static('public'))
  app.use((err,_req,res,_next)=>{
    if(err.status>=400 && err.status<500) return res.status(400).json({error:'Invalid request or body too large.'})
    res.status(500).json({error:'Something went wrong. Please try again.'})
  })
  return app
}
