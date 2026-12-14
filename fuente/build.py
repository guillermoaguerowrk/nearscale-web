# Genera la web de Nearscale (v3: varias páginas, SEO) en ../web
# Uso: python3 build.py "<NIF>" "<domicilio o vacío>" [preview]
#   preview: enlaces relativos a archivos index.html (para la vista previa de Claude).
#   sin preview: URLs limpias (/marketing/) para Netlify.
import re, sys, json, pathlib, html
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from contenido import *

here = pathlib.Path(__file__).parent
NIF = sys.argv[1] if len(sys.argv) > 1 else ""
DOM = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2].strip() else '<span class="pending">Pendiente: domicilio del titular</span>'
PREVIEW = len(sys.argv) > 3 and sys.argv[3] == "preview"
out = here.parent / ("web" if PREVIEW else "netlify")
SITE = "https://nearscale.es"
NB = " "

def nbsp(t):
    """Evita palabras cortas sueltas a final de línea (a, y, e, de, IA...)."""
    t = re.sub(r"(?<=\s)(a|y|e|o|u)\s", lambda m: m.group(1) + NB, t)
    t = re.sub(r"\s(IA|IA\.)(?=[\s.,]|$)", NB + r"\1", t)
    return t

# ---- logos ----
svg = (here / "nearscale-logotipo-positivo.svg").read_text()
vb = re.search(r'viewBox="([^"]+)"', svg).group(1)
paths = [p.replace('fill="#1D1D1F"', 'class="ink"').replace('fill="#FF5F00"', 'class="dot"') for p in re.findall(r"<path[^>]*/>", svg)]
LOGO = f'<svg class="logo" viewBox="{vb}" role="img" aria-label="Nearscale">' + "".join(paths) + "</svg>"
iso = (here / "nearscale-isotipo-positivo.svg").read_text()
ivb = re.search(r'viewBox="([^"]+)"', iso).group(1)
itr = re.search(r'<g transform="([^"]+)"', iso).group(1)
parts = []
for fill, d in re.findall(r'<path fill="([^"]+)" d="([^"]+)"', iso):
    if fill.upper() == "#FF5F00":
        parts.append(f'<g class="ld-star"><path class="dot" d="{d}"/></g>')
    else:
        for i, sub in enumerate([s for s in re.split(r"(?=M)", d) if s.strip()], 1):
            parts.append(f'<path class="ink ld-p{i}" d="{sub}"/>')
ISO_ANIM = f'<svg class="ld-iso" viewBox="{ivb}" aria-hidden="true"><g transform="{itr}">' + "".join(parts) + "</g></svg>"
ISO_STATIC = ISO_ANIM.replace('class="ld-iso"', 'class="iso"').replace(' ld-p1', '').replace(' ld-p2', '').replace(' ld-p3', '').replace(' ld-p4', '').replace('class="ld-star"', 'class="star"')
WORD = LOGO.replace('class="logo"', 'class="ld-word"').replace('role="img" aria-label="Nearscale"', 'aria-hidden="true"')
LOADER = f'<div class="loader" id="loader" role="status" aria-label="Cargando Nearscale"><div class="ld-mark">{ISO_ANIM}<div class="ld-wordwrap">{WORD}</div></div></div>'

ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'

# ---- rutas ----
PAGES = {"inicio": "", "metodo": "metodo/", "contacto": "contacto/", "aviso-legal": "aviso-legal/", "privacidad": "privacidad/"}
for c in CATEGORIAS:
    PAGES[c["slug"]] = c["slug"] + "/"

def depth(key):
    return PAGES[key].count("/")

def href(frm, to, anchor=""):
    if PREVIEW:  # vista previa en un solo archivo: rutas con almohadilla
        return "#/" + PAGES[to] + ("~" + anchor[1:] if anchor else "")
    return "/" + PAGES[to] + anchor

def asset(frm, path):
    return path if PREVIEW else "../" * depth(frm) + path

def canon(key):
    return SITE + "/" + PAGES[key]

# ---- piezas comunes ----
def head(key, title, desc, extra_ld=None, loader=False):
    a = lambda p: asset(key, p)
    ld = [{"@context": "https://schema.org", "@type": "Organization", "@id": SITE + "/#org", "name": "Nearscale", "url": SITE + "/",
           "logo": SITE + "/img/nearscale-favicon.png", "email": EMAIL, "telephone": "+" + WHATSAPP, "areaServed": "ES",
           "description": "Agencia de marketing digital, inteligencia artificial y desarrollo web para empresas.",
           "knowsAbout": ["Marketing digital", "SEO", "Inteligencia artificial", "Automatización de procesos", "Desarrollo web"]}]
    if extra_ld:
        ld += extra_ld
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in ld)
    intro = ""
    if loader and PREVIEW:  # en la vista previa la animación de carga sale siempre
        intro = "<script>(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('is-loading')}catch(e){}})();</script>\n"
    elif loader:
        intro = ("<script>(function(){try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches;"
                 "if(!r&&(!sessionStorage.getItem('ns-intro')||/intro/.test(location.hash))){document.documentElement.classList.add('is-loading')}}catch(e){}})();</script>\n")
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{canon(key)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="Nearscale">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{canon(key)}">
<meta property="og:image" content="{SITE}/img/nearscale-og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<link rel="icon" href="{a('img/nearscale-favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="{a('img/nearscale-favicon.png')}" type="image/png">
<link rel="apple-touch-icon" href="{a('img/nearscale-favicon.png')}">
<link rel="preload" href="{a('fonts/bricolage-grotesque-latin-800-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{a('fonts/schibsted-grotesk-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
{intro}<link rel="stylesheet" href="{a('css/estilo.css')}">
{lds}</head>
<body>
'''

def nav(key):
    items = [(c["slug"], c["nav"]) for c in CATEGORIAS] + [("metodo", "Método")]
    lis = "".join(f'<li><a href="{href(key, k)}"{" aria-current=\"page\"" if k == key else ""}>{t}</a></li>' for k, t in items)
    return f'''<a class="skip" href="#main">Saltar al contenido</a>
<header class="nav" id="nav">
  <div class="wrap">
    <a class="brand" href="{href(key, 'inicio')}" aria-label="Nearscale, inicio">{LOGO}</a>
    <nav aria-label="Principal"><ul id="menu">{lis}<li class="menu-cta"><a href="{href(key, 'contacto')}">Contacto</a></li></ul></nav>
    <a class="btn btn-primary nav-cta" href="{href(key, 'contacto')}">Hablemos</a>
    <button class="burger" id="burger" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú"><span></span><span></span></button>
  </div>
</header>
''' + ('' if key == 'contacto' else f'<aside class="cta-bar" aria-label="Diagnóstico"><div class="wrap"><p><b>¿Por dónde empezar?</b> <span>Te decimos qué mejorar primero, sin coste.</span></p><a class="btn btn-accent" href="{href(key, "contacto")}">Pide tu diagnóstico{ARROW}</a></div></aside>\n')

SOCIAL = '''<ul class="foot-social" aria-label="Redes sociales"><li><a href="https://www.instagram.com/nearscale" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg></a></li><li><a href="https://www.tiktok.com/@nearscale" target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg></a></li><li><a href="https://www.youtube.com/@nearscale" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a></li><li><a href="https://www.facebook.com/nearscale" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg></a></li></ul>'''

def footer(key):
    cats = "".join(f'<li><a href="{href(key, c["slug"])}">{c["h1"].split(" para ")[0]}</a></li>' for c in CATEGORIAS)
    return f'''<footer class="foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">{LOGO}<p>Marketing, inteligencia artificial y desarrollo web para empresas.<br>Con método y medición en cada paso.</p>{SOCIAL}</div>
    <div><h2>Servicios</h2><ul>{cats}</ul></div>
    <div><h2>Nearscale</h2><ul><li><a href="{href(key, 'metodo')}">Cómo trabajamos</a></li><li><a href="{href(key, 'contacto')}">Contacto</a></li><li><a href="mailto:{EMAIL}">{EMAIL}</a></li></ul></div>
    <div><h2>Legal</h2><ul><li><a href="{href(key, 'aviso-legal')}">Aviso legal</a></li><li><a href="{href(key, 'privacidad')}">Privacidad</a></li><li><span>Web sin cookies</span></li></ul></div>
  </div>
  <div class="wrap foot-base"><span>© 2026 Nearscale</span><span>Trabajamos en remoto con empresas de toda España</span></div>
</footer>
'''

SCRIPT = '''<script>
(function(){
  var H=document.documentElement,L=document.getElementById('loader');
  if(L){ if(!H.classList.contains('is-loading')){L.remove()} else {
    var t0=Date.now(),MIN=4300,done=false;
    var end=function(){if(done)return;done=true;var w=Math.max(0,MIN-(Date.now()-t0));
      setTimeout(function(){H.classList.add('is-leaving');try{sessionStorage.setItem('ns-intro','1')}catch(e){}
      setTimeout(function(){H.classList.remove('is-loading','is-leaving');L.remove()},1000)},w)};
    if(document.readyState==='complete')end();else addEventListener('load',end);
    setTimeout(end,6000);L.addEventListener('click',function(){MIN=0;end()});
  }}
  var nav=document.getElementById('nav');
  function s(){nav.classList.toggle('scrolled',scrollY>8)}
  var bar=document.querySelector('.cta-bar');
  if(bar&&'IntersectionObserver' in window){var vis=new Set();
    var tg=[].slice.call(document.querySelectorAll('main a[href*="contacto"], main .diag, main .contact'));
    var bo=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting)vis.add(e.target);else vis.delete(e.target)});bar.classList.toggle('show',vis.size===0&&scrollY>200)},{threshold:0});
    tg.forEach(function(t){bo.observe(t)});addEventListener('scroll',function(){bar.classList.toggle('show',vis.size===0&&scrollY>200)},{passive:true});}addEventListener('scroll',s,{passive:true});s();
  var b=document.getElementById('burger');
  function menu(o){H.classList.toggle('menu-open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú')}
  b.addEventListener('click',function(e){e.stopPropagation();menu(!H.classList.contains('menu-open'))});
  nav.addEventListener('click',function(e){if(e.target.closest('#menu a'))menu(false)});
  document.addEventListener('click',function(e){if(H.classList.contains('menu-open')&&!e.target.closest('#nav'))menu(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&H.classList.contains('menu-open')){menu(false);b.focus()}});
  var els=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e)});
  } else els.forEach(function(e){e.classList.add('in')});

  var sw=document.querySelector('.scale-word');
  if(sw){var tw=H.classList.contains('is-loading')?4900:350;setTimeout(function(){sw.classList.add('in-word')},tw);setTimeout(function(){sw.classList.add('go')},tw+650);sw.addEventListener('mouseenter',function(){if(!sw.classList.contains('go'))return;sw.classList.remove('go');void sw.offsetWidth;setTimeout(function(){sw.classList.add('go')},60)})}
  // foco de luz que sigue al ratón en las tarjetas
  document.querySelectorAll('.spot').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
  // matriz: mostrar detalle del punto activo
  var m=document.querySelector('.matrix');
  if(m){var out=m.querySelector('.mx-detail');m.querySelectorAll('.mx-dot').forEach(function(d){
    function on(){m.querySelectorAll('.mx-dot').forEach(function(x){x.classList.remove('on')});d.classList.add('on');out.innerHTML='<b>'+d.dataset.t+'</b>'+d.dataset.d}
    d.addEventListener('mouseenter',on);d.addEventListener('focus',on);d.addEventListener('click',on)})}
})();
</script>
</body>
</html>
'''

def cta_band(key, title, text, btn="Pide tu diagnóstico"):
    return f'''<section class="contact" aria-labelledby="cta-t">
  <div class="wrap">
    <div class="contact-card rv">
      <div>
        <p class="label label-dark">Siguiente paso</p>
        <h2 id="cta-t">{nbsp(title)}</h2>
        <p class="lead">{nbsp(text)}</p>
      </div>
      <div class="contact-actions">
        <a href="{href(key, 'contacto')}"><span><small>Sin coste ni compromiso</small><strong>{btn}</strong></span>{ARROW}</a>
        <a class="alt" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener"><span><small>O escríbenos por WhatsApp</small><strong>{TEL_VISIBLE}</strong></span>{ARROW}</a>
      </div>
    </div>
  </div>
</section>
'''

def crumbs(key, name):
    return f'<nav class="crumbs" aria-label="Migas de pan"><a href="{href(key, "inicio")}">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">{name}</span></nav>'

def crumbs_ld(key, name):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": SITE + "/"},
        {"@type": "ListItem", "position": 2, "name": name, "item": canon(key)}]}

def display(lines, cls="display"):
    out_l = []
    for i, l in enumerate(lines):
        l = nbsp(l)
        if i == len(lines) - 1 and l.endswith("."):
            l = l[:-1] + '<span class="dot">.</span>'
        out_l.append(f'<span class="line"><span style="--d:{i}">{l}</span></span>')
    return f'<p class="{cls}">' + "".join(out_l) + "</p>"


IC = {
 "bars": '<path d="M18 20V10M12 20V4M6 20v-6"/>',
 "search": '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 "shuffle": '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
 "list": '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
 "copy": '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 "repeat": '<path d="m17 2 4 4-4 4"/><path d="M3 11V10a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
 "report": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 17v-3M12 17v-5M16 17v-2"/>',
 "tab": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M7 4v5"/>',
 "help": '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
 "funnel": '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
 "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 "link": '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
 "magnet": '<path d="M6 3h4v8a2 2 0 0 0 4 0V3h4v8a6 6 0 0 1-12 0z"/><path d="M6 7h4M14 7h4"/>',
 "layers": '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
 "trend": '<path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
}
def icon(n, cls="ic"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{IC[n]}</svg>'
PROB_IC = {"marketing": ["bars", "search", "shuffle", "list"], "inteligencia-artificial": ["copy", "repeat", "report", "tab"], "desarrollo-web": ["help", "funnel", "clock", "link"]}

HERO_LINES = ["Tu empresa,", "a otra", "escala."]
# ---- INICIO ----
def page_inicio():
    k = "inicio"
    tiles = ""
    for i, c in enumerate(CATEGORIAS):
        tiles += f'''<a class="tile spot rv" style="--d:{i+2}" href="{href(k, c['slug'])}">
          <span class="tile-k">0{i+1}</span><span class="tile-t">{c['nav'] if c['nav']!='IA' else 'Inteligencia artificial'}</span>
          <span class="tile-d">{nbsp(c['tile'])}</span><span class="tile-a">{ARROW}</span></a>'''
    disc = ""
    for i, c in enumerate(CATEGORIAS):
        lis = "".join(f"<li>{s[0]}</li>" for s in c["servicios"])
        disc += f'''<article class="disc spot rv" style="--d:{i}">
          <p class="label">{['Marketing','Inteligencia artificial','Desarrollo'][i]}</p>
          <h3>{nbsp(" ".join(c['display']))}</h3>
          <p>{nbsp(c['resumen'])}</p>
          <ul class="chips">{lis}</ul>
          <a class="more" href="{href(k, c['slug'])}">Ver {['marketing','inteligencia artificial','desarrollo'][i]}{ARROW}</a>
        </article>'''
    dots = ""
    for i, (t, imp, esf, d) in enumerate(MATRIZ):
        dots += f'<button class="mx-dot{" on" if i==0 else ""}{" left" if esf>55 else ""}" style="--x:{esf}%;--y:{100-imp}%;--d:{i}" data-t="{html.escape(t)}" data-d="{html.escape(d)}"><span>{nbsp(t)}</span></button>'
    steps = "".join(f'<li class="rv" style="--d:{i}"><span class="n">0{i+1}</span><div><h3>{p[0]}</h3><p>{nbsp(p[1].split(". ")[0])}.</p></div></li>' for i, p in enumerate(PASOS))
    prs = "".join(f'<div class="pr rv" style="--d:{i%2}"><span class="k">0{i+1}</span><div><h3>{nbsp(t)}</h3><p>{nbsp(d)}</p></div></div>' for i, (t, d) in enumerate(PRINCIPIOS[:4]))
    body = f'''{LOADER}
{nav(k)}
<main id="main">
<section class="hero hero-home stage">
  <div class="stage-glow" aria-hidden="true"></div>
  <div class="wrap">
    <div class="hero-copy">
      <h1 class="label">Agencia de marketing digital, IA y desarrollo web</h1>
      <p class="display hero-title"><span class="sr-only">Tu empresa, a otra escala.</span><span class="ht-top" aria-hidden="true"><span class="line"><span style="--d:0">Tu empresa,</span></span> <span class="line"><span style="--d:1">a otra</span></span></span><span class="scale-line" aria-hidden="true"><span class="scale-word">{"".join(f'<i style="--i:{i};--s:{z}">{ch}</i>' for i,(ch,z) in enumerate(zip("escala",[1,1.08,1.18,1.30,1.43,1.58])))}<i class="sd" style="--i:6">.</i></span></span></p>
      <p class="lead rv" style="--d:3">{nbsp("Unimos marketing, inteligencia artificial y desarrollo en un solo plan.")}<br>{nbsp("Primero entendemos dónde estás, después construimos lo que falta y medimos cada cambio contra el punto de partida.")}</p>
      <div class="cta rv" style="--d:4">
        <a class="btn btn-accent" href="{href(k, 'contacto')}">Pide tu diagnóstico{ARROW}</a>
        <a class="btn btn-ghost" href="#disciplinas">Qué hacemos</a>
      </div>
      <p class="fine rv" style="--d:5">{nbsp("El diagnóstico inicial no tiene coste ni compromiso. Y aunque no trabajemos juntos, te quedas con la lista de mejoras para tu empresa.")}</p>
    </div>
    <div class="tiles" aria-label="Disciplinas">{tiles}</div>
  </div>
</section>

<div class="strip" aria-hidden="true"><div class="strip-track">
{"".join(f"<span>{x}</span>" for x in ["Estrategia","SEO","Visibilidad en IA","Anuncios","Agentes de IA","Automatización","Webs","Tiendas online","Desarrollo a medida","Medición"]*2)}
</div></div>

<section id="disciplinas" aria-labelledby="disc-t">
  <div class="wrap">
    <div class="sec-head rv">
      <p class="label">Tres disciplinas, un solo plan</p>
      <h2 id="disc-t">{nbsp("Cada una resuelve una parte. Juntas, empujan en la misma dirección.")}</h2>
      <p class="lead">{nbsp("Elige por dónde empezar o deja que el diagnóstico lo decida.")}</p>
    </div>
    <figure class="flow rv" aria-label="El marketing atrae la demanda, la IA libera tiempo y el desarrollo sostiene el crecimiento; las tres suman crecimiento medido">
      <div class="flow-nodes">
        <div class="fn"><span class="fn-ic">{icon("magnet")}</span><b>Marketing</b><span>atrae la demanda</span></div>
        <div class="fn"><span class="fn-ic">{icon("clock")}</span><b><span class="fn-l">Inteligencia artificial</span><span class="fn-s" aria-hidden="true">IA</span></b><span>libera tiempo</span></div>
        <div class="fn"><span class="fn-ic">{icon("layers")}</span><b>Desarrollo</b><span>sostiene el crecimiento</span></div>
      </div>
      <svg class="flow-lines" viewBox="0 0 900 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M150 0 C150 70 450 50 450 120"/><path d="M450 0 L450 120"/><path d="M750 0 C750 70 450 50 450 120"/>
      </svg>
      <div class="fn-out"><span class="fn-ic">{icon("trend")}</span><div><b>Un solo plan</b><span>con medición en cada paso</span></div></div>
    </figure>
    <div class="disc-grid">{disc}</div>
  </div>
</section>

<section class="diag" aria-labelledby="diag-t">
  <div class="wrap diag-grid">
    <div class="rv">
      <p class="label">El diagnóstico</p>
      <h2 id="diag-t">{nbsp("¿Por dónde empezar? Por lo que más mueve con menos esfuerzo.")}</h2>
      <p class="lead">{nbsp("Revisamos tu presencia digital, tus canales y tus procesos, y ordenamos cada mejora según su impacto y su esfuerzo. Sabrás qué hacer primero, qué planificar y qué puede esperar. Y la lista es tuya, trabajes o no con nosotros.")}</p>
      <ol class="ds-toc" aria-label="Qué incluye el informe">
        <li style="--i:0"><span>01</span>Lo que hemos visto</li>
        <li style="--i:1"><span>02</span>Tu punto de partida</li>
        <li style="--i:2"><span>03</span>Mejoras por prioridad</li>
        <li style="--i:3"><span>04</span>Qué haríamos primero</li>
      </ol>
      <a class="more" href="{href(k, 'contacto')}">Pide el tuyo, sin coste{ARROW}</a>
    </div>
    <figure class="dossier rv" style="--d:1" aria-label="Ejemplo de la forma del informe de diagnóstico">
      <div class="ds-stack" aria-hidden="true">
        <div class="ds-page ds-p2"><span class="ds-h">02 · Tu punto de partida</span><i></i><i class="w80"></i><div class="ds-bars"><b style="--h:40%"></b><b style="--h:65%"></b><b style="--h:30%"></b><b style="--h:80%"></b><b style="--h:55%"></b></div></div>
        <div class="ds-page ds-cover">
          <div class="ds-iso">{ISO_STATIC}</div>
          <span class="ds-k">Diagnóstico<br>digital</span>
          <b class="ds-t">Tu<br>empresa</b>
          <span class="ds-f">Preparado por Nearscale</span>
        </div>
        <div class="ds-page ds-p3"><span class="ds-h">03 · Mejoras por prioridad</span>
          <div class="ds-pr"><em class="t1">Primero</em><i></i><i class="w60"></i></div>
          <div class="ds-pr"><em class="t1">Primero</em><i class="w80"></i><i class="w40"></i></div>
          <div class="ds-pr"><em class="t2">Planificar</em><i></i><i class="w60"></i></div>
          <div class="ds-pr"><em class="t3">Puede esperar</em><i class="w80"></i></div>
        </div>
      </div>
    </figure>
  </div>
</section>

<section class="method" aria-labelledby="met-t">
  <div class="wrap method-grid">
    <div class="sec-head rv">
      <p class="label">Método</p>
      <h2 id="met-t">{nbsp("Primero entender. Luego construir. Siempre medir.")}</h2>
      <p class="lead">{nbsp("Cuatro pasos, siempre en el mismo orden y con una entrega concreta en cada uno.")}</p>
      <a class="more" href="{href(k, 'metodo')}">Ver el método completo{ARROW}</a>
    </div>
    <ol class="steps-list">{steps}</ol>
  </div>
</section>

<section class="dark" aria-labelledby="pr-t">
  <div class="wrap">
    <div class="sec-head rv">
      <p class="label">Principios</p>
      <h2 id="pr-t">{nbsp("Lo que nunca vas a oír de nosotros.")}</h2>
    </div>
    <div class="principles">{prs}</div>
    <a class="more more-dark rv" href="{href(k, 'metodo', '#principios')}">Todos los principios{ARROW}</a>
  </div>
</section>

<section class="brandline" aria-labelledby="name-t">
  <div class="wrap brand-grid">
    <div class="brand-mark rv">{ISO_STATIC}{LOGO}</div>
    <div class="name-copy">
      <p class="label rv">El nombre</p>
      <h2 id="name-t" class="rv">{nbsp("Cerca de cada empresa. Pensado para crecer.")}</h2>
      <div class="rv" style="--d:1"><b>Near</b><p>{nbsp("Entendemos cómo trabaja cada empresa antes de proponer nada, y cada solución se hace a su medida.")}</p></div>
      <div class="rv" style="--d:2"><b>Scale</b><p>{nbsp("Procesos, sistemas y datos que siguen sirviendo cuando la empresa es el doble de grande.")}</p></div>
    </div>
  </div>
</section>

{cta_band(k, "Cuéntanos qué quieres hacer crecer.", "Te respondemos con un primer enfoque y los siguientes pasos. El diagnóstico inicial no tiene coste ni compromiso.")}
</main>
{footer(k)}{SCRIPT}'''
    ld = [{"@context": "https://schema.org", "@type": "WebSite", "name": "Nearscale", "url": SITE + "/", "inLanguage": "es-ES", "publisher": {"@id": SITE + "/#org"}}]
    return head(k, "Nearscale · Agencia de marketing digital, IA y desarrollo web", "Marketing digital, inteligencia artificial y desarrollo web para empresas. Diagnóstico inicial sin coste, plan priorizado y medición de cada cambio contra el punto de partida.", ld, loader=True) + body

# ---- CATEGORÍA ----
CAT_IC = {"marketing": "magnet", "inteligencia-artificial": "clock", "desarrollo-web": "layers"}

def page_cat(c):
    k = c["slug"]
    probs = "".join(f'<article class="prob spot rv" style="--d:{i%2}"><span class="prob-ic">{icon(PROB_IC[c["slug"]][i])}</span><h3>{nbsp(t)}</h3><p>{nbsp(d)}</p></article>' for i, (t, d) in enumerate(c["problemas"]))
    svcs = ""
    for i, (t, d, items) in enumerate(c["servicios"]):
        lis = "".join(f"<li>{x}</li>" for x in items)
        svcs += f'<article class="svc2 rv" style="--d:{i%3}"><span class="n">0{i+1}</span><h3>{nbsp(t)}</h3><p>{nbsp(d)}</p><ul class="chips">{lis}</ul></article>'
    med = "".join(f'<li class="rv" style="--d:{i}">{nbsp(m)}</li>' for i, m in enumerate(c["medicion"]))
    faq = "".join(f'<details class="rv"><summary><h3>{nbsp(q)}</h3><span class="pm" aria-hidden="true"></span></summary><p>{nbsp(a)}</p></details>' for q, a in c["faq"])
    others = "".join(f'<a class="tile spot" href="{href(k, o["slug"])}"><span class="tile-t">{o["h1"].split(" para ")[0]}</span><span class="tile-d">{nbsp(o["tile"])}</span><span class="tile-a">{ARROW}</span></a>' for o in CATEGORIAS if o is not c)
    name = c["h1"].split(" para ")[0]
    cat_list = "".join(f'<li><span>0{i+1}</span>{t}</li>' for i, (t, d, items) in enumerate(c["servicios"]))
    body = f'''{nav(k)}
<main id="main">
<section class="hero hero-cat">
  <div class="wrap">
    <div class="hc-text">
    {crumbs(k, name)}
    <h1 class="label">{c['h1']}</h1>
    {display(c['display'])}
    <p class="lead rv" style="--d:3">{nbsp(c['lead'])}</p>
    <div class="cta rv" style="--d:4"><a class="btn btn-accent" href="{href(k, 'contacto')}">Pide tu diagnóstico{ARROW}</a><a class="btn btn-ghost" href="#servicios">Ver servicios</a></div>
    </div>
    <aside class="cat-card rv" style="--d:2" aria-label="Qué trabajamos en {name.lower()}">
      <span class="cc-ic">{icon(CAT_IC[k])}</span>
      <p class="cc-k">Qué trabajamos</p>
      <ol>{cat_list}</ol>
    </aside>
  </div>
</section>

<section class="probs" aria-labelledby="p-t">
  <div class="wrap">
    <div class="sec-head rv"><p class="label">Lo que vemos a menudo</p><h2 id="p-t">{nbsp(c['problemas_h2'])}</h2></div>
    <div class="prob-grid">{probs}</div>
  </div>
</section>

<section class="method" id="servicios" aria-labelledby="s-t">
  <div class="wrap">
    <div class="sec-head rv"><p class="label">Servicios</p><h2 id="s-t">{nbsp(c['servicios_h2'])}</h2><p class="lead">{nbsp("No vendemos paquetes cerrados. Cada propuesta sale del diagnóstico y solo incluye lo que tu empresa necesita.")}</p></div>
    <div class="svc2-grid">{svcs}</div>
  </div>
</section>

<section aria-labelledby="m-t">
  <div class="wrap measure">
    <div class="rv"><p class="label">Medición</p><h2 id="m-t">{nbsp("Cómo sabremos si ha funcionado")}</h2><p class="lead">{nbsp("Antes de tocar nada fijamos la línea base con tus datos. Al final comparamos con las mismas métricas.")}</p></div>
    <ul class="measure-list">{med}</ul>
  </div>
</section>

<section class="faq-sec" aria-labelledby="f-t">
  <div class="wrap faq-grid">
    <div class="rv"><p class="label">Preguntas frecuentes</p><h2 id="f-t">{nbsp("Dudas habituales")}</h2></div>
    <div class="faq">{faq}</div>
  </div>
</section>

{cta_band(k, "¿Por dónde empezarías tú?", "Cuéntanos tu situación y te decimos qué miraríamos primero. El diagnóstico inicial no tiene coste ni compromiso.")}

<section class="others" aria-labelledby="o-t">
  <div class="wrap"><h2 id="o-t" class="label">También hacemos</h2><div class="tiles tiles-row">{others}</div></div>
</section>
</main>
{footer(k)}{SCRIPT}'''
    ld = [crumbs_ld(k, name),
          {"@context": "https://schema.org", "@type": "Service", "name": c["h1"], "serviceType": c["service_type"], "description": c["desc"],
           "provider": {"@id": SITE + "/#org"}, "areaServed": "ES", "url": canon(k),
           "hasOfferCatalog": {"@type": "OfferCatalog", "name": c["servicios_h2"], "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": s[0], "description": s[1]}} for s in c["servicios"]]}},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in c["faq"]]}]
    return head(k, c["title"], c["desc"], ld) + body

# ---- MÉTODO ----
def page_metodo():
    k = "metodo"
    steps = "".join(f'<li class="mstep rv" style="--d:{i%2}"><span class="n">0{i+1}</span><div><h2>{p[0]}</h2><p>{nbsp(p[1])}</p><p class="deliv"><span>Entregable</span>{nbsp(p[2])}</p></div></li>' for i, p in enumerate(PASOS))
    prs = "".join(f'<div class="pr rv" style="--d:{i%2}"><span class="k">0{i+1}</span><div><h3>{nbsp(t)}</h3><p>{nbsp(d)}</p></div></div>' for i, (t, d) in enumerate(PRINCIPIOS))
    body = f'''{nav(k)}
<main id="main">
<section class="hero hero-cat">
  <div class="wrap">
    {crumbs(k, "Método")}
    <h1 class="label">Cómo trabajamos</h1>
    {display(["Primero entender.", "Luego construir.", "Siempre medir."])}
    <p class="lead rv" style="--d:3">{nbsp("Un método en cuatro pasos para que sepas en todo momento qué se está haciendo, por qué y cómo vamos a saber si ha funcionado.")}</p>
  </div>
</section>
<section class="method" aria-label="Pasos"><div class="wrap"><ol class="msteps">{steps}</ol></div></section>
<section class="dark" id="principios" aria-labelledby="pr-t">
  <div class="wrap">
    <div class="sec-head rv"><p class="label">Principios</p><h2 id="pr-t">{nbsp("Lo que nunca vas a oír de nosotros.")}</h2><p class="lead">{nbsp("Una agencia se mide por lo que hace y también por lo que se niega a hacer.")}</p></div>
    <div class="principles">{prs}</div>
  </div>
</section>
<section aria-labelledby="rem-t">
  <div class="wrap measure">
    <div class="rv"><p class="label">En remoto</p><h2 id="rem-t">{nbsp("Trabajamos contigo estés donde estés")}</h2><p class="lead">{nbsp("Llamadas, videollamadas y documentos compartidos. Sin desplazamientos que encarezcan el proyecto ni reuniones que no hacen falta.")}</p></div>
    <ul class="measure-list"><li class="rv">Un interlocutor fijo durante todo el proyecto</li><li class="rv" style="--d:1">Entregas revisables en documentos compartidos</li><li class="rv" style="--d:2">Accesos delegados, nunca contraseñas</li><li class="rv" style="--d:3">Todo documentado y a tu nombre</li></ul>
  </div>
</section>
{cta_band(k, "Empieza por el diagnóstico.", "Es el primer paso del método y no tiene coste ni compromiso. Te dice qué mejorar primero y por qué.")}
</main>
{footer(k)}{SCRIPT}'''
    ld = [crumbs_ld(k, "Método"), {"@context": "https://schema.org", "@type": "HowTo", "name": "Cómo trabaja Nearscale", "step": [{"@type": "HowToStep", "position": i + 1, "name": p[0], "text": p[1]} for i, p in enumerate(PASOS)]}]
    return head(k, "Cómo trabajamos: diagnóstico, plan, ejecución y medición · Nearscale", "El método de Nearscale en cuatro pasos: diagnóstico, plan priorizado con precio cerrado, ejecución en remoto y medición contra el punto de partida. Y los principios que no negociamos.", ld) + body

# ---- CONTACTO ----
def page_contacto():
    k = "contacto"
    body = f'''{nav(k)}
<main id="main">
<section class="hero hero-cat">
  <div class="wrap">
    {crumbs(k, "Contacto")}
    <h1 class="label">Contacto</h1>
    {display(["Hablemos", "de tu proyecto."])}
    <p class="lead rv" style="--d:3">{nbsp("Cuéntanos qué quieres mejorar. Te respondemos con un primer enfoque y los siguientes pasos, sin coste ni compromiso.")}</p>
  </div>
</section>
<section class="contact-page" aria-label="Formas de contacto">
  <div class="wrap contact-grid">
    <div class="contact-actions contact-actions-lg rv">
      <a href="mailto:{EMAIL}?subject=Proyecto%20con%20Nearscale"><span><small>Correo</small><strong>{EMAIL}</strong></span>{ARROW}</a>
      <a class="alt" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener"><span><small>WhatsApp</small><strong>{TEL_VISIBLE}</strong></span>{ARROW}</a>
      <ul class="contact-social" aria-label="Redes sociales"><li><a href="https://www.instagram.com/nearscale" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg><span>Instagram</span></a></li><li><a href="https://www.tiktok.com/@nearscale" target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg><span>TikTok</span></a></li><li><a href="https://www.youtube.com/@nearscale" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg><span>YouTube</span></a></li><li><a href="https://www.facebook.com/nearscale" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg><span>Facebook</span></a></li></ul>
      <p class="contact-fine">Al escribirnos aceptas la <a href="{href(k, 'privacidad')}">política de privacidad</a>.</p>
    </div>
    <div class="rv" style="--d:1">
      <h2 class="h3">Para responderte mejor, cuéntanos</h2>
      <ul class="measure-list compact"><li>Tu empresa y tu web</li><li>Qué te gustaría mejorar o qué te preocupa</li><li>Si tienes una fecha o un objetivo en mente</li></ul>
    </div>
  </div>
</section>
<section class="method" aria-labelledby="next-t">
  <div class="wrap">
    <div class="sec-head rv"><p class="label">Qué pasa después</p><h2 id="next-t">{nbsp("Tres pasos hasta saber por dónde empezar")}</h2></div>
    <ol class="steps-list steps-3">
      <li class="rv"><span class="n">01</span><div><h3>Te respondemos</h3><p>{nbsp("Con preguntas concretas o con un primer enfoque, según lo que nos cuentes.")}</p></div></li>
      <li class="rv" style="--d:1"><span class="n">02</span><div><h3>Hablamos</h3><p>{nbsp("Una llamada o videollamada para entender tu situación y tus objetivos.")}</p></div></li>
      <li class="rv" style="--d:2"><span class="n">03</span><div><h3>Diagnóstico</h3><p>{nbsp("Te enviamos lo que hemos visto y qué haríamos primero, con su precio. Tú decides.")}</p></div></li>
    </ol>
  </div>
</section>
</main>
{footer(k)}{SCRIPT}'''
    ld = [crumbs_ld(k, "Contacto"), {"@context": "https://schema.org", "@type": "ContactPage", "name": "Contacto · Nearscale", "url": canon(k)}]
    return head(k, "Contacto · Nearscale", "Cuéntanos qué quieres mejorar en marketing, IA o desarrollo web. Te respondemos con un primer enfoque y los siguientes pasos. Diagnóstico inicial sin coste.", ld) + body

# ---- LEGALES (contenido de las plantillas existentes) ----
def page_legal(k, src, title, name):
    t = (here / src).read_text()
    m = re.search(r'<main class="legal">(.*?)</main>', t, re.S).group(1)
    m = m.replace("{{NIF}}", NIF).replace("{{DOMICILIO}}", DOM)
    m = m.replace('<span class="label">Legal</span>', crumbs(k, name))
    m = m.replace("<h2>", "<h2>").replace('href="privacidad.html"', f'href="{href(k, "privacidad")}"')
    body = f'{nav(k)}\n<main id="main" class="legal">{m}</main>\n{footer(k)}{SCRIPT}'
    h = head(k, title, f"{name} de Nearscale.", [crumbs_ld(k, name)]).replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"')
    return h + body

SHORT_W = "a al de del la el los las en con por para que y o e u un una unos unas tu tus su sus se lo no sin ni mi nos te le es muy cada sobre entre desde hasta ya más qué cómo"
_SHORT_RE = re.compile(r"(?<![\wÁÉÍÓÚÑáéíóúñü\u00a0])(" + "|".join(sorted(SHORT_W.split(), key=len, reverse=True)) + r") (?=\S)", re.I)
_SHORT_SET = set(SHORT_W.split())
def _bind(text, cap=16, orphan=False):
    """Une cada palabra corta con la siguiente con espacio duro, sin crear bloques de más de `cap` letras.
    Con orphan=True, también une la última palabra con la anterior si el bloque no pasa de `cap`."""
    words = text.split(" ")
    groups = [[words[0]]]
    for w in words[1:]:
        g = groups[-1]
        prev = g[-1]
        bare = re.sub(r"^[«¿¡(\n\t]+", "", prev.split("\u00a0")[-1]).strip().lower()
        if w and bare in _SHORT_SET and len(" ".join(g)) + 1 + len(w) <= cap:
            g.append(w)
        elif w and bare in _SHORT_SET and len(g) > 1 and len(prev) + 1 + len(w) <= cap:
            g.pop(); groups.append([prev, w])
        else:
            groups.append([w])
    if orphan and len(groups) > 2:
        last = groups[-1]
        if len(" ".join(groups[-2] + last)) <= cap and last[-1].strip():
            last = groups.pop()
            groups[-1] = groups[-1] + last
    return " ".join("\u00a0".join(g) for g in groups)

def tidy_breaks(doc):
    """Evita líneas que acaban en palabra corta (de, la, con…) y títulos o frases con una palabra sola al final."""
    parts = re.split(r"(<[^>]+>)", doc)
    out, skip, stack = [], 0, []
    for i, part in enumerate(parts):
        if part.startswith("<"):
            t = part.lower()
            if re.match(r"<(script|style|svg)\b", t): skip += 1
            elif re.match(r"</(script|style|svg)>", t): skip = max(0, skip - 1)
            m = re.match(r"<(/?)(h[123]|p|li|summary|figcaption)\b", t)
            if m:
                if m.group(1): stack and stack.pop()
                else: stack.append(m.group(2))
            out.append(part); continue
        if skip or not part.strip():
            out.append(part); continue
        nxt = parts[i + 1].lower() if i + 1 < len(parts) else ""
        closing = bool(stack) and re.match(r"</(h[123]|p|li|span|summary|figcaption)>", nxt)
        top = stack[-1] if stack else ""
        cap = 15 if top in ("h1", "h2") else 20 if top == "h3" else 24
        out.append(_bind(part, cap=cap, orphan=bool(closing)))
    return "".join(out)

def split_h2(doc):
    """Cada frase de un título h2 en su propia línea, para que no se corte a mitad de idea."""
    def fix(m):
        inner = m.group(2)
        if "<" in inner: return m.group(0)
        parts = re.split(r"(?<=[.?!])\s+(?=[¿A-ZÁÉÍÓÚÑ])", inner)
        if len(parts) < 2: return m.group(0)
        return m.group(1) + "".join(f'<span class="s">{x}</span>' for x in parts) + "</h2>"
    return re.sub(r"(<h2[^>]*>)(.*?)</h2>", fix, doc, flags=re.S)

BUNDLE = {}
def write(key, content):
    content = tidy_breaks(split_h2(content))
    if PREVIEW:
        BUNDLE[key] = content
        return
    p = out / PAGES[key] / "index.html"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(content)

for old in ["aviso-legal.html", "privacidad.html"]:
    (out / old).unlink(missing_ok=True)
write("inicio", page_inicio())
for c in CATEGORIAS:
    write(c["slug"], page_cat(c))
write("metodo", page_metodo())
write("contacto", page_contacto())
write("aviso-legal", page_legal("aviso-legal", "aviso-legal.src.html", "Aviso legal · Nearscale", "Aviso legal"))
write("privacidad", page_legal("privacidad", "privacidad.src.html", "Política de privacidad · Nearscale", "Privacidad"))

if PREVIEW:
    import shutil
    for k in PAGES:
        if PAGES[k]:
            shutil.rmtree(out / PAGES[k], ignore_errors=True)
    def body_of(doc):
        b = doc.split("<body>\n", 1)[1]
        return b.split(SCRIPT, 1)[0]
    def title_of(doc):
        return re.search(r"<title>(.*?)</title>", doc).group(1)
    init = SCRIPT.split("<script>", 1)[1].split("</script>", 1)[0]
    tpls = "".join(f'<template data-p="/{PAGES[k]}" data-title="{title_of(d)}">{body_of(d)}</template>\n' for k, d in BUNDLE.items())
    router = """<script id="ns-init" type="text/plain">""" + init + """</script>
<script>
(function(){
  var H=document.documentElement,app=document.getElementById('app'),T={};
  [].forEach.call(document.querySelectorAll('template[data-p]'),function(t){T[t.dataset.p]=t});
  var INIT=document.getElementById('ns-init').textContent,cur=null;
  function go(){
    var h=location.hash||'#/';
    if(h.indexOf('#/')!==0){if(cur)return;h='#/';} // ancla dentro de la misma página (o #intro al abrir)
    var parts=h.slice(1).split('~'),t=T[parts[0]]||T['/'];
    if(t!==cur){cur=t;app.innerHTML='';app.appendChild(t.content.cloneNode(true));document.title=t.dataset.title;
      if(!document.getElementById('loader'))H.classList.remove('is-loading');
      (new Function(INIT))();}
    H.classList.remove('menu-open');
    var el=parts[1]&&document.getElementById(parts[1]);
    if(el)el.scrollIntoView();else scrollTo(0,0);
  }
  addEventListener('hashchange',go);go();
})();
</script>
</body>
</html>
"""
    doc = BUNDLE["inicio"].split("<body>\n", 1)[0] + '<body>\n<div id="app"></div>\n' + tpls + router
    (out / "index.html").write_text(doc)
    print("ok preview (un solo archivo)", len(doc))
    sys.exit(0)

# 404
p404 = head("inicio", "Página no encontrada · Nearscale", "Esta página no existe.").replace('<link rel="canonical" href="https://nearscale.es/">\n', '')
p404 = p404.replace('href="img/', 'href="/img/').replace('href="fonts/', 'href="/fonts/').replace('href="css/', 'href="/css/')
p404 += f'''{nav("inicio")}<main id="main"><section class="hero hero-cat"><div class="wrap"><h1 class="label">Error 404</h1>{display(["Esta página", "no existe."])}<p class="lead">Puede que el enlace esté mal o que la página se haya movido.</p><div class="cta"><a class="btn btn-accent" href="/">Volver al inicio{ARROW}</a></div></div></section></main>{footer("inicio")}{SCRIPT}'''
(out / "404.html").write_text(p404)

# sitemap
urls = [k for k in PAGES if k not in ("aviso-legal", "privacidad")]
HOY = __import__("datetime").date.today().isoformat()
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{canon(k)}</loc><lastmod>{HOY}</lastmod></url>" for k in urls) + "</urlset>\n"
(out / "sitemap.xml").write_text(sm)

# cabeceras de seguridad de Netlify (los hashes permiten solo los scripts propios de la web)
import hashlib, base64
hashes = set()
for f in out.rglob("*.html"):
    for m in re.finditer(r"<script(?![^>]*ld\+json)[^>]*>(.*?)</script>", f.read_text(), re.S):
        hashes.add("'sha256-" + base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode() + "'")
csp = ("default-src 'self'; script-src 'self' " + " ".join(sorted(hashes)) + "; style-src 'self' 'unsafe-inline'; "
       "img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; "
       "form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests")
(out / "_headers").write_text(f"""/*
  Content-Security-Policy: {csp}
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
""")
print("ok", "preview" if PREVIEW else "netlify", sorted(str(p.relative_to(out)) for p in out.rglob("*.html")))

# Aviso de cookies + Google Analytics (3-12-2026): se aplica sobre lo generado.
# Añade js/cookies.js, css/cookies.css, la página /cookies/, el pie «Configurar cookies»,
# los textos de privacidad y los dominios de Google en la CSP. Hosting: github (GitHub Pages).
import subprocess
subprocess.run([sys.executable, str(pathlib.Path(__file__).parent / "cookies" / "aplicar_cookies.py"),
                str(out), str(pathlib.Path(__file__).parent / "cookies"), "github"], check=True)
