(function(){
  var H=document.documentElement,$=function(i){return document.getElementById(i)},todos=function(s){return [].slice.call(document.querySelectorAll(s))};
  var lee=function(k){try{return localStorage.getItem(k)}catch(e){return null}},pon=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
  // cabecera
  var nav=$('nav'),b=$('burger');
  function s(){nav.classList.toggle('scrolled',scrollY>8)}addEventListener('scroll',s,{passive:true});s();
  function menu(o){H.classList.toggle('menu-open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú')}
  b.addEventListener('click',function(){menu(!H.classList.contains('menu-open'))});
  document.addEventListener('click',function(e){if(H.classList.contains('menu-open')&&!e.target.closest('#nav'))menu(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&H.classList.contains('menu-open')){menu(false);b.focus()}});
  // día y noche
  if($('tema')){
  var rotula=function(){$('tema').setAttribute('aria-label',H.dataset.theme==='dark'?'Cambiar a modo día':'Cambiar a modo noche')};rotula();
  $('tema').addEventListener('click',function(){H.dataset.theme=H.dataset.theme==='dark'?'light':'dark';pon('ns-tema',H.dataset.theme);rotula()})}
  // lo marcado: se queda en este navegador hasta que la persona lo envía
  var K='ns-me-pasa-'+document.body.dataset.sector,est={m:[],o:''};
  try{var g=JSON.parse(lee(K));if(g&&Array.isArray(g.m))est={m:g.m,o:String(g.o||'')}}catch(e){}
  var otro=$('otro');if(otro){otro.value=est.o;otro.addEventListener('input',function(){est.o=otro.value;pinta()})}
  function mensaje(){var o=est.o.trim();if(!est.m.length&&!o)return 'Hola, tengo '+document.body.dataset.tengo+' y me gustaría pedir el diagnóstico.';
    return 'Hola, tengo '+document.body.dataset.tengo+' y me pasa esto:\n'+est.m.map(function(x){return '· '+x+'\n'}).join('')+(o?(est.m.length?'· Además: ':'· ')+o+'\n':'')+'¿Qué miraríais primero?'}
  function pinta(){
    todos('.mp').forEach(function(x){x.setAttribute('aria-pressed',est.m.indexOf(x.dataset.p)>-1)});
    var n=est.m.length+(est.o.trim()?1:0),t=encodeURIComponent(mensaje());
    $('cuenta').textContent=n?'Has marcado '+n+(n===1?' cosa':' cosas'):'';$('bandeja').hidden=!n;document.body.classList.toggle('con-bandeja',!!n);
    todos('[data-wa]').forEach(function(a){a.href='https://wa.me/34666162903?text='+t});
    todos('[data-correo]').forEach(function(a){a.href='mailto:hola@nearscale.es?subject='+encodeURIComponent('Diagnóstico')+'&body='+t});
    pon(K,JSON.stringify(est))}
  todos('.mp').forEach(function(x){x.addEventListener('click',function(){var i=est.m.indexOf(x.dataset.p);if(i>-1)est.m.splice(i,1);else est.m.push(x.dataset.p);pinta()})});
  pinta();
  // enlaces a páginas que aún no están en la maqueta
  var r;todos('[data-pendiente]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var v=$('aviso');v.textContent='Esta página aún no está en la maqueta';v.classList.add('on');clearTimeout(r);r=setTimeout(function(){v.classList.remove('on')},2200)})});
})();
