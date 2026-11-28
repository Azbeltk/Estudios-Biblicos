# Estudiemos la Biblia

Sitio de estudios bíblicos por temas. Cada lección se responde en línea y las respuestas llegan a una Hoja de Google.

| Tema | Curso | Lecciones |
|---|---|---|
| Primeros pasos | La Fe de Jesús | 20 |
| Primeros pasos | Está Escrito | 24 |
| Primeros pasos | Jesús, Restaurador de la Vida | 20 |
| Profecía | Apocalipsis: Revelaciones de esperanza | 21 + recursos adicionales |
| Profecía | Profecías de Daniel | 16 (con cuestionario) |
| Profecía | El Gran Conflicto | 18 |
| Familia | Adoración en Familia (traducido del portugués) | 12 |
| Familia | Emociones | 5 |
| Familia | Tenga un Hogar Feliz | 10 |
| Familia | Camino al Hogar | 5 |
| Familia | Hogar y Familia | 14 |
| Esperanza | La Gran Esperanza (guía + libro en PDF) | 11 |
| Niños y adolescentes | Yo Creo | 13 + hojas de actividades |
| Niños y adolescentes | Amigos del corazón | 14 |
| Niños y adolescentes | Descubriendo a Jesús | 20 |
| Niños y adolescentes | Exploradores de la verdad: Apocalipsis | 13 |
| Niños y adolescentes | Vive conociendo a Jesús (jóvenes) | 14 + juegos para imprimir |
| Crecimiento y misión | En Paz con Dios | 8 |
| Crecimiento y misión | Vale la pena regresar | 6 |

## Estructura

```
index.html            ← página principal
estilos.css / app.js  ← diseño y funcionamiento
config.js             ← CONFIGURACIÓN (endpoint, títulos, WhatsApp del instructor)
data/cursos.js        ← catálogo de cursos por tema
data/<curso>.js       ← las lecciones de cada curso
data/biblia.js        ← textos bíblicos citados en todos los cursos (Reina-Valera 1909)
img/                  ← portadas, esquemas, hojas de actividades y logo
libros/               ← libro "La gran esperanza" (PDF que se abre por capítulo)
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

## 4. Notas sobre los cursos

- **Adoración en Familia:** la guía original está en portugués; se tradujo al español. Las citas de Elena G. de White son traducción propia (no la edición oficial en español) y las páginas indicadas corresponden al libro *Bênçãos sem medida*.
- **La Gran Esperanza:** cada lección tiene un botón para leer el capítulo en `libros/la-gran-esperanza.pdf`, y las menciones de páginas abren el libro en esa página.
- **Yo Creo / Vive conociendo a Jesús:** sopas de letras, crucigramas y dibujos están como hojas para abrir o imprimir (paso “Actividades”).
- **Apocalipsis:** cada pregunta tiene su comentario en “Ver comentario”; los cuadros del final del libro están en “Recursos adicionales” en la página del curso.
- Se corrigieron algunas citas con errores en los originales (por ejemplo Lucas 33:19 → Lucas 22:19, “Deu 6:18” → Deuteronomio 8:18, y capítulos de Apocalipsis mal escritos).
- **Cursos convertidos desde folletos** (Restaurador de la Vida, Daniel, Gran Conflicto, Hogar Feliz, Camino al Hogar, Hogar y Familia, Amigos del corazón, Descubriendo a Jesús, Exploradores, En Paz con Dios, Vale la pena regresar): el texto se extrajo de los PDF (con OCR en los folletos escaneados) y se convirtió en lecciones interactivas: preguntas con su cita bíblica, alternativas, verdadero/falso, espacios para completar, preguntas de reflexión y decisiones. Cada lección tiene además el paso **Páginas** con el folleto original (dibujos, cuadros, sopas de letras y juegos para imprimir). En los folletos escaneados o con diseño en varias columnas puede haber algún párrafo en otro orden o una palabra mal leída: la página original siempre está disponible para comparar.
- **Profecías de Daniel:** al final de cada lección está su cuestionario de alternativas.
- **Jesús, Restaurador de la Vida:** se incluyen los 20 estudios; la sección «Creciendo en Cristo» del final no se incluyó.
- **Está Escrito:** cada pregunta muestra el versículo de respuesta (RV 1909); incluye conclusión, «Mi decisión personal» y el estudio adicional.
- Para agregar un curso nuevo: cree `data/<curso>.js` con el mismo formato, cárguelo en `index.html` y agréguelo a `data/cursos.js`.

## Notas

- Versión bíblica: **Reina-Valera 1909** (dominio público), con ortografía actualizada (por ejemplo “á” → “a”). Se eligió porque la RV1960 tiene derechos de autor y no se puede publicar completa en un sitio.
- Las imágenes de “Ampliando conceptos” y las portadas (carpeta `img/la-fe-de-jesus/`) provienen de los PDF originales de *La Fe de Jesús*.
