'use strict'
// Hours and margin use hundredths. All money values are cents.
function calculate(values) {
  function fixed(key,max,allowZero=true) {
    const raw=String(values[key]).trim().replace(',','.')
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(raw)) throw Error(key)
    const [whole,fraction='']=raw.split('.')
    const n=Number(whole)*100+Number(fraction.padEnd(2,'0'))
    if(n>max || (!allowZero && !n)) throw Error(key)
    return n
  }
  const hours=fixed('hours',100000,false)
  const rate=fixed('rate',1000000,false)
  const variable=fixed('variable',100000000)
  const fixedCosts=fixed('fixedCosts',100000000)
  const count=fixed('count',100000,false)/100
  if(!Number.isInteger(count)) throw Error('count')
  const margin=fixed('margin',9900)
  const labor=Math.ceil(hours*rate/100)
  const overhead=Math.ceil(fixedCosts/count)
  const total=labor+variable+overhead
  const price=Math.ceil(total*10000/(10000-margin))
  const contribution=price-labor-variable
  const profit=price-total
  const breakEven=fixedCosts===0 ? 0 : contribution>0 ? Math.ceil(fixedCosts/contribution) : null
  const scenarios=[80,100,120].map(pct=>{
    const time=Math.max(1,Math.round(hours*pct/100))
    const result=price-variable-overhead-Math.ceil(time*rate/100)
    return {pct,hours:time/100,profit:result,margin:result/price}
  })
  return {price,profit,contribution,breakEven,scenarios,labor,variable,overhead,total}
}
if(typeof module!=='undefined') module.exports=calculate
