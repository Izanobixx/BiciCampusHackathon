---
name: lente-normativa
description: Técnicas de diseño de pruebas (ISTQB) aplicadas a las reglas de BiciCampus para sacar casos nominales, límites y errores. Úsalo como analista B.
user-invocable: false
---

# Lente normativa: cada regla, hasta romperla

Para cada regla Rn, en este orden:

1. Particiones de equivalencia: un caso por cada clase válida y uno por cada clase inválida, con su code.
2. Valores límite: el valor exacto, uno por debajo y uno por encima, solo si la épica fija el extremo.
   - Batería 19, 20 y 21 (E1-R6 "menor que 20 %", E2-R5 "20 % o más").
   - Horario: 06:59 y 21:59, y la hora 22:05 (E2-R1). Si 07:00 o 22:00 en punto entran, la épica no lo dice: Huecos.
   - Reserva: dura 10 minutos (E2-R6). El instante exacto de caducidad no está fijado: Huecos.
   - Préstamo de 240 y 241 min (E2-R12 "supera las 4 h"). Bici a los 30, 31, 45 y 46 min (E3, bloques de 15 min o fracción).
   - Tope de 6,00 € justo alcanzado y superado (E3-R3). Descripción de 4, 5, 200 y 201 caracteres (E4-R1).
   - 5.ª y 6.ª incidencia del día (E4-R4). Qué es "día" en E4-R4 no está fijado: Huecos.
3. Tablas de decisión cuando se combinan condiciones: bono (ninguno, caducado, BONO_BASICO, BONO_PLUS), vehículo, tope y exceso (E3); gravedad y estado del vehículo (E4-R5).
4. Transiciones de estado: cada transición permitida y al menos una prohibida.
   - Vehículo: DISPONIBLE, RESERVADO, EN_USO, AVERIADO (E2 y E4).
   - Reserva: ACTIVA, CONSUMIDA y CADUCADA. Préstamo: EN_CURSO y FINALIZADO, con excedido. Las transiciones que la épica no describe: Huecos.
   - Incidencia: ABIERTA pasa a EN_REPARACION y después a RESUELTA, sin saltos ni vuelta atrás (E4-R9).
5. Precedencia: en reservar y desbloquear, E2 dice "se devuelve la primera según el orden de la tabla" (R1 a R6): un caso con dos fallos. El caso de las 22:05 con P-018 al 19 % es D-004 (pendiente): va a Huecos. En devolver la épica no fija la precedencia: Huecos.
6. Tiempo y dinero, donde se esconden los errores:
   - Europe/Madrid (E0). El día natural del tope es el de la devolución (E3-R3). El bono que cuenta es el vigente al inicio, con fechas inclusivas (E3-R2), y hasta = desde + 29 días (E3-R6).
   - Minutos redondeados hacia arriba (E2, 30 min 01 s = 31 en E3). El 50 % del BONO_PLUS redondea .5 hacia arriba (E3). El recargo va después del tope (E3-R4).
   - Bloqueo de 7 días desde la hora del segundo exceso en 30 días (E3-R5). Qué instante es ese hora y los extremos de la ventana: comprueba en la épica; si no lo dice, va a Huecos.
7. Permisos: titular frente a otra persona (NO_ES_TITULAR); rol correcto frente a incorrecto (ROL_NO_AUTORIZADO).
8. Dependencias: si la regla usa algo de otra épica (docs/trabajo/dependencias.md), un caso que lo ejercite.

Además:
- Cada fila de "Ejemplos para los tests de aceptación" de la épica es un caso, con sus datos exactos.
- Bonos: el producto es BONO_BASICO o BONO_PLUS y el campo tipo vale BASICO o PLUS (ver D-002, pendiente). Producto en dado, tipo en cuando, bonoAplicado en efectos.
- Entradas inválidas, solo si la épica o una decisión vigente fija la respuesta (D-009). Si no, van a Huecos.
