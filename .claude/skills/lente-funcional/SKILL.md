---
name: lente-funcional
description: Cómo recorrer una épica por actor y usuario demo para encontrar los casos y huecos que una lectura regla a regla no ve. Úsalo como analista A.
user-invocable: false
---

# Lente funcional: la épica vista por quien la usa

## Usuarios demo (E0)
- u1 Laia, USUARIO, sin bono: el caso normal.
- u2 Marc, USUARIO, BONO_PLUS del 15-nov al 14-dic-2026: descuentos.
- u3 Nerea, USUARIO, BONO_BASICO del 1 al 30-nov (caducado el 1-dic) y excesos el 2 y el 20-nov: bloqueo hasta el 27-nov (E3, D-050).
- u4 Pau, OPERARIO: cola de incidencias.
- u5 Joan, GESTOR: panel.
Es un recordatorio: comprueba siempre los datos en E0.

## Bonos: un literal por columna
El producto es BONO_BASICO o BONO_PLUS (E3) y el campo tipo vale BASICO o PLUS: ver D-002 (pendiente). Escribe el producto en dado, el campo tipo en cuando ({tipo: PLUS, desde: 2026-12-01}) y bonoAplicado=PLUS en efectos.

## Cómo recorres
1. Para cada usuario demo que la épica toca, escribe su recorrido completo: qué consulta, qué intenta y qué ve después.
2. Encadena los pasos: lo que deja un paso es el "dado" del siguiente (reservar, y después caduca, y después desbloquear; desbloquear, y después devolver, y después importe, tope, recargo y bloqueo).
3. En cada paso, el camino feliz y al menos un tropiezo que la épica contemple para ese usuario (u1 consultando la cola de incidencias, u1 devolviendo en una estación llena, u3 con su bloqueo).
4. Mira el wireframe: cada botón y cada dato visible es un caso. Lo que la épica no dice que ve la persona (vacío, error, carga), va a Huecos.
5. Cruza épicas solo a través de docs/trabajo/dependencias.md. Ejemplo: una incidencia grave del titular durante el viaje deja el vehículo AVERIADO al devolverlo y el viaje sin cobrar (E4-R5 y E4-R7).

## Qué buscas sobre todo
- Reglas que se cruzan en un mismo recorrido y que, leídas por separado, parecen independientes.
- Pasos sin regla: algo que la persona hace o ve y que ninguna regla describe. Va a Huecos como "flujo sin regla".

## Qué no haces
- No inventes recorridos que la épica no permite (pagar, iniciar sesión, mapa). Ante la duda: comprueba en la épica; si no lo dice, va a Huecos.
- No repitas la tabla de reglas, que es trabajo del analista B. Tu valor es el recorrido.
