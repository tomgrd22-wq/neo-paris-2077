/* ═══ Objets-documents de l'inventaire (Neo-Paris 2077) ═══
   Un objet d'inventaire qui porte un champ  doc:{k,t,enc,dec}  peut être
   examiné (fichier / carte / vidéo…), donné à un autre joueur, et — s'il est
   chiffré — déchiffré par Moon via un QTE.
   Chargé à la fin des pages : kiki-dashboard, fury-scanner, tamuro-terminal,
   keiyo-neogram, hunter-telephone. */
(function(){
  var P=location.pathname;
  var WHO=/kiki-dashboard/.test(P)?'kiki':/fury-scanner/.test(P)?'fury':/tamuro-terminal/.test(P)?'tamuro':/keiyo-neogram/.test(P)?'keiyo':/hunter-telephone/.test(P)?'hunter':null;
  if(!WHO)return;
  var INVT={kiki:'spectre_kinv_v1_',fury:'spectre_finv_v1_',tamuro:'spectre_tinv_v1_',keiyo:'spectre_keinv_v1_',hunter:'spectre_hinv_v1_'};
  var NAMES={kiki:'Kiki',fury:'Fury',tamuro:'Tamuro',keiyo:'Keiyo',hunter:'Moon'};
  var KIND_LABEL={ordo:'Ordonnance',mask:'Masque',id:'Carte d\'identité',shard:'Datashard',ordre:'Document',liste:'Note manuscrite',carte:'Carte d\'accès',puce:'Enregistrement vidéo',note:'Document'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function R(){return window.role;}
  function code(){return window.sCode;}

  /* ─── style ─── */
  var css=document.createElement('style');css.textContent=''
  +'.npd-act{display:flex;flex-direction:column;gap:6px;margin:0 0 12px}'
  +'.npd-act button{font:700 11px "Share Tech Mono",monospace;letter-spacing:2px;padding:10px 8px;border-radius:5px;cursor:pointer;border:1px solid rgba(255,255,255,.25);background:linear-gradient(#2b2f36,#16191d);color:#e8eef5;box-shadow:inset 0 1px rgba(255,255,255,.12)}'
  +'.npd-act button.main{border-color:#2d9cdb;color:#7fd4ff;box-shadow:0 0 12px rgba(45,156,219,.35),inset 0 1px rgba(255,255,255,.12)}'
  +'.npd-act button.dec{border-color:#ff2bd6;color:#ff8bea;animation:npdPulse 1.2s infinite}'
  +'.npd-act .lock{font:10px "Share Tech Mono",monospace;color:#ff8bea;letter-spacing:1px;text-align:center}'
  +'@keyframes npdPulse{50%{box-shadow:0 0 16px rgba(255,43,214,.6)}}'
  +'.npd-ov{position:fixed;inset:0;z-index:99990;background:rgba(3,4,8,.88);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto;animation:npdIn .25s}'
  +'@keyframes npdIn{from{opacity:0}}'
  +'.npd-x{position:fixed;top:12px;right:14px;z-index:99991;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:#111;color:#fff;font-size:18px;cursor:pointer}'
  +'.npd-cap{max-width:560px;margin:14px auto 0;font:12px/1.6 "Share Tech Mono",monospace;color:rgba(255,255,255,.65);text-align:center}'
  /* papier */
  +'.npd-paper{position:relative;width:min(620px,100%);background:#f3efe4;color:#1b1b1b;padding:34px 38px 40px;box-shadow:0 30px 80px rgba(0,0,0,.7);font:13px/1.65 "Courier New",monospace;transform:rotate(-.6deg)}'
  +'.npd-paper::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 80% 10%,rgba(150,120,60,.12),transparent 60%),radial-gradient(ellipse at 10% 90%,rgba(120,90,40,.10),transparent 50%);pointer-events:none}'
  +'.npd-head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px double #1b1b1b;padding-bottom:10px;margin-bottom:14px}'
  +'.npd-corp{font:900 22px/1 Georgia,serif;letter-spacing:6px}.npd-corp small{display:block;font:10px "Courier New",monospace;letter-spacing:2px;margin-top:5px}'
  +'.npd-emb{width:46px;height:46px;border:3px solid #b3121b;border-radius:50%;position:relative}.npd-emb::before,.npd-emb::after{content:"";position:absolute;background:#b3121b;left:50%;top:50%;transform:translate(-50%,-50%)}.npd-emb::before{width:6px;height:30px}.npd-emb::after{width:30px;height:6px;transform:translate(-50%,-50%) rotate(45deg)}'
  +'.npd-meta{display:grid;grid-template-columns:120px 1fr;gap:2px 10px;font-size:12px;margin-bottom:14px}.npd-meta b{letter-spacing:1px}'
  +'.npd-red{background:#111;color:transparent;border-radius:2px;user-select:none}'
  +'.npd-paper h5{font:700 12px "Courier New",monospace;letter-spacing:2px;margin:14px 0 4px;text-decoration:underline}'
  +'.npd-stamp{position:absolute;right:30px;bottom:70px;transform:rotate(-14deg);border:4px double #c0141c;color:#c0141c;font:900 15px/1.2 Georgia,serif;letter-spacing:3px;padding:6px 12px;opacity:.78;text-align:center;mix-blend-mode:multiply}'
  +'.npd-sign{font:italic 30px "Brush Script MT","Segoe Script",cursive;margin-top:20px}'
  +'.npd-hand{font-family:"Segoe Print","Bradley Hand","Comic Sans MS",cursive}'
  +'.npd-lined{background:repeating-linear-gradient(#fbf7e9 0 29px,#9ec1e6 29px 30px);background-color:#fbf7e9;padding:40px 30px 30px 64px;width:min(480px,100%);position:relative;box-shadow:0 30px 80px rgba(0,0,0,.7);color:#1a2340;transform:rotate(1.2deg);font-size:18px;line-height:30px}'
  +'.npd-lined::before{content:"";position:absolute;left:48px;top:0;bottom:0;width:2px;background:#e48f8f}'
  +'.npd-lined s{text-decoration-thickness:2px;color:#7a1010}'
  /* carte */
  +'.npd-cwrap{perspective:1400px}.npd-card{width:min(460px,88vw);aspect-ratio:85.6/54;position:relative;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.3,.7,.3,1);cursor:pointer;animation:npdFloat 5s ease-in-out infinite}'
  +'.npd-card.flip{transform:rotateY(180deg)}@keyframes npdFloat{50%{translate:0 -6px}}'
  +'.npd-face{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.18)}'
  +'.npd-front{background:linear-gradient(125deg,#16181d 0%,#2a2d35 45%,#121317 100%);color:#e9e9e9}'
  +'.npd-front::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.16) 45%,rgba(120,200,255,.12) 50%,rgba(255,120,220,.10) 55%,transparent 70%);background-size:250% 100%;animation:npdHolo 4s linear infinite;pointer-events:none}'
  +'@keyframes npdHolo{from{background-position:150% 0}to{background-position:-100% 0}}'
  +'.npd-band{position:absolute;left:0;right:0;top:0;height:22%;background:linear-gradient(90deg,#b3121b,#7d0c12);display:flex;align-items:center;padding:0 5%;gap:10px}'
  +'.npd-band .w{font:900 clamp(13px,3.6vw,19px) Georgia,serif;letter-spacing:.32em;color:#fff}'
  +'.npd-band .s{margin-left:auto;font:clamp(7px,1.7vw,9px) "Share Tech Mono",monospace;letter-spacing:2px;color:rgba(255,255,255,.8);text-align:right}'
  +'.npd-mini{width:clamp(18px,5vw,26px);height:clamp(18px,5vw,26px);border:2px solid #fff;border-radius:50%;position:relative;flex:none}.npd-mini::before{content:"";position:absolute;left:50%;top:15%;bottom:15%;width:2px;background:#fff;transform:translateX(-50%)}'
  +'.npd-photo{position:absolute;left:5%;top:30%;width:23%;height:58%;border-radius:6px;background:linear-gradient(#5d6673,#2c3138);overflow:hidden;box-shadow:inset 0 0 0 2px rgba(255,255,255,.2)}'
  +'.npd-chip{position:absolute;left:33%;top:33%;width:11%;aspect-ratio:1.25;border-radius:5px;background:linear-gradient(135deg,#f6dd8a,#b48a2c 50%,#f0d27a);box-shadow:inset 0 0 0 1px #8a6a1c}'
  +'.npd-chip::before{content:"";position:absolute;inset:22% 0;border-top:1px solid #8a6a1c;border-bottom:1px solid #8a6a1c}.npd-chip::after{content:"";position:absolute;inset:0 38%;border-left:1px solid #8a6a1c;border-right:1px solid #8a6a1c}'
  +'.npd-info{position:absolute;left:33%;top:58%;right:5%;font-family:"Share Tech Mono",monospace}'
  +'.npd-info .n{font:700 clamp(12px,3.2vw,17px) "Share Tech Mono",monospace;letter-spacing:2px}.npd-info .r{font-size:clamp(8px,2vw,11px);color:rgba(255,255,255,.65);letter-spacing:1px}'
  +'.npd-info .id{font-size:clamp(8px,1.9vw,10px);color:rgba(255,255,255,.5);margin-top:4px;letter-spacing:2px}'
  +'.npd-lvl{position:absolute;right:5%;top:30%;width:19%;aspect-ratio:1;border-radius:50%;border:2px solid #f2c600;color:#f2c600;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 clamp(18px,5vw,30px)/1 Georgia,serif;box-shadow:0 0 14px rgba(242,198,0,.35)}.npd-lvl small{font:clamp(6px,1.5vw,8px) "Share Tech Mono",monospace;letter-spacing:2px}'
  +'.npd-nfc{position:absolute;left:46%;top:35%;color:rgba(255,255,255,.55);font-size:clamp(12px,3vw,18px)}'
  +'.npd-back{transform:rotateY(180deg);background:linear-gradient(160deg,#e9e9ec,#c7c9cf);color:#333}'
  +'.npd-mag{position:absolute;left:0;right:0;top:10%;height:20%;background:linear-gradient(#111,#2a2a2a 50%,#111)}'
  +'.npd-sig{position:absolute;left:5%;top:38%;width:58%;height:14%;background:repeating-linear-gradient(-45deg,#fff 0 4px,#e3e8f5 4px 8px);border:1px solid #aaa;font:italic clamp(12px,3.4vw,18px) "Brush Script MT","Segoe Script",cursive;color:#1a2b70;padding-left:8px;display:flex;align-items:center}'
  +'.npd-bar{position:absolute;right:5%;top:38%;width:26%;height:30%;background:repeating-linear-gradient(90deg,#111 0 2px,transparent 2px 4px,#111 4px 5px,transparent 5px 8px,#111 8px 11px,transparent 11px 12px)}'
  +'.npd-legal{position:absolute;left:5%;right:5%;bottom:8%;font:clamp(6px,1.5vw,8px)/1.4 "Share Tech Mono",monospace;color:#555}'
  /* vidéo */
  +'.npd-cctv{width:min(640px,100%);aspect-ratio:16/10;position:relative;background:#0b0f0c;border:10px solid #1a1a1a;border-radius:8px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.8)}'
  +'.npd-cctv svg{position:absolute;inset:0;width:100%;height:100%;filter:grayscale(1) contrast(1.15) brightness(.9) sepia(.3) hue-rotate(60deg)}'
  +'.npd-cctv::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 2px,rgba(0,0,0,.35) 2px 3px);pointer-events:none;animation:npdRoll 6s linear infinite}'
  +'@keyframes npdRoll{to{background-position:0 60px}}'
  +'.npd-osd{position:absolute;font:12px "Share Tech Mono",monospace;color:#d9ffd9;letter-spacing:2px;text-shadow:0 0 4px #0f0;z-index:2}'
  +'.npd-rec{color:#ff4040;animation:npdBl 1s steps(2) infinite}@keyframes npdBl{50%{opacity:0}}'
  +'.npd-walk{animation:npdWalk 7s linear infinite}@keyframes npdWalk{0%{transform:translateX(-120px)}55%{transform:translateX(250px)}70%,100%{transform:translateX(250px)}}'
  +'.npd-case{animation:npdCase 7s linear infinite}@keyframes npdCase{0%,55%{opacity:0}56%,100%{opacity:1}}'
  /* terminal (shard) */
  +'.npd-term{width:min(640px,100%);background:#05080c;border:1px solid #1c6a8f;border-radius:6px;box-shadow:0 0 40px rgba(0,160,255,.25);font:13px/1.6 "Share Tech Mono",monospace;color:#9fe6ff;padding:18px 20px}'
  +'.npd-term .t{color:#ff8bea;letter-spacing:3px;font-weight:700;margin-bottom:10px}'
  +'.npd-term table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12px}.npd-term td{border-bottom:1px dashed rgba(159,230,255,.2);padding:4px 6px}'
  +'.npd-glyph{word-break:break-all;color:rgba(255,43,214,.75);font-size:12px;line-height:1.4;height:150px;overflow:hidden}'
  /* QTE */
  +'.npd-qte{width:min(520px,100%);background:#06030a;border:1px solid #ff2bd6;border-radius:8px;box-shadow:0 0 50px rgba(255,43,214,.35);padding:20px;font-family:"Share Tech Mono",monospace;color:#ffd6f7;text-align:center}'
  +'.npd-qte h3{font:900 15px Orbitron,"Share Tech Mono",monospace;letter-spacing:4px;color:#ff2bd6;margin:0 0 6px}'
  +'.npd-key{font:900 86px/1 "Share Tech Mono",monospace;margin:18px 0 8px;color:#fff;text-shadow:0 0 20px #ff2bd6;transition:transform .08s}'
  +'.npd-key.hit{color:#00ff88;text-shadow:0 0 20px #00ff88;transform:scale(1.15)}.npd-key.miss{color:#ff3040;text-shadow:0 0 20px #ff3040;transform:translateX(6px)}'
  +'.npd-tb{height:8px;background:#22102a;border-radius:4px;overflow:hidden;margin:6px 0 12px}.npd-tb i{display:block;height:100%;background:linear-gradient(90deg,#ff2bd6,#7f5cff)}'
  +'.npd-pg{height:14px;background:#120a18;border:1px solid #3a1f44;border-radius:3px;overflow:hidden}.npd-pg i{display:block;height:100%;width:0;background:repeating-linear-gradient(90deg,#00ff88 0 6px,#00c86a 6px 8px);transition:width .2s}'
  +'.npd-pads{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}.npd-pads button{font:900 26px "Share Tech Mono",monospace;padding:12px 0;border-radius:6px;border:1px solid #ff2bd6;background:#160a1c;color:#fff;cursor:pointer}'
  +'.npd-lives{letter-spacing:6px;color:#ff3040;font-size:16px}'
  +'.npd-btn{margin-top:14px;font:700 12px "Share Tech Mono",monospace;letter-spacing:2px;padding:10px 18px;border-radius:5px;border:1px solid #ff2bd6;background:#1d0b24;color:#ffd6f7;cursor:pointer}'
  +'.npi .npd-face{border-radius:12px}'
  +'.npi-front,.npi-back{background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.55),transparent 40%),repeating-radial-gradient(circle at 75% 60%,rgba(80,120,170,.10) 0 2px,transparent 2px 7px),linear-gradient(135deg,#dfe7ef,#c8d6e4 45%,#e7dfe9);color:#16202c}'
  +'.npi-front::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.35) 47%,rgba(120,220,255,.18) 52%,transparent 64%);background-size:260% 100%;animation:npdHolo 5s linear infinite;pointer-events:none}'
  +'.npi-top{position:absolute;left:0;right:0;top:0;height:20%;display:flex;align-items:center;gap:10px;padding:0 4%;border-bottom:3px solid var(--ac)}'
  +'.npi-flag{width:clamp(22px,6vw,34px);aspect-ratio:1;border-radius:50%;background:conic-gradient(var(--ac) 0 25%,#16202c 0 50%,var(--ac) 0 75%,#16202c 0);box-shadow:0 0 0 2px #fff}'
  +'.npi-t{font:900 clamp(10px,2.6vw,14px) Georgia,serif;letter-spacing:.18em}.npi-s{font:clamp(6px,1.5vw,8px) "Share Tech Mono",monospace;letter-spacing:1px;opacity:.7}'
  +'.npi-chip{margin-left:auto;width:9%;aspect-ratio:1.25;border-radius:4px;background:linear-gradient(135deg,#f6dd8a,#b48a2c 50%,#f0d27a)}'
  +'.npi-ph{position:absolute;left:4%;top:25%;width:120px;height:150px;max-width:26%;max-height:62%;border-radius:6px;background-color:#9fb0c2;background-repeat:no-repeat;box-shadow:inset 0 0 0 2px rgba(0,0,0,.25);filter:saturate(.85) contrast(1.05)}'
  +'.npi-ghost{position:absolute;right:4%;bottom:8%;width:50px;height:62px;opacity:.28;filter:grayscale(1);background-repeat:no-repeat;border-radius:4px}'
  +'.npi-fields{position:absolute;left:33%;top:24%;right:15%;}'
  +'.npi-f{display:flex;flex-direction:column;margin-bottom:2px;min-width:0}.npi-f span{font:clamp(5px,1.3vw,7px) "Share Tech Mono",monospace;letter-spacing:1px;opacity:.6}.npi-f b{font:700 clamp(9px,2.2vw,12px) "Share Tech Mono",monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'.npi-row{display:flex;gap:10px}'
  +'.npi-num{position:absolute;left:4%;bottom:4%;font:700 clamp(8px,2vw,11px) "Share Tech Mono",monospace;letter-spacing:2px;color:var(--ac);text-shadow:0 0 1px #000}'
  +'.npi-sig{position:absolute;left:33%;bottom:5%;font:italic clamp(13px,3.5vw,20px) "Brush Script MT","Segoe Script",cursive;color:#1a2b70}'
  +'.npi-back{transform:rotateY(180deg)}.npi-bt{position:absolute;left:5%;top:8%;width:55%}'
  +'.npi-qr{position:absolute;right:6%;top:9%;width:24%;aspect-ratio:1;background:repeating-conic-gradient(#16202c 0 25%,transparent 0 50%) 0 0/14% 14%,repeating-linear-gradient(90deg,#16202c 0 3px,transparent 3px 7px);border:4px solid #16202c;opacity:.85}'
  +'.npi-mrz{position:absolute;left:0;right:0;bottom:0;padding:3% 5%;background:rgba(255,255,255,.55);font:clamp(8px,2.1vw,12px)/1.5 "OCR B","Courier New",monospace;letter-spacing:.12em;white-space:nowrap;overflow:hidden}'
  +'.npj{width:520px!important;height:328px;aspect-ratio:auto!important;animation:none!important}.npj .npd-face{border-radius:16px;color:#1d2b3d;box-shadow:0 25px 60px rgba(0,0,0,.7),inset 0 0 0 1px rgba(0,0,0,.12)}'
  +'.npj-front::after{content:"";position:absolute;inset:0;border-radius:16px;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.35) 45%,rgba(160,230,255,.15) 50%,rgba(255,170,230,.12) 55%,transparent 68%);background-size:260% 100%;animation:npdHolo 6s linear infinite;pointer-events:none}'
  +'.npj-em{position:absolute;left:16px;top:12px;width:38px;height:38px}'
  +'.npj-hd{position:absolute;left:62px;top:13px}.npj-hd .a{font:700 13px Arial,Helvetica,sans-serif;letter-spacing:1.5px;color:#2f4f7a}.npj-hd .b{font:11px Arial,sans-serif;letter-spacing:1px;margin-top:3px}'
  +'.npj em{font-style:italic;opacity:.75}'
  +'.npj-no{position:absolute;right:18px;top:12px;text-align:right}.npj-no i,.npj-f i{display:block;font:normal 7.5px Arial,sans-serif;color:#4a5f7a}.npj-no b{font:700 15px "OCR B","Courier New",monospace;letter-spacing:2px;color:#b0203a}'
  +'.npj-ph{position:absolute;left:18px;top:64px;width:124px;height:164px;border-radius:4px;background-color:#d6dde4;background-repeat:no-repeat;filter:saturate(.75) contrast(1.05) brightness(1.04);box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}'
  +'.npj-fl{position:absolute;left:158px;top:64px;right:72px}.npj-f{margin-bottom:8px!important}'
  +'.npj-f{margin-bottom:5px;min-width:0}.npj-f b{display:block;font:700 13px Arial,Helvetica,sans-serif;letter-spacing:.5px;white-space:pre-line;line-height:1.25}'
  +'.npj-r{display:flex;gap:10px}'
  +'.npj-sg{display:block;font:italic 20px "Brush Script MT","Segoe Script",cursive;color:#1a2b70;line-height:1}'
  +'.npj-gh{position:absolute;right:18px;top:110px;width:46px;height:58px;background-repeat:no-repeat;filter:grayscale(1) contrast(.9);opacity:.38;mix-blend-mode:multiply}'
  +'.npj-kin{position:absolute;right:16px;top:176px;width:50px;height:50px;border-radius:50%;background:conic-gradient(from 0deg,#ffd1f0,#c4f1ff,#e5ffc4,#ffe3b5,#e0c4ff,#ffd1f0);opacity:.55;mix-blend-mode:multiply;animation:npjSpin 7s linear infinite}'
  +'@keyframes npjSpin{to{filter:hue-rotate(360deg)}}'
  +'.npj-mi{position:absolute;left:18px;right:18px;bottom:44px;font:3.4px monospace;letter-spacing:.3px;color:#7fa6c9;white-space:nowrap;overflow:hidden}'
  +'.npj-can{position:absolute;right:18px;bottom:12px;font:700 11px "OCR B","Courier New",monospace;letter-spacing:2px}'
  +'.npj-back{transform:rotateY(180deg)}.npj-bk{position:absolute;left:20px;top:18px;right:90px}'
  +'.npj-cl{position:absolute;right:20px;top:18px;width:44px;height:44px}.npj-gh2{position:absolute;right:24px;top:84px;width:40px;height:50px;background-repeat:no-repeat;filter:grayscale(1);opacity:.35}'
  +'.npj-mrz{position:absolute;left:0;right:0;bottom:0;height:96px;padding:12px 22px;background:rgba(255,255,255,.72);border-radius:0 0 16px 16px;font:15.5px/1.55 "OCR B","OCR-B","Courier New",monospace;letter-spacing:3.3px;color:#111;white-space:nowrap;overflow:hidden}'
  +'.npd-give{width:min(380px,100%);background:#0d0f14;border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:18px;font-family:"Share Tech Mono",monospace;color:#e8eef5;text-align:center}'
  +'.npd-give button{display:block;width:100%;margin-top:8px;padding:11px;border-radius:5px;border:1px solid rgba(255,255,255,.25);background:#1a1d24;color:#fff;font:700 13px "Share Tech Mono",monospace;letter-spacing:2px;cursor:pointer}';
  document.head.appendChild(css);

  /* ─── overlay ─── */
  function overlay(html,cap){
    close();var o=document.createElement('div');o.className='npd-ov';o.id='npd-ov';
    o.innerHTML='<div style="width:100%;display:flex;flex-direction:column;align-items:center">'+html+(cap?'<div class="npd-cap">'+cap+'</div>':'')+'</div>';
    var x=document.createElement('button');x.className='npd-x';x.textContent='✕';x.onclick=close;x.id='npd-x';
    o.addEventListener('click',function(e){if(e.target===o)close();});
    document.body.appendChild(o);document.body.appendChild(x);return o;
  }
  function close(){['npd-ov','npd-x'].forEach(function(i){var e=document.getElementById(i);if(e)e.remove();});stopQte();}

  /* ─── rendus ─── */
  function rShard(it){
    var d=it.doc;
    if(d.enc&&!d.dec){
      var g='';for(var i=0;i<900;i++)g+=String.fromCharCode(0x2580+Math.floor(Math.random()*96));
      return overlay('<div class="npd-term"><div class="t">⚠ FICHIER CHIFFRÉ — ICE NOIR / AES-4096</div><div>'+esc(it.n)+' · 2,4 To · signature corpo</div><div class="npd-glyph" id="npd-gl">'+g+'</div><div style="margin-top:10px;color:#ff8bea">Accès refusé. Il faut un netrunner pour casser le chiffrement.</div></div>',
        WHO==='hunter'?'Utilise le bouton <b>🔓 DÉCHIFFRER</b> dans ton inventaire.':'Donne-le à quelqu\'un qui sait déchiffrer — <b>Moon</b> par exemple (bouton 🤝 DONNER).');
    }
    return overlay('<div class="npd-term"><div class="t">✔ FICHIER DÉCHIFFRÉ — registre_flux.dat</div>'
      +'<div style="color:rgba(159,230,255,.6)">Source : nœud financier « KITSUNE-7 » · horodatage NC 2077</div>'
      +'<table><tr><td>14/03 02:11</td><td>→ compte écran « LANTERNE »</td><td style="text-align:right">10 000 eb</td></tr>'
      +'<tr><td>21/03 23:48</td><td>→ compte écran « LANTERNE »</td><td style="text-align:right">10 000 eb</td></tr>'
      +'<tr><td>02/04 04:02</td><td>→ atelier 4 (matériel)</td><td style="text-align:right">8 500 eb</td></tr>'
      +'<tr><td>09/04 01:30</td><td>→ compte écran « LANTERNE »</td><td style="text-align:right">20 000 eb</td></tr></table>'
      +'<div style="color:#fff;border-left:3px solid #ff2bd6;padding-left:10px;margin-top:8px">'+esc(d.t)+'</div>'
      +'<div style="margin-top:10px;color:rgba(159,230,255,.5)">Clé de signature : OM-ARSK-NP-0007 ✔ valide</div></div>');
  }
  function rOrdre(it){
    var d=it.doc;
    return overlay('<div class="npd-paper"><div class="npd-head"><div class="npd-corp">ARASAKA<small>SÉCURITÉ CORPORATIVE — DIVISION 7 · BRANCHE NEO-PARIS</small></div><div class="npd-emb"></div></div>'
      +'<div class="npd-meta"><b>RÉF.</b><span>AS-SEC7/NP/2077-0412</span><b>CLASSIFICATION</b><span>NOIR — DÉTRUIRE APRÈS LECTURE</span><b>DE</b><span>O. Makai, directeur adjoint de branche</span><b>À</b><span>Opérateur contractuel « KUROGANE »</span><b>OBJET</b><span>Opération LANTERNE</span></div>'
      +'<h5>1. CONTEXTE</h5><div>Des éléments extérieurs menacent la discrétion de la branche. Le dossier <span class="npd-red">XXXXXXXXXXXX</span> ne doit en aucun cas remonter au siège de Night City.</div>'
      +'<h5>2. DIRECTIVE</h5><div><b>'+esc(d.t)+'</b></div>'
      +'<h5>3. MODALITÉS</h5><div>Engin fourni par l\'atelier 4, déclenchement minuté. Tout élément compromettant sera placé dans le <b>compartiment de maintenance 04-B</b> du boîtier afin d\'être détruit lors de la détonation. Aucune revendication. Aucun contact avec la branche après exécution.</div>'
      +'<h5>4. RÉMUNÉRATION</h5><div>40 000 eb en quatre versements via le compte écran « LANTERNE ». Solde à confirmation par <span class="npd-red">XXXXXXXX</span>.</div>'
      +'<div class="npd-sign">O. Makai</div><div style="font-size:11px">Pour la Division 7 — par délégation</div>'
      +'<div class="npd-stamp">CONFIDENTIEL<br><span style="font-size:10px;letter-spacing:2px">ARASAKA · DIV. 7</span></div></div>');
  }
  function rListe(it){
    var d=it.doc;
    return overlay('<div class="npd-lined npd-hand"><div style="font-size:22px;text-decoration:underline">À nettoyer :</div>'
      +'<div>1. <b>Tamuro</b> — l\'ex de la maison. PRIORITÉ</div><div>2. <b>Kiki</b> — la pilote, le van jaune</div><div>3. <b>Fury</b> — la toubib</div><div>4. <b>Moon</b> — la runneuse (attention, elle trace)</div><div>5. <b>Keiyo</b> — la fille du NéoGram</div>'
      +'<div><s>6. le barman du Cabaret</s> ✔</div><div>&nbsp;</div><div style="color:#7a1010">→ '+esc(d.t)+'</div><div style="text-align:right">— O.M.</div></div>');
  }
  function rCarte(it){
    var d=it.doc;
    var h=overlay('<div class="npd-cwrap"><div class="npd-card" id="npd-card">'
      +'<div class="npd-face npd-front"><div class="npd-band"><div class="npd-mini"></div><div class="w">ARASAKA</div><div class="s">CORPORATE SECURITY<br>ACCESS CARD</div></div>'
      +'<div class="npd-photo"><svg viewBox="0 0 60 80" width="100%" height="100%"><circle cx="30" cy="30" r="14" fill="#c9ced6"/><path d="M6 80c0-18 10-28 24-28s24 10 24 28z" fill="#c9ced6"/><path d="M18 62l12 10 12-10" stroke="#2c3138" stroke-width="3" fill="none"/></svg></div>'
      +'<div class="npd-chip"></div><div class="npd-nfc">)))</div>'
      +'<div class="npd-info"><div class="n">KENJI SAWADA</div><div class="r">Directeur logistique · Branche Neo-Paris</div><div class="id">ID 0412-7731-NP · EXP 03/78</div></div>'
      +'<div class="npd-lvl">3<small>NIVEAU</small></div></div>'
      +'<div class="npd-face npd-back"><div class="npd-mag"></div><div class="npd-sig">K. Sawada</div><div class="npd-bar"></div>'
      +'<div class="npd-legal">Cette carte reste la propriété d\'Arasaka Corporation. Usage strictement personnel. Accès : tour Arasaka Neo-Paris, niveaux -2 à 3, parking, quai logistique. En cas de perte, la carte est désactivée sous 72 h. Si trouvée, la déposer au poste de sécurité le plus proche.</div></div>'
      +'</div></div>','Clique la carte pour la retourner.<br>'+esc(d.t));
    var c=document.getElementById('npd-card');c.onclick=function(){c.classList.toggle('flip');};
    return h;
  }
  function rPuce(it){
    var d=it.doc,now=new Date();
    return overlay('<div class="npd-cctv"><div class="npd-osd" style="left:12px;top:10px">CAM 03 · HALL</div><div class="npd-osd" style="right:12px;top:10px"><span class="npd-rec">● REC</span></div><div class="npd-osd" style="left:12px;bottom:10px">2077-04-12 · 21:47:<span id="npd-s">03</span></div>'
      +'<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice"><rect width="640" height="400" fill="#4b5149"/><rect y="270" width="640" height="130" fill="#363b35"/><rect x="420" y="80" width="150" height="190" fill="#2b302b"/><rect x="430" y="90" width="130" height="180" fill="#5d675d"/><rect x="60" y="120" width="90" height="150" fill="#2b302b"/><rect x="380" y="255" width="40" height="18" fill="#1c1f1c" class="npd-case"/>'
      +'<g class="npd-walk"><circle cx="150" cy="150" r="17" fill="#1a1c1a"/><rect x="132" y="168" width="36" height="70" rx="8" fill="#1a1c1a"/><rect x="134" y="236" width="12" height="40" fill="#1a1c1a"/><rect x="154" y="236" width="12" height="40" fill="#1a1c1a"/><rect x="166" y="210" width="26" height="16" fill="#111"/></g></svg></div>',
      esc(d.t));
  }
  function rNote(it){return overlay('<div class="npd-paper"><div style="font-weight:700;letter-spacing:2px;margin-bottom:10px">'+esc(it.n).toUpperCase()+'</div><div style="white-space:pre-wrap">'+esc(it.doc.t)+'</div></div>');}
  /* ─── cartes d'identité ─── */
  var IDS={
    tamuro:{nom:'AYASHI',pre:'TAMURO',sx:'M',nais:'17 03 2042',lieu:'KYŌTO (JPN)',nat:'JPN',taille:'1,86 m',yeux:'Noirs',adr:'Appt 6B, 14 allée des Lanternes\nSecteur 4 — 75011 NEO-PARIS',num:'NP7731A42',can:'774512',img:'tamuro',cx:.47,cy:.086,r:2.316,sig:'T. Ayashi',deliv:'12 01 2076',exp:'11 01 2086'},
    kiki:{nom:'KIRIKOU',pre:'KIKI',sx:'M',nais:'02 08 2051',lieu:'HORS ZONE (NOMADE)',nat:'NMD',taille:'1,88 m',yeux:'Marron',adr:'Sans domicile fixe — rattaché au\ncampement nomade de la Porte d\'Ivry',num:'NM0519K08',can:'301948',img:'kiki',cx:.5,cy:.07,r:2.842,sig:'Kiki',deliv:'03 06 2075',exp:'02 06 2080'},
    keiyo:{nom:'MURASAKI',pre:'KEIYORI',sx:'F',nais:'29 11 2054',lieu:'ŌSAKA (JPN)',nat:'JPN',taille:'1,68 m',yeux:'Violets (implants)',adr:'Tour Hikari, 48e étage\nLa Défense-Nord — 92800 NEO-PARIS',num:'NP2954M11',can:'559203',img:'keiyo',cx:.37,cy:.078,r:2.897,sig:'Keiyo',deliv:'20 09 2076',exp:'19 09 2086'},
    fury:{nom:'FROSTPUNK',pre:'(ALIAS DÉCLARÉ)',sx:'M',nais:'05 01 2049',lieu:'LYON-MÉTROPLEX (NPX)',nat:'NPX',taille:'1,79 m',yeux:'Gris',adr:'Domiciliation : 3 passage du Vertbois\nSecteur 3 — 75003 NEO-PARIS',num:'NP4905F01',can:'128840',img:'fury',cx:.45,cy:.056,r:3.127,sig:'Frostpunk',deliv:'08 02 2074',exp:'07 02 2084'},
    hunter:{nom:'MOON',pre:'ECHO',sx:'F',nais:'21 06 2056',lieu:'NON RENSEIGNÉ',nat:'NPX',taille:'1,63 m',yeux:'Gris clair',adr:'Domiciliation administrative\nBoîte postale 0907 — 75020 NEO-PARIS',num:'NP0956E09',can:'690417',img:'moon',cx:.33,cy:.064,r:3.134,sig:'Moon',deliv:'30 10 2076',exp:'29 10 2086'}
  };
  /* Zone de lecture automatique au format TD1 (3 lignes de 30), avec chiffres de contrôle 7-3-1 */
  function mrzC(x){return String(x).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Z0-9]/g,'<');}
  function chk(x){var w=[7,3,1],s=0;for(var i=0;i<x.length;i++){var c=x[i],v=c==='<'?0:/[0-9]/.test(c)?+c:c.charCodeAt(0)-55;s+=v*w[i%3];}return String(s%10);}
  function pad(x,n){x=x.slice(0,n);while(x.length<n)x+='<';return x;}
  function ymd(d){var p=d.split(' ');return p[2].slice(2)+p[1]+p[0];}
  function mrz(I){
    var doc=pad(mrzC(I.num),9),l1=pad('I<NPX'+doc+chk(doc),30);
    var b=ymd(I.nais),e=ymd(I.exp),l2a=b+chk(b)+I.sx+e+chk(e)+pad(I.nat,3);l2a=pad(l2a,29);
    var comp=doc+chk(doc)+b+chk(b)+e+chk(e);var l2=l2a+chk(comp);
    var l3=pad(mrzC(I.nom)+'<<'+mrzC(I.pre.replace(/\(.*\)/,'')).replace(/<+$/,''),30);
    return [l1,l2,l3].map(function(l){return l.replace(/</g,'&lt;');}).join('<br>');}
  function guil(col){ /* guilloche SVG */
    var p='';for(var k=0;k<26;k++){var d='M0 '+(8+k*12);for(var x=0;x<=520;x+=8)d+=' L'+x+' '+(8+k*12+Math.sin(x/38+k*.7)*7+Math.sin(x/11+k)*1.5).toFixed(1);p+='<path d="'+d+'" stroke="'+col+'" stroke-width=".55" fill="none" opacity=".55"/>';}
    var c='';for(var r=10;r<180;r+=5)c+='<circle cx="400" cy="200" r="'+r+'" stroke="#c48aa8" stroke-width=".4" fill="none" opacity=".45"/>';
    return "url('data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="520" height="328">'+p+c+'</svg>')+"')";}
  function rId(it){
    var I=IDS[it.doc.t]||IDS.tamuro,base=(document.querySelector('script[src*="inv-docs.js"]')||{}).src||'';base=base.slice(0,base.lastIndexOf('/')+1);
    var img=base+'heros/'+I.img+'.webp',bw=300;
    function ph(w,h,cls){var s=bw*w/112;return '<div class="'+cls+'" style="background-image:url('+img+');background-size:'+s+'px auto;background-position:'+(-(I.cx*s-w/2))+'px '+(-(I.cy*s*I.r-h*.42))+'px"></div>';}
    function f(fr,en,v,st){return '<div class="npj-f"'+(st?' style="'+st+'"':'')+'><i>'+fr+' / <em>'+en+'</em></i><b>'+esc(v)+'</b></div>';}
    var micro='NEOPARISEUROTECH'.repeat(14);
    var sc=Math.min(1,(window.innerWidth-36)/520);
    overlay('<div style="width:'+(520*sc)+'px;height:'+(328*sc)+'px"><div class="npd-cwrap" style="width:520px;transform-origin:0 0;scale:'+sc+'"><div class="npd-card npj" id="npd-card">'
      +'<div class="npd-face npj-front" style="background-image:'+guil('#7fa6c9')+',linear-gradient(120deg,#e8eef3 0%,#d9e5ef 35%,#efe2ea 70%,#e3ecef 100%)">'
      +'<div class="npj-em"><svg viewBox="0 0 40 40"><polygon points="20,2 36,11 36,29 20,38 4,29 4,11" fill="none" stroke="#2f4f7a" stroke-width="2"/><polygon points="20,9 30,15 30,25 20,31 10,25 10,15" fill="#2f4f7a" opacity=".85"/><text x="20" y="24" font-size="8" fill="#fff" text-anchor="middle" font-family="monospace">NPX</text></svg></div>'
      +'<div class="npj-hd"><div class="a">ZONE EUROTECH — NEO-PARIS</div><div class="b">CARTE D\'IDENTITÉ / <em>IDENTITY CARD</em></div></div>'
      +'<div class="npj-no"><i>N° du document / <em>Document No</em></i><b>'+I.num+'</b></div>'
      +ph(124,164,'npj-ph')
      +'<div class="npj-fl">'+f('NOM','Surname',I.nom)+f('Prénoms','Given names',I.pre)
      +'<div class="npj-r">'+f('Sexe','Sex',I.sx,'width:60px')+f('Nationalité','Nationality',I.nat,'width:84px')+f('Date de naiss.','Date of birth',I.nais)+'</div>'
      +f('Lieu de naissance','Place of birth',I.lieu)
      +'<div class="npj-r">'+f('Date d\'expir.','Date of expiry',I.exp,'width:144px')+'<div class="npj-f"><i>Signature</i><span class="npj-sg">'+esc(I.sig)+'</span></div></div></div>'
      +ph(46,58,'npj-gh')+'<div class="npj-kin"></div>'
      +'<div class="npj-mi">'+micro+'</div><div class="npj-can">CAN '+I.can+'</div></div>'
      +'<div class="npd-face npj-back" style="background-image:'+guil('#c9a0b8')+',linear-gradient(120deg,#ece6ee,#dde7f0 60%,#ece9e1)">'
      +'<div class="npj-bk">'+f('Adresse','Address',I.adr)+'<div class="npj-r">'+f('Taille','Height',I.taille,'width:110px')+f('Couleur des yeux','Eye colour',I.yeux)+'</div>'
      +'<div class="npj-r">'+f('Date de délivrance','Date of issue',I.deliv,'width:170px')+f('Autorité','Authority','PRÉFECTURE EUROTECH — S4')+'</div></div>'
      +'<div class="npj-cl"><svg viewBox="0 0 40 40"><rect x="6" y="9" width="28" height="22" rx="3" fill="none" stroke="#2f4f7a" stroke-width="2"/><path d="M14 20h12M20 14v12" stroke="#2f4f7a" stroke-width="1.5"/><path d="M33 8a12 12 0 0 1 0 24M37 4a18 18 0 0 1 0 32" fill="none" stroke="#2f4f7a" stroke-width="1.5"/></svg></div>'
      +ph(40,50,'npj-gh2')
      +'<div class="npj-mrz">'+mrz(I)+'</div></div>'
      +'</div></div></div>','Clique la carte pour la retourner.');
    var c=document.getElementById('npd-card');c.onclick=function(){c.classList.toggle('flip');};
  }
  /* ─── masques ─── */
  var MASKS={
    oni:{n:'Masque Oni',fx:'Cache tout le visage. Les PNJ ne te reconnaissent pas… mais un masque de démon, ça se remarque.',svg:'<path d="M40 70 Q100 10 160 70 L170 140 Q100 215 30 140Z" fill="#b3121b" stroke="#2a0306" stroke-width="5"/><path d="M48 62 L28 18 L70 48Z M152 62 L172 18 L130 48Z" fill="#e8e2cf" stroke="#2a0306" stroke-width="4"/><path d="M58 98 L92 108 L60 116Z M142 98 L108 108 L140 116Z" fill="#111"/><path d="M70 150 Q100 170 130 150 L126 162 Q100 182 74 162Z" fill="#111"/><path d="M78 152 L84 164 L90 154 L96 166 L102 154 L108 166 L114 154 L120 164" stroke="#e8e2cf" stroke-width="3" fill="none"/><path d="M60 84 Q75 76 90 88 M140 84 Q125 76 110 88" stroke="#2a0306" stroke-width="4" fill="none"/>'},
    gaz:{n:'Masque respiratoire tactique',fx:'Visage caché, voix déformée. Les PNJ ne te reconnaissent pas et ne peuvent pas t\'identifier à la voix.',svg:'<path d="M45 60 Q100 20 155 60 L160 120 Q100 150 40 120Z" fill="#2b2f36" stroke="#0d0f12" stroke-width="5"/><path d="M58 70 Q100 50 142 70 L138 102 Q100 112 62 102Z" fill="#7fd4ff" opacity=".55" stroke="#0d0f12" stroke-width="4"/><path d="M62 72 Q80 64 98 70" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/><circle cx="58" cy="150" r="28" fill="#3a3f47" stroke="#0d0f12" stroke-width="5"/><circle cx="142" cy="150" r="28" fill="#3a3f47" stroke="#0d0f12" stroke-width="5"/><circle cx="58" cy="150" r="14" fill="none" stroke="#ffaa00" stroke-width="3"/><circle cx="142" cy="150" r="14" fill="none" stroke="#ffaa00" stroke-width="3"/><rect x="84" y="128" width="32" height="42" rx="8" fill="#1a1d22" stroke="#0d0f12" stroke-width="4"/><path d="M90 140h20M90 150h20M90 160h20" stroke="#555" stroke-width="3"/>'},
    crane:{n:'Masque crâne de scène',fx:'Cache le bas du visage. Les inconnus ne te reconnaissent pas, mais tes fans, si : c\'est ton masque de star.',svg:'<path d="M45 92 Q100 70 155 92 L150 150 Q100 200 50 150Z" fill="#cfd3d8" stroke="#3a3f47" stroke-width="5"/><path d="M60 110 L140 110" stroke="#3a3f47" stroke-width="4"/><g stroke="#3a3f47" stroke-width="3">'+[66,76,86,96,106,116,126,136].map(function(x){return '<path d="M'+x+' 112 L'+x+' 132"/>';}).join('')+'</g><path d="M62 134 Q100 150 138 134" stroke="#3a3f47" stroke-width="4" fill="none"/><path d="M70 150 Q100 175 130 150" stroke="#9b59ff" stroke-width="3" fill="none" opacity=".8"/><circle cx="100" cy="98" r="5" fill="#9b59ff"/>'},
    holo:{n:'Brouilleur facial holographique',fx:'Projette un faux visage instable. Les PNJ ne te reconnaissent pas, et ça trompe aussi les caméras et la reconnaissance faciale.',svg:'<defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#00ccff"/><stop offset=".5" stop-color="#ff33cc"/><stop offset="1" stop-color="#00ff88"/></linearGradient></defs><path d="M50 60 Q100 15 150 60 Q170 130 100 195 Q30 130 50 60Z" fill="url(#hg)" opacity=".28" stroke="url(#hg)" stroke-width="3"/><g stroke="#7fe9ff" stroke-width="1.5" opacity=".55">'+[50,70,90,110,130,150,170].map(function(y,i){return '<path d="M'+(48+i%2*12)+' '+y+' H'+(152-i%3*10)+'"/>';}).join('')+'</g><ellipse cx="75" cy="95" rx="14" ry="7" fill="#fff" opacity=".7"/><ellipse cx="125" cy="95" rx="14" ry="7" fill="#fff" opacity=".7"/><path d="M80 150 Q100 160 120 150" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><rect x="140" y="40" width="40" height="14" fill="#ff33cc" opacity=".5"/><rect x="20" y="120" width="30" height="8" fill="#00ccff" opacity=".5"/>'}
  };
  var MASK_OF={tamuro:'oni',kiki:'gaz',keiyo:'crane',fury:'gaz',hunter:'holo'};
  function rMask(it){var M=MASKS[it.doc.t]||MASKS.gaz,on=it.doc.on;
    overlay('<div style="width:min(420px,100%);background:#0d0f14;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:22px;text-align:center;font-family:\'Share Tech Mono\',monospace;color:#e8eef5"><svg viewBox="0 0 200 220" style="width:220px;height:240px;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))'+(it.doc.t==='holo'?';animation:npjSpin 3s linear infinite':'')+'">'+M.svg+'</svg><div style="font:900 15px Orbitron,monospace;letter-spacing:3px;margin:6px 0">'+esc(M.n).toUpperCase()+'</div><div style="font-size:13px;line-height:1.6;opacity:.8">'+esc(M.fx)+'</div><div style="margin-top:12px;font-weight:700;letter-spacing:2px;color:'+(on?'#00ff88':'#ff8080')+'">'+(on?'🎭 PORTÉ EN CE MOMENT':'NON PORTÉ')+'</div></div>');}
  function maskItem(t){var M=MASKS[t];return {id:'mask_'+t+'_'+Date.now(),n:M.n,ic:'🎭',img:'',w:1,h:1,col:'#7f5cff',x:0,y:0,rotated:false,qty:1,doc:{k:'mask',t:t,on:false}};}
  function wornMask(){return (window.invPlaced||[]).find(function(q){return q.doc&&q.doc.k==='mask'&&q.doc.on;});}
  function toggleMask(cur){var on=!cur.doc.on;(window.invPlaced||[]).forEach(function(q){if(q.doc&&q.doc.k==='mask')q.doc.on=false;});cur.doc.on=on;
    if(window.saveInv)saveInv();if(window.renderInv)renderInv();if(window.showInvDetails)showInvDetails(cur);badge();
    try{beep(on?520:380,.12,'triangle');}catch(e){}
    if(window.NPTools&&NPTools.event)try{NPTools.event((on?'a mis : ':'a retiré : ')+cur.n);}catch(e){}}
  function badge(){var w=wornMask(),b=document.getElementById('npd-mask');
    if(!w){if(b)b.remove();return;}
    if(!b){b=document.createElement('div');b.id='npd-mask';b.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9998;background:rgba(20,10,30,.92);border:1px solid #7f5cff;border-radius:20px;padding:7px 16px;font:700 11px "Share Tech Mono",monospace;letter-spacing:2px;color:#d9ccff;box-shadow:0 0 16px rgba(127,92,255,.5);pointer-events:none;white-space:nowrap';document.body.appendChild(b);}
    b.textContent='🎭 '+(R()==='mj'?NAMES[WHO].toUpperCase()+' EST MASQUÉ — ':'MASQUÉ — ')+(MASKS[w.doc.t]?MASKS[w.doc.t].n:w.n);}
  setInterval(badge,1000);
  /* ─── fausse ordonnance (indices de falsification à repérer) ─── */
  function rOrdo(it){
    overlay('<div class="npd-paper" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;transform:rotate(.8deg)">'
      +'<div style="display:flex;justify-content:space-between;border-bottom:2px solid #1f5f8b;padding-bottom:10px;margin-bottom:12px"><div><div style="font:700 15px Arial;color:#1f5f8b">Dr Hélène VARGA</div><div style="font-size:11px;line-height:1.5">Médecine générale · Implantologie légère<br>Polyclinique LUMEN — Secteur 4<br>27 boulevard des Néons, 75011 NEO-PARIS<br>N° praticien : NP-MED 4471-0932</div></div>'
      +'<div style="text-align:right;font-size:11px;line-height:1.5"><div style="font:700 22px Georgia,serif;color:#1f5f8b">✚</div>Tél. 01 77 42 90 13<br>Sur rendez-vous</div></div>'
      +'<div style="display:flex;justify-content:space-between;margin-bottom:16px"><div>Patient : <span style="font:italic 17px \'Segoe Script\',\'Brush Script MT\',cursive;color:#14286b">M. Ronan Delcourt</span></div><div>Neo-Paris, le <span style="font:italic 17px \'Segoe Script\',cursive;color:#14286b">31/04/2077</span></div></div>'
      +'<div style="font:700 12px Arial;letter-spacing:2px;margin-bottom:8px">ORDONNANCE</div>'
      +'<div style="font:italic 16px/1.9 \'Segoe Script\',\'Brush Script MT\',cursive;color:#14286b;padding-left:10px">'
      +'1) Doliprane (paracétamol) 1 g — 2 boîtes<br>&nbsp;&nbsp;&nbsp;1 cp 3 fois par jour si douleur<br>'
      +'2) Morphine — ampoules injectables<br>&nbsp;&nbsp;&nbsp;selon douleur, sur avis médical<br>'
      +'3) Seringues stériles + aiguilles — 1 boîte<br>&nbsp;&nbsp;&nbsp;QSP 1 mois · <b>à renouveler 3 fois</b></div>'
      +'<div style="margin-top:22px;display:flex;justify-content:space-between;align-items:flex-end"><div style="font-size:10px;opacity:.7;max-width:55%">Ne pas dépasser la dose prescrite. Produits délivrés uniquement en officine agréée EuroTech.</div>'
      +'<div style="position:relative;width:200px;height:90px"><div style="position:absolute;right:0;top:0;transform:rotate(-9deg);border:3px solid #2d4fa8;color:#2d4fa8;border-radius:6px;padding:4px 10px;font:700 10px/1.3 Arial;text-align:center;opacity:.75;mix-blend-mode:multiply">Dr H. VARGA<br>POLYCLINQUE LUMEN<br>NP-MED 4471-0923</div>'
      +'<div style="position:absolute;left:10px;bottom:0;font:italic 30px \'Brush Script MT\',\'Segoe Script\',cursive;color:#0b0b0b">H. Varga</div></div></div>'
      +'<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 70% 30%,rgba(255,255,255,0) 60%,rgba(120,100,60,.08))"></div></div>',
      'Une ordonnance… mais quelque chose cloche. Un œil attentif (ou Fury) peut repérer la falsification.');
  }
  var RENDER={ordo:rOrdo,mask:rMask,id:rId,shard:rShard,ordre:rOrdre,liste:rListe,carte:rCarte,puce:rPuce,note:rNote};
  function openDoc(it){(RENDER[it.doc.k]||rNote)(it);}

  /* ─── QTE de déchiffrement (Moon) ─── */
  var Q=null,AC=null;
  function beep(f,d,t){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();o.type=t||'square';o.frequency.value=f;g.gain.value=.04;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+(d||.08));o.stop(AC.currentTime+(d||.08));}catch(e){}}
  var KEYS=['←','↑','→','↓'],KC={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:3};
  function stopQte(){if(Q){clearInterval(Q.iv);window.removeEventListener('keydown',Q.kh,true);Q=null;}}
  function startQte(it){
    overlay('<div class="npd-qte"><h3>DÉCHIFFREMENT — ICE NOIR</h3><div style="font-size:11px;opacity:.7">Recopie chaque séquence avant que la fenêtre ne se ferme · flèches du clavier ou boutons</div>'
      +'<div class="npd-key" id="npd-k">·</div><div class="npd-tb"><i id="npd-t"></i></div><div class="npd-pg"><i id="npd-p"></i></div>'
      +'<div style="display:flex;justify-content:space-between;margin-top:8px;font-size:12px"><span id="npd-st">CONNEXION AU SHARD…</span><span class="npd-lives" id="npd-l">♥♥♥</span></div>'
      +'<div class="npd-pads">'+KEYS.map(function(k,i){return '<button data-i="'+i+'">'+k+'</button>';}).join('')+'</div></div>');
    Q={it:it,n:0,need:12,lives:3,cur:-1,t0:0,win:1500};
    document.querySelectorAll('.npd-pads button').forEach(function(b){b.onclick=function(){press(+b.dataset.i);};});
    Q.kh=function(e){if(e.key in KC){e.preventDefault();e.stopPropagation();press(KC[e.key]);}};
    window.addEventListener('keydown',Q.kh,true);
    setTimeout(next,700);
    Q.iv=setInterval(function(){if(!Q||Q.cur<0)return;var p=1-(Date.now()-Q.t0)/Q.win;var t=document.getElementById('npd-t');if(t)t.style.width=Math.max(0,p*100)+'%';if(p<=0)fail('TROP LENT');},30);
  }
  function next(){if(!Q)return;Q.cur=Math.floor(Math.random()*4);Q.t0=Date.now();Q.win=Math.max(700,1500-Q.n*65);var k=document.getElementById('npd-k');k.className='npd-key';k.textContent=KEYS[Q.cur];document.getElementById('npd-st').textContent='BLOC '+(Q.n+1)+'/'+Q.need;}
  function press(i){if(!Q||Q.cur<0)return;if(i===Q.cur){Q.n++;beep(900+Q.n*40,.06);var k=document.getElementById('npd-k');k.className='npd-key hit';document.getElementById('npd-p').style.width=(Q.n/Q.need*100)+'%';Q.cur=-1;
      if(Q.n>=Q.need){win();return;}setTimeout(next,180);}else fail('MAUVAISE CLÉ');}
  function fail(why){if(!Q)return;Q.lives--;beep(140,.25,'sawtooth');var k=document.getElementById('npd-k');k.className='npd-key miss';document.getElementById('npd-l').textContent='♥♥♥'.slice(0,Math.max(0,Q.lives))+'♡♡♡'.slice(0,3-Math.max(0,Q.lives));document.getElementById('npd-st').textContent=why+' — L\'ICE RIPOSTE';Q.cur=-1;
    if(Q.lives<=0){var it=Q.it;stopQte();var box=document.querySelector('.npd-qte');box.insertAdjacentHTML('beforeend','<div style="margin-top:14px;color:#ff3040;font-weight:700;letter-spacing:2px">✖ CONNEXION COUPÉE PAR L\'ICE</div><button class="npd-btn" id="npd-re" disabled>RÉESSAYER (10 s)</button>');
      var s=10,b=document.getElementById('npd-re'),iv=setInterval(function(){s--;if(!document.getElementById('npd-re')){clearInterval(iv);return;}if(s<=0){clearInterval(iv);b.disabled=false;b.textContent='RÉESSAYER';b.onclick=function(){startQte(it);};}else b.textContent='RÉESSAYER ('+s+' s)';},1000);return;}
    setTimeout(next,600);}
  function win(){var it=Q.it;stopQte();[523,659,784,1046].forEach(function(f,i){setTimeout(function(){beep(f,.12,'triangle');},i*110);});
    var me=(window.invPlaced||[]).find(function(x){return x.id===it.id;});if(me){me.doc.dec=true;if(window.saveInv)saveInv();if(window.renderInv)renderInv();if(window.showInvDetails)showInvDetails(me);}
    if(window.NPTools&&NPTools.event)try{NPTools.event('Moon a déchiffré : '+it.n);}catch(e){}
    document.getElementById('npd-st').textContent='CHIFFREMENT CASSÉ ✔';setTimeout(function(){openDoc(me||it);},700);}

  /* ─── donner à un autre joueur ─── */
  var gc=null;
  function giveMenu(it){
    var o=overlay('<div class="npd-give"><div style="letter-spacing:2px;margin-bottom:6px">DONNER « '+esc(it.n)+' » À…</div><div style="font-size:11px;opacity:.6">L\'objet quitte ton inventaire et se range tout seul dans le sien.</div>'
      +Object.keys(NAMES).filter(function(k){return k!==WHO;}).map(function(k){return '<button data-k="'+k+'">'+NAMES[k].toUpperCase()+(k==='hunter'&&it.doc&&it.doc.enc&&!it.doc.dec?' · sait déchiffrer':'')+'</button>';}).join('')+'<div id="npd-gr" style="margin-top:10px;font-size:12px"></div></div>');
    o.querySelectorAll('.npd-give button').forEach(function(b){b.onclick=function(){give(it,b.dataset.k);};});
  }
  function give(it,to){
    var r=document.getElementById('npd-gr');r.textContent='Transfert…';
    if(typeof mqtt==='undefined'){r.textContent='⚠ Hors ligne.';return;}
    var T=INVT[to]+code(),last=null,done=false;
    if(!gc)gc=mqtt.connect(window.BROKER||'wss://broker.emqx.io:8084/mqtt',{clientId:'npd'+Date.now(),clean:true,connectTimeout:8000});
    function go(){gc.subscribe(T);gc.publish(T,JSON.stringify({type:'requestState'}));setTimeout(function(){gc.unsubscribe(T);done=true;place();},1600);}
    var onMsg=function(t,p){if(t===T&&!done){try{var d=JSON.parse(p.toString());if(d.type==='inventory')last=d;}catch(e){}}};
    gc.on('message',onMsg);
    if(gc.connected)go();else gc.once('connect',go);
    function place(){
      gc.removeListener('message',onMsg);
      var inv=last||{},gw=inv.gridW||10,gh=inv.gridH||10,placed=(inv.placed||[]).slice();
      var cells=new Set(inv.cells||(function(){var a=[];for(var y=2;y<7;y++)for(var x=2;x<7;x++)a.push(x+','+y);return a;})());
      function ok(x,y,w,h){if(x<0||y<0||x+w>gw||y+h>gh)return false;for(var cy=y;cy<y+h;cy++)for(var cx=x;cx<x+w;cx++)if(!cells.has(cx+','+cy))return false;return !placed.some(function(q){var iw=q.rotated?q.h:q.w,ih=q.rotated?q.w:q.h;return !(x+w<=q.x||x>=q.x+iw||y+h<=q.y||y>=q.y+ih);});}
      var spot=null;[[it.w,it.h,false],[it.h,it.w,true]].some(function(o){for(var y=0;y<=gh-o[1];y++)for(var x=0;x<=gw-o[0];x++)if(ok(x,y,o[0],o[1])){spot={x:x,y:y,rot:o[2]&&it.w!==it.h};return true;}return false;});
      if(!spot){r.innerHTML='<b style="color:#ff5060">L\'inventaire de '+NAMES[to]+' est plein.</b>';return;}
      var copy=JSON.parse(JSON.stringify(it));copy.id='i'+Date.now();copy.x=spot.x;copy.y=spot.y;copy.rotated=spot.rot;
      placed.push(copy);
      gc.publish(T,JSON.stringify({type:'inventory',placed:placed,gridW:gw,gridH:gh,cells:Array.from(cells),displayMode:inv.displayMode||'puzzle'}),{retain:true});
      window.invPlaced=window.invPlaced.filter(function(q){return q.id!==it.id;});
      if(typeof invPlaced!=='undefined')invPlaced=window.invPlaced;
      if(window.saveInv)saveInv();if(window.renderInv)renderInv();if(window.showInvDetails)showInvDetails(null);
      if(window.NPTools&&NPTools.event)try{NPTools.event('a donné « '+it.n+' » à '+NAMES[to]);}catch(e){}
      r.innerHTML='<b style="color:#00ff88">✔ Donné à '+NAMES[to]+'.</b>';setTimeout(close,1100);
    }
  }

  /* objets ramassés avant l'ajout des documents : on retrouve leur type par le nom */
  var LEGACY={'datashard chiffré':['shard','Registre des virements : 40 000 eb versés par un intermédiaire d\'Arasaka au poseur de la bombe. Signature numérique d\'Oni Makai.'],
    'ordre de mission':['ordre','Éliminer les témoins du Cabaret Fantôme. Ne laisser aucune trace.'],
    'puce mémoire de caméra':['puce','Les dernières images de la caméra du hall : on y voit clairement le visage de la personne qui a déposé la bombe.'],
    'carte d\'accès corpo':['carte','Badge magnétique au nom d\'un cadre d\'Arasaka — accès niveau 3 au siège de Neo-Paris.'],
    'liste de cibles':['liste','Une adresse que vous connaissez bien.']};
  function fixLegacy(it){if(it&&!it.doc){var L=LEGACY[String(it.n||'').toLowerCase()];if(L){it.doc={k:L[0],t:L[1],enc:L[0]==='shard',dec:false};return true;}}return false;}
  /* ─── branchement sur la fiche d'objet ─── */
  function hook(){
    var o=window.showInvDetails;if(!o||o._npd)return;
    var w=function(it){
      o.apply(this,arguments);
      if(!it||it.id==null)return;
      var cur=(window.invPlaced||[]).find(function(x){return x.id===it.id;});
      if(!cur)return; /* objet de la bibliothèque, pas de l'inventaire */
      if(fixLegacy(cur)&&R()!=='mj'&&window.saveInv)try{saveInv();}catch(e){}
      var det=document.getElementById('inv-details');if(!det)return;
      var b=document.createElement('div');b.className='npd-act';
      var D=cur.doc,locked=D&&D.enc&&!D.dec,canDec=locked&&(WHO==='hunter');
      b.innerHTML=(D?'<div class="lock">'+(KIND_LABEL[D.k]||'Document')+(locked?' · 🔒 CHIFFRÉ':D.enc?' · 🔓 déchiffré':'')+(D.k==='mask'&&D.on?' · 🎭 PORTÉ':'')+'</div>'
        +(canDec?'<button class="dec" data-a="dec">🔓 DÉCHIFFRER</button>':'')
        +(D.k==='mask'?'<button class="'+(D.on?'':'dec')+'" data-a="mask">'+(D.on?'🙂 RETIRER LE MASQUE':'🎭 METTRE LE MASQUE')+'</button>':'')
        +'<button class="main" data-a="see">'+((D.k==='carte'||D.k==='id')?'💳 SORTIR LA CARTE':D.k==='puce'?'▶ LIRE LA VIDÉO':'📄 EXAMINER')+'</button>':'')
        +'<button data-a="give">🤝 '+(R()==='mj'?'DÉPLACER VERS…':'DONNER À…')+'</button>';
      b.querySelectorAll('button').forEach(function(x){x.onclick=function(e){e.stopPropagation();var a=x.dataset.a;if(a==='see')openDoc(cur);else if(a==='mask')toggleMask(cur);else if(a==='dec')startQte(cur);else giveMenu(cur);};});
      det.insertBefore(b,det.firstChild);
    };
    w._npd=1;window.showInvDetails=w;
  }

  /* ─── synchro robuste : copie locale + ajout direct d'objet (npAdd) ─── */
  var LSK={kiki:'kiki_inv_',fury:'fury_inv_',tamuro:'tamuro_inv_',keiyo:'keiyo_inv_',hunter:'hunter_inv_'};
  function myTopic(){return code()?INVT[WHO]+code():null;}
  function mirror(d){try{localStorage.setItem(LSK[WHO]+code(),JSON.stringify({placed:d.placed||[],w:d.gridW||10,h:d.gridH||10,cells:d.cells,displayMode:d.displayMode||'puzzle'}));}catch(e){}}
  function addHere(item,here){
    if(!here&&WHO==='kiki'&&window.invContainer&&window.invContainer!=='sac')return false;
    var pl=window.invPlaced||[];if(pl.some(function(q){return q.id===item.id;}))return true;
    var gw=window.invW||10,gh=window.invH||10,cells=window.invActiveCells||new Set();
    function ok(x,y,w,h){if(x<0||y<0||x+w>gw||y+h>gh)return false;for(var cy=y;cy<y+h;cy++)for(var cx=x;cx<x+w;cx++)if(!cells.has(cx+','+cy))return false;return !pl.some(function(q){var iw=q.rotated?q.h:q.w,ih=q.rotated?q.w:q.h;return !(x+w<=q.x||x>=q.x+iw||y+h<=q.y||y>=q.y+ih);});}
    var spot=null;[[item.w,item.h,false],[item.h,item.w,true]].some(function(o){for(var y=0;y<=gh-o[1];y++)for(var x=0;x<=gw-o[0];x++)if(ok(x,y,o[0],o[1])){spot={x:x,y:y,rot:o[2]&&item.w!==item.h};return true;}return false;});
    if(!spot)return false;
    var c=JSON.parse(JSON.stringify(item));c.x=spot.x;c.y=spot.y;c.rotated=spot.rot;pl.push(c);window.invPlaced=pl;
    if(window.saveInv)saveInv();if(window.renderInv)renderInv();return true;
  }
  function idItem(){var I=IDS[WHO];return {id:'id_'+WHO+'_'+Date.now(),n:'Carte d\'identité',ic:'🪪',img:'',w:1,h:1,col:I.col,x:0,y:0,rotated:false,qty:1,doc:{k:'id',t:WHO}};}
  /* Remise automatique (une seule fois par partie) de la carte d'identité dans l'inventaire du joueur */
  function grantMask(){
    if(R()!==WHO||!code())return;var K='np_maskgiven_'+WHO+'_'+code();
    try{if(localStorage.getItem(K))return;}catch(e){}
    if((window.invPlaced||[]).some(function(q){return q.doc&&q.doc.k==='mask';})){try{localStorage.setItem(K,'1');}catch(e){}return;}
    if(addHere(maskItem(MASK_OF[WHO]||'gaz'))){try{localStorage.setItem(K,'1');}catch(e){}}
  }
  function grantId(){
    if(R()!==WHO||!code())return;var K='np_idgiven_'+WHO+'_'+code();
    try{if(localStorage.getItem(K))return;}catch(e){}
    var pl=window.invPlaced||[];if(pl.some(function(q){return q.doc&&q.doc.k==='id';})){try{localStorage.setItem(K,'1');}catch(e){}return;}
    if(addHere(idItem())){try{localStorage.setItem(K,'1');}catch(e){}}
  }
  setInterval(function(){if(window.mc&&window.mc.connected&&!grantId._t){grantId._t=Date.now();}if(grantId._t&&!grantId._d&&Date.now()-grantId._t>4000){grantId._d=1;grantId();setTimeout(grantMask,700);}},1000);
  var bound=null;
  setInterval(function(){
    var m=window.mc;if(!m||m===bound||typeof m.on!=='function')return;bound=m;
    m.on('message',function(t,p){
      if(t!==myTopic()||!p||!p.length)return;var d;try{d=JSON.parse(p.toString());}catch(e){return;}
      if(d.type==='inventory'){if(!(WHO==='kiki'&&window.invContainer&&window.invContainer!=='sac'))mirror(d);}
      else if(d.type==='npAdd'&&d.item){setTimeout(function(){addHere(d.item);},400);}
    });
  },800);

  /* ─── MJ : objets spéciaux à donner directement (bibliothèque) ─── */
  var SPECIAL=[['ordo','Ordonnance (falsifiée)','📝',1,1],['mask:oni','Masque Oni','🎭',1,1],['mask:gaz','Masque respiratoire','🎭',1,1],['mask:crane','Masque crâne de scène','🎭',1,1],['mask:holo','Brouilleur facial holo','🎭',1,1],['id','Carte d\'identité','🪪',1,1],['carte','Carte d\'accès corpo','💳',1,1],['ordre','Ordre de mission','📁',2,1],['liste','Liste de cibles','📜',1,2],['shard','Datashard chiffré','💾',1,1],['puce','Puce mémoire de caméra','📼',1,1]];
  function hookLib(){
    var o=window.renderInvLib;if(!o||o._npd)return;
    var w=function(){o.apply(this,arguments);if(R()!=='mj')return;var l=document.getElementById('inv-lib');if(!l||!l.parentNode)return;
      var old=document.getElementById('npd-spec');if(old)old.remove();
      var b=document.createElement('div');b.id='npd-spec';b.style.cssText='margin:0 0 10px;padding:8px;border:1px solid rgba(45,156,219,.4);border-radius:6px;background:rgba(45,156,219,.06)';
      b.innerHTML='<div style="font:10px \'Share Tech Mono\',monospace;letter-spacing:2px;color:#7fd4ff;margin-bottom:6px">🗂 OBJETS SPÉCIAUX (consultables)</div>'+SPECIAL.map(function(x,i){return '<div class="inv-ie" data-i="'+i+'" style="cursor:pointer"><span class="inv-ie-ic">'+x[2]+'</span><span class="inv-ie-n">'+esc(x[1])+' <small style="opacity:.5">'+x[3]+'×'+x[4]+'</small></span></div>';}).join('')+'<div id="npd-spec-r" style="font-size:11px;margin-top:4px"></div>';
      b.querySelectorAll('[data-i]').forEach(function(el){el.onclick=function(){var x=SPECIAL[+el.dataset.i],L=LEGACY[x[1].toLowerCase()];if(x[0]==='ordo'){addHere({id:'ordo'+Date.now(),n:'Ordonnance',ic:'📝',img:'',w:1,h:1,col:'#1f5f8b',x:0,y:0,rotated:false,qty:1,doc:{k:'ordo',t:''}},true);var ro=document.getElementById('npd-spec-r');if(ro)ro.innerHTML='<span style="color:#00ff88">✔ Ordonnance ajoutée</span>';return;}if(x[0].indexOf('mask:')===0){addHere(maskItem(x[0].slice(5)),true);var rm=document.getElementById('npd-spec-r');if(rm)rm.innerHTML='<span style="color:#00ff88">✔ '+esc(x[1])+' ajouté</span>';return;}if(x[0]==='id'){addHere(idItem(),true);var r0=document.getElementById('npd-spec-r');if(r0)r0.innerHTML='<span style="color:#00ff88">✔ Carte d\'identité ajoutée</span>';return;}
        var ok=addHere({id:'sp'+Date.now(),n:x[1],ic:x[2],img:'',w:x[3],h:x[4],col:'#2d9cdb',x:0,y:0,rotated:false,qty:1,doc:{k:x[0],t:L?L[1]:'',enc:x[0]==='shard',dec:false}},true);
        var r=document.getElementById('npd-spec-r');if(r)r.innerHTML=ok?'<span style="color:#00ff88">✔ '+esc(x[1])+' ajouté</span>':'<span style="color:#ff5060">Inventaire plein</span>';};});
      l.parentNode.insertBefore(b,l);};
    w._npd=1;window.renderInvLib=w;
  }
  hook();hookLib();try{if(R()==='mj'&&window.renderInvLib)renderInvLib();}catch(e){}
  window.npDoc={open:openDoc,qte:startQte};
})();
