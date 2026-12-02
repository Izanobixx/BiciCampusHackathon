---
description: Convierte una épica o un CR en requisitos aprobados (docs/trabajo/requisitos-<ID>.md). Uso, /requisitos <ID> [--ligero]. Lanza los analistas, compara, reconcilia, pregunta a la persona lo ambiguo y espera su aprobación.
disable-model-invocation: true
allowed-tools: Bash(node scripts/estado.mjs:*), Bash(node scripts/comparar.mjs:*), Bash(node scripts/consolidar.mjs:*), Bash(node scripts/medir.mjs:*)
---

Estado actual del repositorio:

!`node scripts/estado.mjs`

Argumentos: $ARGUMENTS. El primero es el ID (E1, E2, CR1, y así); la opción --ligero es opcional. Si falta el ID, pídelo y para.

## Reglas del comando
- A cada subagente le pasas solo sus parámetros (ID, modo, reglas) y rutas. Nunca el contenido de un fichero.
- De cada subagente lees solo su ESTADO y su RUTA. Si dice BLOQUEADO, para y enséñaselo a la persona tal cual.
- Tú no escribes en apps/ ni en openspec/. Escribes solo docs/trabajo/reconciliacion-<ID>.md y docs/memoria/decisiones.md.
- Nunca ejecutas aprobar.mjs: la guardia lo bloquea y lo hace una persona.
- Las puertas se escriben "PUERTA" y esperan a una persona.

## Pasos

1. Ejecuta `node scripts/medir.mjs <ID> requisitos inicio`. Ese script está en la rama de P3 y puede no existir aún: si falta, sigue y avísalo al final.

2. Modo. Si el ID empieza por CR y no existe docs/trabajo/impacto-<ID>.json, para y dile a la persona que los CR se lanzan con /cambio <ID>, no con /requisitos. Si no, si el ID empieza por CR, modo=cr para los analistas (columna afecta y, en analista-b, la línea ALCANCE). Si no, modo=completo, o modo=ligero con --ligero.

3. Análisis.
   - Completo (o cr sin --ligero): lanza analista-a y analista-b en paralelo, con ID y modo. Después `node scripts/comparar.mjs <ID>`. Si imprime "al reconciliador n" con n mayor que 0, lanza el reconciliador con el ID.
   - Con --ligero: solo analista-b. Después `node scripts/comparar.mjs <ID> --ligero` (hace falta, porque consolidar lee embudo-<ID>.json). Sin reconciliador.

4. Comprobaciones.
   - Si comparar imprime "codes inventados", enséñalos a la persona.
   - Lee docs/trabajo/embudo-<ID>.json. Si alguna regla no está en docs/epicas/contrato.json para ese ID, para y avisa: no se reconcilia una regla inventada. Si contrato.json no trae reglas para ese ID (pasa con los CR), no se puede comprobar: dilo y pide confirmación a la persona antes de seguir.

5. PUERTA DE DUDAS, solo si en docs/trabajo/reconciliacion-<ID>.md hay algún usar = PENDIENTE o algún hueco. Los huecos son las líneas de "## Huecos" de los análisis (solo el de B en modo ligero) y las reglas de huecosLigero del embudo. Si no hay ninguno, pasa al paso 6.
   - Lista de preguntas: junta todos los PENDIENTE y todos los huecos. Une los que preguntan lo mismo (A y B suelen repetir huecos) y quita los que ya responde una D-xxx vigente de decisiones.md. No se descarta ninguno más.
   - Respuesta propuesta: para cada pregunta, propón una respuesta. Si la épica, E0 o una decisión la fijan, usa esa y cita la frase o la D-xxx. Si no, propón la más coherente con la épica y las decisiones vigentes, sin inventar codes nuevos, y di en una línea por qué. En un PENDIENTE, la propuesta es una de sus opciones A o B.
   - Resumen: enseña a la persona una lista numerada con todas las preguntas, cada una con su respuesta propuesta y su motivo en una línea. Después pregunta con AskUserQuestion: "Aceptar todas las propuestas" o "Cambiar algunas". Si elige cambiar, la persona escribe los números y sus respuestas; las demás quedan como se propusieron.
   - Registro: cada respuesta final se registra en docs/memoria/decisiones.md, en "## Decisiones", con el formato C5 (- D-xxx (tema): decisión. Decide: quién, fecha.) y el siguiente número libre del bloque de esa persona, según docs/equipo.md y git user.name. Si docs/equipo.md no existe o no encuentras a la persona, pregúntale con AskUserQuestion cuál es su bloque. Agrupa en una sola D-xxx todas las respuestas de la misma regla (por ejemplo, tema "E2-R6, caducidad"). Si aun así no caben en el bloque, para y avisa antes de usar otro número. En reconciliacion-<ID>.md, cada PENDIENTE resuelto pasa a usar = los ids de la opción elegida y pregunta = "-"; un HUECO que no aplica, usar = "-" y pregunta = "-". Cada hueco resuelto cita su D-xxx.
   - Bucle de reformulación: con todas las decisiones registradas, relanza analista-b UNA sola vez con ID, modo y reglas = todas las reglas que tienen una decisión nueva, para que esas decisiones entren como filas. Después node scripts/comparar.mjs <ID> (con --ligero si procede), el reconciliador si hay reglas en "difiere", y comprueba que los ids de usar siguen existiendo en el embudo. Si salen PENDIENTE nuevos, se repite este paso 5 solo con ellos. Como máximo 2 bucles por ejecución.
   - Tras el segundo bucle, si queda algún PENDIENTE: usar = los ids de B de esa regla (o "-" si B no tiene filas), díselo a la persona en una línea y añade la duda a "## Pendientes" de decisiones.md como (PROPUESTA) con el formato C5. Nunca dejes un PENDIENTE: consolidar.mjs falla si lo hay.

6. Ejecuta `node scripts/consolidar.mjs <ID>`. Si falla, enseña el error tal cual y no sigas.

7. PUERTA 1: dile a la persona que ejecute en TU terminal: `node scripts/aprobar.mjs docs/trabajo/requisitos-<ID>.md docs/memoria/decisiones.md` (el sello humano cubre también las decisiones). Después dile: "cuando lo hayas sellado, escribe: sellado", y para. Al recibirlo, comprueba con `node scripts/estado.mjs` que requisitos-<ID>.md está INTACTO (si no, díselo y vuelve a esperar) y sigue al paso 8. No ejecutes aprobar.mjs tú.

8. Ejecuta `node scripts/medir.mjs <ID> requisitos fin`.

## Al terminar
Resume en 3 líneas como máximo: ruta de requisitos-<ID>.md, reglas exactas, decididas y reconciliadas, y decisiones registradas. Si medir.mjs no existía, dilo aquí.
