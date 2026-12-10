/* ATN website stats — one anonymous row per page view, shown in the Command Center ("Website Stats").
   What is sent: the page path, the site the visitor came from (host name only), phone / tablet / desktop,
   and two yes/no flags (first page of this visit, first visit from this browser).
   No IP address, no cookie, no name, nothing that identifies a person.
   Only counts on the real site (not the preview), skips bots, and skips browsers that have
   signed in to the Command Center so the team's own visits don't inflate the numbers. */
(function(){
  'use strict';
  var SB='https://raolhzzsbzvevwpjvvcp.supabase.co';
  var KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJhb2xoenpzYnp2ZXZ3cGp2dmNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY3NTE0NDIsImV4cCI6MjEwMjMyNzQ0Mn0.anZHWJjvaxSHyeFb7vhu-y4SCtOVak0jhZrXiNma7WM';
  try{
    var host=location.hostname.replace(/^www\./,'');
    if(host!=='atnmissions.org') return;
    if(navigator.webdriver) return;
    if(/bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|facebookexternalhit|whatsapp|curl|wget/i.test(navigator.userAgent||'')) return;
    if(!window.fetch) return;

    var LS=null, SS=null;
    try{ LS=window.localStorage; LS.getItem('x'); }catch(e){ LS=null; }
    try{ SS=window.sessionStorage; SS.getItem('x'); }catch(e){ SS=null; }
    if(LS && LS.getItem('atn-team')) return;

    function send(){
      var path=location.pathname.replace(/index\.html$/,'');
      if(path.charAt(path.length-1)!=='/' && path.indexOf('.')<0) path+='/';
      var story=/[?&]s=([^&#]+)/.exec(location.search);
      if(story && /^\/stories\/$/.test(path)){ try{ path+='?s='+decodeURIComponent(story[1]).toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,90); }catch(e){} }
      path=path.slice(0,200)||'/';

      var visit=true, fresh=true;
      if(SS){ visit=!SS.getItem('atn-visit'); try{ SS.setItem('atn-visit','1'); }catch(e){} }
      if(LS){ fresh=!LS.getItem('atn-seen'); try{ LS.setItem('atn-seen','1'); }catch(e){} }
      else fresh=false;
      if(!visit) fresh=false;

      var ref=null;
      if(visit && document.referrer){
        try{
          var h=new URL(document.referrer).hostname.replace(/^www\./,'').toLowerCase();
          if(h && h!==host) ref=h.slice(0,100);
        }catch(e){}
      }

      var w=Math.min(window.innerWidth||9999, (screen&&screen.width)||9999);
      var touch=(navigator.maxTouchPoints||0)>0;
      var device=w<768?'phone':(touch && w<1200?'tablet':'desktop');

      fetch(SB+'/rest/v1/atn_page_views',{
        method:'POST', keepalive:true,
        headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',Prefer:'return=minimal'},
        body:JSON.stringify({path:path,ref:ref,device:device,visit:visit,new_visitor:fresh})
      }).catch(function(){});
    }
    // a page that was only pre-loaded in the background is not a view yet
    if(document.visibilityState==='prerender'||document.prerendering){
      document.addEventListener('prerenderingchange',send,{once:true});
    } else send();
  }catch(e){}
})();
