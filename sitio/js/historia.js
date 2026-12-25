// El caso paso a paso: el escenario se queda fijo y cambia con el paso que se está leyendo. El desplazamiento es el normal del navegador.
(function(){
  var e=document.querySelector('.hs-e'),P=[].slice.call(document.querySelectorAll('.hs-p')),V=[].slice.call(e.querySelectorAll('.v-ca-p')),n=0,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,pide=false;
  function pon(i){if(i===n)return;n=i;e.dataset.n=i;P.forEach(function(p,j){p.classList.toggle('on',j===i)});V.forEach(function(p,j){p.classList.toggle('on',j===i)})}
  function mira(){pide=false;var movil=innerWidth<=860,y=movil?(e.getBoundingClientRect().bottom+innerHeight)/2+20:innerHeight*.55,k=0;
    P.forEach(function(p,j){if(p.getBoundingClientRect().top<=y)k=j});pon(k);
    if(!quieto)e.style.setProperty('--giro',(-P[0].parentNode.getBoundingClientRect().top/9).toFixed(1)+'deg')}
  function rueda(){if(!pide){pide=true;requestAnimationFrame(mira)}}
  addEventListener('scroll',rueda,{passive:true});addEventListener('resize',rueda);mira();
  // Animación por fotogramas: se descarga al acercarse y avanza (o vuelve) hasta la parada del paso
  [].forEach.call(e.querySelectorAll('canvas[data-fotos]'),function(c){
    var x=c.getContext('2d'),N=+c.dataset.total,T=c.dataset.paradas.split(' ').map(Number),I=[],f=0,puesto=-1,t0=0,marcha=false;
    function lista(k){return I[k]&&I[k].complete&&I[k].naturalWidth}
    function pinta(){var k=f;while(k>0&&!lista(k))k--;if(k!==puesto&&lista(k)){puesto=k;x.drawImage(I[k],0,0,c.width,c.height)}}
    function anda(t){var d=T[n]-f;if(!d){marcha=false;pinta();return}
      if(quieto)f=T[n];else if(t-t0>=(Math.abs(d)>30?22:42)&&(d<0||lista(f+1))){t0=t;f+=d>0?1:-1}
      pinta();requestAnimationFrame(anda)}
    function sigue(){if(I.length&&!marcha){marcha=true;requestAnimationFrame(anda)}}
    function carga(){for(var k=0;k<N;k++){I[k]=new Image();I[k].onload=function(){if(!marcha)pinta()};I[k].src=c.dataset.fotos+('0'+k).slice(-2)+'.webp'}sigue()}
    new MutationObserver(sigue).observe(e,{attributes:true,attributeFilter:['data-n']});
    if(!('IntersectionObserver' in window)){carga();return}
    var o=new IntersectionObserver(function(v){if(v[0].isIntersecting){o.disconnect();carga()}},{rootMargin:'900px 0px'});o.observe(e)});
  [].forEach.call(e.querySelectorAll('[data-ir]'),function(b){b.addEventListener('click',function(){P[+b.dataset.ir].scrollIntoView({behavior:quieto?'auto':'smooth',block:'center'})})});
})();
