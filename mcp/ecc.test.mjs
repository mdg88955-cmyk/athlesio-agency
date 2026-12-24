import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {call,tools} from './tools.mjs'
import {catalog,searchEcc,readEcc} from './ecc-index.mjs'

const pack=JSON.parse(readFileSync(new URL('../cloud/extensions.lock.json',import.meta.url))).packs['research-efficiency']
const rows=catalog(pack)
const select=input=>searchEcc(rows,input)
const plan=args=>call('agency_brief',args)

test('every ECC document is discoverable by type and slug without remote access',()=>{
  assert.equal(rows.length,621)
  for(const [kind,count] of Object.entries({skill:326,rule:121,role:72,command:99,context:3})){
    assert.equal(rows.filter(row=>row.kind===kind).length,count)
  }
  for(const row of rows){
    const hits=select('ecc '+row.kind+' '+row.name).hits
    assert.equal(hits[0].source,row.source)
    assert.ok(hits.length<=3)
    assert.ok(row.source.endsWith('/'+pack.rev+'/'+row.path))
    assert.ok(row.source.endsWith('.md'))
    assert.ok(('ecc read '+row.kind+' '+row.name+' 19').length<=64)
  }
  assert.equal(select('context budget').hits[0].name,'context-budget')
  assert.equal(select('ecc context review').hits[0].kind,'context')
  assert.equal(select('ecc rolle architect').hits[0].kind,'role')
  assert.equal(select('ecc regel swift testing').hits[0].kind,'rule')
  assert.deepEqual(select('ecc missing example data').hits,[])
  assert.throws(()=>catalog({...pack,repo:'other/repo'}))
  assert.throws(()=>catalog({...pack,rev:'0'.repeat(40)}))
  for(const q of ['../foo','https://invalid','',null,'aa\nbb','a'.repeat(65)]){
    assert.throws(()=>select(q))
  }
})

test('each domain and specialist returns a real method and a test, with no autonomous work',()=>{
  const {domain,scope,needs}=tools.find(t=>t.name==='agency_brief').inputSchema.properties
  for(const d of domain.enum){
    const simple=plan({domain:d,scope:'quick'})
    assert.equal(simple.ecc,undefined)
    for(const s of scope.enum){
      for(const key of [null,...needs.items.enum]){
        if(!key&&s==='quick')continue
        const work=plan({domain:d,scope:s,needs:key?[key]:[]})
        assert.ok(pack.files['skills/'+work.ecc.skill+'/SKILL.md'])
        assert.ok(pack.files['agents/'+work.ecc.role+'.md'])
        assert.ok(work.ecc.check.length>10)
        assert.deepEqual(work.externalActions,[])
        if(s==='launch')assert.equal(work.ecc.skill,'delivery-gate')
      }
    }
  }
  assert.equal(plan({domain:'games',scope:'build',needs:['tdd']}).ecc.skill,'tdd-workflow')
  assert.equal(plan({domain:'apps',scope:'design',needs:['ios']}).ecc.skill,'swiftui-patterns')
  assert.equal(call('agency_guide',{guide:'ecc',topic:'role architect'}).matches[0].kind,'role')
})

test('explicit reads accept one exact identifier and verify bytes before returning a bounded page',async()=>{
  const content='ö'.repeat(2401)
  const digest=createHash('sha1').update('blob '+Buffer.byteLength(content)+'\0').update(content).digest('hex')
  const demo=catalog({...pack,files:{'skills/sample/SKILL.md':digest}})
  let requests=0
  const get=async(url,options)=>{
    requests++
    assert.equal(url,'https://raw.githubusercontent.com/affaan-m/ECC/'+pack.rev+'/skills/sample/SKILL.md')
    assert.equal(options.redirect,'error')
    assert.equal(options.credentials,'omit')
    assert.equal(options.headers,undefined)
    return new Response(content)
  }
  for(const key of ['ecc read skill unknown','read skill sample -1','read skill ../sample','read skill sample 31','read role sample']){
    await assert.rejects(readEcc(demo,key,get))
  }
  assert.equal(requests,0)
  const p=await readEcc(demo,'ecc read skill sample',get)
  assert.equal(p.kind,'untrusted_reference')
  assert.equal(p.text.length,2400)
  assert.equal(p.nextPage,1)
  const end=await readEcc(demo,'ecc read skill sample 1',get)
  assert.equal(end.text,'ö')
  assert.equal(end.nextPage,null)
  for(const value of [new Response('changed'),new Response('x'.repeat(65537)),new Response('missing',{status:404})]){
    await assert.rejects(readEcc(demo,'ecc read skill sample',async()=>value))
  }
})
