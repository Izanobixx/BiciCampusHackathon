# impl e3-tarifas
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4
Ficheros: apps/api/src/domain/tarifas.ts, apps/api/src/domain/extensiones.ts, apps/api/src/db/prestamos-repo.ts, apps/api/src/routes/prestamos.ts, apps/api/src/routes/vehiculos.ts, apps/api/test/unit/extensiones.test.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-001, D-013, D-050, D-053, D-072, D-103, D-104
Supuestos de arnés implementados: ninguno
Desviaciones: se eliminó el stub calcularImporte de extensiones.ts (lo sustituye calcularCobro en tarifas.ts) y su test unitario, que comprobaba el stub (0 y 0).
Problema abierto: `npm run build` falla por apps/api/test/aceptacion/e3-tarifas.test.ts(8,18) TS18048 "'h' is possibly 'undefined'". Es un fichero sellado que no puedo tocar; hay que corregirlo en el test.
vitest (change): Tests  54 passed (54)
npm test: # fail 0 (api 296 passed, web 26 passed, sistema 180 pass)
