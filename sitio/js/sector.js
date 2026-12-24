// «Cómo funciona» se abre debajo de cada escena.
(function(){
  [].forEach.call(document.querySelectorAll('.ver'),function(b){
    var p=document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click',function(){var abre=p.hidden;p.hidden=!abre;b.setAttribute('aria-expanded',abre);
      if(abre)p.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})})});
})();
