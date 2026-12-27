// Private cloud runner only. Neither paths, source, nor this graph go to MCP.
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'

function check(ok){if(!ok)throw Error('Invalid project summary')}
const id=s=>typeof s==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,150}$/.test(s)&&
  !s.split('/').some(x=>!x||x==='.'||x==='..')
const digest=s=>createHash('sha256').update(s).digest('hex')
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)
function graph(nodes) {
  check(Array.isArray(nodes)&&nodes.length<=10000)
  const map=new Map()
  for(const node of nodes){
    check(obj(node)&&Object.keys(node).every(k=>['id','sha256','deps','tests'].includes(k)))
    const {id:key,sha256,deps,tests}=node
    check(id(key)&&!map.has(key)&&typeof sha256==='string'&&/^[a-f0-9]{64}$/.test(sha256))
    for(const list of [deps,tests])check(Array.isArray(list)&&list.length<=128&&list.every(id))
    const normalized={sha256,deps:[...new Set(deps)].sort(),tests:[...new Set(tests)].sort()}
    map.set(key,{...normalized,signature:digest(JSON.stringify(normalized))})
  }
  return map
}
export function impact(input) {
  check(obj(input)&&Object.keys(input).every(k=>['previous','current','evidence','gap','allowed','withinBudget'].includes(k)))
  const {previous=[],current,evidence=false,gap='none',allowed,withinBudget}=input
  if(allowed!==true||withinBudget!==true)return {depth:'stop',tests:[],externalActions:[]}
  check(typeof evidence==='boolean'&&['none','dependent','global'].includes(gap))
  const old=graph(previous), now=graph(current)
  check(now.size>0||old.size>0)
  const reverse=new Map()
  let incomplete=false
  for(const map of [old,now])for(const [key,row] of map){
    for(const dep of row.deps){
      if(!map.has(dep))incomplete=true
      if(!reverse.has(dep))reverse.set(dep,new Set())
      reverse.get(dep).add(key)
    }
  }
  const changed=[...new Set([...old.keys(),...now.keys()])].filter(k=>old.get(k)?.signature!==now.get(k)?.signature).sort()
  const affected=new Set(changed)
  // Follow reverse edges in both snapshots, including removed imports and cycles.
  for(const key of affected)for(const caller of reverse.get(key)||[])affected.add(caller)
  const full=gap==='global'||incomplete||(!changed.length&&(!evidence||gap!=='none'))||!old.size
  const depth=full?'full':!changed.length?'reuse':gap==='dependent'?'dependent':'focused'
  const selected=full?[...now.keys()]:depth==='dependent'?[...affected]:changed
  const tests=[...new Set(selected.flatMap(k=>[...(now.get(k)?.tests||[]),...(old.get(k)?.tests||[])]))].sort()
  const untested=selected.filter(k=>!now.get(k)?.tests?.length)
  return {depth,changed,affected:[...affected].sort(),tests,untested,incomplete,
    needsReview:incomplete||untested.length>0||!now.size,externalActions:[]}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  try{
    let size=0
    const chunks=[]
    for await(const part of process.stdin){
      size+=part.length
      check(size<=4*1024*1024)
      chunks.push(part)
    }
    const result=impact(JSON.parse(Buffer.concat(chunks).toString('utf8')))
    console.log(JSON.stringify(result))
  }catch{console.error('Invalid or oversized private manifest');process.exitCode=2}
}
