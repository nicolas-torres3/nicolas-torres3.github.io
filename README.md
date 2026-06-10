# Portafolio · Nicolás Torres

Portafolio personal con estética terminal/morada (inspirado en tamalsen.dev),
en español. Sitio **100% estático**: no necesita servidor, Node ni build. Se
abre y se despliega tal cual.

## Archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | Todo el contenido (hero, expertise, proyectos, experiencia, stack, contacto). |
| `styles.css` | Colores, tipografías, animaciones y responsive. Edita los colores en `:root`. |
| `script.js` | Nav móvil, efecto typing, filtro de proyectos, acordeón y animaciones. |
| `assets/` | Favicon y `og-image.png` (imagen para compartir en redes). |
| `img/` | Capturas de tus proyectos (vacío por ahora). |

## Ver en local

Abre `index.html` con doble clic, o con Live Server en VS Code para recarga
automática.

## Cómo agregar un proyecto real

1. Guarda la captura en `img/` (ej. `img/mi-proyecto.jpg`).
2. En `index.html`, dentro de `<div class="grid" id="projectGrid">`, reemplaza
   una tarjeta "Próximamente" por:

   ```html
   <article class="project reveal" data-cat="web">
     <a href="https://enlace-a-tu-proyecto.com" target="_blank" rel="noopener">
       <div class="project__media" style="background:none">
         <img src="img/mi-proyecto.jpg" alt="Mi Proyecto" style="width:100%;height:100%;object-fit:cover" />
       </div>
       <div class="project__body">
         <h3 class="project__title">Nombre del Proyecto</h3>
         <span class="project__cat">Desarrollo Web</span>
       </div>
     </a>
   </article>
   ```

   `data-cat` puede ser `web` o `data` (debe coincidir con los botones de filtro).

## Contacto / formulario

El formulario usa **FormSubmit** y envía a `nicolasnyt22@gmail.com`.
La **primera vez** que alguien lo envíe, FormSubmit te mandará un correo de
confirmación: haz clic en el enlace para activarlo. Después, los mensajes llegan
directo a tu bandeja. Para cambiar el correo, edita el `action` del `<form>`.

## Personalizar colores

Edita las variables en la parte superior de `styles.css`:

```css
:root {
  --accent:   #8b5cff;   /* morado principal */
  --accent-2: #b794ff;   /* morado claro */
  --bg:       #0d0d12;   /* fondo */
}
```

## Imagen para compartir (Open Graph)

Pon una imagen `1200×630px` en `assets/og-image.png`. Es la que se ve al
compartir el link en WhatsApp / LinkedIn.

## Subir a internet (gratis)

**Opción rápida — Netlify Drop:**
1. Entra a https://app.netlify.com/drop
2. Arrastra la carpeta `portafolio/` completa.
3. Listo: tienes una URL pública en segundos. Luego puedes conectar tu dominio.

**Opción Vercel (CLI):**
```bash
npx vercel
```
(desde dentro de la carpeta `portafolio/`).

Tras desplegar: descomenta el snippet de analytics en el `<head>` del
`index.html` si quieres medir visitas (Plausible / Google Analytics).
