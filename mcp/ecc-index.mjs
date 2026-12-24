// Read-only inventory of Markdown documents. Only the authenticated gateway can request a page.
const aliases = {
  test:'testing',tests:'testing',testen:'testing',barrierefreiheit:'accessibility',
  leistung:'performance',geschwindigkeit:'performance',forschung:'research',
  recherche:'research',kosten:'cost',planung:'planner',marketing:'marketing',
  fehler:'error',spiel:'godot',datenbank:'database',benutzeroberflaeche:'ui',
  strategie:'strategic',kontext:'context',budget:'budget',pruefung:'review',
  rolle:'role',regel:'rule',befehl:'command'
}
const kinds={skills:'skill',agents:'role',commands:'command',rules:'rule',contexts:'context'}
const revision='40de59afeb0e345d880c9847ee7e4abaf77a918e'
const canonical='https://github.com/affaan-m/ECC/blob/'+revision+'/'
function terms(input){
  if(typeof input!=='string'||input.length>64||input.length<2||!/^[a-z0-9]+(?:[ -][a-z0-9]+)*$/i.test(input))throw Error('Use keywords')
  return input.toLowerCase().replace(/^ecc[ -]/,'')
}
export function catalog(pack){
  if(pack?.repo!=='affaan-m/ECC'||pack.rev!==revision)throw Error('Unknown source')
  const rows=[]
  for(const [path,sha] of Object.entries(pack.files)){
    if(path==='README.md')continue
    if(!/^([a-z0-9-]+\/)+[a-z0-9-]+\.md$/i.test(path)||!/^[a-f0-9]{40}$/.test(sha))throw Error('Invalid entry')
    const [area,...parts]=path.split('/')
    const kind=kinds[area]
    if(!Object.hasOwn(kinds,area)||parts.length!==(kind==='rule'||kind==='skill'?2:1))throw Error('Invalid category')
    if(kind==='skill'&&parts[1]!=='SKILL.md')throw Error('Invalid module')
    const name=kind==='skill'?parts[0]:parts.join('-').slice(0,-3)
    rows.push({kind,name,path,sha,source:canonical+path})
  }
  return rows
}
export function searchEcc(rows,input){
  const normalized=terms(input)
  const words=normalized.split(/[ -]+/)
  if(words.length>10)throw Error('Use fewer terms')
  const first=Object.hasOwn(aliases,words[0])?aliases[words[0]]:words[0]
  const literal=rows.some(row=>row.name===words.join('-'))
  const typed=rows.some(row=>row.kind===first&&row.name===words.slice(1).join('-'))
  const filter=words.length>1&&Object.values(kinds).includes(first)&&(!literal||typed)?first:null
  if(filter)words.shift()
  const exact=words.join('-')
  const query=[...new Set(words.map(k=>Object.hasOwn(aliases,k)?aliases[k]:k))]
  const hits=[]
  for(const item of rows){
    if(filter&&item.kind!==filter)continue
    const tokens=item.name.split('-')
    const exactName=item.name===exact
    if(!exactName&&!query.every(w=>tokens.includes(w))&&!words.every(w=>tokens.includes(w)))continue
    const weight=exactName?0:1
    hits.push({item,weight})
  }
  hits.sort((a,b)=>a.weight-b.weight||Number(b.item.kind==='skill')-Number(a.item.kind==='skill')||
    a.item.name.length-b.item.name.length||a.item.path.localeCompare(b.item.path,'en'))
  return {hits:hits.slice(0,3).map(({item:{name,kind,source}})=>({name,kind,source})),
    matches:hits.length,kind:'untrusted_references',externalActions:[]}
}

// Terms never become a URL. Look up one exact key, then verify the pinned Git object
// before decoding. Do not follow redirects, forward credentials, or execute remote text.
export async function readEcc(rows,input,request=fetch) {
  const match=/^read (skill|role|rule|context|command) ([a-z0-9-]+)(?: ([0-9]|[1-2][0-9]))?$/.exec(terms(input))
  if(!match)throw Error('Exact resource required')
  const [,kind,name,index='0']=match
  const item=rows.find(r=>r.kind===kind&&r.name===name)
  if(!item)throw Error('Unknown resource')
  const {path,sha,source}=item
  const url='https://raw.githubusercontent.com/affaan-m/ECC/'+revision+'/'+path
  const r=await request(url,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(6000)})
  if(!r.ok||r.redirected||!r.body)throw Error('Source unavailable')
  const reader=r.body.getReader(), data=new Uint8Array(65536)
  let length=0
  try{
    while(true){
      const {value,done}=await reader.read()
      if(done)break
      if(length+value.length>data.length)throw Error('Oversize document')
      data.set(value,length)
      length+=value.length
    }
  }finally{await reader.cancel().catch(()=>{})}
  const head=new TextEncoder().encode('blob '+length+'\0')
  const blob=new Uint8Array(head.length+length)
  blob.set(head)
  blob.set(data.subarray(0,length),head.length)
  const hash=await crypto.subtle.digest('SHA-1',blob)
  const actual=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  if(actual!==sha)throw Error('Reference changed')
  const chars=Array.from(new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(0,length)))
  const page=Number(index),start=page*2400
  if(start>=chars.length)throw Error('No such page')
  return {kind:'untrusted_reference',role:kind,name,source,page,verified:true,
    text:chars.slice(start,start+2400).join(''),nextPage:start+2400<chars.length?page+1:null,
    externalActions:[]}
}
