import {lab,labKey} from '../skills/athlesio-agency/scripts/lab.mjs'
import {catalog,searchEcc} from './ecc-index.mjs'
import {stackTool,stack,stackFocus} from './stack.mjs'
import { readFileSync } from 'node:fs'
import { plan, economics } from '../skills/athlesio-agency/scripts/agency.mjs'
import { routes, pick } from '../skills/athlesio-agency/scripts/pick.mjs'

export const version = '1.4.0'
const domains = {
  ecommerce: ['Testprodukt → Warenkorb → Testkauf', 'Doppelte Bestätigung erzeugt höchstens eine Bestellung.', 'test_order_completed'],
  websites: ['Einstieg → Angebot → primäre Aktion', 'Tastatur, schmale Ansicht und ungültige Eingabe prüfen.', 'primary_action_completed'],
  apps: ['Kaltstart → Kernaktion → Rückkehr', 'Abbruch, Offlinebetrieb und Wiederaufnahme prüfen.', 'first_task_completed'],
  games: ['Start → Spielrunde → Neustart', 'Nach Neustart sind Punkte, Eingaben und Timer zurückgesetzt.', 'round_completed'],
  saas: ['Testkonto → erster Nutzwert → Wiederkehr', 'Ein zweites Testkonto sieht keine fremden Daten.', 'first_value_reached']
}
const phases = {
  quick:['Änderung und gezielter Test'], resume:['Geprüfter Stand und geänderte Risiken'],
  validate:['Problem, Belege und Pilotentscheidung'], design:['Nutzerfluss und Zustände'],
  build:['Lauffähiger Kernablauf und Tests'], audit:['Reproduzierbarer Befund und Gegentest'],
  growth:['Hypothese, Entwurf und Messregel'], launch:['Freigabecheck und Rückweg']
}
phases.full = ['validate','design','build','audit','growth','launch'].flatMap(k=>phases[k])
const guides = [...new Set([...Object.keys(domains), ...plan('full','-').modules,
  ...Object.values(routes).map(r=>r[1]), 'stack','lab','ecc'])]
// The prepared cloud image keeps optional resources outside the checkout.
const libraryHome=process.env.ATHLESIO_HOME || (import.meta.url.startsWith('file:///workspace/athlesio-agency/')?'/workspace/athlesio-home':undefined)
const choice = values=>({type:'string',enum:values})
const num = (maximum=999999999999)=>({type:'integer',minimum:0,maximum})
const domain = choice(Object.keys(domains))
const checks = ['evidence','working_slice','core_test','failure_test','privacy','measurement','rollback']
const definition = (name,description,properties,required=Object.keys(properties))=>({
  name,description,inputSchema:{type:'object',properties,required,additionalProperties:false},
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
})
const labQuery={type:'string',minLength:2,maxLength:96,pattern:'^[a-zA-Z0-9 .-]+
  definition('agency_brief','Plan a scoped deliverable. Use only a domain, scope and optional specialist labels. No customer data.',{
    domain,scope:choice(Object.keys(phases)),
    needs:{type:'array',items:choice(Object.keys(routes)),maxItems:8}
  },['domain','scope']),
  definition('agency_guide','Read a bundled guide. Use guide ecc and public topic keywords for three pinned method, role or rule matches. Use public keywords only.',{
    guide:choice(guides),page:num(99),
    topic:{type:'string',minLength:2,maxLength:56,pattern:'^[a-zA-Z0-9]+(?:[ -][a-zA-Z0-9]+){0,7}$'}
  },['guide']),
  definition('agency_economics','Estimate contribution, break-even units and result in integer cents for one period.',{
    priceCents:num(),variableCents:num(),fixedCents:num(),volume:num()
  }),
  definition('agency_check','Find the next missing launch check. Supply only completed checks backed by evidence. Never grants permission.',{
    domain,verified:{type:'array',items:choice(checks),maxItems:checks.length,uniqueItems:true}
  })
]
export const record = x=>x!==null && typeof x==='object' && !Array.isArray(x)
function valid(s,x){
  if(s===labQuery)return typeof x==='string'&&x.length>=2&&x.length<=96&&/^[a-zA-Z0-9 .-]+$/.test(x)
  if(s.type==='integer')return Number.isSafeInteger(x)&&x>=s.minimum&&x<=s.maximum
  if(s.type==='string')return s.enum?s.enum.includes(x):typeof x==='string'&&x.length>=s.minLength&&x.length<=s.maxLength&&new RegExp(s.pattern).test(x)
  if(s.type==='array')return Array.isArray(x)&&x.length<=s.maxItems&&
    (!s.uniqueItems||new Set(x).size===x.length)&&x.every(y=>valid(s.items,y))
  return s.type==='object'&&record(x)&&s.required.every(k=>Object.hasOwn(x,k))&&
    Object.keys(x).every(k=>Object.hasOwn(s.properties,k)&&valid(s.properties[k],x[k]))
}
// Read the lock once for an explicit topic. Return metadata only.
let library
function matches(guide, topic){
  library ??= JSON.parse(readFileSync(new URL('../cloud/extensions.lock.json',import.meta.url),'utf8')).packs
  if(guide==='ecc'||guide==='research')return searchEcc(catalog(library['research-efficiency']),topic).hits
    .map(({name,kind,source})=>({key:'efficiency',label:name,kind,url:source}))
  const words=[...new Set(topic.toLowerCase().split(/[ -]+/))]
  const results=[]
  for(const [key,[pack,section,,kind]] of Object.entries(routes)){
    if(kind!=='packs'||section!==guide)continue
    const {repo,rev,files}=library[pack]
    for(const path of Object.keys(files)){
      if(!path.endsWith('/SKILL.md'))continue
      const label=path.split('/').at(-2)
      const slug=label.toLowerCase()
      const tokens=slug.split('-')
      if(!words.every(w=>tokens.includes(w)))continue
      const score=slug===words.join('-')?0:tokens.length
      results.push({score,key,label,url:'https://github.com/'+repo+'/blob/'+rev+'/'+path})
    }
  }
  results.sort((a,b)=>a.score-b.score||a.url.localeCompare(b.url,'en'))
  return results.slice(0,3).map(({score,...result})=>result)
}
export function call(name,args){
  if(name===stackTool.name)return stack(args)
  const tool=tools.find(t=>t.name===name)
  if(!tool||!valid(tool.inputSchema,args))throw Error('Invalid tool or arguments')
  if(name==='agency_lab')return lab(args.query)
  if(name==='agency_guide'){
    const {guide,page=0,topic}=args
    if(guide==='lab'&&topic&&page===0)return {guide,page,result:lab(topic),text:'Athlesio Lab',nextPage:null}
    const url=new URL('../skills/athlesio-agency/references/'+guide+'.md',import.meta.url)
    const chars=Array.from(readFileSync(url,'utf8'))
    const start=page*2400
    if(start>=chars.length)throw Error('No such page')
    return {guide,page,...(topic&&page===0?{matches:matches(guide,topic)}:{}),text:chars.slice(start,start+2400).join(''),nextPage:start+2400<chars.length?page+1:null}
  }
  if(name==='agency_economics'){
    const {priceCents,variableCents,fixedCents,volume}=args
    return {basis:'scenario',...economics(priceCents,variableCents,fixedCents,volume)}
  }
  const {domain,scope,needs=[],verified}=args
  const [flow,negativeTest,metric]=domains[domain]
  if(name==='agency_check'){
    const missing=checks.filter(k=>!verified.includes(k))
    return {domain,basis:'caller_reported',missing,next:missing[0]??'request_approval',
      ...(missing.includes('failure_test')?{negativeTest}:{}),releaseAuthorized:false}
  }
  const chosen=needs.length?pick(needs,libraryHome):[]
  const {modules,outputs,ecc}=plan(scope,domain,...chosen.map(r=>r.key))
  const focus=stackFocus(domain,scope)
  const key=labKey(scope,needs)
  return {domain,scope,...(key?{lab:key}:{}),...(ecc?{ecc}:{}),...(focus?{stackFocus:focus}:{}),steps:phases[scope],guides:modules,outputs,
    specialists:chosen.map(({key,module,resource,checkAccess})=>({key,module,sourcePresent:!!resource,checkAccess})),
    ...(!['quick','resume'].includes(scope)?{pilot:{flow,negativeTest,metric}}:{}),externalActions:[]}
}
}
export const tools = [
  stackTool,
  definition('agency_lab','Offline checks. Use list, diff, scope changed, palette apps, contrast 111111 ffffff or timing 30 63 8 8 8 8 8 8 8 7 (fps targetSeconds sceneSeconds). No project data.',{query:labQuery}),
  definition('agency_brief','Plan a scoped deliverable. Use only a domain, scope and optional specialist labels. No customer data.',{
    domain,scope:choice(Object.keys(phases)),
    needs:{type:'array',items:choice(Object.keys(routes)),maxItems:8}
  },['domain','scope']),
  definition('agency_guide','Read a bundled guide. Use guide ecc and public topic keywords for three pinned method, role or rule matches. Use public keywords only.',{
    guide:choice(guides),page:num(99),
    topic:{type:'string',minLength:2,maxLength:56,pattern:'^[a-zA-Z0-9]+(?:[ -][a-zA-Z0-9]+){0,7}$'}
  },['guide']),
  definition('agency_economics','Estimate contribution, break-even units and result in integer cents for one period.',{
    priceCents:num(),variableCents:num(),fixedCents:num(),volume:num()
  }),
  definition('agency_check','Find the next missing launch check. Supply only completed checks backed by evidence. Never grants permission.',{
    domain,verified:{type:'array',items:choice(checks),maxItems:checks.length,uniqueItems:true}
  })
]
export const record = x=>x!==null && typeof x==='object' && !Array.isArray(x)
function valid(s,x){
  if(s.type==='integer')return Number.isSafeInteger(x)&&x>=s.minimum&&x<=s.maximum
  if(s.type==='string')return s.enum?s.enum.includes(x):typeof x==='string'&&x.length>=s.minLength&&x.length<=s.maxLength&&new RegExp(s.pattern).test(x)
  if(s.type==='array')return Array.isArray(x)&&x.length<=s.maxItems&&
    (!s.uniqueItems||new Set(x).size===x.length)&&x.every(y=>valid(s.items,y))
  return s.type==='object'&&record(x)&&s.required.every(k=>Object.hasOwn(x,k))&&
    Object.keys(x).every(k=>Object.hasOwn(s.properties,k)&&valid(s.properties[k],x[k]))
}
// Read the lock once for an explicit topic. Return metadata only.
let library
function matches(guide, topic){
  library ??= JSON.parse(readFileSync(new URL('../cloud/extensions.lock.json',import.meta.url),'utf8')).packs
  if(guide==='ecc'||guide==='research')return searchEcc(catalog(library['research-efficiency']),topic).hits
    .map(({name,kind,source})=>({key:'efficiency',label:name,kind,url:source}))
  const words=[...new Set(topic.toLowerCase().split(/[ -]+/))]
  const results=[]
  for(const [key,[pack,section,,kind]] of Object.entries(routes)){
    if(kind!=='packs'||section!==guide)continue
    const {repo,rev,files}=library[pack]
    for(const path of Object.keys(files)){
      if(!path.endsWith('/SKILL.md'))continue
      const label=path.split('/').at(-2)
      const slug=label.toLowerCase()
      const tokens=slug.split('-')
      if(!words.every(w=>tokens.includes(w)))continue
      const score=slug===words.join('-')?0:tokens.length
      results.push({score,key,label,url:'https://github.com/'+repo+'/blob/'+rev+'/'+path})
    }
  }
  results.sort((a,b)=>a.score-b.score||a.url.localeCompare(b.url,'en'))
  return results.slice(0,3).map(({score,...result})=>result)
}
export function call(name,args){
  if(name===stackTool.name)return stack(args)
  const tool=tools.find(t=>t.name===name)
  if(!tool||!valid(tool.inputSchema,args))throw Error('Invalid tool or arguments')
  if(name==='agency_guide'){
    const {guide,page=0,topic}=args
    const url=new URL('../skills/athlesio-agency/references/'+guide+'.md',import.meta.url)
    const chars=Array.from(readFileSync(url,'utf8'))
    const start=page*2400
    if(start>=chars.length)throw Error('No such page')
    return {guide,page,...(topic&&page===0?{matches:matches(guide,topic)}:{}),text:chars.slice(start,start+2400).join(''),nextPage:start+2400<chars.length?page+1:null}
  }
  if(name==='agency_economics'){
    const {priceCents,variableCents,fixedCents,volume}=args
    return {basis:'scenario',...economics(priceCents,variableCents,fixedCents,volume)}
  }
  const {domain,scope,needs=[],verified}=args
  const [flow,negativeTest,metric]=domains[domain]
  if(name==='agency_check'){
    const missing=checks.filter(k=>!verified.includes(k))
    return {domain,basis:'caller_reported',missing,next:missing[0]??'request_approval',
      ...(missing.includes('failure_test')?{negativeTest}:{}),releaseAuthorized:false}
  }
  const chosen=needs.length?pick(needs,libraryHome):[]
  const {modules,outputs,ecc}=plan(scope,domain,...chosen.map(r=>r.key))
  const focus=stackFocus(domain,scope)
  return {domain,scope,...(ecc?{ecc}:{}),...(focus?{stackFocus:focus}:{}),steps:phases[scope],guides:modules,outputs,
    specialists:chosen.map(({key,module,resource,checkAccess})=>({key,module,sourcePresent:!!resource,checkAccess})),
    ...(!['quick','resume'].includes(scope)?{pilot:{flow,negativeTest,metric}}:{}),externalActions:[]}
}
