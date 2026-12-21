from pathlib import Path
from PIL import Image
import numpy as np

# Obtiene el directorio exacto donde reside este script
DIRECTORIO_ACTUAL = Path(__file__).resolve().parent

def arreglar_contraste_grafico(nombre_archivo):
    ruta = DIRECTORIO_ACTUAL / nombre_archivo
    
    if not ruta.is_file():
        raise FileNotFoundError(f"No se encuentra el archivo en: {ruta}")

    img = Image.open(ruta).convert("RGBA")
    arr = np.array(img, dtype=np.float32)

    # 1. Rellenar transparencia sobre fondo blanco
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3] / 255.0
    arr_rgb = arr[:, :, :3] * a[..., None] + 255.0 * (1.0 - a[..., None])

    # 2. Localizar las barras celestes claras para intensificarlas
    diferencia_blanco = 255.0 - np.mean(arr_rgb, axis=-1)
    es_celeste = (diferencia_blanco > 10) & (diferencia_blanco < 75) & (arr_rgb[:, :, 2] > arr_rgb[:, :, 0])

    # Incrementar contraste
    arr_rgb[es_celeste, 0] = np.clip(arr_rgb[es_celeste, 0] - 38, 0, 255)
    arr_rgb[es_celeste, 1] = np.clip(arr_rgb[es_celeste, 1] - 25, 0, 255)

    resultado = Image.fromarray(np.uint8(arr_rgb), mode="RGB")
    resultado.save(ruta, "PNG", optimize=True)
    print(f"Grafico actualizado correctamente en: {ruta}")

if __name__ == "__main__":
    arreglar_contraste_grafico("17_ranking_concellos.png")