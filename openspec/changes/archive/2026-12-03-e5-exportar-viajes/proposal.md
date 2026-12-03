# Propuesta: e5-exportar-viajes

## Por qué
El stakeholder pide un fichero que se abra en Excel con lo que gasta cada usuario en bici. E5 es stretch; este change construye la base: el endpoint, el acceso solo para el titular y el formato del fichero.

## Qué cambia
- Nuevo endpoint GET /api/usuarios/:id/viajes.csv, capacidad nueva `exportacion`.
- Solo el titular lo descarga (409 `NO_ES_TITULAR`); sin `X-Usuario` válido, 422 `PARAMETRO_INVALIDO`.
- Devuelve los préstamos FINALIZADO, el más reciente primero (desempate por id descendente).
- CSV UTF-8 con BOM, `;`, `\r\n`, cabecera de 11 columnas y descarga como `viajes.csv`; sin viajes, solo la cabecera.

## Historias y reglas
- US-80 (E5-R1): 8 escenarios.
- US-81 (E5-R2, E5-R5): 7 escenarios.
- Decisiones: D-001, D-013, D-050, D-097, D-098, D-102 (parcial).

## Impacto en otras capacidades
- Depende de `nucleo` (middleware X-Usuario y X-Reloj, errores) y de `e2-reservar` (tabla de préstamos y su código `BC-`).
- Lee `prestamos` sin modificarla. No toca `estaciones` ni `prestamos` como especificación.
- El `codigo` se muestra como está guardado; la semilla no se modifica.
- e5-contenido-csv (US-82, US-83) y e5-web quedan fuera de alcance hoy. e5-contenido-csv completa las columnas de cada fila, y e5-web (US-84) añade el botón en "Mi cuenta".
