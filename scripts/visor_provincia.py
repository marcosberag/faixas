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


def escribe_portada(salida, parroquias):
    """portada.json: la provincia como trazos SVG, para dibujarla sin biblioteca de mapas."""
    todos = [p for f in parroquias["features"] for a in anillos(f["geometry"]) for p in a]
    xs, ys = [p[0] for p in todos], [p[1] for p in todos]
    oeste, este, sur, norte = min(xs), max(xs), min(ys), max(ys)
    k = math.cos(math.radians((sur + norte) / 2))
    escala = 1000 / ((este - oeste) * k)
    alto = math.ceil((norte - sur) * escala)
    filas = []
    for f in parroquias["features"]:
        trazo = []
        for anillo in anillos(f["geometry"]):
            proyectado = [((p[0] - oeste) * k * escala, (norte - p[1]) * escala) for p in anillo]
            # Filtro por distancia antes de Douglas-Peucker, que es cuadratico
            # en los anillos de decenas de miles de vertices.
            ralo = [proyectado[0]]
            for q in proyectado[1:-1]:
                if math.dist(q, ralo[-1]) >= 0.45:
                    ralo.append(q)
            corto = simplifica(ralo + [proyectado[-1]], 0.45)
            if len(corto) < 4:
                continue
            trazo.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in corto[:-1]) + "Z")
        p = f["properties"]
        filas.append([p["PARROQUIA"], p["NOMECONCEL"], p["ha_prohibida_min"],
                      p["ha_prohibida_max"], "".join(trazo)])
    escribe(salida / "portada.json", {"ancho": 1000, "alto": alto, "parroquias": filas})


def copia_web(salida):
    """Copia las paginas versionando CSS y JS, y deriva portada.json."""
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
