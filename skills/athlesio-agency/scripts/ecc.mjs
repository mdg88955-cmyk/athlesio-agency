// One method, one review perspective, one check. No file I/O or agent dispatch.
const byDomain = {
  ecommerce:['inventory-demand-planning','e2e-runner','Warenkorb erneut senden, Bestand nur einmal abbuchen.'],
  websites:['frontend-a11y','a11y-architect','Hauptaktion per Tastatur bei schmaler Ansicht abschließen.'],
  apps:['contract-first','architect','Offline abbrechen, neu starten und Zustand vergleichen.'],
  games:['motion-patterns','performance-optimizer','Neustart und Eingabefolge mit gleichem Startwert vergleichen.'],
  saas:['api-design','database-reviewer','Zugriff zweier getrennter Testkonten prüfen.']
}
const byScope = {
  validate:['market-research','planner','Eine Gegenhypothese anhand einer Primärquelle prüfen.'],
  design:['design-system','a11y-architect','Fokus, Fehlerzustand und reduzierte Bewegung prüfen.'],
  growth:['marketing-campaign','marketing-agent','Eine Änderung mit messbarer Abbruchregel vergleichen.'],
  audit:['verification-loop','code-reviewer','Fehler reproduzieren und kleinsten Gegentest wiederholen.'],
  launch:['delivery-gate','pr-test-analyzer','Abnahme und Rückweg vor der Freigabe prüfen.'],
  resume:['context-and-decisions','planner','Letzten Beleg mit den Änderungen abgleichen.'],
  auto:['search-first','planner','Vorhandene Lösung prüfen, dann kleinste Lücke schließen.']
}
const methods = {
  tdd:['tdd-workflow','tdd-guide','Fehlerfall zuerst, dann Korrektur und Regressionstest.'],
  incident:['error-handling','silent-failure-hunter','Fehlersignal und Wiederherstellung getrennt testen.'],
  review:byScope.audit, marketing:byScope.growth,
  seo:['seo','seo-specialist','Indexierbarkeit und primäre Suchabsicht abgleichen.'],
  react:['remotion-video-creation','react-reviewer','Start, Schnitt und letzten Frame im Export prüfen.'],
  mobile:['make-interfaces-feel-better','a11y-architect','Touch-Ziele, Abbruch und Wiederaufnahme prüfen.'],
  ios:['swiftui-patterns','swift-reviewer','Große Schrift, Fokus und Navigation prüfen.'],
  browser:['browser-qa','e2e-runner','Kernablauf und einen Abbruch mit Testdaten ausführen.'],
  efficiency:['context-budget','harness-optimizer','Kontext nur bei einer belegten Lücke erweitern.'],
  web:byDomain.websites, architecture:['architecture-decision-records','architect','Annahme und Gegenbeispiel dokumentieren.'],
  video:['video-editing','performance-optimizer','Dauer und Synchronität an drei Zeitpunkten prüfen.'],
  design:byScope.design, gamefeel:byDomain.games,
  handoff:byScope.resume, interview:byScope.validate,
  domain:['product-capability','planner','Eine fachliche Regel mit zwei Beispielen prüfen.']
}
export function eccPlan(domain,scope,needs=[]){
  if(scope==='quick'&&!needs.length)return {}
  const need=needs.find(n=>Object.hasOwn(methods,n))
  const critical=['audit','launch','resume'].includes(scope)
  const [skill,role,check]=critical?byScope[scope]:
    methods[need]??byScope[scope]??byDomain[domain]??byScope.auto
  return {ecc:{skill,role,check}}
}
