# Limpieza de datos locales de Faixas

**Fecha:** 04/11/2026  
**Tipo:** Mantenimiento y optimización del almacenamiento  
**Estado del proyecto:** Finalizado

## 1. Objetivo

Reducir el espacio ocupado por Faixas en el almacenamiento local, eliminando datos originales descargables y productos intermedios regenerables, sin modificar el código fuente ni eliminar deliberadamente los resultados finales y las evidencias de validación.

La operación se realizó una vez finalizada la ejecución principal del proyecto.

## 2. Directorios eliminados

|Directorio|Contenido|Motivo de eliminación|
|---|---|---|
|`datos/crudo/`|Datos originales descargados|Recuperables desde las fuentes originales|
|`datos/procesado/lidar/`|Rásteres y productos derivados de LiDAR|Regenerables mediante el pipeline|
|`datos/procesado/orto25/`|Ortofotos y archivos intermedios|Caché regenerable|
|`datos/procesado/s2/`|Datos Sentinel-2 procesados|Regenerables a partir de las fuentes|
|`datos/procesado/catastro_celdas/`|Datos intermedios del Catastro|Regenerables mediante los scripts|

La eliminación se realizó en el sistema de archivos local. No implica la eliminación de archivos del repositorio remoto de GitHub.

## 3. Espacio recuperado

|Métrica|Valor aproximado|
|---|---|
|Tamaño inicial|41,9 GB|
|Tamaño posterior|3,4 GB|
|Espacio recuperado|38,5 GB|
|Reducción|92 %|

La limpieza permite conservar una versión local mucho más ligera del proyecto.

## 4. Información conservada

No se incluyeron en esta limpieza:

- Código fuente y scripts de procesamiento.
    
- Documentación y archivos de configuración.
    
- Anotaciones y resultados de validación.
    
- Modelos y otros artefactos almacenados fuera de los directorios eliminados.
    
- Resultados finales y archivos del visor.
    

Estos archivos se consideran prioritarios para documentar, verificar y reutilizar el trabajo realizado.

## 5. Implicaciones para la reproducibilidad

Los directorios eliminados forman parte de las etapas de adquisición y procesamiento de datos del proyecto.

Su recuperación requiere volver a ejecutar los procedimientos correspondientes, utilizando los scripts y las fuentes documentadas.

**Consideraciones:**

1. Los datos originales deben seguir disponibles en sus fuentes externas.
    
2. Las versiones de los datos descargados pueden cambiar con el tiempo.
    
3. La regeneración de productos intermedios puede requerir un tiempo de procesamiento considerable.
    
4. La reproducción exacta de los resultados depende también de las versiones del software, los parámetros y las condiciones de ejecución.
    
5. La limpieza no constituye por sí misma una prueba de reproducibilidad completa.
    

Por tanto, el proyecto conserva su estructura de procesamiento, pero la reconstrucción íntegra de los datos eliminados no se ha verificado tras esta operación.

## 6. Conclusión

La limpieza reduce aproximadamente un 92 % el almacenamiento local de Faixas, eliminando principalmente datos descargables y productos intermedios.

Se mantiene una versión ligera del proyecto para su consulta, documentación y posible reutilización.

En caso de reanudar el desarrollo, será necesario reconstruir los datos correspondientes a las etapas eliminadas antes de ejecutar los procesos que dependan de ellos.