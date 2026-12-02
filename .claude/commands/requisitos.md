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

2. Modo. Si el ID empieza por CR, modo=cr para los analistas (columna afecta y, en analista-b, la línea ALCANCE). Si no, modo=completo, o modo=ligero con --ligero.

3. Análisis.
   - Completo (o cr sin --ligero): lanza analista-a y analista-b en paralelo, con ID y modo. Después `node scripts/comparar.mjs <ID>`. Si imprime "al reconciliador n" con n mayor que 0, lanza el reconciliador con el ID.
   - Con --ligero: solo analista-b. Después `node scripts/comparar.mjs <ID> --ligero` (hace falta, porque consolidar lee embudo-<ID>.json). Sin reconciliador.

4. Comprobaciones.
   - Si comparar imprime "codes inventados", enséñalos a la persona.
   - Lee docs/trabajo/embudo-<ID>.json. Si alguna regla no está en docs/epicas/contrato.json para ese ID, para y avisa: no se reconcilia una regla inventada. Si contrato.json no trae reglas para ese ID (pasa con los CR), no se puede comprobar: dilo y pide confirmación a la persona antes de seguir.

5. PUERTA DE DUDAS, solo si en docs/trabajo/reconciliacion-<ID>.md hay algún usar = PENDIENTE o algún hueco. Los huecos son las líneas de "## Huecos" de los análisis (solo el de B en modo ligero) y las reglas de huecosLigero del embudo. Si no hay ninguno, pasa al paso 6.
   - Cada PENDIENTE, con AskUserQuestion (4 como máximo por tanda). Las opciones son A y B tal como las escribe la pregunta del reconciliador, sin recomendar ninguna.
   - Si la persona elige A o B: sustituye PENDIENTE en usar por los ids de esa opción (los que van entre corchetes) y pon "-" en pregunta, en reconciliacion-<ID>.md. Registra la decisión en docs/memoria/decisiones.md, en "## Decisiones", con el formato C5 (`- D-xxx (tema): decisión. Decide: quién, fecha.`) y el siguiente número libre del bloque de esa persona, según docs/equipo.md y git user.name. Si docs/equipo.md no existe, usa el bloque P4 (D-070 a D-089) y avísalo.
   - Si elige "no aplica" en un HUECO: usar = "-" y pregunta = "-".
   - Si responde otra cosa: registra la decisión y relanza analista-b UNA vez con ID, modo y reglas=<esa regla>. Después `node scripts/comparar.mjs <ID>` (con --ligero si procede) y comprueba que los ids de usar de las demás filas siguen existiendo en el embudo. Si la regla sigue en "difiere", usar = los ids de B para esa regla y no se pregunta otra vez.
   - Huecos de los análisis (HUECOS: SÍ): un AskUserQuestion con multiSelect para que la persona elija cuáles decide ahora. Cada uno elegido se pregunta y se registra como decisión; el resto pasa a requisitos tal cual.

6. Ejecuta `node scripts/consolidar.mjs <ID>`. Si falla, enseña el error tal cual y no sigas.

7. PUERTA 1: dile a la persona que ejecute en TU terminal: `node scripts/aprobar.mjs docs/trabajo/requisitos-<ID>.md docs/memoria/decisiones.md` (el sello humano cubre también las decisiones). Para hasta que `node scripts/estado.mjs` muestre requisitos-<ID>.md INTACTO. No lo ejecutes tú.

8. Ejecuta `node scripts/medir.mjs <ID> requisitos fin`.

## Al terminar
Resume en 3 líneas como máximo: ruta de requisitos-<ID>.md, reglas exactas, decididas y reconciliadas, y decisiones registradas. Si medir.mjs no existía, dilo aquí.
