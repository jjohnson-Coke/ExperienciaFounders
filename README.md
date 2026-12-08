# Founders Tec360 · La experiencia de los primeros aprendedores

Presentación web ejecutiva de 8 slides. Vite + TypeScript + GSAP.

## Uso

```bash
npm install
npm run dev      # servidor local con recarga
npm run build    # revisa tipos y ortografía, y genera dist/
npm run preview  # sirve dist/ en http://localhost:4173
```

`dist/` usa rutas relativas: se puede publicar en cualquier hosting estático o subcarpeta.

## Controles

- Avanzar: flecha derecha, barra espaciadora, PageDown, clic o swipe a la izquierda.
- Regresar: flecha izquierda, PageUp, clic en el cuarto izquierdo o swipe a la derecha.
- Pantalla completa: botón superior derecho o tecla F.
- Saltar: puntos de navegación o la URL `#/3`.

## Estructura

- `src/content.ts`: todo el texto, íconos y fotos de la presentación.
- `src/slides.ts`: diseño de cada tipo de slide.
- `src/anim.ts`: lenguaje de animación (GSAP con CustomEase).
- `src/main.ts`: escenario 1920×1080, navegación y controles.
- `src/style.css`: sistema visual Tec360.
- `public/img/`: fotos del kit ya tratadas (sin logos ajenos a Tec360).
- `scripts/limpiar-fotos.py`: retoque usado para quitar logos y aplicar la marca Tec360.

## Despliegue en Cloudflare

El proyecto ya trae `wrangler.jsonc` (Workers con assets estáticos), `.node-version` (Node 22) y `public/_headers` (caché y cabeceras de seguridad).

Desde el panel de Cloudflare: **Workers & Pages → Create → Import a repository**, elige este repositorio y usa:

| Campo | Valor |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |

Si prefieres un proyecto de **Pages**: build command `npm run build` y carpeta de salida `dist`.

Desde la terminal, con una cuenta de Cloudflare:

```bash
npx wrangler login
npm run deploy
```

Para probar localmente con el mismo motor de Cloudflare: `npm run cf:dev`.
