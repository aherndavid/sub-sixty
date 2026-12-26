// Share buttons. Phones open their own share menu; other browsers get a small box of links.
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-share]');if(!b)return;
  const url=new URL(b.dataset.url,location.origin+'/').href,title=b.dataset.title,text=b.dataset.text;
  if(navigator.share){try{await navigator.share({title,text,url});return}catch(err){if(err.name==='AbortError')return}}
  let d=document.getElementById('sharebox');
  if(!d){d=document.createElement('dialog');d.id='sharebox';d.setAttribute('aria-label','Share');document.body.append(d);d.addEventListener('click',x=>{if(x.target===d)d.close()})}
  const u=encodeURIComponent(url),t=encodeURIComponent(text);
  d.innerHTML='<h2>Share</h2><p></p><div><a href="https://wa.me/?text='+t+'%20'+u+'">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u='+u+'">Facebook</a><a href="https://x.com/intent/post?text='+t+'&url='+u+'">X</a><a href="mailto:?subject='+encodeURIComponent(title)+'&body='+t+'%0A'+u+'">Email</a><button type="button" class="copy">Copy link</button><button type="button" class="x">Close</button></div>';
  d.querySelector('p').textContent=text;
  d.querySelectorAll('a').forEach(a=>{if(!a.href.startsWith('mailto:')){a.target='_blank';a.rel='noopener'}});
  d.querySelector('.x').onclick=()=>d.close();
  d.querySelector('.copy').onclick=async x=>{try{await navigator.clipboard.writeText(url);x.target.textContent='Copied'}catch{x.target.textContent=url}};
  d.showModal();
});
