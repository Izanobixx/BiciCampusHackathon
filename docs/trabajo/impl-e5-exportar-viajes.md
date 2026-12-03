# impl e5-exportar-viajes
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 2.1, 3.1, 3.2, 3.3
Ficheros: apps/api/src/domain/exportacion.ts, apps/api/src/routes/usuarios.ts, apps/api/src/db/prestamos-repo.ts, apps/api/src/app.ts, apps/api/test/unit/exportacion.test.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-001, D-013, D-097, D-098, D-102
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna en la lógica. Aviso: `npm run build` (tsc --noEmit) falla por 8 errores TS2532 (noUncheckedIndexedAccess) dentro del test sellado apps/api/test/aceptacion/e5-exportar-viajes.test.ts (líneas 51-54, 82, 118-120: `f[0].x`), que no puedo editar. Mis ficheros compilan sin errores. Hace falta corregir el test sellado o excluir los tests de la comprobación de tipos.
vitest (change): Tests  18 passed (18)
npm test: ℹ fail 0 (api 142 passed, web 3 passed, sistema 180 passed)
