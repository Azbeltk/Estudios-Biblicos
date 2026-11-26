/* Catálogo de cursos agrupados por tema.
   Para publicar un curso nuevo: agregue su archivo en data/ (igual que la-fe-de-jesus.js),
   cárguelo en index.html y cambie "disponible" a true. */
window.CATALOGO = [
  { tema: "Primeros pasos", icono: "🌱", desc: "Para comenzar a conocer la Biblia y a Jesús.",
    cursos: [
      { id: "la-fe-de-jesus", titulo: "La Fe de Jesús", lecciones: 20, disponible: true, imagen: "img/curso-fe-de-jesus.jpg",
        desc: "Veinte estudios para descubrir lo que la Biblia enseña sobre Dios, la salvación y la vida cristiana." },
      { id: "yo-creo", titulo: "Yo Creo", disponible: false, desc: "Las creencias fundamentales explicadas con sencillez." }
    ] },
  { tema: "Profecía", icono: "🔮", desc: "Las profecías de la Biblia y su mensaje para hoy.",
    cursos: [
      { id: "apocalipsis", titulo: "Apocalipsis", disponible: false, desc: "Un recorrido por el último libro de la Biblia, con Jesús al centro." }
    ] },
  { tema: "Familia", icono: "👨‍👩‍👧", desc: "Principios bíblicos para el hogar y las relaciones.",
    cursos: [
      { id: "adoracion-en-familia", titulo: "Adoración en Familia", disponible: false, desc: "Ideas para adorar a Dios juntos en casa." },
      { id: "emociones", titulo: "Emociones", disponible: false, desc: "Cómo cuidar el corazón con la ayuda de Dios." }
    ] },
  { tema: "Esperanza", icono: "❤️", desc: "Las promesas de Dios para cada día.",
    cursos: [
      { id: "vive-conociendo-a-jesus", titulo: "Vive Conociendo a Jesús", disponible: false, desc: "Conocer a Jesús cambia la vida." },
      { id: "la-gran-esperanza", titulo: "La Gran Esperanza", disponible: false, desc: "El conflicto entre el bien y el mal y su final feliz." }
    ] }
];
window.CURSOS = { "la-fe-de-jesus": window.CURSO_LA_FE_DE_JESUS };
