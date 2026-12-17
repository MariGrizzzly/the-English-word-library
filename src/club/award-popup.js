/* Shared award presentation and acknowledgement, independent of reward rules. */
(function(){
 const memory=new Map(),inflight=new Set(),synced=new Set(),lastAttempt=new Map(),cooldowns=new Map();
 let active=null;
 const storageKey=k=>'wl-award-seen-v1-'+k;
 function seen(k){try{return localStorage.getItem(storageKey(k))||memory.get(k)||null}catch{return memory.get(k)||null}}
 function remember(k,at=new Date().toISOString()){const value=seen(k)||at;memory.set(k,value);try{localStorage.setItem(storageKey(k),value)}catch{}return value}
 function sync(k,save){const at=seen(k);if(!at||inflight.has(k)||synced.has(k)||Date.now()-(lastAttempt.get(k)||0)<10000)return;
  inflight.add(k);lastAttempt.set(k,Date.now());
  Promise.resolve().then(()=>save(at)).then(()=>synced.add(k)).catch(e=>console.warn('Award acknowledgement pending',e)).finally(()=>inflight.delete(k));
 }
 function cooldown(){const u=cloudUser?.id;if(!u)return 0;let stored=0;try{stored=Number(localStorage.getItem('wl-award-popup-after-'+u))||0}catch{}return Math.max(stored,cooldowns.get(u)||0)}
 function postpone(u){if(!u)return;const at=Date.now()+180000;cooldowns.set(u,at);try{localStorage.setItem('wl-award-popup-after-'+u,String(at))}catch{}}
 function canOpen(manual=false){if(active&&!active.valid())active.close(true);return !active&&!document.querySelector('.cj-award-dialog')&&(manual||Date.now()>=cooldown())}
 function open({kind,html,className='',alreadySeen=false,manual=false,ack,onClose,valid}){
  if(!canOpen(manual))return false;
  const owner=cloudUser?.id,previous=document.activeElement,overflow=document.body.style.overflow;
  const overlay=document.createElement('div');overlay.className='cj-award-overlay';
  const d=document.createElement('section');d.className='cj-award-dialog '+className;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Награда');d.innerHTML=html;
  const background=[...document.body.children].filter(el=>!['SCRIPT','STYLE','LINK'].includes(el.tagName)).map(el=>[el,el.inert]);background.forEach(([el])=>{el.inert=true});document.body.style.overflow='hidden';
  overlay.append(d);
  const button=d.querySelector('.cj-award-claim'),cross=d.querySelector('.cj-award-close'),status=d.querySelector('.cj-award-status'),book=d.querySelector('.cj-award-book');
  if(book){const slot=document.createElement('span');slot.className='cj-award-slot';book.before(slot);slot.append(book)}
  let acknowledged=alreadySeen,closed=false;
  function mark(){if(acknowledged||!valid())return;acknowledged=true;ack()}
  function settle(){d.classList.add('is-claimed');button.disabled=true;button.tabIndex=-1;button.setAttribute('aria-hidden','true');status.textContent='Книга на полке'}
  if(alreadySeen)settle();
  function close(discard=false){
   if(closed)return;closed=true;
   if(!discard&&valid()){mark();postpone(owner)}
   overlay.remove();background.forEach(([el,was])=>{if(el.isConnected)el.inert=was});document.body.style.overflow=overflow;
   if(active?.overlay===overlay)active=null;
   if(!discard&&valid())onClose?.();
   if(previous?.isConnected)previous.focus?.({preventScroll:true});
  }
  active={kind,overlay,close,valid};
  cross.onclick=()=>close();button.onclick=()=>{if(acknowledged||!valid())return;mark();settle();cross.focus({preventScroll:true})};
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();return}if(e.key!=='Tab')return;const controls=[...d.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),[tabindex="0"]')];if(!controls.length)return;const first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&(document.activeElement===first||!controls.includes(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!controls.includes(document.activeElement))){e.preventDefault();first.focus()}});
  document.body.append(overlay);d.querySelector('h2')?.focus({preventScroll:true});return true;
 }
 window.libraryAwardPopup={seen,remember,sync,canOpen,open,discard:kind=>{if(active?.kind===kind)active.close(true)}};
})();
