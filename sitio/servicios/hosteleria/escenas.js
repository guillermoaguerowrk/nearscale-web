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
  var N={hoy:[[0,'Marta y Pablo buscan dónde cenar.'],[1600,'Amplían la foto. No se lee.'],[4000,'Pablo pregunta por el gluten. No lo pone.'],[6600,'Buscan otro sitio.']],
    con:[[0,'Marta y Pablo buscan dónde cenar.'],[1600,'Ven los platos y sus fotos.'],[4000,'Pablo toca «Sin gluten».'],[6600,'Se queda lo que puede comer.'],[9200,'Ya saben qué van a pedir.']]};
  Escena({dura:{hoy:8800,con:11500},pinta:function(m,t){cuenta(N,m,t);
    $('pap').className='q-pap'+(t>=6600?' fuera':t>=1600?' zoom':'');
    $('men').classList.toggle('llega',m==='con'&&t>=300);$('men').classList.toggle('filtra',m==='con'&&t>=5000)}});
  Herramienta({pasos:[0,1,1,1,2],pies:['Tu lista de platos','Tu carta','Tu carta, con el filtro puesto','Tu carta, en inglés','La mesa, con su placa']});
})();
})(ambito('carta'),casos['carta']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Rubén cena. Le das su tarjeta de cartón.'],[2200,'Se la guarda en el pantalón.'],[4200,'Y el pantalón, a la lavadora.'],[7600,'Han pasado tres meses. No sabes nada de él.']],
    con:[[0,'Rubén cena. Primer sello.'],[1500,'Vuelve con Nerea.'],[4600,'Pasan las semanas y no viene.'],[6600,'Seis semanas. Sale en tu panel y le escribes.'],[8800,'Vuelve.'],[12200,'Octavo sello. Postre de la casa.']]},
    S=[[400,1],[1500,3],[2600,4],[3600,6],[8800,13],[9800,14],[10700,16],[11600,17]],L=[].slice.call($('sel8').children);
  Escena({dura:{hoy:10000,con:14000},pinta:function(m,t){cuenta(N,m,t);
    $('maq').classList.toggle('lava',m==='hoy'&&t>=4200);$('maq').classList.toggle('dentro',m==='hoy'&&t>=2200);
    pon($('sh'),String(t<4200?0:Math.min(13,Math.floor((t-4200)/260))));
    var n=0,w=1;S.forEach(function(s,i){if(t>=s[0]){n=i+1;w=s[1]}});if(t>4200&&t<8800)w=Math.min(12,6+Math.floor((t-3600)/420));
    pon($('sc'),String(w));L.forEach(function(l,i){l.classList.toggle('ya',m==='con'&&i<n)})}});
  Herramienta({pasos:[0,1,2,2],pies:['El móvil de Rubén, en la mesa','El móvil de Rubén, en manos del camarero','El móvil de Rubén','Tu panel']});
})();
})(ambito('sellos'),casos['sellos']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Inés deja su reseña en julio.'],[2600,'Teo pasa y la lee.'],[4800,'Alba busca tu respuesta. No está.'],[7000,'Nuria mira el de al lado.']],
    con:[[0,'Inés deja su reseña.'],[1800,'Contestas con lo que pasó.'],[4200,'Teo la lee.'],[6400,'Alba lee las dos.'],[8600,'Nuria también.']]},C=[].slice.call($('cal').children);
  Escena({dura:{hoy:9500,con:11200},pinta:function(m,t){cuenta(N,m,t);var a=m==='hoy'?[2600,4800,7000]:[4200,6400,8600];
    C.forEach(function(c,i){c.className=t>=a[i]?'on':''});var n=Math.min(5,1+Math.floor(t/1300));pon($('mes'),n+(n>1?' meses':' mes'))}});
  Herramienta({pasos:[0,1,2,2],pies:['Tres formas de decir lo mismo','Tus reseñas pendientes','La de Inés, antes de publicarse','La de Inés, en Google']});
})();
})(ambito('malas'),casos['malas']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'13:05. Hoy no ha llegado merluza.'],[1500,'Coges el boli.'],[5200,'Una carta. Otra. Otra.'],[8600,'13:30. Abres. Y piden merluza.']],
    con:[[0,'13:05. Hoy no ha llegado merluza.'],[1500,'Abres tu hoja y escribes bacalao.'],[4300,'Cambia en las 24.'],[6800,'13:07. A otra cosa.']]},L=[].slice.call($('q24').children);
  Escena({dura:{hoy:10000,con:8500},pinta:function(m,t){cuenta(N,m,t);var h=m==='hoy',n=h?Math.max(0,Math.min(9,Math.floor((t-1000)/820))):Math.max(0,Math.min(24,Math.floor((t-4300)/75)));
    L.forEach(function(l,i){l.className=i<n?'ya':''});pon($('n24'),String(n));
    var a='Merluza',b='Bacalao',k=Math.floor((t-1700)/140);pon($('cel'),t<1700?a:k<=7?a.slice(0,7-k):b.slice(0,k-7))}});
  Herramienta({pasos:[0,1,1,2],pies:['Tu hoja y tu carta, ahora mismo','Escribes en la hoja, cambia la carta','Un «no» y la carta lo dice','Lo mismo para un plato nuevo']});
})();
})(ambito('cambios'),casos['cambios']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'14:30. Sala llena.'],[2000,'Llama Marcos.'],[4600,'Vuelve a llamar.'],[7000,'Marcos cuelga. Reserva en otro sitio.']],
    con:[[0,'14:30. Sala llena.'],[2000,'Llama Marcos. No puedes cogerlo.'],[3800,'Contesta tu asistente.'],[7600,'Sale su petición, con las demás.'],[9400,'Cuando aflojes, le das mesa.']]};
  Escena({dura:{hoy:9200,con:11200},pinta:function(m,t){cuenta(N,m,t);var h=m==='hoy',s=h?(t>=2000&&t<3800)||(t>=4600&&t<6800):t>=2000&&t<3800;
    $('tel').className='q-tel'+(s?' suena':'')+(!h&&t>=3800&&t<7600?' habla':'');
    var a=t<2000?['Teléfono','En silencio']:h?(t<3800?['Llamada','Marcos']:t<4600?['Llamada perdida','Marcos']:t<6800?['Segunda llamada','Marcos']:['2 llamadas perdidas','Marcos']):t<3800?['Llamada','Marcos']:t<5600?['Asistente','¿Para cuántos?']:t<7600?['Marcos','Seis. El sábado a las dos y media.']:['Llamada atendida','Marcos'];
    pon($('t1'),a[0]);pon($('t2'),a[1])}});
  Herramienta({pasos:[0,1,2,2],pies:['Tu sala del sábado y sus normas','Una llamada que no has podido coger','Tu sala, con la petición de Marcos','Tu sala, con la mesa dada']});
})();
})(ambito('mesas'),casos['mesas']=Object.create(window));