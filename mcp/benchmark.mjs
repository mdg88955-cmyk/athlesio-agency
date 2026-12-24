// Compare like with like. Byte ceilings apply to JSON payloads only, not tokens or total cost.
import {call} from './tools.mjs'
import {strict as assert} from 'node:assert'
const cases=[
  [{domain:'saas',scope:'build',needs:['tdd']},700,1],
  [{domain:'ecommerce',scope:'launch'},700,0],
  [{domain:'websites',scope:'quick'},250,0],
  [{domain:'ecommerce',scope:'full',needs:['web','tdd']},1200,2],
  [{domain:'saas',scope:'audit',needs:['review','review']},700,1],
  [{domain:'apps',scope:'design',needs:['mobile','ios']},880,2],
  [{domain:'games',scope:'build',needs:['motion','react']},700,1]
]
console.log('## Ultra Agency · JSON bytes\n\n| Scope | Domain | Bytes | Limit | Guides | Specialists |\n|---|---|---:|---:|---:|---:|')
for(const [input,limit,expected] of cases){
  const result=call('agency_brief',input)
  assert.equal(result.specialists.length,expected)
  const bytes=Buffer.byteLength(JSON.stringify(result))
  assert.ok(bytes<=limit,input.domain+' over response budget: '+bytes+' / '+limit)
  if(input.scope==='quick')assert.deepEqual(result.guides,[])
  if(input.scope==='full')assert.ok(result.guides.includes('security')&&result.guides.includes('finance'))
  console.log('| %s | %s | %d | %d | %d | %d |',input.scope,input.domain,bytes,limit,result.guides.length,expected)
}
