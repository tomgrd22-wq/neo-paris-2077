/* NEO-PARIS 2077 — déconnexion d'un joueur par le MJ (kick.js)
   Le MJ publie spectre_kick_v1_<code>/<rôle> = {t:horodatage}.
   Chaque page joueur écoute ce sujet : à réception d'un ordre récent, elle
   affiche un écran « déconnecté par le MJ » et ramène au portail, qui
   ferme la session (Firebase). */
(function(){
if(window.__npKick)return;window.__npKick=1;
var path=location.pathname;
var PORTAL=!/\/(personnages|outils-session|activites|missions|lore|dossiers|fiches|minijeux|ambiance|guide)\//.test(path)&&/(\/|index\.html)$/.test(path);
var ROLES=/^(tamuro|kiki|keiyo|fury|hunter|moon)$/;
var LOADED=Date.now(),FRESH=60*1000;
function norm(c){return String(c||'').trim().toLowerCase().replace(/\s+/g,'_');}
function qp(k){try{return new URLSearchParams(location.search).get(k);}catch(e){return null;}}
function ident(){
  var r=null,c=null;
  try{if(PORTAL){var u=window.currentUserData;if(!u||!u.approved||u.isMJ)return null;r=u.role;c=window.getSessionCode&&getSessionCode();}}catch(e){}
  if(!PORTAL){
    try{if(typeof window.role==='string')r=window.role;}catch(e){}
    r=r||qp('role');c=(window.sCode)||qp('code');
    if(!r||!c){try{var i=JSON.parse(localStorage.getItem('np_ident'));if(i){r=r||i.role;c=c||i.code;}}catch(e){}}
  }
  if(r==='moon')r='hunter';
  if(!r||!ROLES.test(r)||!c)return null;
  return {r:r,c:norm(c)};
}
function withMqtt(cb){
  if(window.mqtt)return cb();
  var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mqtt/dist/mqtt.min.js';s.onload=cb;document.head.appendChild(s);
}
var cur=null,mc=null;
function screen(){
  if(document.getElementById('np-kicked'))return;
  var d=document.createElement('div');d.id='np-kicked';
  d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(4,4,8,.96);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;font-family:"Share Tech Mono",monospace;color:#fff;text-align:center;padding:20px';
  d.innerHTML='<div style="font-size:54px">⏏</div><div style="font:900 20px Orbitron,monospace;letter-spacing:4px;color:#ff2040;text-shadow:0 0 16px rgba(255,32,64,.6)">DÉCONNECTÉ PAR LE MJ</div><div style="font-size:13px;opacity:.7;letter-spacing:1px">Ta session a été fermée. Reconnecte-toi depuis le portail si le MJ te le demande.</div><div id="np-kick-c" style="font-size:12px;color:#ff8090"></div>';
  document.body.appendChild(d);
}
function act(){
  screen();
  if(PORTAL){var go=function(){if(typeof window.doLogout==='function'){doLogout();setTimeout(function(){var e=document.getElementById('np-kicked');if(e)e.remove();},2500);}else setTimeout(go,300);};setTimeout(go,1200);return;}
  /* page d'outil : retour au portail, qui ferme la session */
  var root=location.pathname.replace(/\/(personnages|outils-session|activites|missions|lore|dossiers|fiches|minijeux(\/jeux)?|ambiance|guide)\/[^\/]*$/,'/');
  var n=3,el=document.getElementById('np-kick-c');
  var iv=setInterval(function(){if(el)el.textContent='Retour au portail dans '+n+' s…';if(n--<=0){clearInterval(iv);location.href=root+'index.html?kicked=1';}},1000);
}
function listen(){
  var id=ident();
  if(!id){setTimeout(listen,1500);return;}
  if(cur&&cur.r===id.r&&cur.c===id.c)return;
  cur=id;var T='spectre_kick_v1_'+id.c+'/'+id.r;
  withMqtt(function(){
    try{if(mc)mc.end(true);}catch(e){}
    mc=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:'kick'+Date.now()+Math.random().toString(36).slice(2,5),clean:true,reconnectPeriod:5000});
    mc.on('connect',function(){mc.subscribe(T);});
    mc.on('message',function(t,p){
      if(t!==T||!p||!p.length)return;var d;try{d=JSON.parse(p.toString());}catch(e){return;}
      if(!d||!d.t||Date.now()-d.t>FRESH)return;                 /* ordre trop ancien */
      var K='np_kick_seen_'+id.c+'_'+id.r,seen=0;try{seen=+localStorage.getItem(K)||0;}catch(e){}
      if(d.t<=seen)return;                                         /* déjà appliqué */
      try{localStorage.setItem(K,String(d.t));}catch(e){}
      act();
    });
  });
}
/* portail : ouverture après un renvoi depuis une page d'outil → fermer la session */
if(PORTAL&&qp('kicked')==='1'){
  screen();
  var lo=function(){if(window.auth&&typeof window.doLogout==='function'&&window.currentUserData!==undefined){doLogout();history.replaceState(null,'',location.pathname);setTimeout(function(){var e=document.getElementById('np-kicked');if(e)e.remove();},2500);}else setTimeout(lo,300);};
  setTimeout(lo,800);
}

/* ═══ Anti-console (joueurs uniquement) ═══
   Impossible à rendre infaillible dans un navigateur, mais : raccourcis des
   outils de développement bloqués, clic droit « Inspecter » retiré, et si la
   console est ouverte quand même → écran bloqué + le MJ est prévenu. */
function guardOn(){return !!ident();}
function warn(t){var w=document.getElementById('np-guard-w');if(!w){w=document.createElement('div');w.id='np-guard-w';w.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483646;background:#1a0408;border:1px solid #ff2040;color:#ff8090;border-radius:8px;padding:8px 14px;font:700 12px "Share Tech Mono",monospace;letter-spacing:1px;pointer-events:none';document.body.appendChild(w);}w.textContent=t;w.style.display='block';clearTimeout(w._t);w._t=setTimeout(function(){w.style.display='none';},1800);}
document.addEventListener('keydown',function(e){
  if(!guardOn())return;var k=(e.key||'').toUpperCase(),c=e.ctrlKey||e.metaKey;
  if(e.key==='F12'||(c&&e.shiftKey&&/^[IJCK]$/.test(k))||(e.metaKey&&e.altKey&&/^[IJCU]$/.test(k))||(c&&!e.shiftKey&&k==='U')){e.preventDefault();e.stopPropagation();warn('🚫 Outils de développement désactivés');}
},true);
document.addEventListener('contextmenu',function(e){
  if(!guardOn())return;var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  e.preventDefault();
},true);
var caughtOnce=false,cleanSince=0;
function report(){
  var id=ident();if(!id)return;
  withMqtt(function(){try{var m=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:'grd'+Date.now(),clean:true});m.on('connect',function(){m.publish('spectre_tools_v1_'+id.c+'/ev',JSON.stringify({t:Date.now(),role:id.r,txt:'⚠ a ouvert la console du navigateur ('+(document.title||location.pathname)+')'}),{qos:0},function(){setTimeout(function(){m.end();},400);});});}catch(e){}});
}
function block(on){
  var b=document.getElementById('np-guard');
  if(on&&!b){b=document.createElement('div');b.id='np-guard';b.style.cssText='position:fixed;inset:0;z-index:2147483646;background:rgba(4,4,8,.97);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;font-family:"Share Tech Mono",monospace;color:#fff;text-align:center;padding:20px';
    b.innerHTML='<div style="font-size:50px">🚫</div><div style="font:900 18px Orbitron,monospace;letter-spacing:3px;color:#ff2040">CONSOLE INTERDITE</div><div style="font-size:13px;opacity:.75;max-width:420px;line-height:1.6">Les outils de développement sont ouverts. Ferme-les pour continuer à jouer.<br>Le MJ a été prévenu.</div>';document.body.appendChild(b);}
  else if(!on&&b)b.remove();
}
setInterval(function(){
  if(!guardOn()){block(false);return;}
  var t0=performance.now();
  debugger; /* ne s'arrête QUE si la console est ouverte */
  var open=performance.now()-t0>120;
  if(open){cleanSince=0;block(true);if(!caughtOnce){caughtOnce=true;report();}}
  else{if(!cleanSince)cleanSince=Date.now();if(Date.now()-cleanSince>1500)block(false);}
},1000);

/* ═══ Fermeture du site par le MJ ═══
   Sujet retenu spectre_site_v1/etat = {closed:true|false,msg,t}. Tant qu'il est
   fermé, toutes les pages affichent un écran « site fermé », sauf pour le MJ. */
var SITE={closed:false,msg:''},mjLogin=false;
function isMjNow(){
  try{if(PORTAL){var u=window.currentUserData;return !!(u&&u.isMJ);}}catch(e){}
  try{if(window.role==='mj')return true;}catch(e){}
  return qp('role')==='mj';
}
function siteRender(){
  var o=document.getElementById('np-closed');
  var loggedOut=PORTAL&&!window.currentUserData;
  var show=SITE.closed&&!isMjNow()&&!(mjLogin&&loggedOut);
  if(!show){if(o)o.remove();return;}
  if(!o){o=document.createElement('div');o.id='np-closed';
    o.style.cssText='position:fixed;inset:0;z-index:2147483645;background:radial-gradient(ellipse at center,#14060a,#030305 70%);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;font-family:"Share Tech Mono",monospace;color:#fff;text-align:center;padding:24px';
    document.body.appendChild(o);}
  o.innerHTML='<div style="font-size:56px;filter:drop-shadow(0 0 18px rgba(255,32,64,.6))">🔌</div><div style="font:900 22px Orbitron,monospace;letter-spacing:5px;color:#ff2040;text-shadow:0 0 18px rgba(255,32,64,.6)">RÉSEAU HORS LIGNE</div>'
    +'<div style="font-size:14px;opacity:.8;max-width:460px;line-height:1.7">'+(SITE.msg?String(SITE.msg).replace(/[<>&]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[c];}):'Le MJ a fermé l\'accès au site. Reviens plus tard.')+'</div>'
    +(PORTAL&&!window.currentUserData?'<a id="np-mjlogin" style="margin-top:30px;font-size:10px;letter-spacing:2px;color:rgba(255,255,255,.3);cursor:pointer;text-decoration:underline">accès MJ</a>':'');
  var a=document.getElementById('np-mjlogin');if(a)a.onclick=function(){mjLogin=true;siteRender();};
}
withMqtt(function(){
  try{var sm=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:'site'+Date.now()+Math.random().toString(36).slice(2,5),clean:true,reconnectPeriod:5000});
    sm.on('connect',function(){sm.subscribe('spectre_site_v1/etat');});
    sm.on('message',function(t,p){var d=null;try{d=p&&p.length?JSON.parse(p.toString()):null;}catch(e){}SITE={closed:!!(d&&d.closed),msg:d&&d.msg||''};siteRender();});
  }catch(e){}
});
setInterval(siteRender,1500);
/* l'identité peut changer (connexion au portail, changement de rôle) */
listen();setInterval(listen,5000);
})();
