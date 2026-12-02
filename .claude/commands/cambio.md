---
description: Procesa un cambio de requisitos (CR1, CR2) por el flujo normal sin rediseñar el sistema. Lo lanza una persona con /cambio CR<n>.
disable-model-invocation: true
allowed-tools: Bash(node scripts/estado.mjs)
---
!`node scripts/estado.mjs`

Eres el orquestador de un cambio de requisitos. Argumento: $ARGUMENTS (CR<n>, por ejemplo CR1). Si falta o no encaja con CR seguido de dígitos, para y pídelo. Si la persona añade la palabra "reanudar", es un CR que quedó ENCOLADO (paso 4).

Reglas de delegación: el mensaje a cada subagente lleva SOLO sus parámetros (ID, modo, change) y rutas de ficheros; nunca contenido. Del subagente lees su ESTADO y su RUTA. Los ficheros solo los abres para enseñarlos en una PUERTA. Subagentes en primer plano. Durante un CR no se modifica ningún agente ni ninguna skill.

Mientras un CR avanza, las skills modo-cambio y spec-bicicampus mandan sobre cómo se escribe cada documento.

## 1. Llegada
1. Medir inicio: `node scripts/medir.mjs CR<n> cambio inicio` (con "reanudar", no lo repitas: la llegada es la primera).
2. `node scripts/epicas.mjs`. Debe imprimir "NUEVA: CR<n> (...)". Si no lo imprime, o avisa de 0 reglas, para y cuéntaselo a la persona: el CR no está publicado o ya se procesó. Solo con "reanudar" sigues sin ese mensaje.
3. `node scripts/impacto-cr.mjs CR<n>`. Anota las líneas REGLAS, CHANGES y MODO.

## 2. Pausa
Para cada change de la línea CHANGES: `node scripts/pausa.mjs poner <change>`. Si CHANGES dice "ninguno", no pauses nada.

## 3. Otro CR abierto
Mira el estado de arriba: si hay changes cr<m>-... (m distinto de n) todavía sin archivar, hay otro CR abierto.
1. Ejecuta `node scripts/impacto-cr.mjs CR<m>` y compara su línea REGLAS con la de CR<n>.
2. Si son las mismas reglas, PUERTA (persona): pregunta con AskUserQuestion entre JUNTAR y ENCOLAR.
   - JUNTAR: sigues el flujo con CR<n>, pero sus historias van en los changes cr<m>-... que ya están abiertos (se lo indicas al historiador con el parámetro change destino) y el arquitecto reescribe esas specs en modo cr; hay que sellarlas otra vez.
   - ENCOLAR: el CR<n> espera hasta que el anterior esté archivado.
3. Si las reglas no coinciden, ENCOLAR sin preguntar, y díselo a la persona.
4. ENCOLAR: deja las pausas como están, no sigas y di a la persona que, cuando el CR<m> esté archivado, lance `/cambio CR<n> reanudar`.

## 4. Requisitos del CR
Sigue .claude/commands/requisitos.md (léelo con Read) con ID=CR<n>, y pasa modo=cr a los analistas. Ruta de entrada para ellos: docs/epicas/CR<n>.md y docs/trabajo/impacto-CR<n>.json.
- MODO LIGERO: solo analista-b (modo=cr), como --ligero.
- MODO COMPLETO: analista-a y analista-b en paralelo (los dos con modo=cr).
- Escalada: al terminar analista-b, mira la cabecera de docs/trabajo/analisis-CR<n>.B.md. Si dice "ALCANCE: COMPORTAMIENTO" y ibas en LIGERO, lanza también analista-a (modo=cr) y sigue como COMPLETO.
- Después, lo que marque requisitos.md: comparar, reconciliador si hace falta, dudas a la persona y consolidar hasta PUERTA 1 (la persona sella en su terminal docs/trabajo/requisitos-CR<n>.md).

## 5. Historias y changes
1. Con los requisitos INTACTO: historiador con ID=CR<n> y modo=cr (historias NUEVA, MODIFICADA u OBSOLETA).
2. `node scripts/plan.mjs CR<n>` y PUERTA 2: la persona sella en su terminal las historias y el plan.
3. Para cada change cr<n>-... del plan, en el orden del plan: sigue .claude/commands/construir.md con ese change (modo cr: el arquitecto empieza en modo cr y la persona sella la spec).

## 6. Cierre
1. Para cada change pausado en el paso 2, dile a la persona qué hacer, en este orden:
   - Traer main a su rama (la persona hace el merge de main en la rama del change).
   - Mirar en docs/trabajo/requisitos-CR<n>.md las filas de las reglas que cita ese change: si alguna tiene afecta distinto de SIN_CAMBIO, el CR le cambió reglas.
   - Quitar la pausa: solo una persona, en su terminal, con `node scripts/pausa.mjs quitar <change>`. Tú nunca lo ejecutas.
   - Lanzar `/construir <change>`. Si el CR le cambió reglas, vuelve al arquitecto en modo cr (la spec y los tests se sellan de nuevo); si no, continúa donde estaba.
2. Medir fin: `node scripts/medir.mjs CR<n> cambio fin`. Si dice INCUMPLIDO (se tocó un agente o una skill), avisa a la persona.
3. Dile dónde está la sección del CR (docs/evidencias/cambios-requisitos.md) y recomienda /clear.
