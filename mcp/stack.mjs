// Reference snapshots, not installed packages. No code or instructions from upstream.
const checkedOn='2026-12-21'
const sources={
  "storefront": {
    "repo": "Shopify/hydrogen",
    "tag": "@shopify/hydrogen@2026.10.5",
    "sha": "00c94dd0eed769623a5d07e137a3b37ceeab907f",
    "path": "README.md",
    "fit": "Shopify-Shop mit Hydrogen. Für andere Shops nur den Warenkorbtest übernehmen.",
    "test": "Eine Testbestellung zweimal bestätigen. Bestand und Auftrag dürfen sich nur einmal ändern."
  },
  "web": {
    "repo": "vercel/next.js",
    "tag": "v16.5.3",
    "sha": "975316f40fa35190800c810527eeeeba42f09310",
    "path": "readme.md",
    "fit": "Next.js für React-Webseiten und serverseitige Routen. Bestehende Frameworks beibehalten.",
    "test": "Zwei Testkonten nacheinander öffnen. Die zweite Seite darf keine zwischengespeicherten privaten Daten des ersten Kontos anzeigen."
  },
  "ai": {
    "repo": "vercel/ai",
    "tag": "ai@7.1.16",
    "sha": "f97890ae8107dd40dc5f5c5131c7ce76431cfcaf",
    "path": "packages/ai/README.md",
    "fit": "Vercel AI SDK für eine begrenzte serverseitige Modellanfrage.",
    "test": "Mit einem simulierten Anbieter Abbruch und Kontingentfehler testen. Keine zweite Anfrage und keine Schlüssel in Ausgabe oder Log."
  },
  "builds": {
    "repo": "vercel/turborepo",
    "tag": "v2.11.17",
    "sha": "c58d85d31bcfc5c44b32492063e8c0490c184dfd",
    "path": "README.md",
    "fit": "Turborepo bei mehreren verbundenen Paketen. Ein einzelnes Paket braucht keinen neuen Build-Dienst.",
    "test": "Nach einer isolierten Änderung nur betroffene Pakete neu bauen. Kalter und warmer Build müssen gleichwertig sein."
  },
  "browser": {
    "repo": "puppeteer/puppeteer",
    "tag": "puppeteer-core-v26.3.0",
    "sha": "9160eb9947b9021cf76b9ae97f220ea633fe7bde",
    "path": "README.md",
    "fit": "Puppeteer für wiederholbare Browserprüfungen in Testumgebungen.",
    "test": "Kernaktion im schmalen Viewport mit Tastatur testen. Bei simulierter Netzwerkstörung bleibt ein erneuter Versuch möglich."
  },
  "accessibility": {
    "repo": "dequelabs/axe-core",
    "tag": "v4.14.1",
    "sha": "c3f48c6357ceafa6677492091adbf89a72cad527",
    "path": "README.md",
    "fit": "axe-core als automatischer Teil der Barrierefreiheitsprüfung.",
    "test": "Modales Fenster prüfen. Zusätzlich mit Tastatur öffnen, schließen und Fokusrückgabe am Auslöser bestätigen."
  },
  "mobile": {
    "repo": "expo/expo",
    "tag": "expo@59.0.5",
    "sha": "d290ead79ae86b1a7af4fb698ab3bf74e2c1aa74",
    "path": "README.md",
    "fit": "Expo für React-Native-Projekte. Nur den Lebenszyklustest auf native Apps übertragen.",
    "test": "Beim Speichern offline gehen, App neu öffnen und synchronisieren. Genau ein Eintrag bleibt erhalten."
  },
  "game3d": {
    "repo": "pmndrs/react-three-fiber",
    "tag": "v9.8.2",
    "sha": "d74622ea8ed717f7212d7e19d65ff3e325508389",
    "path": "readme.md",
    "fit": "React Three Fiber für 3D-Spiele mit React. Bei 2D oder anderer Engine nur den Test übernehmen.",
    "test": "Dreimal neu starten. Eingaben wirken jeweils einmal, alte Szenen und Timer sind inaktiv."
  },
  "security": {
    "repo": "OWASP/ASVS",
    "tag": "v5.0.0_release",
    "sha": "5cf9b032440be53ce345ab3c130fda46ba1ce7a2",
    "path": "README.md",
    "fit": "OWASP ASVS für prüfbare Anforderungen an Webdienste und SaaS.",
    "test": "Mit zwei lokalen Testkonten prüfen, dass das zweite Konto keine privaten Daten des ersten lesen oder ändern kann."
  }
}
const controls={
  provenance:'Den öffentlichen Release-Commit mit dem hinterlegten Stand abgleichen. Nur dessen vollständige SHA angeben.',
  advisories:'Aktuelle Sicherheitshinweise, Wartungsstatus und Abhängigkeiten für die tatsächlich eingesetzten Versionen prüfen.',
  license:'Lizenz und Nutzungsrechte für den vorgesehenen Einsatz prüfen.',
  locked:'Abhängigkeiten im Lockfile und fremde GitHub Actions mit vollständiger Commit-SHA festlegen.',
  permissions:'GitHub-Rechte auf das Nötige begrenzen. Keine Zugangsdaten an fremde Pull Requests geben.',
  tests:'Kernablauf und Fehlerfall mit Testdaten ausführen und Ergebnis belegen.',
  no_extra_cost:'Tarif und Limits prüfen. Kostenpflichtige Ausweichdienste ausschalten.',
  preview_isolated:'Getrennte Testdaten und Vorschauvariablen verwenden. Keine produktiven Schreibrechte.',
  preview_private:'Vorschau ohne Anmeldung öffnen und prüfen, dass private Inhalte gesperrt bleiben.',
  server_only:'Geheimnisse ausschließlich serverseitig halten. Client-Bundle und Build-Ausgaben auf versehentliche Offenlegung prüfen.',
  production_auth:'Zugriffe auf der Produktionsdomain separat prüfen. Der Standard-Vorschauschutz deckt sie nicht ab.',
  rollback:'Letzte funktionierende Version und verträglichen Rückweg für Daten und Anwendung im Test bestätigen.'
}
const base=['provenance','advisories','license','locked','permissions','tests']
const preview=[...base,'no_extra_cost','preview_isolated','preview_private','server_only']
const targets={github:base,vercel_preview:preview,vercel_production:[...preview,'production_auth','rollback']}
const evidence=Object.keys(controls).filter(k=>k!=='provenance')
const choice=values=>({type:'string',enum:values})
// The host reads only the selected deployment using the official Vercel connection.
// Raw project IDs, names, URLs, credentials and logs never enter this tool.
const decisions={
  READY:['review','Den Status mit den übrigen Nachweisen gemeinsam prüfen.'],
  BUILDING:['wait','Build läuft. Keine zweite Bereitstellung anstoßen.'],
  QUEUED:['wait','Auf den geplanten Build warten. Keine zweite Bereitstellung anstoßen.'],
  INITIALIZING:['wait','Die Bereitstellung startet. Keinen weiteren Build auslösen.'],
  ERROR:['review_failure','Fehlgeschlagene Bereitstellung im richtigen Projekt prüfen. Keine Protokolle an dieses Werkzeug senden.'],
  CANCELED:['review_cancellation','Grund des Abbruchs im Projekt prüfen. Keinen automatischen Neustart auslösen.'],
  UNKNOWN:['verify_status','Mit der offiziellen Vercel-Verbindung Team, Projekt, Ziel und Status prüfen. Fehlender Zugriff ist kein Erfolgsnachweis.']
}
export const stackTool={
  name:'agency_stack',
  description:'Choose one pinned GitHub reference and test. For Vercel checks use the connected Vercel app to read the selected deployment first. Pass only vercelState, never a project ID, URL or logs. No deploy.',
  inputSchema:{type:'object',additionalProperties:false,required:['focus'],properties:{
    focus:choice(Object.keys(sources)),target:choice(Object.keys(targets)),
    vercelState:choice(Object.keys(decisions)),
    upstreamSha:{type:'string',pattern:'^[0-9a-f]{40}$',minLength:40,maxLength:40},
    verified:{type:'array',items:choice(evidence),maxItems:evidence.length,uniqueItems:true}
  }},
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
}
export function stackFocus(domain,scope){
  if(scope==='audit')return 'security'
  if(scope==='launch')return domain==='apps'?'mobile':domain==='games'?'game3d':'browser'
  if(scope!=='build'&&scope!=='full')return undefined
  return ({ecommerce:'storefront',websites:'web',apps:'mobile',games:'game3d',saas:'security'})[domain]
}
function assert(ok){if(!ok)throw Error('Invalid stack options')}
export function stack(input){
  assert(input&&typeof input==='object'&&!Array.isArray(input)&&Object.hasOwn(input,'focus'))
  assert(Object.keys(input).every(k=>Object.hasOwn(stackTool.inputSchema.properties,k)))
  const {focus,target='github',upstreamSha,verified=[],vercelState}=input
  assert(typeof focus==='string'&&Object.hasOwn(sources,focus)&&typeof target==='string'&&Object.hasOwn(targets,target))
  assert(vercelState===undefined||(target!=='github'&&typeof vercelState==='string'&&Object.hasOwn(decisions,vercelState)))
  assert(upstreamSha===undefined||(typeof upstreamSha==='string'&&upstreamSha.length===40&&/^[a-f0-9]{40}$/.test(upstreamSha)))
  assert(Array.isArray(verified)&&verified.length<=evidence.length&&new Set(verified).size===verified.length&&verified.every(k=>evidence.includes(k)))
  const {repo,tag,sha,path,fit,test}=sources[focus]
  const pin=upstreamSha===undefined?'unchecked':upstreamSha===sha?'match':'mismatch'
  const missing=targets[target].filter(k=>k==='provenance'?pin!=='match':!verified.includes(k))
  const state=target==='github'?null:vercelState??'UNKNOWN'
  const hold=state!==null&&state!=='READY'
  const next=pin==='mismatch'?'provenance':hold?decisions[state][0]:missing[0]??'request_approval'
  return {focus,target,...(state?{vercelState:state}:{}),reference:'https://github.com/'+repo+'/blob/'+sha+'/'+path,tag,checkedOn,pin,
    fit,test,basis:'snapshot_and_caller_report',missing,next,
    action:pin==='mismatch'?'Abweichender Quellstand. Übernahme stoppen und den neuen Stand getrennt prüfen.':
      hold?decisions[state][1]:controls[next]??'Nachweise prüfen lassen und vor externer Änderung Freigabe einholen.',
    releaseAuthorized:false}
}
