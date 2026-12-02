(function () {
  "use strict";
  var C = window.CATALOGO;
  var pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
  var NIVELES = [
    { id: "bajo", etiqueta: "Bajo" },
    { id: "medio", etiqueta: "Medio" },
    { id: "alto", etiqueta: "Alto" }
  ];
  var ICONO_EXTERNO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  function el(tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }

  function total(ids) {
    return ids.reduce(function (s, id) { return s + C.productos[id].precio; }, 0);
  }

  function estrellas(p) {
    var s = el("span", "estrellas");
    var b = el("b", null, "★ ");
    s.appendChild(b);
    s.appendChild(document.createTextNode(p.calificacion.toFixed(1) + (p.resenas ? " (" + p.resenas.toLocaleString("es-CO") + ")" : "")));
    return s;
  }

  function boton(p) {
    if (p.enlace) {
      var a = el("a", "boton");
      a.href = p.enlace;
      a.target = "_blank";
      a.rel = "sponsored noopener";
      a.appendChild(document.createTextNode("Ver en Mercado Libre"));
      a.insertAdjacentHTML("beforeend", ICONO_EXTERNO);
      return a;
    }
    var b = el("span", "boton boton-off", "Enlace pronto");
    b.setAttribute("aria-disabled", "true");
    return b;
  }

  function tarjeta(id) {
    var p = C.productos[id];
    var t = el("article", "tarjeta");
    var arriba = el("div");

    var visual = el("div", "visual");
    var ic = el("span", "visual-icono", p.icono || "🛒");
    ic.setAttribute("aria-hidden", "true");
    visual.appendChild(ic);
    if (p.insignias && p.insignias.length) {
      var ins = el("div", "insignias");
      p.insignias.forEach(function (x) {
        ins.appendChild(el("span", "insignia" + (x === "Envío Full" ? " insignia-full" : ""), x));
      });
      visual.appendChild(ins);
    }
    arriba.appendChild(visual);
    arriba.appendChild(el("h3", "nombre", p.nombre));

    var meta = el("div", "meta");
    meta.appendChild(el("span", "precio", pesos.format(p.precio)));
    if (p.calificacion) meta.appendChild(estrellas(p));
    arriba.appendChild(meta);
    // Precio revisado en otra fecha que la general del catálogo: se dice en la tarjeta (nunca se presume vigente).
    if (p.precioAl) {
      var f = p.precioAl.split("-");
      arriba.appendChild(el("p", "precio-al", "Precio al " + f[2] + "/" + f[1] + "/" + f[0]));
    }

    t.appendChild(arriba);
    t.appendChild(boton(p));
    return t;
  }

  function rejilla(ids) {
    var g = el("div", "rejilla");
    ids.forEach(function (id) { g.appendChild(tarjeta(id)); });
    return g;
  }

  function piezaGrande(id) {
    var p = C.productos[id];
    var c = el("div", "pieza-grande");
    var ic = el("div", "pieza-icono", p.icono || "🛒");
    ic.setAttribute("aria-hidden", "true");
    c.appendChild(ic);
    var info = el("div", "pieza-info");
    info.appendChild(el("span", "pieza-etiqueta", "Si vas a renovar en serio"));
    info.appendChild(el("p", "pieza-nombre", p.nombre));
    var meta = el("div", "meta");
    meta.appendChild(el("span", "precio", pesos.format(p.precio)));
    if (p.calificacion) meta.appendChild(estrellas(p));
    info.appendChild(meta);
    c.appendChild(info);
    c.appendChild(boton(p));
    return c;
  }

  function cabecera(titulo, desc, extra) {
    var h = el("header", "kit-cabecera");
    var izq = el("div");
    izq.appendChild(el("h2", "kit-titulo", titulo));
    if (desc) izq.appendChild(el("p", "kit-desc", desc));
    h.appendChild(izq);
    if (extra) h.appendChild(extra);
    return h;
  }

  function kit(k) {
    var s = el("article", "kit");
    var selector = el("div", "niveles");
    selector.setAttribute("role", "group");
    selector.setAttribute("aria-label", "Presupuesto de " + k.titulo);
    var zona = el("div");

    function mostrar(nivel, b) {
      Array.prototype.forEach.call(selector.children, function (x) {
        x.classList.remove("activo");
        x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("activo");
      b.setAttribute("aria-pressed", "true");
      zona.replaceChildren(rejilla(k.niveles[nivel.id]));
    }

    var primero = null;
    NIVELES.forEach(function (nivel) {
      if (!k.niveles[nivel.id]) return;
      var b = el("button", "nivel");
      b.type = "button";
      var nom = el("span", "nivel-nombre");
      nom.appendChild(el("span", "punto punto-" + nivel.id));
      nom.appendChild(document.createTextNode(nivel.etiqueta));
      b.appendChild(nom);
      b.appendChild(el("span", "nivel-total", pesos.format(total(k.niveles[nivel.id]))));
      b.addEventListener("click", function () { mostrar(nivel, b); });
      selector.appendChild(b);
      if (!primero) primero = [nivel, b];
    });

    s.appendChild(cabecera(k.titulo, k.descripcion, selector));
    s.appendChild(zona);
    if (primero) mostrar(primero[0], primero[1]);
    if (k.piezaGrande) s.appendChild(piezaGrande(k.piezaGrande));
    return s;
  }

  function grupo(g) {
    var s = el("article", "kit");
    s.appendChild(cabecera(g.titulo, g.descripcion));
    s.appendChild(rejilla(g.productos));
    return s;
  }

  function seccion(sec) {
    var cont = el("section", "seccion");
    cont.id = "panel-" + sec.id;
    cont.setAttribute("role", "tabpanel");
    (sec.kits || []).forEach(function (k) { cont.appendChild(kit(k)); });
    (sec.grupos || []).forEach(function (g) { cont.appendChild(grupo(g)); });
    return cont;
  }

  function iniciar() {
    var nav = document.getElementById("pestanas");
    var main = document.getElementById("contenido");
    function valido(id) { return C.secciones.some(function (s) { return s.id === id; }); }
    var inicial = (location.hash || "").replace("#", "");
    if (!valido(inicial)) inicial = C.secciones[0].id;

    function activar(id) {
      Array.prototype.forEach.call(nav.children, function (b) {
        var on = b.dataset.id === id;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.classList.toggle("activo", on);
      });
      var sec = C.secciones.filter(function (s) { return s.id === id; })[0];
      main.replaceChildren(seccion(sec));
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    }

    C.secciones.forEach(function (sec) {
      var b = el("button", "pestana", sec.titulo);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.dataset.id = sec.id;
      b.addEventListener("click", function () { activar(sec.id); });
      nav.appendChild(b);
    });
    activar(inicial);
    window.addEventListener("hashchange", function () {
      var id = (location.hash || "").replace("#", "");
      if (valido(id)) activar(id);
    });

    var f = C.actualizado.split("-");
    document.getElementById("fecha-precios").textContent =
      "Precios consultados el " + f[2] + "/" + f[1] + "/" + f[0] + ". Pueden cambiar: confirma el precio final en Mercado Libre.";
  }

  iniciar();
})();
