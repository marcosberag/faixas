"""Exporta el visor provincial estatico, con detalle bajo demanda por concello.

Entrada: ranking validado y puntos/areas generados con puntos_inspeccion.py
--zona pontevedra. No recalcula ni modifica las metricas del producto.
"""
import datetime
import hashlib
import json
import math
import pathlib
import shutil

# geopandas, numpy y pandas se importan en genera(): la parte web
# (python scripts/visor_provincia.py) solo necesita la biblioteca estandar.
RAIZ = pathlib.Path(__file__).resolve().parent.parent
PROC = RAIZ / "datos" / "procesado"
MET = PROC / "metricas"
WEB = pathlib.Path(__file__).parent / "web"


def limpia(valor):
    if isinstance(valor, dict):
        return {k: limpia(v) for k, v in valor.items()}
    if isinstance(valor, (list, tuple)):
        return [limpia(v) for v in valor]
    if isinstance(valor, float):
        return round(valor, 6) if math.isfinite(valor) else None
    return valor


def escribe(ruta, datos):
    ruta.write_text(json.dumps(limpia(datos), ensure_ascii=False,
                              separators=(",", ":"), allow_nan=False), encoding="utf-8")


def geojson(g):
    return json.loads(g.to_crs(4326).to_json(drop_id=True, na="null"))


def simplifica(puntos, tol):
    """Douglas-Peucker iterativo sobre una lista de (x, y)."""
    if len(puntos) < 3:
        return puntos
    quedan = {0, len(puntos) - 1}
    pila = [(0, len(puntos) - 1)]
    while pila:
        a, b = pila.pop()
        (ax, ay), (bx, by) = puntos[a], puntos[b]
        dx, dy = bx - ax, by - ay
        largo = math.hypot(dx, dy)
        lejos, dmax = None, tol
        for i in range(a + 1, b):
            px, py = puntos[i]
            d = (abs(dx * (py - ay) - dy * (px - ax)) / largo if largo
                 else math.hypot(px - ax, py - ay))
            if d > dmax:
                lejos, dmax = i, d
        if lejos is not None:
            quedan.add(lejos)
            pila += [(a, lejos), (lejos, b)]
    return [puntos[i] for i in sorted(quedan)]


def anillos(geometria):
    g = geometria["coordinates"]
    for poligono in (g if geometria["type"] == "MultiPolygon" else [g]):
        yield from poligono


def aligera(coords):
    """Quita la Z=0 y deja 5 decimales (~1 m): la carga inicial baja a menos de la mitad."""
    if isinstance(coords[0], (int, float)):
        return [round(coords[0], 5), round(coords[1], 5)]
    return [aligera(c) for c in coords]


def _svg_rel(pts):
    """Codifica un anillo entero (x, y) como trazo SVG compacto relativo."""
    vals = []
    px, py = pts[0]
    for x, y in pts[1:]:
        dx, dy = x - px, y - py
        if dx == 0 and dy == 0:
            continue
        vals.append(dx)
        vals.append(dy)
        px, py = x, y
    if len(vals) < 4:
        return ""
    partes = [f"M{pts[0][0]} {pts[0][1]}l"]
    for i, v in enumerate(vals):
        sv = str(v)
        if i > 0 and not sv.startswith("-"):
            partes.append(" ")
        partes.append(sv)
    partes.append("z")
    return "".join(partes)


def escribe_portada(salida, parroquias):
    """portada.json: la provincia como trazos SVG compactos, sin biblioteca de mapas."""
    todos = [p for f in parroquias["features"] for a in anillos(f["geometry"]) for p in a]
    xs, ys = [p[0] for p in todos], [p[1] for p in todos]
    oeste, este, sur, norte = min(xs), max(xs), min(ys), max(ys)
    k = math.cos(math.radians((sur + norte) / 2))
    escala = 1000 / ((este - oeste) * k)
    alto = math.ceil((norte - sur) * escala)
    tol, min_span = 1.0, 1.2
    filas = []
    for f in parroquias["features"]:
        trazo = []
        mejor, mejor_span = None, -1.0
        for anillo in anillos(f["geometry"]):
            proyectado = [((p[0] - oeste) * k * escala, (norte - p[1]) * escala) for p in anillo]
            xs_r = [q[0] for q in proyectado]
            ys_r = [q[1] for q in proyectado]
            span = max(max(xs_r) - min(xs_r), max(ys_r) - min(ys_r))
            if span > mejor_span:
                mejor_span, mejor = span, proyectado
            if span < min_span:
                continue
            # Filtro por distancia antes de Douglas-Peucker (cuadratico en anillos grandes).
            ralo = [proyectado[0]]
            for q in proyectado[1:-1]:
                if math.dist(q, ralo[-1]) >= tol:
                    ralo.append(q)
            corto = simplifica(ralo + [proyectado[-1]], tol)
            ip = [(round(x), round(y)) for x, y in corto[:-1]]
            limpios = [ip[0]]
            for pt in ip[1:]:
                if pt != limpios[-1]:
                    limpios.append(pt)
            if len(limpios) >= 3:
                d = _svg_rel(limpios)
                if d:
                    trazo.append(d)
        if not trazo and mejor is not None:
            ip = [(round(x), round(y)) for x, y in mejor[:-1]]
            limpios = [ip[0]]
            for pt in ip[1:]:
                if pt != limpios[-1]:
                    limpios.append(pt)
            if len(limpios) < 3:
                x0, y0 = round(mejor[0][0]), round(mejor[0][1])
                limpios = [(x0, y0), (x0 + 1, y0), (x0, y0 + 1)]
            trazo.append(_svg_rel(limpios))
        p = f["properties"]
        filas.append([p["PARROQUIA"], p["NOMECONCEL"], p["ha_prohibida_min"],
                      p["ha_prohibida_max"], "".join(trazo)])
    escribe(salida / "portada.json", {"ancho": 1000, "alto": alto, "parroquias": filas})


def _varint(n):
    n = ~(n << 1) if n < 0 else (n << 1)
    out = []
    while n >= 0x20:
        out.append(chr((0x20 | (n & 0x1F)) + 63))
        n >>= 5
    out.append(chr(n + 63))
    return "".join(out)


def _codifica_anillo(anillo, prec):
    px = py = 0
    out = []
    pts = anillo[:-1] if len(anillo) > 1 and anillo[0] == anillo[-1] else anillo
    for x, y in pts:
        ix, iy = round(x * prec), round(y * prec)
        out.append(_varint(ix - px))
        out.append(_varint(iy - py))
        px, py = ix, iy
    return "".join(out)


def _simplifica_m(pts, tol_m):
    if len(pts) < 4:
        return pts
    kx, ky = 82200.0, 111320.0
    ralo = [pts[0]]
    for q in pts[1:-1]:
        if math.hypot((q[0] - ralo[-1][0]) * kx, (q[1] - ralo[-1][1]) * ky) >= tol_m:
            ralo.append(q)
    ralo.append(pts[-1])
    if len(ralo) < 4:
        return ralo
    quedan = {0, len(ralo) - 1}
    pila = [(0, len(ralo) - 1)]
    while pila:
        a, b = pila.pop()
        ax, ay = ralo[a][0] * kx, ralo[a][1] * ky
        bx, by = ralo[b][0] * kx, ralo[b][1] * ky
        dx, dy = bx - ax, by - ay
        largo = math.hypot(dx, dy)
        lejos, dmax = None, tol_m
        for i in range(a + 1, b):
            px, py = ralo[i][0] * kx, ralo[i][1] * ky
            d = (abs(dx * (py - ay) - dy * (px - ax)) / largo if largo
                 else math.hypot(px - ax, py - ay))
            if d > dmax:
                lejos, dmax = i, d
        if lejos is not None:
            quedan.add(lejos)
            pila += [(a, lejos), (lejos, b)]
    return [ralo[i] for i in sorted(quedan)]


def escribe_mapa_compacto(salida, parroquias):
    """Genera vista general ligera y detalle por concello sin perdida de precision."""
    datos = salida / "datos"
    manifest = json.loads((salida / "manifest.json").read_text(encoding="utf-8"))
    rutas_concello = {c["concello"]: c["archivo"].replace("concello-", "franjas-").replace(".json", ".pack.json")
                      for c in manifest["concellos"]}
    kx, ky = 82200.0, 111320.0
    tol_m, min_span_m, prec_vista = 40.0, 80.0, 10000
    vista = []
    por_concello = {}
    for f in parroquias["features"]:
        p = f["properties"]
        g = f["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        # Caja exacta de la parroquia (sin perdida) para fitBounds antes de cargar detalle.
        xs = [pt[0] for poly in polys for pt in poly[0]]
        ys = [pt[1] for poly in polys for pt in poly[0]]
        bbox = [round(min(xs), 5), round(min(ys), 5), round(max(xs), 5), round(max(ys), 5)]
        # Vista simplificada para zoom provincial.
        vpolys = []
        mejor, mejor_span = None, -1.0
        for poly in polys:
            ext = poly[0]
            pxs = [q[0] * kx for q in ext]
            pys = [q[1] * ky for q in ext]
            span = max(max(pxs) - min(pxs), max(pys) - min(pys))
            if span > mejor_span:
                mejor_span, mejor = span, ext
            if span < min_span_m:
                continue
            s_ext = _simplifica_m(ext, tol_m)
            if len(s_ext) < 4:
                continue
            anillos_cod = [_codifica_anillo(s_ext, prec_vista)]
            for hueco in poly[1:]:
                hxs = [q[0] * kx for q in hueco]
                hys = [q[1] * ky for q in hueco]
                if max(max(hxs) - min(hxs), max(hys) - min(hys)) >= min_span_m * 1.5:
                    sh = _simplifica_m(hueco, tol_m)
                    if len(sh) >= 4:
                        anillos_cod.append(_codifica_anillo(sh, prec_vista))
            vpolys.append(anillos_cod)
        if not vpolys and mejor is not None:
            s_ext = _simplifica_m(mejor, tol_m / 2)
            vpolys.append([_codifica_anillo(s_ext if len(s_ext) >= 4 else mejor, prec_vista)])
        vista.append([p["NOMECONCEL"], p["PARROQUIA"], p["puesto"], p["ha_medida"],
                      p["ha_arbolado"], p["ha_sobre_35m"], p["ha_prohibida_min"],
                      p["ha_prohibida_max"], p["ha_prohibida_punto_medio"], bbox, vpolys])
        # Detalle 100 % sin perdida (1e5 = 5 decimales exactos) por concello.
        por_concello.setdefault(p["NOMECONCEL"], []).append([
            p["PARROQUIA"], [[_codifica_anillo(r, 100000) for r in poly] for poly in polys]
        ])
    escribe(datos / "parroquias-vista.pack.json", {"p": prec_vista, "f": vista})
    for concello, filas in por_concello.items():
        if concello in rutas_concello:
            escribe(salida / rutas_concello[concello], {"p": 100000, "f": filas})


def copia_web(salida):
    """Copia las paginas versionando CSS y JS, y deriva portada.json y capas compactas."""
    ruta = salida / "datos" / "parroquias.geojson"
    parroquias = json.loads(ruta.read_text(encoding="utf-8"))
    for f in parroquias["features"]:
        g = f["geometry"]
        if g["type"] == "GeometryCollection":
            # El disuelto puede dejar esquirlas de linea: solo se dibujan poligonos.
            g = {"type": "MultiPolygon", "coordinates": [
                poligono for parte in g["geometries"] if parte["type"].endswith("Polygon")
                for poligono in (parte["coordinates"] if parte["type"] == "MultiPolygon"
                                 else [parte["coordinates"]])]}
        f["geometry"] = {"type": g["type"], "coordinates": aligera(g["coordinates"])}
    escribe(ruta, parroquias)
    escribe_portada(salida, parroquias)
    escribe_mapa_compacto(salida, parroquias)
    versiones = {}
    for nombre in ("comun.css", "portada.css", "portada.js", "visor.css", "visor.js"):
        contenido = (WEB / nombre).read_text(encoding="utf-8").encode("utf-8")
        versiones[f"__{nombre}__"] = hashlib.sha256(contenido).hexdigest()[:12]
        (salida / nombre).write_bytes(contenido)
    for nombre in ("index.html", "mapa.html"):
        html = (WEB / nombre).read_text(encoding="utf-8")
        for marca, version in versiones.items():
            html = html.replace(marca, version)
        (salida / nombre).write_text(html, encoding="utf-8", newline="\n")
    for carpeta in ("vendor", "img"):
        shutil.copytree(WEB / carpeta, salida / carpeta, dirs_exist_ok=True)


def genera(zona):
    salida = RAIZ / "salidas" / "visor" / zona
    datos = salida / "datos"
    datos.mkdir(parents=True, exist_ok=True)
    suf = f"_{zona}"
    import geopandas as gpd
    import numpy as np
    import pandas as pd

    ranking = pd.read_csv(MET / f"ranking_final{suf}.csv", encoding="utf-8-sig")
    concellos = pd.read_csv(MET / f"ranking_final_concello{suf}.csv", encoding="utf-8-sig")
    fx = gpd.GeoDataFrame(pd.concat([
        gpd.read_file(PROC / f"faixas_{n}_{zona}_ok.gpkg")
        for n in ("nucleos", "illadas")], ignore_index=True), crs=25829)
    print("Disolviendo franjas por parroquia...", flush=True)
    parroquias = fx.dissolve(by=["NOMECONCEL", "PARROQUIA"]).reset_index()
    parroquias = parroquias.merge(
        ranking, left_on=["NOMECONCEL", "PARROQUIA"],
        right_on=["concello", "parroquia"], how="left", validate="one_to_one")
    sin_mapa = ranking.merge(parroquias[["concello", "parroquia"]],
                            on=["concello", "parroquia"], how="left", indicator=True)
    assert (sin_mapa._merge == "both").all(), "Hay parroquias medidas sin geometria"
    # Conservar las franjas sin ranking, como sin datos (nunca como cero).
    columnas = ["NOMECONCEL", "PARROQUIA", "puesto", "ha_medida", "ha_arbolado",
                "ha_sobre_35m", "ha_prohibida_min", "ha_prohibida_max",
                "ha_prohibida_punto_medio", "geometry"]
    parroquias = parroquias[columnas]
    parroquias.geometry = parroquias.geometry.simplify(10, preserve_topology=True)
    escribe(datos / "parroquias.geojson", geojson(parroquias))

    puntos = gpd.read_file(MET / f"puntos_inspeccion{suf}.gpkg")
    areas = gpd.read_file(MET / f"areas_inspeccion{suf}.gpkg")
    # La mancha se simplifica para visualizacion: la superficie publicada sigue
    # siendo la original. No sustituye a una delimitacion catastral.
    areas.geometry = areas.geometry.buffer(3).buffer(-3).simplify(2.5)
    areas = areas[~areas.geometry.is_empty]
    manifest_concellos = []
    for i, fila in enumerate(concellos.to_dict("records")):
        nombre = fila["concello"]
        slug = f"concello-{i + 1:02d}"
        p = puntos[puntos.NOMECONCEL == nombre]
        a = areas[areas.NOMECONCEL == nombre]
        a = a[["id_punto", "tipo", "ha", "PARROQUIA", "NOMECONCEL", "geometry"]]
        escribe(datos / f"{slug}.json", {"puntos": geojson(p), "areas": geojson(a)})
        g = parroquias[parroquias.NOMECONCEL == nombre]
        # Incluir manchas transfronterizas atribuidas por superficie: su ancla
        # puede quedar al otro lado del limite del concello.
        limites = [g.to_crs(4326).total_bounds]
        if len(p):
            limites.append(p.to_crs(4326).total_bounds)
        if len(a):
            limites.append(a.to_crs(4326).total_bounds)
        arr = np.array(limites)
        bbox = [float(arr[:, 0].min()), float(arr[:, 1].min()),
                float(arr[:, 2].max()), float(arr[:, 3].max())]
        manifest_concellos.append({**fila, "archivo": f"datos/{slug}.json", "bbox": bbox,
                                   "puntos": len(p),
                                   "parroquias": int((ranking.concello == nombre).sum())})

    cal = pd.read_csv(PROC / f"validacion_{zona}" / "resumen_producto.csv").iloc[0]
    manifest = {"version": 1, "zona": zona, "titulo": "Pontevedra",
                "generado_el": datetime.date.today().isoformat(),
                "fecha_resultados": "2026-09-14", "vuelo_lidar": 2024,
                "n_parroquias": len(ranking), "n_concellos": len(concellos),
                "n_puntos": len(puntos), "tasa_fp": float(cal.tasa_fp),
                "tasa_fp_lo": float(cal.tasa_fp_lo), "tasa_fp_hi": float(cal.tasa_fp_hi),
                "totales": {c: float(ranking[c].sum()) for c in
                            ("ha_medida", "ha_arbolado", "ha_sobre_35m",
                             "ha_prohibida_min", "ha_prohibida_max")},
                "concellos": manifest_concellos}
    escribe(salida / "manifest.json", manifest)
    copia_web(salida)
    for nombre in (f"ranking_final{suf}.csv", f"ranking_final_concello{suf}.csv",
                   f"puntos_inspeccion{suf}.csv"):
        shutil.copyfile(MET / nombre, salida / nombre)
    (salida / ".nojekyll").touch()
    print(f"{len(ranking)} parroquias, {len(concellos)} concellos, {len(puntos)} puntos")
    print(f"Salida: {salida}")
    print(f"Tamano total: {sum(f.stat().st_size for f in salida.rglob('*') if f.is_file()) / 1e6:.1f} MB")


if __name__ == "__main__":
    # Solo la parte web, sobre los datos ya exportados. Los datos: visor.py --zona.
    copia_web(RAIZ / "salidas" / "visor" / "pontevedra")
    print("Paginas actualizadas")
