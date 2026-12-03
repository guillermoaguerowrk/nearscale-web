#!/usr/bin/env python3
"""Añade el aviso de cookies + Google Analytics a la web de Nearscale (carpeta sitio/).
Uso: python3 aplicar_cookies.py <carpeta_sitio> <componentes> [netlify|github]
Es idempotente: si ya se aplicó, no duplica nada."""
import pathlib, re, shutil, sys

sitio = pathlib.Path(sys.argv[1])
comp = pathlib.Path(sys.argv[2])
hosting = sys.argv[3] if len(sys.argv) > 3 else "netlify"
FECHA = "3 de diciembre de 2026"

def flex(s):
    """Patrón que acepta espacio normal o duro (la web usa espacios duros tipográficos)."""
    return "[ \u00a0]".join(re.escape(w) for w in s.split(" "))

def rep(texto, viejo, nuevo, nombre):
    n, k = re.subn(flex(viejo), lambda m: nuevo, texto, count=1)
    if k == 0 and nuevo.split(" ")[0] not in texto:
        print(f"AVISO: no encontré el texto de «{nombre}»; revísalo a mano")
    return n

(sitio / "js").mkdir(exist_ok=True)
(sitio / "css").mkdir(exist_ok=True)
shutil.copy(comp / "js/cookies.js", sitio / "js/cookies.js")
shutil.copy(comp / "css/cookies.css", sitio / "css/cookies.css")

PIE_VIEJO = re.compile(r"<li><span>Web[ \u00a0]sin[ \u00a0]cookies</span></li>")
PIE_NUEVO = ('<li><a href="/cookies/">Cookies</a></li>'
             '<li><button type="button" class="ck-link" data-cookies>Configurar cookies</button></li>')

def parchear(html: str) -> str:
    if "/css/cookies.css" not in html:
        html = re.sub(r'(<link rel="stylesheet" href="[^"]*estilo\.css">)',
                      r'\1\n<link rel="stylesheet" href="/css/cookies.css">', html, count=1)
    if "/js/cookies.js" not in html:
        html = html.replace("</body>", '<script src="/js/cookies.js" defer></script>\n</body>', 1)
    html = PIE_VIEJO.sub(PIE_NUEVO, html)
    return html

# --- Página nueva: política de cookies (a partir de la plantilla de privacidad) ---
priv = (sitio / "privacidad/index.html").read_text(encoding="utf-8")
COOKIES_MAIN = f'''<main id="main" class="legal"><div class="wrap">
<nav class="crumbs" aria-label="Migas de pan"><a href="/">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Cookies</span></nav>
<h1>Política de cookies</h1>
<p class="updated">Última actualización: {FECHA}</p>

<h2>Qué son</h2>
<p>Las cookies son pequeños archivos que una web guarda en tu navegador. Algunas son necesarias para que la web funcione; otras sirven, por ejemplo, para medir las visitas. Las segundas solo pueden usarse si tú lo aceptas.</p>

<h2>Qué usamos en esta web</h2>
<p>Solo usamos <strong>Google Analytics</strong>, y únicamente si pulsas «Aceptar» en el aviso. Nos dice cuántas personas visitan la web, qué páginas leen y desde dónde llegan, de forma agregada. No lo usamos para publicidad ni para identificarte, y tenemos desactivadas las señales de Google para anuncios.</p>
<p>Si pulsas «Rechazar», o no eliges nada, no se carga ningún código de Google ni se instala ninguna cookie de analítica. La web funciona exactamente igual.</p>

<div class="tabla"><table>
<thead><tr><th>Nombre</th><th>De quién</th><th>Para qué</th><th>Duración</th></tr></thead>
<tbody>
<tr><td>_ga</td><td>Google (analítica)</td><td>Distinguir visitas de forma anónima para contarlas.</td><td>2 años</td></tr>
<tr><td>_ga_&lt;ID&gt;</td><td>Google (analítica)</td><td>Mantener el estado de la visita.</td><td>2 años</td></tr>
</tbody>
</table></div>
<p>Además, guardamos en tu navegador tu elección sobre las cookies (dato «ns-cookies», 12 meses) para no preguntarte en cada página. Es necesario para respetar lo que decidas y no se envía a nadie.</p>

<h2>Quién es Google y adónde van los datos</h2>
<p>Google Analytics lo presta Google Ireland Limited. Google puede tratar los datos en Estados Unidos; Google LLC está adherida al Marco de Privacidad de Datos UE-EE. UU., que la Comisión Europea reconoce como garantía adecuada. Más información en la <a href="https://policies.google.com/privacy?hl=es" rel="noopener">política de privacidad de Google</a>.</p>

<h2>Cómo cambiar de opinión</h2>
<p>Puedes aceptar o retirar tu permiso en cualquier momento con este botón (también está en el pie de todas las páginas). Si lo retiras, borramos las cookies de analítica de este dominio.</p>
<p><button type="button" class="btn btn-ghost ck-link-btn" data-cookies>Configurar cookies</button></p>
<p>También puedes borrar o bloquear las cookies desde tu navegador: <a href="https://support.google.com/chrome/answer/95647?hl=es" rel="noopener">Chrome</a>, <a href="https://support.apple.com/es-es/guide/safari/sfri11471/mac" rel="noopener">Safari</a>, <a href="https://support.mozilla.org/es/kb/Borrar%20cookies" rel="noopener">Firefox</a>, <a href="https://support.microsoft.com/es-es/microsoft-edge/eliminar-las-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" rel="noopener">Edge</a>.</p>

<h2>Responsable</h2>
<p>Guillermo Agüero Gómez (Nearscale). Para cualquier duda, <a href="mailto:hola@nearscale.es">hola@nearscale.es</a>. Más detalles en la <a href="/privacidad/">política de privacidad</a>.</p>
</div></main>'''

ck = priv
ck = ck.replace("Política de privacidad · Nearscale", "Política de cookies · Nearscale")
ck = ck.replace('content="Privacidad de Nearscale."', 'content="Política de cookies de Nearscale."')
ck = ck.replace("https://nearscale.es/privacidad/", "https://nearscale.es/cookies/")
ck = ck.replace('"name": "Privacidad"', '"name": "Cookies"')
ck = re.sub(r'<main id="main" class="legal">.*?</main>', lambda m: COOKIES_MAIN, ck, count=1, flags=re.S)
(sitio / "cookies").mkdir(exist_ok=True)
(sitio / "cookies/index.html").write_text(ck, encoding="utf-8")

# --- Política de privacidad: analítica, proveedores y cookies ---
alojamiento = {
    "netlify": "Netlify (alojamiento de la web, que registra datos técnicos de las visitas, como la dirección IP, por seguridad)",
    "github": "GitHub (alojamiento de la web, que registra datos técnicos de las visitas, como la dirección IP, por seguridad)",
}[hosting]
p = priv
p = re.sub(r'<p class="updated">Última actualización: [^<]*</p>',
           f'<p class="updated">Última actualización: {FECHA}</p>', p, count=1)
p = rep(p,
    "<p>Esta web no tiene formularios ni pide datos. Solo tratamos los datos que nos envías tú al escribirnos por correo o por WhatsApp: tu nombre, el nombre de tu empresa, tu forma de contacto y lo que nos cuentes.</p>",
    "<p>Esta web no tiene formularios ni pide datos. Tratamos los datos que nos envías tú al escribirnos por correo o por WhatsApp: tu nombre, el nombre de tu empresa, tu forma de contacto y lo que nos cuentes.</p>\n"
    "<p>Si aceptas las cookies de analítica, también se recogen datos de navegación (páginas vistas, tipo de dispositivo, ciudad aproximada y de dónde llegas) a través de Google Analytics. Si no las aceptas, no se recoge nada de esto.</p>", "qué datos")
p = rep(p,
    "<li>Si llegamos a un acuerdo, gestionar el servicio y cumplir las obligaciones fiscales y contables. Base: el contrato y la ley (art. 6.1.b y 6.1.c del RGPD).</li>",
    "<li>Si llegamos a un acuerdo, gestionar el servicio y cumplir las obligaciones fiscales y contables. Base: el contrato y la ley (art. 6.1.b y 6.1.c del RGPD).</li>\n"
    "  <li>Medir de forma agregada las visitas a la web para mejorarla, solo si aceptas las cookies de analítica. Base: tu consentimiento (art. 6.1.a del RGPD y art. 22.2 de la LSSI), que puedes retirar cuando quieras.</li>", "para qué")
m = re.search(flex("<p>Usamos proveedores que tratan datos por cuenta nuestra: OVHcloud (correo), ") + r"[^<]*?" + flex(" y WhatsApp (Meta), si eliges ese canal."), p)
if m:
    p = p[:m.start()] + f"<p>Usamos proveedores que tratan datos por cuenta nuestra: OVHcloud (correo), {alojamiento}, Google (analítica de la web, solo si la aceptas) y WhatsApp (Meta), si eliges ese canal." + p[m.end():]
p = rep(p,
    "<p>Esta web no usa cookies ni herramientas de analítica o publicidad. Las fuentes tipográficas se sirven desde nuestro propio dominio, sin conexiones a terceros.</p>",
    "<p>Solo usamos cookies de analítica (Google Analytics) si las aceptas en el aviso; rechazarlas es igual de fácil y la web funciona igual. No usamos cookies de publicidad. Las fuentes tipográficas se sirven desde nuestro propio dominio. Todos los detalles, y el botón para cambiar tu elección, en la <a href=\"/cookies/\">política de cookies</a>.</p>", "cookies")
(sitio / "privacidad/index.html").write_text(p, encoding="utf-8")

# --- Todas las páginas: hoja de estilo, script y pie ---
for f in sitio.rglob("*.html"):
    t = f.read_text(encoding="utf-8")
    n = parchear(t)
    if n != t:
        f.write_text(n, encoding="utf-8")

# --- Sitemap: añadir /cookies/ si están las páginas legales ---
sm = sitio / "sitemap.xml"
if sm.exists():
    s = sm.read_text(encoding="utf-8")
    if "/privacidad/" in s and "/cookies/" not in s:
        s = re.sub(r"(<url>(?:(?!</url>).)*?/privacidad/(?:(?!</url>).)*?</url>)",
                   lambda m: m.group(1) + "\n" + m.group(1).replace("/privacidad/", "/cookies/"), s, count=1, flags=re.S)
        sm.write_text(s, encoding="utf-8")

# --- Netlify: abrir la CSP solo a los dominios de Google Analytics ---
hd = sitio / "_headers"
if hd.exists():
    h = hd.read_text(encoding="utf-8")
    if "googletagmanager" not in h:
        g = "https://www.googletagmanager.com"
        ga = "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com"
        h = re.sub(r"(script-src 'self')", r"\1 " + g, h, count=1)
        h = h.replace("img-src 'self' data:", "img-src 'self' data: " + ga)
        h = h.replace("connect-src 'self'", "connect-src 'self' " + ga)
        hd.write_text(h, encoding="utf-8")

# Comprobaciones
errores = []
for f in sitio.rglob("*.html"):
    t = f.read_text(encoding="utf-8")
    if "/js/cookies.js" not in t: errores.append(f"{f}: sin cookies.js")
    if PIE_VIEJO.search(t): errores.append(f"{f}: sigue diciendo «Web sin cookies»")
if re.search(flex("Esta web no usa cookies"), p): errores.append("privacidad: texto de cookies sin cambiar")
if "Google (analítica" not in p: errores.append("privacidad: proveedores sin cambiar")
print("\n".join(errores) or "OK: aviso de cookies aplicado")
sys.exit(1 if errores else 0)
