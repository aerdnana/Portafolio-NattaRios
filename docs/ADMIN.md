# Administrador del portafolio

El sitio se edita desde **https://renattarios.com/admin/** (panel Decap CMS). Cada cambio que se guarda ahí se
publica solo en 1–2 minutos: el panel guarda en GitHub y GitHub Actions vuelve a construir el sitio.

## Uso diario 

1. Entra a `/admin/` e inicia sesión con GitHub.
2. **Proyectos**: crea, edita, ordena u oculta proyectos. Cada uno tiene título, categoría, descripción,
   créditos, portada y una galería de fotos, videos (.mp4) o videos de YouTube.
   - Para ocultar un proyecto sin borrarlo, desmarca **Publicado**.
   - El **Orden** define su posición en la lista de su categoría (1 = primero).
3. **Páginas**: carrusel de la página de inicio y texto/contacto de «Info».
4. Pulsa **Publicar → Publicar ahora**. Espera 1–2 minutos y recarga el sitio.

Consejos:
- Las fotos subidas en jpg/png se convierten a **webp** (máx. 2400 px de ancho) al publicar. Súbelas en tamaño normal.
- Los videos .mp4 pesados no son buena idea dentro del repositorio: para videos de más de ~25 MB usa **Video de YouTube**.
- No cambies «Dirección web (avanzado)» de un proyecto existente: cambiaría su enlace.

## Configuración inicial (una sola vez)

### 1. Activar la publicación con GitHub Actions
En GitHub: repositorio → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
El dominio personalizado (`CNAME`) se mantiene.

### 2. Permitir el inicio de sesión con GitHub
Como el sitio vive en GitHub Pages, el panel necesita un pequeño servicio que complete el inicio de sesión
(OAuth). Hay que hacerlo una vez:

1. En GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**. Anota el *Client ID* y genera un *Client Secret*.
2. Despliega un proxy OAuth para Decap en Cloudflare Workers (gratis), por ejemplo
   [sterlingwes/decap-proxy](https://github.com/sterlingwes/decap-proxy) o
   [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth). Sigue el README del que elijas:
   usa el Client ID/Secret anteriores y pon como *Authorization callback URL* la que indique ese README
   (normalmente `https://<tu-worker>.workers.dev/callback`).
3. En `admin/config.yml`, reemplaza `base_url: https://REEMPLAZAR.workers.dev` por la URL de tu Worker
   (solo dominio, sin ruta). Si el proxy lo indica, agrega `auth_endpoint: auth` debajo.
4. Guarda y sube el cambio (commit a `main`).

> Las personas que editen deben tener acceso de escritura al repositorio en GitHub
> (Settings → Collaborators).

### Probar el panel en tu computadora (opcional)
```powershell
npm install
npm run dev            # sitio en http://localhost:8080
npx decap-server       # en otra terminal; permite editar en /admin/ sin GitHub
```
Entra a http://localhost:8080/admin/. Los cambios se guardan en tus archivos locales (sin publicar).

## Cómo está armado

| Qué | Dónde |
| --- | --- |
| Proyectos (un archivo por proyecto) | `src/content/proyectos/*.md` |
| Inicio / Info | `src/_data/inicio.json`, `src/_data/info.json` |
| Categorías (títulos, imagen del menú, SEO) | `src/_data/categorias.json` |
| Plantillas HTML | `src/_includes/layouts/`, `src/*.njk` |
| CSS / JS / fotos / videos | `assets/` (se copia tal cual) |
| Configuración del panel | `admin/config.yml` |
| Publicación automática | `.github/workflows/deploy.yml` |

`sitemap.xml` y `robots.txt` se generan solos. Para ver el sitio completo en local: `npm run build` y revisa `_site/`.

Para agregar una **categoría nueva** hay que editar `src/_data/categorias.json` y la lista de opciones de
`categoria` en `admin/config.yml`.
