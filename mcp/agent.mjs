// Deterministic companion for hosts without custom Codex agents.
// Talks to the same MCP server as a real client; never starts a model or writes files.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { record, version } from './tools.mjs'

export async function run(brief){
  if(!record(brief)||Object.keys(brief).some(k=>!['domain','scope','needs','scenario','verified','stack'].includes(k)))
    throw Error('Invalid brief')
  const {domain,scope='build',needs=[],scenario,verified=[]}=brief
  const child=spawn(process.execPath,[fileURLToPath(new URL('./server.mjs',import.meta.url))],
    {stdio:['pipe','pipe','inherit'],windowsHide:true,env:process.env.ATHLESIO_HOME?{ATHLESIO_HOME:process.env.ATHLESIO_HOME}:{}})
  const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]()
  const timeout=setTimeout(()=>child.kill(),10000)
  let id=0
  const send=message=>child.stdin.write(JSON.stringify({jsonrpc:'2.0',...message})+'\n')
  async function rpc(method,params){
    send({id:++id,method,params})
    const reply=JSON.parse((await lines.next()).value)
    if(reply.id!==id||reply.error||reply.result?.isError)throw Error('MCP request failed')
    return reply.result
  }
  async function tool(name,args){
    const reply=await rpc('tools/call',{name,arguments:args})
    return JSON.parse(reply.content[0].text)
  }
  try{
    await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'ultra-agency',version}})
    send({method:'notifications/initialized'})
    const work=await tool('agency_brief',{scope,domain,needs})
    const result={work}
    if(work.lab)result.method=await tool('agency_lab',{query:work.lab})
    if(Object.hasOwn(brief,'stack')){
      if(!record(brief.stack))throw Error('Invalid stack options')
      result.stack=await tool('agency_stack',{focus:work.stackFocus,...brief.stack})
    }
    if(scenario!==undefined)result.economics=await tool('agency_economics',scenario)
    if(['full','launch','audit'].includes(scope)||Object.hasOwn(brief,'verified'))
      result.review=await tool('agency_check',{domain,verified})
    if(result.economics?.contributionCents<=0)result.next='revise_unit_economics'
    else if(result.economics?.resultCents<0)result.next='validate_break_even_volume'
    else if(result.stack&&result.stack.next!=='request_approval')result.next=result.stack.next
    else result.next=result.review?.next??result.stack?.next??work.steps[0]
    return result
  }finally{clearTimeout(timeout);child.stdin.end();child.kill()}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    let data=''
    for await(const part of process.stdin){data+=part;if(data.length>16384)throw Error()}
    console.log(JSON.stringify(await run(JSON.parse(data)),null,2))
  }catch{console.error('Invalid brief or unavailable server. See mcp/README.md.');process.exitCode=1}
}
