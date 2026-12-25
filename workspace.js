import {sample,compare,validate} from './core.js'
const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const label={conflict:'Conflict',missing:'Missing',match:'Aligned',check:'Check'}
const number=n=>String(n+1).padStart(2,'0')
const tag=s=>'<span class="pill '+s+'">'+label[s]+'</span>'
let data=sample,results,selected,checked,filter,mode
$('fold').innerHTML=Array.from({length:29},(_,i)=>'<path d="M'+(6+i*4)+' 136 L'+(105+i*4)+' 11 L'+(171+i*4)+' 122 L'+(226+i*4)+' 45" fill="none" stroke="'+(i<13?'#184739':'#ee6936')+'" stroke-width="1.7"/>').join('')
function init(items,source){
 results=items;mode=source;checked=new Set();filter=false
 selected=results.find(r=>r.status!=='match')?.i??0;render()
}
function local(){init(compare(data),'Local · word and number checks')}
const printable=document.createElement('section');printable.id='printed';printable.hidden=true;document.querySelector('main').append(printable)
function report(r){
 return [number(r.i)+' / '+label[r.status]+(checked.has(r.i)?' / Reviewed':''),data.brief[r.i],'Proposal '+(r.line<0?'— no linked line':number(r.line)+' — '+data.offer[r.line]),r.why]
}
function render(){
 $('name').textContent=data.name
 $('kind').textContent=(data===sample?'Sample review':'Document review')+'  /  '+(mode.startsWith('Local')?'Local checks':'Nebius Token Factory')
 $('mode').textContent=mode
 const open=results.filter(r=>!checked.has(r.i)),visible=filter?open:results
 $('stats').innerHTML=[[results.length,'Total'],[results.filter(r=>r.status!=='match').length,'Flagged'],[checked.size+'/'+results.length,'Reviewed']].map(([n,s])=>'<div><b>'+n+'</b>'+s+'</div>').join('')
 $('filter').textContent=filter?'Show all':'Open only'
 $('rows').innerHTML=visible.map(r=>'<button class="row" aria-pressed="'+(selected===r.i)+'" data-row="'+r.i+'"><i>'+(checked.has(r.i)?'✓':number(r.i))+'</i><span>'+esc(data.brief[r.i])+'</span>'+tag(r.status)+'</button>').join('')||'<p class="empty">All lines reviewed. Export your report.</p>'
 printable.innerHTML=results.map(r=>'<div class="printrow">'+report(r).map(esc).join('<br>')+'</div>').join('')
 const r=results[selected],q=s=>esc(s).replace(/\d+(?:[.,]\d+)?/g,x=>'<mark>'+x+'</mark>')
 $('detail').innerHTML='<div class="line"><h2>Evidence '+number(selected)+'</h2>'+tag(r.status)+'</div><hr><small>Brief &nbsp; / &nbsp; '+number(selected)+'</small><blockquote>'+q(data.brief[selected])+'</blockquote><small>Proposal &nbsp; / &nbsp; '+(r.line<0?'No reference':number(r.line))+'</small><blockquote>'+(r.line<0?'No supporting line identified.':q(data.offer[r.line]))+'</blockquote><div class="note"><strong>Review note</strong><p>'+esc(r.why)+'</p></div><div class="line"><button id="fix">Edit response</button><button class="ink" id="done">'+(checked.has(selected)?'Undo review':open.length>1?'Review & next →':'Mark reviewed ✓')+'</button></div>'
 $('fix').onclick=()=>edit(true)
 $('done').onclick=()=>{if(checked.has(selected))checked.delete(selected);else{checked.add(selected);const next=open.find(x=>x.i>selected)||open.find(x=>x.i!==selected);if(next)selected=next.i}render()}
}
$('rows').onclick=e=>{const row=e.target.closest('[data-row]');if(row){selected=+row.dataset.row;render();if(innerWidth<=900)$('detail').scrollIntoView({behavior:'smooth',block:'start'})}}
$('filter').onclick=()=>{filter=!filter;if(filter&&checked.has(selected))selected=results.find(r=>!checked.has(r.i))?.i??selected;render()}
$('demo').onclick=()=>{if(data===sample||confirm('Replace this review with the sample?')){data=sample;local()}}
function edit(focus){
 $('project').value=data.name;$('error').textContent=''
 for(const k of ['brief','offer'])$(k).value=data[k].join('\n')
 $('editor').showModal()
 if(focus){
  const t=$('offer'),idx=results[selected].line;t.focus()
  if(idx<0){t.value+='\n';t.setSelectionRange(t.value.length,t.value.length)}
  else{const at=data.offer.slice(0,idx).reduce((v,s)=>v+s.length+1,0);t.setSelectionRange(at,at+data.offer[idx].length)}
 }
}
$('edit').onclick=()=>edit(false)
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('source').onsubmit=e=>{
 e.preventDefault();const read=id=>$(id).value.split('\n').map(s=>s.trim()).filter(Boolean)
 const next={name:$('project').value.trim()||'Untitled review',brief:read('brief'),offer:read('offer')}
 try{validate(next);data=next;local();$('editor').close()}catch(err){$('error').textContent=err.message}
}
$('export').onclick=()=>{
 const body=[data.name,mode,...results.map(r=>report(r).join('\n'))].join('\n\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/plain'}));a.download='tracefold-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('ai').onclick=async()=>{
 $('review').showModal();$('info').textContent='Checking connection…';$('send').hidden=true
 const ready=await fetch('/api/review').then(r=>r.json()).then(j=>j.ready).catch(()=>false)
 $('send').hidden=!ready
 $('info').textContent=ready?'Both documents will go to Nebius Token Factory for semantic review. Only use text you are allowed to share. A new review clears prior marks.':'This instance has no Nebius credentials configured. Local checks are available without sending your documents anywhere. Run the server with NEBIUS_API_KEY and REVIEW_PASS to enable model review.'
}
$('send').onsubmit=async e=>{
 e.preventDefault();$('submitAI').disabled=true;$('info').textContent='Comparing clauses and checking citations…'
 const input=data
 try{
 const res=await fetch('/api/review',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+$('pass').value},body:JSON.stringify({brief:data.brief,offer:data.offer})})
 const j=await res.json();if(!res.ok)throw Error(j.error)
 if(data===input&&$('review').open){init(j.rows,'Nebius · '+j.model);$('review').close()}
 }catch(e){$('info').textContent=e.message}finally{$('pass').value='';$('submitAI').disabled=false}
}
local()
