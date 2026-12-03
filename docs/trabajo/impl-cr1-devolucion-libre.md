# impl cr1-devolucion-libre
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6
Ficheros: apps/api/src/db/conexion.ts, db/seed.ts, db/consultas.ts, db/prestamos-repo.ts, domain/negocio.ts, domain/estaciones.ts, domain/prestamos.ts, domain/vehiculos.ts, errors.ts, app.ts, routes/zonas.ts, routes/prestamos.ts, routes/vehiculos.ts
Parámetros añadidos a negocio.ts: recargoLibreCent: 100 // [CR1-C5]; devolucionesLibresMax: 3 // [CR1-C6]; ventanaDevolucionesLibresDias: 7 // [CR1-C6]
Decisiones aplicadas: D-001, D-013, D-051, D-052, D-054, D-055, D-056, D-058, D-062, D-067
Supuestos de arnés implementados: ninguno (sembrar usa INSERT OR REPLACE en zonas porque nucleo.test.ts re-siembra sin vaciar zonas)
Desviaciones: SPEC-DESVIADA en el test "[US-132] CA2 [CR1-C7] u4 no puede recoger B-001 EN_USO": comprueba el estado del préstamo con SELECT por vehiculo_id = 'B-001' y recibe el FINALIZADO de la semilla D-050 (u3, B-001), no el EN_CURSO que inserta el test. La semilla es de E0 y no se puede cambiar; el test debería filtrar por id o usuario. La recogida responde 409 correctamente y no toca préstamos.
vitest (change): Tests  1 failed | 160 passed (161)
npm test: Tests  1 failed | 613 passed (614) (api; web 70 passed)
