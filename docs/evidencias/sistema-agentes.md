# Sistema de agentes BiciCampus

No programamos la app a mano: un sistema de agentes de Claude Code la construye con Spec-Driven Development (OpenSpec).
Principio: el modelo solo trabaja donde hace falta criterio; todo lo verificable lo hace código (scripts Node sin
dependencias, 0 tokens) y lo imponen hooks. Los agentes no se hablan: se pasan rutas de ficheros en docs/trabajo/.

## Fases

| fase | comando | pasos (agentes y scripts) | salida | puerta humana |
|---|---|---|---|---|
| Requisitos | /requisitos ID [--ligero] | analista-a y analista-b en paralelo, comparar.mjs, reconciliador (si hay reglas en "difiere"), PUERTA DE DUDAS, consolidar.mjs | docs/trabajo/requisitos-ID.md | PUERTA 1: sellar requisitos y decisiones |
| Planificación | /planificar ID | historiador, plan.mjs (olas, carriles, coste y presupuesto), publicar.mjs en ensayo | docs/trabajo/historias-ID.md y plan-ID.md, issues | PUERTA 2: sellar historias y plan |
| Construcción | /construir change | arquitecto, esqueletos.mjs, autor-tests, programador, revisor (hasta 2 rechazos) | openspec/changes/change, tests, código, qa-change.md | PUERTA 3 (spec), PUERTA VISUAL (en -web), PUERTA 4 (QA y merge) |
| Cambio de requisitos | /cambio CRn | epicas.mjs, impacto-cr.mjs, pausa.mjs, requisitos en modo cr, historiador en modo cr, /construir de los changes crn | changes crn-slug | las mismas puertas |
| Evidencias | (scripts) | medir.mjs, telemetria.mjs, panel.mjs | docs/evidencias/ | ninguna |

## Agentes

| agente | dueño | modelo y por qué | herramientas | entradas | salida | por qué es un agente y no una skill |
|---|---|---|---|---|---|---|
| analista-a | Mario (P4) | sonnet, effort medium: leer una épica por actor exige criterio, pero es una lectura y no una decisión crítica | Read, Grep, Glob, Write | contrato.json, E0, la épica, decisiones | analisis-ID.A.md | Necesita un contexto propio y aislado: no debe ver el análisis B para que la comparación tenga valor |
| analista-b | Mario (P4) | sonnet, effort high: es la lectura de referencia; un error suyo llega al código | Read, Grep, Glob, Write | contrato.json, la épica, E0, dependencias, decisiones | analisis-ID.B.md | Igual que A: lectura independiente; en modo ligero trabaja solo |
| reconciliador | Mario (P4) | haiku, effort low: clasifica diferencias ya aisladas por un script, una tarea mecánica | Read, Grep, Write | embudo-ID.json, la épica, decisiones | reconciliacion-ID.md | Solo le llegan las reglas en "difiere" y no debe decidir; un contexto aparte evita que arrastre la lectura de los analistas |
| historiador | Enric (P5) | sonnet, effort medium: agrupar casos en historias pide criterio, pero los casos ya están aprobados | Read, Grep, Glob, Write, Edit | requisitos-ID.md sellado, decisiones, dependencias, la épica (objetivos y wireframe), openspec/specs | historias-ID.md | Produce un artefacto que se sella; necesita su propio contexto y su propio límite de turnos |
| arquitecto | Izan (P3) | sonnet, effort high: la spec es la fuente de verdad del change | Read, Grep, Glob, Write, Edit, Bash | historias y plan sellados, openspec/specs | openspec/changes/change | Ejecuta openspec validate hasta que pasa; tiene herramientas y permisos propios |
| autor-tests | Sergio (P2) | sonnet, effort medium: traduce escenarios a tests con un oráculo literal | Read, Grep, Glob, Write, Edit, Bash | spec sellada y esqueletos | el fichero de tests del change | La guardia le prohíbe tocar código: separa quien escribe el test de quien lo pasa |
| programador | Sergio (P2) | sonnet, effort medium: implementa contra tests ya sellados; maxTurns 50 | Read, Grep, Glob, Write, Edit, Bash | spec y tests sellados, qa-change.md si hubo rechazo | código en apps/ e impl-change.md | La guardia le prohíbe tocar tests y spec; al terminar, un hook ejecuta los tests |
| revisor | Jaume (P1) | sonnet, effort medium: revisión independiente de seguridad, contrato y alcance | Read, Grep, Glob, Bash, Write | diff, spec, tests, impl-change.md | qa-change.md | Debe ser independiente del programador; su Bash es solo de lectura y su informe queda sellado por la guardia |

Las skills (formato-analisis, lente-funcional, lente-normativa, gherkin-bicicampus, spec-bicicampus, modo-cambio,
contrato-bicicampus, tests-aceptacion, revision-seguridad y diseno-bicicampus) son conocimiento de fondo que los agentes
precargan: formatos y técnicas, sin herramientas ni contexto propio.

Alcance mínimo en el código (programador y revisor): principio YAGNI; idea popularizada por ponytail (MIT); no
instalamos el plugin.

## Guardarraíles y el test que lo demuestra

| guardarraíl | dónde | test |
|---|---|---|
| Nadie, tampoco el orquestador, escribe en docs/aprobaciones, .claude/guardias, .claude/hooks, .claude/settings, openspec/specs ni docs/trabajo/qa- | guardia.mjs | guardias.test.mjs: "nadie (ni el orquestador) escribe en rutas protegidas" |
| Ningún subagente escribe en .claude/, docs/memoria ni docs/epicas | guardia.mjs | guardias.test.mjs: "ningún subagente escribe en .claude/, docs/memoria ni docs/epicas" |
| Cada rol solo escribe donde le toca (analistas e historiador fuera de apps/ y openspec/, programador fuera de tests, autor-tests fuera de código) | guardia.mjs | guardias.test.mjs: "prohibiciones por rol" |
| El programador solo escribe con spec y tests INTACTO y el change sin pausar | guardia.mjs | guardias.test.mjs: "programador: exige spec intacto, tests intactos y change no pausado" |
| El revisor solo escribe su informe y con VEREDICTO en la primera línea; el informe queda sellado con el hash del diff | guardia.mjs | guardias.test.mjs: "revisor: solo Write sobre su informe..." y "notaría del QA de punta a punta" |
| Bash prohibido para todos: aprobar, quitar pausas, push a main, merge de PR, --no-verify, git reset, stash, restore, clean | guardia.mjs | guardias.test.mjs: "Bash prohibido para todos" |
| Bash del revisor, solo lectura | guardia.mjs | guardias.test.mjs: "Bash del revisor: solo lectura" |
| Bash que muta una ruta prohibida para el rol | guardia.mjs | guardias.test.mjs: "Bash que muta rutas prohibidas para el rol" |
| Fail-closed: si la guardia falla, bloquea | guardia.mjs | guardias.test.mjs: "fail-closed: entrada rota o excepciones bloquean" |
| Solo una persona sella, nunca desde Claude Code | aprobar.mjs | lib.test.mjs: "aprobar bloquea con CLAUDECODE y sella sin ella" |
| Un sello se rompe si el fichero cambia | lib.mjs | lib.test.mjs: "sello pasa de INTACTO a ROTO al editar" |
| El programador no termina con tests en rojo (3 intentos y decide una persona) | al-terminar.mjs | al-terminar.test.mjs: "programador: rojo bloquea dos veces y al tercer intento escribe rojo-change.md" |
| El autor-tests no termina con PENDIENTE y sus tests quedan sellados | al-terminar.mjs | al-terminar.test.mjs: "autor-tests: exige el fichero, sin PENDIENTE, y lo sella como auto" |
| El revisor no termina sin un informe vigente | al-terminar.mjs | al-terminar.test.mjs: "revisor: sin informe vigente no termina..." |
| No se consolida con conflictos sin decidir | consolidar.mjs | flujo.test.mjs: "consolidar: exige reconciliar todo y genera requisitos con huecos" |
| Los tests se generan solo con la spec sellada | esqueletos.mjs | flujo.test.mjs: "esqueletos: exige spec sellada, escribe it() y no sobrescribe sin --forzar" |
| Las issues solo se crean con historias selladas y con --publicar | publicar.mjs | flujo.test.mjs: "publicar: exige sello, ensaya por defecto y crea con --publicar" |
| El plan avisa si no cabe en el presupuesto | plan.mjs | evidencias.test.mjs: "plan: suma el coste y, si no cabe, sugiere dejar fuera lo de las últimas olas" |

## Límites conocidos

- La guardia ve las herramientas Write, Edit y Bash, pero no ve lo que escribe un programa lanzado desde Bash: una
  escritura hecha con node -e o python -c no pasa por sus reglas de rutas.
- La telemetría lee los transcripts de Claude Code a posteriori. Su formato cambia entre versiones; si no lo entiende,
  escribe SIN DATO y no bloquea nada.
- El coste del panel es una estimación con tarifas orientativas; el dinero real es el de budget.js.
- En Windows, cuatro tests del sistema (los de programador en al-terminar.test.mjs y el de publicar) fallan por el
  entorno: la simulación de npx y la falta de remoto para gh en el repo temporal.
