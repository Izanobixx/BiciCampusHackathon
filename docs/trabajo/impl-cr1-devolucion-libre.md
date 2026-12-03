# impl cr1-devolucion-libre
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6
Ficheros: apps/api/src/db/conexion.ts, db/seed.ts, db/consultas.ts, db/prestamos-repo.ts, domain/negocio.ts, domain/estaciones.ts, domain/prestamos.ts, domain/vehiculos.ts, errors.ts, app.ts, routes/zonas.ts, routes/prestamos.ts, routes/vehiculos.ts; correccion QA ALTA: apps/api/test/unit/derivados.test.ts, apps/api/test/unit/vehiculos.test.ts
Parámetros añadidos a negocio.ts: recargoLibreCent: 100 // [CR1-C5]; devolucionesLibresMax: 3 // [CR1-C6]; ventanaDevolucionesLibresDias: 7 // [CR1-C6]
Decisiones aplicadas: D-001, D-013, D-051, D-052, D-054, D-055, D-056, D-058, D-062, D-067
Supuestos de arnés implementados: ninguno (sembrar usa INSERT OR REPLACE en zonas porque nucleo.test.ts re-siembra sin vaciar zonas)
Desviaciones: ninguna
Correccion QA (ALTA): `npm run build` fallaba en apps/api (TS2345) porque VehiculoPresente exige zonaId y los fixtures de los tests unitarios derivados.test.ts y vehiculos.test.ts no lo incluian. Se añadio zonaId: null a ambos fixtures. `npm run build` ahora pasa en api y web (tsc --noEmit y vite build). Hallazgos BAJA no tocados (fuera de alcance).
vitest (change): Tests  161 passed (161)
npm test: Tests  614 passed (614) (api); Tests  70 passed (70) (web)
