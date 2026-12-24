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
  var N={hoy:[[0,'Celia se lleva su presupuesto.'],[1500,'Tú guardas la copia.'],[3600,'Entra el siguiente. Y el siguiente.'],[6200,'Un mes. Y nadie pregunta.']],
    con:[[0,'Celia se lleva su presupuesto.'],[2400,'Tercer día. Sale su nombre.'],[3600,'Le escribes. El mensaje ya estaba preparado.'],[6200,'Tenía una duda. Era eso.']]};
  Escena({dura:{hoy:8600,con:9000},pinta:function(m,t){cuenta(N,m,t);var h=m==='hoy';
    $('mue').className='y-mue'+(h?(t>=3600?' cerrado':t>=1500?' baja':''):(t>=2400?' saca':t>=900?' baja':''));
    pon($('dia'),String(h?(t<2400?0:Math.min(31,Math.floor((t-2400)/125))):Math.min(3,Math.floor(t/800))))}});
  Herramienta({pasos:[0,1,2,2],pies:['Lo que apuntas al darlo','Tu panel, tres días después','Tu panel, con la respuesta','Tu informe del mes']});
})();
})(ambito('cajon'),casos['cajon']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Le explicas a Julián cómo es un implante.'],[3400,'Se ha perdido en la segunda palabra.'],[6600,'Pero dice que sí con la cabeza.']],
    con:[[0,'Julián abre la página en el sofá.'],[1200,'Primero, el tornillo.'],[4200,'Luego, la pieza que lo une.'],[7000,'Y el diente. Ahora sí tiene preguntas.']]};
  Escena({dura:{hoy:8400,con:9500},pinta:function(m,t){cuenta(N,m,t);var p=m==='hoy'?'0':String(t<1200?0:t<4200?1:t<7000?2:3);if($('ani').dataset.p!==p)$('ani').dataset.p=p}});
  Herramienta({pasos:[0,1,1,2],pies:['La lista de tratamientos de tu clínica','El guion, corregido por tu equipo','La página que ve el paciente','El mensaje que recibe Julián']});
})();
})(ambito('sillon'),casos['sillon']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Cuarenta personas pasan esta semana.'],[5200,'Se van contentas.'],[7200,'En tu ficha, nada nuevo.']],
    con:[[0,'Cuarenta personas pasan esta semana.'],[2600,'Pilar acerca el móvil a la placa.'],[6200,'Le contestas sin contar nada suyo.'],[8600,'Y así con cada una.']]},G=[].slice.call($('gen').children),S=[12,3,27,18,34,9];
  Escena({dura:{hoy:9000,con:11000},pinta:function(m,t){cuenta(N,m,t);var n=Math.floor(t/110);
    G.forEach(function(g,i){var k=S.indexOf(i),c=m==='con'&&k>=0&&t>=(k?7400+k*450:2600);g.className=(i<n?'y-va':'')+(c?' y-luz':'')})}});
  Herramienta({pasos:[0,1,2,2],pies:['Una respuesta que no debe salir','La misma, bien contestada','La misma, en tu móvil','La reseña de Pilar, en Google']});
})();
})(ambito('opinion'),casos['opinion']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var M=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],N={hoy:[[0,'Diciembre. Tomás sale de la clínica.'],[3900,'Junio. Le tocaba volver.'],[5200,'Nadie le dice nada.'],[7400,'Diciembre otra vez.']],
    con:[[0,'Diciembre. Tomás sale de la clínica.'],[3600,'Junio. Sale en tu panel.'],[4300,'Le envías el aviso.'],[6700,'Elige día en el móvil.'],[8900,'Y confirma el día antes.']]};
  Escena({dura:{hoy:9000,con:11000},pinta:function(m,t){cuenta(N,m,t);var k=m==='hoy'?Math.min(12,t/620):Math.min(6,t/600);
    $('agu').style.transform='rotate('+(k*30)+'deg)';pon($('mes'),M[(11+Math.floor(k+.02))%12]);
    $('rel').className='y-rel'+(m==='con'&&t>=3600?' bien':m==='hoy'&&k>6.4?' tarde':'');$('pap').classList.toggle('cae',m==='hoy'&&t>=2200)}});
  Herramienta({pasos:[0,1,2,2],pies:['Tu norma de revisiones','El mensaje, con el calendario delante','El móvil de Tomás','El móvil de Tomás, el día antes']});
})();
})(ambito('revision'),casos['revision']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  function cuenta(N,m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x)}
  var N={hoy:[[0,'Lourdes atiende a Pilar.'],[1800,'Llama Andrés. Quiere una cita.'],[6200,'Cuatro señales. Cuelga.'],[7600,'Lourdes ni sabe quién era.']],
    con:[[0,'Lourdes atiende a Pilar.'],[1800,'Llama Andrés. Quiere una cita.'],[3900,'Contesta tu asistente.'],[6600,'Lo deja apuntado para Lourdes.']]};
  Escena({dura:{hoy:9000,con:9500},pinta:function(m,t){cuenta(N,m,t);var h=m==='hoy',s=h?(t<1800?0:Math.min(4,1+Math.floor((t-1800)/1100))):(t<1800?0:Math.min(2,1+Math.floor((t-1800)/1100))),
    e=t<1800?['Libre','']:h?(t<6200?['Andrés','llamando']:['Colgó','sin dejar nombre']):t<3900?['Andrés','llamando']:t<6600?['Andrés','con tu asistente']:['Andrés','cita, el jueves por la tarde'];
    pon($('l1'),e[0]);pon($('l2'),e[1]);$('lin').className='y-fl dos2'+(t>=1800&&t<(h?6200:3900)?' suena2':h&&t>=6200?' perd2':!h&&t>=3900?' bien2':'');
    [].forEach.call($('sen').children,function(l,i){l.className=i<s?'da':''})}});
  Herramienta({pasos:[0,1,1,2],pies:['El camino de cada llamada','Una llamada para pedir cita','Una llamada urgente','Tu lista de llamadas']});
})();
})(ambito('turno'),casos['turno']=Object.create(window));