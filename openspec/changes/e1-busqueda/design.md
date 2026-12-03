# Diseño del change e1-busqueda

## Endpoints
- GET /api/vehiculos: query zod `{ tipo?: "BICI"|"PATINETE", estacionId?: string, bateriaMin?: entero 0..100, soloDisponibles?: "true"|"false" (omitido = false) }`.
- 200 `{ total, vehiculos: [{ id, tipo, estacionId, estado, bateria }] }`. 404 `NO_ENCONTRADO` si `estacionId` no existe o está inactiva (ya lo hace e1-estaciones).
- Ya existe un GET /api/vehiculos mínimo (e1-estaciones, `src/routes/vehiculos.ts`): se amplía con los filtros, sin romper sus escenarios.
- Semántica (D-009, D-034): listables = DISPONIBLE, RESERVADO y AVERIADO en estación activa; EN_USO nunca. Filtros combinados con AND. `bateriaMin` compara `bateria >= bateriaMin` y excluye las bicis (bateria null). `soloDisponibles=true` deja solo DISPONIBLE.

## Orden de validación
- Parámetros (422) antes que el recurso (404), según D-013. Aquí el único error es el 404 de `estacionId`; los escenarios 422 (valores inválidos, vacíos, minúsculas) son de e1-contrato, que reutiliza el esquema zod de este change.
- Sin orden garantizado en la lista: el orden estable (E1-R7) lo añade e1-contrato.

## Parámetros
- Ninguno de `negocio.ts`: `bateriaMin` lo envía el usuario y no se lee de `bateriaMinimaPct` [E1-R6].

## Decisiones
- D-009, D-034 (E1 como base, sin los deltas de CR1: nada de `estado`, `zonaId` ni FUERA_DE_ESTACION), D-013 (orden), D-001 (formato de error), D-031 (solo para e1-contrato).

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` da `{ app, db }` sobre `:memory:` sembrada; no hace falta ampliarlo.
- Cada test crea su app y usa `X-Usuario: u1`; no hay dependencia horaria, no hace falta `X-Reloj`.
- Datos: SQL sobre `db`: `UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-002'`; `UPDATE vehiculos SET estado='EN_USO', estacion_id=NULL WHERE id='P-001'`. B-060 ya es AVERIADO en la semilla.
- US-6 CA1, CA2 y CA6 usan el B-060 AVERIADO de la semilla; P-017 tiene batería 20 y P-018 batería 19 en la semilla.
- Los tests comparan conjuntos de ids (`sort`), no el orden.

## Fuera de alcance
- 422 y vacíos (e1-contrato), orden estable (e1-contrato), `reservable` y `bateriaBaja` (e1-derivados), pantalla de búsqueda (e1-web, US-15), filtro `estado`/`zonaId` y FUERA_DE_ESTACION (CR1).
