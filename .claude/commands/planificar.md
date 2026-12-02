---
description: Convierte los requisitos sellados de una épica en historias, plan por olas y issues. Uso, /planificar <ID>. Lo lanza una persona.
disable-model-invocation: true
allowed-tools: Bash(node scripts/estado.mjs)
---

!`node scripts/estado.mjs`

Planifica la épica o el CR **$ARGUMENTS** (el ID, por ejemplo E2 o CR1). Sigue los pasos en orden y no te saltes ninguna PUERTA: en una PUERTA te detienes y esperas a la persona.

Regla de delegación: al subagente le pasas SOLO sus parámetros y rutas de ficheros, nunca contenido de ficheros. De su respuesta lees únicamente ESTADO y RUTA. Un fichero solo se abre para enseñarlo en una PUERTA.

## 1. Requisitos sellados
Mira en la salida de arriba la línea `docs/trabajo/requisitos-$ARGUMENTS.md`. Debe poner INTACTO. Si pone SIN_SELLO, ROTO o no aparece, para y dile a la persona que ejecute antes `/requisitos $ARGUMENTS` y apruebe los requisitos en su terminal. No sigas.

## 2. Medir el inicio
`node scripts/medir.mjs $ARGUMENTS planificar inicio`

## 3. Historiador
Lanza el subagente `historiador` en primer plano con este mensaje y nada más:
- ID: $ARGUMENTS
- modo: cr si el ID empieza por CR, normal en otro caso
- entrada: docs/trabajo/requisitos-$ARGUMENTS.md
- salida: docs/trabajo/historias-$ARGUMENTS.md

Si su ESTADO no es OK, para y muestra su motivo.

## 4. Plan
`node scripts/plan.mjs $ARGUMENTS`

Esto genera docs/trabajo/plan-$ARGUMENTS.md y compara el coste con "presupuesto restante:" de docs/equipo.md. Si termina con error (por ejemplo, un ciclo entre changes, salida 3), para y muestra el mensaje. Si imprime AVISO (reglas sin cubrir, changes sin dueño, plan que no cabe en el presupuesto con su sugerencia de qué dejar fuera), enséñalos tal cual a la persona.

## 5. PUERTA 2: aprobar historias y plan
Enseña a la persona la ruta de las historias y del plan, y los avisos del paso 4. Dile que lo revise y que lo apruebe ella:

> en TU terminal: node scripts/aprobar.mjs docs/trabajo/historias-$ARGUMENTS.md docs/trabajo/plan-$ARGUMENTS.md

Tú no puedes sellar. Espera a que la persona confirme y comprueba con `node scripts/estado.mjs` que ambos ficheros están INTACTO antes de seguir. Si la persona pide cambios, no los hagas a mano: relanza el historiador con su corrección y repite desde el paso 4.

## 6. Publicar (ensayo)
`node scripts/publicar.mjs $ARGUMENTS`

Esto es un ENSAYO: lista las issues que se crearían, sin crear ninguna. Enséñalo y pregunta a la persona si quiere publicarlas. Solo si responde que sí, ejecuta `node scripts/publicar.mjs $ARGUMENTS --publicar`. Si responde que no, no lo ejecutes.

## 7. Medir el fin
`node scripts/medir.mjs $ARGUMENTS planificar fin`

Termina con un resumen de tres líneas como máximo: historias, changes y olas (la última línea que imprimió plan.mjs), si el plan cabe en el presupuesto, y si se publicaron las issues. Recomienda a la persona un /clear antes del siguiente comando.
