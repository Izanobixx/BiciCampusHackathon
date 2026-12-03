# impl e4-panel
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 3.1, 3.2, 3.3, 4.1
Ficheros: apps/api/src/domain/panel.ts, apps/api/src/domain/incidencias.ts, apps/api/src/db/panel-repo.ts, apps/api/src/db/incidencias-repo.ts, apps/api/src/routes/panel.ts, apps/api/src/routes/incidencias.ts, apps/api/src/app.ts, apps/api/test/unit/panel.test.ts
Parámetros añadidos a negocio.ts: ninguno (ventana 168 h como constante en domain/panel.ts)
Decisiones aplicadas: D-013, D-040, D-045, D-054, D-097
Corrección QA (MEDIA): incidenciasAbiertas en db/panel-repo.ts cuenta ahora estado IN ('ABIERTA','EN_REPARACION').
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna. 3.3 verificado por los escenarios US-69 CA5-CA8 de aceptación (sin código nuevo); no se hizo commit (no pedido por el orquestador).
vitest (change): Tests  33 passed (33) (aceptación 31 + unit 2)
npm test: # pass 180 (sistema); api 359 passed (359)
