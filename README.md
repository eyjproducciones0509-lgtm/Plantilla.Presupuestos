# E&J Presupuestos

Sitio estático para crear presupuestos de eventos con exportación a PDF y envío por email.

## Cómo usar

1. Abre `index.html` en un servidor estático o publica el repositorio en GitHub Pages.
2. Completa los datos del cliente, del evento y los servicios.
3. Presiona `Generar PDF` para descargar el presupuesto como PDF.
4. Presiona `Enviar por email` para enviar el PDF al correo ingresado.

## Configurar EmailJS

Actualiza `data/config.json` con tus credenciales de EmailJS:

```json
{
  "emailServiceId": "service_xxx",
  "emailTemplateId": "template_xxx",
  "emailUserId": "user_xxx"
}
```

En EmailJS, crea una plantilla que acepte `to_email` y `pdf_attachment`.

## Estructura de archivos

- `index.html`: interfaz principal.
- `css/style.css`: diseño principal.
- `css/responsive.css`: ajustes para móviles.
- `css/print.css`: estilo para impresión/PDF.
- `js/`: lógica de formulario, PDF, email y almacenamiento.
- `data/config.json`: configuración de EmailJS.

## Notas

- Para que la carga de `data/config.json` funcione correctamente, abre el sitio desde un servidor o GitHub Pages en lugar de `file://`.
- Si no configuras EmailJS, el campo de correo seguirá válido pero el envío mostrará un mensaje de configuración.
