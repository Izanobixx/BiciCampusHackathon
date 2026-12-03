# impl e3-bonos
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 3.1, 3.2, 3.3, 3.4
Ficheros: apps/api/src/domain/tarifas.ts, apps/api/src/db/prestamos-repo.ts, apps/api/src/routes/usuarios.ts, apps/api/test/unit/bonos.test.ts
Parámetros añadidos a negocio.ts: ninguno (bonoDias ya existía)
Decisiones aplicadas: D-001, D-009, D-013, D-105, D-106, D-108
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
vitest (change): Tests  25 passed (25) (22 de aceptación + 3 unitarios)
npm test: api 27 ficheros, Tests  639 passed (639). Web: e1-web, e2-web y e4-web fallan por "localStorage ... setItem/clear undefined" (entorno Node/jsdom, ajeno a este change; no toca código web).
npm run build: FALLA en apps/api por tipos en el test sellado e3-bonos.test.ts (líneas 36-38 y 156-158: "Object is possibly 'undefined'" por indexar b[0] con noUncheckedIndexedAccess). No es editable por el programador; hay que corregir el test o el tsconfig fuera de este rol. La web compila.
