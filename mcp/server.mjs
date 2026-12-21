import { createServer } from 'node:http'
import { once } from 'node:events'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tools, call, record, version } from './tools.mjs'

const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
const limit=32768
const failure=(id,code,message)=>({jsonrpc:'2.0',id,error:{code,message}})
const bad=()=>failure(null,-32600,'Invalid request')
export function handle(raw,session){
  let msg
  try { msg=JSON.parse(raw) } catch { return failure(null,-32700,'Parse error') }
  if(!record(msg)||msg.jsonrpc!=='2.0'||typeof msg.method!=='string')return bad()
  if(!Object.hasOwn(msg,'id')){
    if(session&&session.initializing&&msg.method==='notifications/initialized')session.ready=true
    return
  }
  const {id,method,params={}}=msg
  if(typeof id!=='string'&&!Number.isSafeInteger(id))return bad()
  const ok=result=>({jsonrpc:'2.0',id,result})
  const invalid=()=>failure(id,-32602,'Invalid params')
  if(!record(params))return invalid()
  if(method==='ping')return ok({})
  if(method==='initialize'){
    if(typeof params.protocolVersion!=='string'||!record(params.capabilities)||
       !record(params.clientInfo)||typeof params.clientInfo.name!=='string'||
       typeof params.clientInfo.version!=='string')return invalid()
    if(session){
      if(session.initializing)return failure(id,-32600,'Already initialized')
      session.initializing=true
    }
    return ok({protocolVersion:versions.includes(params.protocolVersion)?params.protocolVersion:versions[0],
      capabilities:{tools:{listChanged:false}},serverInfo:{name:'ultra-agency-mcp',version}})
  }
  if(session&&!session.ready)return failure(id,-32002,'Initialize first')
  if(method==='tools/list')return ok({tools})
  if(method!=='tools/call')return failure(id,-32601,'Method not found')
  if(!tools.some(t=>t.name===params.name))return invalid()
  try {
    const result=call(params.name,params.arguments)
    return ok({content:[{type:'text',text:JSON.stringify(result)}],isError:false})
  } catch {
    return ok({content:[{type:'text',text:'Check fields, ranges or guide page.'}],isError:true})
  }
}
async function stdio(){
  const session={}
  let pending=Buffer.alloc(0),dropped=false
  for await (const chunk of process.stdin){
    let pos=0
    while(pos<chunk.length){
      const nl=chunk.indexOf(10,pos)
      const part=chunk.subarray(pos,nl<0?chunk.length:nl)
      if(pending.length+part.length>limit)dropped=true
      if(!dropped)pending=Buffer.concat([pending,part])
      if(nl<0)break
      const result=dropped?bad():handle(pending.toString('utf8'),session)
      if(result&&!process.stdout.write(JSON.stringify(result)+'\n'))await once(process.stdout,'drain')
      pending=Buffer.alloc(0)
      dropped=false
      pos=nl+1
    }
  }
}
export function listen(port=0){
  const server=createServer({requestTimeout:10000,headersTimeout:8000},(req,res)=>{
    const stop=code=>{res.writeHead(code,{'Connection':'close'});res.end()}
    const host='127.0.0.1:'+server.address().port
    const h=req.headers
    if(h.host!==host||(h.origin!==undefined&&h.origin!=='http://'+host))return stop(403)
    if(req.url!=='/mcp')return stop(404)
    if(req.method!=='POST'){res.setHeader('Allow','POST');return stop(405)}
    if(!/^application\/json(?:\s*;|$)/i.test(h['content-type']||''))return stop(415)
    const accepts=(h.accept||'').toLowerCase().split(',').map(s=>s.split(';')[0].trim())
    if(!['application/json','text/event-stream'].every(s=>accepts.includes(s)))return stop(406)
    if(h['mcp-protocol-version']!==undefined&&!versions.includes(h['mcp-protocol-version']))return stop(400)
    if(Number(h['content-length'])>limit)return stop(413)
    let size=0
    const parts=[]
    req.on('error',()=>res.destroy())
    req.on('data',part=>{
      size+=part.length
      if(size>limit){if(!res.headersSent)stop(413);return}
      parts.push(part)
    })
    req.on('end',()=>{
      if(res.headersSent)return
      const out=handle(Buffer.concat(parts).toString('utf8'))
      if(!out){res.writeHead(202);res.end();return}
      res.writeHead(out.error&&out.id===null?400:200,{'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(out))
    })
  })
  server.listen(port,'127.0.0.1')
  return server
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv.length===2)await stdio()
  else if(process.argv[2]==='--http'&&process.argv.length===3){
    const server=listen(8787)
    await once(server,'listening')
    console.error('Ultra Agency MCP · http://127.0.0.1:8787/mcp')
  }else{console.error('Usage: node mcp/server.mjs [--http]');process.exitCode=2}
}
