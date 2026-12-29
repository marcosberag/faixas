"use strict";

(async () => {
  const $ = id => document.getElementById(id);
  const fmt = v => Number(v).toLocaleString("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
  const normaliza = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const nivel = v => v == null ? 0 : v > 40 ? 5 : v > 25 ? 4 : v > 15 ? 3 : v > 8 ? 2 : 1;
  const elemento = (etiqueta, props = {}) => Object.assign(document.createElement(etiqueta), props);

  // Comparador y cuadrícula no dependen de los datos.
  const comparador = $("comparador");
  comparador.querySelector("input").addEventListener("input", e =>
    comparador.style.setProperty("--x", `${e.target.value}%`));
  $("cien").append(...Array.from({ length: 100 }, (_, i) => elemento("i", { className: i < 80 ? "" : "no" })));

  let datos, manifest;
  try {
    [datos, manifest] = await Promise.all(["portada.json", "manifest.json"].map(async url => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.json();
    }));
  } catch (error) {
    console.error(error);
    $("lectura").textContent = "No se ha podido cargar el mapa. Recarga la página.";
    return;
  }

  const destino = (concello, parroquia) => "mapa.html?" + new URLSearchParams(
    parroquia ? { concello, parroquia } : { concello });

  // Provincia dibujada solo con sus franjas.
  const svg = $("provincia"), NS = "http://www.w3.org/2000/svg";
  svg.setAttribute("viewBox", `0 0 ${datos.ancho} ${datos.alto}`);
  const trazos = datos.parroquias.map(([nombre, concello, min, max, d], i) => {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("class", `n${nivel(min == null ? null : (min + max) / 2)}`);
    path.dataset.i = i;
    return path;
  });
  svg.append(...trazos);
  let activa;
  const lee = e => {
    const path = e.target.closest("path");
    if (!path || path === activa) return;
    activa?.classList.remove("activa");
    activa = path; path.classList.add("activa");
    const [nombre, concello, min, max] = datos.parroquias[path.dataset.i];
    const cifra = min == null ? "sin medición" : `${fmt(min)} a ${fmt(max)} ha estimadas`;
    $("lectura").replaceChildren(elemento("b", { textContent: nombre }), ` en ${concello}: ${cifra}`);
  };
  svg.addEventListener("pointerover", lee);
  svg.addEventListener("click", e => {
    const path = e.target.closest("path");
    // En táctil el primer toque lee y el segundo abre.
    if (!path) return;
    if (matchMedia("(hover: none)").matches && path !== activa) return lee(e);
    const [nombre, concello] = datos.parroquias[path.dataset.i];
    location.href = destino(concello, nombre);
  });

  // Buscador.
  const lugares = new Map();
  for (const c of manifest.concellos) lugares.set(c.concello, destino(c.concello));
  for (const [nombre, concello] of datos.parroquias) lugares.set(`${nombre}, ${concello}`, destino(concello, nombre));
  $("lugares").append(...[...lugares.keys()].map(value => elemento("option", { value })));
  $("busqueda").addEventListener("submit", e => {
    e.preventDefault();
    const q = normaliza($("lugar").value);
    const claves = [...lugares.keys()];
    const hallado = q && (claves.find(k => normaliza(k) === q) ?? claves.find(k => normaliza(k).includes(q)));
    if (hallado) location.href = lugares.get(hallado);
    else $("aviso-busqueda").textContent = q ? "No aparece en las franjas publicadas. Prueba con otro nombre." : "Escribe un nombre.";
  });

  // Concentración: cuántas parroquias suman la mitad del punto medio.
  const medios = datos.parroquias.filter(p => p[2] != null).map(p => (p[2] + p[3]) / 2).sort((a, b) => b - a);
  const mitad = medios.reduce((a, b) => a + b, 0) / 2;
  let suma = 0, n = 0;
  while (suma < mitad) suma += medios[n++];
  $("concentracion").textContent = `La mitad de las hectáreas estimadas está en ${n} de las ${medios.length} parroquias. Cada barra va de la estimación baja a la alta. Pulsa un concello para verlo en el mapa.`;

  const tope = Math.ceil(Math.max(...manifest.concellos.map(c => c.ha_prohibida_max)) / 100) * 100;
  const pc = v => `${v / tope * 100}%`;
  for (let v = 0; v <= tope; v += 100) {
    const marca = elemento("span", { textContent: v === tope ? `${v} ha` : String(v) });
    marca.style.left = pc(v);
    $("marcas").append(marca);
  }
  const filas = manifest.concellos.map(c => {
    const li = elemento("li"), a = elemento("a", { href: destino(c.concello) });
    const pista = elemento("span", { className: "pista" });
    pista.style.setProperty("--min", pc(c.ha_prohibida_min));
    pista.style.setProperty("--max", pc(c.ha_prohibida_max));
    pista.append(elemento("i"));
    a.append(elemento("span", { textContent: c.concello }), pista,
      elemento("span", { textContent: `${fmt(c.ha_prohibida_min)} a ${fmt(c.ha_prohibida_max)}` }));
    li.append(a);
    return li;
  });
  $("concellos").append(...filas);
  const boton = $("todos");
  const muestra = todos => {
    filas.forEach((li, i) => { li.hidden = !todos && i >= 12; });
    boton.setAttribute("aria-expanded", String(todos));
    boton.textContent = todos ? "Ver solo los 12 primeros" : `Ver los ${filas.length} concellos`;
  };
  boton.addEventListener("click", () => muestra(boton.getAttribute("aria-expanded") !== "true"));
  muestra(false);
})();
