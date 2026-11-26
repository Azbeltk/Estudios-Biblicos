/* Catálogo de cursos agrupados por tema.
   Cada curso tiene su archivo en data/ (cargado en index.html) que se registra en window.CURSOS. */
window.CATALOGO = [
  { tema: "Primeros pasos", icono: "🌱", desc: "Para comenzar a conocer la Biblia y a Jesús.",
    cursos: [
      { id: "la-fe-de-jesus", titulo: "La Fe de Jesús", imagen: "img/curso-fe-de-jesus.jpg",
        desc: "Veinte estudios para descubrir lo que la Biblia enseña sobre Dios, la salvación y la vida cristiana." },
      { id: "yo-creo", titulo: "Yo Creo", imagen: "img/yo-creo/curso.jpg", publico: "Para niños",
        desc: "Guía de estudios de la Biblia para niños: 13 estudios con preguntas, juegos y actividades para imprimir." }
    ] },
  { tema: "Profecía", icono: "🔮", desc: "Las profecías de la Biblia y su mensaje para hoy.",
    cursos: [
      { id: "apocalipsis", titulo: "Apocalipsis", imagen: "img/apocalipsis/curso.jpg",
        desc: "Apocalipsis: Revelaciones de esperanza. 21 lecciones con Jesús al centro del último libro de la Biblia." }
    ] },
  { tema: "Familia", icono: "👨‍👩‍👧", desc: "Principios bíblicos para el hogar y las relaciones.",
    cursos: [
      { id: "adoracion-en-familia", titulo: "Adoración en Familia", imagen: "img/adoracion/foto.jpg",
        desc: "12 estudios sobre mayordomía y bendición en el hogar, basados en «Bendiciones sin medida» de Elena G. de White." },
      { id: "emociones", titulo: "Emociones", imagen: "img/emociones/cover02.jpg",
        desc: "Descubrimientos orientadores sobre las emociones humanas: soledad, enojo, angustia, ansiedad y paz." }
    ] },
  { tema: "Esperanza", icono: "❤️", desc: "Las promesas de Dios para cada día.",
    cursos: [
      { id: "vive-conociendo-a-jesus", titulo: "Vive conociendo a Jesús", imagen: "img/vive/curso.jpg", publico: "Para jóvenes",
        desc: "Estudio bíblico juvenil de 14 lecciones, con juegos y desafíos para descubrir a Jesús." },
      { id: "la-gran-esperanza", titulo: "La Gran Esperanza", imagen: "img/lge/logo.jpg",
        desc: "Lea el libro «La gran esperanza» capítulo a capítulo y reflexione con la guía de estudio de 11 capítulos." }
    ] }
];
