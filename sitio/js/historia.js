// El caso paso a paso: el escenario se queda fijo y cambia con el paso que se está leyendo. El desplazamiento es el normal del navegador.
(function(){
  var e=document.querySelector('.hs-e'),P=[].slice.call(document.querySelectorAll('.hs-p')),V=[].slice.call(e.querySelectorAll('.v-ca-p')),n=0,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,pide=false;
  function pon(i){if(i===n)return;n=i;e.dataset.n=i;P.forEach(function(p,j){p.classList.toggle('on',j===i)});V.forEach(function(p,j){p.classList.toggle('on',j===i)})}
  function mira(){pide=false;var movil=innerWidth<=860,y=movil?(e.getBoundingClientRect().bottom+innerHeight)/2+20:innerHeight*.55,k=0;
    P.forEach(function(p,j){if(p.getBoundingClientRect().top<=y)k=j});pon(k);
    if(!quieto)e.style.setProperty('--giro',(-P[0].parentNode.getBoundingClientRect().top/9).toFixed(1)+'deg')}
  function rueda(){if(!pide){pide=true;requestAnimationFrame(mira)}}
  addEventListener('scroll',rueda,{passive:true});addEventListener('resize',rueda);mira();
  [].forEach.call(e.querySelectorAll('[data-ir]'),function(b){b.addEventListener('click',function(){P[+b.dataset.ir].scrollIntoView({behavior:quieto?'auto':'smooth',block:'center'})})});
})();
