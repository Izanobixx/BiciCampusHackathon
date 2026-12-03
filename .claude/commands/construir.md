---
description: Construye UN change de punta a punta (spec, tests, código y QA) con sus puertas humanas. Uso: /construir <change>
argument-hint: <change>
disable-model-invocation: true
allowed-tools: Bash(node scripts/estado.mjs:*), Bash(node scripts/esqueletos.mjs:*), Bash(node scripts/medir.mjs:*)
---

## Estado (generado; no explores)
!`node scripts/estado.mjs`

Change: $ARGUMENTS. Eres el orquestador: delegas y pasas RUTAS. No escribes código, specs ni tests (la guardia te lo impide).
Lanza cada subagente en primer plano y espera su resultado antes de seguir. A cada uno pásale SOLO sus parámetros (change, modo, qa) y rutas de ficheros; nunca contenido de ficheros.
De cada subagente lees únicamente su línea ESTADO (o VEREDICTO) y su RUTA. No abras sus informes salvo en las puertas.
Modo cr si $ARGUMENTS empieza por "cr"; si no, modo normal.
Retoma desde el primer paso que el estado no dé por hecho.
Para comprobar sellos, intentos y QA en cualquier paso, ejecuta node scripts/estado.mjs $ARGUMENTS.

### Paso 0: Rama y medición
- Si la rama actual no es $ARGUMENTS: `git switch $ARGUMENTS`, o `git switch -c $ARGUMENTS` si no existe.
- Si vas a empezar por el paso 1: `node scripts/medir.mjs $ARGUMENTS construccion inicio`.

### Paso 1: Spec (si no existe openspec/changes/$ARGUMENTS o la spec sale ROTO)
- Subagente arquitecto, con change=$ARGUMENTS y modo=<normal|cr>.
- ESTADO: BLOQUEADO: muestra la pregunta a la persona y PARA.
- PUERTA 3: muestra la RUTA y los puntos "PARA LA PERSONA". Indica: "otra persona, en su terminal: node scripts/aprobar.mjs openspec/changes/$ARGUMENTS". PARA hasta que el estado diga spec INTACTO.

### Paso 2: Tests (spec INTACTO y tests NO_EXISTE)
- `node scripts/esqueletos.mjs $ARGUMENTS`
- Si los tests salen SIN_SELLO (esqueleto a medias de una ejecución anterior), no regeneres los esqueletos: lanza solo el autor-tests.
- Subagente autor-tests, con change=$ARGUMENTS.
- Comprueba con el estado que los tests salen INTACTO (los sella el hook). Si el agente terminó con ESTADO: OK_CON_SUPUESTOS, díselo a la persona en una línea y sigue.
- Si el autor-tests declaró tests VERDES ANTES DE PROGRAMAR, díselos a la persona en una línea.
- ESTADO: BLOQUEADO: muestra el motivo y PARA.

### Paso 3: Código (tests INTACTO)
- Subagente programador, con change=$ARGUMENTS (y qa=docs/trabajo/qa-$ARGUMENTS.md si vienes de un RECHAZADO).
- ESTADO: ROJO o SPEC-DESVIADA: muestra el motivo y PARA. Decide una persona; si hay que corregir la spec, se vuelve al paso 1.

### Paso 4: Tareas (programador en VERDE, antes del revisor)
- Marca [x] en openspec/changes/$ARGUMENTS/tasks.md las tasks que docs/trabajo/impl-$ARGUMENTS.md da por hechas. Nada más.

### Paso 5: QA
- Subagente revisor, con change=$ARGUMENTS.
- Lee solo la primera línea de docs/trabajo/qa-$ARGUMENTS.md (contrato C7) o el VEREDICTO del mensaje final.
- QA RECHAZADO (diff vigente): vuelve al paso 3 con qa. Como máximo 2 rechazos; al tercero, PARA y pide ayuda.
- QA APROBADO (diff vigente): sigue.

### Paso 6: PUERTA VISUAL (solo si $ARGUMENTS acaba en -web)
- Lista las capturas de docs/trabajo/capturas/$ARGUMENTS/ y pide a la persona que las mire. PARA hasta que dé el visto bueno.

### Paso 7: PUERTA 4
- Resume en 5 líneas: escenarios, tests, intentos en rojo, rechazos y hallazgos MEDIA y BAJA.
- Con QA APROBADO (diff vigente), indica: "una persona distinta de quien lanzó /construir abre el PR (git push -u origin $ARGUMENTS, PR con Closes #<issues>, plantilla docs/plantillas/pr.md) y lo mergea con el CI en verde". No hagas push ni abras el PR tú. PARA.

### Paso 8: Tras el merge (cuando la persona lo confirme)
- `git switch main`; la persona hace `git pull`.
- `openspec archive $ARGUMENTS --yes` y commit "chore(spec): archiva $ARGUMENTS". Pide a la persona que haga el push.
- `node scripts/medir.mjs $ARGUMENTS construccion fin` y recomienda /clear.

Al final de cada paso, una línea: qué se ha hecho y qué toca. Solo muestras contenido de ficheros en las puertas.
