# Propuesta: cr1-devolucion-libre

## Por qué
CR1 (Zonas y devolución libre) permite devolver un patinete en una zona sin dock y obliga a un OPERARIO a recogerlo después. Es la primera ola del CR: el modelo de zonas, la devolución libre y el estado `FUERA_DE_ESTACION`. El cobro completo del recargo va en `cr1-recargo-libre`, que depende de este change.

## Qué cambia
- Capacidad `estaciones`: `GET` y `POST /api/zonas` (CR1-C1); el catálogo lista los FUERA_DE_ESTACION y admite el filtro `estado` (CR1-C8, CR1-C4); se modifican E1-R2, E1-R3 y E1-R5 (tres requisitos) porque FUERA_DE_ESTACION no ocupa dock ni cuenta como disponible.
- Capacidad `prestamos`: devolver con `{ zonaId }` (CR1-C2, CR1-C3, CR1-C4), límite de devoluciones libres en una ventana móvil de 168 h (CR1-C6), recoger por el OPERARIO (CR1-C7) y reservar o desbloquear un FUERA_DE_ESTACION (CR1-C4); se modifican E2-R2, E2-R8, E2-R9 y E2-R10.
- Esquema y semilla: tabla `zonas`, `zona_id` en vehículos y préstamos, Z-01 a Z-03. Nuevos codes 409: `ZONA_PROHIBIDA`, `DEVOLUCION_LIBRE_NO_PERMITIDA`, `DEVOLUCION_LIBRE_BLOQUEADA`.

## Historias y reglas
- Nuevas: US-119 a US-134 (CR1-C1 a CR1-C4, CR1-C6 a CR1-C8): 16 historias.
- Modificadas: US-2, US-3, US-5, US-6, US-8 (E1-R2, E1-R3, E1-R5), US-23 (E2-R2), US-34 (E2-R8), US-35 (E2-R9, E2-R10).
- Decisiones aplicadas: D-051 a D-060, D-062, D-064, D-067 (D-051 sustituye a D-007 y D-009 en lo que choquen).

## Impacto
- Capacidades afectadas: `estaciones` y `prestamos`. `tarifas` (E3-R3, E3-R4, US-44 a US-46, US-135, US-136) se hace en `cr1-recargo-libre`, que depende de este change.
- Incidencias (E4-R5 y E4-R11 con FUERA_DE_ESTACION, B-99 y B-100) y exportación (destino del CSV, B-105): sin historia en el plan; la rama AVERIADO de la devolución libre llega con `cr1-recargo-libre`.
- El cuerpo de devolver pasa de `{ estacionId }` a uno de `{ zonaId }` o `{ estacionId }`; un no titular con cuerpo vacío ahora recibe 409 en vez de 422 (D-056).
- Tests existentes con las etiquetas E1-R2, E1-R3, E1-R5, E2-R2, E2-R8, E2-R9 y E2-R10 siguen valiendo; el autor de tests solo añade los de los escenarios CR1.
