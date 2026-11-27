# nearscale-web

Web pública de Nearscale (https://nearscale.es).

- `sitio/`: lo único que se publica. Netlify sube esta carpeta desde `main`.
- `fuente/`: generador de la web (textos y plantillas). No se publica.
- `comprobar_publicable.py`: guardián. Netlify lo ejecuta antes de cada publicación y GitHub en cada cambio. Si encuentra algo que no es de web, no se publica.

Regla: aquí no entra nada interno de la agencia ni de clientes (estado, gastos, estudios, datos). Eso vive en el repositorio `agencia`, que no está conectado a ningún sitio de Netlify.
