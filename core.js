export const sample={
 name:'Harbor Library renovation',
 brief:['Deliver 24 reading desks by June 15.','Provide a 36 month warranty on furniture.','Use recycled oak for the reading desks.','Include a staff training session.','Supply four adjustable lamps per room.','Attach a maintenance schedule.'],
 offer:['We will deliver 24 reading desks by June 15.','Our furniture includes a 12 month warranty.','All reading desks use recycled oak.','We include a staff training session.','We will supply four adjustable lamps per room.']
}
export const words=s=>new Set((s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>!('a an our for we will to on the with and in of all by is are to as must shall provide include'.split(' ').includes(w))))
const nums=s=>s.match(/\d+(?:[.,]\d+)?/g)||[]
export function guard(a,b,status){
 if(!b)return 'missing'
 if(status==='conflict')return status
 if(/\b(not|no|never|excluding|without|except|cannot|excluded)\b/i.test(a+' '+b))return 'check'
 if(nums(a).some(n=>!nums(b).includes(n)))return nums(b).length?'conflict':'check'
 return status==='match'?'match':'check'
}
export function compare({brief,offer}){
 return brief.map((a,i)=>{
  const terms=words(a)
  let best=-1,f=0
  offer.forEach((b,j)=>{
   const t=words(b),both=[...terms].filter(x=>t.has(x)).length
   const sim=2*both/(t.size+terms.size||1)
   if(sim>f){f=sim;best=j}
  })
  const line=f>=.32?best:-1,b=offer[line]
  const status=guard(a,b,f>=.78?'match':'check')
  return {i,line,status,why:({match:'The wording and required numbers align. Verify the context before signing off.',missing:'No sufficiently similar line found. Add a response or check for a paraphrase.',conflict:'At least one required number differs or is absent. Check units and scope.',check:'Some wording differs. Check qualifications, omissions and negations.'})[status]}
 })
}
export function validate(data){
 if(!data||!['brief','offer'].every(k=>Array.isArray(data[k])&&data[k].length>0&&data[k].length<=30&&data[k].every(x=>typeof x==='string'&&x.trim()&&x.length<=500)))throw Error('Use 1–30 nonempty lines of up to 500 characters per side.')
}
export function verify(data,rows){
 if(!Array.isArray(rows)||rows.length!==data.brief.length)throw Error('Incomplete review')
 return data.brief.map((a,i)=>{
  const r=rows.find(x=>x?.requirement===i+1)
  if(!r||!Number.isInteger(r.evidence)||r.evidence<0||r.evidence>data.offer.length||!['match','check','conflict','missing'].includes(r.status)||typeof r.reason!=='string'||!r.reason.trim()||(r.status==='missing')!==(r.evidence===0))throw Error('Invalid evidence reference')
  const line=r.evidence-1,status=guard(a,data.offer[line],r.status)
  return {i,line,status,why:status===r.status?r.reason.slice(0,420):'A deterministic quantity or negation check overrode the model. Inspect both lines.'}
 })
}
