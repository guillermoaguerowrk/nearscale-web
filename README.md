# nearscale-web

Web pública de Nearscale (https://nearscale.es).

- `sitio/`: lo único que se publica. Netlify sube esta carpeta desde `main`.
- `fuente/`: generador de la web (textos y plantillas). No se publica.
- `comprobar_publicable.py`: guardián. Netlify lo ejecuta antes de cada publicación y GitHub en cada cambio. Si encuentra algo que no es de web, no se publica.

Regla: aquí no entra nada interno de la agencia ni de clientes (estado, gastos, estudios, datos). Eso vive en el repositorio `agencia`, que no está conectado a ningún sitio de Netlify.

## Publicación (diciembre 2026)

- La web pasa de Netlify a **GitHub Pages** (gratis, sin créditos). El flujo `.github/workflows/pages.yml` publica `sitio/` al cambiar `main`, después de pasar el guardián.
- Mientras el dominio siga apuntando a Netlify, Netlify también publica desde `main`. Cuando el DNS de OVH apunte a GitHub Pages y se compruebe que la web carga, se desconecta Netlify.
- `_headers` solo lo entiende Netlify; en GitHub Pages no tiene efecto.

## Cookies y Google Analytics

- `fuente/cookies/`: aviso de cookies (Aceptar / Rechazar), página `/cookies/` y textos de privacidad. `build.py` lo aplica al final; también se puede aplicar a mano: `python3 fuente/cookies/aplicar_cookies.py sitio fuente/cookies github`.
- El ID de Google Analytics (G-CJRYD5DZ0X) va en `fuente/cookies/js/cookies.js` (y su copia en `sitio/js/cookies.js`). Mientras sea `G-XXXXXXXXXX`, el aviso no aparece y no se carga nada.
- Google solo se carga si la persona pulsa «Aceptar» (LSSI art. 22.2).
