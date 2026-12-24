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
  var N={hoy:[[0,'Julián decide vender.'],[1200,'En su edificio ya hay carteles.'],[5600,'Todos de la misma agencia.'],[8600,'Y pone el suyo.']],
    con:[[0,'Julián decide vender.'],[1400,'Busca cuánto vale su piso.'],[3000,'Abre tu página y te cuenta cómo es.'],[8300,'Te llegan sus datos.'],[10200,'El jueves vas a verlo.']]};
  Escena({dura:{hoy:10500,con:12200},pinta:function(m,t){cuenta(N,m,t)}});
  Herramienta({pasos:[0,1,1,2],pies:['La página, en el móvil de Julián','Tu panel','Su salón, antes y después','Tu panel, con los mensajes']});
})();
})(ambito('vender'),casos['vender']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Lunes. Abres la puerta a Hugo.'],[2000,'Martes. A Nerea.'],[4000,'Miércoles. A Elena.'],[6000,'Jueves. A Rafa.'],[8000,'Viernes. A Irene.'],[9800,'Cinco tardes para dar con Elena.']],
    con:[[0,'Los cinco piden visita.'],[1400,'Contestan tres preguntas en el móvil.'],[5600,'Ves las cinco respuestas juntas.'],[7600,'El miércoles abres la puerta a Elena.']]},L=[].slice.call($('pus').children);
  Escena({dura:{hoy:11200,con:10000},pinta:function(m,t){cuenta(N,m,t);
    L.forEach(function(l,i){var h=m==='hoy',s=l.classList.contains('si'),ha=h?t>=700+i*2000:t>=1500+i*800;
      l.classList.toggle('dice',ha);l.classList.toggle('abre',h?ha:s&&t>=7600);l.classList.toggle('cierra',h?t>=2000+i*2000&&!s:!s&&t>=6000)})}});
  Herramienta({pasos:[0,1,2,2],pies:['La página del piso','El móvil de Elena','Tu lista de interesados','Tus mensajes']});
})();
})(ambito('visitas'),casos['visitas']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Haces la foto deprisa y la subes.'],[1400,'Elena la abre en el móvil.'],[3800,'No se hace a la idea.'],[6200,'Pasa a otro piso.']],
    con:[[0,'La misma foto, con luz.'],[1200,'Le ponemos muebles.'],[4200,'Y lo avisamos en la imagen.'],[7000,'La mancha sigue ahí.'],[9400,'Elena pide visita.']]};
  Escena({dura:{hoy:8200,con:11200},pinta:function(m,t){cuenta(N,m,t);var h=m==='hoy';
    $('mar').className='im-mar'+(h?' mal':'')+(h&&t>=6200?' pasa2':'')+(!h&&t>=1200?' pone':'')+(!h&&t>=7000&&t<9200?' mira2':'')}});
  Herramienta({pasos:[0,1,1,2],pies:['La foto original','La foto, con salón','La foto, con comedor','La pared, de cerca']});
})();
})(ambito('fotos'),casos['fotos']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Semana 1. Publicas el piso.'],[2600,'Semana 2. Lo enseñas dos veces.'],[6400,'Semana 3. Tienes una oferta.'],[8000,'Pilar no lo sabía.']],
    con:[[0,'Semana 1. Publicas el piso.'],[1400,'Pilar lo ve.'],[2600,'Semana 2. Lo enseñas dos veces.'],[5200,'Y sabe qué dijeron.'],[6400,'Semana 3. Hay una oferta.'],[8000,'Ya podéis hablar de la oferta.']]};
  Escena({dura:{hoy:10000,con:9800},pinta:function(m,t){cuenta(N,m,t);$('par').className='im-par'+(m==='con'&&t>=300?' abre':'')}});
  Herramienta({pasos:[0,1,1,2],pies:['Tu móvil','La página de Pilar','La página de Pilar, con la oferta','Lo que ve otro propietario']});
})();
})(ambito('propietario'),casos['propietario']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Has cerrado a las ocho.'],[1500,'Omar llama por el piso de la Calle del Río.'],[5600,'Cuelga.'],[7600,'Al abrir, una llamada perdida.']],
    con:[[0,'Has cerrado a las ocho.'],[1500,'Omar llama por el piso de la Calle del Río.'],[3000,'Contesta tu asistente.'],[10400,'Al abrir, sabes quién es y qué busca.']]},
    D=[[3000,'Portal Once, soy el asistente automático. ¿Qué piso has visto?'],[5000,'El de la Calle del Río.'],[6600,'¿Tienes la financiación mirada?'],[8200,'Sí. ¿Se puede ver el sábado?'],[10400,'']];
  Escena({dura:{hoy:9600,con:12800},pinta:function(m,t){cuenta(N,m,t);var h=m==='hoy',s=h?t>=1500&&t<5600:t>=1500&&t<3000,x='';
    if(h)x=t<1500?'':t<5600?'Suena. Y suena.':t<7600?'Omar busca otro anuncio.':'Sin nombre. Sin recado.';else if(t>=1500&&t<3000)x='Suena.';else D.forEach(function(d){if(t>=d[0])x=d[1]});
    pon($('habla'),x);pon($('reloj2'),(h?t>=7600:t>=10400)?'9:00':t>=5600?'21:41':'21:40');
    $('noc').className='im-noc'+(s?' suena':'')+(!h&&t>=3000&&t<10400?' luz':'')+((h?t>=7600:t>=10400)?' dia':'')}});
  Herramienta({pasos:[0,1,1,2],pies:['Tu horario','La llamada de Omar','La llamada de Marisa','Tu mañana']});
})();
})(ambito('llamadas'),casos['llamadas']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Rocío abre el plano que le has mandado.'],[1500,'No sabe leerlo.'],[4000,'Pregunta. Y vuelve a preguntar.'],[6500,'Lo deja para otro día.']],
    con:[[0,'El mismo plano.'],[1200,'Se levantan las paredes.'],[3000,'Entran los muebles.'],[4600,'Rocío entiende el piso.'],[9000,'Y pregunta por los acabados.']]};
  Escena({dura:{hoy:8400,con:11000},pinta:function(m,t){cuenta(N,m,t);var c=m==='con';$('tres').className='im-esc3'+(c&&t>=500?' tumba':'')+(c&&t>=1400?' sube':'')+(c&&t>=3000?' llena':'')+(c&&t>=9400?' oscuro':'')}});
  Herramienta({pasos:[0,1,1,2],pies:['Tu plano y tus materiales','El salón','El salón, con otros acabados','El recorrido, por la cocina']});
})();
})(ambito('plano'),casos['plano']=Object.create(window));