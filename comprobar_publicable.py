#!/usr/bin/env python3
"""Comprueba que una carpeta solo contiene archivos publicables antes de subirla.

Uso:  python3 comprobar_publicable.py <carpeta>
Sale con código 0 si todo está bien y 1 si hay algo que no debe publicarse.
Solo usa la biblioteca estándar de Python (funciona en el Mac, en GitHub y en Netlify).

Regla de Nearscale (27-11-2026): nada interno ni de un cliente puede quedar en una
ruta publicable. Este guardián es la última barrera, no la única: la carpeta que se
publica debe contener SOLO la web desde el principio.
"""
import os
import re
import sys

# Extensiones que una web estática necesita. Todo lo demás se rechaza.
PERMITIDAS = {
    ".html", ".css", ".js", ".mjs", ".svg", ".png", ".jpg", ".jpeg", ".webp",
    ".avif", ".gif", ".ico", ".woff", ".woff2", ".xml", ".webmanifest", ".mp4",
    ".webm", ".pdf",
}
# Archivos sin extensión (o de texto) que sí son de web.
NOMBRES_PERMITIDOS = {"_headers", "_redirects", "robots.txt", "OFL-schibsted-grotesk.txt",
                      "humans.txt", "security.txt", "ads.txt", "llms.txt"}
# Nombres o carpetas que delatan contenido interno, aunque tengan extensión permitida.
PROHIBIDOS = re.compile(
    r"(^|/)(\.git|\.github|\.netlify|\.claude|node_modules|_archivo|_build|_repo-agencia|"
    r"clients|candidatos|gastos|gestor|selector|sistema|centro-de-control|capturas|fuente|"
    r"ESTADO|CLAUDE|bitacora|registro|archivos|estudio|proceso|primer-contacto|"
    r"oportunidades|semilla|precios-mercado|(?<=/)servicios|ideas)(\.|/|$)",
    re.IGNORECASE,
)
# Textos que nunca deben aparecer en una página publicada.
MARCAS_INTERNAS = [
    (re.compile(r"AIza[0-9A-Za-z_\-]{30,}"), "posible clave de API de Google"),
    (re.compile(r"(?i)\b(api[_-]?key|secret|token|contraseñ?a|password)\s*[:=]\s*['\"][^'\"]{6,}"), "posible credencial"),
    (re.compile(r"(?i)\b(?:uso|documento|borrador) interno\b|\bno publicar\b"), "texto marcado como interno"),
    (re.compile(r"\bINTERNO\b"), "texto marcado como INTERNO"),
    (re.compile(r"(?i)\bcoste (real|de compra)\b|aliexpress"), "coste interno"),
    (re.compile(r"(?i)\bhip[oó]tesis\b.*\bobservado\b|\bobservado / hip[oó]tesis\b"), "notas de estudio interno"),
]
MAX_BYTES = 15 * 1024 * 1024


def comprobar(raiz):
    raiz = os.path.abspath(raiz)
    problemas = []
    if not os.path.isdir(raiz):
        return [f"no existe la carpeta {raiz}"]
    # La carpeta raíz no puede ser un repositorio ni la carpeta de trabajo de la agencia.
    for señal in ("CLAUDE.md", "ESTADO.md", ".git", "clients", "gastos"):
        if os.path.exists(os.path.join(raiz, señal)):
            problemas.append(f"la carpeta parece de trabajo interno (contiene {señal}); se publica solo la carpeta de la web")
    n = 0
    for dirpath, dirnames, filenames in os.walk(raiz):
        for nombre in filenames + [d + "/" for d in dirnames]:
            ruta = os.path.relpath(os.path.join(dirpath, nombre), raiz).replace(os.sep, "/")
            if PROHIBIDOS.search(ruta):
                problemas.append(f"{ruta}: nombre de archivo o carpeta interno")
        for nombre in filenames:
            n += 1
            completa = os.path.join(dirpath, nombre)
            ruta = os.path.relpath(completa, raiz).replace(os.sep, "/")
            ext = os.path.splitext(nombre)[1].lower()
            if nombre.startswith(".") or (nombre not in NOMBRES_PERMITIDOS and ext not in PERMITIDAS):
                problemas.append(f"{ruta}: tipo de archivo no permitido en una web ({ext or 'sin extensión'})")
                continue
            if os.path.islink(completa):
                problemas.append(f"{ruta}: enlace simbólico (puede apuntar fuera de la web)")
                continue
            if os.path.getsize(completa) > MAX_BYTES:
                problemas.append(f"{ruta}: pesa más de 15 MB")
            if ext in {".html", ".css", ".js", ".mjs", ".svg", ".xml", ".webmanifest"} or nombre in NOMBRES_PERMITIDOS:
                with open(completa, encoding="utf-8", errors="ignore") as f:
                    texto = f.read()
                for patron, motivo in MARCAS_INTERNAS:
                    if patron.search(texto):
                        problemas.append(f"{ruta}: {motivo}")
    if n == 0:
        problemas.append("la carpeta está vacía")
    return problemas


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    problemas = comprobar(sys.argv[1])
    if problemas:
        print("NO SE PUEDE PUBLICAR. Revisa esto:")
        for p in problemas:
            print("  -", p)
        return 1
    print(f"OK: {os.path.abspath(sys.argv[1])} solo contiene archivos publicables.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
