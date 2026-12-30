"""Comprueba cobertura, cotas y coherencia de todos los archivos publicados.

Solo biblioteca estandar: no necesita los rasteres ni los geopaquetes.
"""
import csv
import base64
import hashlib
import json
import math
import pathlib
import re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SITIO = RAIZ / "salidas" / "visor" / "pontevedra"
MET = RAIZ / "datos" / "procesado" / "metricas"


def lee(nombre):
    with (SITIO / nombre).open(encoding="utf-8") as f:
        return json.load(f, parse_constant=lambda s: (_ for _ in ()).throw(
            ValueError(f"JSON no valido: {s}")))


def filas(nombre):
    with (MET / nombre).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def verifica():
    m = lee("manifest.json")
    r = filas("ranking_final_pontevedra.csv")
    claves = {(p["concello"], p["parroquia"]): p for p in r}
    assert len(claves) == len(r) == m["n_parroquias"] == 563
    assert len(m["concellos"]) == m["n_concellos"] == 54
    assert {c["concello"] for c in m["concellos"]} == {p["concello"] for p in r}
    campos = ["ha_medida", "ha_arbolado", "ha_sobre_35m", "ha_prohibida_min",
              "ha_prohibida_max", "ha_prohibida_punto_medio"]
    vistas = set()
    for f in lee("datos/parroquias.geojson")["features"]:
        p = f["properties"]
        if p["puesto"] is None:
            assert p["ha_prohibida_min"] is None, "Sin datos convertido en cero"
            continue
        key = p["NOMECONCEL"], p["PARROQUIA"]
        assert key not in vistas
        vistas.add(key)
        original = claves[key]
        assert int(p["puesto"]) == int(original["puesto"])
        for campo in campos:
            assert math.isclose(p[campo], float(original[campo]), abs_tol=1e-6), (key, campo)
        assert p["ha_prohibida_min"] <= p["ha_prohibida_max"]
        assert f["geometry"] is not None
    assert vistas == claves.keys(), "Faltan parroquias en el mapa"
    for campo, total in m["totales"].items():
        assert math.isclose(total, sum(float(p[campo]) for p in r), abs_tol=1e-5)

    ids = set()
    tipos = {"eucaliptal_35m", "rodal_ifn", "disperso_copas"}
    n_areas = 0
    for c in m["concellos"]:
        d = lee(c["archivo"])
        assert len(d["puntos"]["features"]) == c["puntos"]
        local = set()
        for f in d["puntos"]["features"]:
            p = f["properties"]
            assert p["NOMECONCEL"] == c["concello"]
            assert p["tipo"] in tipos and p["ha"] > 0
            assert p["id_punto"] not in ids
            ids.add(p["id_punto"]); local.add(p["id_punto"])
            x, y = f["geometry"]["coordinates"]
            assert -9.5 < x < -7.5 and 41.5 < y < 43.5
            assert c["bbox"][0] - 1e-6 <= x <= c["bbox"][2] + 1e-6
            assert c["bbox"][1] - 1e-6 <= y <= c["bbox"][3] + 1e-6
        for f in d["areas"]["features"]:
            assert f["properties"]["id_punto"] in local
            assert f["geometry"]["type"] in {"Polygon", "MultiPolygon"}
            n_areas += 1
    assert len(ids) == m["n_puntos"]
    for nombre in ("ranking_final_pontevedra.csv", "ranking_final_concello_pontevedra.csv",
                   "puntos_inspeccion_pontevedra.csv"):
        assert (MET / nombre).read_bytes() == (SITIO / nombre).read_bytes(), nombre
    web = RAIZ / "scripts" / "web"
    versiones = {}
    for nombre in ("comun.css", "portada.css", "portada.js", "visor.css", "visor.js"):
        contenido = (web / nombre).read_text(encoding="utf-8").encode("utf-8")
        # read_text: tolera el CRLF que pone Git al hacer checkout en Windows.
        assert (SITIO / nombre).read_text(encoding="utf-8").encode("utf-8") == contenido, nombre
        versiones[f"__{nombre}__"] = hashlib.sha256(contenido).hexdigest()[:12]
    for nombre in ("index.html", "mapa.html"):
        html = (web / nombre).read_text(encoding="utf-8")
        for marca, version in versiones.items():
            html = html.replace(marca, version)
        assert (SITIO / nombre).read_text(encoding="utf-8") == html, nombre

    # La portada lleva las mismas cotas, y sus cifras escritas salen de los datos.
    portada = lee("portada.json")["parroquias"]
    medidas = {(c, p): (lo, hi) for p, c, lo, hi, d in portada if lo is not None}
    assert medidas.keys() == claves.keys()
    for key, (lo, hi) in medidas.items():
        assert math.isclose(lo, float(claves[key]["ha_prohibida_min"]), abs_tol=1e-6)
        assert math.isclose(hi, float(claves[key]["ha_prohibida_max"]), abs_tol=1e-6)
    assert all(d.startswith("M") for *_, d in portada), "Parroquia sin trazo"

    # Capas compactas del mapa: vista general y detalle sin perdida por concello.
    def decodifica(cadena, prec):
        i = x = y = 0
        pts = []
        while i < len(cadena):
            shift = res = 0
            while True:
                b = ord(cadena[i]) - 63; i += 1
                res |= (b & 31) << shift; shift += 5
                if b < 32: break
            x += ~(res >> 1) if (res & 1) else (res >> 1)
            shift = res = 0
            while True:
                b = ord(cadena[i]) - 63; i += 1
                res |= (b & 31) << shift; shift += 5
                if b < 32: break
            y += ~(res >> 1) if (res & 1) else (res >> 1)
            pts.append([x / prec, y / prec])
        if len(pts) > 2:
            pts.append(pts[0])
        return pts

    vista = lee("datos/parroquias-vista.pack.json")
    assert len(vista["f"]) == len(vistas)
    assert all(len(row[10]) > 0 for row in vista["f"]), "Parroquia vacia en vista"
    por_clave_gj = {(f["properties"]["NOMECONCEL"], f["properties"]["PARROQUIA"]): f["geometry"]
                    for f in lee("datos/parroquias.geojson")["features"]}
    franjas_vistas = set()
    for c in m["concellos"]:
        ruta_f = c["archivo"].replace("concello-", "franjas-").replace(".json", ".pack.json")
        pack = lee(ruta_f)
        for parr, epolys in pack["f"]:
            key = (c["concello"], parr)
            assert key not in franjas_vistas
            franjas_vistas.add(key)
            dec = [[decodifica(r, pack["p"]) for r in poly] for poly in epolys]
            g = por_clave_gj[key]
            orig = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
            assert len(dec) == len(orig), (key, "n_polys")
            for p_dec, p_orig in zip(dec, orig):
                assert len(p_dec) == len(p_orig), (key, "n_rings")
                for r_dec, r_orig in zip(p_dec, p_orig):
                    assert len(r_dec) == len(r_orig), (key, "n_pts")
                    for (dx, dy), (ox, oy) in zip(r_dec, r_orig):
                        assert abs(dx - ox) <= 1e-5 and abs(dy - oy) <= 1e-5, key
    assert franjas_vistas == set(por_clave_gj.keys()), "Faltan parroquias en franjas por concello"

    texto = (SITIO / "index.html").read_text(encoding="utf-8")
    portada_js = (SITIO / "portada.js").read_text(encoding="utf-8")
    mapa_html = (SITIO / "mapa.html").read_text(encoding="utf-8")
    assert "<datalist" not in texto and "<datalist" not in mapa_html
    assert "portátil" not in texto.lower() and "laptop" not in portada_js.lower()
    miles = lambda v: f"{math.floor(v):,}".replace(",", ".")
    miles_en = lambda v: f"{math.floor(v):,}"
    for c in ("ha_medida", "ha_arbolado", "ha_prohibida_min", "ha_prohibida_max"):
        assert miles(m["totales"][c]) in texto, f"La portada no refleja {c}"
        assert miles_en(m["totales"][c]) in portada_js, f"portada.js EN no refleja {c}"
    # Comprobaciones contra los CSV de validacion y malla del repo.
    proc = RAIZ / "datos" / "procesado"
    with (proc / "validacion_pontevedra" / "resumen_producto.csv").open(encoding="utf-8-sig") as f:
        vp = next(csv.DictReader(f))
    with (proc / "validacion" / "calibracion_resumen.csv").open(encoding="utf-8-sig") as f:
        cal = next(csv.DictReader(f))
    with (proc / "malla_lidar_pontevedra.csv").open(encoding="utf-8-sig") as f:
        n_bloques = sum(1 for _ in csv.DictReader(f))
    with (proc / "validacion_pontevedra" / "anotacion_humana.csv").open(encoding="utf-8-sig") as f:
        n_hum = sum(1 for _ in csv.DictReader(f))
    with (proc / "validacion_pontevedra" / "anotacion.csv").open(encoding="utf-8-sig") as f:
        n_pref = sum(1 for row in csv.DictReader(f) if row["ms"] == "0")
    with (proc / "validacion_persistencia" / "veredictos.csv").open(encoding="utf-8-sig") as f:
        post = [row for row in csv.DictReader(f) if row["estado"] == "evento" and float(row["anho_evento"]) > 2024]
        post_ok = sum(1 for row in post if row["veredicto"] == "confirmado")
    with (proc / "validacion" / "anotacion.csv").open(encoding="utf-8-sig") as f:
        n_lista_ojo = sum(1 for row in csv.DictReader(f)
                          if row["clase"] == "arbol" and row["tipo"] in {"pino", "eucalipto", "acacia"})

    assert f"{n_bloques:,}".replace(",", ".") in texto
    assert f"{n_bloques:,}" in portada_js
    assert f"{int(cal['n_anotados'])} puntos" in texto and f"{int(cal['n_anotados'])} points" in portada_js
    assert f"{cal['umbral_youden_m'].replace('.', ',')}\u00a0m" in texto or f"{cal['umbral_youden_m'].replace('.', ',')}&nbsp;m" in texto
    assert f"{int(vp['n_anotados'])} puntos" in texto and f"{n_hum}" in texto and f"{n_pref}" in texto
    assert f"{post_ok} de {len(post)} confirmado" in texto
    assert f"{n_lista_ojo} de la lista" in texto
    feno = (MET / "fenologia_comarca.log").read_text(encoding="utf-8", errors="replace")
    assert "0.746" in feno and "AUC 0,746" in texto and "AUC 0.746" in portada_js
    # El manifiesto redondea la tasa a 4 decimales; la portada, a 1.
    fp = re.search(r'data-i18n-html="ddFp">([\d,]+)&nbsp;% <small>IC95 ([\d,]+) a ([\d,]+)<', texto)
    assert fp, "Falta tasa de FP en portada"
    for escrito, campo in zip(fp.groups(), ("tasa_fp", "tasa_fp_lo", "tasa_fp_hi")):
        assert abs(float(escrito.replace(",", ".")) - m[campo] * 100) <= 0.0501, campo
    sens = re.search(r'data-i18n-html="ddSens">([\d,]+)&nbsp;% <small>IC95 ([\d,]+) a ([\d,]+)<', texto)
    assert sens, "Falta sensibilidad en portada"
    for escrito, campo in zip(sens.groups(), ("sensibilidad", "sens_lo", "sens_hi")):
        assert abs(float(escrito.replace(",", ".")) - float(vp[campo]) * 100) <= 0.0501, campo
    hashes = {"leaflet.js": "20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=",
              "leaflet.css": "p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="}
    for nombre, esperado in hashes.items():
        contenido = (SITIO / "vendor" / "leaflet" / nombre).read_bytes()
        assert base64.b64encode(hashlib.sha256(contenido).digest()).decode() == esperado
    # Comprobar los recursos locales sin depender de la disponibilidad del CDN.
    for carpeta in ("vendor", "img"):
        for origen in (web / carpeta).rglob("*"):
            if origen.is_file():
                destino = SITIO / origen.relative_to(web)
                assert destino.read_bytes() == origen.read_bytes(), origen.name
    assert (SITIO / "vendor" / "leaflet" / "LICENSE").exists()
    assert (SITIO / ".nojekyll").exists()
    print(f"OK: {len(vistas)} parroquias, {len(m['concellos'])} concellos, "
          f"{len(ids)} puntos y {n_areas} manchas; cotas identicas al ranking validado.")


if __name__ == "__main__":
    verifica()
