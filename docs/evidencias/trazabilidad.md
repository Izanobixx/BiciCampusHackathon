# Trazabilidad

Una cadena real por épica construida (E1, E2, E3, E4), de la regla de la épica al commit que añadió el test y el código.
Todo sale del repo: docs/epicas, docs/trabajo, openspec, apps, docs/aprobaciones y git log. Las horas son Europe/Madrid;
los sellos de docs/aprobaciones guardan UTC (una hora menos).

Cómo se lee cada cadena: épica y regla, historia y criterio de aceptación (CA), requisito de la spec, título del test
(idéntico al escenario de la spec) y commits. Un mismo código de regla, por ejemplo [E1-R1], aparece en la historia, en la
spec y en el título del test, y esa coincidencia es lo que comprueba el panel (623 de 625 escenarios con test de título
idéntico, ver docs/evidencias/panel.md).

## E1, Estaciones y flota: E1-R1

| eslabón | dato |
|---|---|
| Épica y regla | docs/epicas/E1.md:26, R1: "Solo se listan las estaciones con `activa = true`. Los vehículos de una estación inactiva no se muestran." |
| Decisiones | D-003 y D-033 (una estación inactiva no se lista y su ficha da 404 NO_ENCONTRADO) |
| Historia | docs/trabajo/historias-E1.md:3, [US-1] Consultar estaciones activas y su ficha (change e1-estaciones) |
| Criterio de aceptación | docs/trabajo/historias-E1.md:8, [US-1] CA1 [E1-R1] u1 lista 8 estaciones y ST-09 no aparece |
| Requisito en la spec | openspec/specs/estaciones/spec.md:9, "Requirement: [E1-R1] Solo se listan las estaciones activas" |
| Escenario en la spec | openspec/specs/estaciones/spec.md:12, mismo título que la historia |
| Test | apps/api/test/aceptacion/e1-estaciones.test.ts:12, `it('[US-1] CA1 [E1-R1] u1 lista 8 estaciones y ST-09 no aparece')` |
| Commit de la spec | 0895f5e spec(e1-estaciones) y D-035; sello de la spec (PUERTA 3) en e82e7ae |
| Commit del test y del código | a006c5d feat(estaciones): US-1 US-2 US-3 listado y ficha de estaciones [E1-R1] [E1-R2] [E1-R3]. Añade el test (166 líneas) y el código: apps/api/src/domain/estaciones.ts, routes/estaciones.ts, routes/vehiculos.ts y db/consultas.ts |
| Sellos | spec sellada por Izan Pinto Fortea el 2026-12-03T09:28:48Z; test sellado como `auto` por el hook del autor-tests el 09:29:31Z (docs/aprobaciones/openspec__changes__e1-estaciones.json y apps__api__test__aceptacion__e1-estaciones.test.ts.json) |
| QA | docs/trabajo/qa-e1-estaciones.md, VEREDICTO: APROBADO |

## E2, Reservas y préstamos: E2-R1

| eslabón | dato |
|---|---|
| Épica y regla | docs/epicas/E2.md:43, R1: "Solo se puede reservar y desbloquear de **07:00 a 22:00** (todos los días)." Código de error FUERA_DE_SERVICIO |
| Decisiones | D-070 (07:00:00 y 22:00:00 permitidos, 22:00:01 es FUERA_DE_SERVICIO) |
| Historia | docs/trabajo/historias-E2.md:3, [US-20] Bloquear reservar y desbloquear fuera del horario de servicio (change e2-reservar) |
| Criterio de aceptación | docs/trabajo/historias-E2.md:8, [US-20] CA1 [E2-R1] u1 no puede desbloquear B-003 a las 22:05 |
| Requisito en la spec | openspec/specs/prestamos/spec.md:9, "Requirement: [E2-R1] Horario de servicio al reservar y desbloquear" |
| Escenario en la spec | openspec/specs/prestamos/spec.md:12, mismo título que la historia |
| Test | apps/api/test/aceptacion/e2-reservar.test.ts:80, `it('[US-20] CA1 [E2-R1] u1 no puede desbloquear B-003 a las 22:05')` |
| Commit de la spec | 6f45150 spec(e2-reservar): propuesta, diseño, tareas y spec; sello de la spec (PUERTA 3) en 2be2fa7 |
| Commit del test | 5a30e77 feat(e2-reservar): reservas, cancelación y desbloqueo con tests y QA aprobado (418 líneas de test) |
| Commit del código | 4484070 feat(prestamos): US-20..US-30 reservar y desbloquear [E2-R1..R5]. El control está en apps/api/src/domain/prestamos.ts:87 (`FUERA_DE_SERVICIO`) y su test unitario es apps/api/test/unit/horario.test.ts |
| Sellos | spec sellada por Sergasgr el 2026-12-03T09:42:02Z; test sellado como `auto` el 09:44:48Z |
| QA | docs/trabajo/qa-e2-reservar.md |

Nota sobre el orden de los commits: en esta cadena el commit del código (4484070, 10:47) es anterior al commit del test
(5a30e77, 10:58). El orden que impone el sistema es el de los sellos (spec 10:42, test 10:44 en hora local, antes de que
el programador pudiera escribir), no el de la fecha de los commits, porque cada change se trabaja en su rama y se
integra después.

## E3, Tarifas y cuenta: E3-R3

| eslabón | dato |
|---|---|
| Épica y regla | docs/epicas/E3.md:43, R3: "**Tope diario:** un usuario no paga más de **6,00 €** por día natural en tarifas. El importe del viaje se limita a lo que falte hasta el tope. El día es el de la **devolución**." |
| Decisiones | D-053 (el tope se aplica después del bono), D-065 (el tope se aplica igual en viajes libres) |
| Historia | docs/trabajo/historias-E3.md:163, [US-44] Limitar el importe diario de un usuario al tope de 600 (change e3-tarifas) |
| Criterio de aceptación | docs/trabajo/historias-E3.md:168, [US-44] CA1 [E3-R3] u1 con 500 pagados hoy paga solo 100 de una tarifa de 200 |
| Requisito en la spec | openspec/changes/e3-tarifas/specs/tarifas/spec.md:101, "Requirement: [E3-R3] Tope diario del importe por usuario". e3-tarifas aún no está archivado, así que su requisito sigue en openspec/changes y no en openspec/specs |
| Escenario en la spec | openspec/changes/e3-tarifas/specs/tarifas/spec.md:104, mismo título que la historia |
| Test | apps/api/test/aceptacion/e3-tarifas.test.ts:206, `it('[US-44] CA1 [E3-R3] u1 con 500 pagados hoy paga solo 100 de una tarifa de 200')` |
| Commit de la spec | fd68120 spec(e3-tarifas); sello de la spec (PUERTA 3) en d657614 |
| Commit del test | 85ddaff chore(e3-tarifas): tests, QA, sellos e informes |
| Commit del código | 55ffb43 feat(tarifas): US-40 a US-48 cobro, tope, recargo y bloqueo [E3-R1 a E3-R5]. El tope es `aplicarTope` en apps/api/src/domain/tarifas.ts:36 |
| Sellos | spec sellada por Sergasgr el 2026-12-03T11:32:13Z; test sellado como `auto` el 13:42:13Z (resellado tras corregir un error de tipos del propio test, ver docs/evidencias/lecciones.md) |
| QA | docs/trabajo/qa-e3-tarifas.md, segunda revisión, VEREDICTO: APROBADO |

## E4, Incidencias: E4-R7

| eslabón | dato |
|---|---|
| Épica y regla | docs/epicas/E4.md:41, R7: "Si el **titular** reporta una incidencia `GRAVE` mientras su préstamo está `EN_CURSO`, el viaje **no se cobra** (`importeCent = 0` y sin recargo)." |
| Decisiones | D-040, D-041 y D-047 (el viaje sigue marcado `excedido` y cuenta para E3-R5; si la GRAVE se resuelve antes de devolver, el viaje sigue en 0) |
| Historia | docs/trabajo/historias-E4.md:580, [US-71] No cobrar el viaje cuando el titular reporta una GRAVE en curso (change e4-efectos) |
| Criterio de aceptación | docs/trabajo/historias-E4.md:585, [US-71] CA1 [E4-R7] B-006 con GRAVE del titular a los 12 min se devuelve sin cobro |
| Requisito en la spec | openspec/changes/e4-efectos/specs/incidencias/spec.md:59, "Requirement: [E4-R7] El viaje con una GRAVE del titular no se cobra". e4-efectos aún no está archivado |
| Escenario en la spec | openspec/changes/e4-efectos/specs/incidencias/spec.md:62, mismo título que la historia |
| Test | apps/api/test/aceptacion/e4-efectos.test.ts:208, `it('[US-71] CA1 [E4-R7] B-006 con GRAVE del titular a los 12 min se devuelve sin cobro')` |
| Commit de la spec | a48e04d spec(e4-efectos); sello de la spec (PUERTA 3) en 2d11202 |
| Commit del test | 8d41788 feat(incidencias): US-70 US-77 US-78 efectos de GRAVE y resolución sobre el vehículo [E4-R5] [E4-R11] (442 líneas de test) |
| Commit del código | d8e343f feat(incidencias): US-71 anulaCobro en devolver y merge de e3-tarifas [E4-R7]. `anulaCobro` se importa en apps/api/src/routes/prestamos.ts:7 y se aplica en la línea 61 |
| Sellos | spec sellada por Izan Pinto Fortea el 2026-12-03T13:26:35Z; test sellado como `auto` el 13:28:40Z |
| QA | docs/trabajo/qa-e4-efectos.md, VEREDICTO: APROBADO |

Esta cadena depende de E3: el cobro real (`importeCent` y `recargoCent`) lo calcula e3-tarifas, y US-71 solo quedó
comprobado de verdad al integrar ambos (d8e343f, que incluye el merge de e3-tarifas). Ver la lección correspondiente en
docs/evidencias/lecciones.md.

## Ejemplo: la spec se corrige antes que el código (e2-web)

Cuando falta algo en la spec, el sistema para y una persona decide; el código no lo resuelve por su cuenta.

1. El arquitecto de e2-web terminó con ESTADO: BLOQUEADO porque la API no tenía ninguna lectura del préstamo activo, que
   las pantallas de reserva y préstamo necesitan (relato de la sesión; el parte no está guardado en el repo). El agente
   tiene esa salida prevista en .claude/agents/arquitecto.md ("Termina con ESTADO: BLOQUEADO y la pregunta concreta").
2. Una persona decidió D-079 (decide: Sergas, 2026-12-03): e2-web añade dos rutas de solo lectura,
   `GET /api/prestamos/actual` y `GET /api/vehiculos/:id`, sin change nuevo; sustituye la parte de D-078 que dejaba fuera la
   consulta del préstamo en curso. D-080 fijó los textos de los avisos.
3. La spec se reescribió con esa API (design.md de e2-web: "API añadida (D-079), solo lectura") en el commit 6086b8c
   "spec(e2-web) y decisiones D-079 y D-080" (13:25).
4. La spec se selló: commit 2340c83 "docs(e2-web): spec sellada por Izan" (13:26; sello de 12:26:31 UTC en
   docs/aprobaciones/openspec__changes__e2-web.json).
5. Solo entonces el programador construyó: b418af0 "feat(web): US-137 rutas de lectura GET vehiculo y prestamos/actual
   [E2-R2]" (13:31) y 0c33929 "feat(web): US-137 a US-142 ficha, paneles de reserva y préstamo y avisos" (13:35). Los dos
   commits del código son posteriores al sello.

## Cifras de trazabilidad de todo el repo

Fuente: docs/evidencias/panel.md, generado con node scripts/panel.mjs.

- Escenarios en las specs: 625.
- Tests con título C4: 625.
- Tests cuyo título coincide con un escenario de spec: 623 (100 % de los escenarios).
- Tests aún pendientes de rellenar: 0.
