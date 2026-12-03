## 1. Dominio
- [ ] 1.1 En apps/api/src/domain/vehiculos.ts, endurecer `filtrosVehiculos` [E1-R5]: `bateriaMin` solo acepta texto con regex de enteros sin signo y valor 0..100 (rechaza "", "-1", "50.5", "abc", "101"); `estacionId` con `min(1)`; `tipo` y `soloDisponibles` siguen siendo enum exacto.
- [ ] 1.2 Función pura `compararIdsNatural(a, b)` en apps/api/src/domain/ordenacion.ts [E1-R7]: prefijo alfabético primero y después la parte numérica como número.
- [ ] 1.3 Funciones puras `ordenarEstaciones(lista)` (nombre con `localeCompare(..., 'es', { sensitivity: 'base' })`, desempate por id natural) y `ordenarVehiculos(lista)` (id natural) en el mismo fichero [E1-R7].
- [ ] 1.4 Tests unitarios de `compararIdsNatural` (B-009 antes que B-010, B-060 antes que P-001, ids de distinta longitud) y de `ordenarEstaciones` (Acceso antes que Ágora; empate de nombre resuelto por id), porque la aceptación solo ejerce la semilla.

## 2. API
- [ ] 2.1 En routes/vehiculos.ts usar `safeParse` sobre `req.query` y lanzar `ErrorNegocio("PARAMETRO_INVALIDO", ...)` si falla, antes de comprobar la estación (422 antes que 404, D-013).
- [ ] 2.2 Ordenar la respuesta de GET /api/vehiculos con `ordenarVehiculos` tras filtrar.
- [ ] 2.3 Ordenar GET /api/estaciones con `ordenarEstaciones` y los `vehiculos` de GET /api/estaciones/:id con `ordenarVehiculos` (routes/estaciones.ts).
- [ ] 2.4 Comprobar que los tests existentes de e1-estaciones, e1-busqueda y e1-derivados siguen en verde con el nuevo orden y el nuevo esquema.
