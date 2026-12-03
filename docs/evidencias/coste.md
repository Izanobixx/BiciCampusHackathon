# Coste

Tiempo de construcción por change, coste por persona y de dónde sale cada cifra. Todo viene de docs/evidencias/medicion.csv,
de node .claude/hooks/budget.js report y de node scripts/panel.mjs. Donde el repo no tiene el dato, pone [PENDIENTE].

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

## Tiempo de construcción por change

Fuente: filas con fase construccion de docs/evidencias/medicion.csv. Los minutos son el intervalo entre medir inicio y
medir fin de cada change. Los changes se construyen en paralelo en carriles distintos, así que sus intervalos se solapan
y la suma de minutos no es tiempo de reloj. La columna historias sale de docs/trabajo/historias-E1.md a historias-E5.md
(líneas "Change:").

| change | inicio | fin | minutos | historias | minutos por historia |
|---|---|---|---|---|---|
| nucleo | 2026-12-02 18:11 | 2026-12-02 18:59 | 47,6 | sin historias | - |
| e1-estaciones | 2026-12-03 10:24 | 2026-12-03 10:58 | 34,1 | 3 | 11,4 |
| e2-reservar | 2026-12-03 10:35 | 2026-12-03 11:27 | 52,3 | 11 | 4,8 |
| e1-busqueda | 2026-12-03 10:47 | 2026-12-03 11:02 | 15,4 | 3 | 5,1 |
| e1-derivados | 2026-12-03 11:08 | 2026-12-03 11:29 | 21,4 | 3 | 7,1 |
| e1-web | 2026-12-03 11:29 | 2026-12-03 12:01 | 31,7 | 3 | 10,6 |
| e5-exportar-viajes | 2026-12-03 11:29 | 2026-12-03 11:53 | 23,3 | 2 | 11,7 |
| e2-devolver | 2026-12-03 11:33 | 2026-12-03 12:03 | 29,7 | 6 | 5,0 |
| e1-contrato | 2026-12-03 11:53 | 2026-12-03 12:07 | 13,3 | 3 | 4,4 |
| e2-mantenimiento | 2026-12-03 12:06 | 2026-12-03 12:30 | 24,1 | 3 | 8,0 |
| e2-web | 2026-12-03 13:08 | 2026-12-03 13:47 | 38,9 | 6 | 6,5 |
| e4-reportar | 2026-12-03 13:14 | 2026-12-03 13:23 | 9,2 | 5 | 1,8 |
| e4-cola | 2026-12-03 13:32 | 2026-12-03 13:51 | 19,6 | 5 | 3,9 |
| e4-panel | 2026-12-03 14:01 | 2026-12-03 14:13 | 11,8 | 4 | 3,0 |
| e4-web | 2026-12-03 14:07 | 2026-12-03 14:31 | 23,7 | 1 | 23,7 |
| e4-efectos | 2026-12-03 14:15 | 2026-12-03 14:53 | 37,3 | 5 | 7,5 |
| e3-tarifas | 2026-12-03 14:35 | 2026-12-03 14:43 | 8,1 | 9 | 0,9 |
| cr1-devolucion-libre | 2026-12-03 14:56 | 2026-12-03 15:21 | 25,4 | 24 | 1,1 |
| cr1-recargo-libre | 2026-12-03 15:44 | 2026-12-03 16:04 | 19,8 | 5 | 4,0 |
| e3-bonos | 2026-12-03 15:47 | 2026-12-03 16:14 | 27,1 | 3 | 9,0 |

- 20 changes construidos y medidos; 513,8 minutos en total (coincide con la fila construccion del panel).
- Sin nucleo (el único del día 2), 19 changes: 466,2 minutos, una media de 24,5 por change, con un mínimo de
  8,1 (e3-tarifas) y un máximo de 52,3 (e2-reservar).
- Esos 19 changes cubren 104 historias (72 de las épicas y 32 de CR1 y E3-bonos: 24 + 5 + 3): 4,5 minutos de
  construcción por historia de media (466,2 entre 104). Los 3 de e3-bonos están en historias-E3.md.
- e3-tarifas es el caso que más se aleja: 9 historias en 8,1 minutos. Su intervalo empieza a las 14:35, después de sellada
  su spec (12:32, docs/aprobaciones/openspec__changes__e3-tarifas.json), y lo que pasó entre medias no está medido.
- Otras fases (medicion.csv): requisitos 81,7 minutos en total, planificar 73,4 y cambio 1085,5 (CR1 1056,8, que incluye
  la noche entre el día 2 y el día 3, y CR2 28,7).

## Estimación por historia

Antes de medir, estimamos entre 0,5 y 1 dólar por historia de usuario, de los requisitos al merge.

Esta cifra se sustituye por la medida cuando haya coste por change: coste del change (budget.js, diferencia entre el
inicio y el fin) dividido entre sus historias. Hoy el repo no guarda el coste de cada change, solo su tiempo (tabla
anterior) y el coste de los dos CR, que medir.mjs sí calcula como diferencia de budget.js en una sola máquina:

| cambio | coste medido (USD) | historias | coste por historia (USD) |
|---|---|---|---|
| CR1 | 11,78 | 29 | 0,41 (no es el coste aislado: el CR estuvo abierto unas 17 horas) |
| CR2 | 2,59 | 19 | 0,14 |

Coste por change de construcción: [PENDIENTE]. Con esa cifra se rellena la línea "coste: S= M= L=" de docs/equipo.md,
que plan.mjs usa para comparar el plan con el "presupuesto restante:". Mientras siga vacía, plan.mjs usa S=1 M=2 L=4.

## Coste por persona

Fuente: node .claude/hooks/budget.js report, que hay que ejecutar en la máquina de cada persona. El presupuesto del
hackathon es de 50 $ por máquina. Solo se ha podido ejecutar en la máquina de esta sesión.

| persona | git user.name | gasto (USD) | de 50 USD | sesiones | fuente |
|---|---|---|---|---|---|
| P1 Jaume | Jaume | 4,40 | 9 % | [PENDIENTE] | dato facilitado por Jaume, 3 dic 17:05 |
| P2 Sergio | Sergasgr | 46,14 | 92 % | 25 (budget.js) | dashboard de la consola de Anthropic, 3 dic 16:06, total de los tres días |
| P3 Izan | Izan Pinto Fortea | 33,02 | 66 % | [PENDIENTE] | consola de Anthropic, 3 dic |
| P4 Mario | Mario Merino Martín | 5,03 | 10 % | 5 | budget.js report en su máquina, 3 dic 17:03 (la sesión de Opus de la revisión final puede estar infracontada) |
| P5 Enric | Enric Hernández Minaya | 7,86 | 16 % | [PENDIENTE] | dato facilitado por Enric, 3 dic 17:05 |
| Total del equipo | | [PENDIENTE] | | | |

Suma parcial sin Izan: 63,43 USD (Sergio 46,14 + Enric 7,86 + Mario 5,03 + Jaume 4,40)

budget.js registró 24,96 $ en las sesiones de esta máquina; la diferencia son sesiones de otros días y de otras carpetas.

La cifra de la fila de Sergio es la de la máquina de esta sesión en el momento de escribir este documento y sigue
subiendo mientras se usa. Atribuir esa máquina a Sergio se apoya en que el git user.name de la sesión es Sergasgr.

## Qué fue caro

- El change más grande: cr1-devolucion-libre, con 161 escenarios (71 en specs/estaciones y 90 en specs/prestamos, según
  qa-cr1-devolucion-libre.md). medicion.csv le da 25,4 minutos y medir.mjs un coste de 4,21 $ (diferencia de budget.js en
  una máquina). El que más tiempo tardó fue e2-reservar, 52,3 minutos. Además necesitó una corrección por un hallazgo
  ALTA del QA (build en rojo por dos fixtures).
- Repetir al revisor: seis informes de QA son de segunda revisión o re-revisión (qa-cr1-devolucion-libre, qa-e4-panel,
  qa-e3-tarifas, qa-e5-exportar-viajes, qa-e2-mantenimiento y qa-e4-web). Antes de la corrección de /construir
  (commit 2db4c16), marcar las tasks después del QA cambiaba el diff sellado y obligaba a revisar otra vez
  (qa-e1-estaciones.md lo advierte: "el sello de la guardia incluye el hash del diff"). El coste de esas repeticiones no
  está medido por ejecución: [PENDIENTE].
- Lo que más ahorró: el modo ligero de requisitos, que evitó el analista-a y el reconciliador en 46 reglas de E1 a E5
  (ver docs/evidencias/sistema-agentes.md). No hay medición de cuánto: [PENDIENTE].

## Estimación del panel por agente

Fuente: node scripts/panel.mjs (2026-12-03, 13:55 UTC), que multiplica los tokens de telemetria.csv por las tarifas
orientativas de scripts/panel.mjs. Es una estimación, no la factura.

| agente | ejecuciones | coste estimado (USD) |
|---|---|---|
| analista-b | 6 | 2,36 |
| historiador | 4 | 1,99 |
| arquitecto | 8 | 4,88 |
| autor-tests | 9 | 1,97 |
| programador | 10 | 1,52 |
| revisor | 12 | 2,31 |
| sin dato de agente | 117 | 0 (sin telemetría legible) |
| Total estimado | | 15,04 |

117 ejecuciones no tienen datos de tokens (la telemetría escribe SIN DATO cuando no entiende el formato del transcript),
así que 15,04 $ es un suelo y no el gasto real. La cifra que manda para el dinero es la de budget.js.
