// Injecté par Playwright avant le chargement des pages : redirige mqtt.connect vers le broker local.
(function(){var real;Object.defineProperty(window,'mqtt',{configurable:true,get:function(){return real;},set:function(v){var c=v.connect;var w=function(u,o){return c.call(v,'ws://localhost:8888',o);};real=new Proxy(v,{get:function(t,k){return k==='connect'?w:t[k];}});}});})();
