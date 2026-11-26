# Estudiemos la Biblia

Sitio de estudios bíblicos por temas (Primeros pasos, Profecía, Familia, Esperanza). Cada lección se responde en línea y las respuestas llegan a una Hoja de Google.

## Estructura

```
index.html            ← página principal
estilos.css / app.js  ← diseño y funcionamiento
config.js             ← CONFIGURACIÓN (endpoint, títulos, WhatsApp del instructor)
data/cursos.js        ← catálogo de cursos por tema
data/la-fe-de-jesus.js← las 20 lecciones de "La Fe de Jesús"
data/biblia.js        ← textos bíblicos citados (Reina-Valera 1909)
img/                  ← portadas, esquemas "Ampliando conceptos" y logo
apps-script/Code.gs   ← receptor de respuestas para Google Sheets
```

Agregue el logo de la iglesia en `img/logo-iasd.png` (el mismo del Cajero).

## 1. Publicar en GitHub Pages

Puede usar un repositorio nuevo o una carpeta del mismo repositorio del cajero (por ejemplo `estudios/`).
La dirección quedará como `https://SU-USUARIO.github.io/REPOSITORIO/estudios/`.

## 2. Recibir las respuestas (Google Sheets)

1. Cree una **Hoja de cálculo nueva** (separada de la del cajero) → *Extensiones → Apps Script*.
2. Pegue `apps-script/Code.gs`, guarde.
3. *Implementar → Nueva implementación → Aplicación web* · Ejecutar como **Yo** · Acceso **Cualquier persona**.
4. Copie la URL `…/exec` en `config.js` → `endpoint`.

Se crean 3 hojas:
- **Envíos**: una fila por lección enviada, con un resumen legible y una columna *estado* para el instructor.
- **Respuestas**: una fila por respuesta (filtrable por alumno, lección o pregunta).
- **Alumnos**: avance de cada alumno (lecciones enviadas).

Si cambia el código del script, vuelva a implementar con **Nueva versión**.

## 3. Cómo funciona para el alumno

- Elige el curso y la lección. Cada lección tiene 4 partes: **Portada → Estudio → Complemento → Enviar**.
- Cada cita bíblica muestra su texto (Reina-Valera 1909). En las preguntas el texto aparece abierto; en el resto se abre al tocar la cita.
- Las respuestas se guardan solas en el dispositivo; puede continuar otro día.
- La primera vez se le piden sus datos (nombre, celular, correo opcional) con autorización de uso de datos.
- Al enviar, si no hay internet, queda en cola y se envía automáticamente después.
- Botón **Descargar / imprimir PDF** con todas sus respuestas (reemplaza el “enviar PDF” de la versión impresa).

## 4. Agregar los otros cursos

Los cursos “Yo Creo”, “Apocalipsis”, “Adoración en Familia”, “Emociones”, “Vive Conociendo a Jesús” y “La Gran Esperanza” aparecen como *Próximamente*. Cuando tenga sus lecciones, se generan con el mismo formato que `data/la-fe-de-jesus.js`, se cargan en `index.html` y se marca `disponible: true` en `data/cursos.js`.

## Notas

- Versión bíblica: **Reina-Valera 1909** (dominio público), con ortografía actualizada (por ejemplo “á” → “a”). Se eligió porque la RV1960 tiene derechos de autor y no se puede publicar completa en un sitio.
- Las imágenes de “Ampliando conceptos” y las portadas provienen de los PDF originales de *La Fe de Jesús*.
