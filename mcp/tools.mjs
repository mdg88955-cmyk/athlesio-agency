import {stackTool,stack,stackFocus} from './stack.mjs'
import { readFileSync } from 'node:fs'
import { plan, economics } from '../skills/athlesio-agency/scripts/agency.mjs'
import { routes, pick } from '../skills/athlesio-agency/scripts/pick.mjs'

export const version = '1.1.0'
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
  ...Object.values(routes).map(r=>r[1]), 'stack'])]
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
export const tools = [
  stackTool,
  definition('agency_brief','Plan a scoped deliverable. Use only a domain, scope and optional specialist labels. No customer data.',{
    domain,scope:choice(Object.keys(phases)),
    needs:{type:'array',items:choice(Object.keys(routes)),maxItems:8}
  },['domain','scope']),
  definition('agency_guide','Read one bounded, bundled guide. Follow nextPage only when relevant.',{
    guide:choice(guides),page:num(99)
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
  if(s.type==='string')return s.enum.includes(x)
  if(s.type==='array')return Array.isArray(x)&&x.length<=s.maxItems&&
    (!s.uniqueItems||new Set(x).size===x.length)&&x.every(y=>valid(s.items,y))
  return s.type==='object'&&record(x)&&s.required.every(k=>Object.hasOwn(x,k))&&
    Object.keys(x).every(k=>Object.hasOwn(s.properties,k)&&valid(s.properties[k],x[k]))
}
export function call(name,args){
  if(name===stackTool.name)return stack(args)
  const tool=tools.find(t=>t.name===name)
  if(!tool||!valid(tool.inputSchema,args))throw Error('Invalid tool or arguments')
  if(name==='agency_guide'){
    const {guide,page=0}=args
    const url=new URL('../skills/athlesio-agency/references/'+guide+'.md',import.meta.url)
    const chars=Array.from(readFileSync(url,'utf8'))
    const start=page*2400
    if(start>=chars.length)throw Error('No such page')
    return {guide,page,text:chars.slice(start,start+2400).join(''),nextPage:start+2400<chars.length?page+1:null}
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
  const {modules,outputs}=plan(scope,domain,...chosen.map(r=>r.key))
  const focus=stackFocus(domain,scope)
  return {domain,scope,...(focus?{stackFocus:focus}:{}),steps:phases[scope],guides:modules,outputs,
    specialists:chosen.map(({key,module,resource,checkAccess})=>({key,module,sourcePresent:!!resource,checkAccess})),
    ...(!['quick','resume'].includes(scope)?{pilot:{flow,negativeTest,metric}}:{}),externalActions:[]}
}
