# Diseño del change e1-contrato

## Endpoints
- Sin rutas nuevas: se endurecen y se ordenan GET /api/vehiculos, GET /api/estaciones y GET /api/estaciones/:id.
- GET /api/vehiculos: query zod estricta `{ tipo?: "BICI"|"PATINETE", estacionId?: string no vacío, bateriaMin?: texto /^\d+$/ con valor 0..100, soloDisponibles?: "true"|"false" }`. Presente pero vacío, mayúsculas/minúsculas distintas, decimales, negativos o texto: 422 `{ code: "PARAMETRO_INVALIDO", message }`. Hoy `bateriaMin=` pasa como 0 (z.coerce) y un ZodError acaba en 500: hay que corregir ambos.
- 200 sin cambios de forma: `{ total, vehiculos }`, `{ total, estaciones }` y la ficha con `vehiculos`; solo cambia el orden.
- Orden (D-011, D-012): estaciones por `nombre` con `localeCompare(a, b, 'es', { sensitivity: 'base' })` y desempate por id natural; vehículos por id natural (prefijo y después número). Se aplica tras filtrar, también al listado filtrado y a la ficha.

## Orden de validación
- Primero los parámetros de la query (422, D-001), después la existencia de `estacionId` (404), según D-013. `tipo=DRON&estacionId=ST-99` da 422.

## Parámetros
- Ninguno de `negocio.ts`. El rango 0..100 de `bateriaMin` es del filtro (ya en `filtrosVehiculos`) y no es `bateriaMinimaPct`.

## Decisiones
- D-001 (422 para entrada inválida), D-009 (rangos y enums), D-011 (orden de nombres), D-012 (orden natural de ids), D-013 (422 antes que 404), D-031 (minúsculas y vacíos), D-034 (E1 como base, sin `estado`/`zonaId` de CR1).

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` da `{ app, db }` en `:memory:` sembrada; no hace falta ampliarlo. Cada test crea su app, usa `X-Usuario: u1` y no necesita `X-Reloj`.
- Los 422 usan la semilla sin cambios. US-8 CA7: ST-99 no existe en la semilla, no hay que preparar nada.
- US-12 CA5: `db.prepare("INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES ('ST-10','Ágora',16,1)").run()` antes de la petición.
- Los tests de US-12 comparan el array de ids tal como llega, SIN `sort()` (los de e1-busqueda ordenan antes de comparar; estos no). Las listas largas se generan con un helper de rango (B-001 a B-060, P-001 a P-020).

## Fuera de alcance
- `reservable`/`bateriaBaja` (e1-derivados), pantallas (e1-web, US-13 a US-15), filtros `estado`/`zonaId` y FUERA_DE_ESTACION (CR1), paginación y orden configurable.
