(function(){var H=document.documentElement,$=function(i){return document.getElementById(i)};
  var nav=$('nav'),b=$('burger');
  function s(){nav.classList.toggle('scrolled',scrollY>8)}addEventListener('scroll',s,{passive:true});s();
  function menu(o){H.classList.toggle('menu-open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú')}
  b.addEventListener('click',function(){menu(!H.classList.contains('menu-open'))});
  document.addEventListener('click',function(e){if(H.classList.contains('menu-open')&&!e.target.closest('#nav'))menu(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&H.classList.contains('menu-open')){menu(false);b.focus()}});
})();
// Geometría de la panorámica (Antigravity E3, recortada: 120 px de cielo arriba y la acera de enfrente fundida al fondo): 10800 × 1360; paradas de calle_paradas.json
const ANCHO=10800,ALTO=1360,PASO=1275;
const S=[
 {id:'clinica',x:2145,n:'Clínicas',c:'#2E7D7A',t:'Piden presupuesto y no vuelven a llamar.',p:['Damos presupuestos que se quedan en un cajón','El paciente no entiende el tratamiento hasta que se sienta en el sillón','Tenemos pocas reseñas para lo que trabajamos']},
 {id:'inmobiliaria',x:3420,n:'Inmobiliarias',c:'#36598E',t:'El propietario elige agencia antes de conocerte.',p:['Los propietarios no nos conocen cuando deciden vender','Enseñamos pisos a compradores que no iban a comprar','Las fotos no lucen lo que vale el piso']},
 {id:'reformas',x:4695,n:'Reformas',c:'#8C7442',t:'Tu presupuesto se compara con uno más barato.',p:['Nos comparan solo por el precio','El cliente llama cada día para saber cómo va la obra','Las obras terminadas no se ven en ningún sitio']},
 {id:'taller',x:5970,n:'Talleres',c:'#4A5A6D',t:'El teléfono suena cuando tienes las manos en el motor.',p:['Hay llamadas que no podemos coger','Los clientes llaman para saber si su coche está listo','Tenemos pocas reseñas para los coches que pasan por aquí']},
 {id:'hosteleria',x:7245,n:'Hostelería',c:'#8E3D52',t:'Vienen una vez y no sabes si volverán.',p:['La carta de Google está vieja o no está','Clientes que vienen una vez y no repiten','Reseñas malas que se quedan sin respuesta']},
 {id:'gimnasio',x:8520,n:'Gimnasios',c:'#3D7A4E',t:'Hacen la clase de prueba y no se apuntan.',p:['Gente que prueba y no se da de alta','Preguntas por WhatsApp que se quedan sin contestar','Bajas que no vemos venir']}];
const SEL={},OTRO={};
// A dónde lleva cada local y cada problema (página del sector y escena). Lo marcado viaja en el navegador, no se envía a nadie.
const DONDE={"clinica": {"u": "clinicas", "c": [["Damos presupuestos que se quedan en un cajón", "cajon"], ["El paciente no entiende el tratamiento hasta que se sienta en el sillón", "sillon"], ["Tenemos pocas reseñas para lo que trabajamos", "opinion"]]}, "inmobiliaria": {"u": "inmobiliarias", "c": [["Los propietarios no nos conocen cuando deciden vender", "vender"], ["Enseñamos pisos a compradores que no iban a comprar", "visitas"], ["Las fotos no lucen lo que vale el piso", "fotos"]]}, "reformas": {"u": "reformas", "c": [["Nos comparan solo por el precio", "precio"], ["El cliente llama cada día para saber cómo va la obra", "obra"], ["Las obras terminadas no se ven en ningún sitio", "terminadas"]]}, "taller": {"u": "talleres", "c": [["Hay llamadas que no podemos coger", "llamadas"], ["Los clientes llaman para saber si su coche está listo", "coche"], ["Tenemos pocas reseñas para los coches que pasan por aquí", "resenas"]]}, "hosteleria": {"u": "hosteleria", "c": [["La carta de Google está vieja o no está", "carta"], ["Clientes que vienen una vez y no repiten", "sellos"], ["Reseñas malas que se quedan sin respuesta", "malas"]]}, "gimnasio": {"u": "gimnasios", "c": [["Gente que prueba y no se da de alta", "prueba"], ["Preguntas por WhatsApp que se quedan sin contestar", "mensajes"], ["Se dan de baja y no volvemos a hablar con ellos", "bajas"]]}};
function lleva_a(){const s=S[idx].id,d=DONDE[s],m=[...(SEL[s]||[])].sort();$('cta').href='/servicios/'+d.u+'/'+(donde=m.length?'#'+d.c[m[0]][1]:'')}let donde='';
function guarda(){const s=S[idx].id,d=DONDE[s],K='ns-me-pasa-'+d.u;try{const v=JSON.parse(localStorage.getItem(K))||{},x=new Set(Array.isArray(v.m)?v.m:[]);
 d.c.forEach(([p],k)=>(SEL[s]||new Set()).has(k)?x.add(p):x.delete(p));localStorage.setItem(K,JSON.stringify({m:[...x],o:OTRO[s]||v.o||''}))}catch(e){}}
function lista(){const s=S[idx],L=$('lista'),m=SEL[s.id]||(SEL[s.id]=new Set());L.innerHTML='';
 s.p.forEach((t,k)=>{const b=document.createElement('button');b.className='prob entra';b.setAttribute('aria-pressed',m.has(k));b.innerHTML=`<span>${t}</span><span class="tg">Me pasa <i></i></span>`;
  b.onclick=()=>{b.classList.remove('entra');m.has(k)?m.delete(k):m.add(k);b.setAttribute('aria-pressed',m.has(k));cta()};L.appendChild(b)});
 const o=document.createElement('div');o.className='prob otra entra';o.tabIndex=0;o.setAttribute('role','button');
 o.innerHTML='<span>Me pasa otra cosa</span><span class="mas" aria-hidden="true">+</span>';
 const abre=()=>{if(o.classList.contains('abierta'))return;o.classList.remove('entra');o.classList.add('abierta');o.removeAttribute('role');o.tabIndex=-1;
  const i=document.createElement('input');i.placeholder='Cuéntanoslo en una frase';i.maxLength=160;i.value=OTRO[s.id]||'';i.setAttribute('aria-label','Qué te pasa');
  i.oninput=()=>{OTRO[s.id]=i.value.trim();o.classList.toggle('lleno',!!OTRO[s.id]);cta()};o.appendChild(i);o.classList.toggle('lleno',!!OTRO[s.id]);i.focus()};
 o.onclick=e=>{if(e.target.classList.contains('mas')&&o.classList.contains('abierta')){OTRO[s.id]='';lista();return}abre()};
 o.onkeydown=e=>{if(e.key==='Enter'&&!o.classList.contains('abierta')){e.preventDefault();abre()}};
 L.appendChild(o);if(OTRO[s.id]){abre();o.querySelector('input').blur()}cta()}
function cta(){const n=(SEL[S[idx].id]||new Set()).size+(OTRO[S[idx].id]?1:0),c=$('cta');c.classList.toggle('on',n>0);
 $('ctat').innerHTML=n?`Ver cómo lo resolveríamos <em>${n}</em>`:'Marca lo que te pasa';lleva_a()}
const $=id=>document.getElementById(id),esc=$('escena'),capa=$('capa'),chips=$('chips');
const Z=S.map((s,i)=>{const b=document.createElement('button');b.className='zona';b.setAttribute('aria-label','Elegir '+s.n);b.style.left=(s.x-PASO*.43)/ANCHO*100+'%';b.style.width=PASO*.86/ANCHO*100+'%';b.onclick=()=>ir(i);capa.appendChild(b);return b});
const B=S.map((s,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.style.setProperty('--c',s.c);b.innerHTML=`<b>${i+1}</b><span>${s.n}</span>`;b.setAttribute('aria-label',s.n);b.onclick=()=>ir(i);li.appendChild(b);chips.appendChild(li);return b});
let idx=3,mostrado=-1,movido=false;
// La calle es un scroll nativo: con el dedo y con el trackpad, la inercia y el anclaje los pone el propio sistema.
const quieto=matchMedia('(prefers-reduced-motion:reduce)');
function parada(i){const k=esc.clientHeight/ALTO;return Math.max(0,Math.min(ANCHO*k-esc.clientWidth,S[i].x*k-esc.clientWidth/2))}
function cercana(x){let m=0;S.forEach((_,i)=>{if(Math.abs(parada(i)-x)<Math.abs(parada(m)-x))m=i});return m}
// El pico acompaña a la calle sin saltos (en pantallas anchas, el primer y el último local no llegan al centro)
function pico(){const k=esc.clientHeight/ALTO,x=esc.scrollLeft,X=i=>S[i].x*k-parada(i);let i=0;while(i<S.length-2&&x>parada(i+1))i++;
 const a=parada(i),b=parada(i+1),f=Math.max(0,Math.min(1,(x-a)/(b-a||1))),c=$('pico').parentNode.getBoundingClientRect();
 $('pico').style.transform=`translateX(${Math.max(28,Math.min(c.width-58,X(i)+(X(i+1)-X(i))*f-c.left-15))}px)`}
function marca(i){idx=i;B.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));$('ant').disabled=i===0;$('sig').disabled=i===S.length-1}
function ficha(){if(mostrado===idx)return;mostrado=idx;const s=S[idx];$('ficha').style.setProperty('--sc',s.c);$('num').textContent=idx+1;$('nombre').textContent=s.n;
 const t=$('titu');t.textContent=s.t;t.classList.remove('entra');void t.offsetWidth;t.classList.add('entra');lista()}
let espera;
esc.addEventListener('scroll',()=>{pico();if(meta!==null)return;const n=cercana(esc.scrollLeft);if(n===idx)return;marca(n);clearTimeout(espera);espera=setTimeout(ficha,80)},{passive:true});
// Muelle para ratón, flechas y plano: arranca a la velocidad que lleve la calle y frena sin rebote
let meta=null,cuadro;
function para(){cancelAnimationFrame(cuadro);meta=null;esc.classList.remove('libre')}
function lleva(destino,v=0){cancelAnimationFrame(cuadro);meta=destino;if(quieto.matches){esc.scrollLeft=destino;para();return}
 esc.classList.add('libre');let x=esc.scrollLeft,t=performance.now();const w=11;
 const paso=n=>{const dt=Math.min(.034,Math.max(0,(n-t)/1000));t=n;const d=x-destino,c=v+w*d,e=Math.exp(-w*dt);x=destino+(d+c*dt)*e;v=(v-w*c*dt)*e;esc.scrollLeft=x;
  if(Math.abs(x-destino)<.4&&Math.abs(v)<8){esc.scrollLeft=destino;para()}else cuadro=requestAnimationFrame(paso)};cuadro=requestAnimationFrame(paso)}
function ir(i,v){i=Math.max(0,Math.min(S.length-1,i));clearTimeout(espera);marca(i);ficha();lleva(parada(i),v)}
$('ant').onclick=()=>ir(idx-1);$('sig').onclick=()=>ir(idx+1);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();ir(idx+(e.key==='ArrowLeft'?-1:1))}});
// Si el visitante toca la calle mientras se mueve sola, manda él
esc.addEventListener('touchstart',()=>{para();capa.classList.remove('asoma')},{passive:true});
esc.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&meta!==null)para()},{passive:true});
// Arrastre con ratón
let r=null;
esc.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;cancelAnimationFrame(cuadro);meta=null;esc.classList.add('libre');movido=false;r={id:e.pointerId,x:e.clientX,s:esc.scrollLeft,p:[[e.timeStamp,e.clientX]]}});
addEventListener('pointermove',e=>{if(!r||e.pointerId!==r.id)return;const dx=e.clientX-r.x;if(!movido&&Math.abs(dx)<4)return;
 if(!movido){movido=true;r.x=e.clientX;esc.classList.add('arrastra')}
 esc.scrollLeft=r.s-(e.clientX-r.x);r.p.push([e.timeStamp,e.clientX]);while(r.p.length>2&&e.timeStamp-r.p[0][0]>80)r.p.shift()});
function suelta(e){if(!r||e.pointerId!==r.id)return;const [t,x]=r.p[0],dt=e.timeStamp-t,v=movido&&dt>0&&dt<200?-(e.clientX-x)/dt*1000:0,s0=r.s;r=null;esc.classList.remove('arrastra');
 // para donde llegaría con esa velocidad; un gesto corto pero decidido pasa al de al lado
 let n=cercana(esc.scrollLeft+v*.16);const o=cercana(s0);if(n===o&&movido&&Math.abs(v)>250)n=o+Math.sign(v);ir(n,v);setTimeout(()=>movido=false,0)}
addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
// Deslizar sobre la ficha con el dedo
let q=null;
$('ficha').addEventListener('touchstart',e=>{q=e.touches.length===1&&e.target.tagName!=='INPUT'?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
$('ficha').addEventListener('touchend',e=>{if(!q)return;const dx=e.changedTouches[0].clientX-q[0],dy=e.changedTouches[0].clientY-q[1];q=null;if(Math.abs(dx)>45&&Math.abs(dx)>1.6*Math.abs(dy))ir(idx-Math.sign(dx))},{passive:true});
addEventListener('click',e=>{if(movido){e.stopPropagation();e.preventDefault()}},true);
// Alto fijo de la ficha (el del sector más largo) para que la página no salte al cambiar
function alto(){const c=$('pico').parentNode,i=idx;c.style.minHeight='';let m=0;S.forEach((_,k)=>{idx=k;mostrado=-1;ficha();m=Math.max(m,c.offsetHeight)});idx=i;mostrado=-1;ficha();c.style.minHeight=m+'px'}
// Pista solo en pantallas táctiles: la calle se asoma un poco la primera vez
if(matchMedia('(pointer:coarse)').matches)new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){o.disconnect();capa.classList.add('asoma')}},{threshold:.6}).observe(esc);
// Noche: la imagen solo se descarga si hace falta, y no se funde hasta tenerla lista
const raiz=document.documentElement,noche=$('noche');let reloj;
function cargaNoche(){if(!noche.src){noche.sizes=$('calle').sizes;noche.srcset='/img/calle/calle-noche-700.webp 5559w, /img/calle/calle-noche-1050.webp 8338w';noche.src='/img/calle/calle-noche-700.webp'}return noche.decode().catch(()=>{})}
const rotula=t=>{$('tema').setAttribute('aria-pressed',t==='dark')};
let pedido=raiz.dataset.theme;
async function tema(t){pedido=t;if(t==='dark')await cargaNoche();if(pedido!==t)return;raiz.classList.add('cambia');void raiz.offsetWidth;raiz.dataset.theme=t;rotula(t);clearTimeout(reloj);reloj=setTimeout(()=>raiz.classList.remove('cambia'),1400)}
$('tema').onclick=()=>{const t=pedido==='dark'?'light':'dark';try{localStorage.setItem('tema',t)}catch(e){}tema(t)};
$('tema').addEventListener('pointerenter',cargaNoche,{once:true});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{let g=null;try{g=localStorage.getItem('tema')}catch(x){}if(!g)tema(e.matches?'dark':'light')});
if(pedido==='dark')cargaNoche();rotula(pedido);
let ancho=innerWidth;
addEventListener('resize',()=>{para();esc.scrollLeft=parada(idx);pico();if(innerWidth!==ancho){ancho=innerWidth;alto()}});
document.fonts.ready.then(alto);marca(idx);ficha();esc.scrollLeft=parada(idx);pico();

$('cta').addEventListener('click',()=>{if((SEL[S[idx].id]||new Set()).size||OTRO[S[idx].id])guarda()});
