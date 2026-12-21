// Stateless MCP worker behind a private OAuth gateway. Never accept user access tokens.
import { createPublicKey, verify } from 'node:crypto'
import { handle } from '../mcp/server.mjs'
import { version } from '../mcp/tools.mjs'

const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex'
}
const json = (body,status=200,extra={}) => new Response(JSON.stringify(body),{status,headers:{...headers,...extra}})
const fail = (status,error) => json({error},status)
const limit=32768
async function read(request) {
  if(!request.body)return ''
  const reader=request.body.getReader()
  const pieces=[]
  let total=0
  for(;;){
    const {value,done}=await reader.read()
    if(done)break
    total+=value.byteLength
    if(total>limit){await reader.cancel();return null}
    pieces.push(value)
  }
  return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(pieces,total))
}
function configured(env){
  if(env.VERCEL_ENV&&env.VERCEL_ENV!=='production')return null
  const key=env.AGENCY_VERIFY_KEY?.trim()||''
  if(!/^[a-zA-Z0-9_-]{59}$/.test(key))return null
  try{
    const pub=createPublicKey({key:Buffer.from(key,'base64url'),format:'der',type:'spki'})
    return pub.asymmetricKeyType==='ed25519'?pub:null
  }catch{return null}
}

export async function execute(request,env=process.env,now=Date.now()){
  const pub=configured(env)
  if(request.method==='GET'){
    const commit=/^[0-9a-f]{40}$/.test(env.VERCEL_GIT_COMMIT_SHA||'')?env.VERCEL_GIT_COMMIT_SHA:null
    return json({service:'ultra-agency-mcp',version,commit,ready:!!pub},pub?200:503)
  }
  if(request.method!=='POST')return json({error:'method'},405,{Allow:'GET, POST'})
  if(!pub)return fail(503,'unconfigured')
  const h=request.headers, stamp=h.get('x-agency-time')||'', sig=h.get('x-agency-signature')||''
  if(h.has('authorization')||!/^\d{13}$/.test(stamp)||Math.abs(now-Number(stamp))>30000||
     !/^[a-zA-Z0-9_-]{86}$/.test(sig))return fail(401,'unauthorized')
  if(h.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return fail(415,'json_required')
  if(Number(h.get('content-length'))>limit)return fail(413,'limit')
  let raw
  try{raw=await read(request)}catch{return fail(400,'invalid_request')}
  if(raw===null)return fail(413,'limit')
  const signed=Buffer.from('ultra-agency/mcp/v1\n'+stamp+'\n'+raw)
  if(!verify(null,signed,pub,Buffer.from(sig,'base64url')))return fail(401,'unauthorized')
  let message
  try{message=JSON.parse(raw)}catch{return fail(400,'invalid_json')}
  if(message?.jsonrpc!=='2.0'||message.id!==1||!['tools/list','tools/call','ping','initialize'].includes(message.method))
    return fail(400,'invalid_request')
  try{
    const result=handle(raw)
    if(!result)return fail(400,'invalid_request')
    return json(result)
  }catch{return fail(500,'worker_error')}
}
export default {fetch:request=>execute(request)}
