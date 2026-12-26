(()=>{'use strict';
const URL_='https://ucnqhcxsomfelpgmruhb.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVjbnFoY3hzb21mZWxwZ21ydWhiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4OTY0MjEsImV4cCI6MjEwMDQ3MjQyMX0.GLjovp90NfWhl9tHgqF4B1nc4xAekLbOBGudrU9OIK0',STORE='sub60-admin',VERSION='2.2.0';
const $=i=>document.getElementById(i),show=(i,on)=>{$(i).hidden=!on};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=null,rows=[],email='';
try{S=JSON.parse(localStorage.getItem(STORE))}catch(e){}
const keep=s=>{S=s;try{s?localStorage.setItem(STORE,JSON.stringify(s)):localStorage.removeItem(STORE)}catch(e){}};
async function call(path,o={},token){
  let r;try{r=await fetch(URL_+path,{method:o.method||'GET',headers:{apikey:KEY,Authorization:'Bearer '+(token||KEY),'Content-Type':'application/json',...(o.headers||{})},body:o.body&&JSON.stringify(o.body)})}
  catch(e){throw{status:0}}
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok)throw{status:r.status,code:j&&(j.code||j.error_code),message:j&&(j.message||j.msg)};return j}
const session=j=>({a:j.access_token,r:j.refresh_token,e:Date.now()+(j.expires_in-60)*1000,m:j.user&&j.user.email});
async function token(){if(!S)throw{status:401};
  if(Date.now()>S.e){try{keep(session(await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:S.r}})))}catch(e){if(e.status)keep(null);throw e.status?{status:401}:e}}
  return S.a}
const db=async(q,o)=>call('/rest/v1/'+q,o,await token());
const why=e=>e.status===0?"Can't connect. Check your internet and try again.":e.status===429?'Too many tries. Wait a few minutes, then try again.':null;
function view(v){for(const x of['signin','code','journal','noentry'])show(x,x===v)}
function say(i,t){$(i).textContent=t||''}
$('signin').addEventListener('submit',async e=>{e.preventDefault();email=$('email').value.trim();say('m1','Sending...');$('b1').disabled=true;
  try{await call('/auth/v1/otp',{method:'POST',body:{email,create_user:false}});say('m1');view('code');$('sent').textContent=email;$('otp').focus()}
  catch(x){say('m1',why(x)||"That email can't sign in here.")}$('b1').disabled=false});
$('code').addEventListener('submit',async e=>{e.preventDefault();say('m2','Checking...');$('b2').disabled=true;
  try{keep(session(await call('/auth/v1/verify',{method:'POST',body:{type:'email',email,token:$('otp').value.trim()}})));say('m2');$('otp').value='';await load()}
  catch(x){say('m2',why(x)||'That code is wrong or has run out.')}$('b2').disabled=false});
$('again').onclick=()=>{say('m2');view('signin')};
for(const b of document.querySelectorAll('.out'))b.onclick=async()=>{const s=S;keep(null);rows=[];$('list').innerHTML='';view('signin');if(s)try{await call('/auth/v1/logout?scope=local',{method:'POST'},s.a)}catch(e){}};
const day=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Europe/London'});
async function load(){
  try{const ok=await db('rpc/sptd_is_admin',{method:'POST',body:{}});if(ok!==true){view('noentry');return}
    view('journal');if(!$('d').value)$('d').value=today();if(!$('v').value)$('v').value=VERSION;
    rows=await db('sub60_changelog?select=id,version,released_on,area,summary,live&order=released_on.desc,id.desc&limit=1000');draw()}
  catch(x){if(x.status===401){keep(null);view('signin');return}
    view('journal');$('list').innerHTML='';say('count',why(x)||(x.status===404?"The journal isn't set up yet. Run sub60-journal-setup.sql in Supabase first.":"The journal didn't load. Try again in a minute."))}}
const cmp=(a,b)=>b.released_on.localeCompare(a.released_on)||b.version.localeCompare(a.version,'en',{numeric:true})||a.id-b.id;
function draw(){const w=$('q').value.toLowerCase().split(/\s+/).filter(Boolean);
  const hit=rows.slice().sort(cmp).filter(r=>{const t=(r.version+' '+day(r.released_on)+' '+r.area+' '+r.summary).toLowerCase();return w.every(x=>t.includes(x))});
  say('count',hit.length===rows.length?rows.length+(rows.length===1?' change':' changes')+' so far, newest first':hit.length+' of '+rows.length+' changes');
  let h='',last='';for(const r of hit){const k=r.released_on+r.version;if(k!==last){if(last)h+='</ul>';last=k;
      h+=`<h3>v${esc(r.version)}</h3><p class="when">${day(r.released_on)}${hit.some(x=>x.version===r.version&&x.live)?', went live':''}</p><ul>`}
    h+=`<li><b>${esc(r.area)}</b> ${esc(r.summary)} <button type="button" data-del="${r.id}" aria-label="Delete: ${esc(r.summary)}">Delete</button></li>`}
  $('list').innerHTML=hit.length?h+'</ul>':'<p>Nothing matches.</p>'}
$('q').addEventListener('input',draw);
$('list').addEventListener('click',async e=>{const b=e.target.closest('[data-del]');if(!b||!confirm('Delete this line from the journal?'))return;
  try{await db('sub60_changelog?id=eq.'+(+b.dataset.del),{method:'DELETE'});rows=rows.filter(r=>r.id!==+b.dataset.del);draw()}catch(x){say('count',why(x)||"That didn't delete. Try again.")}});
$('add').addEventListener('submit',async e=>{e.preventDefault();say('m3','Saving...');$('b3').disabled=true;
  const row={version:$('v').value.trim().replace(/^v(?=\d)/i,''),released_on:$('d').value,area:$('a').value.trim(),summary:$('s').value.trim(),live:$('l').checked};
  try{rows=rows.concat(await db('sub60_changelog?select=id,version,released_on,area,summary,live',{method:'POST',headers:{Prefer:'return=representation'},body:row}));$('s').value='';say('m3','Added.');draw()}
  catch(x){say('m3',why(x)||(x.status===409?"That's already in the journal.":"That didn't save. Try again."))}$('b3').disabled=false});
S?load():view('signin');
})();
