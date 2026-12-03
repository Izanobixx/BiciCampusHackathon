# Panel de cifras

Generado: 2026-12-03T12:56:37.658Z

## Embudo de requisitos

Fuente: docs/evidencias/embudo.csv (lo escribe scripts/comparar.mjs).

| épica | modo | reglas | exactas | ya decididas | al reconciliador | codes inventados |
|---|---|---|---|---|---|---|
| CR1 | completo | 17 | 15 (88 %) | 0 | 2 | 0 |
| CR1 | completo | 17 | 15 (88 %) | 1 | 1 | 0 |
| CR1 | completo | 17 | 15 (88 %) | 2 | 0 | 0 |
| E2 | completo | 12 | 10 (83 %) | 1 | 1 | 0 |
| E2 | completo | 12 | 10 (83 %) | 2 | 0 | 0 |
| CR2 | completo | 12 | 10 (83 %) | 0 | 2 | 0 |
| CR2 | completo | 12 | 11 (92 %) | 1 | 0 | 0 |
| CR2 | completo | 12 | 11 (92 %) | 1 | 0 | 0 |
| E1 | ligero | 7 | 0 (0 %) | 0 | 0 | 0 |
| E1 | ligero | 7 | 0 (0 %) | 0 | 0 | 0 |
| E1 | ligero | 7 | 0 (0 %) | 0 | 0 | 0 |
| E5 | ligero | 6 | 0 (0 %) | 0 | 0 | 0 |
| E5 | ligero | 6 | 0 (0 %) | 0 | 0 | 0 |
| E5 | ligero | 6 | 0 (0 %) | 0 | 0 | 0 |
| E4 | ligero | 12 | 0 (0 %) | 0 | 0 | 0 |
| E4 | ligero | 12 | 0 (0 %) | 0 | 0 | 0 |
| E4 | ligero | 12 | 0 (0 %) | 0 | 0 | 0 |
| E3 | ligero | 9 | 0 (0 %) | 0 | 0 | 0 |
| E3 | ligero | 9 | 0 (0 %) | 0 | 0 | 0 |
| E3 | ligero | 9 | 0 (0 %) | 0 | 0 | 0 |
| E2 | ligero | 12 | 0 (0 %) | 0 | 0 | 0 |
| E2 | ligero | 12 | 0 (0 %) | 0 | 0 | 0 |

## Decisiones

Fuente: docs/memoria/decisiones.md.

- decididas: 95
- propuestas sin decidir: 0

## Changes

Fuente: carpetas de openspec/changes.

- archivados: 9
- en curso: 4

## Tests trazables

Fuente: "#### Scenario:" de openspec/specs y los it() de apps/api/test/aceptacion y apps/web/test/aceptacion.

- escenarios en las specs: 247
- tests con título C4: 361
- tests cuyo título coincide con un escenario de spec: 245 (99 % de los escenarios)
- tests aún pendientes de rellenar: 0

## Sellos de aprobación

Fuente: docs/aprobaciones/*.json comparados con el contenido actual de cada ruta.

- sellos: 48
- intactos: 38
- rotos: 10

## Tokens por agente

Fuente: docs/evidencias/telemetria.csv (scripts/telemetria.mjs, a partir de .claude/.estado/agentes.jsonl).

SIN DATO: no hay ejecuciones registradas.

## Duración por fase

Fuente: docs/evidencias/medicion.csv (lo escribe scripts/medir.mjs).

| fase | minutos |
|---|---|
| construccion | 360,6 |
| requisitos | 81,7 |
| planificar | 73,4 |
| cambio | 1085,5 |

## Coste

Fuente: tokens de telemetria.csv por la tarifa orientativa de scripts/panel.mjs (TARIFAS). Es una estimación, no la factura.

- coste estimado total: SIN DATO
- ejecuciones sin dato: 0
