# Equipo

## Capacidades (las lee plan.mjs)

Una línea por persona, con las capacidades de los changes que puede construir. plan.mjs asigna cada change a una persona
que tenga todas sus capacidades. No escribáis más líneas con guion y dos puntos en este fichero: plan.mjs las leería como
personas.

- Jaume: nucleo, estaciones, incidencias
- Sergio: nucleo, web, prestamos
- Izan: prestamos, tarifas, exportacion
- Mario: estaciones, incidencias, exportacion
- Enric: tarifas, prestamos, estaciones, web

## Dueños

| persona | bloque | agentes | skills | comandos | scripts |
|---|---|---|---|---|---|
| P1 Jaume | Base y guardarraíles | revisor | revision-seguridad | | test/sistema/agentes.test.mjs |
| P2 Sergio | Construcción y web | autor-tests, programador | contrato-bicicampus, tests-aceptacion, diseno-bicicampus | /construir | |
| P3 Izan | Spec y cambios | arquitecto | spec-bicicampus, modo-cambio | /cambio | impacto-cr.mjs, pausa.mjs, medir.mjs, test/sistema/repo.test.mjs |
| P4 Mario | Requisitos | analista-a, analista-b, reconciliador | formato-analisis, lente-funcional, lente-normativa | /requisitos | |
| P5 Enric | Planificación y evidencias | historiador | gherkin-bicicampus | /planificar | plan.mjs (coste y presupuesto), telemetria.mjs, panel.mjs |

La base común (rutas, lib, epicas, aprobar, estado, guardias, comparar, consolidar, plan, publicar y esqueletos) es de
todo el equipo: está hecha en la rama sistema-agentes.

## Quién sella cada puerta

Regla: sella siempre una persona distinta de la que lanzó el flujo, y siempre en su propia terminal
(node scripts/aprobar.mjs). Ningún agente puede sellar.

| puerta | qué se sella | lanza | sella |
|---|---|---|---|
| PUERTA 1 | requisitos-ID.md y decisiones.md (/requisitos) | Mario | Enric |
| PUERTA 2 | historias-ID.md y plan-ID.md (/planificar) | Enric | Mario |
| PUERTA 3 | la spec del change (/construir) | Sergio | Izan |
| PUERTA VISUAL | capturas de un change -web (/construir) | Sergio | Izan |
| PUERTA 4 | QA APROBADO (diff vigente), PR y merge (/construir) | Sergio | Jaume |
| CR | requisitos, historias y spec del CR (/cambio) | Izan | Mario (requisitos), Enric (historias), Sergio (spec) |

Si quien sella por defecto es quien lanzó el flujo, sella cualquier otra persona.

## Bloques de decisiones

El orquestador registra cada decisión en el bloque de la persona que la tomó (según git user.name).

| persona | git user.name | bloque |
|---|---|---|
| P1 Jaume | Jaume | D-020 a D-029 |
| P2 Sergio | por confirmar | D-030 a D-049 |
| P3 Izan | Izan Pinto Fortea | D-050 a D-069 |
| P4 Mario | Mario Merino Martín | D-070 a D-089 |
| P5 Enric | Enric Hernández Minaya | D-090 a D-109 |

## Coste y presupuesto (los lee plan.mjs)

Coste de un change por tamaño de historia, en dólares. Se rellena con el primer change medido (docs/evidencias/coste.md).
Mientras esté vacío, plan.mjs usa S=1 M=2 L=4.

coste: S= M= L=

Presupuesto que le queda al equipo, en dólares. Actualizadlo antes de cada /planificar con node .claude/hooks/budget.js report.

presupuesto restante:
