/* Hadi seslendirme katmanı: sayfaların cihaz sesiyle okuttuğu cümleleri
   ElevenLabs "Defne" kayıtlarıyla çalar. Kaydı olmayan cümle cihazın Türkçe sesine düşer. */
(function(){
  if(window.__HSES)return;window.__HSES=1;
  var M=window.HSES_M||{};          /* kimlik -> 1 ; ses/v/m.js doldurur */
  var BASE=(document.currentScript&&document.currentScript.src||'').replace(/hses\.js.*$/,'')+'v/';
  function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
  function hid(t){var h=0x811c9dc5;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return ('0000000'+h.toString(16)).slice(-8)}
  window.hsesId=function(t){return hid(norm(t))};
  var ss=window.speechSynthesis,RealU=window.SpeechSynthesisUtterance;
  var realSpeak=ss&&ss.speak.bind(ss),realCancel=ss&&ss.cancel.bind(ss),realVoices=ss&&ss.getVoices.bind(ss);
  var ac=null,cur=null,curA=null,busy=false,cache={};
  function ctx(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){}return ac}
  ['pointerdown','keydown','touchend'].forEach(function(ev){addEventListener(ev,ctx,{capture:true,passive:true})});
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  function buf(id){if(cache[id])return cache[id];var c=ctx();
    return cache[id]=fetch(BASE+id+'.mp3').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){return new Promise(function(ok,no){c.decodeAudioData(b,ok,no)})}).catch(function(){delete cache[id];return null})}
  function fire(u,n){try{u['on'+n]&&u['on'+n]({type:n,utterance:u})}catch(e){}(u._l[n]||[]).forEach(function(f){try{f({type:n,utterance:u})}catch(e){}})}
  function stop(){busy=false;if(cur){try{cur.onended=null;cur.stop()}catch(e){}cur=null}if(curA){try{curA.onended=null;curA.pause()}catch(e){}curA=null}}
  function fallback(u){if(!realSpeak){fire(u,'end');return}
    try{var r=new RealU(u.text);r.lang=u.lang||'tr-TR';r.rate=u.rate;r.pitch=u.pitch;r.volume=u.volume;
      var v=u.voice;if(v&&window.SpeechSynthesisVoice&&v instanceof SpeechSynthesisVoice)r.voice=v;else{var t=(realVoices()||[]).filter(function(x){return /^tr/i.test(x.lang)})[0];if(t)r.voice=t}
      r.onstart=function(){fire(u,'start')};r.onend=function(){fire(u,'end')};r.onerror=function(){fire(u,'error')};realSpeak(r)}catch(e){fire(u,'end')}}
  /* Cümlenin kaydı yoksa, cümle parçalarının kayıtları sırayla çalınır ("Kulak farklı." + "Diğerleri: sebzeler.") */
  function ids(t){var n=norm(t),id=hid(n);if(M[id])return[id];
    var p=n.replace(/([.!?…])\s+(?=[A-ZÇĞİÖŞÜ“"])/g,'$1\u0001').split('\u0001');if(p.length<2)return null;
    var r=p.map(function(x){return hid(x)});return r.every(function(x){return M[x]})?r:null}
  function play(u){var L=ids(u.text);
    if(!L){fallback(u);return}
    stop();busy=true;var tok={};play.t=tok;var i=0,started=false;
    var c=ctx(),fail=function(){if(play.t!==tok)return;busy=false;fallback(u)};
    function st(){if(!started){started=true;fire(u,'start')}}
    function next(){if(play.t!==tok)return;if(i>=L.length){busy=false;cur=null;curA=null;fire(u,'end');return}var id=L[i++];
      if(c&&c.state==='running'){buf(id).then(function(b){if(play.t!==tok)return;if(!b){fail();return}
          var s=c.createBufferSource(),g=c.createGain();g.gain.value=u.volume==null?1:u.volume;s.buffer=b;s.connect(g);g.connect(c.destination);s.onended=function(){setTimeout(next,i<L.length?250:0)};cur=s;s.start();st()})}
      else{var a=new Audio(BASE+id+'.mp3');curA=a;a.onended=function(){setTimeout(next,i<L.length?250:0)};a.onerror=fail;
        a.play().then(st).catch(fail)}}
    next()}
  function U(t){this.text=t==null?'':String(t);this.lang='tr-TR';this.voice=null;this.rate=1;this.pitch=1;this.volume=1;this._l={};this.onend=this.onstart=this.onerror=null}
  U.prototype.addEventListener=function(n,f){(this._l[n]=this._l[n]||[]).push(f)};
  U.prototype.removeEventListener=function(n,f){this._l[n]=(this._l[n]||[]).filter(function(x){return x!==f})};
  window.SpeechSynthesisUtterance=U;
  if(!ss){try{window.speechSynthesis=ss={getVoices:function(){return[]},onvoiceschanged:null}}catch(e){return}}
  ss.speak=function(u){if(!(u instanceof U)){realSpeak&&realSpeak(u);return}play(u)};
  ss.cancel=function(){play.t=null;stop();try{realCancel&&realCancel()}catch(e){}};
  var FAKE={name:'Hadi (Defne)',lang:'tr-TR',localService:true,default:false,voiceURI:'hadi-defne'};
  ss.getVoices=function(){var v=[];try{v=realVoices?realVoices():[]}catch(e){}v=Array.prototype.slice.call(v||[]);
    if(!v.some(function(x){return /^tr/i.test(x.lang)}))v.unshift(FAKE);else v.unshift(FAKE);return v};
  try{Object.defineProperty(ss,'speaking',{configurable:true,get:function(){return busy||!!(realSpeak&&speechSynthesis.__proto__&&Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ss),'speaking')&&Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ss),'speaking').get.call(ss))}})}catch(e){}
})();
