'use strict'
const el=id=>document.getElementById(id)
const ids=['name','hours','rate','variable','fixedCosts','count','margin']
const messages={
  name:'Bitte gib eine Leistung oder ein Projekt an.',
  hours:'Arbeitszeit zwischen 0,01 und 1.000 Stunden eingeben.',
  rate:'Stundensatz zwischen 0,01 und 10.000 Euro eingeben.',
  variable:'Variable Kosten zwischen 0 und 1.000.000 Euro eingeben.',
  fixedCosts:'Fixkosten zwischen 0 und 1.000.000 Euro eingeben.',
  count:'Bitte 1 bis 1.000 ganze Projekte eingeben.',
  margin:'Die Marge muss zwischen 0 und 99 % liegen.'
}
const fmt=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'})
const money=c=>fmt.format(c/100)
const values=()=>Object.fromEntries(ids.map(k=>[k,el(k).value.trim()]))
const prefix='kalkblatt.v1.'
let timer
function notice(s){
  el('status').textContent=s
  clearTimeout(timer)
  timer=setTimeout(()=>el('status').textContent='',4700)
}
function drafts(){
  return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).sort().map(k=>{
    try {
      const row=JSON.parse(localStorage.getItem(k))
      if(!ids.every(id=>typeof row[id]==='string' && row[id].length<=70) || !row.name.trim()) return null
      calculate(row)
      return row
    } catch {return null}
  }).filter(Boolean)
}
function refresh(){
  try {el('amount').textContent=drafts().length}
  catch {el('amount').textContent='–'}
}
function render(){
  const v=values()
  let result
  el('error').textContent=''
  el('cases').replaceChildren()
  for(const id of ids) el(id).removeAttribute('aria-invalid')
  try {
    if(!v.name) throw Error('name')
    result=calculate(v)
  } catch(e) {
    el(e.message).setAttribute('aria-invalid','true')
    el('error').textContent=messages[e.message]+(['name','count'].includes(e.message)?'':' Maximal zwei Nachkommastellen.')
  }
  for(const id of ['preview','save']) el(id).disabled=!result
  for(const id of ['price','labor','extra','overhead','profit','contribution']){
    el(id).textContent=result ? money(result[id==='extra'?'variable':id]) : '–'
  }
  el('price').classList.toggle('long',el('price').textContent.length>11)
  el('be').textContent=result ? result.breakEven+' '+(result.breakEven===1?'Projekt':'Projekte')+'/Monat':'–'
  document.querySelectorAll('.strip i').forEach((item,i)=>{
    const part=result?.[['labor','variable','overhead','profit'][i]]
    item.style.display=part?'block':'none'
    item.style.flexGrow=part||0
  })
  if(!result) return
  const max=Math.max(1,...result.scenarios.map(s=>Math.abs(s.profit)))
  for(const s of result.scenarios) {
    const row=document.createElement('div')
    row.className='case'+(s.profit<0?' loss':'')
    const pieces=[{80:'−20 % Zeit',100:'Wie geplant',120:'+20 % Zeit'}[s.pct],
      s.hours.toLocaleString('de-DE')+' Std.',null,money(s.profit)+' Ergebnis',
      (s.margin*100).toLocaleString('de-DE',{maximumFractionDigits:1})+' % Marge']
    for(const [i,t] of pieces.entries()){
      const cell=document.createElement(i===0?'strong':'span')
      if(t!==null)cell.textContent=t
      else{
        cell.className='track'
        const bar=document.createElement('i')
        bar.style.width=Math.abs(s.profit)/max*100+'%'
        cell.append(bar)
      }
      row.append(cell)
    }
    el('cases').append(row)
  }
  return result
}
el('inputs').addEventListener('input',render)
el('inputs').addEventListener('submit',e=>e.preventDefault())
el('reset').onclick=()=>{el('inputs').reset();render();notice('Beispiel geladen. Gespeicherte Entwürfe bleiben erhalten.')}
el('save').onclick=()=>{
  if(!render()) return
  try{
    const raw=JSON.stringify(values())
    let a=2166136261,b=777
    for(let i=0;i<raw.length;i++){
      a=Math.imul(a^raw.charCodeAt(i),16777619)
      b=Math.imul(b^raw.charCodeAt(i),31)
    }
    const key=prefix+(a>>>0).toString(16)+'-'+(b>>>0).toString(16)
    const previous=localStorage.getItem(key)
    if(previous===raw) return notice('Dieser Entwurf ist bereits gespeichert.')
    if(previous!==null) throw Error('collision')
    localStorage.setItem(key,raw)
    refresh()
    notice('Entwurf lokal gespeichert.')
  }catch{notice('Speichern fehlgeschlagen. Prüfe den lokalen Browserspeicher.')}
}
el('open').onclick=()=>{
  const list=el('list')
  list.replaceChildren()
  try{
    const all=drafts()
    if(!all.length)list.textContent='Noch keine Entwürfe vorhanden.'
    for(const row of all){
      const button=document.createElement('button')
      button.textContent=row.name+' · '+money(calculate(row).price)+' · '+row.hours+' Std. · '+row.margin+' %'
      button.onclick=()=>{
        for(const id of ids) el(id).value=row[id]
        el('drafts').close()
        render()
        el('name').focus()
      }
      list.append(button)
    }
  } catch {list.textContent='Browserspeicher ist nicht verfügbar.'}
  el('drafts').showModal()
}
el('preview').onclick=()=>{
  const result=render()
  if(!result)return
  el('sum').textContent=money(result.price)
  el('title').textContent=values().name
  el('date').textContent=new Date().toLocaleDateString('de-DE')
  el('quote').showModal()
}
el('print').onclick=()=>window.print()
refresh()
render()
