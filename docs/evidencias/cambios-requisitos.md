# Cambios de requisitos

Una sección por CR, generada por scripts/medir.mjs al cerrar.

## CR2

- Llegada: 2026-12-03 10:17 (Europe/Madrid)
- Cierre: 2026-12-03 10:45 (Europe/Madrid)
- Minutos: 28.7
- Modo: COMPLETO
- Reglas tocadas: CR2-W1, CR2-W2, CR2-W3, CR2-W4, CR2-W5, CR2-W6, CR2-W7, CR2-W8, CR2-W9, CR2-W10, CR2-W11, E1-R6
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: ninguno
- Agentes o skills modificados: ninguno
- Coste: 2.59 $

## CR1

- Llegada: 2026-12-02 19:05 (Europe/Madrid)
- Cierre: 2026-12-03 12:42 (Europe/Madrid)
- Minutos: 1056.8
- Modo: COMPLETO
- Reglas tocadas: CR1-C1, CR1-C2, CR1-C3, CR1-C4, CR1-C5, CR1-C6, CR1-C7, CR1-C8, E1-R2, E1-R3, E1-R5, E2-R2, E2-R8, E2-R9, E2-R10, E3-R3, E3-R4
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
apps/api/test/aceptacion/e1-busqueda.test.ts       | 185 +++++++++
 apps/api/test/aceptacion/e1-contrato.test.ts       |  89 ++++
 apps/api/test/aceptacion/e1-derivados.test.ts      | 207 ++++++++++
 apps/api/test/aceptacion/e1-estaciones.test.ts     | 166 ++++++++
 apps/api/test/aceptacion/e2-devolver.test.ts       | 282 +++++++++++++
 apps/api/test/aceptacion/e2-mantenimiento.test.ts  | 219 ++++++++++
 apps/api/test/aceptacion/e2-reservar.test.ts       | 418 +++++++++++++++++++
 .../api/test/aceptacion/e5-exportar-viajes.test.ts | 185 +++++++++
 apps/api/test/unit/derivados.test.ts               |  32 ++
 apps/api/test/unit/estaciones.test.ts              |  13 +
 apps/api/test/unit/exportacion.test.ts             |  29 ++
 apps/api/test/unit/horario.test.ts                 |  13 +
 apps/api/test/unit/ordenacion.test.ts              |  22 +
 apps/api/test/unit/vehiculos.test.ts               |  28 ++
 apps/web/test/aceptacion/e1-web.test.tsx           | 451 +++++++++++++++++++++
 apps/web/test/unit/FilaDocks.test.tsx              |  27 ++
 16 files changed, 2366 insertions(+)
```
- Agentes o skills modificados: 
```
c2124be feat(skill): diseno-bicicampus alineada con Andén de cristal
```
  INCUMPLIDO: durante un CR no se modifica ningún agente ni ninguna skill.
- Coste: 11.78 $

## CR1-DEVOLUCION-LIBRE

- Llegada: 2026-12-03 14:56 (Europe/Madrid)
- Cierre: 2026-12-03 15:21 (Europe/Madrid)
- Minutos: 25.4
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
.../test/aceptacion/cr1-devolucion-libre.test.ts   | 1250 ++++++++++++++++++++
 apps/api/test/unit/derivados.test.ts               |    1 +
 apps/api/test/unit/vehiculos.test.ts               |    1 +
 3 files changed, 1252 insertions(+)
```
- Agentes o skills modificados: ninguno
- Coste: 4.21 $

## CR1-RECARGO-LIBRE

- Llegada: 2026-12-03 15:44 (Europe/Madrid)
- Cierre: 2026-12-03 16:04 (Europe/Madrid)
- Minutos: 19.8
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
apps/api/test/aceptacion/cr1-recargo-libre.test.ts | 317 +++++++++++++++++++++
 apps/api/test/aceptacion/e3-tarifas.test.ts        | 143 ----------
 apps/api/test/unit/recargo-libre.test.ts           |  25 ++
 3 files changed, 342 insertions(+), 143 deletions(-)
```
- Agentes o skills modificados: ninguno
- Coste: 1.77 $

