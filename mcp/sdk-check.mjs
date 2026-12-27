// Optional interoperability test. The server and agent themselves need no npm packages.
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { listen } from './server.mjs'

async function verify(transport){
  const c=new Client({name:'agency-verifier',version:'1.0'})
  try{
    await c.connect(transport)
    assert.equal(c.getServerVersion().name,'ultra-agency-mcp')
    await c.ping()
    const {tools}=await c.listTools()
    assert.equal(tools.length,6)
    for(const t of tools)assert.equal(t.annotations.readOnlyHint,true)
    const invoke=async(name,args)=>{
      const r=await c.callTool({name,arguments:args})
      assert.equal(r.isError,false)
      return JSON.parse(r.content[0].text)
    }
    assert.equal((await invoke('agency_lab',{query:'timing 30 63 8 8 8 8 8 8 8 7'})).totalFrames,1890)
    const method=await invoke('agency_guide',{guide:'ecc',topic:'skill api design'})
    assert.equal(method.matches[0].label,'api-design')
    const lookup=await invoke('agency_guide',{guide:'campaigns',topic:'marketing psychology'})
    assert.equal(lookup.matches[0].label,'marketing-psychology')
    const w=await invoke('agency_brief',{domain:'saas',scope:'design'})
    assert.ok((await invoke('agency_guide',{guide:w.guides[0]})).text.length)
    assert.equal((await invoke('agency_check',{domain:'saas',verified:[]})).releaseAuthorized,false)
    const gate=await invoke('agency_stack',{focus:'web',target:'vercel_preview',vercelState:'BUILDING'})
    assert.equal(gate.next,'wait')
    assert.equal(gate.releaseAuthorized,false)
    const p=await invoke('agency_economics',{priceCents:100,variableCents:25,fixedCents:151,volume:3})
    assert.equal(p.breakEven,3)
    const bad=await c.callTool({name:'agency_guide',arguments:{guide:'../README'}})
    assert.equal(bad.isError,true)
    console.log(transport.constructor.name+' OK · 5 tools + invalid input')
  }finally{await c.close()}
}
await verify(new StdioClientTransport({command:process.execPath,args:[fileURLToPath(new URL('./server.mjs',import.meta.url))]}))
const srv=listen()
try{
  await once(srv,'listening')
  await verify(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:'+srv.address().port+'/mcp')))
}finally{srv.close()}
