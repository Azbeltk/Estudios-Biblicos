/* Estudiemos la Biblia — aplicación (sin dependencias) */
(() => {
"use strict";
const C = window.CONFIG || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const app = $("#app");

/* ---------- Encabezado ---------- */
$("#site-title").textContent = C.titulo || "Estudiemos la Biblia";
$("#site-sub").textContent = C.subtitulo || "";
document.title = (C.titulo || "Estudiemos la Biblia") + " · Iglesia Adventista";
$$("[data-logo]").forEach(el => {
  const img = new Image(); img.alt = "Iglesia Adventista del Séptimo Día";
  img.onerror = () => { el.innerHTML = '<span class="lf">IASD</span>'; };
  img.src = C.logo || "img/logo-iasd.png"; el.appendChild(img);
});

/* ---------- Alumno ---------- */
const alumno = () => store.get("eb_alumno", null);
function pintaPerfil() {
  const a = alumno();
  $("#btn-perfil").textContent = a ? "👤 " + a.nombre.split(" ")[0] : "👤 Mis datos";
}
pintaPerfil();
let perfilResolve = null, perfilConsent = false;
function abrirPerfil() {
  const a = alumno() || {}, f = $("#form-perfil");
  ["nombre", "telefono", "email", "comuna", "instructor"].forEach(k => f[k].value = a[k] || "");
  f.pais.value = a.pais || "+56";
  perfilConsent = !!a.consent; pintaConsent();
  $("#perfil-err").textContent = "";
  $("#dlg-perfil").showModal();
  return new Promise(res => perfilResolve = res);
}
function pintaConsent() {
  const b = $("#perfil-consent"); b.classList.toggle("on", perfilConsent); b.setAttribute("aria-pressed", perfilConsent);
}
$("#perfil-consent").onclick = () => { perfilConsent = !perfilConsent; pintaConsent(); };
$("#perfil-cancel").onclick = () => { $("#dlg-perfil").close(); perfilResolve && perfilResolve(false); };
$("#form-perfil").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, tel = f.telefono.value.replace(/[^\d]/g, "");
  const err = m => { $("#perfil-err").textContent = m; };
  if (f.nombre.value.trim().length < 3) return err("Escriba su nombre y apellido.");
  if (tel.length < 8) return err("Revise su número de celular.");
  if (!perfilConsent) { const c = $("#perfil-consent"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); return err("Debe autorizar el uso de sus datos para continuar."); }
  const prev = alumno() || {};
  store.set("eb_alumno", {
    id: prev.id || ("A" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)).toUpperCase(),
    nombre: f.nombre.value.trim(), pais: f.pais.value, telefono: tel, email: f.email.value.trim(),
    comuna: f.comuna.value.trim(), instructor: f.instructor.value.trim(), consent: true
  });
  pintaPerfil(); $("#dlg-perfil").close(); perfilResolve && perfilResolve(true);
});
$("#btn-perfil").onclick = () => abrirPerfil();
const telCompleto = a => a ? ((a.pais && a.pais !== "otro" ? a.pais : "+") + a.telefono) : "";

/* ---------- Biblia ---------- */
const B = window.BIBLIA || {};
function versosHTML(lb) {
  const p = B[lb];
  if (!p) return `<div class="verses"><h4>${esc(lb)}</h4><p class="muted">Texto no disponible.</p></div>`;
  let n = 0;
  const body = p.map(([cap, vs]) => {
    n += vs.length;
    return (p.length > 1 ? `<h4>${esc(cap)}</h4>` : "") + vs.map(([v, t]) => `<p><sup>${v}</sup>${esc(t)}</p>`).join("");
  }).join("");
  return `<div class="verses${n > 10 ? " long" : ""}" data-v="${esc(lb)}"><h4><span>${esc(lb)}</span><span>RV 1909</span></h4>${body}</div>`;
}
const chip = (lb, open) => `<button type="button" class="ref" data-ref="${esc(lb)}" aria-expanded="${open ? "true" : "false"}">${esc(lb)}</button>`;
let LIBRO = null;   // libro de la lección actual (para enlaces a páginas)
/* Texto con citas {{Libro c:v}} → botones con el texto bíblico; [[n|texto]] → página del libro; <b>/<i> permitidos */
const rich = s => esc(s)
  .replace(/&lt;(\/?)(b|i|br)&gt;/g, "<$1$2>")
  .replace(/\{\{(.+?)\}\}/g, (m, lb) => chip(lb.replace(/&amp;/g, "&")))
  .replace(/\[\[(\d+)\|(.+?)\]\]/g, (m, n, t) => LIBRO ? `<a class="pg" href="${LIBRO.pdf}#page=${+n + (LIBRO.offset || 1)}" target="_blank" rel="noopener">📖 ${t}</a>` : t);
document.addEventListener("click", e => {
  const b = e.target.closest(".ref"); if (!b) return;
  e.preventDefault();
  const lb = b.dataset.ref, holder = b.closest("[data-vh]") || b.parentElement;
  let box = holder.querySelector(`:scope > .vbox [data-v="${CSS.escape(lb)}"]`);
  let vbox = holder.querySelector(":scope > .vbox");
  if (!vbox) { vbox = document.createElement("div"); vbox.className = "vbox"; holder.appendChild(vbox); }
  if (box) { box.remove(); $$(`.ref[data-ref="${CSS.escape(lb)}"]`, holder).forEach(x => x.setAttribute("aria-expanded", "false")); }
  else { vbox.insertAdjacentHTML("beforeend", versosHTML(lb)); $$(`.ref[data-ref="${CSS.escape(lb)}"]`, holder).forEach(x => x.setAttribute("aria-expanded", "true")); }
});
const plain = s => String(s || "").replace(/\{\{(.+?)\}\}/g, "$1").replace(/\[\[\d+\|(.+?)\]\]/g, "$1").replace(/<\/?(b|i|br)>/g, "");

/* ---------- Respuestas guardadas ---------- */
const key = (c, n) => `eb_r_${c}_${n}`;
const getR = (c, n) => store.get(key(c, n), { ans: {} });
const setR = (c, n, r) => store.set(key(c, n), r);
let toastT;
function toast(t = "Guardado ✓") {
  let el = $(".saved"); if (!el) { el = document.createElement("div"); el.className = "saved"; document.body.appendChild(el); }
  el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 1300);
}

/* ---------- Rutas ---------- */
const CURSOS = window.CURSOS || {};
const META = id => window.CATALOGO.flatMap(t => t.cursos).find(c => c.id === id) || {};
function route() {
  const h = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (h[0] === "c" && h[1] && CURSOS[h[1]]) {
    if (h[2]) return vistaLeccion(h[1], +h[2], +(h[3] || 1));
    return vistaCurso(h[1]);
  }
  vistaInicio();
}
window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });

function progreso(cid) {
  const cu = CURSOS[cid]; let env = 0, prog = 0;
  cu.lecciones.forEach(l => { const r = getR(cid, l.n); if (r.enviado) env++; else if (Object.keys(r.ans || {}).length) prog++; });
  return { env, prog, total: cu.lecciones.length };
}

/* ---------- Vista: inicio ---------- */
function vistaInicio() {
  const temas = window.CATALOGO.map(t => `
    <section class="tema">
      <div class="tema-h"><span class="ico">${t.icono}</span><div><h2>${esc(t.tema)}</h2><p>${esc(t.desc)}</p></div></div>
      <div class="grid">${t.cursos.map(c => {
        if (!CURSOS[c.id]) return `<div class="card off"><div class="ph soon">📘</div><div class="bd"><span class="tag">Próximamente</span><h3>${esc(c.titulo)}</h3><p>${esc(c.desc)}</p></div></div>`;
        const p = progreso(c.id), pct = Math.round(p.env / p.total * 100);
        const tag = p.env === p.total ? '<span class="tag ok">Completado ✓</span>' : (p.env || p.prog) ? `<span class="tag prog">${p.env} de ${p.total} enviadas</span>` : `<span class="tag ok">${p.total} lecciones</span>`;
        return `<a class="card" href="#/c/${c.id}"><div class="ph" style="background-image:url('${c.imagen}')"></div><div class="bd"><div class="tags">${tag}${c.publico ? `<span class="tag">${esc(c.publico)}</span>` : ""}</div><h3>${esc(c.titulo)}</h3><p>${esc(c.desc)}</p>${(p.env || p.prog) ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ""}</div></a>`;
      }).join("")}</div>
    </section>`).join("");
  app.innerHTML = `
    <div class="hero"><div class="wrap"><h1>Estudie la Biblia a su ritmo</h1>
      <p>Elija un curso, lea los textos bíblicos en cada lección y envíe sus respuestas a su instructor/a. Todo es gratuito.</p></div></div>
    <div class="wrap">${temas}</div>`;
}

/* ---------- Vista: curso ---------- */
function vistaCurso(cid) {
  const cu = CURSOS[cid], meta = META(cid);
  const p = progreso(cid), pct = Math.round(p.env / p.total * 100);
  const libro = cu.libroIntro ? `<a class="btn gold libro-btn" href="${cu.libroIntro.pdf}#page=${cu.libroIntro.pagina}" target="_blank" rel="noopener">📖 Abrir el libro: ${esc(cu.libroIntro.titulo)}</a>` : "";
  const recursos = cu.recursos ? `<details class="block recursos"><summary><h2>Recursos adicionales</h2></summary><div class="in gallery">${cu.recursos.map(r =>
    `<a href="${r.img}" target="_blank" rel="noopener"><img src="${r.img}" alt="${esc(r.titulo)}" loading="lazy"></a>`).join("")}</div></details>` : "";
  app.innerHTML = `
    <div class="curso-hero" style="background-image:url('${meta.imagen || ""}')"><div class="wrap">
      <a class="back" href="#/">← Todos los cursos</a><h1>${esc(cu.titulo)}</h1><p>${esc(meta.desc || "")}</p></div></div>
    <div class="wrap">
      <div class="prog-box"><b>${p.env}/${p.total}</b><div class="bar"><i style="width:${pct}%"></i></div><span class="muted">${pct}%</span></div>
      ${libro}
      <ol class="lessons">${cu.lecciones.map(l => {
        const r = getR(cid, l.n);
        const st = r.enviado ? '<span class="tag ok">Enviada ✓</span>' : Object.keys(r.ans || {}).length ? '<span class="tag prog">En progreso</span>' : "";
        return `<li><a href="#/c/${cid}/${l.n}"><img src="${l.portada || meta.imagen}" alt="" loading="lazy" class="${l.portadaArte ? "arte" : ""}"><span class="info"><span class="num">LECCIÓN ${pad(l.n)}</span><span class="t">${esc(l.titulo)}</span>${st}</span><span aria-hidden="true">›</span></a></li>`;
      }).join("")}</ol>
      ${recursos}
    </div>`;
}

/* ---------- Vista: lección ---------- */
function pasosDe(L) {
  const p = [["portada", "Portada"], ["estudio", "Estudio"]];
  (L.extras || []).forEach((x, i) => p.push(["x" + i, x.paso || x.titulo]));
  if (L.comp) p.push(["comp", "Complemento"]);
  if (L.actividades && L.actividades.length) p.push(["act", L.actividadesTitulo === "Páginas originales" ? "Páginas" : "Actividades"]);
  p.push(["enviar", "Enviar"]);
  return p;
}
function vistaLeccion(cid, n, paso) {
  const cu = CURSOS[cid], L = cu.lecciones.find(x => x.n === n);
  if (!L) return vistaCurso(cid);
  LIBRO = L.libro || null;
  const P = pasosDe(L), last = P.length;
  paso = Math.min(Math.max(paso || 1, 1), last);
  const tipo = P[paso - 1][0];
  const R = getR(cid, n); R.ans = R.ans || {};
  const save = () => { setR(cid, n, R); toast(); };
  const go = p => { location.hash = `#/c/${cid}/${n}/${p}`; };

  const nav = `<nav class="steps" aria-label="Partes de la lección"><div class="wrap">${P.map(([k, t], i) =>
    `<button type="button" data-paso="${i + 1}" class="${paso === i + 1 ? "on" : ""} ${(k === "enviar" && R.enviado) ? "done" : ""}"><span class="n">${k === "enviar" && R.enviado ? "✓" : i + 1}</span>${t}</button>`).join("")}</div></nav>`;
  let body = "";
  if (tipo === "portada") body = portada(L, cu, cid);
  if (tipo === "estudio") body = (L.libro ? libroBtn(L) : "") + estudio(L, R.ans);
  if (tipo === "comp") body = complemento(L, R.ans);
  if (/^x\d+$/.test(tipo)) body = extraHTML(L.extras[+tipo.slice(1)], R.ans, tipo + "_");
  if (tipo === "act") body = actividades(L, R.ans);
  if (tipo === "enviar") body = enviar(L, cu, R, cid);
  const navb = `<div class="navbtns">
      ${paso > 1 ? `<button class="btn ghost" data-paso="${paso - 1}">← ${P[paso - 2][1]}</button>` : `<a class="btn ghost" href="#/c/${cid}">← Lecciones</a>`}
      ${paso < last ? `<button class="btn primary" data-paso="${paso + 1}">${paso === 1 ? "Comenzar" : P[paso][1]} →</button>` : ""}
    </div>`;
  app.innerHTML = nav + `<div class="wrap lesson">${body}${navb}</div>`;

  $$("[data-paso]", app).forEach(b => b.onclick = async () => {
    const p = +b.dataset.paso;
    if (p >= 2 && !alumno()) { if (!(await abrirPerfil())) { if (p > 2) return; } }
    go(p);
  });
  bindAnswers(app, R, save);
  if (tipo === "enviar") bindEnviar(L, cu, R, cid);
}
const libroBtn = L => `<a class="btn gold libro-btn" href="${L.libro.pdf}#page=${L.libro.pagina}" target="_blank" rel="noopener">📖 Leer en el libro: ${esc(L.libro.titulo)}</a>`;

function portada(L, cu, cid) {
  const img = L.portada || META(cid).imagen || "";
  const cover = L.portadaArte
    ? `<div class="cover-arte"><img src="${img}" alt=""><div class="in"><span class="est">LECCIÓN ${pad(L.n)}</span><h1>${esc(L.titulo)}</h1><p>${esc(L.subtitulo || "")}</p></div></div>`
    : `<div class="cover" style="background-image:url('${img}')"><div class="in"><span class="est">ESTUDIO ${pad(L.n)}</span><h1>${esc(L.titulo)}</h1><p>${esc(L.subtitulo || "")}</p></div></div>`;
  const intro = (L.intro || []).length ? `<div class="intro" data-vh>${L.intro.map(p => `<p>${rich(p)}</p>`).join("")}</div>` : "";
  const extras = [(L.extras || []).map(x => `<li><b>${esc(x.paso || x.titulo)}:</b> ${esc(x.desc || "continúe con esta sección después del estudio.")}</li>`).join(""), L.comp ? "<li><b>Complemento:</b> profundice el tema, medite un pasaje cada día y comparta su fe.</li>" : "",
    (L.actividades || []).length ? (L.actividadesTitulo === "Páginas originales" ? "<li><b>Páginas:</b> el folleto original, con sus dibujos y actividades, para ver o imprimir.</li>" : "<li><b>Actividades:</b> juegos y desafíos para imprimir o completar en papel.</li>") : ""].join("");
  return cover + (L.libro ? libroBtn(L) : "") + intro + `<div class="howto"><b>Cómo realizar este estudio</b><ol>
      <li><b>Estudio:</b> ${L.paginas ? "lea cada página de la lección (toque la imagen para ampliarla); debajo están las citas bíblicas —tóquelas para ver el texto— y los espacios para responder." : "lea cada texto bíblico (aparece debajo de cada pregunta o al tocar la cita) y responda."}</li>${extras}
      <li><b>Enviar:</b> sus respuestas llegan a su instructor/a. También puede descargarlas en PDF.</li>
    </ol><p class="muted" style="margin:.6em 0 0">Sus respuestas se guardan automáticamente en este dispositivo: puede continuar cuando quiera.</p></div>`;
}

/* --- Página de estudio --- */
const ta = (k, v, ph = "Escriba aquí su respuesta…") => `<textarea data-a="${k}" placeholder="${esc(ph)}">${esc(v || "")}</textarea>`;
const inp = (k, v, ph = "") => `<input data-a="${k}" value="${esc(v || "")}" placeholder="${esc(ph)}">`;
function blankHTML(tpl, k, A) {
  // plantilla con ___ → campos en línea
  let j = 0;
  return rich(tpl).replace(/_{3,}/g, () => { const kk = `${k}_${++j}`; return `<input class="gap" data-a="${kk}" value="${esc(A[kk] || "")}" aria-label="Palabra ${j}">`; });
}
/* Cursos híbridos: página original + citas + respuestas */
function paginas(L, A) {
  const tot = L.paginas.length;
  return `<p class="hint pg-hint">Lea cada página (toque la imagen para ampliarla). Debajo encontrará las citas bíblicas de esa página —tóquelas para leer el texto— y los espacios para responder.</p>` +
  L.paginas.map((pg, k) => {
    const pk = "p" + (k + 1);
    const qs = (pg.qs || []).map((q, j) => { const kk = `${pk}q${j + 1}`, v = A[kk] || "";
      return `<div class="q ${v ? "done" : ""}"><div class="qh"><span class="qn">${esc(q.n)}</span><div class="qt">${q.x ? rich(q.x) : `<span class="muted">Pregunta ${esc(q.n)} (léala en la página)</span>`}</div></div>
        ${(q.refs || []).length ? `<div data-vh><div class="refs">${q.refs.map(r => chip(r)).join("")}</div></div>` : ""}
        ${inp(kk, v, "Respuesta")}</div>`; }).join("");
    const libre = `${pk}_libre`;
    return `<section class="pagina">
      <div class="pg-n">Página ${k + 1} de ${tot}</div>
      <a class="pg-img" href="${pg.img}" target="_blank" rel="noopener"><img src="${pg.img}" alt="Página ${k + 1} de la lección" loading="lazy"></a>
      ${pg.nota ? `<div class="nota">${esc(pg.nota)}</div>` : ""}
      ${(pg.refs || []).length ? `<div class="pg-refs" data-vh><div class="lbl">Citas bíblicas de esta página</div><div class="refs">${pg.refs.map(r => chip(r)).join("")}</div></div>` : ""}
      ${qs}
      ${qs ? `<details class="exp" ${A[libre] ? "open" : ""}><summary>✏️ Otras respuestas o notas de esta página</summary>${ta(libre, A[libre], "Escriba aquí…")}</details>`
           : `<div class="open"><p class="lbl">Sus respuestas de esta página</p>${ta(libre, A[libre], "Escriba aquí sus respuestas (por ejemplo: 1. …  2. …)")}</div>`}
    </section>`;
  }).join("");
}
const REV = /[?&]revisar\b/.test(location.search);   // modo revisión: muestra el n.º de bloque
function estudio(L, A) {
  if (L.paginas) return paginas(L, A);
  return itemsHTML(L.items, A, "") + cierre(L, A);
}
/* Pasos adicionales (Estudio adicional, Cuestionario…): mismos bloques, claves con prefijo */
function extraHTML(X, A, px) {
  return `<div class="block"><h2>${esc(X.titulo)}</h2><div class="in">${X.intro ? `<p class="txt">${rich(X.intro)}</p>` : ""}${itemsHTML(X.items, A, px)}</div></div>`;
}
function itemsHTML(items, A, px) {
  let h = "";
  items.forEach((it, idx) => {
    const ik = px + "i" + idx;
    if (REV) h += `<div class="rev-id">Bloque ${px ? px.toUpperCase().replace(/_$/, "") + "·" : ""}${idx + 1}</div>`;
    if (it.t === "sec") h += `<div class="sec">${esc(it.x)}</div>`;
    else if (it.t === "lbl") h += `<div class="lbl">${esc(it.x)}</div>`;
    else if (it.t === "txt") h += `<div class="txt" data-vh>${rich(it.x).replace(/\n/g, "<br>")}</div>`;
    else if (it.t === "quote") h += `<div class="txt quote" data-vh>${rich(it.x)}</div>`;
    else if (it.t === "nota") h += `<div class="nota" data-vh>${rich(it.x)}</div>`;
    else if (it.t === "dias") {
      h += `<div class="list" data-vh>${it.x ? `<h4>${esc(it.x)}</h4>` : ""}${it.q ? `<p class="txt"><i>${rich(it.q)}</i></p>` : ""}</div>` + it.li.map((d, i) => {
        const kk = `${ik}_${i + 1}`;
        return `<div class="day"><div data-vh><div class="dh"><span class="dn">${esc((it.etiquetas || [])[i] || "Día " + (i + 1))}</span>${chip(d)}</div></div>${ta(kk, A[kk], it.ph || "¿Qué dice Dios en el texto? ¿Cuál es mi respuesta?")}</div>`;
      }).join("");
    }
    else if (it.t === "open") { const k = px + "o" + idx; h += `<div class="open"><div data-vh><p>${rich(it.x)}</p></div>${ta(k, A[k])}</div>`; }
    else if (it.t === "q") {
      const k = it.k || ("q" + it.n), v = A[k] || "";
      const done = v || (it.sub && it.sub.some((_, i) => A[`${k}_${i + 1}`])) || (it.blank && Object.keys(A).some(x => x.startsWith(k + "_b")));
      let resp;
      if (it.opts && it.multi) resp = `<p class="hint">Puede marcar más de una opción.</p><div class="opts">${it.opts.map((o, i) => { const kk = `${k}_m${i + 1}`; return `<button type="button" class="opt multi ${A[kk] ? "sel" : ""}" data-a="${kk}" data-toggle aria-pressed="${!!A[kk]}"><span class="dot sq"></span>${rich(o)}</button>`; }).join("")}</div>`;
      else if (it.opts) resp = `<div class="opts" role="radiogroup">${it.opts.map(o => `<button type="button" class="opt ${v === o ? "sel" : ""}" role="radio" aria-checked="${v === o}" data-a="${k}" data-v="${esc(o)}"><span class="dot"></span>${rich(o)}</button>`).join("")}</div>`;
      else if (it.sub) resp = `<div class="subs">${it.sub.map((s, i) => { const kk = `${k}_${i + 1}`; return `<div class="sub" data-vh><div class="sl">${rich(s.x || "")} ${(s.refs || []).map(r => chip(r)).join(" ")}</div>${inp(kk, A[kk], "Respuesta")}</div>`; }).join("")}</div>`;
      else if (it.blank) resp = `<div class="blank" data-vh><p class="hint">Complete las palabras que faltan${it.pag ? ` (<i>${esc(it.pag)}</i>)` : ""}:</p><div class="bt">${blankHTML(it.blank, k + "_b", A).replace(/\n/g, "<br>")}</div></div>`;
      else resp = ta(k, v, "Escriba aquí su respuesta según el texto…");
      if (it.blank && it.opts) resp += `<div class="blank" data-vh><div class="bt">${blankHTML(it.blank, k + "_b", A)}</div></div>`;
      const refs = it.refs || [];
      const showVerses = refs.length && refs.length <= 3;
      h += `<div class="q ${done ? "done" : ""}" data-q="${k}">
        <div class="qh"><span class="qn">${esc(it.n)}</span><div class="qt">${rich(it.x).replace(/\n/g, "<br>")}${it.pag && !it.blank ? ` <span class="pag">(${esc(it.pag)})</span>` : ""}</div></div>
        ${refs.length ? `<div data-vh><div class="refs">${refs.map(r => chip(r, showVerses)).join("")}</div><div class="vbox">${showVerses ? refs.map(versosHTML).join("") : ""}</div></div>` : ""}
        ${resp}
        ${(it.exp || []).length ? `<details class="exp"><summary>💡 Ver comentario</summary><div data-vh>${it.exp.map(p => `<p>${rich(p)}</p>`).join("")}</div></details>` : ""}
      </div>`;
    }
    else if (it.t === "vf") {
      h += `<div class="q"><div class="qh">${it.n != null ? `<span class="qn">${esc(it.n)}</span>` : ""}<div class="qt">${rich(it.x || "Verdadero o falso").replace(/\n/g, "<br>")}</div></div>
        ${(it.refs || []).length ? `<div data-vh><div class="refs">${it.refs.map(r => chip(r, it.refs.length <= 2)).join("")}</div><div class="vbox">${it.refs.length <= 2 ? it.refs.map(versosHTML).join("") : ""}</div></div>` : ""}
        <div class="vf">${it.li.map((s, i) => { const kk = `${ik}_${i + 1}`, v = A[kk] || "";
          return `<div class="it"><div class="tx" data-vh>${rich(s)}</div><div class="yn"><button type="button" class="si ${v === "V" ? "on" : ""}" data-a="${kk}" data-v="V">V</button><button type="button" class="no ${v === "F" ? "on" : ""}" data-a="${kk}" data-v="F">F</button></div></div>`; }).join("")}</div>
        ${(it.exp || []).length ? `<details class="exp"><summary>💡 Ver comentario</summary><div data-vh>${it.exp.map(p => `<p>${rich(p)}</p>`).join("")}</div></details>` : ""}</div>`;
    }
    else if (it.t === "fill") {
      h += `<div class="q"><div class="qh">${it.n != null ? `<span class="qn">${esc(it.n)}</span>` : ""}<div class="qt" data-vh>${rich(it.x)}</div></div>
        <div class="fills">${it.li.map((s, i) => `<div class="fl" data-vh>${blankHTML(s, `${ik}_${i + 1}`, A)}</div>`).join("")}</div></div>`;
    }
    else if (it.t === "match") {
      h += `<div class="q"><div class="qh">${it.n != null ? `<span class="qn">${esc(it.n)}</span>` : ""}<div class="qt">${rich(it.x)}</div></div>
        <div data-vh><div class="refs">${it.opts.map(r => chip(r)).join("")}</div></div>
        <div class="match">${it.li.map((s, i) => { const kk = `${ik}_${i + 1}`;
          return `<label class="mrow"><span>${rich(s)}</span><select data-a="${kk}"><option value="">Elija el texto…</option>${it.opts.map(o => `<option ${A[kk] === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`; }).join("")}</div></div>`;
    }
    else if (it.t === "classify") {
      h += `<div class="q"><div class="qh">${it.n != null ? `<span class="qn">${esc(it.n)}</span>` : ""}<div class="qt">${rich(it.x)}</div></div>
        <div class="vf">${it.li.map((s, i) => { const kk = `${ik}_${i + 1}`, v = A[kk] || "", opts = it.optsBy ? it.optsBy[i] : it.opts;
          return `<div class="it"><div class="tx">${rich(s)}</div><div class="yn">${opts.map(o => `<button type="button" class="si ${v === o ? "on" : ""}" data-a="${kk}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div></div>`; }).join("")}</div></div>`;
    }
    else if (it.t === "check") {
      h += `<div class="q"><div class="qt" style="margin-bottom:8px">${rich(it.x)}</div>${it.li.map((s, i) => { const kk = `${ik}_${i + 1}`;
        return `<label class="chk"><input type="checkbox" data-a="${kk}" ${A[kk] ? "checked" : ""}><span>${rich(s)}</span></label>`; }).join("")}</div>`;
    }
    else if (it.t === "mand") {
      const f = i => `<label><b>${i}</b><input data-a="m${i}" value="${esc(A["m" + i] || "")}" placeholder="Mandamiento ${i}"></label>`;
      h += `<div class="mand"><div><h4>${esc(it.g1 || "Relación con Dios")}</h4>${[1, 2, 3, 4].map(f).join("")}</div><div><h4>${esc(it.g2 || "Relación con el prójimo")}</h4>${[5, 6, 7, 8, 9, 10].map(f).join("")}</div></div>`;
    }
    else if (it.t === "timeline") h += `<div class="txt">${esc(it.x)}:</div><div class="timeline">${it.steps.map(s => `<div class="st">${esc(s)}</div>`).join("")}</div><div class="timeline-cap">${esc(it.cap)}</div>`;
    else if (it.t === "list") h += `<div class="list" data-vh><h4>${esc(it.x)}</h4><ul>${it.li.map(x => `<li>${rich(x)}</li>`).join("")}</ul></div>`;
  });
  return h;
}
function cierre(L, A) {
  let h = "";
  if (L.sug && L.sug.length) h += `<div class="sug"><h3>${esc(L.sugTitulo)}</h3>${L.sug.map((s, i) => {
    const v = A["s" + i] || "";
    return `<div class="it"><div class="tx" data-vh>${rich(s)}</div><div class="yn"><button type="button" class="si ${v === "Sí" ? "on" : ""}" data-a="s${i}" data-v="Sí">SÍ</button><button type="button" class="no ${v === "No" ? "on" : ""}" data-a="s${i}" data-v="No">NO</button></div></div>`;
  }).join("")}</div>`;
  if (L.conclusion && L.conclusion.length) h += `<div class="block"><h2>Conclusión</h2><div class="in" data-vh>${L.conclusion.map(p => `<p class="txt">${rich(p)}</p>`).join("")}</div></div>`;
  if (L.compromiso) h += `<div class="commit"><h3>${esc(L.compromisoTitulo || "Compromiso de fe")}</h3>${L.compromisoTitulo ? "" : '<p class="muted" style="font-family:Inter;font-size:.85em">Después de haber leído y entendido, mi decisión personal es:</p>'}
    <p>“${esc(L.compromiso)}”</p>
    <button type="button" class="consent ${A.compromiso ? "on" : ""}" data-a="compromiso" data-toggle><span class="box"></span><span><b class="cta">Toque aquí si acepta este compromiso</b><b class="cok">✔ Acepto este compromiso</b></span></button></div>`;
  return h;
}

/* --- Actividades (hojas para imprimir) --- */
function actividades(L, A) {
  return `<div class="block"><h2>${esc(L.actividadesTitulo || "Actividades")}</h2><div class="in">
    <p class="txt">${L.actividadesTitulo === "Páginas originales" ? "Estas son las páginas del folleto original, con sus dibujos, cuadros y actividades. Ábralas para verlas en grande o imprímalas." : "Estas actividades se completan en papel: abra cada hoja, imprímala o resuélvala junto a su familia o instructor/a."}</p>
    <div class="gallery">${L.actividades.map((a, i) => `<figure><a href="${a}" target="_blank" rel="noopener"><img src="${a}" alt="${L.actividadesTitulo === "Páginas originales" ? "Página" : "Hoja de actividades"} ${i + 1}" loading="lazy"></a>
      <figcaption><a class="btn ghost small" href="${a}" target="_blank" rel="noopener">🔍 Abrir ${L.actividadesTitulo === "Páginas originales" ? "página" : "hoja"} ${i + 1}</a> <button type="button" class="btn ghost small" data-print="${a}">🖨️ Imprimir</button></figcaption></figure>`).join("")}</div>
    <label class="txt"><b>¿Qué descubrió en las actividades? (opcional)</b>${ta("act", A.act, "Escriba sus respuestas o comentarios…")}</label></div></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-print]"); if (!b) return;
  $("#print").innerHTML = `<img src="${b.dataset.print}" style="width:100%">`;
  setTimeout(() => window.print(), 300);
});

/* --- Página complementaria (La Fe de Jesús) --- */
function complemento(L, A) {
  const c = L.comp;
  if (c.decision) return decision(A);
  const paras = arr => arr.map(p => `<div class="txt ${/^“/.test(p) ? "quote" : ""}" data-vh>${rich(p)}</div>`).join("");
  let h = `<div class="block"><h2>Ampliando conceptos <small>Profundizando mi fe</small></h2><div class="in">
      <a href="${c.amp.img}" target="_blank" rel="noopener"><img class="amp-img" src="${c.amp.img}" alt="Esquema de la lección ${L.n}" loading="lazy"></a>
      <p class="zoomhint">Toque la imagen para verla en grande.</p>
      ${c.amp.nota ? `<p class="txt"><i>${esc(c.amp.nota)}</i></p>` : ""}
      ${c.amp.refs.length ? `<details class="cited"><summary>📖 Leer los ${c.amp.refs.length} textos bíblicos de este esquema</summary><div data-vh><div class="refs">${c.amp.refs.map(r => chip(r)).join("")}</div></div></details>` : ""}
    </div></div>`;
  const ali = c.ali;
  const filas = ali.dias.map((d, i) => {
    const k = "d" + (i + 1);
    if (ali.modo === "rpsp") return `<div class="day"><div class="dh"><span class="dn">Día ${i + 1}</span></div>
        ${inp(k + "a", A[k + "a"], "Reavivados por su Palabra: capítulo leído")}${inp(k + "b", A[k + "b"], "Lección de la Escuela Sabática: tema del día")}${inp(k + "p", A[k + "p"], "Pedido de oración")}</div>`;
    if (ali.modo === "camino") return `<div class="day"><div class="dh"><span class="dn">Día ${i + 1}</span><b>${esc(d)}</b></div>
        ${inp(k + "a", A[k + "a"], "Reavivados por su Palabra / lección de Escuela Sabática")}${inp(k + "t", A[k + "t"], "¿Qué aprendí de esta lectura?")}${inp(k + "p", A[k + "p"], "Motivo de oración")}</div>`;
    return `<div class="day"><div data-vh><div class="dh"><span class="dn">Día ${i + 1}</span>${d ? chip(d) : ""}</div></div>
        ${ta(k + "t", A[k + "t"], "Escriba lo que piensa que Dios le dijo…")}
        ${ali.pedido ? inp(k + "p", A[k + "p"], "Pedido de oración (opcional)") : ""}</div>`;
  }).join("");
  h += `<div class="block"><h2>Alimentando mi fe <small>Comunión</small></h2><div class="in">${paras(ali.intro)}${filas}</div></div>`;
  h += `<div class="block"><h2>Fortaleciendo mi fe <small>Relación</small></h2><div class="in">${paras(c.fort)}${ta("fort", A.fort, "Escriba aquí su experiencia…")}</div></div>`;
  let nombres = "";
  if (c.nombres) nombres = `<div class="names">${Array.from({ length: c.nombres }, (_, i) =>
      inp("n" + (i + 1), A["n" + (i + 1)], "Nombre " + (i + 1)) + (c.nombresTexto ? inp("v" + (i + 1), A["v" + (i + 1)], "Versículo que le dedicaría") : "")).join("")}</div>`;
  h += `<div class="block"><h2>Compartiendo mi fe <small>Misión</small></h2><div class="in">${paras(c.compart)}${nombres}${ta("compart", A.compart, "Escriba aquí su respuesta o experiencia…")}</div></div>`;
  if (L.extra) h += `<p class="txt" style="text-align:center"><a href="${L.extra}" target="_blank" rel="noopener">🎬 Estudio adicional: videos de profundización e historias inspiradoras</a></p>`;
  return h;
}

/* Lección 20 de La Fe de Jesús: hoja de decisión */
const DEC = [
  ["Por la gracia de Dios, quiero ser un discípulo porque:", [
    "Acepto a Jesús como mi único Salvador. {{Hechos 4:12}}",
    "Abandono el pecado, habiendo obtenido el perdón que Dios ofrece por el arrepentimiento, la confesión y la conversión. {{1 Juan 1:9}}",
    "Acepto que la Iglesia Adventista es el pueblo remanente fiel, que espera la venida de Cristo guardando sus mandamientos y teniendo la fe de Jesús. {{Apocalipsis 12:17; 14:12}}"]],
  ["Vivir en Comunión:", [
    "Aceptar la Biblia como única regla de fe. Estudiarla diariamente mediante las lecciones de Escuela Sabática. {{Juan 5:39}}",
    "Orar tres veces al día. {{Daniel 6:10}}",
    "Observar fielmente, por la gracia de Dios, sus santos mandamientos. {{Santiago 2:10}}",
    "Aceptar el Espíritu de Profecía. {{2 Crónicas 20:20}}",
    "Vivir sanamente. Abstenerse de carnes inconvenientes, bebidas embriagantes y todo vicio. {{1 Corintios 6:19, 20}}",
    "Vestir con modestia cristiana. {{1 Timoteo 2:9}}",
    "Colaborar con Dios en el plan de los diezmos y las ofrendas. {{Malaquías 3:6-10}}"]],
  ["Vivir en Relación:", [
    "Descansar el santo sábado. No realizar ninguna tarea indebida. Asistir al culto. {{Éxodo 20:8-11}}",
    "Participar de la comunidad de la Escuela Sabática (templo) y de los Grupos pequeños (casas), como se practicó en la iglesia primitiva. {{Hechos 2:41-47}}"]],
  ["Vivir en Misión:", [
    "Usar mis talentos para servir a Dios como misionero voluntario, ganando almas para Cristo. {{Lucas 8:38, 39}}",
    "Aceptar de buen grado la orientación de la iglesia y sus pastores. {{Hebreos 13:17}}"]],
  ["Por la gracia de Dios, declaro:", [
    "Conocer, aceptar y practicar la doctrina de Jesús.",
    "Solicitar ser bautizado por inmersión y ser aceptado como miembro de la Iglesia Adventista del Séptimo Día."]]
];
function decision(A) {
  let i = 0;
  const v = k => esc(A[k] || "");
  let h = `<div class="block decision"><h2>Decisión</h2><div class="in">` + DEC.map(([t, items]) => `<h3>${esc(t)}</h3>` + items.map(x => {
    const k = "dc" + (++i);
    return `<label class="chk" data-vh><input type="checkbox" data-a="${k}" ${A[k] ? "checked" : ""}><span>${rich(x)}</span></label>`;
  }).join("")).join("") + `
    <h3>Mi bautismo se realizará:</h3>
    <div class="when"><label>Fecha<input type="date" data-a="bfecha" value="${v("bfecha")}"></label><label>Hora<input type="time" data-a="bhora" value="${v("bhora")}"></label><label>Lugar<input data-a="blugar" value="${v("blugar")}" placeholder="Iglesia / lugar"></label></div>
  </div></div>`;
  h += `<div class="block"><h2>Fortalezca su vida espiritual <small>Comunión</small></h2><div class="in"><p class="txt"><b>Continúe la lectura:</b></p>
    ${[8, 9, 10, 11, 12, 13].map(c => `<label class="chk"><input type="checkbox" data-a="lc${c}" ${A["lc" + c] ? "checked" : ""}><span>El camino a Cristo, cap. ${c}</span></label>`).join("")}
    <input data-a="elija" value="${v("elija")}" placeholder="Elija su lectura (opcional)">
    <p class="txt"><b>Es importante:</b> tener un plan de lectura bíblica; tener la Guía de Estudio de la Escuela Sabática para usted y su familia; estudiar un material del don de profecía; si es posible, tener el culto familiar.</p></div></div>`;
  h += `<div class="block"><h2>Comparta con su clase su decisión de bautizarse <small>Relación</small></h2><div class="in">
    <p class="txt">Es importante asistir regularmente a la Escuela Sabática para participar de la clase y de las actividades del Grupo pequeño. La vida cristiana se construye con la comunión con Dios y se fortalece con la comunidad de los creyentes.</p>
    <p class="txt"><b>Formaré parte de:</b></p>
    <input data-a="esc" value="${v("esc")}" placeholder="Clase de Escuela Sabática (templo)"><br><br>
    <input data-a="gp" value="${v("gp")}" placeholder="Grupo pequeño (casa)"></div></div>`;
  h += `<div class="block"><h2>Nace en el Reino de Dios como un misionero <small>Misión</small></h2><div class="in">
    <p class="txt">Invite a su bautismo a familiares, amigos y especialmente a aquellos con quienes está compartiendo la Biblia. La iglesia le proveerá de invitaciones.</p>
    <div class="names">${[1, 2, 3, 4, 5].map(k => `<input data-a="inv${k}" value="${v("inv" + k)}" placeholder="Invitado/a ${k}">`).join("")}</div>
    <p class="txt"><b>JESÚS VIENE PRONTO:</b> por eso, propóngase ser un instrumento de salvación, testificando, enseñando y llevando personas a Cristo.</p></div></div>`;
  return h;
}

/* --- Captura de respuestas (autoguardado) --- */
let CTX = null, bound = false;
function bindAnswers(root, R, save) {
  CTX = { R, save };
  if (bound) return; bound = true;          // los eventos se enlazan una sola vez (app persiste entre vistas)
  let t;
  const onInput = e => {
    if (!CTX) return; const { R, save } = CTX;
    const el = e.target.closest("[data-a]"); if (!el || el.tagName === "BUTTON") return;
    R.ans[el.dataset.a] = el.type === "checkbox" ? el.checked : el.value;
    if (!R.ans[el.dataset.a]) delete R.ans[el.dataset.a];
    const q = el.closest(".q"); if (q && el.value && el.value.trim()) q.classList.add("done");
    clearTimeout(t); t = setTimeout(save, 500);
  };
  root.addEventListener("input", onInput);
  root.addEventListener("change", e => { if (e.target.tagName === "SELECT") onInput(e); });
  root.addEventListener("click", e => {
    if (e.target.closest(".ref")) return;
    const b = e.target.closest("button[data-a]"); if (!b || !CTX) return;
    const { R, save } = CTX;
    const k = b.dataset.a;
    if (b.hasAttribute("data-toggle")) { R.ans[k] = !R.ans[k]; if (!R.ans[k]) delete R.ans[k]; b.classList.toggle(b.classList.contains("opt") ? "sel" : "on", !!R.ans[k]); b.setAttribute("aria-pressed", !!R.ans[k]); }
    else {
      R.ans[k] = b.dataset.v;
      $$(`button[data-a="${CSS.escape(k)}"]`, root).forEach(x => { const on = x === b; x.classList.toggle("sel", on && x.classList.contains("opt")); x.classList.toggle("on", on && !x.classList.contains("opt")); x.setAttribute("aria-checked", on); });
    }
    const q = b.closest(".q"); if (q) q.classList.add("done");
    save();
  });
}

/* --- Respuestas en formato lista (para la planilla y el PDF) --- */
function recolectar(L, A) {
  const out = [];
  const add = (sec, preg, resp, citas) => out.push({ seccion: plain(sec), pregunta: plain(preg), citas: citas || "", respuesta: (resp === true ? "Sí" : resp) || "—" });
  const gaps = pre => Object.keys(A).filter(k => k.startsWith(pre)).sort((a, b) => +a.split("_").pop() - +b.split("_").pop()).map(k => A[k]).join(" / ");
  let sec = "Estudio";
  (L.paginas || []).forEach((pg, k) => {
    const pk = "p" + (k + 1);
    (pg.qs || []).forEach((q, j) => add(`Página ${k + 1}`, `${q.n}. ${q.x || "Pregunta " + q.n}`, A[`${pk}q${j + 1}`], (q.refs || []).join("; ")));
    if (A[pk + "_libre"] || !(pg.qs || []).length) add(`Página ${k + 1}`, "Respuestas / notas de la página", A[pk + "_libre"]);
  });
  const coleccion = (items, px, sec) => items.forEach((it, idx) => {
    const ik = px + "i" + idx;
    if (it.t === "sec") sec = it.x;
    if (it.t === "dias") it.li.forEach((d, i) => add(sec + (it.x ? " · " + it.x : ""), `${(it.etiquetas || [])[i] || "Día " + (i + 1)}: ${d}`, A[`${ik}_${i + 1}`]));
    if (it.t === "q") {
      const k = it.k || ("q" + it.n); let r = A[k];
      if (it.opts && it.multi) r = it.opts.filter((o, i) => A[`${k}_m${i + 1}`]).join("; ");
      if (it.sub) r = it.sub.map((s, i) => `${plain(s.x || "")} ${(s.refs || []).join("; ")}: ${A[`${k}_${i + 1}`] || "—"}`.trim()).join(" | ");
      if (it.blank) r = [r, gaps(k + "_b_")].filter(Boolean).join(" · ");
      add(sec, `${it.n}. ${it.x}`, r, (it.refs || []).join("; "));
    }
    if (it.t === "open") add(sec, it.x, A[px + "o" + idx]);
    if (it.t === "vf" || it.t === "classify") it.li.forEach((s, i) => add(sec, `${it.n != null ? it.n + ". " : ""}${s}`, A[`${ik}_${i + 1}`]));
    if (it.t === "fill") it.li.forEach((s, i) => add(sec, `${it.n != null ? it.n + ". " : ""}${s}`, gaps(`${ik}_${i + 1}_`)));
    if (it.t === "match") it.li.forEach((s, i) => add(sec, `${it.n}. ${s}`, A[`${ik}_${i + 1}`]));
    if (it.t === "check") add(sec, it.x, it.li.filter((s, i) => A[`${ik}_${i + 1}`]).join("; "));
    if (it.t === "mand") for (let i = 1; i <= 10; i++) add("Ejercicio: Diez Mandamientos", `Mandamiento ${i}`, A["m" + i]);
  });
  coleccion(L.items, "", sec);
  (L.extras || []).forEach((x, i) => coleccion(x.items, "x" + i + "_", x.titulo));
  (L.sug || []).forEach((s, i) => add(L.sugTitulo, s, A["s" + i]));
  if (L.compromiso) add(L.compromisoTitulo || "Compromiso de fe", L.compromiso, A.compromiso ? "Acepto" : "");
  if ((L.actividades || []).length && A.act) add("Actividades", "Comentarios de las actividades", A.act);
  const c = L.comp;
  if (!c) return out;
  if (c.decision) {
    let i = 0; DEC.forEach(([t, items]) => items.forEach(x => { i++; add("Decisión · " + t, x, A["dc" + i] ? "✔" : ""); }));
    add("Decisión", "Fecha / hora / lugar del bautismo", [A.bfecha, A.bhora, A.blugar].filter(Boolean).join(" · "));
    add("Comunión", "Lecturas de El camino a Cristo", [8, 9, 10, 11, 12, 13].filter(k => A["lc" + k]).map(k => "cap. " + k).join(", ") + (A.elija ? " · " + A.elija : ""));
    add("Relación", "Clase de Escuela Sabática", A.esc); add("Relación", "Grupo pequeño", A.gp);
    add("Misión", "Invitados al bautismo", [1, 2, 3, 4, 5].map(k => A["inv" + k]).filter(Boolean).join(", "));
    return out;
  }
  c.ali.dias.forEach((d, i) => {
    const k = "d" + (i + 1);
    const r = [A[k + "a"], A[k + "b"], A[k + "t"], A[k + "p"] ? "Pedido: " + A[k + "p"] : ""].filter(Boolean).join(" · ");
    if (r || c.ali.modo === "lectura") add("Alimentando mi fe", `Día ${i + 1}${d ? ": " + d : ""}`, r);
  });
  add("Fortaleciendo mi fe", "Experiencia", A.fort);
  if (c.nombres) add("Compartiendo mi fe", "Nombres", Array.from({ length: c.nombres }, (_, i) => [A["n" + (i + 1)], A["v" + (i + 1)]].filter(Boolean).join(" – ")).filter(Boolean).join("; "));
  add("Compartiendo mi fe", "Respuesta", A.compart);
  return out;
}

/* --- Envío --- */
function enviar(L, cu, R, cid) {
  const r = recolectar(L, R.ans), hechas = r.filter(x => x.respuesta !== "—").length;
  const qs = L.items.concat(...(L.extras || []).map(x => x.items)).filter(i => i.t === "q"), qok = qs.filter(q => { const k = q.k || ("q" + q.n); return Object.keys(R.ans).some(x => (x === k || x.startsWith(k + "_")) && R.ans[x]); }).length;
  return `<div class="send">
      <div class="big">${R.enviado ? "✅" : "📨"}</div>
      <h2>${R.enviado ? "¡Lección enviada!" : "Enviar mis respuestas"}</h2>
      <p class="muted">${esc(cu.titulo)} · Lección ${pad(L.n)} · ${esc(L.titulo)}</p>
      <div class="stat">${qs.length ? `<div><b>${qok}/${qs.length}</b>preguntas</div>` : ""}<div><b>${hechas}</b>respuestas</div>${L.compromiso ? `<div><b>${R.ans.compromiso ? "Sí" : "—"}</b>compromiso</div>` : ""}</div>
      ${qs.length && qok < qs.length ? `<div class="msg info">Le faltan ${qs.length - qok} pregunta(s). Puede enviarlo igual, o volver a completarlas.</div>` : ""}
      <div id="send-msg">${R.enviado ? `<div class="msg ok">Enviada el ${new Date(R.enviado).toLocaleString("es-CL")}. Si cambió algo, puede volver a enviarla.</div>` : ""}</div>
      <div class="actions-col">
        <button class="btn ok" id="btn-send">${R.enviado ? "Enviar de nuevo" : "Enviar a mi instructor/a"}</button>
        <button class="btn ghost" id="btn-pdf">📄 Descargar / imprimir PDF</button>
        ${C.whatsappInstructor ? `<a class="btn wa" id="btn-wa" target="_blank" rel="noopener">💬 Avisar por WhatsApp</a>` : ""}
        ${L.n < cu.lecciones.length ? `<a class="btn gold" href="#/c/${cid}/${L.n + 1}">Siguiente: Lección ${pad(L.n + 1)} →</a>` : `<a class="btn gold" href="#/c/${cid}">🎉 Ver mi avance del curso</a>`}
      </div></div>`;
}
function bindEnviar(L, cu, R, cid) {
  const msg = (t, cls) => { $("#send-msg").innerHTML = `<div class="msg ${cls}">${t}</div>`; };
  const wa = $("#btn-wa");
  if (wa) wa.href = `https://wa.me/${C.whatsappInstructor}?text=${encodeURIComponent(`Hola, soy ${(alumno() || {}).nombre || ""}. Terminé la lección ${pad(L.n)} "${L.titulo}" del curso ${cu.titulo}.`)}`;
  $("#btn-pdf").onclick = () => imprimir(L, cu, R);
  $("#btn-send").onclick = async () => {
    let a = alumno();
    if (!a && !(await abrirPerfil())) return;
    a = alumno();
    const btn = $("#btn-send"); btn.disabled = true; btn.textContent = "Enviando…";
    const payload = {
      envioId: `${a.id}-${cid}-${L.n}-${Date.now().toString(36)}`, alumnoId: a.id,
      alumno: { nombre: a.nombre, telefono: telCompleto(a), email: a.email, comuna: a.comuna, instructor: a.instructor },
      curso: cid, cursoTitulo: cu.titulo, totalLecciones: cu.lecciones.length, leccion: L.n, titulo: L.titulo,
      compromiso: !!R.ans.compromiso, respuestas: recolectar(L, R.ans)
    };
    const ok = await post(payload);
    btn.disabled = false;
    if (ok === "nocfg") {
      msg("El envío en línea aún no está configurado. Sus respuestas quedaron guardadas en este dispositivo: descargue el PDF y compártalo con su instructor/a.", "info");
      btn.textContent = "Enviar a mi instructor/a"; return;
    }
    if (ok) {
      R.enviado = Date.now(); setR(cid, L.n, R);
      msg("¡Listo! Su instructor/a recibió sus respuestas. Dios lo bendiga.", "ok"); btn.textContent = "Enviar de nuevo";
      const st = $$(".steps button"); st[st.length - 1].classList.add("done");
    } else {
      const q = store.get("eb_cola", []); q.push(payload); store.set("eb_cola", q);
      msg("No hay conexión en este momento. Sus respuestas quedaron en cola y se enviarán automáticamente cuando vuelva internet.", "err");
      btn.textContent = "Reintentar envío";
    }
  };
}
async function post(payload) {
  if (!C.endpoint) return "nocfg";
  try {
    const r = await fetch(C.endpoint, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ payload: JSON.stringify(payload) }).toString() });
    const j = await r.json(); return !!j.ok;
  } catch (e) { return false; }
}
async function vaciarCola() {
  const q = store.get("eb_cola", []); if (!q.length || !C.endpoint) return;
  const quedan = [];
  for (const p of q) {
    if (await post(p) === true) { const R = getR(p.curso, p.leccion); R.enviado = Date.now(); setR(p.curso, p.leccion, R); }
    else quedan.push(p);
  }
  store.set("eb_cola", quedan);
}
window.addEventListener("online", vaciarCola);

/* --- PDF (vista de impresión) --- */
function imprimir(L, cu, R) {
  const a = alumno() || {}, r = recolectar(L, R.ans);
  let sec = "", h = `<h1>${esc(cu.titulo)} · Lección ${pad(L.n)}: ${esc(L.titulo)}</h1>
    <div class="meta">${esc(a.nombre || "")} · ${esc(telCompleto(a))} ${a.email ? "· " + esc(a.email) : ""} · ${new Date().toLocaleDateString("es-CL")}${a.instructor ? " · Instructor/a: " + esc(a.instructor) : ""}</div>`;
  r.forEach(x => {
    if (x.seccion !== sec) { sec = x.seccion; h += `<h2>${esc(sec)}</h2>`; }
    h += `<div class="pq"><b>${esc(x.pregunta)}</b>${x.citas ? `<div class="c">${esc(x.citas)}</div>` : ""}<div class="a">${esc(x.respuesta)}</div></div>`;
  });
  $("#print").innerHTML = h;
  const t = document.title; document.title = `${pad(L.n)} ${cu.titulo} - ${a.nombre || "respuestas"}`;
  window.print(); setTimeout(() => { document.title = t; }, 800);
}

route(); vaciarCola();
})();
