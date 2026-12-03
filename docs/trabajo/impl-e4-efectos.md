# impl e4-efectos
Tasks hechas: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.1, 3.2, 4.1
Tasks no hechas: 3.3 (cobro cero R7, depende de e3-tarifas), 3.4 (prueba manual, sin tocar)
Ficheros: apps/api/src/domain/incidencias.ts, apps/api/src/domain/extensiones.ts (retirado el stub estadoAlDevolver), apps/api/src/db/incidencias-repo.ts, apps/api/src/db/prestamos-repo.ts, apps/api/src/routes/incidencias.ts, apps/api/src/routes/prestamos.ts, apps/api/test/unit/efectos.test.ts, apps/api/test/unit/extensiones.test.ts (quitado el caso del stub)
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-040, D-044, D-047
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
BLOQUEO: devolver no devuelve importeCent ni recargoCent porque e3-tarifas (origin/e3-tarifas) no está integrada. Fallan 9 tests: US-71 CA1 a CA8 y US-72 CA4. No se ha inventado ni copiado e3-tarifas.
vitest (change): Tests  9 failed | 30 passed (39)
npm test: no verde, solo por esos 9 tests
