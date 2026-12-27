import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync,sign} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {execute} from '../api/mcp.js'

const {privateKey,publicKey}=generateKeyPairSync('ed25519')
const env={AGENCY_VERIFY_KEY:publicKey.export({format:'der',type:'spki'}).toString('base64url'),VERCEL_ENV:'production'}
const now=Date.now()
const url='https://worker.invalid/mcp'
const msg=(method,params={})=>JSON.stringify({jsonrpc:'2.0',id:1,method,params})
const sample=msg('tools/list')
function req(body=sample,{key=privateKey,stamp=now,signed=body,headers={}}={}){
  const payload=Buffer.from('ultra-agency/mcp/v1\n'+stamp+'\n'+signed)
  return new Request(url,{method:'POST',headers:{'content-type':'application/json',
    'x-agency-time':String(stamp),'x-agency-signature':sign(null,payload,key).toString('base64url'),...headers},body})
}
test('deployment is closed without a production verification key',async()=>{
  for(const settings of [{},{AGENCY_VERIFY_KEY:'broken'},{...env,VERCEL_ENV:'preview'}]){
    assert.equal((await execute(req(),settings,now)).status,503)
  }
  const health=await execute(new Request(url),env,now)
  assert.equal(health.status,200)
  const info=await health.json()
  assert.equal(info.ready,true)
  assert.equal(JSON.stringify(info).includes(env.AGENCY_VERIFY_KEY),false)
  assert.equal((await execute(new Request(url,{method:'POST'}),env,now)).status,401)
  assert.equal((await execute(new Request(url,{method:'PUT'}),env,now)).status,405)
})
test('reject altered, stale or oversized requests without echoing content',async()=>{
  const wrong=generateKeyPairSync('ed25519').privateKey
  for(const r of [req('changed',{signed:sample}),req(sample,{key:wrong}),req(sample,{stamp:now-31000}),
    req(sample,{stamp:now+31000}),req(sample,{headers:{authorization:'Bearer invalid'}})]){
    const res=await execute(r,env,now)
    assert.equal(res.status,401)
    assert.equal((await res.text()).includes('changed'),false)
  }
  assert.equal((await execute(req('a'.repeat(32769)),env,now)).status,413)
  assert.equal((await execute(req('invalid'),env,now)).status,400)
  assert.equal((await execute(req(sample,{headers:{'content-type':'text/plain'}}),env,now)).status,415)
})
test('only signed read-only operations reach the six cloud tools',async()=>{
  const rpc=async raw=>{
    const res=await execute(req(raw),env,now)
    assert.equal(res.status,200)
    assert.match(res.headers.get('cache-control'),/no-store/)
    return res.json()
  }
  const tools=(await rpc(sample)).result.tools
  assert.equal(tools.length,6)
  assert.ok(tools.every(t=>t.annotations.readOnlyHint && !t.annotations.openWorldHint))
  const ecc=await rpc(msg('tools/call',{name:'agency_guide',arguments:{guide:'ecc',topic:'role architect'}}))
  assert.equal(JSON.parse(ecc.result.content[0].text).matches[0].label,'architect')
  const search=await rpc(msg('tools/call',{name:'agency_guide',arguments:{guide:'interaction',topic:'game feel'}}))
  const result=JSON.parse(search.result.content[0].text)
  assert.equal(result.matches[0].label,'game-feel')
  assert.equal(result.matches[0].key,'gamefeel')
  const inputs={
    agency_lab:{query:'contrast 000000 ffffff'},
    agency_stack:{focus:'web',target:'vercel_preview',vercelState:'READY'},
    agency_brief:{domain:'websites',scope:'quick'},
    agency_economics:{priceCents:1000,variableCents:400,fixedCents:900,volume:2},
    agency_check:{domain:'apps',verified:[]},
    agency_guide:{guide:'security'}
  }
  for(const {name} of tools){
    const out=await rpc(msg('tools/call',{name,arguments:inputs[name]}))
    assert.equal(out.result.isError,false)
    const result=JSON.parse(out.result.content[0].text)
    if(name==='agency_economics')assert.equal(result.resultCents,300)
    if(name==='agency_guide')assert.ok(result.text.length)
  }
  assert.equal((await rpc(msg('tools/call',{name:'publish',arguments:{}}))).error.code,-32602)
  assert.equal((await execute(req(msg('resources/write')),env,now)).status,400)
})

test('production builds run all tests and expose no repository root',()=>{
  const cfg=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'))
  assert.equal(cfg.outputDirectory,'public')
  assert.deepEqual(cfg.git.deploymentEnabled,{'**':false,main:true})
  assert.ok(cfg.buildCommand.includes('node --test mcp/test.mjs tests/agency.test.mjs'))
  assert.ok(cfg.buildCommand.includes('&& node mcp/benchmark.mjs'))
  assert.equal(cfg.functions['api/mcp.js'].includeFiles,'{skills/athlesio-agency/references/*.md,cloud/extensions.lock.json}')
})
