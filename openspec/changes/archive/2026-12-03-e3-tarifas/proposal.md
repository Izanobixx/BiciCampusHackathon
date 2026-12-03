# Propuesta e3-tarifas

## Por qué
Hasta ahora devolver un vehículo cierra el préstamo con importe 0 y la política de bloqueo no bloquea a nadie (puntos de extensión del núcleo). E3 convierte el uso en un cobro predecible y penaliza los excesos de 4 horas.

## Qué cambia
- Nueva capacidad `tarifas` con cinco requisitos: importe base de bici y patinete (E3-R1), bono vigente (E3-R2), tope diario por usuario (E3-R3), recargo por exceso (E3-R4) y bloqueo de 7 días tras dos excesos en 30 días (E3-R5).
- La devolución responde además `importeCent`, `recargoCent`, `bonoAplicado`, `totalCent` y `bloqueo`, y guarda importe y recargo en el préstamo. El desbloqueo responde `importeCent = null` (D-103).
- `politicaBloqueo` y `calcularImporte` pasan de stub a implementación real.

## Historias y reglas
- US-40 y US-41 (E3-R1), US-42 y US-43 (E3-R2), US-44 y US-45 (E3-R3), US-46 (E3-R4), US-47 y US-48 (E3-R5): 9 historias y 54 escenarios.
- Decisiones aplicadas: D-050, D-053, D-072, D-103, D-104.

## Impacto
- prestamos (E2): amplía las respuestas de devolver y desbloquear sin cambiar sus requisitos; E2-R3 pasa a bloquear de verdad.
- Depende de que e2-mantenimiento esté integrado para US-48 CA4.
- e3-bonos (contratar) y e3-cuenta (R8 y R9) leen los bonos, `bloqueo` y los importes de este change; E4-R7 y CR1-C5 (recargo de devolución libre) se apoyarán en `calcularCobro`.
