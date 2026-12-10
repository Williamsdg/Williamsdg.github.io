/* ============ ATN Mission Command Center ============ */
(function(){
'use strict';
var API='https://raolhzzsbzvevwpjvvcp.supabase.co/functions/v1/atn-cc';
var PASS_KEY='atn-cc-pass';
var pass='';

/* ---------- country -> map coordinates (auto-geocode, no network) ---------- */
var COUNTRY_LL={
  'afghanistan':[33.9,67.7],'albania':[41.2,20.2],'algeria':[28,1.7],'angola':[-11.2,17.9],'argentina':[-38.4,-63.6],
  'armenia':[40.1,45],'australia':[-25.3,133.8],'austria':[47.5,14.6],'azerbaijan':[40.1,47.6],'bangladesh':[23.7,90.4],
  'belarus':[53.7,27.9],'belgium':[50.5,4.5],'belize':[17.2,-88.5],'benin':[9.3,2.3],'bhutan':[27.5,90.4],'bolivia':[-16.5,-64],
  'bosnia':[43.9,17.7],'botswana':[-22.3,24.7],'brazil':[-14.2,-51.9],'bulgaria':[42.7,25.5],'burkina faso':[12.2,-1.6],
  'burundi':[-3.4,29.9],'cambodia':[12.6,105],'cameroon':[7.4,12.4],'canada':[56.1,-106.3],'chad':[15.5,18.7],'chile':[-35.7,-71.5],
  'china':[35.9,104.2],'colombia':[4.6,-74.3],'costa rica':[9.7,-83.8],'croatia':[45.1,15.2],'cuba':[21.5,-77.8],'cyprus':[35.1,33.4],
  'czech republic':[49.8,15.5],'democratic republic of the congo':[-4,21.8],'denmark':[56.3,9.5],'dominican republic':[18.7,-70.2],
  'ecuador':[-1.8,-78.2],'egypt':[26.8,30.8],'el salvador':[13.8,-88.9],'estonia':[58.6,25],'ethiopia':[9.1,40.5],'fiji':[-17.7,178],
  'finland':[61.9,25.7],'france':[46.2,2.2],'gabon':[-0.8,11.6],'georgia':[42.3,43.4],'germany':[51.2,10.5],'ghana':[7.9,-1],
  'greece':[39.1,21.8],'guatemala':[15.8,-90.2],'guinea':[9.9,-9.7],'haiti':[19,-72.3],'honduras':[15.2,-86.2],'hungary':[47.2,19.5],
  'iceland':[65,-19],'india':[20.6,79],'indonesia':[-0.8,113.9],'iran':[32.4,53.7],'iraq':[33.2,43.7],'ireland':[53.4,-8.2],
  'israel':[31,34.9],'italy':[41.9,12.6],'ivory coast':[7.5,-5.5],'jamaica':[18.1,-77.3],'japan':[36.2,138.3],'jordan':[30.6,36.2],
  'kazakhstan':[48,66.9],'kenya':[-0.02,37.9],'laos':[19.9,102.5],'latvia':[56.9,24.6],'lebanon':[33.9,35.9],'liberia':[6.4,-9.4],
  'lithuania':[55.2,23.9],'madagascar':[-18.8,46.9],'malawi':[-13.3,34.3],'malaysia':[4.2,101.9],'mali':[17.6,-4],'mexico':[23.6,-102.6],
  'moldova':[47.4,28.4],'mongolia':[46.9,103.8],'morocco':[31.8,-7.1],'mozambique':[-18.7,35.5],'myanmar':[21.9,95.9],'nepal':[28.4,84.1],
  'nepal & india':[27.7,85.3],'netherlands':[52.1,5.3],'new zealand':[-40.9,174.9],'nicaragua':[12.9,-85.2],'niger':[17.6,8.1],
  'nigeria':[9.1,8.7],'north korea':[40.3,127.5],'norway':[60.5,8.5],'pakistan':[30.4,69.3],'panama':[8.5,-80.8],
  'papua new guinea':[-6.3,143.9],'paraguay':[-23.4,-58.4],'peru':[-9.2,-75],'philippines':[12.9,121.8],'poland':[51.9,19.1],
  'portugal':[39.4,-8.2],'romania':[45.9,25],'russia':[61.5,105.3],'rwanda':[-1.9,29.9],'saudi arabia':[23.9,45.1],'senegal':[14.5,-14.5],
  'serbia':[44,21],'sierra leone':[8.5,-11.8],'singapore':[1.4,103.8],'slovakia':[48.7,19.7],'somalia':[5.2,46.2],'south africa':[-30.6,22.9],
  'south korea':[35.9,127.8],'south sudan':[7,30],'spain':[40.5,-3.7],'sri lanka':[7.9,80.8],'sudan':[12.9,30.2],'sweden':[60.1,18.6],
  'switzerland':[46.8,8.2],'syria':[34.8,39],'taiwan':[23.7,121],'tajikistan':[38.9,71.3],'tanzania':[-6.4,34.9],'thailand':[15.9,101],
  'togo':[8.6,0.8],'tunisia':[33.9,9.6],'turkey':[39,35.2],'uganda':[1.4,32.3],'ukraine':[48.4,31.2],'united arab emirates':[23.4,53.8],
  'united kingdom':[55.4,-3.4],'uk':[55.4,-3.4],'united states':[39.8,-98.6],'usa':[39.8,-98.6],'uruguay':[-32.5,-55.8],
  'uzbekistan':[41.4,64.6],'venezuela':[6.4,-66.6],'vietnam':[14.1,108.3],'yemen':[15.6,48.5],'zambia':[-13.1,27.8],'zimbabwe':[-19,29.2]
};
function geocodeCountry(name){
  if(!name) return null;
  var key=String(name).trim().toLowerCase();
  if(COUNTRY_LL[key]) return COUNTRY_LL[key];
  // try first part before "&"/"/"/"," (e.g. "Nepal & India" -> "nepal")
  var first=key.split(/[&/,]/)[0].trim();
  return COUNTRY_LL[first]||null;
}

/* ---------- tiny helpers ---------- */
var $=function(s,r){return (r||document).querySelector(s);};
var esc=function(s){return (s==null?'':String(s)).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
function api(body){
  return fetch(API,{method:'POST',headers:{'Content-Type':'application/json','x-atn-pass':pass},body:JSON.stringify(body||{})})
    .then(function(r){ if(r.status===401) throw new Error('unauthorized'); return r.json(); });
}
/* ---------- image upload (-> Supabase Storage through atn-cc) ---------- */
function upload(file,folder){
  var fd=new FormData(); fd.append('file',file,file.name||'photo.jpg'); fd.append('folder',folder||'stories');
  return fetch(API,{method:'POST',headers:{'x-atn-pass':pass},body:fd}).then(function(r){
    if(r.status===401) throw new Error('unauthorized');
    return r.json().then(function(j){ if(!r.ok||j.error) throw new Error(j.error||('Upload failed ('+r.status+')')); return j; });
  });
}
/* shrink big camera photos in the browser before upload (longest side 2000px, JPEG).
   iPhone / Mac HEIC photos are converted to JPEG first (heic2any, loaded only when needed). */
function isHeic(file){ return /^image\/hei[cf]/i.test(file.type||'') || /\.hei[cf]$/i.test(file.name||''); }
function loadScript(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=function(){ rej(new Error('Could not load '+src)); }; document.head.appendChild(s); }); }
function heicToJpeg(file){
  var ready=window.heic2any?Promise.resolve():loadScript('https://cdnjs.cloudflare.com/ajax/libs/heic2any/0.0.4/heic2any.min.js');
  return ready.then(function(){ return window.heic2any({blob:file,toType:'image/jpeg',quality:.9}); })
    .then(function(out){ var b=Array.isArray(out)?out[0]:out; return new File([b],String(file.name||'photo').replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}); });
}
function prepImage(file){
  var start=isHeic(file)?heicToJpeg(file).catch(function(){ return file; }):Promise.resolve(file);
  return start.then(function(f){ return new Promise(function(res){
    if(!/^image\/(jpeg|png|webp)$/.test(f.type)){ res(f); return; }
    var url=URL.createObjectURL(f); var im=new Image();
    im.onload=function(){
      URL.revokeObjectURL(url);
      var MAX=2000, w=im.naturalWidth, h=im.naturalHeight;
      if(w<=MAX && h<=MAX && f.size<1.5*1024*1024){ res(f); return; }
      var sc=Math.min(1,MAX/Math.max(w,h)); var c=document.createElement('canvas'); c.width=Math.round(w*sc); c.height=Math.round(h*sc);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      c.toBlob(function(b){ res(b?new File([b],String(f.name||'photo').replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):f); },'image/jpeg',.86);
    };
    im.onerror=function(){ URL.revokeObjectURL(url); res(f); };
    im.src=url;
  }); });
}
function toast(msg){ var t=$('#toast'); $('#toast-msg').textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('show');},2600); }
function money(n){ n=+n||0; return '$'+n.toLocaleString(); }
function fmtRange(a,b){ if(!a)return 'Dates TBD'; var o={month:'short',day:'numeric'}; var s=new Date(a+'T00:00:00'); var e=b?new Date(b+'T00:00:00'):null; var y=s.getFullYear(); return s.toLocaleDateString(undefined,o)+(e?' – '+e.toLocaleDateString(undefined,o):'')+', '+y; }
function monthDay(a){ if(!a)return {mo:'TBD',dy:''}; var d=new Date(a+'T00:00:00'); return {mo:d.toLocaleDateString(undefined,{month:'short'}),dy:d.getDate()}; }
function timeAgo(iso){ if(!iso)return ''; var s=Math.floor((Date.now()-new Date(iso).getTime())/1000); if(s<60)return 'just now'; if(s<3600)return Math.floor(s/60)+'m ago'; if(s<86400)return Math.floor(s/3600)+'h ago'; return Math.floor(s/86400)+'d ago'; }
function statusBadge(s){ return '<span class="badge b-'+esc(s)+'">'+esc((s||'').replace(/-/g,' '))+'</span>'; }

/* traveler pipeline order */
var PIPE=['applied','approved','deposit-paid','forms-complete','ready','completed'];
var PIPE_LABEL={'applied':'Applied','approved':'Approved','deposit-paid':'Deposit','forms-complete':'Forms','ready':'Ready','completed':'Done'};

/* ---------- NAV ---------- */
var NAV=[
  {grp:'Command'},
  {id:'overview',label:'Overview',icon:'M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10'},
  {id:'trips',label:'Trips',icon:'M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7'},
  {id:'partners',label:'Mission Organizations',icon:'M12 21s-7-4.5-9.5-9C1 9 2.5 5.5 6 5.5c2 0 3.2 1.2 6 4 2.8-2.8 4-4 6-4 3.5 0 5 3.5 3.5 6.5C19 16.5 12 21 12 21z'},
  {id:'missionaries',label:'Missionaries',icon:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c0-4 4-6 8-6s8 2 8 6',soon:true},
  {id:'stories',label:'Stories',icon:'M4 5h16v14H4zM8 9h8M8 13h8M8 17h5'},
  {id:'sitetext',label:'Website Text',icon:'M4 6h16M4 11h11M4 16h6M14 20l1-3.5 5.5-5.5 2.5 2.5-5.5 5.5z',probe:true},
  {id:'stats',label:'Website Stats',icon:'M4 20V10M10 20V4M16 20v-7M22 20H2',probe:true},
  {grp:'Operations'},
  {id:'contacts',label:'Contacts',icon:'M16 7a4 4 0 11-8 0 4 4 0 018 0zM3 21c0-4 4-6 8-6M17 15l2 2 4-4',soon:true},
  {id:'forms',label:'Forms & Applications',icon:'M9 5h6M9 9h6M9 13h4M5 3h14v18H5z',soon:true},
  {id:'media',label:'Media Library',icon:'M4 5h16v14H4zM9 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM4 16l5-4 4 3 3-2 4 3',soon:true},
  {grp:''},
  {id:'settings',label:'Settings',icon:'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1l2-1.6-2-3.4-2.4 1a7 7 0 00-1.7-1l-.4-2.5H9.6l-.4 2.5a7 7 0 00-1.7 1l-2.4-1-2 3.4L3.1 11a7 7 0 000 2l-2 1.6 2 3.4 2.4-1a7 7 0 001.7 1l.4 2.5h4.8l.4-2.5a7 7 0 001.7-1l2.4 1 2-3.4-2-1.6a7 7 0 00.1-1z',soon:true}
];

function renderNav(){
  var html=NAV.map(function(n){
    if(n.grp!==undefined) return '<div class="grp">'+esc(n.grp)+'</div>';
    return '<div class="sb-item'+(n.probe?' hidden':'')+'" data-view="'+n.id+'"><span class="ic"><svg viewBox="0 0 24 24"><path d="'+n.icon+'"/></svg></span>'+esc(n.label)+(n.soon?'<span class="soon">Soon</span>':'')+'</div>';
  }).join('');
  $('#sb-nav').innerHTML=html;
  Array.prototype.forEach.call(document.querySelectorAll('.sb-item'),function(el){
    el.addEventListener('click',function(){ if(!stCanLeave()) return; go(el.dataset.view); $('#sidebar').classList.remove('open'); });
  });
}
function setActive(view){
  Array.prototype.forEach.call(document.querySelectorAll('.sb-item'),function(el){ el.classList.toggle('active',el.dataset.view===view); });
}

/* ---------- DATA CACHE ---------- */
var DATA={};
function loadOverview(){ return api({action:'overview'}).then(function(d){ DATA=d; return d; }); }

/* ---------- ROUTER ---------- */
var CUR='overview';
function go(view,arg){
  CUR=view; setActive(view.split(':')[0]);
  var C=$('#content');
  var v=view.split(':')[0];
  if(v==='overview'){ $('#crumb').textContent='Overview'; renderOverview(C); }
  else if(v==='trips'){ if(arg){ $('#crumb').textContent='Trips › '+(arg.name||''); renderTrip(C,arg); } else { $('#crumb').textContent='Trips'; renderTrips(C); } }
  else if(v==='partners'){ $('#crumb').textContent='Mission Organizations'; renderPartners(C); }
  else if(v==='stories'){ $('#crumb').textContent='Stories'; renderStories(C); }
  else if(v==='sitetext'){ $('#crumb').textContent='Website Text'; renderSiteText(C); }
  else if(v==='stats'){ $('#crumb').textContent='Website Stats'; renderStats(C); }
  else { $('#crumb').textContent=titleFor(v); renderShell(C,v); }
  window.scrollTo(0,0);
}
function titleFor(v){ var n=NAV.filter(function(x){return x.id===v;})[0]; return n?n.label:v; }

/* ================= OVERVIEW ================= */
function renderOverview(C){
  C.innerHTML='<div class="loading">Loading…</div>';
  loadOverview().then(function(d){ if(CUR.split(':')[0]!=='overview') return; /* user moved on before this loaded */
    var now=new Date();
    var upcoming=d.trips.filter(function(t){return t.status!=='completed';});
    var travelersThisYear=d.travelers.length;
    var draftStories=d.stories.filter(function(s){return s.status!=='published';}).length;
    var activePartners=d.partners.filter(function(p){return p.published;}).length;
    var hour=now.getHours(); var greet=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';

    var stat=function(cls,lab,val,sub,icon){return '<div class="scard '+cls+'"><span class="ic"><svg viewBox="0 0 24 24"><path d="'+icon+'"/></svg></span><div class="lab">'+lab+'</div><div class="val">'+val+'</div><div class="sub">'+sub+'</div></div>';};

    var tripRows=upcoming.slice(0,5).map(function(t){
      var md=monthDay(t.start_date);
      var trav=d.travelers.filter(function(x){return x.trip_id===t.id;}).length;
      var pct=t.spots_total? Math.round(trav/t.spots_total*100):0;
      return '<div class="tl" data-trip="'+t.id+'"><div class="date"><div class="mo">'+md.mo+'</div><div class="dy">'+md.dy+'</div></div>'+
        '<div class="info"><div class="nm">'+esc(t.name)+'</div><div class="meta">'+esc(t.destination||t.country||'')+' · '+esc(t.team_leader||'Team leader TBD')+'</div></div>'+
        '<div class="fill"><div class="bar"><div style="width:'+pct+'%"></div></div><div class="txt">'+trav+' / '+(t.spots_total||'—')+' spots</div></div></div>';
    }).join('')||'<div style="padding:22px;color:var(--muted-d)">No upcoming trips.</div>';

    var feed=d.activity.map(function(a){
      return '<div class="feed-item '+esc(a.kind)+'"><span class="dot"></span><div><div class="ft">'+esc(a.message)+'</div><div class="fw">'+timeAgo(a.created_at)+'</div></div></div>';
    }).join('')||'<div style="padding:22px;color:var(--muted-d)">No recent activity.</div>';

    // world map dots (equirect approx)
    var pubP=d.partners.filter(function(p){return p.published && p.lat!=null;});
    var dots=pubP.map(function(p){ var x=(p.lon+180)/360*100; var y=(90-p.lat)/180*100; return '<div class="map-dot" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%" title="'+esc(p.name)+'"></div>'; }).join('');
    var legend=pubP.map(function(p){return '<span>'+esc(p.country)+'</span>';}).join('');

    C.innerHTML=
      '<div class="page-head"><div class="greet serif">'+greet+', ATN Team</div><p>Here’s what’s happening among the nations.</p></div>'+
      '<div class="stat-row">'+
        stat('accent','Upcoming Trips',upcoming.length,'across '+new Set(upcoming.map(function(t){return t.country;})).size+' countries','M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7')+
        stat('','Active Mission Partners',activePartners,'published to website','M12 21s-7-4.5-9.5-9C1 9 2.5 5.5 6 5.5c2 0 3.2 1.2 6 4 2.8-2.8 4-4 6-4 3.5 0 5 3.5 3.5 6.5C19 16.5 12 21 12 21z')+
        stat('','People Traveling This Year',travelersThisYear,'across '+upcoming.length+' trips','M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21c0-4 4-6 8-6s8 2 8 6')+
        stat('','Draft Stories',draftStories,'awaiting review or publish','M4 5h16v14H4zM8 9h8M8 13h5')+
      '</div>'+
      '<div class="grid-2">'+
        '<div class="panel"><div class="panel-head"><h3>Upcoming Trips</h3><span class="link" data-goto="trips">View all →</span></div><div class="panel-body">'+tripRows+'</div></div>'+
        '<div class="panel"><div class="panel-head"><h3>World Activity</h3></div><div class="mini-map"><div class="globe" style="background-image:url(\'../img/earth-satellite.jpg\')">'+dots+'</div><div class="map-legend">'+legend+'</div></div></div>'+
      '</div>'+
      '<div class="grid-2" style="margin-top:20px">'+
        '<div class="panel"><div class="panel-head"><h3>Recent Activity</h3></div><div class="feed">'+feed+'</div></div>'+
        '<div class="panel"><div class="panel-head"><h3>Stories Awaiting Publication</h3><span class="link" data-goto="stories">Manage →</span></div><div class="panel-body">'+
          d.stories.filter(function(s){return s.status!=='published';}).slice(0,4).map(function(s){
            return '<div class="tl" data-story="'+s.id+'"><div class="info"><div class="nm">'+esc(s.title)+'</div><div class="meta">'+esc([s.location,s.region].filter(Boolean).join(' · '))+'</div></div><div>'+statusBadge(s.status)+'</div></div>';
          }).join('')||'<div style="padding:22px;color:var(--muted-d)">'+(d.stories.length?'All stories published 🎉':'No stories yet — write the first one under Stories.')+'</div>'+
        '</div></div>'+
      '</div>';

    Array.prototype.forEach.call(C.querySelectorAll('[data-goto]'),function(el){el.style.cursor='pointer';el.addEventListener('click',function(){go(el.dataset.goto);});});
    Array.prototype.forEach.call(C.querySelectorAll('[data-trip]'),function(el){el.addEventListener('click',function(){var t=DATA.trips.filter(function(x){return x.id===el.dataset.trip;})[0];go('trips:detail',t);});});
    Array.prototype.forEach.call(C.querySelectorAll('[data-story]'),function(el){el.addEventListener('click',function(){go('stories');});});
  }).catch(handleErr);
}

/* ================= TRIPS ================= */
function renderTrips(C){
  C.innerHTML='<div class="loading">Loading trips…</div>';
  loadOverview().then(function(d){ if(CUR.split(':')[0]!=='trips') return; /* user moved on before this loaded */
    var cards=d.trips.map(function(t){
      var trav=d.travelers.filter(function(x){return x.trip_id===t.id;});
      var pct=t.spots_total?Math.round(trav.length/t.spots_total*100):0;
      var partner=d.partners.filter(function(p){return p.id===t.partner_id;})[0];
      return '<div class="panel" data-trip="'+t.id+'" style="cursor:pointer">'+
        '<div style="padding:20px 22px">'+
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">'+
            '<div><div style="font-weight:700;font-size:1.1rem">'+esc(t.name)+'</div>'+
            '<div class="muted" style="font-size:.82rem;margin-top:3px">'+esc(t.destination||t.country)+'</div></div>'+
            statusBadge(t.status)+'</div>'+
          '<div class="muted" style="font-size:.82rem;margin-top:12px">'+fmtRange(t.start_date,t.end_date)+'</div>'+
          (partner?'<div class="muted" style="font-size:.78rem;margin-top:4px">Partner: '+esc(partner.name)+'</div>':'')+
          '<div style="margin-top:16px"><div class="bar" style="height:7px;background:var(--line-2);border-radius:4px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:var(--bronze);border-radius:4px"></div></div>'+
          '<div style="display:flex;justify-content:space-between;margin-top:6px"><span class="muted" style="font-size:.76rem">'+trav.length+' / '+(t.spots_total||'—')+' spots filled</span><span class="muted" style="font-size:.76rem">'+esc(t.team_leader||'')+'</span></div></div>'+
        '</div></div>';
    }).join('');
    C.innerHTML='<div class="page-head" style="display:flex;justify-content:space-between;align-items:flex-end"><div><h1>Trips</h1><p>Every mission trip gets its own workspace.</p></div>'+
      '<button class="btn btn-primary" id="new-trip"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>New Trip</button></div>'+
      '<div class="cards" style="grid-template-columns:repeat(2,1fr)">'+cards+'</div>';
    Array.prototype.forEach.call(C.querySelectorAll('[data-trip]'),function(el){el.addEventListener('click',function(){var t=d.trips.filter(function(x){return x.id===el.dataset.trip;})[0];go('trips:detail',t);});});
    $('#new-trip').addEventListener('click',function(){ tripForm(null); });
  }).catch(handleErr);
}

var TRIP_TABS=['Overview','Travelers','Payments','Documents','Schedule','Forms','Communications','Notes'];
function renderTrip(C,trip){
  C.innerHTML='<div class="loading">Loading trip…</div>';
  Promise.all([api({action:'get',resource:'trips',id:trip.id}),api({action:'list',resource:'travelers',where:{col:'trip_id',val:trip.id}})]).then(function(res){
    var t=res[0].row||trip; var travs=res[1].rows||[];
    var partner=(DATA.partners||[]).filter(function(p){return p.id===t.partner_id;})[0];
    var filled=travs.length, pct=t.spots_total?Math.round(filled/t.spots_total*100):0;
    var paid=travs.reduce(function(a,x){return a+(+x.amount_paid||0);},0);
    var target=filled*(+t.cost||0);

    var head='<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:8px">'+
      '<div><button class="btn btn-ghost btn-sm" id="back" style="margin-bottom:12px"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>All Trips</button>'+
      '<h1>'+esc(t.name)+'</h1>'+
      '<div class="muted" style="margin-top:4px">'+fmtRange(t.start_date,t.end_date)+' · '+esc(t.destination||t.country)+(partner?' · Partner: '+esc(partner.name):'')+'</div>'+
      '<div style="margin-top:8px">'+statusBadge(t.status)+' <span class="muted" style="font-size:.82rem;margin-left:8px">'+filled+' / '+(t.spots_total||'—')+' spots filled</span></div></div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
        '<button class="btn btn-primary btn-sm" id="add-trav"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Add Traveler</button>'+
        '<button class="btn btn-ghost btn-sm" id="send-reminder">Send Reminder</button>'+
        '<button class="btn btn-ghost btn-sm" id="email-team">Email Team</button>'+
        '<button class="btn btn-ghost btn-sm" id="export-roster">Export Roster</button>'+
      '</div></div>';

    var tabsHtml='<div class="tabs" id="trip-tabs">'+TRIP_TABS.map(function(tb,i){
      var ct=tb==='Travelers'?'<span class="ct">'+filled+'</span>':'';
      return '<button class="tab'+(i===0?' active':'')+'" data-tab="'+tb+'">'+tb+ct+'</button>';
    }).join('')+'</div><div id="trip-tabbody"></div>';

    C.innerHTML=head+tabsHtml;
    $('#back').addEventListener('click',function(){go('trips');});
    $('#add-trav').addEventListener('click',function(){ travelerForm(t,null); });
    $('#send-reminder').addEventListener('click',function(){ toast('Reminder queued to '+filled+' travelers'); logAct('Reminder sent to '+t.name+' travelers','trip'); });
    $('#email-team').addEventListener('click',function(){ toast('Team email drafted'); });
    $('#export-roster').addEventListener('click',function(){ exportRoster(t,travs); });

    function tabBody(tab){
      var B=$('#trip-tabbody');
      if(tab==='Travelers'){ B.innerHTML=travelerTable(t,travs); wireTravelers(t,travs); }
      else if(tab==='Overview'){
        B.innerHTML='<div class="grid-2"><div class="panel"><div class="panel-head"><h3>Trip Snapshot</h3></div><div style="padding:20px 22px">'+
          kv('Destination',t.destination||t.country)+kv('Dates',fmtRange(t.start_date,t.end_date))+kv('Team Leader',t.team_leader||'—')+kv('Partner',partner?partner.name:'—')+
          kv('Cost / person',money(t.cost))+kv('Deposit',money(t.deposit))+kv('Spots',filled+' / '+(t.spots_total||'—')+' ('+pct+'%)')+
          '</div></div>'+
          '<div class="panel"><div class="panel-head"><h3>Pipeline</h3></div><div style="padding:20px 22px">'+pipelineSummary(travs)+'</div></div></div>'+
          '<div class="panel" style="margin-top:20px"><div class="panel-head"><h3>Itinerary</h3><button class="btn btn-ghost btn-sm" id="edit-trip">Edit Trip</button></div><div style="padding:20px 22px;white-space:pre-wrap;color:var(--ink-2);font-size:.9rem">'+esc(t.itinerary||'No itinerary yet.')+'</div></div>';
        var e=$('#edit-trip'); if(e) e.addEventListener('click',function(){tripForm(t);});
      }
      else if(tab==='Payments'){
        B.innerHTML='<div class="panel"><div class="panel-head"><h3>Payments</h3><span class="muted" style="font-size:.82rem">'+money(paid)+' collected of '+money(target)+'</span></div>'+
          '<table class="tbl"><thead><tr><th>Traveler</th><th>Deposit</th><th class="right">Paid</th><th class="right">Balance</th><th>Status</th></tr></thead><tbody>'+
          travs.map(function(x){var bal=(+t.cost||0)-(+x.amount_paid||0);return '<tr><td>'+esc(x.name)+'</td><td>'+(x.amount_paid>=t.deposit?'✓':'—')+'</td><td class="right mono">'+money(x.amount_paid)+'</td><td class="right mono">'+money(bal>0?bal:0)+'</td><td>'+statusBadge(x.status)+'</td></tr>';}).join('')+
          '</tbody></table></div>';
      }
      else if(tab==='Schedule'){
        B.innerHTML='<div class="panel"><div class="panel-head"><h3>Itinerary & Schedule</h3></div><div style="padding:22px;white-space:pre-wrap;font-size:.9rem;color:var(--ink-2)">'+esc(t.itinerary||'No itinerary set. Use Edit Trip to add one.')+'</div></div>';
      }
      else {
        var blurbs={Documents:'Passport scans, waivers, and travel documents for each traveler live here.',Forms:'Application forms, medical forms, and waivers collected per traveler.',Communications:'Email history and message templates sent to this team.',Notes:'Internal staff notes about this trip.'};
        B.innerHTML='<div class="shell"><div class="ic"><svg viewBox="0 0 24 24"><path d="M4 5h16v14H4zM8 9h8M8 13h5"/></svg></div><h2>'+tab+'</h2><p>'+(blurbs[tab]||'')+'</p><span class="soon-tag">In this preview</span></div>';
      }
    }
    Array.prototype.forEach.call(C.querySelectorAll('#trip-tabs .tab'),function(el){el.addEventListener('click',function(){
      Array.prototype.forEach.call(C.querySelectorAll('#trip-tabs .tab'),function(x){x.classList.remove('active');}); el.classList.add('active'); tabBody(el.dataset.tab);
    });});
    tabBody('Overview');
  }).catch(handleErr);
}
function kv(k,v){return '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span class="muted" style="font-size:.8rem">'+esc(k)+'</span><span style="font-weight:600;font-size:.88rem">'+esc(v)+'</span></div>';}
function pipelineSummary(travs){
  return PIPE.map(function(s){var n=travs.filter(function(x){return x.status===s;}).length;return '<div style="display:flex;align-items:center;gap:12px;padding:7px 0"><div style="flex:1">'+statusBadge(s)+'</div><div style="font-weight:700;font-size:1.1rem;width:30px;text-align:right">'+n+'</div></div>';}).join('');
}
function travelerTable(t,travs){
  return '<div class="panel"><table class="tbl"><thead><tr><th>Name</th><th>Status</th><th>Passport</th><th class="right">Paid</th><th>Emergency</th><th></th></tr></thead><tbody>'+
    travs.map(function(x){
      return '<tr class="click" data-tid="'+x.id+'"><td><b>'+esc(x.name)+'</b><div class="muted" style="font-size:.74rem">'+esc(x.email||'')+'</div></td>'+
        '<td>'+statusBadge(x.status)+'</td>'+
        '<td><span class="muted" style="font-size:.8rem">'+esc(x.passport_status||'—')+'</span></td>'+
        '<td class="right mono">'+money(x.amount_paid)+'</td>'+
        '<td class="muted" style="font-size:.78rem">'+esc(x.emergency_contact||'—')+'</td>'+
        '<td class="right"><button class="btn btn-ghost btn-sm advance" data-tid="'+x.id+'">Advance →</button></td></tr>';
    }).join('')+'</tbody></table></div>';
}
function wireTravelers(t,travs){
  Array.prototype.forEach.call(document.querySelectorAll('.tbl tr.click'),function(el){el.addEventListener('click',function(e){ if(e.target.closest('.advance'))return; var x=travs.filter(function(v){return v.id===el.dataset.tid;})[0]; travelerForm(t,x); });});
  Array.prototype.forEach.call(document.querySelectorAll('.advance'),function(el){el.addEventListener('click',function(e){
    e.stopPropagation();
    var x=travs.filter(function(v){return v.id===el.dataset.tid;})[0];
    var idx=PIPE.indexOf(x.status); if(idx<PIPE.length-1){ var next=PIPE[idx+1];
      api({action:'update',resource:'travelers',id:x.id,values:{status:next}}).then(function(){ x.status=next; toast(x.name+' → '+PIPE_LABEL[next]); logAct(x.name+' advanced to '+PIPE_LABEL[next]+' for '+t.name,'trip'); go('trips:detail',t); });
    }
  });});
}
function exportRoster(t,travs){
  var cols=['name','email','status','passport_status','amount_paid','emergency_contact','dietary_medical'];
  var lines=[cols.join(',')].concat(travs.map(function(x){return cols.map(function(c){return '"'+String(x[c]==null?'':x[c]).replace(/"/g,'""')+'"';}).join(',');}));
  var blob=new Blob([lines.join('\n')],{type:'text/csv'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=(t.name||'roster').replace(/\s+/g,'-').toLowerCase()+'-roster.csv'; a.click();
  toast('Roster exported ('+travs.length+' travelers)');
}

/* ================= PARTNERS ================= */
function renderPartners(C){
  C.innerHTML='<div class="loading">Loading partners…</div>';
  api({action:'list',resource:'partners'}).then(function(r){ if(CUR.split(':')[0]!=='partners') return; /* user moved on before this loaded */
    var rows=r.rows||[];
    var cards=rows.map(function(p){
      return '<div class="card" data-pid="'+p.id+'">'+
        '<div class="cimg" style="background-image:url(\''+esc(imgPath(p.photo))+'\')"></div>'+
        '<div class="cbody"><div class="ctitle">'+esc(p.name)+'</div>'+
        '<div class="cmeta">'+esc(p.country||'')+' · '+esc(p.category||'')+'</div>'+
        '<div class="crow"><div class="toggle'+(p.published?' on':'')+'" data-toggle="'+p.id+'"><span class="track"></span><span class="tl-lab">'+(p.published?'On website':'Hidden')+'</span></div>'+
        '<button class="btn btn-ghost btn-sm edit-p" data-pid="'+p.id+'">Edit</button></div></div></div>';
    }).join('');
    C.innerHTML='<div class="page-head" style="display:flex;justify-content:space-between;align-items:flex-end"><div><h1>Mission Organizations</h1><p>These control the <b>Where We Serve</b> section of your website. Toggle <b>On website</b> to publish.</p></div>'+
      '<button class="btn btn-primary" id="new-partner"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>New Partner</button></div>'+
      '<div class="cards">'+cards+'</div>';
    Array.prototype.forEach.call(C.querySelectorAll('[data-toggle]'),function(el){el.addEventListener('click',function(e){
      e.stopPropagation(); var p=rows.filter(function(x){return x.id===el.dataset.toggle;})[0]; var nv=!p.published;
      api({action:'update',resource:'partners',id:p.id,values:{published:nv}}).then(function(){ p.published=nv; el.classList.toggle('on',nv); $('.tl-lab',el).textContent=nv?'On website':'Hidden'; toast(p.name+(nv?' published to website':' hidden from website')); logAct(p.name+(nv?' published to website':' hidden from website'),'partner'); });
    });});
    Array.prototype.forEach.call(C.querySelectorAll('.edit-p'),function(el){el.addEventListener('click',function(e){e.stopPropagation();var p=rows.filter(function(x){return x.id===el.dataset.pid;})[0];partnerForm(p);});});
    $('#new-partner').addEventListener('click',function(){partnerForm(null);});
  }).catch(handleErr);
}

/* ================= STORIES ================= */
function renderStories(C){
  C.innerHTML='<div class="loading">Loading stories…</div>';
  Promise.all([api({action:'list',resource:'stories',order:'updated_at',asc:false}),api({action:'overview'})]).then(function(res){ if(CUR.split(':')[0]!=='stories') return; /* user moved on before this loaded */
    var rows=res[0].rows||[]; DATA=res[1];
    var counts={draft:0,review:0,scheduled:0,published:0}; rows.forEach(function(s){counts[s.status]=(counts[s.status]||0)+1;});
    var chip=function(k,l){return '<div class="scard" style="padding:16px 20px"><div class="lab">'+l+'</div><div class="val" style="font-size:1.7rem">'+(counts[k]||0)+'</div></div>';};
    var cards=rows.map(function(s){
      return '<div class="card" data-sid="'+s.id+'">'+
        '<div class="cimg" style="background-image:url(\''+esc(imgPath(s.featured_image||'img/story-community.jpg'))+'\')"></div>'+
        '<div class="cbody"><div style="display:flex;justify-content:space-between;align-items:center"><div class="ctitle" style="font-size:.98rem">'+esc(s.title)+'</div>'+statusBadge(s.status)+'</div>'+
        '<div class="cmeta">'+esc([s.location,s.region].filter(Boolean).join(' · '))+'</div>'+
        '<div class="crow"><span class="muted" style="font-size:.74rem">'+esc([s.category,s.publish_date].filter(Boolean).join(' · '))+'</span><span style="display:flex;gap:10px;align-items:center">'+(storyIsLive(s)&&s.slug?'<a class="lk" href="'+esc(storyUrl(s))+'" target="_blank" rel="noopener" onclick="event.stopPropagation()">View page ↗</a>':'')+'<button class="btn btn-ghost btn-sm edit-s" data-sid="'+s.id+'">Open editor</button></span></div></div></div>';
    }).join('');
    C.innerHTML='<div class="page-head" style="display:flex;justify-content:space-between;align-items:flex-end"><div><h1>Stories of Impact</h1><p>Every published story gets its own page on the website. The three you feature below appear in <b>God Is Moving</b> on the homepage.</p></div>'+
      '<div style="display:flex;gap:10px;align-items:center"><a href="../stories/" target="_blank" rel="noopener" class="btn btn-ghost">Stories page ↗</a><button class="btn btn-primary" id="new-story"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>New Story</button></div></div>'+
      '<div class="stat-row">'+chip('draft','Drafts')+chip('review','In Review')+chip('scheduled','Scheduled')+chip('published','Published')+'</div>'+
      godIsMovingManager()+
      '<div class="panel-head" style="border:none;padding:6px 0 14px"><h3>All Stories</h3></div>'+
      '<div class="cards">'+cards+'</div>';
    wireGodIsMoving();
    Array.prototype.forEach.call(C.querySelectorAll('.edit-s'),function(el){el.addEventListener('click',function(e){e.stopPropagation();var s=rows.filter(function(x){return x.id===el.dataset.sid;})[0];storyEditor(s);});});
    Array.prototype.forEach.call(C.querySelectorAll('.card[data-sid]'),function(el){el.addEventListener('click',function(){var s=rows.filter(function(x){return x.id===el.dataset.sid;})[0];storyEditor(s);});});
    $('#new-story').addEventListener('click',function(){storyEditor(null);});
  }).catch(handleErr);
}

function godIsMovingManager(){
  var pubStories=(DATA.stories||[]).filter(storyIsLive);
  var feat=(DATA.featured||[]).slice().sort(function(a,b){return a.position-b.position;});
  var slotHtml=[1,2,3].map(function(pos){
    var f=feat.filter(function(x){return x.position===pos;})[0];
    var story=f?pubStories.filter(function(s){return s.id===f.story_id;})[0]:null;
    var opts='<option value="">— choose a live story —</option>'+pubStories.map(function(s){return '<option value="'+s.id+'"'+(story&&story.id===s.id?' selected':'')+'>'+esc(s.title)+'</option>';}).join('');
    var img=story?esc(imgPath(story.featured_image||'img/story-community.jpg')):'';
    return '<div class="card" style="cursor:default"><div class="cimg" style="background-image:url(\''+img+'\')"><div style="padding:8px 10px;font-weight:800;color:#fff;font-size:.9rem;text-shadow:0 1px 4px rgba(0,0,0,.6)">0'+pos+'</div></div>'+
      '<div class="cbody"><div class="ctitle" style="font-size:.92rem;min-height:1.3em">'+esc(story?story.title:'Empty slot')+'</div>'+
      '<select class="feat-select" data-pos="'+pos+'" style="width:100%;margin-top:10px;background:#fff;border:1px solid var(--line-2);border-radius:5px;padding:8px;font-size:.82rem">'+opts+'</select></div></div>';
  }).join('');
  return '<div class="panel" style="margin-bottom:26px"><div class="panel-head"><h3>Homepage · God Is Moving</h3><span class="muted" style="font-size:.8rem">The three featured stories, in order</span></div>'+
    '<div style="padding:20px 22px"><div class="cards">'+slotHtml+'</div>'+
    '<div style="margin-top:16px;display:flex;gap:10px;align-items:center"><button class="btn btn-primary btn-sm" id="save-featured">Save Featured</button><a href="../#stories" target="_blank" class="btn btn-ghost btn-sm">Live Preview ↗</a></div></div></div>';
}
function wireGodIsMoving(){
  var sf=$('#save-featured'); if(!sf)return;
  sf.addEventListener('click',function(){
    var sels=document.querySelectorAll('.feat-select');
    var ops=[]; Array.prototype.forEach.call(sels,function(s){ ops.push(api({action:'update',resource:'featured',id:+s.dataset.pos,values:{story_id:s.value||null}})); });
    Promise.all(ops).then(function(){ toast('God Is Moving updated — live on the website'); logAct('God Is Moving featured stories updated','story'); });
  });
}

/* ================= SHELLS ================= */
function renderShell(C,v){
  var info={
    missionaries:{t:'Missionaries',d:'Individual missionary families that power the Faces of the Field section — photo, family, country, ministry focus, bio, and a public/private visibility toggle.',ic:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c0-4 4-6 8-6s8 2 8 6'},
    contacts:{t:'Contacts',d:'A lightweight missions CRM — one record per person (traveler, applicant, pastor, partner, donor, volunteer) with every trip, form, and note attached. No duplicates.',ic:'M16 7a4 4 0 11-8 0 4 4 0 018 0zM3 21c0-4 4-6 8-6'},
    forms:{t:'Forms & Applications',d:'Build trip applications, interest forms, partner applications, prayer requests, volunteer forms, and post-trip testimonies. Submissions route to the right section — and a testimony can Turn Into Story.',ic:'M9 5h6M9 9h6M9 13h4M5 3h14v18H5z'},
    media:{t:'Media Library',d:'One centralized, filterable library (by country, trip, organization, missionary, story, year). Upload 40 Nepal photos once, reuse everywhere.',ic:'M4 5h16v14H4zM9 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM4 16l5-4 4 3 3-2 4 3'},
    settings:{t:'Settings',d:'Team members & roles, brand settings, passphrases, and website publishing controls.',ic:'M12 15a3 3 0 100-6 3 3 0 000 6z'}
  }[v]||{t:titleFor(v),d:'Coming soon.',ic:'M12 6v6l4 2'};
  C.innerHTML='<div class="page-head"><h1>'+esc(info.t)+'</h1></div>'+
    '<div class="shell"><div class="ic"><svg viewBox="0 0 24 24"><path d="'+info.ic+'"/></svg></div><h2>'+esc(info.t)+'</h2><p>'+esc(info.d)+'</p><span class="soon-tag">Next phase</span></div>';
}

/* ================= DRAWER FORMS ================= */
function openDrawer(title,bodyHtml,footHtml){
  $('#drawer-title').textContent=title; $('#drawer-body').innerHTML=bodyHtml; $('#drawer-foot').innerHTML=footHtml||'';
  $('#drawer').classList.add('open'); $('#scrim').classList.add('open');
}
function closeDrawer(){ $('#drawer').classList.remove('open'); $('#scrim').classList.remove('open'); }
$('#drawer-x').addEventListener('click',closeDrawer); $('#scrim').addEventListener('click',closeDrawer);

function fld(label,name,val,type){ return '<div class="field"><label>'+esc(label)+'</label><input name="'+name+'" type="'+(type||'text')+'" value="'+esc(val==null?'':val)+'"></div>'; }
function txt(label,name,val){ return '<div class="field"><label>'+esc(label)+'</label><textarea name="'+name+'">'+esc(val==null?'':val)+'</textarea></div>'; }
function sel(label,name,val,opts){ return '<div class="field"><label>'+esc(label)+'</label><select name="'+name+'">'+opts.map(function(o){var v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return '<option value="'+esc(v)+'"'+(v==val?' selected':'')+'>'+esc(l)+'</option>';}).join('')+'</select></div>'; }
function collect(){ var o={}; Array.prototype.forEach.call($('#drawer-body').querySelectorAll('[name]'),function(el){ var v=el.value; if(el.type==='number')v=v===''?null:+v; if(el.dataset.bool)v=(v==='true'); o[el.name]=v===''?null:v; }); return o; }

function partnerForm(p){
  p=p||{};
  var body=fld('Organization / Partner Name','name',p.name)+
    '<div class="grid2">'+fld('Country','country',p.country)+sel('Region','region',p.region,['Africa','Asia','Europe','North America','Central America','South America','Middle East','Global'])+'</div>'+
    '<div class="grid2">'+sel('Mission Category','category',p.category,['Church Planting','Evangelism','Leadership Training','Church Building','Discipleship','Mercy & Relief','Community Development','Childcare','Bible Translation'])+fld('Partner Since','partner_since',p.partner_since)+'</div>'+
    '<div class="grid2">'+fld('Primary Contact','primary_contact',p.primary_contact)+fld('Internal Owner','internal_owner',p.internal_owner)+'</div>'+
    '<div class="grid2">'+fld('Email','email',p.email,'email')+fld('Phone','phone',p.phone)+'</div>'+
    fld('Website','website',p.website)+
    imageField('Photo','photo',p.photo,'partners')+
    '<div class="field"><label>Map Location — pin on the globe</label>'+
      '<div style="display:flex;gap:10px;align-items:center">'+
        '<input name="lat" type="number" step="any" placeholder="Latitude" value="'+esc(p.lat==null?'':p.lat)+'" style="flex:1;background:var(--white);border:1px solid var(--line-2);border-radius:5px;padding:10px 12px;font-size:.9rem">'+
        '<input name="lon" type="number" step="any" placeholder="Longitude" value="'+esc(p.lon==null?'':p.lon)+'" style="flex:1;background:var(--white);border:1px solid var(--line-2);border-radius:5px;padding:10px 12px;font-size:.9rem">'+
        '<button type="button" class="btn btn-ghost btn-sm" id="geo-btn" title="Fill from country">📍 From country</button>'+
      '</div>'+
      '<div class="hint" style="font-size:.72rem;color:var(--muted-d);margin-top:6px">Leave blank and we’ll auto-place the pin from the country name on save.</div>'+
    '</div>'+
    txt('Public Description','description',p.description)+
    '<div class="field"><label>Show on Website</label><select name="published" data-bool="1"><option value="true"'+(p.published?' selected':'')+'>Yes — visible in Where We Serve</option><option value="false"'+(!p.published?' selected':'')+'>No — hidden</option></select></div>';
  openDrawer(p.id?'Edit Partner':'New Partner',body,
    '<button class="btn btn-ghost" onclick="__closeDrawer()">Cancel</button><button class="btn btn-primary" id="save">Save Partner</button>');
  wireUploader($('#drawer-body'));
  // "From country" button fills lat/lon from the country field
  $('#geo-btn').addEventListener('click',function(){
    var c=$('#drawer-body [name=country]').value;
    var ll=geocodeCountry(c);
    if(ll){ $('#drawer-body [name=lat]').value=ll[0]; $('#drawer-body [name=lon]').value=ll[1]; toast('Pin placed on '+c); }
    else toast('Couldn’t find "'+c+'" — enter coordinates manually');
  });
  $('#save').addEventListener('click',function(){
    if($('#drawer-body .uploader.busy')){ alert('The photo is still uploading. Give it a second and save again.'); return; }
    var v=collect();
    // auto-geocode if coords are blank
    if((v.lat==null||v.lon==null) && v.country){ var ll=geocodeCountry(v.country); if(ll){ v.lat=ll[0]; v.lon=ll[1]; } }
    var act=p.id?{action:'update',resource:'partners',id:p.id,values:v}:{action:'create',resource:'partners',values:v};
    api(act).then(function(){ closeDrawer(); toast('Partner saved'+((v.lat!=null&&(p.lat==null))?' · pin placed':'')); if(!p.id)logAct('New partner "'+v.name+'" added','partner'); go('partners'); }).catch(function(e){alert('Save failed: '+e.message);});
  });
}

function tripForm(t){
  t=t||{};
  var partnerOpts=[['','— none —']].concat((DATA.partners||[]).map(function(p){return [p.id,p.name];}));
  var body=fld('Trip Name','name',t.name)+
    '<div class="grid2">'+fld('Destination','destination',t.destination)+fld('Country','country',t.country)+'</div>'+
    '<div class="grid2">'+fld('Start Date','start_date',t.start_date,'date')+fld('End Date','end_date',t.end_date,'date')+'</div>'+
    '<div class="grid2">'+sel('Partner','partner_id',t.partner_id,partnerOpts)+fld('Team Leader','team_leader',t.team_leader)+'</div>'+
    '<div class="grid3">'+fld('Spots','spots_total',t.spots_total,'number')+fld('Cost / person','cost',t.cost,'number')+fld('Deposit','deposit',t.deposit,'number')+'</div>'+
    sel('Status','status',t.status,['planning','open','full','in-progress','completed'])+
    txt('Itinerary','itinerary',t.itinerary);
  openDrawer(t.id?'Edit Trip':'New Trip',body,'<button class="btn btn-ghost" onclick="__closeDrawer()">Cancel</button><button class="btn btn-primary" id="save">Save Trip</button>');
  $('#save').addEventListener('click',function(){
    var v=collect(); var act=t.id?{action:'update',resource:'trips',id:t.id,values:v}:{action:'create',resource:'trips',values:v};
    api(act).then(function(res){ closeDrawer(); toast('Trip saved'); if(!t.id){logAct('New trip "'+v.name+'" created','trip'); go('trips');} else go('trips:detail',res.row); }).catch(function(e){alert('Save failed: '+e.message);});
  });
}

function travelerForm(trip,x){
  x=x||{};
  var body=fld('Name','name',x.name)+
    '<div class="grid2">'+fld('Email','email',x.email,'email')+fld('Phone','phone',x.phone)+'</div>'+
    '<div class="grid2">'+sel('Status','status',x.status||'applied',PIPE.map(function(s){return [s,PIPE_LABEL[s]||s];}))+sel('Passport','passport_status',x.passport_status,['none','pending','valid'])+'</div>'+
    '<div class="grid2">'+fld('Amount Paid','amount_paid',x.amount_paid,'number')+fld('Emergency Contact','emergency_contact',x.emergency_contact)+'</div>'+
    fld('Flight Info','flight_info',x.flight_info)+fld('Room Assignment','room_assignment',x.room_assignment)+
    txt('Dietary / Medical','dietary_medical',x.dietary_medical)+txt('Staff Notes','staff_notes',x.staff_notes);
  openDrawer(x.id?'Edit Traveler':'Add Traveler',body,
    (x.id?'<button class="btn btn-ghost" id="del" style="margin-right:auto;color:var(--red)">Remove</button>':'')+
    '<button class="btn btn-ghost" onclick="__closeDrawer()">Cancel</button><button class="btn btn-primary" id="save">Save</button>');
  $('#save').addEventListener('click',function(){
    var v=collect(); v.trip_id=trip.id; var act=x.id?{action:'update',resource:'travelers',id:x.id,values:v}:{action:'create',resource:'travelers',values:v};
    api(act).then(function(){ closeDrawer(); toast('Traveler saved'); if(!x.id)logAct(v.name+' added to '+trip.name,'trip'); go('trips:detail',trip); }).catch(function(e){alert('Save failed: '+e.message);});
  });
  var del=$('#del'); if(del)del.addEventListener('click',function(){ if(!confirm('Remove '+x.name+'?'))return; api({action:'delete',resource:'travelers',id:x.id}).then(function(){closeDrawer();toast('Traveler removed');go('trips:detail',trip);}); });
}

/* ---------- photo field: drag-drop / choose / paste a link ---------- */
function imageField(label,name,val,folder){
  var has=!!val;
  return '<div class="field"><label>'+esc(label)+'</label>'+
    '<input type="hidden" name="'+name+'" value="'+esc(val||'')+'">'+
    '<div class="uploader'+(has?' has':'')+'" data-up="'+name+'" data-folder="'+esc(folder||'stories')+'">'+
      '<div class="up-prev" style="background-image:url(\''+(has?esc(imgPath(val)):'')+'\')"></div>'+
      '<div class="up-ctl">'+
        '<div class="up-empty"><b>Add a photo</b><span>Drag a JPG or PNG here, or choose one below.</span></div>'+
        '<div class="up-actions"><button type="button" class="btn btn-ghost btn-sm up-pick">Choose photo</button>'+
          '<button type="button" class="btn btn-ghost btn-sm up-url">Paste a link</button>'+
          '<button type="button" class="btn btn-ghost btn-sm up-remove">Remove</button></div>'+
        '<div class="up-hint">JPG, PNG or iPhone photos. Landscape looks best, at least 1600px wide. Big files are shrunk automatically.</div>'+
        '<div class="up-status" aria-live="polite"></div>'+
      '</div>'+
      '<input type="file" accept="image/*,.heic,.heif" class="up-file" style="display:none">'+
    '</div></div>';
}
function wireUploader(root){
  Array.prototype.forEach.call(root.querySelectorAll('.uploader'),function(u){
    var hidden=root.querySelector('input[name="'+u.dataset.up+'"]'), prev=$('.up-prev',u), file=$('.up-file',u), st=$('.up-status',u);
    function set(v){ hidden.value=v||''; prev.style.backgroundImage=v?'url(\''+imgPath(v)+'\')':''; u.classList.toggle('has',!!v); }
    function send(f){
      if(!f) return;
      var okType=/^image\//i.test(f.type)||/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name||'');
      if(!okType){ st.textContent='That file is not a photo. Use a JPG, PNG or iPhone photo.'; st.classList.add('err'); toast('That file is not a photo.'); return; }
      u.classList.add('busy'); st.classList.remove('err'); st.textContent=isHeic(f)?'Converting iPhone photo…':'Uploading…';
      prepImage(f).then(function(ff){ return upload(ff,u.dataset.folder); })
        .then(function(j){ set(j.url); st.textContent='Photo uploaded'; setTimeout(function(){ if(st.textContent==='Photo uploaded') st.textContent=''; },2200); })
        .catch(function(e){ var msg=e.message==='unauthorized'?'Session expired. Sign in again.':('Upload failed: '+e.message); st.textContent=msg; st.classList.add('err'); toast(msg); })
        .then(function(){ u.classList.remove('busy'); });
    }
    $('.up-pick',u).addEventListener('click',function(){ file.click(); });
    file.addEventListener('change',function(){ send(file.files[0]); file.value=''; });
    $('.up-url',u).addEventListener('click',function(){ var v=prompt('Paste an image link (https://…) or a site path like img/story-nepal.jpg',hidden.value||''); if(v!==null){ v=v.trim(); if(v) set(v); } });
    $('.up-remove',u).addEventListener('click',function(){ set(''); st.textContent=''; });
    ['dragenter','dragover'].forEach(function(ev){ u.addEventListener(ev,function(e){ e.preventDefault(); u.classList.add('drag'); }); });
    ['dragleave','drop'].forEach(function(ev){ u.addEventListener(ev,function(e){ e.preventDefault(); u.classList.remove('drag'); }); });
    u.addEventListener('drop',function(e){ var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0]; send(f); });
  });
}

/* ---------- rich text: bold / italic / headings / quote / lists / links ----------
   Bodies are saved as simple HTML. cleanHtml() keeps only those tags, so the public
   story page can render them safely with the same whitelist. */
var RICH_ALLOW={P:1,BR:1,STRONG:1,B:1,EM:1,I:1,U:1,S:1,H2:1,H3:1,BLOCKQUOTE:1,UL:1,OL:1,LI:1,A:1,IMG:1};
var RICH_DROP={SCRIPT:1,STYLE:1,IFRAME:1,OBJECT:1,EMBED:1,TEMPLATE:1,VIDEO:1,SVG:1};
function cleanHtml(html){
  var doc=new DOMParser().parseFromString('<div id="r">'+(html||'')+'</div>','text/html'); var root=doc.getElementById('r');
  Array.prototype.slice.call(root.querySelectorAll('*')).forEach(function(el){
    if(!el.parentNode) return; var tag=el.tagName;
    if(RICH_DROP[tag]){ el.parentNode.removeChild(el); return; }
    if(tag==='DIV'){ var p=doc.createElement('p'); while(el.firstChild)p.appendChild(el.firstChild); el.parentNode.replaceChild(p,el); el=p; tag='P'; }
    if(/^H[1456]$/.test(tag)){ var h=doc.createElement(tag==='H1'?'h2':'h3'); while(el.firstChild)h.appendChild(el.firstChild); el.parentNode.replaceChild(h,el); el=h; tag=h.tagName; }
    if(!RICH_ALLOW[tag]){ while(el.firstChild) el.parentNode.insertBefore(el.firstChild,el); el.parentNode.removeChild(el); return; }
    Array.prototype.slice.call(el.attributes).forEach(function(a){
      if(tag==='A'&&a.name==='href'&&/^(https?:\/\/|mailto:)/i.test(a.value.trim())) return;
      if(tag==='IMG'&&(a.name==='alt'||(a.name==='src'&&/^https:\/\//i.test(a.value.trim())))) return;
      el.removeAttribute(a.name);
    });
    if(tag==='A'&&!el.getAttribute('href')){ while(el.firstChild) el.parentNode.insertBefore(el.firstChild,el); el.parentNode.removeChild(el); }
    if(tag==='IMG'&&!el.getAttribute('src')){ el.parentNode.removeChild(el); }
  });
  // loose text/inline nodes at the top level become paragraphs
  var BLOCK={P:1,H2:1,H3:1,BLOCKQUOTE:1,UL:1,OL:1}, para=null;
  Array.prototype.slice.call(root.childNodes).forEach(function(k){
    if(k.nodeType===1&&BLOCK[k.tagName]){ para=null; return; }
    if(k.nodeType===3&&!k.textContent.trim()&&!para){ root.removeChild(k); return; }
    if(!para){ para=doc.createElement('p'); root.insertBefore(para,k); }
    para.appendChild(k);
  });
  Array.prototype.slice.call(root.querySelectorAll('p')).forEach(function(p){ if(!p.textContent.trim()&&!p.querySelector('img')) p.parentNode.removeChild(p); });
  return root.innerHTML.trim();
}
function toEditorHtml(val){
  if(!val) return '';
  return /<(p|h[1-6]|ul|ol|blockquote|div|br)\b/i.test(val)?cleanHtml(val):cleanHtml(nl2p(val));
}
/* ---------- rich text editor (Quill) ----------
   Bodies are saved as simple HTML. cleanHtml() keeps only a short whitelist of tags, and the
   public story page re-sanitizes with the same whitelist. Pictures inside the story are uploaded
   to storage first, so no base64 blobs ever reach the database. */
var PENDING_UPLOADS=0;
function richField(label,name,val){
  var html=toEditorHtml(val);
  return '<div class="field"><label>'+esc(label)+'</label>'+
    '<div class="rich-wrap" data-rich="1"><div class="rich-q"></div>'+
    '<textarea name="'+name+'" style="display:none">'+esc(html)+'</textarea></div>'+
    '<div class="hint">Select text, then use the toolbar for bold, italic, underline, headings, quotes, lists and links. The picture button puts a photo inside the story.</div></div>';
}
function wireRich(root){
  Array.prototype.forEach.call(root.querySelectorAll('.rich-wrap[data-rich]'),function(w){
    var host=$('.rich-q',w), ta=$('textarea',w);
    if(!window.Quill){ legacyRich(host,ta); return; }
    var q=new Quill(host,{theme:'snow',placeholder:'Write the story here. Press Enter to start a new paragraph.',
      modules:{toolbar:{container:[[{header:[2,3,false]}],['bold','italic','underline'],['blockquote',{list:'ordered'},{list:'bullet'}],['link','image'],['clean']],
        handlers:{image:function(){ pickImageInto(q); }}}}});
    if(ta.value) q.clipboard.dangerouslyPasteHTML(ta.value);
    function sync(){ var hasImg=!!q.root.querySelector('img'); ta.value=(q.getText().trim()||hasImg)?cleanHtml(q.root.innerHTML):''; }
    q._sync=sync;
    q.on('text-change',function(){ sync(); uploadInlineDataImages(q); });
    sync();
    w._quill=q;
  });
}
/* fallback if the editor script could not load: a plain editable box, no toolbar */
function legacyRich(host,ta){
  host.className='rich-q rich-ed'; host.setAttribute('contenteditable','true'); host.innerHTML=ta.value;
  var sync=function(){ ta.value=cleanHtml(host.innerHTML); };
  host.addEventListener('input',sync); host.addEventListener('blur',sync);
}
function pickImageInto(q){
  var inp=document.createElement('input'); inp.type='file'; inp.accept='image/*,.heic,.heif';
  inp.addEventListener('change',function(){ var f=inp.files&&inp.files[0]; if(f) insertUploadedImage(q,f,null); });
  inp.click();
}
function insertUploadedImage(q,file,replaceEl){
  var range=q.getSelection(true), at=range?range.index:Math.max(0,q.getLength()-1);
  PENDING_UPLOADS++; toast('Uploading photo…');
  return prepImage(file).then(function(ff){ return upload(ff,'stories'); }).then(function(j){
    if(replaceEl){ replaceEl.setAttribute('src',j.url); replaceEl.removeAttribute('data-up'); q.update(); }
    else {
      // put the picture on its own line, then continue typing below it
      var idx=at, lineStart=(at===0)||(q.getText(at-1,1)==='\n');
      if(!lineStart){ q.insertText(idx,'\n','user'); idx++; }
      q.insertEmbed(idx,'image',j.url,'user'); idx++;
      q.insertText(idx,'\n','user');
      q.setSelection(idx+1,0,'silent');
    }
    if(q._sync) q._sync();
    toast('Photo added to the story');
  }).catch(function(e){
    if(replaceEl&&replaceEl.parentNode) replaceEl.parentNode.removeChild(replaceEl);
    if(q._sync) q._sync();
    toast(e.message==='unauthorized'?'Session expired. Sign in again.':'Photo upload failed: '+e.message);
  }).then(function(){ PENDING_UPLOADS=Math.max(0,PENDING_UPLOADS-1); });
}
/* pasted or dragged pictures arrive as base64 — upload them and swap in the real URL */
function uploadInlineDataImages(q){
  Array.prototype.forEach.call(q.root.querySelectorAll('img[src^="data:"]:not([data-up])'),function(img){
    img.setAttribute('data-up','1');
    try{
      var m=(img.getAttribute('src')||'').match(/^data:(image\/[a-z0-9.+-]+);base64,(.*)$/i);
      if(!m){ img.parentNode.removeChild(img); return; }
      var bin=atob(m[2]), arr=new Uint8Array(bin.length); for(var i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
      var ext=(m[1].split('/')[1]||'png').replace('jpeg','jpg');
      insertUploadedImage(q,new File([arr],'pasted.'+ext,{type:m[1]}),img);
    }catch(_){ if(img.parentNode) img.parentNode.removeChild(img); }
  });
}

function today(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function storyIsLive(s){ return !!s && (s.status==='published' || (s.status==='scheduled' && !!s.publish_date && s.publish_date<=today())); }
function storyUrl(s){ return s&&s.slug ? new URL('../stories/?s='+encodeURIComponent(s.slug),location.href).href : ''; }
function copyText(t){ (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Link copied');},function(){prompt('Copy this link',t);}); }

var STATUS_HELP={
  draft:'Only your team can see this. Nothing on the website changes.',
  review:'Ready for someone on the team to read before it goes live. Still hidden from the website.',
  scheduled:'Goes live on the website by itself on the publish date.',
  published:'Live on the website now. It gets its own page, and you can feature it in God Is Moving.'
};

function storyEditor(s){
  s=s||{};
  var isNew=!s.id;
  var partnerOpts=[['','— none —']].concat((DATA.partners||[]).map(function(p){return [p.id,p.name];}));
  var tripOpts=[['','— none —']].concat((DATA.trips||[]).map(function(t){return [t.id,t.name];}));
  var liveUrl=storyUrl(s), live=storyIsLive(s);
  var body=
    (liveUrl?'<div class="story-linkbar'+(live?' live':'')+'"><span class="dotg'+(live?'':' off')+'"></span>'+
      (live?'<b>Live on the website</b>':'<b>Not live yet.</b> Its page will be at')+
      ' <a href="'+esc(liveUrl)+'" target="_blank" rel="noopener">'+esc(liveUrl.replace(/^https?:\/\//,''))+'</a>'+
      '<button type="button" class="btn btn-ghost btn-sm" id="copy-link">Copy link</button></div>':'')+
    fld('Story Title','title',s.title)+
    '<div class="grid3">'+fld('Location','location',s.location)+sel('Region','region',s.region,['','Africa','Asia','Europe','North America','Central America','South America','Global'])+sel('Category','category',s.category,['','Church Planting','Leadership Training','Community Development','Outreach','Discipleship','Mercy & Relief','Trip Report','Ministry Update','NextGen Missions Fund'])+'</div>'+
    imageField('Featured Photo','featured_image',s.featured_image,'stories')+
    '<div class="field"><label>Excerpt</label><textarea name="excerpt" style="min-height:76px">'+esc(s.excerpt||'')+'</textarea><div class="hint">One or two sentences. Shows on the story card and at the top of the story.</div></div>'+
    richField('Story Body','body',s.body)+
    '<div class="grid2">'+sel('Related Partner','partner_id',s.partner_id,partnerOpts)+sel('Related Trip','trip_id',s.trip_id,tripOpts)+'</div>'+
    '<div class="grid2">'+fld('Author','author',s.author)+fld('Publish Date','publish_date',s.publish_date,'date')+'</div>'+
    '<details class="adv"><summary>Search settings (optional)</summary>'+fld('SEO Title','seo_title',s.seo_title)+txt('SEO Description','seo_description',s.seo_description)+'</details>'+
    sel('Status','status',s.status||'draft',[['draft','Draft'],['review','In Review'],['scheduled','Scheduled'],['published','Published']])+
    '<div class="status-help" id="status-help"></div>';
  openDrawer(isNew?'New Story':'Edit Story',body,
    (isNew?'':'<button class="btn btn-ghost" id="del-story" style="margin-right:auto;color:var(--red)">Delete</button>')+
    '<button class="btn btn-ghost" id="preview">👁 Preview</button>'+
    '<button class="btn btn-ghost" onclick="__closeDrawer()">Cancel</button><button class="btn btn-primary" id="save">Save Story</button>');
  var D=$('#drawer-body');
  wireUploader(D); wireRich(D);
  var stSel=D.querySelector('[name=status]');
  function helpUpd(){ $('#status-help').textContent=STATUS_HELP[stSel.value]||''; }
  stSel.addEventListener('change',helpUpd); helpUpd();
  var cl=$('#copy-link'); if(cl) cl.addEventListener('click',function(){ copyText(liveUrl); });
  $('#preview').addEventListener('click',function(){ openStoryPreview(collect()); });
  $('#save').addEventListener('click',function(){
    var btn=this, v=collect();
    if(PENDING_UPLOADS>0){ alert('A photo is still uploading. Give it a second and save again.'); return; }
    if(!v.title){ alert('Give the story a title first.'); return; }
    if(v.status==='scheduled'&&!v.publish_date){ alert('Pick a publish date for a scheduled story.'); return; }
    if(v.status==='published'&&!v.publish_date) v.publish_date=today();
    delete v.slug;
    btn.disabled=true; btn.textContent='Saving…';
    var act=isNew?{action:'create',resource:'stories',values:v}:{action:'update',resource:'stories',id:s.id,values:v};
    api(act).then(function(r){
      if(!r||r.error) throw new Error((r&&r.error)||'Unknown error');
      closeDrawer(); toast('Story saved'+(v.status==='published'?' and published':''));
      if(v.status==='published'&&s.status!=='published') logAct('Story "'+v.title+'" published','story');
      else if(isNew) logAct('New story draft "'+v.title+'" created','story');
      go('stories');
    }).catch(function(e){ btn.disabled=false; btn.textContent='Save Story'; alert('Save failed: '+e.message); });
  });
  var del=$('#del-story'); if(del) del.addEventListener('click',function(){
    if(!confirm('Delete "'+(s.title||'this story')+'"? If it is live, it comes off the website too.')) return;
    api({action:'delete',resource:'stories',id:s.id}).then(function(r){
      if(!r||r.error) throw new Error((r&&r.error)||'Unknown error');
      closeDrawer(); toast('Story deleted'); logAct('Story "'+s.title+'" deleted','story'); go('stories');
    }).catch(function(e){ alert('Delete failed: '+e.message); });
  });
}
window.__closeDrawer=closeDrawer;

/* ---------- STORY PREVIEW (renders exactly like the public site) ---------- */
function imgPath(p){ // command-center is one level deeper than the site root
  if(!p) return '';
  return /^https?:/.test(p) ? p : '../'+p;
}
function nl2p(t){ // turn plain text into <p> if it isn't already HTML
  if(!t) return '<p style="color:#8a8578">Start writing the story body to see it here…</p>';
  if(/<(p|h[1-6]|ul|ol|blockquote|div|br)\b/i.test(t)) return t;
  return t.split(/\n{2,}/).map(function(x){return '<p>'+esc(x.trim()).replace(/\n/g,'<br>')+'</p>';}).join('');
}
var PV_STATE={s:null,mode:'article'};
function openStoryPreview(s){
  PV_STATE.s=s; PV_STATE.mode='article';
  document.querySelectorAll('.pv-tab').forEach(function(t){t.classList.toggle('active',t.dataset.pv==='article');});
  renderPreview();
  document.getElementById('preview-overlay').classList.add('open');
}
function renderPreview(){
  var s=PV_STATE.s||{}, F=document.getElementById('pv-frame');
  var region=[s.location,s.region].filter(Boolean).join(' · ')||'Location · Region';
  var img=imgPath(s.featured_image);
  if(PV_STATE.mode==='article'){
    var meta=[s.category, s.author, s.publish_date].filter(Boolean).join('  ·  ');
    F.innerHTML='<div class="pv-doc">'+
      '<div class="pv-hero" style="background-image:url(\''+esc(img)+'\')">'+
        '<div><div class="pv-region">'+esc(region)+'</div>'+
        '<h1>'+esc(s.title||'Untitled Story')+'</h1>'+
        '<div class="pv-meta">'+esc(meta||'Category · Author')+'</div></div>'+
      '</div>'+
      '<div class="pv-body">'+
        (s.excerpt?'<div class="pv-excerpt">'+esc(s.excerpt)+'</div>':'')+
        '<div class="pv-rich">'+nl2p(s.body)+'</div>'+
        '<div class="pv-foot">Among the Nations · '+esc([s.location,s.region].filter(Boolean).join(', ')||'')+(s.status?'  ·  '+esc(s.status.toUpperCase()):'')+'</div>'+
      '</div>'+
    '</div>';
  } else {
    // God Is Moving card row — show this story alongside the two other published featured stories
    var others=(DATA.stories||[]).filter(function(x){return x.status==='published' && x.title!==s.title;}).slice(0,2);
    var cards=[{story:s,isThis:true}].concat(others.map(function(o){return {story:o,isThis:false};})).slice(0,3);
    F.innerHTML='<div class="pv-cards-wrap"><div class="pv-lab">Stories of Impact</div><h2>God Is Moving</h2>'+
      '<div class="pv-row">'+cards.map(function(c){
        var st=c.story; var rg=[st.location,st.region].filter(Boolean).join(' · ');
        return '<div class="pv-story'+(c.isThis?' this':'')+'">'+
          (c.isThis?'<span class="pv-badge-this">This story</span>':'')+
          '<div class="pv-sph" style="background-image:url(\''+esc(imgPath(st.featured_image))+'\')"></div>'+
          '<span class="pv-sr">'+esc(rg||'Location')+'</span>'+
          '<h3>'+esc(st.title||'Untitled Story')+'</h3>'+
          '<span class="pv-read">Read Story →</span></div>';
      }).join('')+'</div>'+
      '<p style="margin-top:20px;color:#7D6A4F;font-size:.82rem">This is how the card looks in the homepage’s God Is Moving row. Feature it in a slot on the Stories page to make it appear live.</p>'+
    '</div>';
  }
}
(function initPreviewControls(){
  var ov=document.getElementById('preview-overlay'); if(!ov) return;
  document.getElementById('pv-close').addEventListener('click',function(){ov.classList.remove('open');});
  ov.addEventListener('click',function(e){ if(e.target===ov) ov.classList.remove('open'); });
  document.querySelectorAll('.pv-tab').forEach(function(t){
    t.addEventListener('click',function(){
      document.querySelectorAll('.pv-tab').forEach(function(x){x.classList.remove('active');});
      t.classList.add('active'); PV_STATE.mode=t.dataset.pv; renderPreview();
    });
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') ov.classList.remove('open'); });
})();

/* ================= WEBSITE TEXT =================
   Edits the wording of the public pages. Each editable element on a page carries
   data-edit="<key>" (plus data-label, data-edit-type, data-accent); this page reads those
   pages directly, so the form always matches the live site. Saved wording lives in the
   Supabase table atn_site_text and is applied on the site by site-text.js.
   Writes go through the atn_site_text_save() database function, which checks the same
   passphrase the team signs in with. */
var SB_URL='https://raolhzzsbzvevwpjvvcp.supabase.co';
var SB_ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJhb2xoenpzYnp2ZXZ3cGp2dmNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY3NTE0NDIsImV4cCI6MjEwMjMyNzQ0Mn0.anZHWJjvaxSHyeFb7vhu-y4SCtOVak0jhZrXiNma7WM';
var ST_PAGES=[
  {id:'home',label:'Homepage',url:'../'},
  {id:'team',label:'Our Team',url:'../team/'},
  {id:'missionaries',label:'Missionaries',url:'../missionaries/'},
  {id:'stories',label:'Stories page',url:'../stories/'}
];
var ST={page:'home',fields:[],over:{},dirty:{},query:''};
var ST_PAGE_CACHE={};

function sbHeaders(extra){ var h={apikey:SB_ANON,Authorization:'Bearer '+SB_ANON}; if(extra) for(var k in extra) h[k]=extra[k]; return h; }
function stNotReady(){ var e=new Error('not-ready'); e.notReady=true; return e; }
function stFetchOverrides(){
  return fetch(SB_URL+'/rest/v1/atn_site_text?select=key,value,updated_at',{headers:sbHeaders(),cache:'no-store'}).then(function(r){
    if(r.status===404) throw stNotReady();
    if(!r.ok) throw new Error('The saved website text could not be loaded ('+r.status+').');
    return r.json();
  }).then(function(rows){ var m={}; (rows||[]).forEach(function(x){ m[x.key]={value:x.value,at:x.updated_at}; }); return m; });
}
/* show the Website Text menu item only once the database side is switched on */
function stProbe(){
  var show=function(){ var el=document.querySelector('.sb-item[data-view="sitetext"]'); if(el) el.classList.remove('hidden'); };
  stFetchOverrides().then(show).catch(function(e){ if(!e.notReady) show(); });
}

function stNorm(v){
  return String(v==null?'':v).replace(/\r\n?/g,'\n').split('\n').map(function(l){ return l.replace(/[ \t ]+/g,' ').trim(); }).join('\n').replace(/^\n+|\n+$/g,'');
}
function stAccentMatch(n,spec){
  var p=String(spec||'span.hl').split('.');
  if(n.nodeName.toLowerCase()!==(p[0]||'span')) return false;
  for(var i=1;i<p.length;i++) if(!n.classList.contains(p[i])) return false;
  return true;
}
/* page HTML -> the plain wording a person edits (line breaks as new lines, gold accents as *asterisks*) */
function stToMarkup(el){
  var type=el.getAttribute('data-edit-type')||'text', spec=el.getAttribute('data-accent')||'span.hl';
  var sq=function(s){ return String(s||'').replace(/\s+/g,' '); };
  if(type==='lines') return Array.prototype.map.call(el.querySelectorAll('li'),function(li){ return sq(li.textContent).trim(); }).filter(Boolean).join('\n');
  var out='';
  Array.prototype.forEach.call(el.childNodes,function(n){
    if(n.nodeType===3) out+=sq(n.nodeValue);
    else if(n.nodeName==='BR') out+='\n';
    else if(n.nodeType===1) out+=(type==='accent'&&stAccentMatch(n,spec))?'*'+sq(n.textContent).trim()+'*':sq(n.textContent);
  });
  return stNorm(out);
}
/* the same rendering rules site-text.js uses, for the live preview */
function stRender(el,type,spec,value){
  while(el.firstChild) el.removeChild(el.firstChild);
  var v=String(value==null?'':value);
  if(type==='lines'){ v.split('\n').forEach(function(l){ l=l.trim(); if(!l) return; var d=document.createElement('div'); d.textContent=l; el.appendChild(d); }); return; }
  v.split('\n').forEach(function(line,i){
    if(i) el.appendChild(document.createElement('br'));
    if(type!=='accent'){ el.appendChild(document.createTextNode(line)); return; }
    line.split('*').forEach(function(part,j){
      if(!part) return;
      if(j%2){ var p=String(spec||'span.hl').split('.'); var a=document.createElement(p[0]||'span'); a.className=p.slice(1).join(' ')||'hl'; a.classList.add('acc'); a.textContent=part; el.appendChild(a); }
      else el.appendChild(document.createTextNode(part));
    });
  });
}

function stLoadPage(pg){
  if(ST_PAGE_CACHE[pg.id]) return Promise.resolve(ST_PAGE_CACHE[pg.id]);
  return fetch(pg.url,{cache:'no-store'}).then(function(r){
    if(!r.ok) throw new Error('The '+pg.label+' page could not be opened ('+r.status+').');
    return r.text();
  }).then(function(html){
    var doc=new DOMParser().parseFromString(html,'text/html');
    var out=[], seen={};
    Array.prototype.forEach.call(doc.querySelectorAll('[data-edit]'),function(el){
      var key=el.getAttribute('data-edit');
      if(seen[key]) return; seen[key]=1;
      if(pg.id!=='home'&&key.indexOf('footer.')===0) return; // the shared footer is edited once, on the Homepage tab
      var sec=el.closest('[data-edit-section]');
      out.push({key:key,label:el.getAttribute('data-label')||key,type:el.getAttribute('data-edit-type')||'text',
        accent:el.getAttribute('data-accent')||'span.hl',section:sec?sec.getAttribute('data-edit-section'):'More text',
        anchor:sec&&sec.id?sec.id:'',def:stToMarkup(el)});
    });
    ST_PAGE_CACHE[pg.id]=out;
    return out;
  });
}

function stField(key){ return ST.fields.filter(function(f){ return f.key===key; })[0]; }
function stSaved(f){ return ST.over[f.key]?stNorm(ST.over[f.key].value):f.def; }
function stDirtyCount(){ return Object.keys(ST.dirty).length; }
function stCanLeave(){
  if(CUR!=='sitetext'||!stDirtyCount()) return true;
  if(confirm('You have text changes that are not saved yet. Leave without saving them?')){ ST.dirty={}; return true; }
  return false;
}
window.addEventListener('beforeunload',function(e){ if(CUR==='sitetext'&&stDirtyCount()){ e.preventDefault(); e.returnValue=''; } });

function stHead(){ return '<div class="page-head"><h1>Website Text</h1><p>Change the wording on your website. When you save, the new wording is live right away.</p></div>'; }

function renderSiteText(C){
  var pg=ST_PAGES.filter(function(p){ return p.id===ST.page; })[0]||ST_PAGES[0];
  C.innerHTML=stHead()+'<div class="loading">Loading the '+esc(pg.label)+' text…</div>';
  Promise.all([stFetchOverrides(),stLoadPage(pg)]).then(function(res){
    if(CUR!=='sitetext'||ST.page!==pg.id) return; /* user moved on before this loaded */
    ST.over=res[0]; ST.fields=res[1]; ST.dirty={};
    stDraw(C,pg);
  }).catch(function(e){
    if(CUR!=='sitetext') return;
    if(e&&e.notReady){
      C.innerHTML=stHead()+'<div class="panel st-msg"><h3>Almost ready</h3><p>Website text editing is being switched on by Williams Digital. Nothing for you to do. This page will work once it is on.</p></div>';
      return;
    }
    C.innerHTML=stHead()+'<div class="panel st-msg"><h3>Could not load the website text</h3><p>'+esc(e&&e.message||'Something went wrong.')+' Check your connection and try again.</p><button class="btn btn-ghost btn-sm" id="st-retry">Try again</button></div>';
    $('#st-retry').addEventListener('click',function(){ renderSiteText(C); });
  });
}

function stFieldHtml(f){
  var saved=stSaved(f);
  var wide=!f.row&&(f.type!=='text'||f.def.length>70||f.def.indexOf('\n')>-1);
  var id='st-'+f.key.replace(/[^a-z0-9]/gi,'-');
  return '<div class="st-field'+(wide?' wide':'')+(f.row?' '+f.row:'')+'" data-key="'+esc(f.key)+'">'+
    '<div class="st-flabel"><label for="'+id+'">'+esc(f.label)+'</label>'+
      (f.type==='accent'?'<span class="st-tag gold">Gold accent</span>':'')+'</div>'+
    '<textarea class="st-input" id="'+id+'" rows="1" spellcheck="true">'+esc(saved)+'</textarea>'+
    (f.type==='accent'?'<div class="st-acc"><button type="button" class="st-goldbtn" title="Make the selected words gold italic"><i>Aa</i> Gold accent</button><div class="st-prev" aria-label="Preview"></div></div>':'')+
    (f.type==='lines'?'<div class="st-hint">One name per line.</div>':'')+
    '<div class="st-meta"><span class="st-tag edited" hidden>Edited</span><span class="st-tag unsaved" hidden>Not saved</span>'+
      '<button type="button" class="st-reset" hidden>Use original</button></div>'+
    '<div class="st-orig" hidden><b>Original:</b> <span></span></div>'+
  '</div>';
}

function stDraw(C,pg){
  var groups=[], by={};
  ST.fields.forEach(function(f){
    if(!by[f.section]){ by[f.section]={name:f.section,anchor:f.anchor,fields:[]}; groups.push(by[f.section]); }
    by[f.section].fields.push(f);
  });
  groups.forEach(function(g){ g.fields.forEach(function(f,i){
    f.row='';
    var mid=/\.joiner$/.test(f.key);
    if(mid) f.row='tri-mid';
    else if(g.fields[i+1]&&/\.joiner$/.test(g.fields[i+1].key)) f.row='tri-start';
    else if(g.fields[i-1]&&/\.joiner$/.test(g.fields[i-1].key)) f.row='tri-end';
  }); });
  var y=window.scrollY;
  C.innerHTML=stHead()+
    '<div class="tabs st-tabs">'+ST_PAGES.map(function(p){ return '<button class="tab'+(p.id===pg.id?' active':'')+'" data-stpage="'+p.id+'">'+esc(p.label)+'</button>'; }).join('')+'</div>'+
    '<div class="st-tools"><label class="st-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'+
      '<input id="st-q" type="search" placeholder="Find text on this page" value="'+esc(ST.query)+'" aria-label="Find text on this page"></label>'+
      '<a class="btn btn-ghost btn-sm" href="'+pg.url+'" target="_blank" rel="noopener">Open '+esc(pg.label)+' ↗</a></div>'+
    '<p class="st-help">Change any wording below, then press <b>Save changes</b>. Press Enter for a new line. On fields marked <span class="st-tag gold">Gold accent</span>, select words and press the Gold accent button to show them in gold italic. That puts *asterisks* around them.</p>'+
    (groups.length?groups.map(function(g){
      var edited=g.fields.filter(function(f){ return ST.over[f.key]; }).length;
      return '<section class="panel st-sec" data-sec="'+esc(g.name)+'">'+
        '<div class="panel-head"><h3>'+esc(g.name)+'</h3><span class="st-sec-meta">'+(edited?edited+' edited':'')+'</span>'+
        '<a class="link" href="'+pg.url+(g.anchor?'#'+g.anchor:'')+'" target="_blank" rel="noopener">View on site ↗</a></div>'+
        '<div class="st-fields">'+g.fields.map(stFieldHtml).join('')+'</div></section>';
    }).join(''):'<div class="panel st-msg"><p>This page has no editable text yet.</p></div>')+
    '<p class="st-nomatch" id="st-nomatch" hidden>No text on this page matches your search.</p>'+
    '<div class="st-bar" id="st-bar" role="region" aria-label="Unsaved changes"><span id="st-count"></span><span class="st-err" id="st-err"></span>'+
      '<div class="st-bar-btns"><button class="btn btn-ghost btn-sm" id="st-discard">Discard</button><button class="btn btn-primary btn-sm" id="st-save">Save changes</button></div></div>';
  window.scrollTo(0,y);

  Array.prototype.forEach.call(C.querySelectorAll('.st-field'),function(box){
    var f=stField(box.dataset.key), ta=$('.st-input',box);
    stSync(box,f);
    ta.addEventListener('input',function(){ stChanged(box,f); });
    $('.st-reset',box).addEventListener('click',function(){ ta.value=f.def; stChanged(box,f); ta.focus(); });
    var gold=$('.st-goldbtn',box);
    if(gold) gold.addEventListener('click',function(){
      var a=ta.selectionStart, b=ta.selectionEnd, v=ta.value;
      if(a===b){ ta.value=v.slice(0,a)+'**'+v.slice(b); ta.setSelectionRange(a+1,a+1); }
      else { var sel=v.slice(a,b), lead=sel.match(/^\s*/)[0], tail=sel.match(/\s*$/)[0], core=sel.trim(); ta.value=v.slice(0,a)+lead+'*'+core+'*'+tail+v.slice(b); ta.setSelectionRange(a+lead.length,a+lead.length+core.length+2); }
      ta.focus(); stChanged(box,f);
    });
  });
  Array.prototype.forEach.call(C.querySelectorAll('[data-stpage]'),function(t){ t.addEventListener('click',function(){
    if(t.dataset.stpage===ST.page||!stCanLeave()) return;
    ST.page=t.dataset.stpage; ST.query=''; renderSiteText(C);
  }); });
  $('#st-q').addEventListener('input',function(){ ST.query=this.value; stFilter(C); });
  $('#st-discard').addEventListener('click',function(){ if(confirm('Throw away the changes you have not saved?')){ ST.dirty={}; stDraw(C,pg); } });
  $('#st-save').addEventListener('click',function(){ stSave(C,pg); });
  stFilter(C); stBar();
}

function stGrow(ta){ ta.style.height='auto'; ta.style.height=(ta.scrollHeight+2)+'px'; }
function stSync(box,f){
  var ta=$('.st-input',box), v=stNorm(ta.value), saved=stSaved(f), dirty=Object.prototype.hasOwnProperty.call(ST.dirty,f.key);
  box.classList.toggle('is-dirty',dirty);
  $('.st-tag.unsaved',box).hidden=!dirty;
  $('.st-tag.edited',box).hidden=dirty||!ST.over[f.key];
  $('.st-reset',box).hidden=(v===f.def);
  var orig=$('.st-orig',box); orig.hidden=(v===f.def); $('span',orig).textContent=f.def||'(empty)';
  var meta=$('.st-meta',box); meta.hidden=!Array.prototype.some.call(meta.children,function(c){ return !c.hidden; });
  var prev=$('.st-prev',box); if(prev) stRender(prev,f.type,f.accent,v);
  stGrow(ta);
}
function stChanged(box,f){
  var v=stNorm($('.st-input',box).value);
  if(v!==stSaved(f)) ST.dirty[f.key]=v; else delete ST.dirty[f.key];
  stSync(box,f); stBar();
}
function stBar(){
  var n=stDirtyCount(), bar=$('#st-bar'); if(!bar) return;
  bar.classList.toggle('show',n>0);
  $('#st-count').textContent=n===1?'1 change not saved':n+' changes not saved';
  if(!n) $('#st-err').textContent='';
}
function stFilter(C){
  var q=ST.query.trim().toLowerCase(), any=false;
  Array.prototype.forEach.call(C.querySelectorAll('.st-sec'),function(sec){
    var shown=0;
    Array.prototype.forEach.call(sec.querySelectorAll('.st-field'),function(box){
      var f=stField(box.dataset.key);
      var hit=!q||(f.label+' '+f.def+' '+$('.st-input',box).value+' '+sec.dataset.sec).toLowerCase().indexOf(q)>-1;
      box.hidden=!hit; if(hit) shown++;
    });
    sec.hidden=!shown; if(shown) any=true;
  });
  var nm=$('#st-nomatch'); if(nm) nm.hidden=any||!q;
  // textareas that were hidden have no height yet
  Array.prototype.forEach.call(C.querySelectorAll('.st-field:not([hidden]) .st-input'),stGrow);
}

function stSave(C,pg){
  var keys=Object.keys(ST.dirty); if(!keys.length) return;
  var changes=keys.map(function(k){ var f=stField(k), v=ST.dirty[k]; return {key:k,value:v===f.def?null:v}; });
  var empty=changes.filter(function(c){ return c.value===''; }).map(function(c){ return stField(c.key).label; });
  if(empty.length&&!confirm((empty.length===1?'"'+empty[0]+'" is empty':empty.length+' fields are empty')+', so that text will disappear from the website. Save anyway?')) return;
  var btn=$('#st-save'); btn.disabled=true; btn.textContent='Saving…'; $('#st-err').textContent='';
  fetch(SB_URL+'/rest/v1/rpc/atn_site_text_save',{method:'POST',headers:sbHeaders({'Content-Type':'application/json'}),body:JSON.stringify({p_pass:pass,p_changes:changes})})
    .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){
      if(!r.ok){
        if(r.status===404) throw new Error('Website text saving is not switched on yet.');
        if(r.status===403||j.code==='28P01') throw new Error('This passphrase is not allowed to change website text. Ask Williams Digital to check it.');
        throw new Error(j.message||('Saving failed ('+r.status+').'));
      }
      return j;
    }); })
    .then(function(){
      var now=new Date().toISOString();
      changes.forEach(function(c){ if(c.value===null) delete ST.over[c.key]; else ST.over[c.key]={value:c.value,at:now}; });
      ST.dirty={};
      stDraw(C,pg);
      toast(changes.length===1?'Saved. The new wording is live on your website.':'Saved '+changes.length+' changes. The new wording is live on your website.');
      var names=changes.map(function(c){ var f=stField(c.key); return f.section+': '+f.label+(c.value===null?' (original)':''); });
      logAct('Website text updated ('+pg.label+'): '+names.slice(0,4).join('; ')+(names.length>4?'; and '+(names.length-4)+' more':''),'site');
    })
    .catch(function(e){ btn.disabled=false; btn.textContent='Save changes'; $('#st-err').textContent=e.message||'Saving failed. Try again.'; });
}

/* ================= WEBSITE STATS =================
   Anonymous visit counts for the public site. The pages log one row per page view (../stats.js)
   and atn-cc returns the totals. Needs ~/wd-atn/supabase/site-stats.sql to have been run once;
   until then the menu item stays hidden (same idea as Website Text). */
var WS={days:30};
var WS_PAGES={'/':'Home','/missionaries/':'Missionaries','/team/':'Our Team','/stories/':'Stories'};
var WS_SRC=[[/(^|\.)google\./,'Google'],[/(^|\.)bing\.com$/,'Bing'],[/(^|\.)duckduckgo\.com$/,'DuckDuckGo'],[/(^|\.)yahoo\.com$/,'Yahoo'],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/,'Facebook'],[/(^|\.)instagram\.com$/,'Instagram'],[/(^|\.)(linkedin\.com|lnkd\.in)$/,'LinkedIn'],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/,'X (Twitter)'],[/(^|\.)youtube\.com$/,'YouTube'],[/(^|\.)qgiv\.com$/,'Qgiv giving page'],
  [/(^|\.)missionexus\.org$/,'Missio Nexus'],[/(^|\.)williamsdigital\.io$/,'Williams Digital']];
var WS_DEV={phone:'Phone',tablet:'Tablet',desktop:'Computer'};
function wsShowNav(){ var el=document.querySelector('.sb-item[data-view="stats"]'); if(el) el.classList.remove('hidden'); }
function wsProbe(){ api({action:'stats',days:1}).then(function(r){ if(r&&r.stats) wsShowNav(); }).catch(function(){}); }
function wsNum(n){ return (+n||0).toLocaleString(); }
function wsPlural(n,one,many){ return wsNum(n)+' '+((+n===1)?one:many); }
function wsDate(iso,opt){ var d=new Date(String(iso).slice(0,10)+'T00:00:00'); return d.toLocaleDateString(undefined,opt||{month:'short',day:'numeric'}); }
function wsPageName(path){
  if(WS_PAGES[path]) return WS_PAGES[path];
  var m=/^\/stories\/\?s=(.+)$/.exec(path||'');
  if(m){ var st=(DATA.stories||[]).filter(function(s){return s.slug===m[1];})[0]; return 'Story: '+(st?st.title:m[1].replace(/-/g,' ')); }
  return path;
}
function wsSource(ref){
  if(!ref||ref==='Direct') return 'Direct (typed the address, a text message or a bookmark)';
  for(var i=0;i<WS_SRC.length;i++) if(WS_SRC[i][0].test(ref)) return WS_SRC[i][1];
  return ref;
}
/* a round number at or above the busiest day, so the gridlines read cleanly */
function wsNiceMax(m){
  if(m<=4) return 4;
  var p=Math.pow(10,Math.floor(Math.log(m)/Math.LN10)), f=m/p;
  return (f<=1?1:f<=2?2:f<=4?4:f<=5?5:f<=8?8:10)*p;
}
function wsRank(rows,empty){
  if(!rows.length) return '<div class="ws-none">'+esc(empty)+'</div>';
  var max=Math.max.apply(null,rows.map(function(r){return r.n;}))||1;
  return rows.map(function(r){
    return '<div class="ws-row"><div class="ws-row-top"><span class="ws-row-lab">'+esc(r.label)+'</span><span class="ws-row-val mono">'+esc(r.val)+'</span></div>'+
      '<div class="ws-track"><div class="ws-fill" style="width:'+Math.max(1.5,r.n/max*100).toFixed(1)+'%"></div></div></div>';
  }).join('');
}
function wsHead(){
  return '<div class="page-head ws-head"><div><h1>Website Stats</h1><p>How many people are visiting atnmissions.org, what they read and how they found you.</p></div>'+
    '<div class="ws-range" role="group" aria-label="Time range">'+[7,30,90].map(function(n){
      return '<button type="button" class="btn btn-sm '+(WS.days===n?'btn-dark':'btn-ghost')+'" data-days="'+n+'" aria-pressed="'+(WS.days===n)+'">'+n+' days</button>';
    }).join('')+'</div></div>';
}
function renderStats(C){
  C.innerHTML=wsHead()+'<div class="loading">Loading…</div>';
  var want=WS.days;
  var needStories=DATA.stories?Promise.resolve():loadOverview().catch(function(){});
  Promise.all([api({action:'stats',days:want}),needStories]).then(function(res){
    if(CUR.split(':')[0]!=='stats'||WS.days!==want) return;
    var r=res[0];
    if(!r||!r.stats){ C.innerHTML=wsHead()+'<div class="shell"><h2>Website stats are not switched on yet</h2><p>Williams Digital needs to turn on visit counting for the site. Nothing is being counted yet.</p></div>'; wsWire(C); return; }
    wsDraw(C,r.stats);
  }).catch(handleErr);
}
function wsWire(C){
  Array.prototype.forEach.call(C.querySelectorAll('[data-days]'),function(b){
    b.addEventListener('click',function(){ WS.days=+b.dataset.days; renderStats(C); });
  });
}
function wsDraw(C,s){
  var T=s.totals||{}, TT=s.today_totals||{}, days=s.by_day||[];
  var visits=+T.visits||0, views=+T.views||0, fresh=+T.new_visitors||0;
  var since=s.tracking_since?wsDate(s.tracking_since,{month:'long',day:'numeric',year:'numeric'}):'';
  var stat=function(cls,lab,val,sub){ return '<div class="scard '+cls+'"><div class="lab">'+lab+'</div><div class="val">'+val+'</div><div class="sub">'+sub+'</div></div>'; };
  var tiles='<div class="stat-row">'+
    stat('accent','Visits',wsNum(visits),'in the last '+s.days+' days')+
    stat('','Pages Viewed',wsNum(views),visits?((views/visits).toFixed(1)+' pages per visit'):'in the last '+s.days+' days')+
    stat('','First-Time Visitors',wsNum(fresh),visits?(Math.round(fresh/visits*100)+'% of visits'):'new to the site')+
    stat('','Today',wsNum(TT.visits),wsPlural(TT.views,'page viewed','pages viewed')+' so far')+
  '</div>';

  var body;
  if(!views){
    body='<div class="panel"><div class="ws-empty"><h3>No visits counted yet</h3><p>'+(since?'Counting started on '+esc(since)+'. ':'Counting starts with the first visit. ')+
      'Numbers show up here as people visit atnmissions.org. Try a longer time range if you expected to see some.</p></div></div>';
  } else {
    var max=wsNiceMax(Math.max.apply(null,days.map(function(d){return +d.visits||0;})));
    var thin=days.length>45;
    var cols=days.map(function(d,i){
      var v=+d.visits||0;
      return '<div class="ws-col" data-i="'+i+'"><div class="ws-bar" style="height:'+(v/max*100).toFixed(2)+'%"></div></div>';
    }).join('');
    var grid=[1,.5,0].map(function(f){ return '<div class="ws-grid" style="bottom:'+(f*100)+'%"><span class="mono">'+wsNum(Math.round(max*f))+'</span></div>'; }).join('');
    var mid=days[Math.floor((days.length-1)/2)];
    var xl='<div class="ws-x"><span>'+esc(wsDate(days[0].d))+'</span>'+(days.length>2?'<span>'+esc(wsDate(mid.d))+'</span>':'')+'<span>Today</span></div>';
    var table='<details class="ws-table"><summary>See the numbers for each day</summary><div class="ws-table-scroll"><table><thead><tr><th>Day</th><th class="right">Visits</th><th class="right">Pages viewed</th></tr></thead><tbody>'+
      days.slice().reverse().map(function(d){ return '<tr><td>'+esc(wsDate(d.d,{weekday:'short',month:'short',day:'numeric'}))+'</td><td class="right mono">'+wsNum(d.visits)+'</td><td class="right mono">'+wsNum(d.views)+'</td></tr>'; }).join('')+
      '</tbody></table></div></details>';
    var pages=(s.pages||[]).map(function(p){ return {label:wsPageName(p.path),n:+p.views||0,val:wsNum(p.views)}; });
    var srcMap={}, srcOrder=[];
    (s.sources||[]).forEach(function(x){ var k=wsSource(x.ref); if(!(k in srcMap)){ srcMap[k]=0; srcOrder.push(k); } srcMap[k]+=(+x.visits||0); });
    var sources=srcOrder.map(function(k){ return {label:k,n:srcMap[k],val:wsNum(srcMap[k])}; }).sort(function(a,b){return b.n-a.n;});
    var dv=(s.devices||[]), dtot=dv.reduce(function(a,x){return a+(+x.visits||0);},0)||1;
    var devices=dv.map(function(x){ var n=+x.visits||0; return {label:WS_DEV[x.device]||x.device,n:n,val:Math.round(n/dtot*100)+'% · '+wsNum(n)}; });
    body=
      '<div class="panel"><div class="panel-head"><h3>Visits each day</h3><span class="muted" style="font-size:.8rem">Last '+s.days+' days</span></div>'+
        '<div class="ws-chart"><div class="ws-plot'+(thin?' thin':'')+'" id="ws-plot">'+grid+'<div class="ws-cols">'+cols+'</div><div class="ws-tip" id="ws-tip" hidden></div></div>'+xl+table+'</div></div>'+
      '<div class="grid-2 ws-lists" style="margin-top:20px">'+
        '<div class="panel"><div class="panel-head"><h3>Most-viewed pages</h3><span class="muted" style="font-size:.8rem">Pages viewed</span></div><div class="ws-list">'+wsRank(pages,'No pages viewed in this time range.')+'</div></div>'+
        '<div>'+
          '<div class="panel"><div class="panel-head"><h3>How visitors found the site</h3><span class="muted" style="font-size:.8rem">Visits</span></div><div class="ws-list">'+wsRank(sources,'No visits in this time range.')+'</div></div>'+
          '<div class="panel" style="margin-top:20px"><div class="panel-head"><h3>What they used</h3><span class="muted" style="font-size:.8rem">Share of visits</span></div><div class="ws-list">'+wsRank(devices,'No visits in this time range.')+'</div></div>'+
        '</div>'+
      '</div>';
  }
  C.innerHTML=wsHead()+tiles+body+
    '<p class="ws-note">'+(since?'Counting started on '+esc(since)+'. ':'')+'A visit is one person coming to the site; pages viewed counts every page they opened. '+
    'Counting is anonymous: no names, no IP addresses and no cookies. Visits from a browser that has signed in to this Command Center are left out, so your own team does not inflate the numbers.</p>';
  wsWire(C);

  var plot=$('#ws-plot'), tip=$('#ws-tip'); if(!plot) return;
  function showTip(col){
    var d=days[+col.dataset.i]; if(!d) return;
    Array.prototype.forEach.call(plot.querySelectorAll('.ws-col.on'),function(c){c.classList.remove('on');});
    col.classList.add('on');
    tip.innerHTML='<b>'+esc(wsDate(d.d,{weekday:'short',month:'short',day:'numeric'}))+'</b><span>'+wsPlural(d.visits,'visit','visits')+'</span><span>'+wsPlural(d.views,'page viewed','pages viewed')+'</span>';
    tip.hidden=false;
    var pr=plot.getBoundingClientRect(), cr=col.getBoundingClientRect(), tw=tip.offsetWidth;
    var x=cr.left-pr.left+cr.width/2-tw/2; x=Math.max(0,Math.min(pr.width-tw,x));
    tip.style.left=x+'px';
  }
  function hideTip(){ tip.hidden=true; Array.prototype.forEach.call(plot.querySelectorAll('.ws-col.on'),function(c){c.classList.remove('on');}); }
  plot.addEventListener('mousemove',function(e){ var c=e.target.closest&&e.target.closest('.ws-col'); if(c) showTip(c); });
  plot.addEventListener('click',function(e){ var c=e.target.closest&&e.target.closest('.ws-col'); if(c) showTip(c); });
  plot.addEventListener('mouseleave',hideTip);
}

/* ---------- activity ---------- */
function logAct(message,kind){ api({action:'log',message:message,kind:kind||'info'}).catch(function(){}); }

/* ---------- errors ---------- */
function handleErr(e){
  if(e&&e.message==='unauthorized'){ sessionStorage.removeItem(PASS_KEY); location.reload(); return; }
  $('#content').innerHTML='<div class="loading">Something went wrong. <button class="btn btn-ghost btn-sm" onclick="location.reload()">Retry</button></div>';
}

/* ---------- GATE ---------- */
function unlock(p){
  pass=p;
  return api({action:'overview'}).then(function(){
    sessionStorage.setItem(PASS_KEY,p);
    try{ localStorage.setItem('atn-team','1'); }catch(e){} /* ../stats.js skips this browser */
    $('#gate').classList.add('hidden'); $('#app').classList.remove('hidden');
    renderNav(); stProbe(); wsProbe(); go('overview'); return true;
  }).catch(function(){ $('#gate-err').textContent='Incorrect passphrase.'; return false; });
}
$('#gate-btn').addEventListener('click',function(){ var v=$('#gate-input').value.trim(); if(v)unlock(v); });
$('#gate-input').addEventListener('keydown',function(e){ if(e.key==='Enter'){var v=$('#gate-input').value.trim();if(v)unlock(v);} });
$('#menu-btn').addEventListener('click',function(){ $('#sidebar').classList.toggle('open'); });
$('#signout').addEventListener('click',function(e){e.preventDefault();sessionStorage.removeItem(PASS_KEY);location.reload();});
$('#gate-input').focus();
var saved=sessionStorage.getItem(PASS_KEY); if(saved) unlock(saved);
})();
