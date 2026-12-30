/* Apuntes de estética — la belleza en el pensamiento griego */
(function () {
  "use strict";

  var anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  /* Barra de progreso y botón volver arriba */
  var progreso = document.getElementById("progreso");
  var volver = document.getElementById("volver");
  function alDesplazar() {
    var alto = document.documentElement.scrollHeight - window.innerHeight;
    var avance = alto > 0 ? (window.scrollY / alto) * 100 : 0;
    if (progreso) progreso.style.width = avance + "%";
    if (volver) volver.style.display = window.scrollY > 500 ? "block" : "none";
  }
  window.addEventListener("scroll", alDesplazar, { passive: true });
  alDesplazar();
  if (volver) {
    volver.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Menú Temas: cerrar al elegir una sección */
  var menu = document.getElementById("menu-temas");
  if (menu) {
    menu.querySelectorAll("a").forEach(function (enlace) {
      enlace.addEventListener("click", function () { menu.open = false; });
    });
  }

  /* Modo oscuro */
  var botonOscuro = document.getElementById("modo-oscuro");
  if (botonOscuro) {
    botonOscuro.addEventListener("click", function () {
      var oscuro = document.body.classList.toggle("oscuro");
      botonOscuro.setAttribute("aria-pressed", oscuro ? "true" : "false");
      botonOscuro.textContent = oscuro ? "☀ Claro" : "☾ Oscuro";
    });
  }

  /* Tamaño de letra A− / A+ */
  var tamano = 1.125;
  function aplicarTamano() {
    document.documentElement.style.setProperty("--tamano", tamano + "rem");
  }
  var menos = document.getElementById("letra-menos");
  var mas = document.getElementById("letra-mas");
  if (menos) menos.addEventListener("click", function () {
    tamano = Math.max(0.95, +(tamano - 0.0625).toFixed(4)); aplicarTamano();
  });
  if (mas) mas.addEventListener("click", function () {
    tamano = Math.min(1.5, +(tamano + 0.0625).toFixed(4)); aplicarTamano();
  });

  /* Copiar texto (idea central y código) */
  function copiar(texto, boton, etiqueta) {
    function listo() {
      var antes = boton.textContent;
      boton.textContent = "¡Copiado!";
      setTimeout(function () { boton.textContent = etiqueta || antes; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(listo, function () { respaldo(); });
    } else { respaldo(); }
    function respaldo() {
      var area = document.createElement("textarea");
      area.value = texto;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); listo(); } catch (e) { /* sin portapapeles */ }
      document.body.removeChild(area);
    }
  }
  document.querySelectorAll("[data-copiar]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      var destino = document.querySelector(boton.getAttribute("data-copiar"));
      if (destino) copiar(destino.textContent.trim(), boton, boton.textContent);
    });
  });

  /* Buscador con resaltado y conteo */
  var entrada = document.getElementById("buscar");
  var conteo = document.getElementById("conteo");
  var limpiar = document.getElementById("limpiar-busqueda");
  var contenido = document.getElementById("contenido");

  function quitarResaltado() {
    contenido.querySelectorAll("mark").forEach(function (marca) {
      marca.replaceWith(document.createTextNode(marca.textContent));
    });
    contenido.normalize();
  }
  function buscar() {
    quitarResaltado();
    var texto = entrada.value.trim();
    if (texto.length < 2) { conteo.textContent = ""; return; }
    var buscado = texto.toLowerCase();
    var total = 0;
    var nodos = [];
    var caminante = document.createTreeWalker(contenido, NodeFilter.SHOW_TEXT, {
      acceptNode: function (nodo) {
        var padre = nodo.parentElement;
        if (!padre || padre.closest("script,style,pre,.codigo,.buscador")) {
          return NodeFilter.FILTER_REJECT;
        }
        return nodo.nodeValue.toLowerCase().indexOf(buscado) !== -1
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    while (caminante.nextNode()) nodos.push(caminante.currentNode);
    nodos.forEach(function (nodo) {
      var valor = nodo.nodeValue;
      var minusculas = valor.toLowerCase();
      var fragmento = document.createDocumentFragment();
      var desde = 0, pos;
      while ((pos = minusculas.indexOf(buscado, desde)) !== -1) {
        fragmento.appendChild(document.createTextNode(valor.slice(desde, pos)));
        var marca = document.createElement("mark");
        marca.textContent = valor.slice(pos, pos + buscado.length);
        fragmento.appendChild(marca);
        total++;
        desde = pos + buscado.length;
      }
      fragmento.appendChild(document.createTextNode(valor.slice(desde)));
      nodo.replaceWith(fragmento);
    });
    conteo.textContent = total === 0
      ? "Sin resultados para «" + texto + "»."
      : total + (total === 1 ? " resultado" : " resultados") + " para «" + texto + "».";
  }
  if (entrada) entrada.addEventListener("input", buscar);
  if (limpiar) limpiar.addEventListener("click", function () {
    entrada.value = ""; quitarResaltado(); conteo.textContent = ""; entrada.focus();
  });

  /* Pestañas de código: ver, copiar y descargar */
  var pestanas = document.querySelectorAll(".codigo .pestanas button");
  pestanas.forEach(function (boton) {
    boton.addEventListener("click", function () {
      pestanas.forEach(function (b) { b.setAttribute("aria-selected", "false"); });
      boton.setAttribute("aria-selected", "true");
      document.querySelectorAll(".codigo .panel").forEach(function (panel) {
        panel.hidden = panel.id !== boton.getAttribute("data-panel");
      });
    });
  });
  document.querySelectorAll("[data-copiar-codigo]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      var pre = document.getElementById(boton.getAttribute("data-copiar-codigo"));
      if (pre) copiar(pre.textContent, boton, boton.textContent);
    });
  });
  document.querySelectorAll("[data-descargar]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      var pre = document.getElementById(boton.getAttribute("data-descargar"));
      if (!pre) return;
      var blob = new Blob([pre.textContent], { type: "text/plain;charset=utf-8" });
      var enlace = document.createElement("a");
      enlace.href = URL.createObjectURL(blob);
      enlace.download = boton.getAttribute("data-nombre") || "codigo.txt";
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
      setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 1000);
    });
  });
})();
