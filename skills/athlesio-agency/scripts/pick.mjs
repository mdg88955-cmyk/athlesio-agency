import {homedir} from 'node:os'
import {join, dirname, resolve, isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {lstatSync} from 'node:fs'

export const routes = {
 "interview": ["grilling", "clarify"],
 "questions": ["grill-me", "clarify"],
 "teach": ["teach", "clarify"],
 "handoff": ["handoff", "clarify"],
 "domain": ["domain-modeling", "craft"],
 "boundaries": ["codebase-design", "craft"],
 "architecture": ["improve-codebase-architecture", "craft"],
 "tdd": ["tdd", "craft"],
 "review": ["code-review", "craft", "Codex Security"],
 "web": ["frontend-design", "design"],
 "mobile": ["design-mobile-apps", "design", "Sleek"],
 "browser": ["agent-browser", "design", "Computer or Codex Replay"],
 "incident": ["triage", "diagnose", "Linear"],
 "azure": ["azure-diagnostics", "diagnose", "Azure"],
 "assets": ["media-use", "media"],
 "motion": ["hyperframes", "media"],
 "render": ["hyperframes-cli", "media", "Node + FFmpeg"],
 "components": ["hyperframes-registry", "media"],
 "react": ["remotion-best-practices", "media", "Remotion"],
 "image": ["ai-image-generation", "media", "inference.sh"],
 "video": ["ai-video-generation", "media", "inference.sh"],
 "avatar": ["ai-avatar-video", "media", "inference.sh"],
 "discover": ["find-skills", "sources", "Plugin Management or skills.sh"],
 "system": ["ui-ux-pro-max", "design"],
 "taste": ["ui-taste", "design", "Uizze"],
 "ios": ["ios-design", "apps", "Build iOS Apps"],
 "notes": ["AppFlowy", "integrations", "Notion"],
 "project": ["openproject", "integrations", "Linear"],
 "voice": ["VoiceStudio", "media", "ElevenLabs"],
 "generate": ["Open-Generative-AI", "media"],
 "seo": ["open-seo", "growth"],
 "studio": ["open-higgsfield", "media", "Higgsfield"],
 "mengto": ["design-library","visual-library","Inspect the chosen design pattern","packs"],
 "scenario": ["media-library","visual-library","Offline storyboard or approved provider","packs"],
 "apple": ["apple-ui","interaction","Apple platform and reduced motion","packs"],
 "marketing": ["marketing-library","campaigns","Consent and evidence","packs"],
 "gamefeel": ["game-development","interaction","Playable build","packs"],
 "efficiency": ["research-efficiency","research","Research scope and budget","packs"],
 "reports": ["company-research","simulation","Dated public data only","packs"],
 "signals": ["signal-review","simulation","Synthetic data only","packs"],
 "geometry": ["GNM","geometry","Synthetic mesh only","repos"],
 "cleanroom": ["craft-anything","cleanroom","Authorized inputs only","repos"],
 "swiftbuild": ["xtool","build-tools","Swift SDK and build host","repos"],
 "gemini": ["gemini-cli","build-tools","Existing approved access and zero spend","repos"],
 "desktop": ["NOCA","desktop","Isolated synthetic fixture","repos"],
 "openvoice": ["OpenVoice","speech","Voice rights and supported language","repos"],
 "backtest": ["freqtrade","simulation","Offline simulation only","repos"],
 "legacy": ["create-react-app","build-tools","Existing project migration only","repos"]
}
const root = dirname(fileURLToPath(import.meta.url))
const repos = new Set(['notes','project','voice','generate','seo','studio'])

const installedHome=resolve(root,'../../../..')
const defaultHome=join(installedHome,'.agents/skills/athlesio-agency/scripts')===root?installedHome:homedir()

export function pick(needs, home=defaultHome) {
  if(!Array.isArray(needs) || !needs.length ||
    !needs.every(k=>typeof k==='string' && Object.hasOwn(routes,k))) throw Error('Use known labels only')
  const rows=[]
  for(const key of new Set(needs)) {
    if((key==='questions' && needs.includes('interview')) ||
       (key==='motion' && needs.includes('react'))) continue
    const [module,guide,capability,kind=repos.has(key)?'repos':'skills']=routes[key]
    const path=join(home,'.local/share/athlesio/3.0.0', kind,module,kind==='skills'?'SKILL.md':'README.md')
    const row={key,module,guide:join(root,'../references',guide+'.md')}
    if(lstatSync(path,{throwIfNoEntry:false})?.isFile())row.resource=path
    if(capability)row.checkAccess=capability
    rows.push(row)
  }
  return rows
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try {
    const labels=process.argv.slice(2)
    let home=defaultHome
    if(labels[0]==='--home') {
      labels.shift()
      const path=labels.shift()
      if(!path || !isAbsolute(path))throw Error('Use an absolute home')
      home=resolve(path)
    }
    console.log(JSON.stringify(pick(labels,home)))
  }
  catch { console.error('Choose a label from references/stack.md'); process.exitCode=1 }
}
