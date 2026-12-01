/* ATN phone menu: adds a menu button to the header and opens the page links as a dropdown (≤1000px). */
(function(){
  var header=document.getElementById('header'); if(!header) return;
  var nav=header.querySelector('nav.main'), cta=header.querySelector('.nav-cta'); if(!nav||!cta) return;
  nav.id=nav.id||'site-menu';
  var btn=document.createElement('button');
  btn.type='button'; btn.className='menu-btn'; btn.setAttribute('aria-controls',nav.id);
  btn.innerHTML='<svg class="i-open" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg><svg class="i-close" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  cta.appendChild(btn);
  function set(open){
    header.classList.toggle('menu-open',open);
    btn.setAttribute('aria-expanded',String(open));
    btn.setAttribute('aria-label',open?'Close menu':'Open menu');
  }
  set(false);
  btn.addEventListener('click',function(){ set(!header.classList.contains('menu-open')); });
  nav.addEventListener('click',function(e){ if(e.target.closest('a')) set(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&header.classList.contains('menu-open')){ set(false); btn.focus(); } });
  document.addEventListener('click',function(e){ if(header.classList.contains('menu-open')&&!header.contains(e.target)) set(false); });
  window.addEventListener('resize',function(){ if(window.innerWidth>1000) set(false); });
})();
