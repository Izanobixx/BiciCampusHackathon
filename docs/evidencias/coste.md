# Coste

## De dónde sale cada cifra

| cifra | fuente | cómo se obtiene | qué mide |
|---|---|---|---|
| Gasto por persona | .claude/hooks/budget.js | node .claude/hooks/budget.js report | Suma local de todas las sesiones de una máquina (libro en .claude/scratchpad/coste.json). Es el coste que estima Claude Code, no la factura. |
| Gasto de la sesión | /usage en Claude Code | Escribir /usage dentro de la sesión | Tokens y coste de la sesión actual. Sirve para comprobar budget.js en un momento concreto. |
| Tokens por agente | docs/evidencias/telemetria.csv | node scripts/telemetria.mjs (o node scripts/panel.mjs, que lo regenera) | input, output, cache_read y cache_write de cada ejecución de subagente, leídos a posteriori de sus transcripts. Si no entiende el formato, SIN DATO. |
| Coste por agente y total | docs/evidencias/panel.md | node scripts/panel.mjs | Los tokens de telemetria.csv por la tarifa orientativa de .claude/hints/modelos-y-presupuesto.md. Es una estimación. |
| Duración por fase | docs/evidencias/medicion.csv | node scripts/medir.mjs id fase inicio y fin (lo hacen los comandos) | Minutos de cada fase (requisitos, planificar, construir y cambio). |

Cuando dos cifras no coinciden, manda budget.js para el dinero (es lo que se descuenta del crédito) y telemetria.csv
para el reparto entre agentes.

## Estimación por historia

Antes de medir, estimamos entre 0,5 y 1 dólar por historia de usuario, de los requisitos al merge.

Esta cifra se sustituye por la medida en cuanto termine el primer change:
coste medido por historia = coste del change (budget.js, diferencia entre el inicio y el fin) dividido entre sus historias.

| change | historias | coste medido (USD) | coste por historia (USD) | fuente |
|---|---|---|---|---|
| (pendiente) | | | | |

Con esa cifra se rellena la línea "coste: S= M= L=" de docs/equipo.md, que plan.mjs usa para comparar el plan con el
"presupuesto restante:".
