# Diseño del change nucleo

## Endpoints
- GET /api/salud: sin entrada. 200 `{ estado: "ok", ahora: <ISO UTC de req.now> }`.
- Ruta no definida: 404 `NO_ENCONTRADO`. Fallo inesperado: 500 `ERROR_INTERNO` genérico.
- Middlewares en orden: reloj (X-Reloj, zod), usuario (X-Usuario u1 a u5, zod), rutas, 404, manejador de errores.
- Catálogo en `src/errors.ts` (code a status, clase `ErrorNegocio`). 409: FUERA_DE_SERVICIO, VEHICULO_NO_DISPONIBLE, USUARIO_BLOQUEADO, PRESTAMO_ACTIVO, BATERIA_INSUFICIENTE, RESERVA_CADUCADA, NO_ES_TITULAR, ESTACION_NO_OPERATIVA, ESTACION_LLENA, BONO_YA_ACTIVO, INCIDENCIA_DUPLICADA, LIMITE_INCIDENCIAS, ROL_NO_AUTORIZADO, TRANSICION_INVALIDA.

## Orden de validación
- Parámetros inválidos (422, incluidas X-Reloj y X-Usuario) antes que el recurso inexistente (404), según D-013.

## Parámetros
- `negocio.ts`, 23 nombres de nucleo.md, uno una vez cada uno y con su etiqueta `[Ex-Rn]` en la misma línea: horaApertura, horaCierre, bateriaMinimaPct, reservaMin, descargaMinPorPunto, excesoMin, biciGratisMin, biciBonoGratisMin, bloqueMin, bloqueCent, patineteDesbloqueoCent, patineteMinCent, plusDescuentoPct, topeDiarioCent, recargoCent, excesosBloqueo, ventanaExcesosDias, bloqueoDias, bonoDias, descripcionMin, descripcionMax, incidenciasDiaMax, bateriaCompletaPct.

## Semilla sin escenario propio (la fija nucleo.md)
- Usuarios u1 Laia Ferrer, u2 Marc Soler, u3 Nerea Climent (USUARIO), u4 Pau Gisbert (OPERARIO), u5 Joan Martí (GESTOR). Bonos: u2 PLUS 2026-11-15 a 2026-12-14; u3 BASICO 2026-11-01 a 2026-11-30.
- Incidencia FRENOS, GRAVE, ABIERTA sobre B-060, de u2 el 2026-11-29: "Freno trasero sin respuesta".
- D-050: dos préstamos FINALIZADO de u3 con `excedido = true`, B-001, origen y destino ST-01, devueltos a las 12:00 Europe/Madrid el 2026-11-02 y el 2026-11-20; inicio antes de las 08:00. Sin reservas ni más préstamos.

## Decisiones
- D-001, D-003, D-005, D-006, D-009, D-013, D-016 y D-050.

## Arnés de test
- No existe nada aún (`apps/api/test/aceptacion/` vacío): lo crea el programador (tarea 5.1): `crearApp(db)` en `src/app.ts` y `sembrar(db)` en `src/db/seed.ts`.
- Cada test crea una base `:memory:`, la siembra y monta `crearApp(db)` con supertest. Hora con X-Reloj; usuario con X-Usuario; NODE_ENV es `test` en vitest.
- NUCLEO-4 y NUCLEO-5 leen la base con SQL. Ficheros: `apps/api/test/aceptacion/nucleo.test.ts` y `apps/web/test/humo.test.tsx`.

## Fuera de alcance
- Endpoints de E1 a E5, pantallas, login, mapa, tiempo real, lógica real de los puntos de extensión y valores del panel de E4.
