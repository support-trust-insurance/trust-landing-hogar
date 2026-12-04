# Trust Insurance — Landing Seguro de Hogar (Google Ads)

Proyecto independiente del sitio web. HTML, CSS y JavaScript sin compilación.

## Ver en local

    python3 tools/serve.py

Abrir http://localhost:5190 (inglés: `?lang=en`).

## Estructura

- `public/index.html`: la landing.
- `public/gracias-hogar.html`: página de gracias; envía `generate_lead` al dataLayer una vez por sesión.
- `public/privacidad.html`, `public/terminos.html`: páginas legales.
- `public/css/styles.css` (base de marca) y `public/css/landing.css`.
- `public/js/icons.js`, `main.js` (idioma, aparición, carrusel) y `landing.js` (seguimiento y efectos).
- `wrangler.jsonc`: despliegue en Cloudflare Workers (`npx wrangler deploy`).

## Pendiente antes de la campaña

- En cada formulario de GoHighLevel, redirigir a `/gracias-hogar` (`?lang=en` en el de inglés).
- Google Tag Manager (`GTM-W4T87QDP`) ya está al inicio del `<head>` de todas las páginas; falta configurar las etiquetas dentro de GTM.
- Revisar la política de privacidad (hoy dice que no se usan herramientas de analítica).
- Confirmar que los testimonios sean reales y tengan permiso de uso.
