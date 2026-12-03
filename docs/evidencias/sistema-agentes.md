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
contrato-bicicampus, tests-aceptacion, revision-seguridad, diseno-bicicampus y lo-justo) son conocimiento de fondo que
los agentes precargan: formatos y técnicas, sin herramientas ni contexto propio.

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

## Modo ligero de requisitos

Decisión: /requisitos ID --ligero lanza solo el analista-b, ejecuta comparar.mjs --ligero (que escribe embudo-ID.json) y
no usa analista-a ni reconciliador. El modo completo (A y B en paralelo, comparar y reconciliador) queda para los CR y
para lo que defina reglas nuevas.

Por qué: el embudo del modo completo (docs/evidencias/embudo.csv, comparar.mjs) midió cuánto aportaba la segunda lectura.

| épica | modo | reglas | exactas entre A y B | exactas % | al reconciliador | codes inventados |
|---|---|---|---|---|---|---|
| CR1 | completo | 17 | 15 | 88 % | 2 | 0 |
| E2 | completo | 12 | 10 | 83 % | 1 | 0 |
| CR2 | completo | 12 | 10 | 83 % | 2 | 0 |

Con la primera pasada de cada épica: los dos analistas coincidían en el 83 % o el 88 % de las reglas, y en las pasadas
completas no apareció ningún code de error inventado. Con ese dato se pasó a modo ligero en E1, E2, E3, E4 y E5, con 46
reglas leídas solo por el analista-b (7, 12, 9, 12 y 6) y 0 codes inventados (columna codes_inventados de embudo.csv).
La comparación de coste y tiempo entre los dos modos no se puede hacer con los datos del repo (medicion.csv no tiene
una fila de requisitos en modo completo para ninguna épica): [PENDIENTE].

Coste conocido del modo ligero: en E2, consolidar --ligero sobre una épica ya analizada en completo dejó fuera filas del
análisis A y hubo que restaurarlas (commit 0d550f4; ver docs/evidencias/lecciones.md).

## Skill lo-justo (P2)

La escribió Sergasgr (P2), commit 053cdf8 ("skill lo-justo programador", día 2 a las 16:38), y el agente programador la
precarga (`skills: [contrato-bicicampus, lo-justo]` en .claude/agents/programador.md). Es el principio YAGNI aplicado a
BiciCampus: antes de escribir un fichero, función, componente o dependencia nuevos, el programador recorre una escalera
cuyo primer escalón es "lo pide una task de tasks.md o un escenario de la spec; si no, no lo escribas". El revisor
comprueba el alcance con el mismo criterio. La idea viene de ponytail (MIT) y no instalamos su plugin.

Evidencia de que se aplica: scripts/lecciones.mjs registra 1 desviación de sobreconstrucción del programador (L-004,
docs/trabajo/impl-e4-panel.md) y 4 hallazgos BAJA de sobreconstrucción del revisor (L-009: qa-e1-contrato.md,
qa-e2-mantenimiento.md, qa-e4-cola.md y qa-e5-exportar-viajes.md). No hay cifra de código evitado por la skill:
[PENDIENTE].

## La caja negra del programador es una regla de palabra

El programador no debe abrir los ficheros de tests de aceptación: trabaja desde la spec, design.md y la salida de vitest,
y solo puede usar Grep sobre las líneas con SUPUESTO-ARNÉS (sección "Caja negra" de .claude/agents/programador.md).

Es un límite conocido: esa regla está escrita en el prompt del agente y no la impone ninguna guardia. La guardia
(.claude/guardias/guardia.mjs) vigila Write, Edit y Bash; no contiene ninguna regla sobre Read ni sobre Grep. Lo que sí impide la guardia al programador es
escribir en tests y specs y terminar con los tests en rojo, así que puede leer un test pero no cambiarlo. Qué parte de
la implementación nació de leer un test: [PENDIENTE], el repo no lo mide.

## Quién ejecutó el sistema el día 3

El reparto de docs/equipo.md prevé cinco personas, con sellos cruzados (quien lanza no sella). El día 3 (2026-12-03) lo
ejecutaron dos: Izan Pinto Fortea y Sergasgr (Sergio).

| dato | Izan Pinto Fortea | Sergasgr |
|---|---|---|
| Sellos vigentes en docs/aprobaciones (campo "por"; 62 en total) | 29 | 33 |

Commits por autor, histórico completo (git shortlog -sn, rama main, hasta el 2026-12-03):

| autor | commits |
|---|---|
| Izan Pinto Fortea | 148 |
| Sergasgr | 137 |
| Sergio Graciá | 24 |
| Mario Merino Martín | 14 |
| Enric Hernández Minaya | 6 |
| Jaume / jaumehzm | 8 (5 + 3) |

Nota: Jaume y jaumehzm son la misma persona (mismo correo en git shortlog -sne). El autor Sergio Graciá usa el correo
noreply de GitHub de la cuenta Sergasgr, así que probablemente es la misma persona que Sergasgr (24 commits, todos
merges de PR); [PENDIENTE] confirmación del equipo. Enric tiene 6 commits, entre ellos la aprobación de la PUERTA 1 de CR1
(ac43140, 03:58). La parte de
Mario, Enric y Jaume en las puertas la cubrieron sobre todo esas dos personas. Consecuencias que se ven en el repo: decisiones de
los bloques de otras personas escritas con la anotación "usado por ausencia de Enric", y el sello de Enric de
requisitos-CR1.md que no coincidía con el fichero y se selló de nuevo (d2b9e91). Si la regla "sella alguien distinto de
quien lanzó" se cumplió en cada puerta: [PENDIENTE] comprobación completa, solo se ha mirado en las cadenas de
docs/evidencias/trazabilidad.md (en e1-estaciones, spec sellada por Izan y tests por Sergasgr; en e2-reservar, al revés).

## Qué no automatizamos y por qué

Solo una persona decide, y lo impone el sistema, no la costumbre.

- Las puertas: PUERTA 1 (requisitos y decisiones), PUERTA 2 (historias y plan), PUERTA 3 (spec del change) y PUERTA 4 (QA
  y merge), más la PUERTA VISUAL en los changes -web. Cada una termina en un sello.
- Todos los sellos son humanos: el script de sellado (scripts/aprobar.mjs) se niega a ejecutarse dentro de Claude Code
  (lib.test.mjs: "aprobar bloquea con CLAUDECODE y sella sin ella"). Los sellos de tipo `auto` de los tests no los pone el
  agente: los pone el hook al-terminar.mjs cuando termina el autor-tests, y la guardia impide que nadie escriba en
  docs/aprobaciones.
- Los merges son humanos: la guardia prohíbe a todos los agentes, también al orquestador, el merge de PR y el push a main
  ("Bash prohibido para todos" en guardias.test.mjs). Las PR las fusiona una persona.
- La decisión sobre un CR es humana. /cambio calcula el impacto y pausa lo afectado, pero qué se construye y qué se deja
  fuera lo decide una persona: cr1-recargo-libre se pospuso a las 14:00 del día 3 y después se construyó y archivó
  (ver docs/evidencias/cambios-requisitos.md).
- Las decisiones de negocio de decisiones.md se registran después de que responda una persona; las marcadas
  (PROPUESTA) no están decididas.

Por qué cada modelo (frontmatter de .claude/agents): 7 de los 8 agentes usan Sonnet por defecto, con effort según el
riesgo. El reconciliador usa Haiku porque solo clasifica diferencias que comparar.mjs ya aisló y plantea preguntas
cerradas; no decide. Ningún agente usa Opus: la política de presupuesto lo reserva a casos justificados y ninguno lo
exigió. budget.js sí registró dos sesiones de Opus 5.5 el día 2 (1,35 $ y 0,90 $), fuera de los agentes.

## Límites conocidos

- La guardia ve las herramientas Write, Edit y Bash, pero no ve lo que escribe un programa lanzado desde Bash: una
  escritura hecha con node -e o python -c no pasa por sus reglas de rutas.
- La regla de caja negra del programador (no abrir los tests de aceptación) es de palabra: ninguna guardia vigila Read
  ni Grep (ver la sección anterior).
- La telemetría lee los transcripts de Claude Code a posteriori. Su formato cambia entre versiones; si no lo entiende,
  escribe SIN DATO y no bloquea nada.
- El coste del panel es una estimación con tarifas orientativas; el dinero real es el de budget.js.
- En Windows, cuatro tests del sistema (los de programador en al-terminar.test.mjs y el de publicar) fallan por el
  entorno: la simulación de npx y la falta de remoto para gh en el repo temporal.
