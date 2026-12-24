function ambito(k){var d=document,r=d.getElementById(k),n=function(q){return q.replace(/#(?=[a-z])/g,'#'+k+'-')};return {getElementById:function(i){return d.getElementById(k+'-'+i)},querySelector:function(q){return r.querySelector(n(q))},querySelectorAll:function(q){return r.querySelectorAll(n(q))},createElement:function(e){return d.createElement(e)}}}
var casos={};
function motor(document,window){/* Motor común de las escenas: Escena (hoy / con el servicio) y Pasos (así funciona). */
(function(){
  var quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,$=function(i){return document.getElementById(i)},todos=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  // Cada elemento con data-a (y data-z) se ve desde ese milisegundo de su escena.
  window.Escena=function(o){
    var H=$('hist'),modo='hoy',t=0,ult=0,vis=!('IntersectionObserver' in window),auto=true,espera=0,B=todos('.sel button');
    function pinta(){
      todos('[data-a]',H).forEach(function(x){var v=t>=+x.dataset.a&&(!x.dataset.z||t<+x.dataset.z);x.classList.toggle('on',v)});
      B.forEach(function(b){b.style.setProperty('--av',b.dataset.m===modo?t/o.dura[modo]:0)});
      if(o.pinta)o.pinta(modo,t)}
    function pon(m){modo=m;t=quieto?o.dura[m]:0;espera=0;H.dataset.modo=m;B.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m)});pinta()}
    function paso(a){var d=Math.min(60,a-ult);ult=a;if(vis){if(t<o.dura[modo]){t=Math.min(o.dura[modo],t+d);pinta()}else if(auto){espera+=d;if(espera>2200){if(modo==='hoy')pon('con');else auto=false}}}requestAnimationFrame(paso)}
    B.forEach(function(b){b.addEventListener('click',function(){auto=false;pon(b.dataset.m)})});
    if(!vis)new IntersectionObserver(function(e){var x=e[e.length-1];vis=x.intersectionRatio>=.35||x.intersectionRect.height>=innerHeight*.6},{threshold:[0,.1,.2,.3,.35,.5]}).observe(H);
    window.escena={dura:o.dura,ir:function(m,x){auto=false;vis=false;pon(m);t=x;pinta()}};
    pon('hoy');if(!quieto)requestAnimationFrame(function(a){ult=a;paso(a)})};
  // estados: [{paso, izq, der, pieI, pieD}]. Cada estado lleva un solo botón, en cualquiera de los dos móviles.
  window.Pasos=function(E){
    var e=0,auto=!quieto,vis=false,r=0,D=document.querySelector('.duo');
    function pinta(foco){var s=E[e];$('izq').innerHTML='<div class="pan">'+s.izq+'</div>';$('der').innerHTML='<div class="pan">'+s.der+'</div>';$('pieI').textContent=s.pieI;$('pieD').textContent=s.pieD;
      todos('#pasos li').forEach(function(l,i){l.classList.toggle('va',i===s.paso);if(i===s.paso)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
      var b=D.querySelector('button');b.onclick=function(){auto=false;clearTimeout(r);avanza(true)};if(foco)b.focus({preventScroll:true})}
    function avanza(f){e=(e+1)%E.length;pinta(f)}
    function sigue(){clearTimeout(r);if(!auto||!vis)return;if(e===E.length-1){auto=false;return}r=setTimeout(function(){D.querySelector('button').classList.add('pulsa');r=setTimeout(function(){avanza();sigue()},450)},2800)}
    if('IntersectionObserver' in window)new IntersectionObserver(function(x){vis=x[0].isIntersecting;sigue()},{threshold:.6}).observe(D);
    window.como={n:E.length,ir:function(n){auto=false;clearTimeout(r);e=n;pinta()}};pinta()};
  // Herramienta: una pantalla propia por servicio, que no se vuelve a pintar; cambia de estado y sus piezas se mueven.
  // {pasos:[paso de cada estado], pies:[texto de debajo], alPintar(e)}. data-de="n" se ve desde el estado n; data-hasta="n", hasta antes del n.
  // Botón de cada estado: data-toca="n" (uno por estado). data-escribe="n": se teclea al llegar al estado n.
  window.Herramienta=function(o){
    var B=document.querySelector('.banco'),n=o.pasos.length,e=0,auto=!quieto,vis=false,r=0,tec=[],botones=todos('[data-toca]',B);
    todos('[data-escribe]',B).forEach(function(x){x.texto=x.textContent});
    function teclea(x){var k=0;x.textContent='';tec.push(setInterval(function(){k+=2;x.textContent=x.texto.slice(0,k);if(k>=x.texto.length)x.textContent=x.texto},30))}
    function pinta(foco){
      tec.forEach(clearInterval);tec=[];B.dataset.e=e;
      todos('[data-de],[data-hasta]',B).forEach(function(x){x.classList.toggle('ve',e>=+(x.dataset.de||0)&&e<+(x.dataset.hasta||99))});
      todos('[data-escribe]',B).forEach(function(x){if(e===+x.dataset.escribe&&!quieto)teclea(x);else x.textContent=x.texto});
      botones.forEach(function(b){var s=+b.dataset.toca===e;b.disabled=!s;b.classList.remove('pulsa')});
      $('pieB').textContent=o.pies[e];if(o.alPintar)o.alPintar(e,B);
      todos('#pasos li').forEach(function(l,i){l.classList.toggle('va',i===o.pasos[e]);if(i===o.pasos[e])l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
      if(foco)boton().focus({preventScroll:true})}
    function boton(){return botones.filter(function(b){return +b.dataset.toca===e})[0]}
    function avanza(f){e=(e+1)%n;pinta(f)}
    function sigue(){clearTimeout(r);if(!auto||!vis)return;if(e===n-1){auto=false;return}r=setTimeout(function(){boton().classList.add('pulsa');r=setTimeout(function(){avanza();sigue()},450)},3200)}
    botones.forEach(function(b){b.addEventListener('click',function(){auto=false;clearTimeout(r);avanza(true)})});
    if('IntersectionObserver' in window)new IntersectionObserver(function(x){vis=x[x.length-1].isIntersecting;sigue()},{threshold:.55}).observe(B);
    window.como={n:n,ir:function(k){auto=false;clearTimeout(r);e=k;pinta()}};pinta()};
})();
}
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Dos presupuestos en la nevera.'],[1600,'Los leen. Son iguales.'],[3600,'Solo cambia el número.'],[6000,'Eligen el de abajo.']],
    con:[[0,'Tu presupuesto, en su móvil.'],[1400,'Ven cómo quedaría su baño.'],[4600,'Cada gama, con su precio.'],[8600,'Ya no hablan solo de la cifra.']]};
  Escena({dura:{hoy:8200,con:10600},pinta:function(m,t){cuenta(N,m,t);var c=m==='con';$('cir').classList.toggle('traza',!c&&t>=4200);$('h1x').classList.toggle('fuera',!c&&t>=6400);
    $('vis').className='con rf-vis '+(c&&t>=1400?' pinta2':'')+' e'+(t<4600?1:t<6200?1:t<7800?3:2)+(c&&t>=4600?' elige':'')}});
  Herramienta({pasos:[0,1,1,1,2],pies:['La foto de la visita','Gama esencial','Gama media','Gama alta','Tu aviso']});
})();
})(ambito('precio'),casos['precio']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Lunes. Empiezas a alicatar.'],[1400,'Suena el móvil. Es Paula.'],[3300,'Martes. Paula otra vez.'],[5200,'Miércoles. Y otra.'],[7100,'Jueves.'],[9000,'Viernes. Quinta pregunta.']],
    con:[[0,'Lunes. Empiezas a alicatar.'],[1400,'Subes la foto y te vas.'],[3300,'Martes. Paula ya sabe qué tocaba.'],[5200,'Miércoles. Lo mismo.'],[7100,'Jueves.'],[9000,'Viernes. Paula lo ha visto todo.']]},L=[].slice.call($('sem').children);
  Escena({dura:{hoy:10600,con:10600},pinta:function(m,t){cuenta(N,m,t);L.forEach(function(l,i){l.classList.toggle('pone',t>=200+i*1900);l.classList.toggle('dice',t>=1400+i*1900)})}});
  Herramienta({pasos:[0,1,1,2],pies:['Tu móvil','La página de Paula','La página de Paula, con los pagos','El último día']});
})();
})(ambito('obra'),casos['obra']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Haces la foto de la cocina terminada.'],[1600,'Pasan las semanas.'],[5200,'Sigue ahí, en algún sitio.'],[7000,'Quien te busca no la ve.']],
    con:[[0,'La cocina, entre tus fotos.'],[1400,'Nos la mandas.'],[3200,'Le ponemos al lado el antes.'],[6200,'La apruebas y se publica.'],[7800,'Y alguien pregunta.']]};
  Escena({dura:{hoy:8600,con:9800},pinta:function(m,t){cuenta(N,m,t);var c=m==='con';$('gal').className='rf-gal'+(!c&&t>=1600?' baja':'')+(c&&t>=1400?' saca':'');
    $('ad').classList.toggle('sale',c&&t>=1400);$('ad').classList.toggle('abre2',c&&t>=3200);pon($('nf'),String(c?0:Math.round(Math.max(0,Math.min(1,(t-1600)/5000))*1204)).replace(/(\d)(\d{3})$/,'$1.$2'))}});
  Herramienta({pasos:[0,1,1,2],pies:['Tu WhatsApp','La publicación, sin texto','La publicación, para que la leas','Tu perfil']});
})();
})(ambito('terminadas'),casos['terminadas']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Mandas cinco presupuestos.'],[3600,'Vuelves a la obra.'],[6000,'Ha pasado un mes.'],[7800,'No sabes nada de ninguno.']],
    con:[[0,'Mandas cinco presupuestos.'],[2600,'A los 3 días escribes a los cinco.'],[5000,'A los 10, a los que faltan.'],[7400,'A los 30, el último.'],[9200,'Ya sabes dónde está cada uno.']]},L=[].slice.call($('car5').children),R=[3400,3900,5800,6300,8300];
  Escena({dura:{hoy:9400,con:10600},pinta:function(m,t){cuenta(N,m,t);var c=m==='con';L.forEach(function(l,i){l.classList.toggle('vuela',t>=300+i*350);l.classList.toggle('lee',c?t>=R[i]:t>=6000+i*250);l.classList.toggle('pierde',!c&&t>=4200+i*250)});
    $('car5').style.setProperty('--d',t<2600?0:t<5000?31:t<7400?62:94)}});
  Herramienta({pasos:[0,1,2,2],pies:['Tu lista de hoy','El mensaje, antes de enviarlo','La conversación','Tu lista, un mes después']});
})();
})(ambito('silencio'),casos['silencio']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Estás picando el baño.'],[1600,'Llama Berta.'],[4200,'No lo oyes.'],[6400,'Berta cuelga y llama a otro.']],
    con:[[0,'Estás picando el baño.'],[1600,'Llama Berta.'],[3200,'Contesta tu asistente.'],[11000,'Paras y lo tienes escrito.']]};
  Escena({dura:{hoy:8400,con:13000},pinta:function(m,t){cuenta(N,m,t);var c=m==='con',s=t>=1600&&t<(c?3200:6400);
    $('rui').className='rf-rui'+(s?' suena':'')+(c&&t>=3200?' calla':'')+(c&&t>=11000?' fin2':'');pon($('tl'),t<1600?'En el bolsillo':s?'riiing':c?'Atendida':'1 llamada perdida')}});
  Herramienta({pasos:[0,1,1,2],pies:['Lo que acordamos contigo','La llamada de Berta','El recado, en tu móvil','Tu mensaje para Berta']});
})();
})(ambito('telefono'),casos['telefono']=Object.create(window));