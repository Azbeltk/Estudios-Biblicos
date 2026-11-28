/* Catálogo de cursos agrupados por tema.
   Cada curso tiene su archivo en data/ (cargado en index.html) que se registra en window.CURSOS. */
window.CATALOGO = [
  { tema: "Primeros pasos", icono: "🌱", desc: "Para comenzar a conocer la Biblia y a Jesús.",
    cursos: [
      { id: "la-fe-de-jesus", titulo: "La Fe de Jesús", imagen: "img/la-fe-de-jesus/curso.jpg",
        desc: "Veinte estudios para descubrir lo que la Biblia enseña sobre Dios, la salvación y la vida cristiana." },
      { id: "esta-escrito", titulo: "Está Escrito", imagen: "img/esta-escrito/curso.jpg",
        desc: "24 lecciones: cada pregunta se responde con la Biblia, con conclusión, decisión personal y estudio adicional." },
      { id: "restaurador-de-la-vida", titulo: "Jesús, Restaurador de la Vida", imagen: "img/restaurador-de-la-vida/curso.jpg",
        desc: "20 estudios que muestran cómo Jesús restaura cada área de la vida: la Biblia, la oración, la salvación, el sábado y más." }
    ] },
  { tema: "Profecía", icono: "🔮", desc: "Las profecías de la Biblia y su mensaje para hoy.",
    cursos: [
      { id: "apocalipsis", titulo: "Apocalipsis", imagen: "img/apocalipsis/curso.jpg",
        desc: "Apocalipsis: Revelaciones de esperanza. 21 lecciones con Jesús al centro del último libro de la Biblia." },
      { id: "profecias-de-daniel", titulo: "Profecías de Daniel", imagen: "img/profecias-de-daniel/curso.jpg",
        desc: "16 lecciones sobre el libro de Daniel, cada una con su cuestionario: imperios, el santuario y el reino eterno de Cristo." },
      { id: "el-gran-conflicto", titulo: "El Gran Conflicto", imagen: "img/el-gran-conflicto/curso.jpg",
        desc: "18 lecciones sobre la lucha entre el bien y el mal, desde su origen hasta la victoria final de Cristo." }
    ] },
  { tema: "Familia", icono: "👨‍👩‍👧", desc: "Principios bíblicos para el hogar y las relaciones.",
    cursos: [
      { id: "adoracion-en-familia", titulo: "Adoración en Familia", imagen: "img/adoracion/foto.jpg",
        desc: "12 estudios sobre mayordomía y bendición en el hogar, basados en «Bendiciones sin medida» de Elena G. de White." },
      { id: "emociones", titulo: "Emociones", imagen: "img/emociones/cover02.jpg",
        desc: "Descubrimientos orientadores sobre las emociones humanas: soledad, enojo, angustia, ansiedad y paz." },
      { id: "hogar-feliz", titulo: "Tenga un Hogar Feliz", imagen: "img/hogar-feliz/curso.jpg",
        desc: "10 lecciones para formar y cuidar un hogar dichoso: matrimonio, hijos, salud y fe en familia." },
      { id: "camino-al-hogar", titulo: "Camino al Hogar", imagen: "img/camino-al-hogar/curso.jpg",
        desc: "Curso bíblico para la familia en 5 lecciones: la pareja ideal, la comunicación y cómo fortalecer el matrimonio." },
      { id: "hogar-y-familia", titulo: "Hogar y Familia", imagen: "img/hogar-y-familia/curso.jpg",
        desc: "14 lecciones prácticas: comunicación, conflictos, emociones, disciplina, finanzas y una alianza eterna." }
    ] },
  { tema: "Esperanza", icono: "❤️", desc: "Las promesas de Dios para cada día.",
    cursos: [
      { id: "la-gran-esperanza", titulo: "La Gran Esperanza", imagen: "img/lge/logo.jpg",
        desc: "Lea el libro «La gran esperanza» capítulo a capítulo y reflexione con la guía de estudio de 11 capítulos." }
    ] },
  { tema: "Niños y adolescentes", icono: "🧒", desc: "Estudios con juegos y desafíos para los más jóvenes.",
    cursos: [
      { id: "yo-creo", titulo: "Yo Creo", imagen: "img/yo-creo/curso.jpg", publico: "Para niños",
        desc: "Guía de estudios de la Biblia para niños: 13 estudios con preguntas, juegos y actividades para imprimir." },
      { id: "amigos-del-corazon", titulo: "Amigos del corazón", imagen: "img/amigos-del-corazon/curso.jpg", publico: "Para niños",
        desc: "14 lecciones para descubrir la amistad con Jesús, con actividades para completar y pintar." },
      { id: "descubriendo-a-jesus", titulo: "Descubriendo a Jesús", imagen: "img/descubriendo-a-jesus/curso.jpg", publico: "Para niños",
        desc: "Guía de 20 estudios de la Biblia para niños: la oración, la creación, la salvación, el bautismo y la tierra nueva." },
      { id: "exploradores-apocalipsis", titulo: "Exploradores de la verdad: Apocalipsis", imagen: "img/exploradores-apocalipsis/curso.jpg", publico: "Para niños y adolescentes",
        desc: "13 misiones para descifrar el Apocalipsis: su héroe, el villano, los mensajes y el cielo." },
      { id: "vive-conociendo-a-jesus", titulo: "Vive conociendo a Jesús", imagen: "img/vive/curso.jpg", publico: "Para jóvenes",
        desc: "Estudio bíblico juvenil de 14 lecciones, con juegos y desafíos para descubrir a Jesús." }
    ] },
  { tema: "Crecimiento y misión", icono: "🤝", desc: "Para crecer en la fe y volver a casa.",
    cursos: [
      { id: "en-paz-con-dios", titulo: "En Paz con Dios", imagen: "img/en-paz-con-dios/curso.jpg",
        desc: "8 estudios de Alejandro Bullón sobre la mayordomía cristiana: la recompensa de una vida fiel." },
      { id: "vale-la-pena-regresar", titulo: "Vale la pena regresar", imagen: "img/vale-la-pena-regresar/curso.jpg",
        desc: "6 estudios para quienes se alejaron: el amor del Padre, la salvación y la oración." }
    ] }
];
