import {eccPlan} from './ecc.mjs'
import {routes as library} from './pick.mjs'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readFileSync, realpathSync, mkdirSync, statSync } from 'node:fs'
import { resolve, relative, isAbsolute, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const routes = {
  auto: [], quick: [], validate: ['strategy','product','finance'],
  build: ['engineering','security'], design: ['design'], growth: ['growth','analytics'],
  audit: ['security'], launch: ['security','growth','analytics'],
  full: ['strategy','product','finance','design','engineering','security','growth','analytics'],
  resume: []
}
const hash = data => createHash('sha256').update(data).digest('hex')
function check(ok) { if (!ok) throw Error('Invalid arguments, record or operation state') }
function slug(s) { check(typeof s === 'string' && /^[a-z0-9][a-z0-9-]{0,62}$/.test(s)); return s }
function digest(s) { check(typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)); return s }
function mode(s) { check(Object.hasOwn(routes,s)); return s }
export function economics(...args) {
  check(args.length===4 && args.every(x=>/^(0|[1-9][0-9]{0,11})$/.test(String(x))))
  const [price,cost,fixed,volume]=args.map(BigInt)
  const contribution=price-cost
  const result=volume*contribution-fixed
  check(result<=BigInt(Number.MAX_SAFE_INTEGER) && result>=BigInt(Number.MIN_SAFE_INTEGER))
  return {contributionCents:Number(contribution),resultCents:Number(result),
    breakEven:contribution>0n ? Number((fixed+contribution-1n)/contribution) : null}
}
function operation(args) {
  check(args.length===4)
  const [project,action,target,content]=args
  return hash(JSON.stringify([slug(project),slug(action),slug(target),digest(content)]))
}
function fingerprint(path,missingOK=false) {
  check(typeof path==='string' && /^[a-zA-Z0-9_-][a-zA-Z0-9_./-]{0,190}$/.test(path))
  check(!path.split('/').some(s=>!s || s.startsWith('.')))
  let item=resolve('.')
  for(const segment of path.split('/')){
    item=resolve(item,segment)
    if (!existsSync(item) && missingOK) return null
    check(!lstatSync(item).isSymbolicLink())
  }
  const rel=relative(realpathSync('.'),realpathSync(item))
  check(!isAbsolute(rel) && !rel.startsWith('..'+sep) && statSync(item).isFile())
  return hash(readFileSync(item))
}
const domains = ['ecommerce','websites','apps','games','saas']
const extras = {
  ...Object.fromEntries(Object.entries(library).map(([name,[,guide]])=>[name,guide])),
  ui:'design', animation:'media', provider:'integrations'
}

// Pure planner. No secrets, arbitrary URLs or executable provider instructions.
export function plan(scope, domain, ...needs) {
  mode(scope)
  check(domain==='-' || domains.includes(domain))
  check(needs.every(n=>Object.hasOwn(extras,n)))
  const modules=new Set(routes[scope])
  if(domain!=='-' && !['quick','resume'].includes(scope)) modules.add(domain)
  const outputs=new Set()
  for (const n of needs) {
    modules.add(extras[n])
    if(extras[n]==='media') outputs.add(n==='image'?'original-artwork':'seekable-preview')
    if(n==='openvoice') outputs.add('check-consent-or-use-type')
    if(extras[n]==='simulation') outputs.add('offline-scenario-only')
    if(n==='desktop') outputs.add('isolated-dry-run')
    if(n==='efficiency') outputs.add('evidence-and-cost-check')
    if(n==='avatar') outputs.add('check-consent-or-use-type')
    if(n==='azure') outputs.add('redacted-offline-diagnosis')
    if(n==='provider') outputs.add('draft-only')
  }
  return {mode:scope,...eccPlan(domain,scope,needs),modules:[...modules],outputs:[...outputs],externalActions:[]}
}
export async function run([cmd,...a]) {
  if(cmd==='plan') return plan(...a)
  if(cmd==='route') {
    check(a.length===1 || (a.length===2 && domains.includes(a[1])))
    return {mode:mode(a[0]),modules:[...routes[a[0]],...a.slice(1)],...(a[0]==='auto'?{choose:'narrowest applicable mode'}:{})}
  }
  if(cmd==='economics') return economics(...a)
  if(cmd==='key') return {idempotency_key:operation(a)}
  check(['reserve','status','finish','checkpoint','resume'].includes(cmd))
  const { DatabaseSync }=await import('node:sqlite')
  const dir='.athlesio', file=dir+'/state.sqlite'
  mkdirSync(dir,{mode:0o700,recursive:true})
  const stateDir=lstatSync(dir)
  check(stateDir.isDirectory() && !stateDir.isSymbolicLink())
  for(const suffix of ['','-journal','-wal','-shm']){
    const s=lstatSync(file+suffix,{throwIfNoEntry:false})
    check(!s || (s.isFile() && s.nlink===1))
  }
  const db=new DatabaseSync(file)
  try {
    db.exec(`PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=3000;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS ops (k TEXT PRIMARY KEY, state TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS projects (name TEXT PRIMARY KEY, record TEXT NOT NULL);`)
    let out
    if(cmd==='checkpoint'||cmd==='resume') {
      const [project,step,next,...files]=a
      const old=db.prepare('SELECT record FROM projects WHERE name=?').get(slug(project))
      const record=old?JSON.parse(old.record):{files:{}}
      if(cmd==='checkpoint'){
        check(files.length>0)
        record.completed=mode(step)
        record.next=next==='done'?next:mode(next)
        for(const f of files) record.files[f]=fingerprint(f)
        const serialized=JSON.stringify(record)
        const idempotency_key=hash(JSON.stringify([project,cmd,serialized]))
        if(old?.record!==serialized) db.prepare('INSERT OR REPLACE INTO projects VALUES (?,?)').run(project,serialized)
        out={idempotency_key,changed:old?.record!==serialized}
      } else {
        check(old && a.length===1)
        const changed=[],missing=[]
        for(const [path,h] of Object.entries(record.files)){
          const now=fingerprint(path,true)
          if(now===null) missing.push(path)
          else if(now!==digest(h)) changed.push(path)
        }
        out={completed:mode(record.completed),next:record.next==='done'?'done':mode(record.next),changed,missing}
      }
    } else {
      const key=cmd==='reserve'?operation(a):digest(a[0])
      const state=db.prepare('SELECT state FROM ops WHERE k=?').get(key)?.state
      check(!state||['reserved','confirmed','unknown','absent'].includes(state))
      out={idempotency_key:key,state:state??'unseen'}
      if(cmd==='reserve'){
        out.fresh=!state||state==='absent'
        if(out.fresh) out.state='reserved'
      } else if(cmd==='finish'){
        check(a.length===2 && ['unknown','confirmed','absent'].includes(a[1]))
        check(state===a[1]||state==='reserved'||state==='unknown')
        out.state=a[1]
      } else check(a.length===1)
      if(out.state!==(state??'unseen')) db.prepare('INSERT OR REPLACE INTO ops VALUES (?,?)').run(key,out.state)
    }
    db.exec('COMMIT')
    return out
  } finally {db.close()}
}
if(process.argv[1] && realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url))){
  run(process.argv.slice(2)).then(o=>console.log(JSON.stringify(o))).catch(()=>{
    console.error('Operation stopped. Check arguments, local record and Node version. No remote action was sent.')
    process.exitCode=1
  })
}
