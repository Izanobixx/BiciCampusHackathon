# Diseño del change e5-exportar-viajes

## Endpoints
- GET /api/usuarios/:id/viajes.csv, sin cuerpo. Router nuevo `routes/usuarios.ts`, montado en `crearApp` tras `vehiculos`. Zod: `req.usuario` presente y `:id` cadena no vacía; si falta `X-Usuario`, 422 `PARAMETRO_INVALIDO`. Un `X-Usuario` fuera de u1 a u5 ya lo rechaza el middleware `usuario`, con el mismo 422.
- `req.usuario !== :id` da 409 `NO_ES_TITULAR`, también si `:id` no existe (D-097): este endpoint nunca devuelve 404.
- 200 con `Content-Type: text/csv; charset=utf-8` y `Content-Disposition: attachment; filename="viajes.csv"`. Cuerpo enviado como `Buffer` UTF-8: BOM `﻿`, cabecera, filas, todo con `\r\n` y `;` (D-098). Función pura `construirCsv(filas)` en `domain/exportacion.ts`, con escape RFC 4180.
- Filas: `prestamos` con `estado = 'FINALIZADO'` del titular (`prestamos-repo.ts`). Orden en JS por `new Date(fin).getTime()` descendente y luego `id` descendente: la semilla guarda `fin` con `+01:00` y e2-reservar en UTC, así que el orden por texto en SQL no sirve.
- Alcance de columnas en este change: la cabecera es siempre las 11 columnas de E5-R3 (constante `COLUMNAS_VIAJES`). Cada fila lleva 11 campos, con `codigo` (`prestamos.codigo`, D-102), `vehiculo` (`vehiculo_id`) y `fin` (ISO local `Europe/Madrid`, `Intl.DateTimeFormat`, `2026-11-20T12:00`) informados, porque los escenarios identifican las filas con ellos. El resto de campos va vacío hasta e5-contenido-csv (US-82, US-83), que los completa.

## Orden de validación
- 422 (`X-Usuario` ausente o inválido) antes que 409 `NO_ES_TITULAR`, D-013. No hay 404.

## Parámetros
- Ninguno de `negocio.ts`: el formato (BOM, `;`, `\r\n`, nombre de fichero) son constantes de formato de E5-R2, no valores de negocio.

## Decisiones
- D-001, D-013, D-050, D-097, D-098, D-102 (solo `codigo` y `vehiculo`).

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (base `:memory:` sembrada, `{ app, db }`), X-Usuario y X-Reloj (no necesario). No hay que ampliar el arnés.
- u3 ya trae en la semilla dos préstamos FINALIZADO de B-001 (2-nov y 20-nov, 12:00 CET, `BC-D050A` y `BC-D050B`, D-050). u1 y u2 no traen ninguno.
- Los demás préstamos (u2 FINALIZADO, EN_CURSO de P-002 o B-001, empate a `fin` 2026-11-10T12:00 con ids distintos) se crean en el test con SQL sobre `db`: `prestamos(codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado)`, con `codigo` único.
- Los tests leen el cuerpo como bytes (`.buffer(true).parse(...)` de supertest) para comprobar el BOM; el resto, como texto sin BOM, separado por `\r\n`.

## Código del préstamo
- El CSV muestra `codigo` tal como está guardado en `prestamos.codigo`; no se formatea desde el id. La semilla conserva sus códigos (`BC-D050A`, `BC-D050B`) y no se toca.
- El formato `BC-` más 4 cifras (D-102) se comprueba con un préstamo creado por la API de e2-reservar, no con la semilla. Ningún escenario de este change depende de él.

## Fuera de alcance
- Contenido de las columnas (E5-R3, E5-R4: tipo, origen, destino, inicio, minutos, importes, zona de devolución libre): e5-contenido-csv.
- Botón "Descargar mis viajes" (E5-R6): e5-web. Importes de E3 y escape de campos con texto libre (D-098, sin escenario).

## Pendiente
- e5-contenido-csv (US-82, US-83) y e5-web (US-84) quedan fuera de alcance hoy. Reparto de columnas confirmado: cabecera de 11 columnas siempre; `codigo`, `vehiculo` y `fin` informados, el resto vacío; orden por instantes en JS.
