import assert from 'node:assert/strict'
import {sample,compare,verify,validate,guard} from './core.js'
import {analyze} from './api/review.js'
assert.deepEqual(compare(sample).map(x=>x.status),['match','conflict','match','match','match','missing'])
const d={brief:['Supply 12 chairs'],offer:['Supply 8 chairs']}
const row={requirement:1,evidence:1,status:'match',reason:'test'}
assert.equal(verify(d,[row])[0].status,'conflict')
assert.equal(guard('Provide seats','No seats','match'),'check')
for(const bad of [[],[row,row],[{...row,evidence:4}],[{...row,status:'missing'}],[{...row,status:'invented'}],[{...row,requirement:2}]])assert.throws(()=>verify(d,bad))
assert.throws(()=>validate({brief:Array(31).fill('a'),offer:['b']}))
await assert.rejects(analyze(d,''))
const r=await analyze(d,'unit-only',async(url,options)=>{
 assert.equal(url,'https://api.tokenfactory.nebius.com/v1/chat/completions')
 assert.equal(options.headers.Authorization,'Bearer unit-only')
 return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({rows:[row]})}}]})}
})
assert.equal(r.rows[0].status,'conflict')
console.log('Local comparison, evidence validation and mock provider contract passed')
