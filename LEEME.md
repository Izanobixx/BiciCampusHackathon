# BiciCampus: sistema de agentes

Hackathon NTT DATA x UPV. Un sistema de agentes de Claude Code construye la app BiciCampus (API Express 5 y SQLite, web
React y Vite) con Spec-Driven Development (OpenSpec). Detalle en docs/evidencias/sistema-agentes.md.

## Instalar

Requisitos: Node 22, npm, git, GitHub CLI (gh auth login) y OpenSpec.

```bash
git clone <repo> && cd BiciCampusHackathon
npm install
cp .claude/settings.local.example.json .claude/settings.local.json
npm run test:sistema
claude
```

En Claude Code: /status (debe decir API key), /model sonnet y /setup para comprobar el entorno. Después, /hooks debe
mostrar PreToolUse y SubagentStop.

## Flujo

1. node scripts/epicas.mjs: descarga las épicas y genera docs/epicas/contrato.json.
2. /requisitos E2: análisis, comparación y reconciliación. PUERTA 1.
3. /planificar E2: historias, plan por olas con coste y presupuesto, issues. PUERTA 2.
4. /construir change, en el orden de las olas del plan: spec (PUERTA 3), tests, código y revisión (PUERTA 4).
5. /cambio CR1: cuando llega un cambio de requisitos.
6. node scripts/panel.mjs: cifras para el jurado en docs/evidencias/panel.md.

Entre una fase y la siguiente, /clear. En cualquier momento, node scripts/estado.mjs dice dónde está cada cosa.

## Reparto

| persona | bloque | agentes y skills | comando |
|---|---|---|---|
| P1 Jaume | Base y guardarraíles | revisor, revision-seguridad | |
| P2 Sergio | Construcción y web | autor-tests, programador, contrato-bicicampus, tests-aceptacion, diseno-bicicampus | /construir |
| P3 Izan | Spec y cambios | arquitecto, spec-bicicampus, modo-cambio | /cambio |
| P4 Mario | Requisitos | analista-a, analista-b, reconciliador, formato-analisis, lente-funcional, lente-normativa | /requisitos |
| P5 Enric | Planificación y evidencias | historiador, gherkin-bicicampus | /planificar |

Capacidades, bloques de decisiones, coste y presupuesto: docs/equipo.md.

## Quién sella

Sella siempre una persona distinta de la que lanzó el flujo, en su propia terminal (fuera de Claude Code):

```bash
node scripts/aprobar.mjs <ruta> [<ruta>...]
```

| puerta | sella |
|---|---|
| PUERTA 1, requisitos (lanza Mario) | Enric |
| PUERTA 2, historias y plan (lanza Enric) | Mario |
| PUERTA 3, spec (lanza Sergio) | Izan |
| PUERTA VISUAL, capturas -web | Izan |
| PUERTA 4, QA, PR y merge | Jaume |

## Si algo falla

| síntoma | qué hacer |
|---|---|
| BLOQUEADO (rol): motivo | Es la guardia. No la esquives: lee el motivo. Si falta un sello, sella en tu terminal; si el rol no puede escribir ahí, la tarea es de otro agente. |
| estado.mjs dice ROTO | Alguien cambió un fichero sellado. Revisa el cambio y vuelve a sellar en tu terminal. |
| El programador acaba en rojo 3 veces | Lee docs/trabajo/rojo-change.md y decide: corregir la spec (vuelve al arquitecto y a la PUERTA 3) o ayudar al programador. |
| QA RECHAZADO dos veces | Para el change y revisad el informe docs/trabajo/qa-change.md en equipo. |
| QA con DIFF CAMBIADO | El código cambió después de la revisión: relanza el revisor. |
| plan.mjs avisa de que no cabe en el presupuesto | Actualiza "presupuesto restante:" en docs/equipo.md y valora dejar fuera los changes que sugiere. |
| Los hooks no se ejecutan | Comprueba .claude/settings.local.json y /hooks. Ejecuta /setup. |
| npm run test:sistema falla | Arréglalo antes de lanzar cualquier comando. En Windows, los tests de programador de al-terminar y el de publicar fallan por el entorno (ver docs/evidencias/sistema-agentes.md). |
| Se acaba el crédito | node .claude/hooks/budget.js report. Usad /clear entre tareas y el modelo de cada agente. |
