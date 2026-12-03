# Diseño del change e1-derivados

## Endpoints
- Sin rutas nuevas: se amplían GET /api/vehiculos y GET /api/estaciones/:id (ya existen; sus filtros y 404 no cambian).
- GET /api/vehiculos: 200 `{ total, vehiculos: [{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja }] }`.
- GET /api/estaciones/:id: cada elemento de `vehiculos` lleva también `reservable` y `bateriaBaja`. El listado GET /api/estaciones sigue sin `vehiculos`.
- `semaforo` ya se devuelve en ficha y listado desde e1-estaciones; este change solo lo fija con escenarios (US-4) y corrige lo que falte.
- Semántica (D-010, D-013): `bateriaBaja` = tipo PATINETE y `bateria < bateriaMinimaPct`, en cualquier estado; bici siempre false. `reservable` = estado DISPONIBLE y no `bateriaBaja`. Ambos se calculan al leer; no hay columnas nuevas.

## Orden de validación
- No hay errores nuevos: los 422 son de e1-contrato y el 404 de `estacionId` ya existe. Se mantiene D-013 (422 antes que 404).

## Parámetros
- `bateriaMinimaPct` de `negocio.ts` (ya lleva [E1-R6]). Nunca el número 20 en el código. `bateriaMin` de la query es otra cosa y no cambia.

## Decisiones
- D-005 (umbral único), D-010 (`reservable`, `bateriaBaja` boolean), D-013 (`bateriaBaja` en cualquier estado), D-030 (`semaforo` sin tilde: VACIA, NORMAL, LLENA), D-034 (E1 como base, sin deltas de CR1).

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` da `{ app, db }` en `:memory:` sembrada; no hace falta ampliarlo. Cada test crea su app y usa `X-Usuario: u1`; sin `X-Reloj`.
- Datos con SQL sobre `db`, como en e1-estaciones: `UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-001'`; `UPDATE vehiculos SET estado='EN_USO', estacion_id=NULL WHERE id='P-018'`; `UPDATE vehiculos SET bateria=100 WHERE id='P-018'`; `INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (...)` para rellenar docks (ids nuevos como B-901).
- US-4 CA5/CA6: añadir 2 o 1 bicis DISPONIBLES a ST-01 (14 + 2 = 16; 14 + 1 = 15). US-4 CA7: añadir 9 vehículos a ST-08 (7 + 9 = 16) y dejar todos en RESERVADO o AVERIADO.
- US-4 CA3: B-051 a B-055 AVERIADOS y P-018 RESERVADO. US-4 CA4: B-052 a B-055 y P-018 EN_USO con `estacion_id=NULL`; B-051 queda DISPONIBLE (docksLibres 12 - 1 = 11).
- US-11 CA6 y CA7 no ejecutan E4 ni E2 (aún no existen): fijan `bateria` por SQL (100 y 19) y comprueban solo la lectura. Con bateria_min=20 la semilla ya da P-017=20, P-018=19, P-019=10, P-020=5, P-016=40.
- Los tests buscan el vehículo por `id` en la respuesta; no dependen del orden.

## Fuera de alcance
- Orden estable (e1-contrato), 422 (e1-contrato), pantallas (e1-web), reservar o desbloquear (E2-R5, que reutilizará `bateriaMinimaPct` y la función de dominio), filtros `estado`/`zonaId` (CR1).
