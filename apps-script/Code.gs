/**
 * Estudios Bíblicos — receptor de respuestas
 * Pegar en Extensiones > Apps Script de una Hoja de cálculo NUEVA (distinta a la del cajero).
 * Implementar > Nueva implementación > Aplicación web
 *   Ejecutar como: Yo · Quién tiene acceso: Cualquier persona
 *
 * Crea 3 hojas automáticamente:
 *  - Envíos:     una fila por lección enviada (resumen legible de todas las respuestas)
 *  - Respuestas: una fila por cada respuesta (ideal para filtrar por alumno, lección o pregunta)
 *  - Alumnos:    una fila por alumno, con su avance en cada curso
 */
const NOTIFICAR_A = '';   // opcional: correo del instructor para recibir aviso de cada lección enviada

const HOJAS = {
  'Envíos':     ['recibido','envioId','alumnoId','nombre','telefono','email','comuna','instructor','curso','leccion','titulo','compromiso','respondidas','resumen','estado'],
  'Respuestas': ['recibido','envioId','alumnoId','nombre','curso','leccion','titulo','seccion','pregunta','citas','respuesta'],
  'Alumnos':    ['alumnoId','nombre','telefono','email','comuna','instructor','primerEnvio','ultimoEnvio','curso','leccionesEnviadas','total']
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const p = JSON.parse((e && e.parameter && e.parameter.payload) || '{}');
    if (!p.alumnoId || !p.curso || !p.leccion) return json({ ok: false, error: 'Datos incompletos' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = {};
    Object.keys(HOJAS).forEach(n => sh[n] = hoja(ss, n, HOJAS[n]));
    const ahora = new Date();
    const a = p.alumno || {};
    const r = p.respuestas || [];

    // Evita duplicados si se reenvía el mismo envío
    const ids = col(sh['Envíos'], 2);
    if (ids.indexOf(p.envioId) !== -1) return json({ ok: true, dup: true });

    const resumen = r.map(x => `[${x.seccion}] ${x.pregunta}\n→ ${x.respuesta}`).join('\n\n');
    sh['Envíos'].appendRow([ahora, p.envioId, p.alumnoId, a.nombre, a.telefono, a.email, a.comuna, a.instructor,
      p.cursoTitulo, p.leccion, p.titulo, p.compromiso ? 'Sí' : 'No', r.filter(x => x.respuesta && x.respuesta !== '—').length + '/' + r.length,
      resumen.slice(0, 45000), 'Pendiente de revisión']);

    if (r.length) {
      const filas = r.map(x => [ahora, p.envioId, p.alumnoId, a.nombre, p.cursoTitulo, p.leccion, p.titulo,
        x.seccion, x.pregunta, x.citas || '', String(x.respuesta || '').slice(0, 5000)]);
      const s = sh['Respuestas'];
      s.getRange(s.getLastRow() + 1, 1, filas.length, filas[0].length).setValues(filas);
    }

    // Alumnos: una fila por alumno y curso
    const al = sh['Alumnos'];
    const data = al.getDataRange().getValues();
    let fila = -1;
    for (let i = 1; i < data.length; i++) if (data[i][0] === p.alumnoId && data[i][8] === p.cursoTitulo) { fila = i + 1; break; }
    if (fila === -1) {
      al.appendRow([p.alumnoId, a.nombre, a.telefono, a.email, a.comuna, a.instructor, ahora, ahora, p.cursoTitulo, String(p.leccion), p.totalLecciones || '']);
    } else {
      const prev = String(data[fila - 1][9] || '').split(',').map(s => s.trim()).filter(String);
      if (prev.indexOf(String(p.leccion)) === -1) prev.push(String(p.leccion));
      prev.sort((x, y) => Number(x) - Number(y));
      al.getRange(fila, 2, 1, 10).setValues([[a.nombre, a.telefono, a.email, a.comuna, a.instructor, data[fila - 1][6], ahora, p.cursoTitulo, prev.join(', '), p.totalLecciones || '']]);
    }

    if (NOTIFICAR_A) {
      MailApp.sendEmail(NOTIFICAR_A, `Lección ${p.leccion} enviada: ${a.nombre} (${p.cursoTitulo})`,
        `${a.nombre} · ${a.telefono || ''} · ${a.email || ''}\n${p.cursoTitulo} — Lección ${p.leccion}: ${p.titulo}\n\n${resumen}`);
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return json({ ok: true, servicio: 'Estudios Bíblicos' }); }

function hoja(ss, nombre, cols) {
  let s = ss.getSheetByName(nombre);
  if (!s) {
    s = ss.insertSheet(nombre);
    s.appendRow(cols);
    s.setFrozenRows(1);
    s.getRange(1, 1, 1, cols.length).setFontWeight('bold').setBackground('#16365c').setFontColor('#ffffff');
  }
  return s;
}
function col(s, c) {
  const n = s.getLastRow();
  return n < 2 ? [] : s.getRange(2, c, n - 1, 1).getValues().flat();
}
function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
