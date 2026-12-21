import test from 'node:test'
import assert from 'node:assert/strict'
import {stack,stackTool,stackFocus} from './stack.mjs'
const p=stackTool.inputSchema.properties
const verified=p.verified.items.enum
const ref=x=>x.reference.split('/blob/')[1].slice(0,40)
const focuses=p.focus.enum
test('nine fixed projects and immutable references',()=>{
  const desired={"storefront":"Shopify/hydrogen","web":"vercel/next.js","ai":"vercel/ai","builds":"vercel/turborepo","browser":"puppeteer/puppeteer","accessibility":"dequelabs/axe-core","mobile":"expo/expo","game3d":"pmndrs/react-three-fiber","security":"OWASP/ASVS"}
  assert.deepEqual(focuses,Object.keys(desired))
  for(const focus of focuses){
    const r=stack({focus})
    assert.ok(r.reference.startsWith('https://github.com/'+desired[focus]+'/blob/'))
    assert.match(r.reference,/\/blob\/[0-9a-f]{40}\/(?:packages\/ai\/)?readme\.md$/i)
    assert.equal(r.pin,'unchecked')
    assert.ok(r.test.length>40)
    assert.ok(Buffer.byteLength(JSON.stringify(r))<1250)
  }
})
test('27 combinations fail closed and use a compact result',()=>{
  for(const focus of focuses)for(const target of p.target.enum){
    const state=target==='github'?{}:{vercelState:'READY'}
    const init=stack({focus,target,...state})
    const upstreamSha=ref(init)
    const result=stack({focus,target,...state,upstreamSha,verified})
    assert.equal(result.pin,'match')
    assert.equal(result.releaseAuthorized,false)
    assert.deepEqual(result.missing,[])
    assert.equal(result.next,'request_approval')
    const invalid=stack({focus,target,...state,upstreamSha:'0'.repeat(40),verified})
    assert.equal(invalid.pin,'mismatch')
    assert.equal(invalid.next,'provenance')
    assert.equal(invalid.releaseAuthorized,false)
    const noPin=stack({focus,target,...state,verified})
    assert.equal(noPin.next,'provenance')
    assert.ok(Buffer.byteLength(JSON.stringify(init))<1250)
    for(const k of init.missing.filter(x=>x!=='provenance')){
      const part=stack({focus,target,...state,upstreamSha,verified:verified.filter(v=>v!==k)})
      assert.deepEqual(part.missing,[k])
      assert.equal(part.next,k)
      assert.ok(part.action.length>30)
    }
  }
})
test('Vercel requires separate evidence for preview and production',()=>{
  const focus='web'
  const preview=stack({focus,target:'vercel_preview'})
  const prod=stack({focus,target:'vercel_production'})
  assert.deepEqual(prod.missing.filter(x=>!preview.missing.includes(x)),['production_auth','rollback'])
  for(const k of ['server_only','preview_isolated','preview_private','no_extra_cost']){
    assert.ok(preview.missing.includes(k))
    assert.ok(!stack({focus}).missing.includes(k))
  }
})
test('reject URLs, non-public parameters, branch names and fabricated authority',()=>{
  for(const input of [null,[],{}, {focus:'__proto__'},{focus:['ai']},{focus:'constructor'},{focus:'web',target:'push'},
   {focus:'web',verified:['provenance']},{focus:'web',verified:['tests','tests']},{focus:'web',verified:['publish']},
   {focus:'web',upstreamSha:'main'},{focus:'web',upstreamSha:'a'.repeat(40)+'\n'},{focus:'web',upstreamSha:[]},
   {focus:'ai',url:'https://invalid.example'},{focus:'ai',prompt:'private'},{focus:'ai',releaseAuthorized:true},
   JSON.parse('{"focus":"ai","__proto__":{}}')])assert.throws(()=>stack(input))
})
test('scoped routing leaves quick tasks alone',()=>{
 for(const domain of ['websites','apps','games','saas','ecommerce']){
   assert.equal(stackFocus(domain,'quick'),undefined)
   assert.equal(stackFocus(domain,'resume'),undefined)
   assert.equal(stackFocus(domain,'audit'),'security')
   for(const scope of ['build','full','launch'])assert.ok(focuses.includes(stackFocus(domain,scope)))
 }
})

test('provider status is bounded, separate from checks and never grants deployment',()=>{
  const base={focus:'web',target:'vercel_production',verified,upstreamSha:ref(stack({focus:'web'}))}
  assert.equal(stack(base).next,'verify_status')
  const expected={READY:'request_approval',BUILDING:'wait',QUEUED:'wait',INITIALIZING:'wait',
    ERROR:'review_failure',CANCELED:'review_cancellation',UNKNOWN:'verify_status'}
  for(const [vercelState,next] of Object.entries(expected)){
    const r=stack({...base,vercelState})
    assert.equal(r.next,next)
    assert.equal(r.releaseAuthorized,false)
    assert.equal(r.vercelState,vercelState)
  }
  assert.equal(stack({...base,vercelState:'READY',verified:[]}).next,'advisories')
  assert.equal(stack({...base,vercelState:'ERROR',upstreamSha:'0'.repeat(40)}).pin,'mismatch')
  for(const vercelState of ['DEPLOY','constructor','__proto__',null,[],{}])
    assert.throws(()=>stack({...base,vercelState}))
  assert.throws(()=>stack({...base,vercelState:'READY',target:'github'}))
  assert.throws(()=>stack({...base,projectId:'private'}))
})
