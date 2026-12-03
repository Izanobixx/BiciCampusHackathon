# Reconciliación CR1

| regla | clase | usar | pregunta |
|---|---|---|---|
| CR1-C3 | COMPLEMENTARIA | A-07, A-08, B-14, B-15 | - |
| CR1-C4 | COMPLEMENTARIA | A-09, A-10, A-11, B-16, B-17, B-18, B-19, B-71 | - |
| CR1-C1 | HUECO | - | - |
| CR1-C5 | HUECO | - | - |
| CR1-C6 | HUECO | - | - |
| CR1-C7 | HUECO | - | - |
| CR1-C8 | HUECO | - | - |
| E1-R2 | HUECO | - | - |

## Motivos
- CR1-C3: A-07 y B-14 coinciden (ZONA_PROHIBIDA, préstamo EN_CURSO). A-08 cubre la devolución libre de una bici EN_USO (DEVOLUCION_LIBRE_NO_PERMITIDA), que la épica describe en sus ejemplos. B-15 cubre el límite de 3 devoluciones libres con u2, con ZONA_PROHIBIDA antes que DEVOLUCION_LIBRE_BLOQUEADA, según el orden de validación de la épica. Son casos distintos y compatibles.
- CR1-C4: A-09 y B-16 coinciden (200, FUERA_DE_ESTACION en Z-01, sin dock). A-10, A-11, B-17, B-18 y B-19 dan el mismo code VEHICULO_NO_DISPONIBLE. B-17 y B-18 añaden batería 17 con bateria_min=20 y muestran que el estado gana a BATERIA_INSUFICIENTE; la épica establece que el patinete FUERA_DE_ESTACION no se puede reservar ni desbloquear, y no define otra precedencia, así que no hay contradicción con A.

Resumen: sin conflictos; no hay preguntas pendientes. Los huecos cerrados por D-051 a D-054 ya no figuran en el análisis B (relanzamiento 1 de 3): C1 y C2 por D-052, C4 y C6 y C7 por D-054, C5 por D-053 y C8, E1-R2 y E1-R5 por D-051. B-71 (reservar un FUERA_DE_ESTACION) se suma a CR1-C4 sin decisión nueva.

## Huecos de A cerrados por decisión
- CR1-C1 (endpoint y listado de zonas): D-052.
- CR1-C5 (suma 600 y GRAVE de E4-R7): D-053, corregida para que E4-R7 gane (GRAVE tampoco cobra el recargo libre).
- CR1-C6 (rechazadas y ventana móvil): D-054.
- CR1-C7 (estados que se recogen y code): D-054 y D-001.
- CR1-C8 (choque con D-009): D-051.
- E1-R2 (choque con D-007): D-051.

## Huecos abiertos cerrados por decisión (D-055 a D-065)
- CR1-C1 (id de zona; nombre repetido o ausente, tipo ausente; rol frente a 422): D-055.
- CR1-C2 (NO_ES_TITULAR frente a zona inexistente o cuerpo vacío; bici con zona inexistente): D-056.
- CR1-C6 (extremo de 168 h; límite de 3 en devolución en estación): D-057.
- CR1-C7 (precedencia en recoger; horario; entradas inválidas): D-058.
- CR1-C8 (estado en minúsculas; estado=FUERA_DE_ESTACION con soloDisponibles=true): D-059.
- CR1-C4 (destino del Prestamo): D-060. GRAVE sobre FUERA_DE_ESTACION o EN_USO devuelto en zona libre, y su resolución en E4-R11 (huecos de A y de B): D-061. Pantalla de zonas y batería baja (huecos de A): D-063 y D-064.
- CR1-C3 (rastro de la devolución rechazada): D-062.
- E3-R3 (tope diario en viajes libres, hueco de A): D-065.
- CR1-C4 (ruta y status del cambio de estado de una incidencia, hueco de B): D-066, la fija el arquitecto en la spec.
- CR1-C4 y CR1-C8 (AVERIADO sin estación en el catálogo, hueco de B): D-067, solo con `estado=AVERIADO` explícito.

## Decisiones de la persona sobre los huecos
- D-051: CR1 manda sobre D-009 y D-007 (catálogo con FUERA_DE_ESTACION, `zonaId`, filtro `estado`). Afecta a CR1-C8, E1-R2 y E1-R5.
- D-052: API de zonas y errores de `zonaId`/`estacionId`. Afecta a CR1-C1 y CR1-C2.
- D-053: recargo libre 100 céntimos, suma a recargoCent, fuera de bono y tope; E4-R7 gana: GRAVE del titular pone importe 0 y tampoco cobra el recargo libre. Afecta a CR1-C5, E3-R3 y E3-R4.
- D-054: ventana móvil de 168 h solo con devoluciones hechas; recoger solo FUERA_DE_ESTACION (409 VEHICULO_NO_DISPONIBLE, 200); estado antes que batería. Afecta a CR1-C4, CR1-C6, CR1-C7 y E2-R10.
