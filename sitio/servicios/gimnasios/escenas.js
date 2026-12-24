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
  var $=function(i){return document.getElementById(i)},D=1000;
  // Cada día dura un segundo hoy y 1,7 con el servicio. [día, quién habla, texto]
  var N={hoy:[[0,'Noelia ha pedido probar una clase.'],[1,'La hace. Sale encantada.'],[2,'Al día siguiente, nadie le escribe.'],[4,'Se le pasan las agujetas. Y las ganas.'],[7,'Una semana. ¿Alguien se acuerda de Noelia?']],
    con:[[0,'El día antes, le recuerdas la hora.'],[1,'La hace. Sale encantada.'],[2,'Al día siguiente, le preguntas qué tal.'],[4,'A los tres días, le explicas las cuotas.'],[8,'A la semana, un último mensaje. Y decide ella.']]};
  var M={0:'Noelia, mañana a las 19:00 tienes tu clase de funcional. Trae toalla y agua.',2:'¿Qué tal las agujetas, Noelia? Las sentadillas del final pasan factura.',4:'Noelia, para dos días a la semana te sale mejor el bono que la cuota completa. ¿Te lo explico?',8:'Mañana hay funcional a las 19:00 y te puedo guardar sitio. Si no es el momento, no te escribo más.'};
  Escena({dura:{hoy:9500,con:16000},pinta:function(m,t){
    var paso=m==='hoy'?1000:1700,d=Math.min(8,t/paso),i=Math.floor(d),x='',k;
    N[m].forEach(function(n){if(i>=n[0])x=n[1]});if($('narra').textContent!==x)$('narra').textContent=x;
    if(d<1)k=.55+.45*d;else if(m==='hoy')k=Math.max(.06,1-(d-1)*.155);else{var u=[1,2,4,8].filter(function(z){return d>=z}).pop();k=1-(d-u)*.13}
    $('lleno').style.setProperty('--k',k.toFixed(3));
    [].forEach.call($('sem').children,function(l,j){l.className=(j===i?'ya ':j<i?'ido ':'')+(j===1?'cla ':'')+(m==='con'&&M[j]&&j<=i?'env':'')});
    var u2=m==='con'?[0,2,4,8].filter(function(z){return i>=z}).pop():-1,s=$('msj').children[0],p=$('msj').children[1],a=m==='hoy'?'Mensajes para Noelia':'Tú, por WhatsApp',b=m==='hoy'?'Ninguno.':M[u2];
    if(p.textContent!==b){s.textContent=a;p.textContent=b;$('msj').classList.remove('sale');void $('msj').offsetWidth;$('msj').classList.add('sale')}}});
  Herramienta({pasos:[0,1,2,2],pies:['Tu panel, cuando alguien reserva','Tu panel, al día siguiente','Tu panel, a los tres días','Tu panel, a la semana']});
})();
})(ambito('prueba'),casos['prueba']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  var N={hoy:[[0,'Empieza la clase de las siete.'],[700,'Hugo quiere saber si abres el sábado.'],[2800,'Sara quiere probar.'],[5000,'Iker no se atreve. Pregunta antes.'],[7400,'Abres la taquilla a las 22:30.'],[9200,'¿Cuántos siguen esperando?']],
    con:[[0,'Empieza la clase de las siete.'],[700,'Hugo pregunta. Le llega tu enlace.'],[2800,'Sara elige día y reserva sola.'],[7600,'Iker ve una clase para empezar. Y reserva.'],[12000,'Abres la taquilla: está todo ordenado.']]};
  function pon(e,x){if(e.textContent!==x)e.textContent=x}
  Escena({dura:{hoy:11000,con:14500},pinta:function(m,t){
    var x='',h=m==='hoy',ab=h?7600:12000;N[m].forEach(function(n){if(t>=n[0])x=n[1]});pon($('narra'),x);
    var n=t<700?0:t<2800?1:t<5000?2:3,mov=[700,2800,5000].some(function(z){return t>=z&&t<z+700});
    $('loc').classList.toggle('abre',t>=ab);$('loc').classList.toggle('tiembla',mov&&t<ab);
    pon($('glo'),n?String(n):'');$('glo').className=n&&t<ab?'glo on':'glo';
    pon($('l-h'),h?'22:30':'20:05');pon($('l-t'),h?'3 mensajes sin leer':'2 reservas nuevas');pon($('l-p'),h?'El primero, de hace más de tres horas.':'Sara, el miércoles. Iker, el jueves.')}});
  Herramienta({pasos:[0,1,1,2],pies:['Tu página, antes de abrirla','El móvil de Sara, mientras das clase','El móvil de Sara, mientras das clase','Tu página, al salir de clase']});
})();
})(ambito('mensajes'),casos['mensajes']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  var S=[['Raúl','Horario'],['Ana','Mudanza'],['Toni','Precio'],['Eva','Horario'],['Bea','Estudios'],['Marc','Mudanza'],['Lidia','Trabajo'],['Nico','Horario'],['Sonia','Precio'],['Pau','Mudanza'],['Inés','Estudios'],['Leo','Trabajo']];
  $('exs').innerHTML=S.map(function(s){return '<div class="g-ex'+(s[1]==='Horario'?' hor':'')+'"><b>'+s[0]+'</b><span><em>Baja</em><em>'+s[1]+'</em></span></div>'}).join('');
  var F=[].slice.call($('exs').children),N={hoy:[[0,'Marzo. Raúl se da de baja.'],[2600,'Y otros once. De ninguno sabes por qué.'],[5200,'Septiembre. Abres fuerza a las 10:00.'],[8000,'Justo lo que él pedía. Nadie se lo dice.']],
    con:[[0,'Marzo. Raúl se da de baja.'],[1400,'Apuntas el motivo: el horario.'],[4600,'Septiembre. Abres fuerza a las 10:00.'],[6800,'Se lo cuentas a quien le interesa.'],[9400,'Raúl contesta.']]};
  Escena({dura:{hoy:10500,con:12500},pinta:function(m,t){
    var x='',c=m==='con';N[m].forEach(function(n){if(t>=n[0])x=n[1]});if($('narra').textContent!==x)$('narra').textContent=x;
    F.forEach(function(f,i){f.classList.toggle('g-ido',t>(i?2300+i*130:300));f.classList.toggle('g-mot',c&&t>(i?2500+i*130:1400))});
    $('exs').classList.toggle('g-eli',c&&t>4600)}});
  Herramienta({pasos:[0,1,2,2],pies:['Tus antiguos socios, repartidos','Tus antiguos socios, en una lista','La lista, el día que abres por la mañana','La lista, dos días después']});
})();
})(ambito('bajas'),casos['bajas']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)};
  // Seis piezas con la marca inventada «Club Norte». crudo = como sale del móvil.
  function disco(a,b,c){return '<circle cx="50" cy="50" r="40" fill="'+a+'"/><circle cx="50" cy="50" r="31" fill="none" stroke="'+b+'" stroke-width="2.5"/><circle cx="50" cy="50" r="15" fill="'+b+'"/><circle cx="50" cy="50" r="6" fill="'+c+'"/>'}
  var F=[
   function(a,b,c){return disco(a,b,c)},
   function(a,b,c){return '<path d="M35 44C27 14 73 14 65 44" fill="none" stroke="'+a+'" stroke-width="10"/><circle cx="50" cy="63" r="27" fill="'+a+'"/><circle cx="50" cy="63" r="14" fill="'+b+'"/><rect x="33" y="86" width="34" height="5" fill="'+a+'"/>'},
   function(a,b){return '<rect x="-5" y="47" width="110" height="6" fill="'+b+'"/>'+[14,24,69,79].map(function(x,i){var h=i===1||i===2?64:44;return '<rect x="'+x+'" y="'+(50-h/2)+'" width="8" height="'+h+'" rx="3" fill="'+a+'"/>'}).join('')},
   function(a,b,c){return '<circle cx="50" cy="52" r="36" fill="'+a+'"/><circle cx="50" cy="52" r="28" fill="'+c+'"/><path d="M50 52V31M50 52l15 9" stroke="'+b+'" stroke-width="6" stroke-linecap="round"/><rect x="45" y="6" width="10" height="11" fill="'+a+'"/>'},
   function(a,b){return '<path d="M22 86C-6 6 106 6 78 86" fill="none" stroke="'+b+'" stroke-width="4"/><rect x="16" y="62" width="12" height="32" rx="5" fill="'+a+'"/><rect x="72" y="62" width="12" height="32" rx="5" fill="'+a+'"/>'},
   function(a,b){return [0,1,2].map(function(i){return '<rect x="'+(12+i*9)+'" y="'+(68-i*22)+'" width="'+(76-i*18)+'" height="18" fill="'+(i===1?b:a)+'"/>'}).join('')}];
  var V='#5B3FE0',L='#D6F24B',K='#14141C',B='#F4F1FF',P=[[V,L,B,V,'Lunes de piernas'],[L,K,L,L,'16 kilos. Diez veces.'],[K,L,V,K,'Su primera barra'],[B,V,K,B,'6:30. Ya hay luz.'],[V,L,L,V,'Comba. Dos minutos.'],[L,K,V,L,'Al cajón, sin miedo']];
  function pieza(i,crudo){var p=P[i];return crudo?'<svg viewBox="0 0 100 100" aria-hidden="true" style="background:'+['#7D7A75','#8B8780','#6F6D6A'][i%3]+'"><g transform="rotate('+[-9,7,-14,11,-6,8][i]+' 50 50) translate('+[12,-10,6,-14,9,-7][i]+' 9) scale(.92)">'+F[i]('#3F3D3B','#A5A09A','#5A5754')+'</g></svg>'
    :'<svg viewBox="0 0 100 100" aria-hidden="true" style="background:'+p[0]+'"><g transform="translate(16 4) scale(.68)">'+F[i](p[1],p[2]===p[0]?K:p[2],p[3])+'</g><text x="7" y="92" font-size="8.6" font-weight="800" letter-spacing="-.3" fill="'+(p[0]===L||p[0]===B?K:'#fff')+'">'+p[4]+'</text></svg>'}
  $('roll').innerHTML=[0,1,2,3,4,5].map(function(i){return '<i>'+pieza(i,1)+'</i>'}).join('');
  // Lo que hay hoy en el perfil: carteles sueltos, cada uno de su padre y de su madre.
  var O=[['#E9E3D3','#5C564A','CERRADO POR','VACACIONES'],['#B9C7CF','#2F3E47','Feliz','lunes'],['#D8B9B4','#5B2F29','Promo','de junio'],['#C9CDBE','#444A35','Nuevo','horario'],['#D5D5DA','#4A4A50','Buenos','días'],['#C7BBD1','#43354F','Abrimos','el puente']];
  function viejo(o,i){return '<svg viewBox="0 0 100 100" aria-hidden="true" style="background:'+o[0]+'"><text x="50" y="48" text-anchor="middle" font-size="'+(i?17:12)+'" font-weight="'+(i%2?500:700)+'" fill="'+o[1]+'">'+o[2]+'<tspan x="50" dy="'+(i?18:15)+'">'+o[3]+'</tspan></text></svg>'}
  var ult=-1;
  function perfil(n){if(n===ult)return;var h='',i;for(i=n-1;i>=0;i--)h+='<i'+(i===n-1&&ult>=0&&n>ult?' class="nue"':'')+'>'+pieza(i)+'</i>';for(i=0;i<6-n;i++)h+='<i>'+viejo(O[i],i)+'</i>';ult=n;$('gri').innerHTML=h}
  var R=$('roll').children,N={hoy:[[0,'Grabas la clase de hoy. Buen vídeo.'],[2400,'Se queda en el móvil, con los otros.'],[4800,'Alguien busca tu gimnasio y abre tu perfil.'],[7000,'Lo último: cerrado por vacaciones. ¿Habrá vuelto?']],
    con:[[0,'Grabas la clase de hoy y nos la mandas.'],[2600,'Le damos tu diseño. Tú la apruebas.'],[4600,'Sale en tu perfil.'],[7000,'Y la siguiente. Y la otra.'],[11200,'Quien te busca ve lo que pasa dentro.']]};
  Escena({dura:{hoy:9500,con:13500},pinta:function(m,t){
    var x='',c=m==='con',n=c?Math.max(0,Math.min(6,Math.floor((t-3000)/1300)+1)):0;N[m].forEach(function(y){if(t>=y[0])x=y[1]});if($('narra').textContent!==x)$('narra').textContent=x;
    $('r-n').textContent=212+(t>600?1:0)+(!c&&t>1800?1:0)+(!c&&t>3000?1:0);$('r-u').textContent=c&&n?'Última publicación: hoy':'Última publicación: agosto';
    [].forEach.call(R,function(r,i){r.className=c&&i<n?'fue':c&&i===n?'va':(!c&&t>600&&i===0?'nue':'')});
    perfil(n);$('fle').className='g-fle'+(c&&t>1200&&n<6?' on':'')}});
  $('e-cru').innerHTML=pieza(2,1);$('e-dis').innerHTML=pieza(2);
  Herramienta({pasos:[0,1,1,2],pies:['Llega tu vídeo por WhatsApp','Nuestra mesa de montaje','Lo que ves tú para aprobar','Tu Instagram, hoy']});
})();
})(ambito('redes'),casos['redes']=Object.create(window));
(function(document,window){motor(document,window);var Escena=window.Escena,Pasos=window.Pasos,Herramienta=window.Herramienta;
(function(){
  var $=function(i){return document.getElementById(i)},S=[['Google','09:00'],['Tu web','08:30'],['Instagram','09:30'],['Facebook','--:--']],OK='10:00',C='0123456789';
  $('tablon').innerHTML=S.concat([['Tu puerta',OK]]).map(function(s,i){return '<li'+(i===4?' class="puerta"':'')+'><span>'+s[0]+'</span><b>'+[0,1,2,3,4].map(function(j){return '<i'+(j===2?' class="dp"':'')+'></i>'}).join('')+'</b></li>'}).join('');
  var L=[].slice.call($('tablon').children),N={hoy:[[0,'Marta quiere venir el sábado.'],[1700,'Mira en Google: a las 9:00.'],[4200,'Tu web dice otra hora. Instagram, otra.'],[6600,'Llega a las 9:00. Está cerrado.'],[8600,'La buena era la de la puerta.']],
    con:[[0,'Nos dices la hora buena: las 10:00.'],[2000,'La cambiamos en Google, que es la primera que miran.'],[4200,'Y en tu web y en tus redes.'],[8600,'Marta llega a las 10:00. Está abierto.']]};
  // Cada ficha gira pasando cifras hasta parar en la suya.
  function ficha(e,v,t,ini,j){var f=ini+500+j*170,g=t>=ini&&t<f&&v!==':',x=t<ini?null:g?C[(Math.floor(t/70)+j*3)%10]:v;return [x,g]}
  Escena({dura:{hoy:10500,con:11000},pinta:function(m,t){
    var x='',c=m==='con';N[m].forEach(function(n){if(t>=n[0])x=n[1]});if($('narra').textContent!==x)$('narra').textContent=x;
    L.forEach(function(l,i){var des=i===4?(c?0:8600):c?2200+i*1300:[300,4000,4700,5400][i],viejo=i<4?S[i][1]:c?OK:'     ',nuevo=c||i===4?OK:S[i][1];
      [].forEach.call(l.lastChild.children,function(e,j){var r=ficha(e,nuevo[j],t,des,j),y=r[0]===null?(c||i===4?viejo[j]:' '):r[0];if(e.textContent!==y)e.textContent=y;e.classList.toggle('gira',r[1])});
      var fin=t>des+1300;l.classList.toggle('bien',(c&&(i<4?fin:true))||(!c&&i===4&&fin));l.classList.toggle('mira',!c&&i===0&&t>1700&&t<8600)})}});
  Herramienta({pasos:[0,1,2,2],pies:['La búsqueda','Lo que encontramos','Lo corregimos','La lista que te pasamos']});
})();
})(ambito('horarios'),casos['horarios']=Object.create(window));