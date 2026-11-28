/* English / Afrikaans language switch.
   The app is written in English; when Afrikaans is chosen, every piece of interface text (and the printed reports) is translated
   from the dictionary in i18n-af.js. Your own entries (names, notes, titles) are never translated. */
(function(){
  'use strict';
  var AF=window.I18N_AF||{},RULES=window.I18N_RULES||[],AFH=window.I18N_AFH||{};
  var lang='en';
  try{lang=localStorage.getItem('ftgLang')||(((navigator.language||'').toLowerCase().indexOf('af')===0)?'af':'en');}catch(e){}
  var SKIP_ATTR='[data-notr],.obs-note,.obs-card h3,.row-main strong,.fam-name,.genus-title>span:first-child,.guidelist strong';
  var SKIP='SCRIPT,STYLE,TEXTAREA,CODE,[data-notr],.obs-note,.obs-card h3,.row-main strong,.fam-name,.genus-title>span:first-child,.guidelist strong';
  var ATTRS=['placeholder','title','aria-label','alt'];
  var seen=window.__I18N_SEEN=window.__I18N_SEEN||{};
  function T(s){
    if(lang!=='af'||s==null||s==='')return s;
    s=String(s);var t=s.trim();if(!t)return s;
    var out=AF[t];
    if(out==null){for(var i=0;i<RULES.length;i++){var m=t.match(RULES[i][0]);if(m){out=RULES[i][1].apply(null,m.slice(1));break;}}}
    if(out==null)return s;
    return s.match(/^\s*/)[0]+out+s.match(/\s*$/)[0];
  }
  function record(s){var t=(s||'').trim();if(t&&/[A-Za-z]/.test(t))seen[t]=1;}
  function skipEl(el){return el&&el.closest&&el.closest(SKIP);}
  function trNode(n){
    var el=n.parentElement;if(skipEl(el))return;
    var cur=n.nodeValue;
    if(n.__tr===undefined||cur!==n.__tr)n.__en=cur;
    if(window.__I18N_RECORD)record(n.__en);
    var out=lang==='af'?T(n.__en):n.__en;
    if(window.__I18N_RECORD&&lang==='af'&&out===n.__en&&/[A-Za-z]{2}/.test(n.__en))(window.__I18N_UNTR=window.__I18N_UNTR||{})[n.__en.trim()]=1;
    n.__tr=out;if(out!==cur)n.nodeValue=out;
  }
  function trAttr(el,name){
    var cur=el.getAttribute(name);if(cur==null)return;
    if(el.closest&&el.closest(SKIP_ATTR))return;
    el.__a=el.__a||{};el.__t=el.__t||{};
    if(el.__t[name]===undefined||cur!==el.__t[name])el.__a[name]=cur;
    if(window.__I18N_RECORD)record(el.__a[name]);
    var out=lang==='af'?T(el.__a[name]):el.__a[name];
    if(window.__I18N_RECORD&&lang==='af'&&out===el.__a[name]&&/[A-Za-z]{2}/.test(out))(window.__I18N_UNTR=window.__I18N_UNTR||{})[name+':'+out.trim()]=1;
    el.__t[name]=out;if(out!==cur)el.setAttribute(name,out);
  }
  function applyBlocks(root){
    var els=(root.querySelectorAll?root.querySelectorAll('[data-i18n]'):[]);
    for(var i=0;i<els.length;i++){
      var el=els[i];if(el.__orig===undefined)el.__orig=el.innerHTML;
      var key=el.getAttribute('data-i18n'),want=(lang==='af'&&AFH[key])?AFH[key]:el.__orig;
      if(el.__shown!==want){el.__shown=want;el.innerHTML=want;}
    }
  }
  function sweep(root){
    if(!root)return;
    if(root.nodeType===3){trNode(root);return;}
    if(root.nodeType!==1&&root.nodeType!==9)return;
    applyBlocks(root);
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;
    while((n=w.nextNode()))trNode(n);
    var base=root.nodeType===1?[root]:[];
    var els=base.concat([].slice.call(root.querySelectorAll('[placeholder],[title],[aria-label],[alt]')));
    els.forEach(function(el){ATTRS.forEach(function(a){if(el.hasAttribute&&el.hasAttribute(a))trAttr(el,a);});});
  }
  var obs=new MutationObserver(function(list){
    list.forEach(function(m){
      if(m.type==='childList')m.addedNodes.forEach(sweep);
      else if(m.type==='characterData')trNode(m.target);
      else if(m.type==='attributes')trAttr(m.target,m.attributeName);
    });
  });
  var origTitle=document.title;
  function apply(){
    document.documentElement.lang=lang;
    document.title=lang==='af'?T(origTitle):origTitle;
    sweep(document.body);
    var en=document.getElementById('langEn'),af=document.getElementById('langAf');
    if(en)en.classList.toggle('active',lang==='en');if(af)af.classList.toggle('active',lang==='af');
    if(en)en.setAttribute('aria-pressed',lang==='en');if(af)af.setAttribute('aria-pressed',lang==='af');
  }
  function setLang(l){
    lang=l==='af'?'af':'en';
    try{localStorage.setItem('ftgLang',lang);}catch(e){}
    apply();
    if(typeof window.__onLang==='function')window.__onLang(lang);
  }
  /* patch alert / confirm so dialog messages are translated too */
  var _alert=window.alert.bind(window),_confirm=window.confirm.bind(window);
  window.alert=function(m){return _alert(T(m));};
  window.confirm=function(m){return _confirm(T(m));};
  window.T=T;window.getLang=function(){return lang;};window.setLang=setLang;
  window.LOC=function(){return lang==='af'?'af-ZA':'en-GB';};
  function init(){
    var en=document.getElementById('langEn'),af=document.getElementById('langAf');
    if(en)en.onclick=function(){setLang('en');};
    if(af)af.onclick=function(){setLang('af');};
    apply();
    obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
