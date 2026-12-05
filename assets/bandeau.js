/* ═════ Bandeau « fiche personnage » (style base de données) ═════
   Utilisation : <div class="np-bandeau" data-p="kiki"></div><script src="../assets/bandeau.js"></script> */
(function(){
var P={
 tamuro:{t:'TAMURO',n:'Tamuro',s:'Vipère Rouge',c:'#c4201f',d:'#7a1012',num:'001',tl:1500,l:32},
 kiki:  {t:'KIKI',  n:'Kiki',  s:'Kirikou',     c:'#e3a32a',d:'#9a6a12',num:'002',tl:980, l:35},
 keiyo: {t:'KEIYO', n:'Keiyo', s:'Murasaki',    c:'#a2208a',d:'#5c1359',num:'003',tl:1250,l:30},
 fury:  {t:'FURY',  n:'Fury',  s:'Frostpunk',   c:'#3fae6a',d:'#1f6b3e',num:'004',tl:980, l:35},
 moon:  {t:'MOON',  n:'Moon',  s:'Echo-9',      c:'#1d86b0',d:'#0f4f70',num:'005',tl:1080,l:35}
};
var base=(document.currentScript&&document.currentScript.src||'').replace(/bandeau\.js.*$/,'');
if(!document.getElementById('np-bd-css')){
  var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@900&family=Anton&family=Mrs+Saint+Delafield&family=Share+Tech+Mono&display=swap';document.head.appendChild(l);
  var st=document.createElement('style');st.id='np-bd-css';st.textContent=
  '.np-bandeau{max-width:1180px;margin:24px auto 10px;padding:0 16px}'
  +'.np-bd{position:relative;width:100%;aspect-ratio:1964/1128;display:block}'
  +'.np-bd svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}'
  +'.np-bd .ti{transition:transform .6s cubic-bezier(.2,.8,.2,1)}.np-bd:hover .ti{transform:translateX(-24px)}'
  +'.np-bd img{position:absolute;bottom:0;height:96%;z-index:2;transform-origin:50% 100%;transition:transform .7s cubic-bezier(.2,.8,.2,1);filter:drop-shadow(-6px 6px 6px rgba(0,0,0,.35))}'
  +'.np-bd:hover img{transform:scale(1.04)}'
  +'.np-bd .ft{font-family:"Big Shoulders Display",Anton,Impact,"Arial Narrow",sans-serif;font-weight:900}.np-bd .fg{font-family:Anton,Impact,sans-serif}.np-bd .fs{font-family:"Mrs Saint Delafield",cursive}.np-bd .fm{font-family:"Share Tech Mono",monospace}';
  document.head.appendChild(st);
}
var uid=0;
function svg(k,p,src,VW){
  VW=VW||1964;var D=VW-1964,X=function(x){return x+D;},PL=930+Math.round(D*.55),GK=(X(1950)-PL)/1020;
  var u='bd'+(uid++),S='<svg viewBox="0 0 '+VW+' 1128" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'
  +'<linearGradient id="'+u+'m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#d9d9d9"/><stop offset=".55" stop-color="#a9a9a9"/><stop offset="1" stop-color="#e9e9e9"/></linearGradient>'
  +'<radialGradient id="'+u+'s"><stop offset="0" stop-color="#f4f4f4"/><stop offset="1" stop-color="#8d8d8d"/></radialGradient>'
  +'<pattern id="'+u+'g" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="rgba(255,255,255,.035)"/></pattern>'
  +'<pattern id="'+u+'h" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><rect width="5" height="12" fill="#2a2a2a"/></pattern>'
  +'<clipPath id="'+u+'l"><rect x="'+PL+'" y="86" width="'+(X(1950)-PL)+'" height="952"/></clipPath><clipPath id="'+u+'i"><rect x="40" y="86" width="'+X(1910)+'" height="952"/></clipPath></defs>'
  +'<rect width="'+VW+'" height="1128" fill="#252525"/><rect width="'+VW+'" height="1128" fill="url(#'+u+'g)"/><rect x="40" y="86" width="'+X(1910)+'" height="952" fill="#2d2d2b"/>'
  +'<g clip-path="url(#'+u+'i)"><g class="ti"><text class="ft" x="78" y="1036" font-size="1320" fill="'+p.c+'">'+p.t+'</text></g></g>'
  +'<rect x="'+PL+'" y="86" width="'+(X(1950)-PL)+'" height="952" fill="'+p.c+'"/>'
  +'<g clip-path="url(#'+u+'l)" opacity=".3" style="mix-blend-mode:multiply"><image href="'+src+'" x="'+Math.round(PL+200*GK)+'" y="'+Math.round(30-40*(GK-1))+'" width="'+Math.round(868*GK)+'" style="filter:grayscale(1) contrast(1.4)"/></g>'
  +'<rect x="'+PL+'" y="86" width="'+(X(1950)-PL)+'" height="952" fill="'+p.d+'" opacity=".12"/>'
  +'<text class="fg" x="'+X(1922)+'" y="196" text-anchor="end" font-size="88" fill="#1e1e1c">'+p.n+'</text>'
  +'<text class="fs" x="'+X(1930)+'" y="238" text-anchor="end" font-size="74" fill="#2c2c28" opacity=".85">'+p.s+'</text>'
  +'<rect x="34" y="24" width="'+X(1922)+'" height="10" fill="url(#'+u+'m)"/>'
  +'<path d="M34 34 H210 L236 58 H'+X(1630)+' L'+X(1656)+' 34 H'+X(1956)+' V48 H'+X(1664)+' L'+X(1638)+' 72 H228 L202 48 H34Z" fill="url(#'+u+'m)" stroke="#7d7d7d" stroke-width="1.5"/>'
  +'<rect x="'+X(1490)+'" y="42" width="110" height="22" fill="url(#'+u+'h)"/>'
  +'<circle cx="234" cy="50" r="11" fill="url(#'+u+'s)" stroke="#555" stroke-width="2"/><path d="M228 56 L240 44" stroke="#333" stroke-width="3"/>'
  +'<circle cx="'+X(1632)+'" cy="50" r="11" fill="url(#'+u+'s)" stroke="#555" stroke-width="2"/><path d="M'+X(1626)+' 56 L'+X(1638)+' 44" stroke="#333" stroke-width="3"/>'
  +'<text class="fm" x="84" y="74" font-size="16" fill="#cfcfcf" letter-spacing="2">▮▮▮ NP-77 ▮ '+p.num+'</text>'
  +'<circle cx="'+X(1690)+'" cy="69" r="8" fill="none" stroke="#cfcfcf" stroke-width="2.5"/><path d="M'+X(1685)+' 74 L'+X(1695)+' 64" stroke="#cfcfcf" stroke-width="2.5"/>'
  +'<text class="fm" x="'+X(1708)+'" y="75" font-size="16" fill="#cfcfcf">Neo-Paris Records Inc.</text>'
  +'<text class="fm" x="84" y="1062" font-size="16" fill="#cfcfcf">■ Operator entry</text>'
  +'<path d="M34 1080 H228 L254 1056 H'+X(1820)+' L'+X(1846)+' 1080 H'+X(1956)+' V1094 H'+X(1838)+' L'+X(1812)+' 1070 H262 L236 1094 H34Z" fill="url(#'+u+'m)" stroke="#7d7d7d" stroke-width="1.5"/>'
  +'<rect x="34" y="1094" width="'+X(1922)+'" height="10" fill="url(#'+u+'m)"/><rect x="252" y="1074" width="110" height="20" fill="url(#'+u+'h)"/>'
  +'<rect x="'+X(1858)+'" y="1046" width="56" height="18" fill="#141414"/><rect x="'+X(1864)+'" y="1051" width="44" height="8" fill="url(#'+u+'h)"/>'
  +'<circle cx="'+X(1796)+'" cy="1074" r="11" fill="url(#'+u+'s)" stroke="#555" stroke-width="2"/><path d="M'+X(1790)+' 1080 L'+X(1802)+' 1068" stroke="#333" stroke-width="3"/>'
  +'<circle cx="'+X(1932)+'" cy="1052" r="7" fill="url(#'+u+'s)" stroke="#555" stroke-width="2"/></svg>';
  return S;
}
function render(el,force){
  var k=el.getAttribute('data-p'),p=P[k];if(!p||(el.dataset.done&&!force))return;el.dataset.done=1;
  var src=base+'heros/'+k+'.webp',href=el.getAttribute('data-href'),full=el.hasAttribute('data-full'),VW=1964;
  var r=full?el.getBoundingClientRect():null;if(full&&!(r.width&&r.height&&r.width/r.height>=1.741))full=false;
  if(full)VW=Math.round(1128*r.width/r.height);
  var D=VW-1964,left=(p.l*19.64+D*.55)/VW*100;
  var h=svg(k,p,src,VW)+'<img src="'+src+'" alt="'+p.n+'" style="left:'+left.toFixed(2)+'%">';
  var st=full?' style="aspect-ratio:auto;height:100%"':'';
  el.innerHTML=href?'<a class="np-bd" href="'+href+'"'+st+'>'+h+'</a>':'<div class="np-bd"'+st+'>'+h+'</div>';
  el.dataset.vw=VW;
  if(el.hasAttribute('data-full')&&window.ResizeObserver&&!el._ro){el._ro=new ResizeObserver(function(){var r=el.getBoundingClientRect();if(!r.width||!r.height)return;var want=r.width/r.height>=1.741?Math.round(1128*r.width/r.height):1964;if(Math.abs(want-(+el.dataset.vw||0))>8)render(el,true);});el._ro.observe(el);}
}
var rzT;window.addEventListener('resize',function(){clearTimeout(rzT);rzT=setTimeout(function(){[].forEach.call(document.querySelectorAll('.np-bandeau[data-full]'),function(el){render(el,true);});},150);});
function all(){[].forEach.call(document.querySelectorAll('.np-bandeau'),render);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
window.npBandeau=all;
window.npBandeauRefresh=function(){[].forEach.call(document.querySelectorAll('.np-bandeau[data-full]'),function(el){render(el,true);});};
})();
