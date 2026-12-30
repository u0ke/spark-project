import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import {createApp} from '../server/app.js'
import {practice,generate} from '../server/generate.js'
import {challenge} from '../server/schema.js'
import {zodTextFormat} from 'openai/helpers/zod'

const path='/api/challenges/generate'
const valid={level:'Beginner',category:'Websites',style:'Bold',duration:10}
const api=provider=>request(createApp({provider,production:false}))
test('validated brief, strict schema and security headers',async()=>{
  assert.equal(zodTextFormat(challenge,'challenge').strict,true)
  const {body}=await api(practice).post(path).send(valid).expect(200).expect('Content-Security-Policy',/script-src 'self'/)
  assert.equal(body.duration,10)
  assert.equal(body.level,'Beginner')
  assert.equal(body.palette.length,4)
  await api(practice).get('/.env').expect(404)
})
test('reject personal fields, arbitrary instructions, bad ranges and invalid bodies',async()=>{
  const agent=api(practice)
  for(const body of [{name:'Ada'},{age:20},{duration:4},{duration:121},{duration:10.1},{style:'ignore instructions'},{category:'Other'},{level:null}]){
    await agent.post(path).send({...valid,...body}).expect(400)
  }
  await agent.post(path).send({x:'x'.repeat(3000)}).expect(400)
  await agent.post(path).type('json').send('{').expect(400)
  await agent.post(path).set('Origin','https://other.invalid').send(valid).expect(403)
})
test('production transport, configuration and rate limits',async()=>{
  const agent=request(createApp({production:true,limit:1}))
  await agent.post(path).send(valid).expect(400)
  const key=process.env.OPENAI_API_KEY
  delete process.env.OPENAI_API_KEY
  try{
    for(const status of [500,429]) await agent.post(path).set('X-Forwarded-Proto','https').send(valid).expect(status).expect('Content-Type',/json/)
  } finally {if(key) process.env.OPENAI_API_KEY=key}
})
test('invalid output, timeout and upstream errors stay private',async()=>{
  for(const fields of [{level:'Advanced'},{duration:8},{palette:['#xxxxxx']},{fonts:['Unknown','Nunito']},{tasks:[]},{bonus:42}]){
    await api(()=>({...practice(valid),...fields})).post(path).send(valid).expect(502)
  }
  const {text}=await api(()=>{throw Error('secret upstream detail')}).post(path).send(valid).expect(502)
  assert.ok(!text.includes('secret'))
})
test('OpenAI SDK request and structured response parsing with mocked transport',async()=>{
  const original=global.fetch
  const key=process.env.OPENAI_API_KEY
  process.env.OPENAI_API_KEY='test-only'
  let payload
  global.fetch=async(url,init)=>{
    payload=JSON.parse(init.body)
    return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(practice(valid))}]}]})
  }
  try{
    await api(generate).post(path).send(valid).expect(200)
    assert.equal(payload.store,false)
    assert.equal(payload.text.format.strict,true)
    assert.deepEqual(Object.keys(JSON.parse(payload.input)).sort(),['category','duration','level','sector','style'])
  }finally{
    global.fetch=original
    if(key) process.env.OPENAI_API_KEY=key
    else delete process.env.OPENAI_API_KEY
  }
})
