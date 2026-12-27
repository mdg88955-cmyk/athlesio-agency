import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {call} from './tools.mjs'
import {impact} from '../skills/athlesio-agency/scripts/impact.mjs'
const check=query=>call('agency_lab',{query})
const plan=(scope,needs=[])=>call('agency_brief',{scope,domain:'saas',needs})
const node=(id,deps=[],digest='a')=>({id,deps,sha256:digest.repeat(64),tests:[id+'.test']})
const previous=[node('payment'),node('orders',['payment']),node('stock',['orders']),node('copy')]
const current=[node('payment',[],'b'),...previous.slice(1)]
const sample={previous,current,allowed:true,withinBudget:true,evidence:true}

test('methods reference only pinned documents, no executable content',()=>{
  const keys=check('list').methods
  assert.equal(keys.length,11)
  const lock=JSON.parse(readFileSync(new URL('../cloud/lab.lock.json',import.meta.url)))
  assert.deepEqual(Object.keys(lock).sort(),[...keys,'colors','lint'].sort())
  for(const key of keys){
    const row=check(key)
    const {repo,rev,path,blob}=lock[key]
    assert.equal(row.source,'https://github.com/'+repo+'/blob/'+rev+'/'+path)
    assert.match(rev,/^[0-9a-f]{40}$/)
    assert.match(blob,/^[0-9a-f]{40}$/)
    assert.equal(row.execute,false)
    assert.ok(JSON.stringify(row).length<600)
  }
  assert.equal(call('agency_guide',{guide:'lab',topic:'diff'}).result.key,'diff')
})
test('brief adds one relevant method, keeps quick responses small',()=>{
  assert.equal(plan('quick',['web']).lab,undefined)
  assert.equal(plan('audit').lab,'diff')
  assert.equal(plan('design').lab,'tokens')
  assert.equal(plan('build',['video','web']).lab,'film')
  assert.equal(plan('build',['react']).lab,'remotion')
  assert.equal(plan('build',['motion','react']).lab,'remotion')
  assert.equal(plan('build',['architecture']).lab,'explain')
  assert.equal(plan('build',['boundaries']).lab,'compose')
  for(const label of ['same','changed','unresolved','global','blocked'])
    assert.deepEqual(check('scope '+label).externalActions,[])
  assert.equal(check('scope blocked').depth,'stop')
})
test('source palette and contrast decisions use actual luminance',()=>{
  for(const domain of ['saas','apps','games','websites','ecommerce']){
    const out=check('palette '+domain)
    assert.ok(out.surface.normalText)
    assert.match(out.primary.background,/^#[A-F0-9]{6}$/)
  }
  assert.equal(check('contrast 000000 FFFFFF').ratio,21)
  assert.equal(check('contrast 777777 FFFFFF').normalText,false)
  assert.equal(check('contrast 777777 FFFFFF').largeText,true)
})
test('timeline catches 64s for 63s, supports fractional cuts without drift',()=>{
  const clip=check('timing 30 63 8 8 8 8 8 8 8 7')
  assert.deepEqual(clip.sampleFrames,[0,945,1889])
  assert.equal(clip.exact,true)
  assert.equal(clip.totalFrames,1890)
  assert.equal(check('timing 30 63 8 8 8 8 8 8 8 8').deltaFrames,30)
  assert.deepEqual(check('timing 24 1 0.333 0.333 0.334').frames,[8,8,8])
})
test('no URL, traversal, extra fields or ambiguous numeric inputs',()=>{
  for(const arg of ['constructor','__proto__','https://invalid','../file','film run','scope ok',
    'palette constructor','contrast fff fff','timing 0 1 1','timing 30 2 0.001 2',
    'timing 30 1 01','timing 30 1 1e4','timing 30 1','timing 121 1 1','x'.repeat(97),3,null])assert.throws(()=>check(arg))
  assert.throws(()=>call('agency_lab',{query:'list',project:'no'}))
})
test('reuse needs evidence and identical signatures. Start small and expand on a gap',()=>{
  assert.equal(impact({...sample,current:previous}).depth,'reuse')
  assert.equal(impact({...sample,current:previous,evidence:false}).depth,'full')
  assert.deepEqual(impact(sample).tests,['payment.test'])
  const expanded=impact({...sample,gap:'dependent'})
  assert.deepEqual(expanded.tests,['orders.test','payment.test','stock.test'])
  assert.deepEqual(impact({...sample,gap:'global'}).tests,['copy.test','orders.test','payment.test','stock.test'])
  assert.deepEqual(impact({...sample,current:[...previous.slice(0,3),node('copy',[],'c')]}).tests,['copy.test'])
})
test('cycles, removals and incomplete dependency maps never yield stale reuse',()=>{
  const cyclic=[node('x',['y']),node('y',['x'])]
  assert.deepEqual(impact({...sample,previous:cyclic,current:[node('x',['y'],'c'),cyclic[1]]}).affected,['x','y'])
  const removed=impact({...sample,current:previous.slice(1)})
  assert.equal(removed.depth,'full')
  assert.equal(removed.needsReview,true)
  assert.ok(removed.affected.includes('stock'))
  assert.throws(()=>impact({...sample,current:[node('../private')]}))
  assert.throws(()=>impact({...sample,current:[node('x'),node('x')]}))
})
test('missing permission or budget stops before reading graph',()=>{
  for(const state of [{allowed:false},{withinBudget:false},{withinBudget:null},{allowed:undefined}])
    assert.deepEqual(impact({...sample,...state}),{depth:'stop',tests:[],externalActions:[]})
})
test('private CLI accepts stdin only and never echoes bad data',()=>{
  const exe=fileURLToPath(new URL('../skills/athlesio-agency/scripts/impact.mjs',import.meta.url))
  const run=input=>spawnSync(process.execPath,[exe],{input,encoding:'utf8'})
  assert.deepEqual(JSON.parse(run(JSON.stringify(sample)).stdout),impact(sample))
  const bad=run('malformed-sample')
  assert.notEqual(bad.status,0)
  assert.ok(!bad.stderr.includes('malformed-sample'))
})
