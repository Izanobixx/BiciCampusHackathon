---
name: modo-cambio
description: Cómo se procesa un cambio de requisitos (CR) sin rediseñar el sistema. Úsalo cuando el ID o el change empiecen por CR o cr.
---

# Modo cambio (CR1, CR2 y siguientes)

Principio: un CR entra por el flujo normal. No se borra ninguna historia, no se parchea nada por fuera y la spec cambia antes que el código.

## Analistas
- Lee el CR y el informe de impacto. Para cada regla que toca, rellena la columna afecta: NUEVA, MODIFICA, ELIMINA o SIN_CAMBIO.
- Etiqueta: las reglas propias de un CR (C1, C2...) se etiquetan [CR1-C4]; las de épica que modifica, con la de la épica ([E2-R8]). La columna "Afecta a" del CR ("E2 R8-R9") ya viene expandida en el contrato (campo afecta).
- Analista B, en la cabecera: ALCANCE: SOLO_VALOR si solo cambian valores de negocio.ts; si no, ALCANCE: COMPORTAMIENTO. Si dudas, COMPORTAMIENTO.
- Si el CR contradice una decisión D-xxx, anótalo en Huecos: esa decisión la revisa una persona.

## Historiador
- Historias existentes afectadas: misma numeración, Estado-CR: MODIFICADA y escenarios reescritos con los valores nuevos.
- Historias que dejan de tener sentido: Estado-CR: OBSOLETA. Nunca se borran.
- Historias nuevas: desde US-100, con Estado-CR: NUEVA. Changes: cr<n>-<slug>.
- Si el CR solo cambia un valor, lo normal es un único change con una sola historia MODIFICADA.

## Arquitecto
- ## MODIFIED Requirements: copia el requisito entero de openspec/specs/<capacidad>/spec.md y edítalo. Un MODIFIED parcial pierde texto al archivar.
- ## REMOVED Requirements para lo eliminado, con el nombre exacto y una línea **Reason:**.
- design.md: qué parámetro de negocio.ts cambia (nombre y valor nuevo) y qué tests existentes quedan afectados (los que llevan la etiqueta de la regla).

## Tests (el autor-tests; ver la skill tests-aceptacion)
- Los tests se actualizan antes que el código. El fichero del change cr lleva los escenarios del delta, y de los ficheros de changes anteriores se quitan los it que cubrían un escenario modificado o eliminado. Así cada escenario tiene un único test.

## Lo que se mide
- Qué se rompió: los tests que pasan a rojo después de actualizar los tests y antes de tocar el código.
- Cuánto costó: medir.mjs al inicio y al fin del CR.
- Durante un CR no se modifica ningún agente ni ninguna skill.
