"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  const normaliza = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const color = v => v == null ? "#c3cbc7" : v > 40 ? "#74183a" :
    v > 25 ? "#c04427" : v > 15 ? "#dd8a2e" : v > 8 ? "#c7b24a" : "#7fa995";

  const TEXTOS = {
    es: {
      locale: "es-ES",
      title: "Faixas: mapa de Pontevedra",
      metaDesc: "Mapa de las franjas de protección contra incendios de Pontevedra con la estimación de arbolado por parroquia y concello.",
      saltar: "Ir a la consulta por concello",
      srTitulo: "Mapa de Pontevedra",
      navAria: "Principal",
      idiomaAria: "Idioma",
      todaProvincia: "Toda la provincia",
      sobreEstudio: "Sobre el estudio",
      asideAria: "Consulta y resultados",
      concelloLabel: "Concello",
      todaPontevedra: "Toda Pontevedra",
      buscarLabel: "Buscar parroquia o concello",
      buscarPlaceholder: "Buscar parroquia",
      sugerenciasAria: "Sugerencias",
      cargandoResultados: "Cargando resultados…",
      listaCab: "Parroquias por hectáreas estimadas",
      rankingAria: "Ranking de parroquias",
      ayudaTitulo: "Cómo leer este mapa",
      ayuda1: "Estima arbolado de especies incluidas en la norma dentro de las franjas oficiales. Sirve para priorizar inspección. <strong>No acredita una infracción.</strong>",
      ayuda2: "Las dos cifras son cotas del modelo, no un intervalo de confianza conjunto. El color y el orden usan su punto medio en hectáreas, no la proporción de franja afectada.",
      ayuda3: "LiDAR de 2024, inventario forestal (IFN) de 2010 y clasificador de copas solo donde valida. Resultados del 14 de septiembre de 2026. La ortofoto de fondo es la que sirve hoy el IGN y puede ser de otra fecha.",
      ayuda4: "En la provincia falta el filtro completo de edificios del Catastro. Las manchas son orientativas y están simplificadas. Los puntos señalan arbolado medido; su especie y su estado actual requieren comprobación.",
      ayuda5: "El dosel de más de 35 m se atribuye a eucalipto por una regla de altura: es un supuesto del modelo, no una identificación validada. «Persistente» significa sin evento detectado en 2017–2026; no comprueba 2010–2017.",
      ayuda6: "La cobertura corresponde a las franjas publicadas por la Xunta. Un lugar sin datos no equivale a ausencia de riesgo. Los puntos son una selección para inspección, pueden solaparse y no deben sumarse.",
      ayudaCodigo: "Método, código y limitaciones",
      dlParroquia: "Ranking por parroquia (CSV)",
      dlConcello: "Ranking por concello (CSV)",
      dlPuntos: "Puntos de inspección (CSV)",
      ayudaLicencia: 'Elaboración: Marcos Bermejo Agenjo. LiDAR y ortofoto © IGN; franjas e IFN: Xunta de Galicia. <a href="https://github.com/marcosberag/faixas/blob/main/LICENSE-DATOS.md" target="_blank" rel="noopener">Datos derivados: CC BY 4.0 y fuentes</a>',
      vistaAria: "Mapa interactivo de Pontevedra",
      mapaAria: "Franjas por parroquia; el listado ofrece los mismos resultados",
      cargandoMapa: "Cargando mapa…",
      leyendaTitulo: "Hectáreas por parroquia",
      sd: "s/d",
      det35: '<i class="punto" style="border-color:#b01657"></i>Dosel &gt;35 m',
      detIfn: '<i class="punto" style="border-color:#c65f0a"></i>Según inventario',
      detCopas: '<i class="punto" style="border-color:#3154b5"></i>Disperso clasificado',
      tipos: {
        eucaliptal_35m: "Dosel de más de 35 m",
        rodal_ifn: "Especie según inventario forestal",
        disperso_copas: "Arbolado disperso clasificado"
      },
      tagConcello: "Concello",
      puestoDe: (n, tot) => `, puesto ${n} de ${tot}`,
      haEst: "ha estimadas",
      dtFranja: "Franja medida",
      dtArbolado: "Arbolado detectado",
      dt35: "Dosel >35 m",
      sinResultado: "Franja oficial sin resultado medido. No equivale a riesgo cero.",
      notaParroquia: "Estimación para priorizar inspección. No acredita infracción ni identifica propietarios.",
      nota35: "El modelo atribuye este dosel a eucalipto por su altura. La especie requiere comprobación.",
      notaIfn: (esp, fr) => `Especie principal según el inventario de 2010: ${esp}. Sin evento detectado en 2017–2026.${fr ? ` Proporción de especies incluidas en la norma según el inventario: ${fr}.` : ""}`,
      notaCopas: n => `${n ? `Grupo de ${n} copas` : "Copas"} clasificadas como especies incluidas en la norma, en una zona con validación espacial.`,
      dtGrupo: "Estimación del grupo",
      coordenadas: "Coordenadas",
      abrirMaps: "Abrir ubicación en mapas",
      notaPunto: "Punto sobre arbolado medido en 2024. Requiere comprobación de especie y estado actual. Las superficies pueden solaparse.",
      manchaTitulo: "Mancha de arbolado",
      manchaGrupo: (tipo, ha) => `${tipo}: ${ha} ha del grupo.`,
      notaMancha: "Contorno simplificado para visualización. No es una delimitación catastral ni acredita infracción.",
      resumenDesc: ha => `de árboles de especies incluidas en la norma, en ${ha} ha de franja medida. <strong>No acredita infracción.</strong>`,
      resultados: n => `${n} ${n === 1 ? "resultado" : "resultados"}`,
      sinResultados: "No hay parroquias con ese nombre en esta selección.",
      estadoZoom: "Acércate para ver puntos y manchas de arbolado.",
      estadoCapas: "Activa puntos o manchas en el selector de capas.",
      estadoCargando: "Cargando detalle de la zona…",
      estadoErrorParcial: "No se cargó parte del detalle. ",
      reintentar: "Reintentar",
      estadoPuntos: n => `${n} puntos en esta vista. Pulsa un punto o una franja para consultar su ficha.`,
      estadoFondo: "El fondo no responde. Prueba el otro mapa en el selector de capas.",
      capasBase: { mapa: "Mapa", orto: "Ortofoto PNOA (IGN)" },
      capasOverlay: { parroquias: "Franjas por parroquia", puntos: "Puntos de inspección", areas: "Manchas de arbolado" },
      validacionTxt: (fp, lo, hi) => `Validación provincial: aproximadamente un ${fp} % de falsos positivos del producto (IC95: ${lo}–${hi} %), con 150 puntos. No es una garantía para cada punto del mapa.`,
      errLeaflet: "No se ha podido cargar la biblioteca del mapa. Comprueba la conexión y recarga.",
      errDatos: "Los datos del mapa no coinciden con el ranking publicado.",
      errCargaHtml: 'No se han podido cargar los resultados. Recarga la página o <a href="ranking_final_pontevedra.csv">descarga el ranking por parroquia</a>.'
    },
    en: {
      locale: "en-US",
      title: "Faixas: Pontevedra map",
      metaDesc: "Interactive map of Pontevedra's wildfire protection buffers with estimated listed tree cover by parish and municipality.",
      saltar: "Skip to municipality filter",
      srTitulo: "Pontevedra map",
      navAria: "Primary",
      idiomaAria: "Language",
      todaProvincia: "Whole province",
      sobreEstudio: "About",
      asideAria: "Search and results",
      concelloLabel: "Municipality",
      todaPontevedra: "All of Pontevedra",
      buscarLabel: "Search parish or municipality",
      buscarPlaceholder: "Search parish",
      sugerenciasAria: "Suggestions",
      cargandoResultados: "Loading results…",
      listaCab: "Parishes by estimated hectares",
      rankingAria: "Parish ranking",
      ayudaTitulo: "How to read this map",
      ayuda1: "Estimates listed tree species inside official wildfire buffers to help prioritize field inspections. <strong>Does not establish a violation.</strong>",
      ayuda2: "The two numbers are model bounds, not a joint confidence interval. Color and rank use their midpoint in hectares, not the share of buffer affected.",
      ayuda3: "2024 LiDAR, 2010 forest inventory (IFN), and a crown classifier only where validated. Results as of 14 September 2026. Background aerial imagery is served live by IGN and may be from another date.",
      ayuda4: "The provincial Cadastre building filter is incomplete. Tree patches are approximate and simplified. Points mark measured trees; species and current status require field verification.",
      ayuda5: "Canopy above 35 m is attributed to eucalyptus by a height rule: a model assumption, not a verified species ID. “Persistent” means no change event detected in 2017–2026; 2010–2017 is unchecked.",
      ayuda6: "Coverage matches the official buffers published by Xunta de Galicia. Unmapped areas do not imply zero risk. Inspection points may overlap and should not be summed.",
      ayudaCodigo: "Method, code, and limitations",
      dlParroquia: "Parish ranking (CSV)",
      dlConcello: "Municipality ranking (CSV)",
      dlPuntos: "Inspection points (CSV)",
      ayudaLicencia: 'Author: Marcos Bermejo Agenjo. LiDAR and aerial imagery © IGN; buffers and IFN: Xunta de Galicia. <a href="https://github.com/marcosberag/faixas/blob/main/LICENSE-DATOS.md" target="_blank" rel="noopener">Derived data: CC BY 4.0 and sources</a>',
      vistaAria: "Interactive map of Pontevedra",
      mapaAria: "Buffers by parish; the sidebar list shows the same results",
      cargandoMapa: "Loading map…",
      leyendaTitulo: "Hectares per parish",
      sd: "n/a",
      det35: '<i class="punto" style="border-color:#b01657"></i>Canopy &gt;35 m',
      detIfn: '<i class="punto" style="border-color:#c65f0a"></i>Forest inventory',
      detCopas: '<i class="punto" style="border-color:#3154b5"></i>Classified scattered',
      tipos: {
        eucaliptal_35m: "Canopy over 35 m",
        rodal_ifn: "Species from forest inventory",
        disperso_copas: "Classified scattered trees"
      },
      tagConcello: "Municipality",
      puestoDe: (n, tot) => `, rank ${n} of ${tot}`,
      haEst: "est. ha",
      dtFranja: "Measured buffer",
      dtArbolado: "Detected tree cover",
      dt35: "Canopy >35 m",
      sinResultado: "Official buffer without measured result. Does not imply zero risk.",
      notaParroquia: "Estimate to prioritize field inspection. Does not establish violations or identify landowners.",
      nota35: "The model attributes this canopy to eucalyptus based on height. Species requires field verification.",
      notaIfn: (esp, fr) => `Main species in the 2010 inventory: ${esp}. No event detected in 2017–2026.${fr ? ` Share of listed species in inventory: ${fr}.` : ""}`,
      notaCopas: n => `${n ? `Cluster of ${n} crowns` : "Crowns"} classified as listed species in a spatially validated zone.`,
      dtGrupo: "Cluster estimate",
      coordenadas: "Coordinates",
      abrirMaps: "Open location in maps",
      notaPunto: "Point over tree cover measured in 2024. Species and current status require field check. Areas may overlap.",
      manchaTitulo: "Tree patch",
      manchaGrupo: (tipo, ha) => `${tipo}: ${ha} ha in cluster.`,
      notaMancha: "Simplified outline for display. Not a cadastral boundary and does not establish a violation.",
      resumenDesc: ha => `of listed tree species across ${ha} ha of measured buffer. <strong>Does not establish a violation.</strong>`,
      resultados: n => `${n} ${n === 1 ? "result" : "results"}`,
      sinResultados: "No parishes match that name in this selection.",
      estadoZoom: "Zoom in to view inspection points and tree patches.",
      estadoCapas: "Enable points or patches in the layer selector.",
      estadoCargando: "Loading local detail…",
      estadoErrorParcial: "Some detail failed to load. ",
      reintentar: "Retry",
      estadoPuntos: n => `${n} points in view. Click a point or buffer to open details.`,
      estadoFondo: "Basemap tiles failed to respond. Try switching layers.",
      capasBase: { mapa: "Map", orto: "PNOA Aerial (IGN)" },
      capasOverlay: { parroquias: "Buffers by parish", puntos: "Inspection points", areas: "Tree patches" },
      validacionTxt: (fp, lo, hi) => `Provincial validation: about ${fp}% product false positives (95% CI: ${lo}–${hi}%), on 150 points. Not a guarantee for individual map points.`,
      errLeaflet: "Could not load the map library. Check your connection and reload.",
      errDatos: "Map data does not match the published ranking.",
      errCargaHtml: 'Could not load results. Reload the page or <a href="ranking_final_pontevedra.csv">download the parish ranking</a>.'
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
  const fmt = (v, digits = 0) => Number(v).toLocaleString(T().locale, {
    minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: "always"
  });
  const coloresTipo = { eucaliptal_35m: "#b01657", rodal_ifn: "#c65f0a", disperso_copas: "#3154b5" };
  const nombreTipo = tipo => T().tipos[tipo] ?? tipo;

  let manifest, mapa, parroquias, controlCapas, callejero, orto;
  let lista = [], catalogo = [], eleccion = "", destacado = "";
  let puntos, areas, seleccion, revision = 0, temporizador;
  let sugerenciasVisibles = [], indiceActivo = -1;
  const cache = new Map();
  const cacheFranjas = new Map();
  const franjasCargadas = new Set();
  const capasParroquia = new Map();
  const cajasParroquia = new Map();
  const clave = p => `${p.NOMECONCEL}\u0000${p.PARROQUIA}`;
  const cotas = p => `${fmt(p.ha_prohibida_min)}–${fmt(p.ha_prohibida_max)}`;

  function decodificaAnillo(str, prec) {
    let i = 0, x = 0, y = 0;
    const pts = [];
    while (i < str.length) {
      let b, shift = 0, res = 0;
      do { b = str.charCodeAt(i++) - 63; res |= (b & 31) << shift; shift += 5; } while (b >= 32);
      x += (res & 1) ? ~(res >> 1) : (res >> 1);
      shift = 0; res = 0;
      do { b = str.charCodeAt(i++) - 63; res |= (b & 31) << shift; shift += 5; } while (b >= 32);
      y += (res & 1) ? ~(res >> 1) : (res >> 1);
      pts.push([x / prec, y / prec]);
    }
    if (pts.length > 2) pts.push(pts[0]);
    return pts;
  }
  const decodificaPolys = (epolys, prec) => epolys.map(poly => poly.map(r => decodificaAnillo(r, prec)));

  const estilo = p => {
    const zoom = mapa?.getZoom() ?? 9, activo = !eleccion || p.NOMECONCEL === eleccion;
    const c = color(p.ha_prohibida_punto_medio);
    return { color: c, fillColor: c, weight: zoom < 11 ? 2 : zoom < 13 ? 1.4 : 1,
      opacity: activo ? .95 : .25, fillOpacity: !activo ? .12 : zoom < 14 ? .75 : .35 };
  };
  const repinta = () => parroquias?.setStyle(f => estilo(f.properties));

  async function json(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url} (${res.status})`);
    return res.json();
  }
  function estado(texto, error = false) {
    $("estado").textContent = texto;
    $("estado").classList.toggle("error", error);
  }
  function fichaParroquia(p) {
    const t = T(), datos = p.puesto != null;
    return `<div class="ficha"><h3>${esc(p.PARROQUIA)}</h3><p>${esc(p.NOMECONCEL)}${datos ? esc(t.puestoDe(p.puesto, manifest.n_parroquias)) : ""}</p>
      ${datos ? `<p class="grande">${cotas(p)} <small>${esc(t.haEst)}</small></p>
      <dl><div><dt>${esc(t.dtFranja)}</dt><dd>${fmt(p.ha_medida, 1)} ha</dd></div>
      <div><dt>${esc(t.dtArbolado)}</dt><dd>${fmt(p.ha_arbolado, 1)} ha</dd></div>
      <div><dt>${esc(t.dt35)}</dt><dd>${fmt(p.ha_sobre_35m, 1)} ha</dd></div></dl>` : `<p>${esc(t.sinResultado)}</p>`}
      <p class="nota">${esc(t.notaParroquia)}</p></div>`;
  }
  function fichaPunto(f) {
    const t = T(), p = f.properties, [lon, lat] = f.geometry.coordinates;
    let nota;
    if (p.tipo === "eucaliptal_35m") {
      nota = t.nota35;
    } else if (p.tipo === "rodal_ifn") {
      const especie = String(p.nota).split(" (IFN")[0].replaceAll("_", " ");
      const fraccion = String(p.nota).match(/f_prohibida (\d+%)/)?.[1];
      nota = t.notaIfn(especie, fraccion);
    } else {
      const numero = String(p.nota).match(/^(\d+) copas/)?.[1];
      nota = t.notaCopas(numero);
    }
    return `<div class="ficha"><h3>${esc(nombreTipo(p.tipo))}</h3>
      <p>${esc(p.PARROQUIA)} (${esc(p.NOMECONCEL)})</p>
      <dl><div><dt>${esc(t.dtGrupo)}</dt><dd>${fmt(p.ha, 2)} ha</dd></div></dl>
      <p>${esc(nota)}</p><p>${esc(t.coordenadas)}: ${fmt(lat, 5)}, ${fmt(lon, 5)}</p>
      <a href="https://www.google.com/maps/search/?api=1&query=${lat},${lon}" target="_blank" rel="noopener">${esc(t.abrirMaps)}</a>
      <p class="nota">${esc(t.notaPunto)}</p></div>`;
  }
  function fichaArea(f) {
    const t = T(), p = f.properties;
    return `<div class="ficha"><h3>${esc(t.manchaTitulo)}</h3><p>${esc(p.PARROQUIA)} (${esc(p.NOMECONCEL)})</p><p>${esc(t.manchaGrupo(nombreTipo(p.tipo), fmt(p.ha, 2)))}</p><p class="nota">${esc(t.notaMancha)}</p></div>`;
  }
  function resumen() {
    if (!manifest) return;
    const t = T();
    const c = manifest.concellos.find(c => c.concello === eleccion);
    // Totales hacia abajo: coincide con la cifra publicada (4.770 y no 4.771).
    const tot = manifest.totales;
    const p = c ?? { ...tot, ha_prohibida_min: Math.floor(tot.ha_prohibida_min), ha_prohibida_max: Math.floor(tot.ha_prohibida_max) };
    $("resumen").innerHTML = `<h2>${esc(c?.concello ?? t.todaPontevedra)}</h2>
      <p class="cotas">${cotas(p)} <span class="unidad">${esc(t.haEst)}</span></p>
      <p>${t.resumenDesc(fmt(p.ha_medida))}</p>`;
  }
  function renderLista() {
    if (!manifest) return;
    const t = T();
    const busqueda = normaliza($("buscar").value);
    const visibles = lista.filter(p => (!eleccion || p.NOMECONCEL === eleccion) &&
      (!busqueda || normaliza(`${p.PARROQUIA} ${p.NOMECONCEL}`).includes(busqueda)));
    $("cuenta").textContent = t.resultados(visibles.length);
    const fragmento = document.createDocumentFragment();
    const tope = Math.max(1, ...visibles.map(p => p.ha_prohibida_max));
    for (const p of visibles) {
      const li = document.createElement("li"), boton = document.createElement("button");
      boton.type = "button";
      boton.setAttribute("aria-pressed", String(destacado === clave(p)));
      boton.innerHTML = `<span class="rango">${p.puesto}</span><span class="nombre">${esc(p.PARROQUIA)}<small>${esc(p.NOMECONCEL)}</small></span><span class="hectareas">${cotas(p)} ha</span><span class="pista" aria-hidden="true"><i style="left:${p.ha_prohibida_min / tope * 100}%;width:${Math.max(1, (p.ha_prohibida_max - p.ha_prohibida_min) / tope * 100)}%;--c:${color(p.ha_prohibida_punto_medio)}"></i></span>`;
      boton.addEventListener("click", () => {
        abre(clave(p));
        for (const b of $("ranking").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === boton));
      });
      li.append(boton); fragmento.append(li);
    }
    if (!visibles.length) {
      const li = document.createElement("li");
      li.className = "vacio"; li.textContent = t.sinResultados;
      fragmento.append(li);
    }
    $("ranking").replaceChildren(fragmento);
  }
  function actualizaUrl(concello, parroquia) {
    const url = new URL(location.href);
    if (concello) url.searchParams.set("concello", concello); else url.searchParams.delete("concello");
    if (parroquia) url.searchParams.set("parroquia", parroquia); else url.searchParams.delete("parroquia");
    if (lang === "en") url.searchParams.set("lang", "en"); else url.searchParams.delete("lang");
    history.replaceState(null, "", url);
  }
  function bounds(bbox) { return L.latLngBounds([bbox[1], bbox[0]], [bbox[3], bbox[2]]); }
  function boundsParroquia(id) {
    const b = cajasParroquia.get(id);
    return b ? bounds(b) : capasParroquia.get(id).getBounds();
  }
  function abre(id) {
    const capa = capasParroquia.get(id);
    if (!capa) return;
    destacado = id;
    seleccion.clearLayers().addData(capa.feature);
    const b = boundsParroquia(id);
    mapa.fitBounds(b, { padding: [24, 24], maxZoom: 16, animate: false });
    capa.bringToFront();
    capa.openPopup(b.getCenter());
    const props = capa.feature.properties;
    actualizaUrl(props.NOMECONCEL, props.PARROQUIA);
    const c = manifest.concellos.find(m => m.concello === props.NOMECONCEL);
    if (c) aseguraFranjas([c]);
  }
  function elige(nombre, acercar = true) {
    eleccion = nombre; $("concello").value = nombre; destacado = "";
    mapa.closePopup(); seleccion.clearLayers();
    resumen(); renderLista(); repinta();
    if (acercar) {
      const c = manifest.concellos.find(c => c.concello === nombre);
      mapa.fitBounds(c ? bounds(c.bbox) : parroquias.getBounds(), { padding: [20, 20], maxZoom: 14 });
    }
    actualizaUrl(nombre, "");
    actualizaDetalle();
  }
  function cargaConcello(c) {
    if (!cache.has(c.archivo)) {
      cache.set(c.archivo, json(c.archivo).catch(error => { cache.delete(c.archivo); throw error; }));
    }
    return cache.get(c.archivo);
  }
  function cargaFranjas(c) {
    const ruta = c.archivo.replace("concello-", "franjas-").replace(".json", ".pack.json");
    if (!cacheFranjas.has(ruta)) {
      cacheFranjas.set(ruta, json(ruta).catch(error => { cacheFranjas.delete(ruta); throw error; }));
    }
    return cacheFranjas.get(ruta);
  }
  async function aseguraFranjas(municipios) {
    const pendientes = municipios.filter(c => !franjasCargadas.has(c.concello));
    if (!pendientes.length) return;
    await Promise.allSettled(pendientes.map(async c => {
      const pack = await cargaFranjas(c);
      if (franjasCargadas.has(c.concello)) return;
      franjasCargadas.add(c.concello);
      for (const [parroquia, epolys] of pack.f) {
        const id = clave({ NOMECONCEL: c.concello, PARROQUIA: parroquia });
        const capa = capasParroquia.get(id);
        if (!capa) continue;
        const coords = decodificaPolys(epolys, pack.p);
        capa.feature.geometry = { type: "MultiPolygon", coordinates: coords };
        capa.setLatLngs(L.GeoJSON.coordsToLatLngs(coords, 2));
        if (destacado === id) seleccion.clearLayers().addData(capa.feature);
      }
    }));
  }
  async function actualizaDetalle() {
    const turno = ++revision;
    if (!mapa || !manifest) return;
    const t = T();
    const zoom = mapa.getZoom();
    if (zoom >= 12 || eleccion) {
      const vistaFranjas = mapa.getBounds().pad(.12);
      const visMuns = manifest.concellos.filter(c => (!eleccion || c.concello === eleccion) && vistaFranjas.intersects(bounds(c.bbox)));
      aseguraFranjas(visMuns);
    }
    document.querySelector(".leyenda").classList.toggle("sin-detalle", zoom < 13);
    if (zoom < 13) {
      puntos.clearLayers(); areas.clearLayers();
      estado(t.estadoZoom); return;
    }
    if (!mapa.hasLayer(puntos) && !mapa.hasLayer(areas)) {
      estado(t.estadoCapas); return;
    }
    const vista = mapa.getBounds().pad(.12);
    const municipios = manifest.concellos.filter(c => (!eleccion || c.concello === eleccion) && vista.intersects(bounds(c.bbox)));
    estado(t.estadoCargando);
    const resultados = await Promise.allSettled(municipios.map(cargaConcello));
    if (turno !== revision) return;
    puntos.clearLayers(); areas.clearLayers();
    let n = 0;
    for (const resultado of resultados) {
      if (resultado.status !== "fulfilled") continue;
      const d = resultado.value;
      for (const f of d.puntos.features) {
        const [x, y] = f.geometry.coordinates;
        if (vista.contains([y, x])) { puntos.addData(f); n++; }
      }
      if (mapa.hasLayer(areas)) areas.addData(d.areas);
    }
    puntos.bringToFront();
    if (resultados.some(r => r.status === "rejected")) {
      estado(T().estadoErrorParcial, true);
      const reintento = document.createElement("button");
      reintento.type = "button"; reintento.textContent = T().reintentar;
      reintento.addEventListener("click", actualizaDetalle); $("estado").append(reintento);
    } else estado(T().estadoPuntos(n));
  }

  function montaControlCapas() {
    if (!mapa) return;
    if (controlCapas) mapa.removeControl(controlCapas);
    const t = T();
    controlCapas = L.control.layers(
      { [t.capasBase.mapa]: callejero, [t.capasBase.orto]: orto },
      { [t.capasOverlay.parroquias]: parroquias, [t.capasOverlay.puntos]: puntos, [t.capasOverlay.areas]: areas },
      { collapsed: true, position: "topright" }
    ).addTo(mapa);
  }

  function aplicaIdioma(nuevo, actualizaUrlAhora = false) {
    lang = nuevo;
    const t = T();
    document.documentElement.lang = lang;
    document.title = t.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t.metaDesc);
    for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t[el.dataset.i18n];
    for (const el of document.querySelectorAll("[data-i18n-html]")) el.innerHTML = t[el.dataset.i18nHtml];
    for (const el of document.querySelectorAll("[data-i18n-aria]")) el.setAttribute("aria-label", t[el.dataset.i18nAria]);
    for (const el of document.querySelectorAll("[data-i18n-placeholder]")) el.setAttribute("placeholder", t[el.dataset.i18nPlaceholder]);
    for (const b of document.querySelectorAll(".idioma button")) b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    const inicioHref = lang === "en" ? "./?lang=en" : "./";
    $("marca-link").href = inicioHref;
    $("estudio-link").href = inicioHref;
    if (manifest) {
      $("validacion").textContent = t.validacionTxt(fmt(manifest.tasa_fp * 100), fmt(manifest.tasa_fp_lo * 100), fmt(manifest.tasa_fp_hi * 100));
      resumen();
      renderLista();
      montaControlCapas();
      if (mapa?._popup?._source) {
        const src = mapa._popup._source;
        const fn = src._popup?.getContent();
        if (typeof fn === "function") src.setPopupContent(fn(src));
      }
      actualizaDetalle();
    }
    if (!$("sugerencias-mapa").hidden) actualizaSugerencias();
    try { localStorage.setItem("faixas_lang", lang); } catch {}
    if (actualizaUrlAhora) {
      const props = destacado && capasParroquia.get(destacado)?.feature?.properties;
      actualizaUrl(props ? props.NOMECONCEL : eleccion, props ? props.PARROQUIA : "");
    }
  }

  for (const b of document.querySelectorAll(".idioma button")) {
    b.addEventListener("click", () => { if (b.dataset.lang !== lang) aplicaIdioma(b.dataset.lang, true); });
  }
  aplicaIdioma(lang);

  // Autocompletado accesible para el buscador del mapa (>= 2 caracteres, máx. 6).
  const inputBuscar = $("buscar"), listaSug = $("sugerencias-mapa");
  function cierraSugerencias() {
    listaSug.hidden = true;
    listaSug.replaceChildren();
    sugerenciasVisibles = [];
    indiceActivo = -1;
    inputBuscar.setAttribute("aria-expanded", "false");
    inputBuscar.removeAttribute("aria-activedescendant");
  }
  function marcaActiva(idx) {
    indiceActivo = idx;
    const items = listaSug.children;
    for (let i = 0; i < items.length; i++) items[i].setAttribute("aria-selected", String(i === idx));
    if (idx >= 0 && items[idx]) inputBuscar.setAttribute("aria-activedescendant", items[idx].id);
    else inputBuscar.removeAttribute("aria-activedescendant");
  }
  function eligeSugerencia(item) {
    cierraSugerencias();
    inputBuscar.value = "";
    if (item.tipo === "c") {
      elige(item.concello);
    } else {
      if (eleccion && eleccion !== item.concello) elige(item.concello, false);
      abre(clave({ NOMECONCEL: item.concello, PARROQUIA: item.parroquia }));
      renderLista();
    }
  }
  function actualizaSugerencias() {
    const q = normaliza(inputBuscar.value);
    if (q.length < 2 || !catalogo.length) return cierraSugerencias();
    const grupos = [[], [], [], []];
    for (const item of catalogo) {
      const enEleccion = eleccion && item.concello === eleccion && item.tipo === "p";
      if (enEleccion && item.norm.startsWith(q)) grupos[0].push(item);
      else if (item.tipo === "c" && item.norm.startsWith(q)) grupos[0].push(item);
      else if (item.tipo === "p" && item.norm.startsWith(q)) grupos[1].push(item);
      else if (item.palabras.some(w => w.startsWith(q))) grupos[2].push(item);
      else if (item.todo.includes(q)) grupos[3].push(item);
    }
    sugerenciasVisibles = grupos.flat().slice(0, 6);
    if (!sugerenciasVisibles.length) return cierraSugerencias();
    const frag = document.createDocumentFragment();
    sugerenciasVisibles.forEach((item, i) => {
      const li = document.createElement("li");
      li.id = `msug-${i}`;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      const sp = document.createElement("span"); sp.textContent = item.etiqueta;
      const sm = document.createElement("small"); sm.textContent = item.tipo === "c" ? T().tagConcello : item.concello;
      li.append(sp, sm);
      li.addEventListener("mousedown", e => { e.preventDefault(); eligeSugerencia(item); });
      frag.append(li);
    });
    listaSug.replaceChildren(frag);
    listaSug.hidden = false;
    indiceActivo = -1;
    inputBuscar.setAttribute("aria-expanded", "true");
    inputBuscar.removeAttribute("aria-activedescendant");
  }
  inputBuscar.addEventListener("input", () => { renderLista(); actualizaSugerencias(); });
  inputBuscar.addEventListener("blur", cierraSugerencias);
  inputBuscar.addEventListener("keydown", e => {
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
    } else if (e.key === "Enter") {
      e.preventDefault();
      eligeSugerencia(sugerenciasVisibles[indiceActivo >= 0 ? indiceActivo : 0]);
    }
  });

  function inicializaMapa(datos) {
    mapa = L.map("mapa", { preferCanvas: true, zoomControl: false, zoomSnap: .25, minZoom: 7, maxZoom: 19 });
    L.control.zoom({ position: "topright" }).addTo(mapa);
    L.control.scale({ imperial: false, position: "bottomright", maxWidth: 120 }).addTo(mapa);
    callejero = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, className: "callejero", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);
    orto = L.tileLayer("https://tms-pnoa-ma.idee.es/1.0.0/pnoa-ma/{z}/{x}/{-y}.jpeg", {
      maxZoom: 19, attribution: 'Ortofoto PNOA &copy; <a href="https://www.ign.es/">IGN</a>'
    });
    parroquias = L.geoJSON(datos, {
      style: f => estilo(f.properties),
      onEachFeature: (f, capa) => {
        const id = clave(f.properties);
        capasParroquia.set(id, capa);
        if (f.bbox) cajasParroquia.set(id, f.bbox);
        capa.bindPopup(() => fichaParroquia(f.properties), { maxWidth: 300 });
      }
    }).addTo(mapa);
    seleccion = L.geoJSON(null, { interactive: false, style: { color: "#0c1f1a", weight: 6, opacity: .8, fill: false } }).addTo(mapa);
    puntos = L.geoJSON(null, {
      pointToLayer: (f, ll) => L.circleMarker(ll, { radius: 6, weight: 2,
        color: coloresTipo[f.properties.tipo] ?? "#444", fillColor: "#fff", fillOpacity: .8 }),
      onEachFeature: (f, capa) => capa.bindPopup(() => fichaPunto(f), { maxWidth: 300 })
    }).addTo(mapa);
    areas = L.geoJSON(null, {
      style: f => ({ color: coloresTipo[f.properties.tipo] ?? "#444", weight: 1.2, fillOpacity: .22 }),
      onEachFeature: (f, capa) => capa.bindPopup(() => fichaArea(f), { maxWidth: 300 })
    }).addTo(mapa);
    montaControlCapas();
    mapa.on("zoomend", repinta);
    mapa.on("moveend", () => { clearTimeout(temporizador); temporizador = setTimeout(actualizaDetalle, 160); });
    mapa.on("overlayadd overlayremove", e => { if (e.layer !== parroquias) actualizaDetalle(); });
    let fallosTiles = 0;
    for (const capa of [callejero, orto]) capa.on("tileerror", () => {
      if (++fallosTiles === 3) estado(T().estadoFondo, true);
    });
    mapa.fitBounds(parroquias.getBounds(), { padding: [18, 18] });
    new ResizeObserver(() => mapa.invalidateSize()).observe($("mapa"));
  }

  async function inicio() {
    try {
      if (!window.L) throw new Error(T().errLeaflet);
      const [config, pack] = await Promise.all([json("manifest.json"), json("datos/parroquias-vista.pack.json")]);
      manifest = config;
      const datos = {
        type: "FeatureCollection",
        features: pack.f.map(row => ({
          type: "Feature",
          bbox: row[9],
          properties: {
            NOMECONCEL: row[0], PARROQUIA: row[1], puesto: row[2],
            ha_medida: row[3], ha_arbolado: row[4], ha_sobre_35m: row[5],
            ha_prohibida_min: row[6], ha_prohibida_max: row[7],
            ha_prohibida_punto_medio: row[8]
          },
          geometry: { type: "MultiPolygon", coordinates: decodificaPolys(row[10], pack.p) }
        }))
      };
      lista = datos.features.map(f => f.properties).filter(p => p.puesto != null).sort((a, b) => a.puesto - b.puesto);
      if (lista.length !== manifest.n_parroquias) throw new Error(T().errDatos);
      const palabrasDe = s => normaliza(s).split(/[\s,()/-]+/).filter(Boolean);
      for (const c of [...manifest.concellos].sort((a, b) => a.concello.localeCompare(b.concello, "es"))) {
        const opcion = document.createElement("option"); opcion.value = c.concello; opcion.textContent = c.concello;
        $("concello").append(opcion);
        const n = normaliza(c.concello);
        catalogo.push({ tipo: "c", etiqueta: c.concello, concello: c.concello, parroquia: "", norm: n, todo: n, palabras: palabrasDe(c.concello) });
      }
      for (const p of lista) {
        const n = normaliza(p.PARROQUIA), todo = normaliza(`${p.PARROQUIA} ${p.NOMECONCEL}`);
        catalogo.push({ tipo: "p", etiqueta: p.PARROQUIA, concello: p.NOMECONCEL, parroquia: p.PARROQUIA, norm: n, todo, palabras: [...palabrasDe(p.PARROQUIA), ...palabrasDe(p.NOMECONCEL)] });
      }
      $("concello").disabled = false; $("buscar").disabled = false;
      $("validacion").textContent = T().validacionTxt(fmt(manifest.tasa_fp * 100), fmt(manifest.tasa_fp_lo * 100), fmt(manifest.tasa_fp_hi * 100));
      inicializaMapa(datos);
      const inicial = new URL(location.href).searchParams;
      const concello = inicial.get("concello") ?? "";
      const id = clave({ NOMECONCEL: concello, PARROQUIA: inicial.get("parroquia") });
      elige(manifest.concellos.some(c => c.concello === concello) ? concello : "");
      if (capasParroquia.has(id)) { abre(id); renderLista(); }
      if (matchMedia("(max-width: 760px)").matches) document.querySelector(".leyenda").open = false;
      $("concello").addEventListener("change", e => { $("buscar").value = ""; cierraSugerencias(); elige(e.target.value); });
      $("provincia").addEventListener("click", () => { $("buscar").value = ""; cierraSugerencias(); elige(""); });
      window.addEventListener("popstate", () => {
        const valor = new URL(location.href).searchParams.get("concello") ?? "";
        elige(manifest.concellos.some(c => c.concello === valor) ? valor : "");
      });
    } catch (error) {
      console.error(error);
      $("resumen").innerHTML = `<p>${T().errCargaHtml}</p>`;
      estado(error.message, true);
    }
  }
  inicio();
})();
