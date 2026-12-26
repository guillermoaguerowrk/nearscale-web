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
  var N={hoy:[[0,'Julián pasa por delante de tu oficina.'],[2600,'Solo ve pisos para comprar.'],[5200,'Y sigue andando.'],[7800,'Te enteras por su balcón.']],
    con:[[0,'Julián pasa por delante de tu oficina.'],[2600,'Esta vez, el escaparate le habla a él.'],[4300,'Abre tu página y te cuenta cómo es.'],[7600,'Te llegan sus datos.'],[9200,'El jueves vas a verlo.'],[11400,'Y si te elige, el cartel es tuyo.']]},J=$('ju');
  // Julián entra, se para delante del escaparate y, si no hay nada para él, sigue
  Escena({dura:{hoy:10500,con:13800},pinta:function(m,t){cuenta(N,m,t);
    var h=m==='hoy',a=Math.min(1,t/2400),b=h?Math.max(0,Math.min(1,(t-5200)/1500)):0,anda=a<1||b>0&&b<1;
    J.style.setProperty('--x',(-14+a*82+b*44)+'%');J.style.setProperty('--p',anda?Math.sin(t/110)*24+'deg':'0deg');
    J.classList.toggle('mira',t>=2400&&(!h||t<5200));J.classList.toggle('dice',t>=2700&&t<(h?5200:4300));J.classList.toggle('movil',!h&&t>=3700);
    pon($('ju-d'),h?'Yo quiero vender el mío.':'Eso quería saber yo.');$('ba').classList.toggle('luz',!h&&t>=9200)}});
  Herramienta({pasos:[0,1,1,2],pies:['La página, en el móvil de Julián','Tu panel','Su salón, en tu tableta','Tu panel, con los mensajes']});
})();
})(ambito('vender'),casos['vender']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Lunes. Abres la puerta a Hugo.'],[2000,'Martes. A Nerea.'],[4000,'Miércoles. A Celia.'],[6000,'Jueves. A Rafa.'],[8000,'Viernes. A Irene.'],[9800,'Cinco tardes para dar con Celia.']],
    con:[[0,'Los cinco piden visita.'],[1400,'Contestan tres preguntas en el móvil.'],[5600,'Ves las cinco respuestas juntas.'],[7600,'El miércoles abres la puerta a Celia.']]},L=[].slice.call($('pus').children);
  Escena({dura:{hoy:11200,con:10000},pinta:function(m,t){cuenta(N,m,t);
    L.forEach(function(l,i){var h=m==='hoy',s=l.classList.contains('si'),ha=h?t>=700+i*2000:t>=1500+i*800;
      l.classList.toggle('dice',ha);l.classList.toggle('abre',h?ha:s&&t>=7600);l.classList.toggle('cierra',h?t>=2000+i*2000&&!s:!s&&t>=6000)})}});
  Herramienta({pasos:[0,1,2,2],pies:['La página del piso, en el móvil de Celia','El móvil de Celia','Tu lista de interesados','Tus mensajes']});
})();
})(ambito('visitas'),casos['visitas']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Haces la foto deprisa y la subes.'],[1000,'Celia se la manda a Marcos.'],[3900,'No se hacen a la idea.'],[6200,'Pasan a otro piso.']],
    con:[[0,'La misma foto, con luz.'],[1200,'Le ponemos muebles.'],[4200,'Y lo avisamos en la imagen.'],[7000,'La mancha sigue ahí.'],[9400,'Quieren ir a verlo.']]};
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
  Herramienta({pasos:[0,1,1,2],pies:['Tu panel','La página de Pilar','La página de Pilar, con la oferta','Lo que ve otro propietario']});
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
// Recorrido de 360 grados: pinta una imagen equirrectangular y se gira arrastrando, con flechas o solo.
window.Tour360=function(caja,salas,alGirar){
  var quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,c=caja.querySelector('canvas'),g=c.getContext('webgl2',{alpha:false,powerPreference:'low-power'});
  var yaw=0,pit=0,vy=0,sala='',tex={},activo=false,visible=true,tocado=false,raf=0,antes=0,listo=false;
  if(!g){caja.classList.add('sin3d')}
  var U={};
  if(g){var P=g.createProgram(),s=function(t,x){var h=g.createShader(t);g.shaderSource(h,x);g.compileShader(h);g.attachShader(P,h)};
    s(g.VERTEX_SHADER,'#version 300 es\nin vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}');
    s(g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 v;uniform sampler2D t;uniform vec2 z,o;out vec4 f;void main(){vec3 d=normalize(vec3(v*z,1.));float a=cos(o.y),b=sin(o.y);d=vec3(d.x,d.y*a+d.z*b,d.z*a-d.y*b);f=vec4(textureLod(t,vec2(fract(.5+(atan(d.x,d.z)+o.x)/6.2831853),.5-asin(clamp(d.y,-1.,1.))/3.14159265),0.).rgb,1.);}');
    g.linkProgram(P);g.useProgram(P);var q=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);var l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);U.z=g.getUniformLocation(P,'z');U.o=g.getUniformLocation(P,'o')}
  function carga(k){if(!g||tex[k])return;tex[k]={};
    fetch(salas[k].img).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return createImageBitmap(b)}).then(function(i){
      var t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);tex[k].t=t;pide()}).catch(function(){delete tex[k];caja.classList.add('sin3d')})}
  function mide(){var r=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*r),h=Math.round(c.clientHeight*r);if(w&&(c.width!==w||c.height!==h)){c.width=w;c.height=h}}
  function campo(){return Math.tan((c.clientWidth>c.clientHeight*1.2?64:74)*Math.PI/360)}
  function pinta(t){raf=0;if(!activo||!visible||!g)return;var dt=Math.min(50,t-antes||16);antes=t;var x=tex[sala]&&tex[sala].t;
    if(!tocado&&!quieto)yaw+=dt*.00012;else if(Math.abs(vy)>.00002){yaw+=vy*dt;vy*=Math.pow(.94,dt/16)}else vy=0;
    if(x){mide();var a=c.width/c.height,f=campo();g.viewport(0,0,c.width,c.height);g.bindTexture(g.TEXTURE_2D,x);g.uniform2f(U.z,a>1.2?f*a/1.2:f*a,a>1.2?f/1.2:f);g.uniform2f(U.o,yaw,pit);g.drawArrays(g.TRIANGLES,0,3);if(!listo){listo=true;caja.classList.add('listo')}}
    if(alGirar)alGirar(salas[sala].plano+yaw*180/Math.PI);
    if((!tocado&&!quieto)||vy)pide()}
  function pide(){if(!raf)raf=requestAnimationFrame(pinta)}
  function toca(){if(!tocado){tocado=true;caja.classList.add('tocado')}}
  var d=null;
  c.addEventListener('pointerdown',function(e){if(e.button)return;d={x:e.clientX,y:e.clientY,t:e.timeStamp};vy=0;c.setPointerCapture(e.pointerId);toca()});
  c.addEventListener('pointermove',function(e){if(!d)return;var k=2*campo()/c.clientHeight,dx=(e.clientX-d.x)*k,dt=Math.max(8,e.timeStamp-d.t);yaw-=dx;vy=-dx/dt;if(e.pointerType==='mouse')pit=Math.max(-.7,Math.min(.7,pit+(e.clientY-d.y)*k));d={x:e.clientX,y:e.clientY,t:e.timeStamp};pide()});
  function suelta(e){if(d&&e.timeStamp-d.t>90)vy=0;d=null;pide()}
  c.addEventListener('pointerup',suelta);c.addEventListener('pointercancel',suelta);
  c.addEventListener('keydown',function(e){var x={ArrowLeft:-.16,ArrowRight:.16}[e.key];if(!x)return;e.preventDefault();toca();yaw+=x;pide()});
  if('IntersectionObserver' in window)new IntersectionObserver(function(x){visible=x[x.length-1].isIntersecting;if(visible)pide()}).observe(c);
  addEventListener('resize',pide);
  return {prepara:function(){Object.keys(salas).forEach(carga)},entra:function(k){sala=k;yaw=salas[k].mira;pit=0;vy=0;activo=true;carga(k);if(alGirar)alGirar(salas[k].plano+yaw*180/Math.PI);pide()},sal:function(){activo=false}}};

(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Rocío abre el plano que le has mandado.'],[1500,'No sabe leerlo.'],[3700,'Se lo explicas por mensaje.'],[6200,'Al final, lo deja.']],
    con:[[0,'El mismo plano.'],[900,'Mismas medidas, y ya es un piso.'],[3800,'Se ve cómo es de verdad.'],[5900,'Rocío entra en el salón.'],[6900,'Te pregunta por el suelo.'],[8900,'Se lo enseñas cambiado.'],[11300,'Y quiere hablar del piso.']]};
  Escena({dura:{hoy:8400,con:13400},pinta:function(m,t){cuenta(N,m,t);var c=m==='con';$('tres').className='im-esc3'+(c&&t>=900?' planta':'')+(c&&t>=3800?' real':'')+(c&&t>=5900?' dentro':'')+(c&&t>=9000?' oscuro':'')}});
  // Recorrido: salas con su imagen, hacia dónde se mira al entrar y a qué ángulo del plano corresponde el centro
  var B=document.querySelector('.banco'),caja=B.querySelector('.to-3'),punto=B.querySelector('.to-m i'),salas=[].slice.call(B.querySelectorAll('[data-sala]'));
  var tour=window.Tour360(caja,{salon:{img:'/servicios/inmobiliarias/img/tour-salon.webp',mira:.75,plano:199},cocina:{img:'/servicios/inmobiliarias/img/tour-cocina.webp',mira:.1,plano:26.6}},function(g){punto.style.setProperty('--g',g.toFixed(1)+'deg')});
  function entra(k){tour.entra(k);punto.dataset.en=k;salas.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.sala===k)})}
  salas.forEach(function(b){b.addEventListener('click',function(){entra(b.dataset.sala)})});
  Herramienta({pasos:[0,1,1,2],pies:['Tu plano y tus materiales','El salón','El salón, con otros acabados','El recorrido de 360°, en su móvil'],alPintar:function(e){if(e>=1)tour.prepara();if(e===3)entra('salon');else tour.sal()}});
})();
})(ambito('plano'),casos['plano']=Object.create(window));