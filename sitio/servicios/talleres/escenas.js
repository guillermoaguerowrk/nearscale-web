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
  var $=function(i){return document.getElementById(i)},N=innerWidth<861?34:56,o=$('onda');for(var i=0;i<N;i++)o.appendChild(document.createElement('i'));var I=o.children;
  // [desde, hasta que acaba de hablar, quién, frase]
  var DI=[[1700,4300,'Asistente','Hola, soy el asistente automático del taller. ¿Qué coche es?'],[4900,6300,'Carmen','Un Seat Ibiza. Soy Carmen.'],[7100,7900,'Asistente','¿Qué le pasa?'],[8400,10500,'Carmen','Hace un ruido al frenar. ¿Puedo ir el martes?'],[11300,13100,'Asistente','Apuntado. El taller te llama para confirmar.']];
  Escena({dura:{hoy:10500,con:15000},pinta:function(m,t){
    var hab=null,tono=m==='hoy'?(t<6200?Math.floor(t/1240)+1:0):(t<1500?Math.floor(t/750)+1:0),q='',d='';
    if(tono){q='Tono '+tono;d=m==='hoy'?(tono<4?'Estás con las manos en el motor.':'Te limpias las manos y vas corriendo.'):'No puedes cogerlo.'}
    else if(m==='hoy'){q='10:42';d=t<8000?'Ha colgado.':'¿Quién era? ¿Qué quería?'}
    else{DI.forEach(function(x){if(t>=x[0])hab=x});if(hab&&t<14000){q=hab[2];d=hab[3].slice(0,Math.ceil(hab[3].length*Math.min(1,(t-hab[0])/(hab[1]-hab[0]))))}else if(hab){q='10:43';d='Ya sabes quién es y qué necesita.'}}
    $('v-q').textContent=q;$('v-d').textContent=d;
    var per=m==='hoy'?1240:750,suena=tono&&(t%per)<per*.6,habla=hab&&t<hab[1];o.className='onda '+(tono?'tono':hab&&hab[2]==='Asistente'&&t<14000?'ia':'');
    for(var i=0;i<N;i++){var c=1-Math.abs(i-N/2)/(N/2),h=.03;if(suena)h=.25+.75*Math.abs(Math.sin(i*1.7+t/38))*(.4+.6*c);else if(habla)h=.06+.8*c*Math.abs(Math.sin(i*.55+t/170)*Math.sin(i*.23-t/110)*Math.cos(t/290+i*.1));I[i].style.transform='scaleY('+h.toFixed(3)+')'}
    $('v-tel').classList.toggle('vibra',!!suena)}});
  Herramienta({pasos:[0,1,1,2],pies:['Su guion: lo que puede decir y lo que no','La prueba: llamas tú','La prueba, con tus palabras','Una llamada que no has podido coger']});
})();
})(ambito('llamadas'),casos['llamadas']=Object.create(window));
(function(document,window){
(function(){
  var $=function(i){return document.getElementById(i)},H=$('hist'),INI=540,FIN=780,META={hoy:760,con:700},quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Minutos del día. Trabajo real: 160 min. Cada llamada lo para 20 (contestar y volver a coger el hilo).
  var JAVIER={p:'Javier',n:'Audi A3',d:'Presupuesto aceptado',k:2},MARIA={p:'María',n:'BMW Serie 3',d:'La pieza llega el jueves',k:3},MARIANO={p:'Mariano',n:'Jeep Wrangler',d:'Listo para recoger',k:4};
  var LL=[[595,JAVIER],[645,MARIA],[705,MARIANO]],PARA=20,TRAB=160;
  // Cada consulta: minuto y quién mira.
  var MIRA=[[595,JAVIER],[645,MARIA],[700,MARIANO]];
  function resp(k){return k===4?'Sí':'Aún no'}
  var modo='hoy',t=INI,ult=0,vivo=false,fuera=0,vis=true;
  function hora(m){m=Math.floor(m);return Math.floor(m/60)+':'+('0'+m%60).slice(-2)}
  function pc(m){return (m-INI)/(FIN-INI)*100}
  function monta(){
    $('avisos').innerHTML=modo==='hoy'?LL.map(function(l){return '<b style="left:'+pc(l[0]+PARA/2)+'%">Llamada</b>'}).join(''):MIRA.map(function(m){return '<b class="ve" style="left:'+pc(m[0])+'%"><span>'+m[1].p+', '+m[1].n+'</span><em>Mira su panel: «'+resp(m[1].k)+'»</em><i>'+m[1].p+'</i></b>'}).join('');
    var h='';if(modo==='hoy'){var a=INI;LL.forEach(function(l){h+='<i data-a="'+a+'" data-b="'+l[0]+'"></i><i class="para" data-a="'+l[0]+'" data-b="'+(l[0]+PARA)+'"></i>';a=l[0]+PARA});h+='<i data-a="'+a+'" data-b="'+(INI+TRAB+LL.length*PARA)+'"></i>'}
    else h='<i data-a="'+INI+'" data-b="'+(INI+TRAB)+'"></i>';
    $('pista').innerHTML=h}
  function pinta(){
    [].forEach.call($('pista').children,function(i){var a=+i.dataset.a,b=Math.min(t,+i.dataset.b);i.style.left=pc(a)+'%';i.style.width=Math.max(0,pc(b)-pc(a))+'%'});
    $('aguja').style.left=pc(t)+'%';$('reloj').textContent=hora(t);
    var n=0,mira=null,ll=null,paradas=0;
    if(modo==='hoy'){LL.forEach(function(l){if(t>=l[0]){n++;paradas+=Math.min(PARA,t-l[0]);if(t<l[0]+PARA)ll=l}})}else MIRA.forEach(function(m){if(t>=m[0]){n++;mira=m}});
    [].forEach.call($('avisos').children,function(b,i){b.classList.toggle('on',i<n);b.classList.toggle('ya',i<n-1)});
    var hecho=Math.min(1,(t-INI-paradas)/TRAB),fin=hecho>=1;
$('estado').textContent=modo==='hoy'?(ll?'Trabajo parado: estás al teléfono':fin?'Tres llamadas. Has parado tres veces.':n?'Otra vez a los frenos':'Cambiando los frenos del Jeep'):fin?'Han mirado su panel. Tú no has parado.':n?'Sigues con los frenos':'Cambiando los frenos del Jeep';$('estado').classList.toggle('fin',fin);
    $('p-ll').classList.toggle('on',!!ll);$('tel').classList.toggle('vibra',!!ll&&t<ll[0]+9);if(ll){$('quien').textContent=ll[1].p;$('quecoche').textContent=ll[1].n}
    $('p-tr').classList.toggle('on',modo==='hoy'&&!ll);$('pct').textContent=Math.floor(hecho*100)+' %';$('aro').style.strokeDasharray=hecho*100+' 100';
    $('p-rep').classList.toggle('on',modo==='con');var c=mira?mira[1]:JAVIER,k=mira?c.k:t<560?0:1;$('coche').textContent=c.n;$('resp').textContent=resp(k);$('det').textContent=mira?c.d:k?'En diagnóstico':'Recibido';$('perd').textContent=Math.round(paradas)+' min';$('de').textContent=modo==='con'?'El panel de '+c.p:'Tu móvil';[].forEach.call($('fs').children,function(l,i){l.className=i<k?'ok':i===k?'ya':''});
    H.style.setProperty('--x',0);[].forEach.call(document.querySelectorAll('.sel button'),function(b){b.style.setProperty('--av',b.dataset.m===modo?(t-INI)/(META[modo]-INI):0)})}
  function pon(m){modo=m;t=quieto?META[m]:INI;fuera=0;H.dataset.modo=m;    [].forEach.call(document.querySelectorAll('.sel button'),function(b){b.setAttribute('aria-pressed',b.dataset.m===m)});monta();pinta()}
  function paso(a){var d=Math.min(60,a-ult);ult=a;
    if(vis){if(t<META[modo]){t=Math.min(META[modo],t+d*FACTOR());pinta()}else if(auto){fuera+=d;if(fuera>2200){if(modo==='hoy')pon('con');else auto=false}}}
    requestAnimationFrame(paso)}
  var auto=true;function FACTOR(){if(modo==='hoy')for(var i=0;i<LL.length;i++)if(t>=LL[i][0]&&t<LL[i][0]+PARA)return .013;if(modo==='con')for(i=0;i<MIRA.length;i++)if(t>=MIRA[i][0]&&t<MIRA[i][0]+24)return .011;return .034}
  [].forEach.call(document.querySelectorAll('.sel button'),function(b){b.addEventListener('click',function(){auto=false;pon(b.dataset.m)})});
  if('IntersectionObserver' in window){vis=false;new IntersectionObserver(function(e){vis=e[0].isIntersecting},{threshold:.35}).observe(H)}
  window.escena={ir:function(m,x){auto=false;vis=false;pon(m);t=x;pinta()}};
  pon('hoy');if(!quieto)requestAnimationFrame(function(a){ult=a;paso(a)});
})();

(function(){
  var $=function(i){return document.getElementById(i)},F=['Recibido','En diagnóstico','En reparación','Listo para recoger'];
  // 0 alta · 1-4 fases · 5 avisado
  var e=0,auto=!matchMedia('(prefers-reduced-motion:reduce)').matches,vis=false,reloj=0;
  function qr(){var h='',n=21,r=7;function ojo(x,y){h+='<path d="M'+x+' '+y+'h7v7h-7zM'+(x+1)+' '+(y+1)+'v5h5v-5zM'+(x+2)+' '+(y+2)+'h3v3h-3z" fill-rule="evenodd"/>'}
    for(var y=0;y<n;y++)for(var x=0;x<n;x++){r=(r*73+41)%1009;if((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12))continue;if(r%2)h+='<path d="M'+x+' '+y+'h1.03v1.03h-1.03z"/>'}
    ojo(0,0);ojo(14,0);ojo(0,14);return '<svg class="qr" viewBox="0 0 21 21" fill="#1D1D1F" aria-hidden="true">'+h+'</svg>'}
  function tuyo(){
    if(e===0)return '<small>Coche de Javier</small><b>Audi A3</b><p class="dato"><span>Qué hay que hacer</span>Cambio de embrague</p><p class="dato"><span>Entra</span>Hoy, 9:00</p><button type="button" class="accion">Dar de alta</button>';
    if(e<4)return '<small>Coche de Javier</small><b>Audi A3</b>'+F.map(function(f,i){var t=i===3?'Listo':f;return i===e?'<button type="button" class="fase toca">'+t+'</button>':'<p class="fase'+(i<e?' ok':'')+'">'+t+'</p>'}).join('');
    if(e===4)return '<small>Audi A3</small><b>Listo</b><p class="wa">Hola, Javier. Tu Audi A3 ya está listo. Puedes pasar a recogerlo.</p><button type="button" class="accion">Enviar por WhatsApp</button>';
    return '<small>Audi A3</small><b>Avisado</b><p class="wa">Hola, Javier. Tu Audi A3 ya está listo. Puedes pasar a recogerlo.</p><button type="button" class="accion otra">Repetir</button>'}
  function suyo(){
    if(e===0)return '<small>Resguardo</small><b>Audi A3</b>'+qr()+'<p class="cen">Escanéalo para ver cómo va tu coche.</p>';
    var k=Math.min(e,4)-1,ya=k===3;
    return (e===5?'<div class="noti"><b>Tu taller</b>Tu Audi A3 ya está listo.</div>':'')+'<small>Audi A3</small><p class="preg">¿Está ya mi coche?</p><p class="resp">'+(ya?'Sí':'Aún no')+'</p><p class="det sale">'+F[k]+'</p><div class="seg">'+F.map(function(f,i){return '<i class="'+(i<=k?'si':'')+'"></i>'}).join('')+'</div>'}
  function pinta(foco){
    $('tuyo').innerHTML='<div class="pan">'+tuyo()+'</div>';$('suyo').innerHTML='<div class="pan'+(e===5?' con-noti':'')+'">'+suyo()+'</div>';
    var p=e===0?0:e<4?1:2;[].forEach.call($('pasos').children,function(l,i){l.classList.toggle('va',i===p);if(i===p)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
    var b=$('tuyo').querySelector('button');b.onclick=function(){auto=false;clearTimeout(reloj);avanza(true)};if(foco)b.focus({preventScroll:true})}
  function avanza(foco){e=(e+1)%6;pinta(foco)}
  function sigue(){clearTimeout(reloj);if(!auto||!vis)return;if(e===5){auto=false;return}
    reloj=setTimeout(function(){var b=$('tuyo').querySelector('button');b.classList.add('pulsa');reloj=setTimeout(function(){avanza();sigue()},450)},e===0?2200:1700)}
  if('IntersectionObserver' in window)new IntersectionObserver(function(x){vis=x[0].isIntersecting;sigue()},{threshold:.6}).observe(document.querySelector('.duo'));
  window.como={ir:function(n){auto=false;clearTimeout(reloj);e=n;pinta()}};
  pinta();
})();
})(ambito('coche'),casos['coche']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  Escena({dura:{hoy:6500,con:12000},pinta:function(m,t){var n=3;if(m==='con')[1200,4600,8000].forEach(function(x){if(t>=x)n++});document.getElementById('n-res').textContent=n+' reseñas'}});
  Herramienta({pasos:[0,1,2,2],pies:['Tu mostrador, al dar las llaves','Tu ficha de Google','Lo que te llega antes de publicarse','Tu ficha de Google']});
})();
})(ambito('resenas'),casos['resenas']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var N={hoy:[[0,'Lucía llama para pedir cita.'],[2900,'Andrés pide la misma hora por Instagram.'],[5300,'Rosa pasa por allí y la apuntas en un papel.'],[8300,'El martes llegan dos a la vez. Y del papel, ni rastro.']],
    con:[[0,'Lucía te encuentra en Google y pulsa «Pedir cita».'],[3000,'Te llega a WhatsApp, con el mensaje ya escrito.'],[5600,'Tú le das la hora y la apuntas.'],[8000,'Andrés quiere esa misma hora.'],[9200,'Miras la agenda: está cogida. Le ofreces otra.'],[13600,'Rosa también te escribe ahí. Sin papeles.'],[16800,'Tres peticiones en un sitio. Ningún choque.']]};
  Escena({dura:{hoy:10500,con:18000},pinta:function(m,t){var x='';N[m].forEach(function(n){if(t>=n[0])x=n[1]});var e=document.getElementById('narra');if(e.textContent!==x)e.textContent=x;
    document.getElementById('pide').classList.toggle('pulsa',m==='con'&&t>1900)}});
  Herramienta({pasos:[0,1,2,2],pies:['Tu ficha de Google, en el móvil de Lucía','El WhatsApp de Lucía','Tu agenda','Tu agenda, con la cita puesta']});
})();
})(ambito('citas'),casos['citas']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)},L=[[20,38],[78,62],[30,84],[72,22]];
  // La web de ejemplo: un taller inventado con marca propia. El disco de freno se dibuja aquí, sin fotos.
  function disco(){var h='',i,j,a,r;for(i=0;i<16;i++)for(j=0;j<4;j++){a=(i*22.5+j*7)*Math.PI/180;r=60+j*10.5;h+='<circle cx="'+(100+r*Math.cos(a)).toFixed(1)+'" cy="'+(100+r*Math.sin(a)).toFixed(1)+'" r="2.7"/>'}
    var t='';for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;t+='<circle cx="'+(100+27*Math.cos(a)).toFixed(1)+'" cy="'+(100+27*Math.sin(a)).toFixed(1)+'" r="5"/>'}
    return '<div class="disco" aria-hidden="true"><svg class="gira" viewBox="0 0 200 200"><g fill="#15201C">'+h+'</g><circle cx="100" cy="100" r="46" fill="#26322D"/><circle cx="100" cy="100" r="42" fill="#36443E"/><circle cx="100" cy="100" r="13" fill="#0B1411"/><g fill="#C9CFCC" stroke="#0B1411" stroke-width="2">'+t+'</g></svg>'
      +'<svg class="pinza" viewBox="0 0 200 200"><path d="M22 47A95 95 0 0 0 22 153L58 134A54 54 0 0 1 58 66Z" fill="#C99A12"/><path d="M17 47A98 98 0 0 0 17 153L52 134A58 58 0 0 1 52 66Z" fill="#F6C62F"/><g fill="#10231C"><circle cx="25" cy="60" r="4.5"/><circle cx="25" cy="140" r="4.5"/></g><text transform="translate(33 100) rotate(-90)" text-anchor="middle" font-size="17" font-weight="800" fill="#10231C">PÉREZ</text></svg></div>'}
  var logo='<strong class="lg"><i></i>Taller Pérez</strong>',barra='<div class="bl"><span>Llamar</span><span>WhatsApp</span></div>';
  function portada(){return '<header>'+logo+'<small>Abierto</small></header><h4 role="presentation">¿Hace un ruido raro? Tráelo.</h4><p>Mecánica para todas las marcas.</p>'+disco()}
  $('nueva').innerHTML='<div class="rollo"><section class="n1p">'+portada()+'</section><section class="n2p"><h5 role="presentation">Lo que arreglamos</h5><ul><li>Frenos</li><li>Embrague</li><li>Aceite y filtros</li><li>Distribución</li></ul><div class="mk"><b>Opel</b><span>Seat</span><span>Ford</span><span>Renault</span><span>y las demás</span></div></section>'
    +'<section class="n3p"><svg viewBox="0 0 280 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#DCD5C2" d="M0 0h280v170H0z"/><path fill="#C3D0B4" d="M190 0h90v62l-70 12z"/><g stroke="#FFFDF6" fill="none"><path stroke-width="15" d="M-10 120 290 58"/><path stroke-width="10" d="M70-10l38 190M186-10l34 190M-10 46l300-50M-10 178l300-54"/></g><path class="ruta" pathLength="1" d="M88 180 78 102 152 86.500" fill="none" stroke="#10231C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="pin"><path d="M152 88c-15-19-20-26-20-36a20 20 0 0 1 40 0c0 10-5 17-20 36z" fill="#F6C62F" stroke="#10231C" stroke-width="3"/><circle cx="152" cy="52" r="7" fill="#10231C"/></g></svg><h5 role="presentation">Calle del Taller, 12</h5><p>Hasta las 19:00. Puedes dejar el coche en la puerta.</p></section></div>'+barra;
  var W=$('nueva');
  Escena({dura:{hoy:9000,con:11500},pinta:function(m,t){
    var p=L[Math.max(0,Math.min(3,Math.floor((t-2300)/1300)))];$('lupa').style.left=p[0]+'%';$('lupa').style.top=p[1]+'%';
    $('vieja').classList.toggle('rota',m==='con'&&t>700);
    var c=m==='con';W.className='sit '+(c?(t<3300?'v1':t<5600?'v2':'v3'):'v1')+(c&&t>7900?' toca':'')+(c&&t>1300?' on':'')}});
  $('w-m').innerHTML='<div class="mi">'+portada()+'</div><div class="bl"><span>Llamar</span></div>';$('w-d').innerHTML=disco();
  Herramienta({pasos:[0,1,1,2],pies:['Una hoja en blanco','El plano: qué va y en qué orden','El diseño, para que lo veas antes','Publicada']});
})();
})(ambito('web'),casos['web']=Object.create(window));