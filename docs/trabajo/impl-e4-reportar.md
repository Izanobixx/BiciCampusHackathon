# impl e4-reportar
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 3.1, 3.2, 3.3
Ficheros: apps/api/src/domain/incidencias.ts, apps/api/src/db/incidencias-repo.ts, apps/api/src/routes/incidencias.ts, apps/api/src/app.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-001, D-003, D-009, D-013, D-038
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
vitest (change): Tests  40 passed (40)
npm test: # fail 0 (api 283 passed, web 26 passed, sistema 180 pass)
npm run build: FALLA en apps/api por el test sellado e4-reportar.test.ts(356,57) TS2345 (`tipos[i]` es string | undefined con noUncheckedIndexedAccess). No es código de src; no puedo tocar el test. Hay que corregirlo en el test.
