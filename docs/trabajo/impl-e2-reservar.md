# impl e2-reservar
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 2.1, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3
Ficheros: apps/api/src/domain/prestamos.ts, apps/api/src/db/prestamos-repo.ts, apps/api/src/routes/vehiculos.ts, apps/api/src/app.ts, apps/api/src/arnes.ts, apps/api/test/unit/horario.test.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-001, D-005, D-013, D-016, D-050, D-070, D-071, D-072, D-073
Supuestos de arnés implementados: nuevaApp(opciones?: { politicaBloqueo }) y crearApp(db, deps?)
Desviaciones: ninguna
Nota: `npm run build` raíz falla en apps/web (falta @fontsource/barlow-semi-condensed/500.css, ajeno a este change); `npm -w apps/api run build` pasa.
vitest (change): Tests  72 passed (72) (aceptación + unit)
npm test: ℹ pass 177 / ℹ fail 0
