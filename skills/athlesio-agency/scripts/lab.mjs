// Original review cards. Only the links refer to third-party instructions.
// Palette values from Next Level Builder (MIT), see ../assets/palette-license.txt.
const cards = {
  diff: ["Vom geänderten Modul zu seinen Nutzern gehen. Veraltete oder unvollständige Abhängigkeiten ausdrücklich markieren.",'https://github.com/KnowifyLab/Understand-Anything/blob/c52a8315e7e6df3c56cac6313a3d3dd9cbd7900a/understand-anything-plugin/skills/understand-diff/SKILL.md'],
  explain: ["Eine Komponente über Eingang, Seiteneffekt und abhängigen Test erklären. Unbelegte Aussagen als Annahme kennzeichnen.",'https://github.com/KnowifyLab/Understand-Anything/blob/c52a8315e7e6df3c56cac6313a3d3dd9cbd7900a/understand-anything-plugin/skills/understand-explain/SKILL.md'],
  onboard: ["Am Einstieg beginnen und einen Aufruf bis zum beobachtbaren Ergebnis verfolgen. Erst bei Lücken weitere Bereiche öffnen.",'https://github.com/KnowifyLab/Understand-Anything/blob/c52a8315e7e6df3c56cac6313a3d3dd9cbd7900a/understand-anything-plugin/skills/understand-onboard/SKILL.md'],
  film: ["Erste Einstellung, Wendepunkt und Schluss entwerfen. Schnittgrenzen, Pausen und Lesbarkeit am Einzelbild prüfen.",'https://github.com/Leonxlnx/cinetic/blob/07e41b240ad41e3831732b2257e491882b6c4ef3/skills/cinetic/SKILL.md'],
  studio: ["Einen kurzen Ausschnitt zuerst abnehmen. Bewegung, Kontrast und Textränder in der Zielgröße prüfen.",'https://github.com/Leonxlnx/cinetic/blob/07e41b240ad41e3831732b2257e491882b6c4ef3/skills/cinetic-studio/SKILL.md'],
  remotion: ["Vor der Übertragung zeitabhängige Seiteneffekte prüfen. Bei Blockern Remotion beibehalten. Gleiche Frames beider Ausgaben vergleichen.",'https://github.com/heygen-com/hyperframes/blob/c4167f976934083b7245c5c01fce1df52d387021/skills/remotion-to-hyperframes/SKILL.md'],
  slides: ["Jedem Abschnitt eine Aussage zuordnen. Folienwechsel, Navigation und das letzte Bild bei tatsächlicher Abspielgröße prüfen.",'https://github.com/heygen-com/hyperframes/blob/c4167f976934083b7245c5c01fce1df52d387021/skills/slideshow/SKILL.md'],
  tokens: ["Primär-, Text- und Hintergrundfarbe als Rollen pflegen. Fokus und Zustände getrennt in allen Farbschemata prüfen.",'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/6232af2d96dd32274d7fbbac67c3ae3f3fffc71d/.claude/skills/design-system/SKILL.md'],
  brand: ["Markenregeln aus freigegebenen Vorlagen ableiten. Logoabstand, Typografie und Ton an zwei Formaten gegenprüfen.",'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/6232af2d96dd32274d7fbbac67c3ae3f3fffc71d/.claude/skills/brand/SKILL.md'],
  react: ["Unabhängige Abfragen überlappen, doppelte Arbeit vermeiden und den kritischen Pfad vor und nach der Änderung messen.",'https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/react-best-practices/SKILL.md'],
  compose: ["Verwandte Komponenten über klare Schnittstellen kombinieren. Jede Variante einzeln testen, bevor zusätzliche Schalter entstehen.",'https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/composition-patterns/SKILL.md']
}
const palettes = {
 "ecommerce": [
  "059669",
  "000000",
  "EA580C",
  "000000",
  "ECFDF5",
  "064E3B"
 ],
 "websites": [
  "18181B",
  "FFFFFF",
  "2563EB",
  "FFFFFF",
  "FAFAFA",
  "09090B"
 ],
 "apps": [
  "0D9488",
  "000000",
  "EA580C",
  "000000",
  "F0FDFA",
  "134E4A"
 ],
 "games": [
  "7C3AED",
  "FFFFFF",
  "F43F5E",
  "000000",
  "0F0F23",
  "E2E8F0"
 ],
 "saas": [
  "2563EB",
  "FFFFFF",
  "EA580C",
  "000000",
  "F8FAFC",
  "1E293B"
 ]
}

function expect(ok) { if(!ok) throw Error('Invalid public check') }
function rgb(code) {
  expect(/^[\da-f]{6}$/i.test(code))
  const [r,g,b] = code.match(/../g).map(hex=>{
    const v=parseInt(hex,16)/255
    return v<=0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4
  })
  return r*0.2126+g*0.7152+b*0.0722
}
function pair(background,foreground) {
  const x=rgb(background), y=rgb(foreground)
  const ratio=(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)
  return {background:'#'+background,foreground:'#'+foreground,ratio:+ratio.toFixed(3),
    normalText:ratio>=4.5,largeText:ratio>=3}
}
function number(s,limit) {
  expect(/^[1-9]\d{0,6}$/.test(s)&&Number(s)<=limit)
  return Number(s)
}
// Each cut uses the cumulative timestamp, so individual rounding errors do not drift.
function timing([rate,target,...parts]) {
  const fps=number(rate,120), seconds=number(target,14400)
  expect(parts.length>=1&&parts.length<=16)
  let ms=0,last=0
  const frames=parts.map(p=>{
    expect(/^[1-9]\d{0,4}$|^0$/.test(p.split('.')[0])&&/^\d+(?:\.\d{1,3})?$/.test(p))
    const [whole,fraction='']=p.split('.')
    ms+=Number(whole)*1000+Number(fraction.padEnd(3,'0'))
    const end=Math.round(ms*fps/1000)
    expect(end>last&&ms<=14400000)
    const length=end-last
    last=end
    return length
  })
  return {fps,frames,totalFrames:last,targetFrames:seconds*fps,deltaFrames:last-seconds*fps,
    durationMs:ms,exact:ms===seconds*1000,sampleFrames:[...new Set([0,Math.floor(last/2),last-1])]}
}
const levels={
  same:['reuse','Nur bei identischem Stand und gültigem Testbeleg wiederverwenden.'],
  changed:['focused','Geänderte Einheiten und direkte Tests prüfen.'],
  unresolved:['dependent','Abhängige Einheiten und betroffene Verträge prüfen.'],
  global:['full','Gesamtsicht nur bei offener systemweiter Frage innerhalb der Freigaben.'],
  blocked:['stop','Keine Ausführung bei fehlendem Zugriff oder unklaren Kosten.']
}
export function lab(query) {
  expect(typeof query==='string'&&query.length<=96&&/^[a-zA-Z0-9 .-]+$/.test(query))
  const [name,...a]=query.toLowerCase().split(' ')
  if(name==='list'&&!a.length)return {methods:Object.keys(cards),checks:['scope','palette','contrast','timing']}
  if(name==='scope'&&a.length===1&&Object.hasOwn(levels,a[0])){
    const [depth,check]=levels[a[0]]
    return {depth,check,externalActions:[]}
  }
  if(name==='timing')return timing(a)
  if(name==='contrast'&&a.length===2)return pair(...a)
  if(name==='palette'&&a.length===1&&Object.hasOwn(palettes,a[0])){
    const [p,t,c,x,b,y]=palettes[a[0]]
    return {domain:a[0],primary:pair(p,t),accent:pair(c,x),surface:pair(b,y),source:'UI UX Pro Max'}
  }
  expect(!a.length&&Object.hasOwn(cards,name))
  const [method,source]=cards[name]
  return {key:name,method,source,mode:'reference',execute:false}
}
// Existing briefs only carry a short key. No source download or implicit execution.
export function labKey(scope,needs) {
  if(scope==='quick')return
  const routes={architecture:'explain',handoff:'onboard',review:'diff',incident:'diff',
    video:'film',motion:'film',react:'remotion',render:'studio',components:'studio',
    web:'tokens',mobile:'tokens',assets:'brand',system:'tokens',boundaries:'compose',browser:'react'}
  for(const n of needs){
    if(n==='motion'&&needs.includes('react'))continue
    if(Object.hasOwn(routes,n))return routes[n]
  }
  return ({audit:'diff',resume:'diff',design:'tokens'})[scope]
}
