# Change nucleo

Entrada del arquitecto para el change `nucleo` (ola 0, capacidad `nucleo`). Construye la base sobre la que se apoyan E1 a E5: monorepo, API vacía de negocio pero con sus cimientos, seed completo, web vacía con entorno de test y los valores de negocio etiquetados. Fuentes: E0 a E4 de la wiki, `.claude/hints/stack-y-estandares.md` y las decisiones D-001, D-003, D-006, D-009 y D-013 (resumidas en la skill contrato-bicicampus; si `docs/memoria/decisiones.md` dice otra cosa, manda decisiones.md), más D-016 y D-050 (ver Decisiones).

## 1. Monorepo
- `package.json` raíz con `"workspaces": ["apps/api", "apps/web"]`.
- Scripts raíz: `"test:sistema": "node --test \"test/sistema/*.test.mjs\""` (ya existe) y `"test": "npm run test --workspaces --if-present && npm run test:sistema"`. Además, los que espera el CI: `dev`, `build` (ambos con `--workspaces --if-present`) y `seed` (`npm run seed -w apps/api`).
- `apps/api`: Node 22, TypeScript estricto, Express 5, better-sqlite3, zod; en desarrollo tsx, vitest, supertest y los tipos. Scripts `dev`, `test`, `build` y `seed`.
- `apps/web`: React, Vite y TypeScript estricto. Ver el apartado 4.

## 2. API Express (:3001, prefijo /api)
- Estructura: `src/domain/` (funciones puras con `now: Date`, sin Express ni SQL), `src/routes/` (HTTP, zod y traducción de errores), `src/db/` (conexión y seed) y la factoría `crearApp(db)` para que cada test cree su propia app y su propia base.
- Único endpoint de negocio del núcleo: `GET /api/salud`, responde 200 con `{ "estado": "ok", "ahora": "<instante ISO en UTC>" }`. El campo `ahora` es el reloj de la petición (ver abajo) y existe para poder probar que X-Reloj llega al dominio.
- Catálogo de errores en un solo módulo. El cuerpo de todo error es `{ code, message }`, con el code literal de las épicas. Status según D-001: 422 para `DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE` y `FECHA_NO_PERMITIDA`, y 409 para el resto de errores de negocio.

| code | status | origen |
|---|---|---|
| FUERA_DE_SERVICIO, VEHICULO_NO_DISPONIBLE, USUARIO_BLOQUEADO, PRESTAMO_ACTIVO, BATERIA_INSUFICIENTE, RESERVA_CADUCADA | 409 | E2-R1 a E2-R6 |
| NO_ES_TITULAR, ESTACION_NO_OPERATIVA, ESTACION_LLENA | 409 | E2-R7 a E2-R9, E3-R8 |
| BONO_YA_ACTIVO | 409 | E3-R7 |
| INCIDENCIA_DUPLICADA, LIMITE_INCIDENCIAS, ROL_NO_AUTORIZADO, TRANSICION_INVALIDA | 409 | E4-R3, E4-R4, E4-R8, E4-R9 |
| DESCRIPCION_INVALIDA | 422 | E4-R1 |
| TIPO_NO_APLICABLE | 422 | E4-R2 |
| FECHA_NO_PERMITIDA | 422 | E3-R6 |
| PARAMETRO_INVALIDO | 422 | D-009 |
| NO_ENCONTRADO | 404 | D-003 |
| ERROR_INTERNO | 500, sin detalles internos | D-006 |

- Una ruta que no existe responde 404 `NO_ENCONTRADO`. Un fallo inesperado responde 500 `ERROR_INTERNO` sin stack ni mensaje interno.
- Reloj: la cabecera `X-Reloj` lleva la hora simulada en ISO con zona (`2026-12-01T09:10:00+01:00`) y solo se acepta fuera de producción (`NODE_ENV` distinto de `production`, D-016). Un middleware la convierte en `now: Date` y se la pasa al dominio. Sin cabecera, o en producción, `now` es la hora real. Las horas de negocio se interpretan en Europe/Madrid.
- Usuario: la cabecera `X-Usuario` lleva un usuario demo (u1 a u5) y deja `req.usuario` para las rutas que lo necesiten. No hay login.

## 3. Seed completo (E0)
SQLite con better-sqlite3 en `apps/api/data/bicicampus.db` (fuera de git). `npm run seed` la recrea entera; la función `sembrar(db)` se exporta para que los tests la usen sobre una base en memoria. Lo que carga (fuente de verdad: E0 y E1; si `docs/epicas/E0.md` y `E1.md` ya están descargados, léelos de ahí):

- Usuarios: u1 Laia Ferrer (USUARIO, sin bono); u2 Marc Soler (USUARIO); u3 Nerea Climent (USUARIO); u4 Pau Gisbert (OPERARIO); u5 Joan Martí (GESTOR).
- Bonos: u2 `PLUS` del 2026-11-15 al 2026-12-14; u3 `BASICO` del 2026-11-01 al 2026-11-30.
- Estaciones (9 en total, 8 activas, 112 docks activos):

| id | nombre | capacidad | activa | bicis | patinetes |
|---|---|---|---|---|---|
| ST-01 | Ágora | 16 | sí | B-001 a B-010 | P-001 a P-004 |
| ST-02 | Biblioteca General | 14 | sí | B-011 a B-018 | P-005 a P-007 |
| ST-03 | ETSINF | 14 | sí | B-019 a B-027 | P-008 a P-010 |
| ST-04 | ETSID | 12 | sí | B-028 a B-034 | P-011 y P-012 |
| ST-05 | ETSA | 12 | sí | B-035 a B-040 | P-013 y P-014 |
| ST-06 | Área Deportiva | 16 | sí | B-041 a B-050 | P-015 a P-017 |
| ST-07 | CPI | 12 | sí | B-051 a B-055 | P-018 |
| ST-08 | Acceso Camino de Vera | 16 | sí | B-056 a B-060 | P-019 y P-020 |
| ST-09 | Cubos (en obras) | 8 | no | ninguna | ninguno |

- Vehículos: 80 (60 bicis B-001 a B-060 y 20 patinetes P-001 a P-020). Todos `DISPONIBLE` salvo B-060, `AVERIADO`. Las bicis tienen batería nula.
- Batería de los patinetes: de P-001 a P-016, `100 - 4 * (n - 1)` (P-001 = 100, P-016 = 40); P-017 = 20, P-018 = 19, P-019 = 10 y P-020 = 5.
- Incidencia (dato semilla de E4): `FRENOS`, `GRAVE`, `ABIERTA`, sobre B-060, reportada por u2 el 2026-11-29, con la descripción "Freno trasero sin respuesta".
- Préstamos de u3 (D-050): dos préstamos `FINALIZADO` con `excedido = true`, ambos con B-001, con origen y destino ST-01 y devueltos a las 12:00 Europe/Madrid, el 2026-11-02 y el 2026-11-20. El bloqueo de 7 días termina el 2026-11-27 a las 12:00.
- Sin reservas ni más préstamos.

## 4. Web vacía (Vite, :5173, proxy de /api a :3001)
- React + Vite + TypeScript estricto. `App` muestra solo un título "BiciCampus" (sin pantallas).
- Vitest con entorno `jsdom` y `@testing-library/react` configurados en `vite.config.ts` (bloque `test`), script `test` con `vitest run`.
- Un test de humo en `apps/web/test/humo.test.tsx`: renderiza `App` y comprueba con `getByRole` que aparece el título. Los changes `-web` dependen de que este entorno funcione.
- Carpeta `apps/web/src/estilo/` reservada (la rellena el PROMPT 7 antes del primer change `-web`); no se crea nada dentro.

## 5. negocio.ts
`apps/api/src/domain/negocio.ts`: cada valor de negocio una sola vez, con su etiqueta `[Ex-Rn]` en un comentario de la misma línea (un test del repo lo comprueba y exige que la regla exista en el contrato). Los nombres son los camelCase de los parámetros que usan los análisis.

| nombre | valor | etiqueta |
|---|---|---|
| horaApertura | "07:00" | [E2-R1] |
| horaCierre | "22:00" | [E2-R1] |
| bateriaMinimaPct | 20 | [E1-R6] [E2-R5] |
| reservaMin | 10 | [E2-R6] |
| descargaMinPorPunto | 3 | [E2-R11] |
| excesoMin | 240 | [E2-R12] [E3-R4] |
| biciGratisMin | 30 | [E3-R1] |
| biciBonoGratisMin | 60 | [E3-R1] [E3-R2] |
| bloqueMin | 15 | [E3-R1] |
| bloqueCent | 50 | [E3-R1] |
| patineteDesbloqueoCent | 50 | [E3-R1] |
| patineteMinCent | 15 | [E3-R1] |
| plusDescuentoPct | 50 | [E3-R1] [E3-R2] |
| topeDiarioCent | 600 | [E3-R3] |
| recargoCent | 500 | [E3-R4] |
| excesosBloqueo | 2 | [E3-R5] |
| ventanaExcesosDias | 30 | [E3-R5] |
| bloqueoDias | 7 | [E3-R5] |
| bonoDias | 30 | [E3-R6] |
| descripcionMin | 5 | [E4-R1] |
| descripcionMax | 200 | [E4-R1] |
| incidenciasDiaMax | 5 | [E4-R4] |
| bateriaCompletaPct | 100 | [E4-R11] |

## 6. Puntos de extensión
Funciones puras en `apps/api/src/domain/extensiones.ts`, cada una con una implementación por defecto que el núcleo deja lista y que la épica correspondiente sustituye sin tocar las rutas. Las firmas son una propuesta y las fija el arquitecto.
- `politicaBloqueo(excesos, now)`: devuelve si el usuario está bloqueado y hasta cuándo. Por defecto no bloquea a nadie. La implementan E3-R5 y la usa E2-R3.
- `calcularImporte(prestamo, contexto, now)`: devuelve `importeCent` y `recargoCent`. Por defecto, 0 y 0. La implementan E3-R1 a E3-R4 y E4-R7.
- `estadoAlDevolver(vehiculo, incidenciasGravesAbiertas)`: devuelve el estado en que queda el vehículo al devolverlo. Por defecto `DISPONIBLE`. La implementa E4-R5 (queda `AVERIADO` si hay una incidencia grave).

## Escenarios
Títulos en formato C4 (`[NUCLEO-n] <descripción>`), idénticos en spec y test. El arnés de test es `apps/api/test/aceptacion/nucleo.test.ts`: crea la app con `crearApp(db)` sobre una base en memoria con `sembrar(db)`, una nueva por test. Los escenarios de seed leen la base directamente, porque E1 todavía no ofrece endpoints.

Escenario: [NUCLEO-1] GET /api/salud responde 200
  Dado la app arrancada con la semilla
  Cuando se hace GET /api/salud
  Entonces responde 200 con estado "ok"

Escenario: [NUCLEO-2] un error responde con code y message
  Dado la app arrancada con la semilla
  Cuando se hace GET /api/ruta-inexistente
  Entonces responde 404 con un cuerpo { code, message } y code NO_ENCONTRADO

Escenario: [NUCLEO-3] X-Reloj llega al dominio
  Dado la app arrancada fuera de producción
  Cuando se hace GET /api/salud con X-Reloj 2026-12-01T09:10:00+01:00
  Entonces ahora vale 2026-12-01T08:10:00.000Z

Escenario: [NUCLEO-4] la semilla carga 9 estaciones (8 activas), 80 vehículos y B-060 AVERIADO
  Dado una base vacía
  Cuando se ejecuta sembrar
  Entonces hay 9 estaciones de las que 8 están activas, 80 vehículos y B-060 está AVERIADO

Escenario: [NUCLEO-5] P-018 tiene batería 19 y P-017 batería 20
  Dado una base sembrada
  Cuando se consultan P-018 y P-017
  Entonces P-018 tiene batería 19 y P-017 tiene batería 20

## Decisiones
Pendientes de registrar en `docs/memoria/decisiones.md` cuando exista (formato C5).
- D-050 (préstamos excedidos de u3 en el seed): los dos préstamos excedidos de u3 (2 y 20 de noviembre de 2026) son con B-001, desde y hacia ST-01, devueltos a las 12:00 Europe/Madrid; el bloqueo termina el 27-nov a las 12:00. Decide: Izan, 2026-12-02.
- D-016 (X-Reloj en producción): la cabecera X-Reloj solo se acepta fuera de producción (NODE_ENV distinto de production). Decide: Izan, 2026-12-02.

## Fuera de alcance
Endpoints de E1 a E5, pantallas, login, mapa y tiempo real. Los valores del panel de E4 (top 3 de estaciones, ventana de 7 días) no tienen una regla numerada que los etiquete: quedan fuera de negocio.ts y son un hueco para /requisitos E4.

## Huecos y supuestos (para la persona, antes de sellar la spec)
- Préstamos de u3: D-050 fija vehículo, estaciones y hora de devolución, pero no la hora de inicio ni el importe. El inicio debe dar más de 4 h de duración (antes de las 08:00), y el importe no afecta al bloqueo.
- Valores del panel de E4: hueco para /requisitos E4 (ver Fuera de alcance).
- `ahora` en `/api/salud` y la factoría `crearApp(db)` son una elección de este documento para poder probar NUCLEO-3 sin endpoints de negocio.
- Supuestos sin decisión registrada: un `X-Reloj` no interpretable responde 422 `PARAMETRO_INVALIDO` (D-009) y un `X-Usuario` que no sea u1 a u5 también.
- E0 habla de 8 estaciones activas y E1 de 9 con ST-09 inactiva: se sigue E1 (9 en total, 8 activas).
