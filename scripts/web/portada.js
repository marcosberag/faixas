"use strict";

(async () => {
  const $ = id => document.getElementById(id);
  const normaliza = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const nivel = v => v == null ? 0 : v > 40 ? 5 : v > 25 ? 4 : v > 15 ? 3 : v > 8 ? 2 : 1;
  const elemento = (etiqueta, props = {}) => Object.assign(document.createElement(etiqueta), props);

  const TEXTOS = {
    es: {
      locale: "es-ES",
      title: "Faixas: arbolado en las franjas contra incendios de Pontevedra",
      metaDesc: "Estimación por parroquia del arbolado de especies no permitidas en las franjas de 50 m de Pontevedra, con LiDAR público y validación contra ortofoto.",
      saltar: "Saltar al contenido",
      navAria: "Principal",
      idiomaAria: "Idioma",
      navMetodo: "Método",
      navValidacion: "Validación",
      abrirMapa: "Abrir el mapa",
      h1: "Arbolado en las franjas de 50\u00a0m de Pontevedra",
      subtitulo: "La Ley 3/2007 obliga a retirar eucaliptos, determinados pinos y acacias en los 50 metros alrededor de núcleos y viviendas. Estimación provincial con LiDAR público:",
      totalTexto: "4.770–8.141",
      hectareas: "hectáreas",
      buscarLabel: "Buscar parroquia o concello",
      buscarPlaceholder: "Ej.: Ponteareas",
      sugerenciasAria: "Sugerencias de lugares",
      verMapa: "Ver en el mapa",
      salvedad: "Herramienta para priorizar inspección. No acredita infracciones ni identifica propietarios.",
      svgAria: "Mapa de Pontevedra dibujado solo con sus franjas de protección, coloreadas por hectáreas estimadas en cada parroquia",
      lecturaInicial: "Cada trazo es una franja oficial. Pasa el cursor para consultar una parroquia.",
      escalaAria: "Hectáreas estimadas por parroquia, punto medio",
      e1: "hasta 8", e2: "8 a 15", e3: "15 a 25", e4: "25 a 40", e5: "más de 40 ha",
      tMirada: "Ortofoto y altura LiDAR",
      pMirada: "El vuelo LiDAR público de 2024 mide la altura del dosel en celdas de 1\u00a0m². En este encuadre de 240\u00a0m en Mourentán (Arbo), las líneas amarillas marcan la franja de 50\u00a0m y el contorno rojo señala arbolado de más de 35\u00a0m, atribuido a eucalipto por el modelo.",
      alt0: "0 m", alt20: "20 m", alt40: "40 m o más",
      altLidar: "Altura del arbolado medida con LiDAR: masas de más de 35 metros dentro de la franja",
      altOrto: "Ortofoto del mismo encuadre en Mourentán: viviendas, huertas y masa arbolada",
      compararAria: "Comparar ortofoto y altura LiDAR",
      capOrto: "Ortofoto, septiembre de 2023",
      capLidar: "Altura LiDAR, 2024",
      tMedicion: "De la franja medida a las cotas",
      embudo1: "<b>38.601 ha</b> de franja oficial medida en 563 parroquias de 54 concellos (3.197 bloques LiDAR de 1\u00a0km²).",
      embudo2: "<b>12.709 ha</b> con arbolado desde 5,5\u00a0m, umbral calibrado contra ortofoto en 400 puntos.",
      embudo3: "<b>4.770–8.141 ha</b> de especies listadas, combinando inventario forestal (IFN 2010), serie Sentinel-2 2017–2026 y clasificador de copas donde supera la validación.",
      notaEmbudo: "La zona rayada refleja la incertidumbre en especie y detección. Son cotas del modelo, no un intervalo de confianza conjunto del 95\u00a0%.",
      tDonde: "Distribución por concello",
      tValidacion: "Validación fuera de muestra",
      pValidacion: "Se comprobaron a ciegas 150 puntos nuevos de la provincia contra ortofoto. En torno a 80 de cada 100 detecciones del modelo corresponden a arbolado real.",
      dtFp: "Falsos positivos",
      ddFp: "20,1\u00a0% <small>IC95 12,8 a 28,0</small>",
      dtSens: "Sensibilidad",
      ddSens: "90,1\u00a0% <small>IC95 83,6 a 96,5</small>",
      notaValidacion: "De los 150 puntos, 134 los anotó una persona y 16 negativos claros los descartó un prefiltro de IA sin comprobación humana. La cifra mide detección de arbolado, no especie.",
      cienAria: "Cien cuadros: 80 aciertos y 20 falsos positivos",
      leySi: '<i class="si"></i>Con árbol',
      leyNo: '<i class="no"></i>Sin árbol',
      tFallos: "Métodos descartados",
      pFallos: "Pruebas evaluadas en la comarca piloto (A Paradanta) que quedaron fuera del producto por sus resultados en validación.",
      thMetodo: "Método", thMedido: "Medido", thMotivo: "Motivo de descarte",
      f1m: "Fenología estacional con Sentinel-2", f1v: "AUC 0,746",
      f1d: "Rendimiento inestable por zonas (0,30 a 0,93 fuera de muestra); impide calibrar una corrección.",
      f2m: "Regla de dos veranos para detectar cortas", f2v: "pierde 12 de 16",
      f2d: "El rebrote del eucalipto y la hierba recuperan el índice vegetal en un año.",
      f3m: "Avisos de corta posteriores al vuelo LiDAR", f3v: "1 de 13 confirmado",
      f3d: "La sequía produce caídas de verdor indistinguibles de una corta; avisos omitidos.",
      f4m: "Clasificación visual de especies en ortofoto", f4v: "0 de la lista",
      f4d: "Ninguna especie prohibida identificada a ojo en comarca de pino y eucalipto; se adoptó el inventario forestal.",
      tCierre: "Datos y código",
      pCierre: "Código, tablas CSV y notas metodológicas publicados en abierto para reproducción y revisión.",
      codigoMetodo: "Código y método",
      descargasAria: "Descargas",
      dlParroquia: "Ranking por parroquia (CSV)",
      dlConcello: "Ranking por concello (CSV)",
      dlPuntos: "Puntos de inspección (CSV)",
      pieAutor: "Elaboración: Marcos Bermejo Agenjo. Resultados del 14 de septiembre de 2026.",
      pieFuentes: 'LiDAR y ortofoto PNOA © IGN. Franjas e inventario forestal: Xunta de Galicia. <a href="https://github.com/marcosberag/faixas/blob/main/LICENSE-DATOS.md">Datos derivados: CC BY 4.0 y fuentes</a>.',
      pieLimites: "Límites: LiDAR de 2024 e inventario de 2010; falta el filtro completo de edificios del Catastro; una zona sin datos no equivale a ausencia de riesgo.",
      errCarga: "No se ha podido cargar el mapa. Recarga la página.",
      sinMedicion: "sin medición",
      lecturaParroquia: (concello, cifra) => ` en ${concello}: ${cifra}`,
      cifraEst: (a, b) => `${a}–${b} ha estimadas`,
      tagConcello: "Concello",
      errVacio: "Escribe al menos dos letras.",
      errNoHallado: "No aparece en las franjas publicadas. Prueba con otro nombre.",
      concentracion: (n, total) => `La mitad de las hectáreas estimadas se concentra en ${n} de las ${total} parroquias. Cada barra muestra las cotas baja y alta; pulsa un concello para abrirlo en el mapa.`,
      verTodos: n => `Ver los ${n} concellos`,
      verTop: "Ver solo los 12 primeros",
      rangoCorto: (a, b) => `${a}–${b}`
    },
    en: {
      locale: "en-US",
      title: "Faixas: trees in Pontevedra's wildfire protection buffers",
      metaDesc: "Parish-level estimate of listed tree species inside Pontevedra's 50 m wildfire protection buffers, from public LiDAR and aerial photo validation.",
      saltar: "Skip to content",
      navAria: "Primary",
      idiomaAria: "Language",
      navMetodo: "Method",
      navValidacion: "Validation",
      abrirMapa: "Open map",
      h1: "Trees in Pontevedra's 50\u00a0m wildfire buffers",
      subtitulo: "Galicia's Law 3/2007 requires removing eucalyptus, specified pines, and acacias within 50 meters of settlements and homes. Provincial estimate from public LiDAR:",
      totalTexto: "4,770–8,141",
      hectareas: "hectares",
      buscarLabel: "Search parish or municipality",
      buscarPlaceholder: "e.g., Ponteareas",
      sugerenciasAria: "Place suggestions",
      verMapa: "Open on map",
      salvedad: "For prioritizing field inspections. Does not establish violations or identify landowners.",
      svgAria: "Map of Pontevedra drawn solely from its official wildfire buffers, shaded by estimated hectares per parish",
      lecturaInicial: "Each shape is an official buffer. Hover to inspect a parish.",
      escalaAria: "Estimated hectares per parish, midpoint",
      e1: "up to 8", e2: "8 to 15", e3: "15 to 25", e4: "25 to 40", e5: "over 40 ha",
      tMirada: "Aerial imagery and LiDAR height",
      pMirada: "Public 2024 LiDAR measures canopy height at 1\u00a0m² resolution. In this 240\u00a0m frame in Mourentán (Arbo), yellow lines mark the 50\u00a0m buffer and red outlines mark canopy over 35\u00a0m, attributed to eucalyptus by the model.",
      alt0: "0 m", alt20: "20 m", alt40: "40 m or more",
      altLidar: "Canopy height measured by LiDAR: stands over 35 meters crossing the protection buffer",
      altOrto: "Aerial photo of the same frame in Mourentán: houses, gardens, and dense tree cover",
      compararAria: "Compare aerial imagery and LiDAR height",
      capOrto: "Aerial photo, September 2023",
      capLidar: "LiDAR height, 2024",
      tMedicion: "From measured buffer to bounds",
      embudo1: "<b>38,601 ha</b> of official buffer measured across 563 parishes in 54 municipalities (3,197 1\u00a0km² LiDAR tiles).",
      embudo2: "<b>12,709 ha</b> with tree canopy ≥\u00a05.5\u00a0m, threshold calibrated against aerial imagery on 400 points.",
      embudo3: "<b>4,770–8,141 ha</b> of listed species, combining the 2010 forest inventory (IFN), 2017–2026 Sentinel-2 series, and a crown classifier where validated.",
      notaEmbudo: "The hatched band reflects uncertainty in species and detection. These are model bounds, not a joint 95% confidence interval.",
      tDonde: "Distribution by municipality",
      tValidacion: "Out-of-sample validation",
      pValidacion: "150 new points across the province were checked blind against aerial imagery. Roughly 80 of every 100 model detections correspond to real trees.",
      dtFp: "False positives",
      ddFp: "20.1% <small>95% CI 12.8 to 28.0</small>",
      dtSens: "Sensitivity",
      ddSens: "90.1% <small>95% CI 83.6 to 96.5</small>",
      notaValidacion: "Of the 150 points, 134 were labeled by a human and 16 clear negatives were screened out by an AI pre-filter without human review. This measures tree detection, not species.",
      cienAria: "One hundred squares: 80 true positives and 20 false positives",
      leySi: '<i class="si"></i>Tree present',
      leyNo: '<i class="no"></i>No tree',
      tFallos: "Discarded methods",
      pFallos: "Approaches tested in the pilot district (A Paradanta) and excluded from the product based on validation results.",
      thMetodo: "Method", thMedido: "Measured", thMotivo: "Reason for exclusion",
      f1m: "Seasonal phenology with Sentinel-2", f1v: "AUC 0.746",
      f1d: "Unstable performance across zones (0.30 to 0.93 out-of-sample); prevents calibrating a correction.",
      f2m: "Two-summer rule for logging detection", f2v: "misses 12 of 16",
      f2d: "Eucalyptus resprouting and grass restore the vegetation index within a year.",
      f3m: "Post-LiDAR clearing alerts", f3v: "1 of 13 confirmed",
      f3d: "Drought causes greenness drops indistinguishable from clearing; alerts omitted.",
      f4m: "Visual species labeling on aerial photos", f4v: "0 listed species",
      f4d: "No prohibited species identified visually in a pine and eucalyptus district; switched to forest inventory.",
      tCierre: "Data and code",
      pCierre: "Open code, CSV tables, and methodological notes published for reproduction and review.",
      codigoMetodo: "Code and method",
      descargasAria: "Downloads",
      dlParroquia: "Parish ranking (CSV)",
      dlConcello: "Municipality ranking (CSV)",
      dlPuntos: "Inspection points (CSV)",
      pieAutor: "Author: Marcos Bermejo Agenjo. Results as of 14 September 2026.",
      pieFuentes: 'PNOA LiDAR and aerial imagery © IGN. Buffers and forest inventory: Xunta de Galicia. <a href="https://github.com/marcosberag/faixas/blob/main/LICENSE-DATOS.md">Derived data: CC BY 4.0 and sources</a>.',
      pieLimites: "Limitations: 2024 LiDAR and 2010 forest inventory; incomplete provincial Cadastre building filter; unmapped areas do not imply zero risk.",
      errCarga: "Could not load the map. Please reload the page.",
      sinMedicion: "no measurement",
      lecturaParroquia: (concello, cifra) => ` in ${concello}: ${cifra}`,
      cifraEst: (a, b) => `${a}–${b} est. ha`,
      tagConcello: "Municipality",
      errVacio: "Type at least two letters.",
      errNoHallado: "Not found in the published buffers. Try another name.",
      concentracion: (n, total) => `Half of the estimated hectares fall in ${n} of ${total} parishes. Each bar spans the low and high bounds; select a municipality to open it on the map.`,
      verTodos: n => `Show all ${n} municipalities`,
      verTop: "Show top 12 only",
      rangoCorto: (a, b) => `${a}–${b}`
    }
  };

  function idiomaInicial() {
    const p = new URLSearchParams(location.search).get("lang");
    if (p === "en" || p === "es") {
      try { localStorage.setItem("faixas_lang", p); } catch {}
      return p;
    }
    try {
      const guardado = localStorage.getItem("faixas_lang");
      if (guardado === "en" || guardado === "es") return guardado;
    } catch {}
    return "es";
  }

  let lang = idiomaInicial();
  const T = () => TEXTOS[lang];
  const fmt = v => Number(v).toLocaleString(T().locale, { maximumFractionDigits: 0, useGrouping: "always" });
  const destino = (concello, parroquia) => {
    const params = new URLSearchParams();
    if (concello) params.set("concello", concello);
    if (parroquia) params.set("parroquia", parroquia);
    if (lang === "en") params.set("lang", "en");
    const q = params.toString();
    return q ? `mapa.html?${q}` : "mapa.html";
  };

  let datos, manifest, activa, filasConcellos = [], nMitad = 0, totalMedios = 0, mostrandoTodos = false;
  let catalogo = [], sugerenciasVisibles = [], indiceActivo = -1;

  function actualizaEnlaces() {
    $("inicio-link").href = lang === "en" ? "./?lang=en" : "./";
    for (const a of document.querySelectorAll(".mapa-link")) a.href = destino();
    for (const li of filasConcellos) {
      const a = li.firstChild;
      a.href = destino(a.dataset.concello);
      a.lastChild.textContent = T().rangoCorto(fmt(a.dataset.min), fmt(a.dataset.max));
    }
  }

  function pintaLectura() {
    if (!activa || !datos) {
      $("lectura").textContent = T().lecturaInicial;
      return;
    }
    const [nombre, concello, min, max] = datos.parroquias[activa.dataset.i];
    const cifra = min == null ? T().sinMedicion : T().cifraEst(fmt(min), fmt(max));
    $("lectura").replaceChildren(elemento("b", { textContent: nombre }), T().lecturaParroquia(concello, cifra));
  }

  function pintaConcentracion() {
    if (!totalMedios) return;
    $("concentracion").textContent = T().concentracion(nMitad, totalMedios);
    $("todos").textContent = mostrandoTodos ? T().verTop : T().verTodos(filasConcellos.length);
  }

  function aplicaIdioma(nuevo, actualizaUrl = false) {
    lang = nuevo;
    const t = T();
    document.documentElement.lang = lang;
    document.title = t.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t.metaDesc);
    $("total").textContent = t.totalTexto;
    for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t[el.dataset.i18n];
    for (const el of document.querySelectorAll("[data-i18n-html]")) el.innerHTML = t[el.dataset.i18nHtml];
    for (const el of document.querySelectorAll("[data-i18n-aria]")) el.setAttribute("aria-label", t[el.dataset.i18nAria]);
    for (const el of document.querySelectorAll("[data-i18n-placeholder]")) el.setAttribute("placeholder", t[el.dataset.i18nPlaceholder]);
    for (const el of document.querySelectorAll("[data-i18n-alt]")) el.setAttribute("alt", t[el.dataset.i18nAlt]);
    for (const b of document.querySelectorAll(".idioma button")) b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    actualizaEnlaces();
    pintaLectura();
    pintaConcentracion();
    if (!$("sugerencias").hidden) actualizaSugerencias();
    $("aviso-busqueda").textContent = "";
    try { localStorage.setItem("faixas_lang", lang); } catch {}
    if (actualizaUrl) {
      const url = new URL(location.href);
      if (lang === "en") url.searchParams.set("lang", "en"); else url.searchParams.delete("lang");
      history.replaceState(null, "", url);
    }
  }

  for (const b of document.querySelectorAll(".idioma button")) {
    b.addEventListener("click", () => { if (b.dataset.lang !== lang) aplicaIdioma(b.dataset.lang, true); });
  }

  // Comparador y cuadrícula no dependen de los datos.
  const comparador = $("comparador");
  comparador.querySelector("input").addEventListener("input", e =>
    comparador.style.setProperty("--x", `${e.target.value}%`));
  $("cien").append(...Array.from({ length: 100 }, (_, i) => elemento("i", { className: i < 80 ? "" : "no" })));
  aplicaIdioma(lang);

  // Buscador con autocompletado propio (>= 2 caracteres, máx. 6 sugerencias, teclado).
  const input = $("lugar"), listaSug = $("sugerencias");
  function cierraSugerencias() {
    listaSug.hidden = true;
    listaSug.replaceChildren();
    sugerenciasVisibles = [];
    indiceActivo = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function marcaActiva(idx) {
    indiceActivo = idx;
    const items = listaSug.children;
    for (let i = 0; i < items.length; i++) items[i].setAttribute("aria-selected", String(i === idx));
    if (idx >= 0 && items[idx]) input.setAttribute("aria-activedescendant", items[idx].id);
    else input.removeAttribute("aria-activedescendant");
  }
  function buscaCoincidencias(q) {
    const grupos = [[], [], [], []];
    for (const item of catalogo) {
      if (item.tipo === "c" && item.norm.startsWith(q)) grupos[0].push(item);
      else if (item.tipo === "p" && item.norm.startsWith(q)) grupos[1].push(item);
      else if (item.palabras.some(w => w.startsWith(q))) grupos[2].push(item);
      else if (item.todo.includes(q)) grupos[3].push(item);
    }
    return grupos.flat().slice(0, 6);
  }
  function actualizaSugerencias() {
    const q = normaliza(input.value);
    $("aviso-busqueda").textContent = "";
    if (q.length < 2 || !catalogo.length) return cierraSugerencias();
    sugerenciasVisibles = buscaCoincidencias(q);
    if (!sugerenciasVisibles.length) return cierraSugerencias();
    const frag = document.createDocumentFragment();
    sugerenciasVisibles.forEach((item, i) => {
      const li = elemento("li", { id: `sug-${i}`, role: "option" });
      li.setAttribute("aria-selected", "false");
      li.append(
        elemento("span", { textContent: item.etiqueta }),
        elemento("small", { textContent: item.tipo === "c" ? T().tagConcello : item.concello })
      );
      li.addEventListener("mousedown", e => { e.preventDefault(); location.href = destino(item.concello, item.parroquia); });
      frag.append(li);
    });
    listaSug.replaceChildren(frag);
    listaSug.hidden = false;
    indiceActivo = -1;
    input.setAttribute("aria-expanded", "true");
    input.removeAttribute("aria-activedescendant");
  }
  input.addEventListener("input", actualizaSugerencias);
  input.addEventListener("blur", cierraSugerencias);
  input.addEventListener("keydown", e => {
    if (listaSug.hidden || !sugerenciasVisibles.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      marcaActiva((indiceActivo + 1) % sugerenciasVisibles.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      marcaActiva(indiceActivo <= 0 ? sugerenciasVisibles.length - 1 : indiceActivo - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      cierraSugerencias();
    } else if (e.key === "Enter" && indiceActivo >= 0) {
      e.preventDefault();
      const item = sugerenciasVisibles[indiceActivo];
      location.href = destino(item.concello, item.parroquia);
    }
  });
  $("busqueda").addEventListener("submit", e => {
    e.preventDefault();
    const q = normaliza(input.value);
    if (q.length < 2) { $("aviso-busqueda").textContent = T().errVacio; return; }
    const exacto = catalogo.find(i => i.norm === q || i.todo === q);
    const elegido = exacto ?? buscaCoincidencias(q)[0];
    if (elegido) location.href = destino(elegido.concello, elegido.parroquia);
    else $("aviso-busqueda").textContent = T().errNoHallado;
  });

  try {
    [datos, manifest] = await Promise.all(["portada.json", "manifest.json"].map(async url => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.json();
    }));
  } catch (error) {
    console.error(error);
    $("lectura").textContent = T().errCarga;
    return;
  }

  // Catálogo para el buscador (sin tildes ni mayúsculas).
  const palabrasDe = s => normaliza(s).split(/[\s,()/-]+/).filter(Boolean);
  for (const c of manifest.concellos) {
    const n = normaliza(c.concello);
    catalogo.push({ tipo: "c", etiqueta: c.concello, concello: c.concello, parroquia: "", norm: n, todo: n, palabras: palabrasDe(c.concello) });
  }
  for (const [nombre, concello] of datos.parroquias) {
    const n = normaliza(nombre), todo = normaliza(`${nombre} ${concello}`);
    catalogo.push({ tipo: "p", etiqueta: nombre, concello, parroquia: nombre, norm: n, todo, palabras: [...palabrasDe(nombre), ...palabrasDe(concello)] });
  }

  // Provincia dibujada solo con sus franjas.
  const svg = $("provincia"), NS = "http://www.w3.org/2000/svg";
  svg.setAttribute("viewBox", `0 0 ${datos.ancho} ${datos.alto}`);
  const trazos = datos.parroquias.map(([, , min, max, d], i) => {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("class", `n${nivel(min == null ? null : (min + max) / 2)}`);
    path.dataset.i = i;
    return path;
  });
  svg.append(...trazos);
  const lee = e => {
    const path = e.target.closest("path");
    if (!path || path === activa) return;
    activa?.classList.remove("activa");
    activa = path; path.classList.add("activa");
    pintaLectura();
  };
  svg.addEventListener("pointerover", lee);
  svg.addEventListener("click", e => {
    const path = e.target.closest("path");
    if (!path) return;
    if (matchMedia("(hover: none)").matches && path !== activa) return lee(e);
    const [nombre, concello] = datos.parroquias[path.dataset.i];
    location.href = destino(concello, nombre);
  });

  // Concentración: cuántas parroquias suman la mitad del punto medio.
  const medios = datos.parroquias.filter(p => p[2] != null).map(p => (p[2] + p[3]) / 2).sort((a, b) => b - a);
  const mitad = medios.reduce((a, b) => a + b, 0) / 2;
  let suma = 0;
  while (suma < mitad) suma += medios[nMitad++];
  totalMedios = medios.length;

  const tope = Math.ceil(Math.max(...manifest.concellos.map(c => c.ha_prohibida_max)) / 100) * 100;
  const pc = v => `${v / tope * 100}%`;
  for (let v = 0; v <= tope; v += 100) {
    const marca = elemento("span", { textContent: v === tope ? `${v} ha` : String(v) });
    marca.style.left = pc(v);
    $("marcas").append(marca);
  }
  filasConcellos = manifest.concellos.map(c => {
    const li = elemento("li"), a = elemento("a", { href: destino(c.concello) });
    a.dataset.concello = c.concello;
    a.dataset.min = c.ha_prohibida_min;
    a.dataset.max = c.ha_prohibida_max;
    const pista = elemento("span", { className: "pista" });
    pista.style.setProperty("--min", pc(c.ha_prohibida_min));
    pista.style.setProperty("--max", pc(c.ha_prohibida_max));
    pista.append(elemento("i"));
    a.append(elemento("span", { textContent: c.concello }), pista,
      elemento("span", { textContent: T().rangoCorto(fmt(c.ha_prohibida_min), fmt(c.ha_prohibida_max)) }));
    li.append(a);
    return li;
  });
  $("concellos").append(...filasConcellos);
  const boton = $("todos");
  const muestra = todos => {
    mostrandoTodos = todos;
    filasConcellos.forEach((li, i) => { li.hidden = !todos && i >= 12; });
    boton.setAttribute("aria-expanded", String(todos));
    pintaConcentracion();
  };
  boton.addEventListener("click", () => muestra(!mostrandoTodos));
  muestra(false);
})();
