import './lab.test.mjs'
import './ecc.test.mjs'
import './worker.test.mjs'
import './stack.test.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { tools, call } from './tools.mjs'
import { handle, listen } from './server.mjs'
import { run } from './agent.mjs'

const demo=JSON.parse(readFileSync(new URL('./demo.json',import.meta.url)))
const schema=n=>tools.find(t=>t.name===n).inputSchema.properties
const brief=args=>call('agency_brief',args)
const check=args=>call('agency_check',args)
test('5 domains, 9 scopes and 48 resources use only bundled references',()=>{
  const {domain,scope,needs}=schema('agency_brief')
  assert.deepEqual([domain.enum.length,scope.enum.length,needs.items.enum.length],[5,9,48])
  for(const name of domain.enum){
    for(const mode of scope.enum){
      const w=brief({domain:name,scope:mode})
      assert.equal(w.steps.length>0,true)
      assert.deepEqual(w.externalActions,[])
      for(const guide of w.guides)assert.ok(call('agency_guide',{guide}).text)
    }
  }
  for(const key of needs.items.enum){
    const w=brief({domain:'games',scope:'quick',needs:[key,key]})
    assert.equal(w.specialists.length,1)
    assert.ok(!JSON.stringify(w).includes('/'))
    assert.ok(call('agency_guide',{guide:w.guides[0]}).text)
  }
})
test('quick skips guides and overlapping specialists are removed',()=>{
  assert.deepEqual(brief({domain:'apps',scope:'quick'}).guides,[])
  const w=brief({domain:'apps',scope:'design',needs:['motion','react','questions','interview']})
  assert.deepEqual(w.specialists.map(s=>s.key),['react','interview'])
})
test('game brief turns lost focus into a reset test',()=>{
  const game=brief({domain:'games',scope:'build'})
  assert.match(game.pilot.negativeTest,/Fokusverlust/)
  assert.match(game.pilot.negativeTest,/Eingaben/)
  assert.match(game.pilot.negativeTest,/Timer/)
})
test('every allowlisted guide paginates without truncation',()=>{
  for(const guide of schema('agency_guide').guide.enum){
    let all='',page=0
    while(page!==null){
      const part=call('agency_guide',{guide,page})
      assert.ok(Array.from(part.text).length<=2400)
      all+=part.text
      page=part.nextPage
    }
    assert.equal(all,readFileSync(new URL('../skills/athlesio-agency/references/'+guide+'.md',import.meta.url),'utf8'))
  }
})
test('malformed input, traversal, extra fields and prototype names fail closed',()=>{
  for(const guide of ['../README','constructor','__proto__','https://invalid.example',null])
    assert.throws(()=>call('agency_guide',{guide}))
  for(const extra of [{domain:'other'},{scope:'publish'},{needs:['x']},{needs:Array(9).fill('web')},{notes:'x'}])
    assert.throws(()=>brief({domain:'apps',scope:'quick',...extra}))
  assert.throws(()=>check({domain:'apps',verified:['evidence','evidence']}))
  assert.throws(()=>call('agency_guide',{guide:'apps',page:99}))
})
test('unit economics uses bounded integer cents and exact break-even',()=>{
  const calc=x=>call('agency_economics',{...demo.scenario,...x})
  assert.deepEqual(calc({}),{basis:'scenario',contributionCents:3000,resultCents:30000,breakEven:20})
  assert.equal(calc({fixedCents:60001}).breakEven,21)
  assert.equal(calc({priceCents:0}).breakEven,null)
  for(const x of [-1,0.2,'2',null,1e12])assert.throws(()=>calc({volume:x}))
  assert.throws(()=>calc({volume:999999999999,priceCents:999999999999}))
})
test('completion can only request a release decision',()=>{
  const verified=schema('agency_check').verified.items.enum
  const result=check({domain:'saas',verified})
  assert.equal(result.next,'request_approval')
  assert.equal(result.releaseAuthorized,false)
  assert.equal(check({domain:'saas',verified:[]}).missing.length,7)
})
test('JSON-RPC handles negotiation, invalid frames and redaction',()=>{
  const state={}
  const request=(method,params)=>handle(JSON.stringify({jsonrpc:'2.0',id:0,method,params}),state)
  assert.equal(handle('no').error.code,-32700)
  assert.equal(handle('[]').error.code,-32600)
  assert.equal(request('tools/list').error.code,-32002)
  assert.equal(request('initialize',{}).error.code,-32602)
  assert.equal(request('initialize',{protocolVersion:'future',capabilities:{},clientInfo:{name:'demo',version:'1'}}).result.protocolVersion,'2025-11-25')
  assert.equal(handle('{"jsonrpc":"2.0","method":"notifications/initialized"}',state),undefined)
  assert.equal(request('tools/list').result.tools.length,6)
  const need=request('tools/call',{name:'agency_stack',arguments:{focus:'web',target:'vercel_preview',vercelState:'ERROR'}})
  assert.equal(JSON.parse(need.result.content[0].text).next,'review_failure')
  assert.equal(request('unknown').error.code,-32601)
  assert.equal(request('tools/call',{name:'publish'}).error.code,-32602)
  const err=request('tools/call',{name:'agency_guide',arguments:{guide:'do-not-echo'}})
  assert.equal(err.result.isError,true)
  assert.ok(!JSON.stringify(err).includes('do-not-echo'))
})
test('stdio recovers after oversized input without stray output',()=>{
  const file=fileURLToPath(new URL('./server.mjs',import.meta.url))
  const {status,stdout,stderr}=spawnSync(process.execPath,[file],{encoding:'utf8',timeout:8000,
    input:'a'.repeat(80000)+'\n{"jsonrpc":"2.0","method":"ping","id":"hello"}\n'})
  assert.equal(status,0,stderr)
  const replies=stdout.trim().split('\n').map(s=>JSON.parse(s))
  assert.equal(replies.length,2)
  assert.equal(replies[0].error.code,-32600)
  assert.equal(replies[1].id,'hello')
})
test('HTTP loopback checks origin, method, framing, version and size',async t=>{
  const server=listen()
  t.after(()=>server.close())
  await once(server,'listening')
  assert.equal(server.address().address,'127.0.0.1')
  const url='http://127.0.0.1:'+server.address().port+'/mcp'
  const headers={'content-type':'application/json',accept:'application/json, text/event-stream'}
  const post=async(extra={},body='{"jsonrpc":"2.0","method":"notifications/initialized"}')=>{
    const r=await fetch(url,{headers:{...headers,...extra},method:'POST',body})
    await r.text()
    return r.status
  }
  assert.equal((await fetch(url)).status,405)
  assert.equal(await post({origin:'https://invalid.example'}),403)
  assert.equal(await post({'mcp-protocol-version':'future'}),400)
  assert.equal(await post({accept:'*/*'}),406)
  assert.equal(await post({'content-type':'text/plain'}),415)
  assert.equal(await post({},'x'.repeat(32769)),413)
  assert.equal(await post({},'invalid'),400)
  assert.equal(await post(),202)
})
test('agent demo over stdio prioritizes blockers and handles bad briefs',async()=>{
  const report=await run(demo)
  assert.equal(report.next,'working_slice')
  assert.equal(report.work.stackFocus,'storefront')
  const selected=await run({...demo,stack:{focus:'web',target:'vercel_preview',vercelState:'ERROR'}})
  assert.equal(selected.stack.next,'review_failure')
  assert.equal(selected.next,'review_failure')
  assert.equal(selected.stack.releaseAuthorized,false)
  await assert.rejects(run({...demo,stack:{focus:'web',url:'https://invalid.example'}}))
  assert.equal(report.economics.resultCents,30000)
  assert.equal(report.review.releaseAuthorized,false)
  assert.equal((await run({...demo,scenario:{...demo.scenario,priceCents:0}})).next,'revise_unit_economics')
  assert.equal((await run({...demo,scenario:{...demo.scenario,volume:1}})).next,'validate_break_even_volume')
  const quick=await run({domain:'websites',scope:'quick'})
  assert.equal(quick.review,undefined)
  await assert.rejects(run({domain:'bad'}))
  await assert.rejects(run({...demo,extra:true}))
})

test('library lookup is bounded, pinned, read-only and optional',()=>{
  const select=(guide,topic)=>call('agency_guide',{guide,topic})
  for(const [guide,topic,key] of [
    ['visual-library','animation systems','mengto'],['visual-library','scenario sprite animation','scenario'],
    ['campaigns','marketing ideas','marketing'],['campaigns','marketing psychology','marketing'],
    ['interaction','apple design','apple'],['interaction','game feel','gamefeel'],
    ['simulation','company snapshot','reports'],['simulation','trading signal','signals'],
    ['research','context budget','efficiency'],['research','deep research','efficiency']
  ]){
    const reply=select(guide,topic)
    assert.equal(reply.matches[0].key,key)
    assert.equal(reply.matches[0].label,topic.replaceAll(' ','-'))
    assert.match(reply.matches[0].url,/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/blob\/[0-9a-f]{40}\/.*\/SKILL\.md$/)
    assert.ok(reply.matches.length<=3 && Buffer.byteLength(JSON.stringify(reply))<4096)
  }
  assert.equal(select('visual-library','animation').matches.length,3)
  assert.deepEqual(select('interaction','missing-label-test').matches,[])
  assert.equal(call('agency_guide',{guide:'research'}).matches,undefined)
  for(const topic of ['../project','a','git@host','https://invalid','a'.repeat(57),{},[],true,null])
    assert.throws(()=>select('interaction',topic))
})
